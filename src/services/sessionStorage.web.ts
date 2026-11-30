import type { StoredSession } from './sessionStorage';

const key = 'memory-post-office:web-session:v1';

export function readStoredSession(): StoredSession | null {
  try {
    const text = window.sessionStorage.getItem(key);
    if (!text) return null;
    const value: Partial<StoredSession> | null = JSON.parse(text);
    if (typeof value?.accessToken === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value.accessToken)
      && typeof value.expiresAt === 'string' && Date.parse(value.expiresAt) > Date.now()) return value as StoredSession;
  } catch { /* Storage may be unavailable or contain an invalid session. */ }
  writeStoredSession(null);
  return null;
}

export function writeStoredSession(session: StoredSession | null) {
  try {
    if (session) window.sessionStorage.setItem(key, JSON.stringify({ accessToken: session.accessToken, expiresAt: session.expiresAt }));
    else window.sessionStorage.removeItem(key);
  } catch { /* Sign-in still works for the current app view if storage is unavailable. */ }
}
