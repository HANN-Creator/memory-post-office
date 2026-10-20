import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { PackingItem, WalkPlan } from '../../data/walks';
import { savedPlaces } from './savedPlaces';
import type { PlaceCoordinate, WalkPlace, WalkPlaceKind } from './places';
import type { RoadRecommendation } from './roadRoutes';

type WalkContextValue = {
  plan: WalkPlan; setPlan: (plan: WalkPlan) => void;
  packing: PackingItem[]; setPacking: (items: PackingItem[]) => void;
  selectedId: string | null; setSelectedId: (id: string | null) => void;
  roadRecommendation: RoadRecommendation | null; setRoadRecommendation: (value: RoadRecommendation | null) => void;
  places: WalkPlace[]; selectedPlaces: WalkPlace[]; placesLoading: boolean; placesError: string;
  avoidPlaces: WalkPlace[]; selectedAvoidPlaces: WalkPlace[];
  reloadPlaces: () => Promise<void>;
  addPlace: (name: string, coordinate: PlaceCoordinate | null, kind: WalkPlaceKind) => Promise<void>;
  togglePlace: (id: string) => void; removePlace: (id: string) => Promise<void>;
};
const WalkContext = createContext<WalkContextValue | null>(null);

export function WalkProvider({ children }: { children: ReactNode }) {
  const [plan, updatePlan] = useState<WalkPlan>({ minutes: 30, visits: [], avoids: [] });
  const [packing, setPacking] = useState<PackingItem[]>([
    { id: 'water', label: '물 한 병', checked: false },
    { id: 'phone', label: '휴대전화', checked: false },
    { id: 'shoes', label: '편한 신발', checked: false },
    { id: 'hat', label: '모자', checked: false },
  ]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [roadRecommendation, setRoadRecommendation] = useState<RoadRecommendation | null>(null);
  const placeState = useSyncExternalStore(savedPlaces.subscribe, savedPlaces.getSnapshot, savedPlaces.getSnapshot);
  const [placeIds, setPlaceIds] = useState<string[]>([]);
  const places = useMemo(() => placeState.places.filter(place => place.kind === 'visit'), [placeState.places]);
  const avoidPlaces = useMemo(() => placeState.places.filter(place => place.kind === 'avoid'), [placeState.places]);
  const selectedPlaces = useMemo(() => places.filter(place => placeIds.includes(place.id)), [places, placeIds]);
  const selectedAvoidPlaces = useMemo(() => avoidPlaces.filter(place => placeIds.includes(place.id)), [avoidPlaces, placeIds]);
  useEffect(() => { void savedPlaces.load().catch(() => {}); }, []);
  function setPlan(value: WalkPlan) { updatePlan(value); setSelectedId(null); setRoadRecommendation(null); }
  async function addPlace(name: string, coordinate: PlaceCoordinate | null, kind: WalkPlaceKind) {
    const place = await savedPlaces.add(name, coordinate, kind);
    setPlaceIds(ids => [...ids, place.id]);
    setRoadRecommendation(null);
    setSelectedId(null);
  }
  function togglePlace(id: string) {
    setRoadRecommendation(null);
    setPlaceIds(ids => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id]);
    setSelectedId(null);
  }
  async function removePlace(id: string) {
    await savedPlaces.remove(id);
    setRoadRecommendation(null);
    setPlaceIds(ids => ids.filter(value => value !== id));
    setSelectedId(null);
  }
  return <WalkContext.Provider value={{ plan, setPlan, packing, setPacking, selectedId, setSelectedId,
    roadRecommendation, setRoadRecommendation,
    places, selectedPlaces, avoidPlaces, selectedAvoidPlaces, placesLoading: placeState.loading, placesError: placeState.error,
    reloadPlaces: savedPlaces.load, addPlace, togglePlace, removePlace }}>{children}</WalkContext.Provider>;
}

export function useWalk() {
  const value = useContext(WalkContext);
  if (!value) throw new Error('Walk screens require WalkProvider.');
  return value;
}
