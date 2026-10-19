import { Platform } from 'react-native';
import { getSession, setSession } from './session';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? (Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080')).replace(/\/$/, '');
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public fields: Record<string, string> = {}) { super(message); this.name = 'ApiError'; }
}
export async function api<T>(path: string, options: { method?: string; body?: unknown; authenticated?: boolean } = {}): Promise<T> {
  const { method = 'GET', body, authenticated = true } = options;
  const session = getSession();
  if (authenticated && (!session || Date.parse(session.expiresAt) <= Date.now())) {
    setSession(null); throw new ApiError(401, 'UNAUTHORIZED', '다시 로그인해 주세요.');
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${API_URL}/api/v1${path}`, {
      method, signal: controller.signal, credentials: 'omit',
      headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(authenticated && session ? { Authorization: `Bearer ${session.accessToken}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = response.status === 204 ? undefined : await response.json();
    if (!response.ok) {
      if (response.status === 401 && authenticated) setSession(null);
      throw new ApiError(response.status, data?.code ?? 'API_ERROR', data?.message ?? '요청을 처리하지 못했어요.', data?.fields ?? {});
    }
    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(0, 'NETWORK_ERROR', '서버에 연결하지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.');
  } finally { clearTimeout(timeout); }
}
