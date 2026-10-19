import { createContext, useContext, useState, type ReactNode } from 'react';
import type { PackingItem, WalkPlan } from '../../data/walks';

type WalkContextValue = {
  plan: WalkPlan; setPlan: (plan: WalkPlan) => void;
  packing: PackingItem[]; setPacking: (items: PackingItem[]) => void;
  selectedId: string | null; setSelectedId: (id: string | null) => void;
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
  function setPlan(value: WalkPlan) { updatePlan(value); setSelectedId(null); }
  return <WalkContext.Provider value={{ plan, setPlan, packing, setPacking, selectedId, setSelectedId }}>{children}</WalkContext.Provider>;
}

export function useWalk() {
  const value = useContext(WalkContext);
  if (!value) throw new Error('Walk screens require WalkProvider.');
  return value;
}
