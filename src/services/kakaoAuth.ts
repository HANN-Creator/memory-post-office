import { CryptoDigestAlgorithm, digestStringAsync, getRandomBytesAsync } from 'expo-crypto';
import { requireOptionalNativeModule } from 'expo';
import { openAuthSessionAsync } from 'expo-web-browser';
import { Platform } from 'react-native';
import { API_COLD_START_TIMEOUT_MS, API_URL, ApiError, api } from './api';
import type { Session } from './session';

const nativeCallback = 'memorypostoffice://auth/kakao';
const pendingKey = 'memory-post-office:kakao-login';
const stateParameter = 'kakao_state';
const statePattern = /^[A-Za-z0-9_-]{43}$/;
const verifierPattern = /^[a-f0-9]{64}$/;

type Started = { authorizationUrl: string; state: string; returnUrl: string };
type Callback = { state: string; verifier: string };
type AuthTabResult = { type: 'success'; url: string } | { type: 'cancel' | 'unavailable' | 'error' };
type KakaoTalkResult = { type: 'success'; accessToken: string } | { type: 'cancel' | 'unavailable' | 'error' };
const authTab = Platform.OS === 'android'
  ? requireOptionalNativeModule<{ open(url: string): Promise<AuthTabResult> }>('KakaoAuthTab')
  : null;
const kakaoTalk = Platform.OS === 'android'
  ? requireOptionalNativeModule<{ login(appKey: string): Promise<KakaoTalkResult> }>('KakaoTalkLogin')
  : null;
const nativeAppKey = process.env.EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY?.trim();

function invalidLogin() {
  return new ApiError(400, 'KAKAO_ATTEMPT_INVALID', '로그인 요청을 확인할 수 없어요. 처음부터 다시 시도해 주세요.');
}

export function warmKakaoLoginServer() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_COLD_START_TIMEOUT_MS);
  // Wake a sleeping backend while the first screen loads without delaying sign-in.
  void fetch(`${API_URL}/actuator/health`, { credentials: 'omit', signal: controller.signal })
    .catch(() => {})
    .finally(() => clearTimeout(timeout));
  return () => {
    clearTimeout(timeout);
    controller.abort();
  };
}

function finish(callback: Callback) {
  return api<Session>('/auth/kakao/finish', {
    method: 'POST', body: callback, authenticated: false, timeoutMs: API_COLD_START_TIMEOUT_MS,
  });
}

async function openKakaoAuthorization(url: string) {
  const result = await authTab?.open(url);
  if (result?.type === 'error') throw invalidLogin();
  return !result || result.type === 'unavailable' ? openAuthSessionAsync(url, nativeCallback) : result;
}

export async function startKakaoLogin(): Promise<'redirecting' | 'cancelled' | Session> {
  if (Platform.OS === 'web' && !window.isSecureContext) {
    throw new ApiError(400, 'KAKAO_WEB_REQUIRES_HTTPS', '카카오 로그인은 HTTPS 또는 localhost에서 이용할 수 있어요.');
  }
  if (Platform.OS === 'android' && kakaoTalk && nativeAppKey) {
    const result = await kakaoTalk.login(nativeAppKey);
    if (result.type === 'success') {
      if (!result.accessToken) throw invalidLogin();
      return api<Session>('/auth/kakao/native', {
        method: 'POST', body: { accessToken: result.accessToken }, authenticated: false, timeoutMs: API_COLD_START_TIMEOUT_MS,
      });
    }
    if (result.type === 'cancel') return 'cancelled';
    if (result.type === 'error') throw new ApiError(400, 'KAKAO_TALK_LOGIN_FAILED', '카카오톡 로그인을 완료하지 못했어요. 다시 시도해 주세요.');
  }
  const bytes = await getRandomBytesAsync(32);
  const verifier = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  const verifierHash = await digestStringAsync(CryptoDigestAlgorithm.SHA256, verifier);
  const web = Platform.OS === 'web';
  const { authorizationUrl, state, returnUrl } = await api<Started>('/auth/kakao/start', {
    method: 'POST', body: { client: web ? 'web' : 'app', verifierHash }, authenticated: false, timeoutMs: API_COLD_START_TIMEOUT_MS,
  });
  if (!statePattern.test(state)) throw invalidLogin();
  const loginUrl = new URL(authorizationUrl);
  // Kakao does not support prompt=login inside its own in-app browser.
  if (!web || !/KAKAOTALK/i.test(window.navigator.userAgent)) {
    // Android can offer a saved Kakao account while still letting the user choose another.
    loginUrl.searchParams.set('prompt', Platform.OS === 'android' ? 'select_account' : 'login');
  }

  if (web) {
    if (new URL(returnUrl).origin !== window.location.origin) {
      throw new ApiError(400, 'KAKAO_WEB_ADDRESS_MISMATCH', '카카오 로그인에 등록된 주소에서 앱을 열어 주세요.');
    }
    window.sessionStorage.setItem(pendingKey, JSON.stringify({ state, verifier }));
    window.location.assign(loginUrl.toString());
    return 'redirecting';
  }

  if (returnUrl !== nativeCallback) throw invalidLogin();
  const result = await openKakaoAuthorization(loginUrl.toString());
  if (result.type !== 'success') return 'cancelled';
  const queryStart = result.url.indexOf('?');
  if (queryStart < 0 || result.url.slice(0, queryStart) !== nativeCallback || result.url.includes('#')) throw invalidLogin();
  const values = new URLSearchParams(result.url.slice(queryStart + 1)).getAll(stateParameter);
  if (values.length !== 1 || values[0] !== state) throw invalidLogin();
  return finish({ state, verifier });
}

export function hasKakaoWebCallback() {
  return Platform.OS === 'web' && new URL(window.location.href).searchParams.has(stateParameter);
}

export async function finishKakaoWebLogin() {
  const current = new URL(window.location.href);
  const state = current.searchParams.get(stateParameter) ?? '';
  current.searchParams.delete(stateParameter);
  window.history.replaceState(window.history.state, '', current);
  const pending = window.sessionStorage.getItem(pendingKey);
  // An unrelated callback must not discard a legitimate login waiting in this tab.
  const request = pending ? JSON.parse(pending) as Partial<Callback> : null;
  if (!statePattern.test(state) || request?.state !== state || !request.verifier || !verifierPattern.test(request.verifier)) throw invalidLogin();
  window.sessionStorage.removeItem(pendingKey);
  return finish({ state, verifier: request.verifier });
}
