import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { activityHistory } from '../data/activityHistory';
import { authErrorMessage } from './auth';
import { dataService, type Attempt } from './data';
import { memoryPracticeId, practiceLimit } from '../data/practiceSequence';
import { worksheetFor } from '../data/worksheetCatalog';
import { queueEarlierPractice, usePracticeProgress } from './practiceProgress';
import { syncPracticeHistory } from './syncPracticeHistory';
import { useSession } from './session';

const emptyAttempts: Attempt[] = [];
type LoadedHistory = { ownerId: string; attempts: Attempt[]; error?: string };

export function useActivityHistory(enabled = true) {
  const ownerId = useSession()?.user.id;
  const [loaded, setLoaded] = useState<LoadedHistory | null>(null);
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(false);
  const history = loaded?.ownerId === ownerId ? loaded : null;
  const { progress } = usePracticeProgress(ownerId ?? 'local');
  const serverAttempts = history?.attempts ?? emptyAttempts;
  const attempts = useMemo(() => {
    if (!ownerId || !enabled) return serverAttempts;
    const visible = [...serverAttempts];
    const checkpoints = new Set(serverAttempts.map(item => `${item.exerciseId}:${item.answer}`));
    function add(id: string, answer: string, createdAt: string) {
      if (!Number.isFinite(Date.parse(createdAt))) return;
      const key = `${id}:${answer}`;
      if (checkpoints.has(key)) return;
      const title = worksheetFor(id)?.title ?? (id === memoryPracticeId ? '그림 기억하기' : null);
      if (!title) return;
      checkpoints.add(key);
      visible.push({ id: key, exerciseId: id, answer, createdAt, title, correct: true, scored: false, feedback: '' });
    }
    for (const upload of progress.uploads) add(upload.id,
      upload.question === undefined ? `practice:${upload.completed}` : `question:${upload.question}`, upload.createdAt);
    for (const record of Object.values(progress.records)) {
      if (record.completed > 0) add(record.id, `practice:${Math.min(record.completed, practiceLimit(record.id))}`,
        `${record.lastDay}T12:00:00`);
      for (const number of record.solved ?? []) add(record.id, `question:${number}`, `${record.lastDay}T12:00:00`);
    }
    return visible.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }, [enabled, ownerId, progress, serverAttempts]);
  const overview = useMemo(() => activityHistory(attempts), [attempts]);

  useFocusEffect(useCallback(() => {
    if (!ownerId || !enabled) return;
    let active = true;
    setLoading(true);

    async function load(accountId: string) {
      const recent = new Map<string, Attempt>();
      let page = 0;
      try {
        while (active) {
          const batch = await dataService.attempts(page, 50);
          if (!active) return;
          for (const item of batch.items) recent.set(item.id, item);
          if (!batch.hasNext) break;
          page = batch.page + 1;
        }
        const rows = [...recent.values()];
        setLoaded({ ownerId: accountId, attempts: rows });
        void queueEarlierPractice(accountId, activityHistory(rows).worksheetProgress)
          .then(() => syncPracticeHistory(accountId)).catch(() => {});
      } catch (error) {
        if (active) setLoaded(previous => {
          const retained = new Map((previous?.ownerId === accountId ? previous.attempts : emptyAttempts).map(item => [item.id, item]));
          for (const item of recent.values()) retained.set(item.id, item);
          return { ownerId: accountId, attempts: [...retained.values()], error: authErrorMessage(error) };
        });
      } finally {
        if (active) setLoading(false);
      }
    }

    void load(ownerId);
    return () => { active = false; };
  }, [ownerId, reload, enabled]));

  function retry() {
    setReload(value => value + 1);
  }

  return { ownerId, history, attempts, loading: !!ownerId && enabled && (loading || !history),
    syncPending: !!ownerId && progress.uploads.length > 0, ...overview, retry };
}
