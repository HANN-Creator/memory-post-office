export type PlaceCoordinate = { latitude: number; longitude: number };
export type WalkPlaceKind = 'visit' | 'avoid';
export type WalkPlace = PlaceCoordinate & { id: string; name: string; kind: WalkPlaceKind };
export const PLACE_NAME_LIMIT = 30;

export function isPlaceCoordinate(value: unknown): value is PlaceCoordinate {
  if (!value || typeof value !== 'object') return false;
  const { latitude, longitude } = value as PlaceCoordinate;
  return Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
}

export function makeWalkPlace(id: string, name: string, coordinate: PlaceCoordinate | null, kind: WalkPlaceKind = 'visit'): WalkPlace {
  if (!isPlaceCoordinate(coordinate)) throw new Error('지도에서 원하는 곳을 눌러 핀을 놓아 주세요.');
  if (kind !== 'visit' && kind !== 'avoid') throw new Error('장소 종류를 확인해 주세요.');
  const label = name.trim();
  if (!label || label.length > PLACE_NAME_LIMIT) throw new Error(`장소 이름을 1~${PLACE_NAME_LIMIT}자로 적어 주세요.`);
  // Only the point explicitly chosen on the map is saved, never the device's GPS fix.
  return { id, name: label, latitude: coordinate.latitude, longitude: coordinate.longitude, kind };
}

type PlaceStorage = { getItem: (key: string) => Promise<string | null>; setItem: (key: string, value: string) => Promise<unknown> };
type PlacesState = { places: WalkPlace[]; loading: boolean; error: string };
const storageKey = 'memory-post-office.walk-places.v1';

export function createPlacesStore(storage: PlaceStorage, makeId: () => string) {
  let state: PlacesState = { places: [], loading: true, error: '' };
  let loaded = false;
  let reading: Promise<void> | null = null;
  let writing: Promise<unknown> = Promise.resolve();
  const listeners = new Set<() => void>();
  const publish = (next: PlacesState) => { state = next; listeners.forEach(listener => listener()); };

  function load(): Promise<void> {
    if (loaded) return Promise.resolve();
    if (reading) return reading;
    publish({ ...state, loading: true, error: '' });
    reading = (async () => {
      try {
        const raw = await storage.getItem(storageKey);
        const entries: unknown = raw === null ? [] : JSON.parse(raw);
        if (!Array.isArray(entries)) throw new Error('Invalid saved places');
        const places: WalkPlace[] = [];
        for (const entry of entries) {
          if (!isPlaceCoordinate(entry) || !('id' in entry) || typeof entry.id !== 'string' || !entry.id || !('name' in entry) || typeof entry.name !== 'string') continue;
          // Places saved before avoidance pins existed are still destinations.
          const kind = 'kind' in entry ? entry.kind : 'visit';
          if (kind !== 'visit' && kind !== 'avoid') continue;
          try { if (!places.some(place => place.id === entry.id)) places.push(makeWalkPlace(entry.id, entry.name, entry, kind)); } catch { /* Skip invalid records. */ }
        }
        loaded = true;
        publish({ places, loading: false, error: '' });
      } catch {
        const error = '저장한 장소를 불러오지 못했어요. 다시 시도해 주세요.';
        publish({ ...state, loading: false, error });
        throw new Error(error);
      } finally { reading = null; }
    })();
    return reading;
  }

  function change(update: (places: WalkPlace[]) => WalkPlace[]) {
    const operation = writing.then(async () => {
      await load();
      const places = update(state.places);
      try { await storage.setItem(storageKey, JSON.stringify(places)); }
      catch { throw new Error('장소를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.'); }
      publish({ places, loading: false, error: '' });
    });
    writing = operation.catch(() => {});
    return operation;
  }

  return {
    getSnapshot: () => state,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    load,
    async add(name: string, coordinate: PlaceCoordinate | null, kind: WalkPlaceKind = 'visit') {
      const place = makeWalkPlace(makeId(), name, coordinate, kind);
      await change(places => [...places, place]);
      return place;
    },
    remove: (id: string) => change(places => places.filter(place => place.id !== id)),
  };
}
