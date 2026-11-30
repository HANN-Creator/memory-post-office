import { useCallback, useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import type { ActivityId } from '../data/activities';
import { localDayKey } from '../data/todayDate';
import { practiceCount, practiceLimit } from '../data/practiceSequence';

type Progress = { completed: number; originalDone?: boolean; lastDay: string; domain: ActivityId; id: string };
export type PracticeUpload = { requestId: string; id: string; completed: number; createdAt: string };
type AccountProgress = { records: Record<string, Progress>; recent?: string; uploads: PracticeUpload[]; synced: Record<string, number> };
const empty: AccountProgress = { records: {}, uploads: [], synced: {} };
const accounts = new Map<string, AccountProgress>();
const loads = new Map<string, Promise<void>>();
const pending = new Map<string, Promise<void>>();
const subscribers = new Set<() => void>();
const subscribe = (listener: () => void) => { subscribers.add(listener); return () => { subscribers.delete(listener); }; };
const notify = () => subscribers.forEach(listener => listener());
const storageKey = (owner: string) => `noechun:practice:v1:${owner}`;

function loadProgress(owner: string) {
  if (accounts.has(owner)) return Promise.resolve();
  const current = loads.get(owner);
  if (current) return current;
  const job = AsyncStorage.getItem(storageKey(owner)).then(raw => {
    if (!raw) { accounts.set(owner, empty); return; }
    const stored = JSON.parse(raw) as AccountProgress;
    const records = Object.fromEntries(Object.entries(stored.records ?? {}).filter(([id, record]) =>
      record?.id === id && Number.isInteger(record.completed) &&
      record.completed >= (record.originalDone === true ? 0 : 1) && record.completed <= practiceCount));
    const uploads = Array.isArray(stored.uploads) ? stored.uploads.filter(item => item &&
      typeof item.id === 'string' && typeof item.requestId === 'string' && Number.isInteger(item.completed) &&
      item.completed > 0 && item.completed <= practiceLimit(item.id) && Number.isFinite(Date.parse(item.createdAt))) : [];
    accounts.set(owner, { records, recent: records[stored.recent ?? '']?.id, uploads, synced: stored.synced ?? {} });
  }).catch(() => { accounts.set(owner, empty); }).finally(() => { loads.delete(owner); notify(); });
  loads.set(owner, job);
  return job;
}

export function usePracticeProgress(owner: string) {
  useEffect(() => { void loadProgress(owner); }, [owner]);
  const snapshot = useCallback(() => accounts.get(owner), [owner]);
  const progress = useSyncExternalStore(subscribe, snapshot, snapshot);
  return { progress: progress ?? empty, ready: !!progress };
}

function updateAccount(owner: string, update: (current: AccountProgress) => AccountProgress) {
  const previous = pending.get(owner) ?? Promise.resolve();
  const job = previous.catch(() => {}).then(async () => {
    await loadProgress(owner);
    const current = accounts.get(owner) ?? empty;
    const next = update(current);
    if (current === next) return;
    await AsyncStorage.setItem(storageKey(owner), JSON.stringify(next));
    accounts.set(owner, next);
    notify();
  });
  pending.set(owner, job);
  void job.finally(() => { if (pending.get(owner) === job) pending.delete(owner); }).catch(() => {});
  return job;
}

export function recordOriginal(owner: string, id: string, domain: ActivityId) {
  return updateAccount(owner, current => {
    const previous = current.records[id];
    if (previous?.originalDone) return current;
    const record = { id, domain, originalDone: true, completed: previous?.completed ?? 0, lastDay: localDayKey(new Date()) };
    return { ...current, records: { ...current.records, [id]: record }, recent: id };
  });
}

export function recordPractice(owner: string, id: string, domain: ActivityId, number: number, checkpoint = 0) {
  return updateAccount(owner, current => {
    const previous = current.records[id];
    if (number <= (previous?.completed ?? 0)) return current;
    if (number !== Math.max(previous?.completed ?? 0, checkpoint) + 1 || number > practiceLimit(id)) {
      throw new Error('The practice round is out of sequence.');
    }
    const now = new Date();
    const record = { id, domain, originalDone: previous?.originalDone, completed: number, lastDay: localDayKey(now) };
    const uploads = owner === 'local' ? current.uploads
      : [...current.uploads, { requestId: randomUUID(), id, completed: number, createdAt: now.toISOString() }];
    return { ...current, records: { ...current.records, [id]: record }, recent: id, uploads };
  });
}

export async function pendingPracticeUploads(owner: string) {
  await loadProgress(owner);
  return accounts.get(owner)?.uploads ?? [];
}

export function acknowledgePracticeUpload(owner: string, upload: PracticeUpload) {
  return updateAccount(owner, current => {
    const uploads = current.uploads.filter(item => item.requestId !== upload.requestId);
    if (uploads.length === current.uploads.length) return current;
    const synced = { ...current.synced, [upload.id]: Math.max(current.synced[upload.id] ?? 0, upload.completed) };
    return { ...current, uploads, synced };
  });
}

export function queueEarlierPractice(owner: string, serverProgress: ReadonlyMap<string, { practiceDone: number }>) {
  return updateAccount(owner, current => {
    const known = new Map<string, number>();
    for (const upload of current.uploads) known.set(upload.id, Math.max(known.get(upload.id) ?? 0, upload.completed));
    const migrated: PracticeUpload[] = [];
    for (const record of Object.values(current.records)) {
      const completed = Math.min(record.completed, practiceLimit(record.id));
      if (completed <= Math.max(current.synced[record.id] ?? 0, known.get(record.id) ?? 0, serverProgress.get(record.id)?.practiceDone ?? 0)) continue;
      const date = new Date(`${record.lastDay}T12:00:00`);
      migrated.push({ requestId: randomUUID(), id: record.id, completed, createdAt: Number.isFinite(date.getTime()) ? date.toISOString() : new Date().toISOString() });
    }
    return migrated.length ? { ...current, uploads: [...current.uploads, ...migrated] } : current;
  });
}
