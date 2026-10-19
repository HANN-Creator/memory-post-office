import type { MapPosition } from './mapLocation';

type State = { position: MapPosition | null; loading: boolean; error: string; settings: boolean };
const empty: State = { position: null, loading: false, error: '', settings: false };
export function createMapController(locate: (signal: AbortSignal, requestPermission: boolean) => Promise<MapPosition | null>) {
  let state = empty;
  let pending: AbortController | null = null;
  const listeners = new Set<() => void>();
  function publish(value: State) { state = value; listeners.forEach(listener => listener()); }
  async function refresh(requestPermission = true) {
    if (pending) return;
    const request = new AbortController(); pending = request;
    publish({ ...empty, loading: true });
    try {
      const position = await locate(request.signal, requestPermission);
      if (!request.signal.aborted) publish({ ...empty, position });
    } catch (error) {
      if (!request.signal.aborted) publish({ ...empty, error: error instanceof Error ? error.message : '위치를 확인하지 못했어요. 다시 시도해 주세요.',
        settings: error instanceof Error && 'settings' in error && error.settings === true });
    } finally { if (pending === request) pending = null; }
  }
  return {
    getSnapshot: () => state,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    refresh,
    cancel: () => { if (pending) { pending.abort(); pending = null; publish(empty); } },
  };
}
