import { API_COLD_START_TIMEOUT_MS, API_URL, api, ApiError } from './api';
import { getSession, setSession, type Session, type User } from './session';
import { readStoredSession, writeStoredSession } from './sessionStorage';

export function signInMember(name: string, phone: string) {
  return api<Session>('/auth/member', { authenticated: false, method: 'POST', body: { name, phone }, timeoutMs: API_COLD_START_TIMEOUT_MS });
}

export function signInAdmin(username: string, password: string) {
  return api<Session>('/auth/admin', { authenticated: false, method: 'POST', body: { username, password }, timeoutMs: API_COLD_START_TIMEOUT_MS });
}

export function warmLoginServer() {
  const controller = new AbortController();
  void fetch(`${API_URL}/actuator/health`, { credentials: 'omit', signal: controller.signal }).catch(() => {});
  return () => controller.abort();
}

export type SignupInput = { name: string; username: string; email: string; password: string };
export type RecoveryInput = { mode: 'identifier' | 'password'; email: string };
export type RecoveryResult = { challengeId: string | null; message: string };

export interface AuthService {
  signup(input: SignupInput): Promise<void>;
  recover(input: RecoveryInput): Promise<RecoveryResult>;
  reset(input: { challengeId: string; code: string; password: string }): Promise<{ message: string }>;
  logout(): Promise<void>;
}

export const authService: AuthService = {
  async signup(input) { setSession(await api<Session>('/auth/signup', { method: 'POST', body: input, authenticated: false })); },
  recover(input) { return api<RecoveryResult>('/auth/recovery', { method: 'POST', body: input, authenticated: false }); },
  reset(input) { return api<{ message: string }>('/auth/password/reset', { method: 'POST', body: input, authenticated: false }); },
  async logout() {
    const session = getSession();
    if (!session) return;
    writeStoredSession(null);
    let unconfirmed = false;
    try {
      await api<void>('/auth/logout', { method: 'POST' });
    } catch (error) {
      unconfirmed = !(error instanceof ApiError && error.status === 401);
    } finally {
      if (getSession()?.accessToken === session.accessToken) setSession(null, unconfirmed);
    }
  },
};

export async function restoreSession() {
  const stored = readStoredSession();
  if (!stored || getSession()) return;
  try {
    const user = await api<User>('/me', { restoringSession: stored, timeoutMs: API_COLD_START_TIMEOUT_MS });
    if (!getSession() && readStoredSession()?.accessToken === stored.accessToken) {
      setSession({ ...stored, tokenType: 'Bearer', user });
    }
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) throw error;
    if (readStoredSession()?.accessToken === stored.accessToken) writeStoredSession(null);
  }
}

export function authErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : '연결이 원활하지 않아요. 잠시 후 다시 시도해 주세요.';
}

export const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
