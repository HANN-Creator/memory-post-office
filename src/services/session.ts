import { useSyncExternalStore } from 'react';
import { writeStoredSession, type StoredSession } from './sessionStorage';

export type AccountRole = 'LEGACY' | 'MEMBER' | 'CENTER_ADMIN' | 'MASTER';
export type User = { id: string; name: string; username: string | null; email: string | null; createdAt: string; role: AccountRole; centerId: string | null };
export type Session = StoredSession & { tokenType: 'Bearer'; user: User };
let session: Session | null = null;
let logoutUnconfirmed = false;
const listeners = new Set<() => void>();
export const getSession = () => session;
export const wasLogoutUnconfirmed = () => logoutUnconfirmed;
export function setSession(value: Session | null, unconfirmed = false) {
  if (!value || value.accessToken !== session?.accessToken) writeStoredSession(value);
  session = value;
  logoutUnconfirmed = unconfirmed;
  listeners.forEach(listener => listener());
}
function subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }
export function useSession() { return useSyncExternalStore(subscribe, getSession, getSession); }
