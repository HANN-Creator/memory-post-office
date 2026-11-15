import { useSyncExternalStore } from 'react';

export type User = { id: string; name: string; username: string | null; email: string; createdAt: string };
export type Session = { accessToken: string; tokenType: 'Bearer'; expiresAt: string; user: User };
// Keep credentials out of AsyncStorage/localStorage. A fresh app launch requires login.
let session: Session | null = null;
const listeners = new Set<() => void>();
export const getSession = () => session;
export function setSession(value: Session | null) { session = value; listeners.forEach(listener => listener()); }
function subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }
export function useSession() { return useSyncExternalStore(subscribe, getSession, getSession); }
