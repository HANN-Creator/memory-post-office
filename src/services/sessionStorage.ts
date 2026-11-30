export type StoredSession = { accessToken: string; expiresAt: string };

export function readStoredSession(): StoredSession | null { return null; }
export function writeStoredSession(_session: StoredSession | null) {}
