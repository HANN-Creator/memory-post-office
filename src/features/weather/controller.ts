import { WEATHER_REFRESH_MS, type Weather, type WeatherPlace } from './weather';

export type WeatherState = {
  place: WeatherPlace | null;
  weather: Weather | null;
  phase: 'idle' | 'locating' | 'weather';
  error: string;
};
type Dependencies = {
  locate: (signal: AbortSignal, requestPermission: boolean) => Promise<WeatherPlace>;
  fetch: (place: WeatherPlace, signal: AbortSignal) => Promise<Weather>;
  now?: () => number;
};
const empty: WeatherState = { place: null, weather: null, phase: 'idle', error: '' };

export function createWeatherController({ locate, fetch, now = Date.now }: Dependencies) {
  let state = empty;
  let enabled = false;
  let lastSuccess = 0;
  let pending: AbortController | null = null;
  const listeners = new Set<() => void>();
  function publish(next: WeatherState) { state = next; listeners.forEach(listener => listener()); }

  async function refresh(userInitiated = false) {
    if (userInitiated) enabled = true;
    if (!enabled || pending) return;
    if (!userInitiated && state.weather && now() - lastSuccess < WEATHER_REFRESH_MS) return;
    const request = new AbortController();
    pending = request;
    // Old coordinates/temperatures cannot describe the user's location after moving or a failed lookup.
    publish({ ...empty, phase: 'locating' });
    let stage: 'locating' | 'weather' = 'locating';
    try {
      const place = await locate(request.signal, userInitiated);
      if (request.signal.aborted) return;
      stage = 'weather';
      publish({ ...empty, place, phase: 'weather' });
      const weather = await fetch(place, request.signal);
      if (request.signal.aborted) return;
      lastSuccess = now();
      publish({ place, weather, phase: 'idle', error: '' });
    } catch (error) {
      if (!request.signal.aborted) publish({ ...empty, error: stage === 'locating' && error instanceof Error
        ? error.message : '날씨를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.' });
    } finally {
      if (pending === request) pending = null;
    }
  }

  return {
    getSnapshot: () => state,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    refresh: () => refresh(),
    useCurrentLocation: () => refresh(true),
    cancel: () => {
      if (!pending) return;
      pending.abort(); pending = null;
      publish(empty);
    },
  };
}
