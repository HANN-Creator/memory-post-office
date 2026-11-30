import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createSoundEngine } from './engine';
import type { SoundEngine, SoundName } from './catalog';

const preferenceKey = 'memory-post-office:sound-enabled:v1';
let state = { ready: false, enabled: true, message: '' };
let engine: SoundEngine | null = null;
let active = true;
let persistence: Promise<void> = Promise.resolve();
let preferenceRevision = 0;
const listeners = new Set<() => void>();
function publish(update: Partial<typeof state>) {
  state = { ...state, ...update };
  listeners.forEach(listener => listener());
}
const getSnapshot = () => state;
function subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }
export function useSoundSettings() { return useSyncExternalStore(subscribe, getSnapshot, getSnapshot); }

export function startSounds() {
  let mounted = true;
  active = AppState.currentState !== 'background' && AppState.currentState !== 'inactive';
  const revision = preferenceRevision;
  void AsyncStorage.getItem(preferenceKey).then(value => {
    if (mounted && revision === preferenceRevision) publish({ ready: true, enabled: value !== 'false', message: '' });
  }).catch(() => {
    if (mounted && revision === preferenceRevision) publish({ ready: true, enabled: false, message: '소리 설정을 불러오지 못했어요. 다시 선택해 주세요.' });
  });
  try { engine = createSoundEngine(() => active && state.ready && state.enabled); }
  catch { engine = null; }
  const subscription = AppState.addEventListener('change', value => {
    active = value === 'active';
    if (!active) engine?.stop();
  });
  return () => {
    mounted = false;
    subscription.remove();
    engine?.dispose();
    engine = null;
  };
}

export function setSoundEnabled(enabled: boolean) {
  if (!state.ready) return;
  const revision = ++preferenceRevision;
  publish({ enabled, message: '' });
  if (!enabled) engine?.stop();
  // Serialize rapid toggles so the last choice is also saved on disk.
  persistence = persistence.then(() => AsyncStorage.setItem(preferenceKey, String(enabled))).catch(() => {
    if (revision === preferenceRevision) publish({ message: '이번에는 설정을 저장하지 못했어요. 앱을 다시 열면 소리 설정을 확인해 주세요.' });
  });
}

export async function playSound(name: SoundName): Promise<boolean> {
  if (!state.ready || !state.enabled || !active || !engine) return false;
  try { return await engine.play(name); } catch { return false; }
}

export function playTapSound() {
  void playSound('tap');
}
