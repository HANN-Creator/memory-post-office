import { api, ApiError } from './api';
import { getSession, setSession, type Session } from './session';

export type LoginInput = { identifier: string; password: string };
export type SignupInput = { name: string; username: string; email: string; password: string };
export type RecoveryInput = { mode: 'identifier' | 'password'; email: string };
export type RecoveryResult = { challengeId: string | null; message: string };

export interface AuthService {
  login(input: LoginInput): Promise<void>;
  signup(input: SignupInput): Promise<void>;
  recover(input: RecoveryInput): Promise<RecoveryResult>;
  reset(input: { challengeId: string; code: string; password: string }): Promise<{ message: string }>;
  logout(): Promise<void>;
}

export const authService: AuthService = {
  async login(input) { setSession(await api<Session>('/auth/login', { method: 'POST', body: input, authenticated: false })); },
  async signup(input) { setSession(await api<Session>('/auth/signup', { method: 'POST', body: input, authenticated: false })); },
  recover(input) { return api<RecoveryResult>('/auth/recovery', { method: 'POST', body: input, authenticated: false }); },
  reset(input) { return api<{ message: string }>('/auth/password/reset', { method: 'POST', body: input, authenticated: false }); },
  async logout() {
    if (getSession()) {
      try { await api<void>('/auth/logout', { method: 'POST' }); }
      catch (error) { if (!(error instanceof ApiError && error.status === 401)) throw error; }
    }
    setSession(null);
  },
};

export function authErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : '연결이 원활하지 않아요. 잠시 후 다시 시도해 주세요.';
}

export const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
