import { Platform } from 'react-native';
import { getSession, setSession } from './session';
import type { StoredSession } from './sessionStorage';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? (Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080')).replace(/\/$/, '');
export const API_COLD_START_TIMEOUT_MS = 150_000;
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public fields: Record<string, string> = {}) { super(message); this.name = 'ApiError'; }
}
type RequestOptions = {
  method?: string;
  body?: unknown;
  authenticated?: boolean;
  restoringSession?: StoredSession;
  confirmUnauthorized?: boolean;
  timeoutMs?: number;
};

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, authenticated = true, confirmUnauthorized, timeoutMs = 20_000 } = options;
  const session = options.restoringSession ?? getSession();
  if (authenticated && (!session || Date.parse(session.expiresAt) <= Date.now())) {
    if (!options.restoringSession) setSession(null);
    throw new ApiError(401, 'UNAUTHORIZED', '다시 로그인해 주세요.');
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${API_URL}/api/v1${path}`, {
      method, signal: controller.signal, credentials: 'omit',
      headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(authenticated && session ? { Authorization: `Bearer ${session.accessToken}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = response.status === 204 ? undefined : await response.json();
    if (!response.ok) {
      if (response.status === 401 && authenticated && session && getSession()?.accessToken === session.accessToken) {
        if (confirmUnauthorized) {
          // Older servers can return 401 for new routes while the session still works.
          try {
            await api('/me', { restoringSession: session });
          } catch (error) {
            if (error instanceof ApiError && error.status === 401) throw error;
            throw new ApiError(0, 'NETWORK_ERROR', '로그인 상태를 확인하지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.');
          }
          throw new ApiError(503, 'FEATURE_UNAVAILABLE', '가족 알림을 아직 불러올 수 없어요. 서버에 최신 버전이 적용됐는지 확인해 주세요.');
        }
        setSession(null);
      }
      throw new ApiError(response.status, data?.code ?? 'API_ERROR', data?.message ?? '요청을 처리하지 못했어요.', data?.fields ?? {});
    }
    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(0, 'NETWORK_ERROR', '서버에 연결하지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.');
  } finally { clearTimeout(timeout); }
}
