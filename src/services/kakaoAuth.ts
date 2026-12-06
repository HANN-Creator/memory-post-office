import { CryptoDigestAlgorithm, digestStringAsync, getRandomBytesAsync } from 'expo-crypto';
import { requireOptionalNativeModule } from 'expo';
import { openAuthSessionAsync } from 'expo-web-browser';
import { Platform } from 'react-native';
import { API_COLD_START_TIMEOUT_MS, API_URL, ApiError, api } from './api';
import { familyApi, type FamilySettings } from './kakaoFamily';
import type { Session } from './session';

const nativeCallback = 'memorypostoffice://auth/kakao';
const pendingKey = 'memory-post-office:kakao-login';
const familyPendingKey = 'memory-post-office:kakao-family';
const statePattern = /^[A-Za-z0-9_-]{43}$/;
const verifierPattern = /^[a-f0-9]{64}$/;

type Started = { authorizationUrl: string; state: string; returnUrl: string };
export type FamilyPurpose = 'receive' | 'send';
export type LoginDestination = 'home' | 'family';
export type KakaoSignIn = { session: Session; destination: LoginDestination };
type Callback = { state: string; verifier: string };
type PendingCallback = Callback & { destination?: LoginDestination; purpose?: FamilyPurpose };
type AuthTabResult = { type: 'success'; url: string } | { type: 'cancel' | 'unavailable' | 'error' };
const authTab = Platform.OS === 'android'
  ? requireOptionalNativeModule<{ open(url: string): Promise<AuthTabResult> }>('KakaoAuthTab')
  : null;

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

async function finish(callback: Callback, destination: LoginDestination): Promise<KakaoSignIn> {
  const session = await api<Session>('/auth/kakao/finish', {
    method: 'POST', body: callback, authenticated: false, timeoutMs: API_COLD_START_TIMEOUT_MS,
  });
  return { session, destination };
}

async function openKakaoAuthorization(url: string) {
  const result = await authTab?.open(url);
  if (result?.type === 'error') throw invalidLogin();
  return !result || result.type === 'unavailable' ? openAuthSessionAsync(url, nativeCallback) : result;
}

async function authorize(purpose?: FamilyPurpose, destination?: LoginDestination): Promise<'redirecting' | 'cancelled' | Callback> {
  if (Platform.OS === 'web' && !window.isSecureContext) {
    throw new ApiError(400, 'KAKAO_WEB_REQUIRES_HTTPS', '카카오 로그인은 HTTPS 또는 localhost에서 이용할 수 있어요.');
  }
  const bytes = await getRandomBytesAsync(32);
  const verifier = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  const verifierHash = await digestStringAsync(CryptoDigestAlgorithm.SHA256, verifier);
  const web = Platform.OS === 'web';
  const parameter = purpose ? 'kakao_family_state' : 'kakao_state';
  const input = { client: web ? 'web' : 'app', verifierHash };
  const { authorizationUrl, state, returnUrl } = purpose
    ? await familyApi<Started>('/auth/kakao/family/start', { method: 'POST', body: { ...input, purpose }, timeoutMs: API_COLD_START_TIMEOUT_MS })
    : await api<Started>('/auth/kakao/start', { method: 'POST', body: input, authenticated: false, timeoutMs: API_COLD_START_TIMEOUT_MS });
  if (!statePattern.test(state)) throw invalidLogin();
  const loginUrl = new URL(authorizationUrl);
  // Kakao does not support prompt=login inside its own in-app browser.
  if (!purpose && (!web || !/KAKAOTALK/i.test(window.navigator.userAgent))) {
    // Android can offer a saved Kakao account while still letting the user choose another.
    const chooseAccount = Platform.OS === 'android' || destination === 'family';
    loginUrl.searchParams.set('prompt', chooseAccount ? 'select_account' : 'login');
  }

  if (web) {
    if (new URL(returnUrl).origin !== window.location.origin) {
      throw new ApiError(400, 'KAKAO_WEB_ADDRESS_MISMATCH', '카카오 로그인에 등록된 주소에서 앱을 열어 주세요.');
    }
    window.sessionStorage.setItem(purpose ? familyPendingKey : pendingKey, JSON.stringify({ state, verifier, destination, purpose }));
    window.location.assign(loginUrl.toString());
    return 'redirecting';
  }

  if (returnUrl !== nativeCallback) throw invalidLogin();
  const result = await openKakaoAuthorization(loginUrl.toString());
  if (result.type !== 'success') return 'cancelled';
  const queryStart = result.url.indexOf('?');
  if (queryStart < 0 || result.url.slice(0, queryStart) !== nativeCallback || result.url.includes('#')) throw invalidLogin();
  const values = new URLSearchParams(result.url.slice(queryStart + 1)).getAll(parameter);
  if (values.length !== 1 || values[0] !== state) throw invalidLogin();
  return { state, verifier };
}

export async function startKakaoLogin(destination: LoginDestination): Promise<'redirecting' | 'cancelled' | KakaoSignIn> {
  const callback = await authorize(undefined, destination);
  if (typeof callback === 'string') return callback;
  return finish(callback, destination);
}

async function finishFamily(callback: Callback) {
  return familyApi<FamilySettings>('/auth/kakao/family/finish', { method: 'POST', body: callback, timeoutMs: API_COLD_START_TIMEOUT_MS });
}

export async function startKakaoFamilyConnection(purpose: FamilyPurpose): Promise<'redirecting' | 'cancelled' | FamilySettings> {
  const callback = await authorize(purpose);
  return typeof callback === 'string' ? callback : finishFamily(callback);
}

export function hasKakaoWebCallback() {
  return Platform.OS === 'web' && new URL(window.location.href).searchParams.has('kakao_state');
}

export function hasKakaoFamilyWebCallback() {
  return Platform.OS === 'web' && new URL(window.location.href).searchParams.has('kakao_family_state');
}

function webCallback(parameter: 'kakao_state' | 'kakao_family_state', key: string) {
  const current = new URL(window.location.href);
  const state = current.searchParams.get(parameter) ?? '';
  current.searchParams.delete(parameter);
  window.history.replaceState(window.history.state, '', current);
  const pending = window.sessionStorage.getItem(key);
  // An unrelated callback must not discard a legitimate login waiting in this tab.
  const request = pending ? JSON.parse(pending) as Partial<PendingCallback> : null;
  if (!statePattern.test(state) || request?.state !== state || !request.verifier || !verifierPattern.test(request.verifier)) throw invalidLogin();
  window.sessionStorage.removeItem(key);
  return { state, verifier: request.verifier, destination: request.destination, purpose: request.purpose };
}

export async function finishKakaoWebLogin() {
  const { state, verifier, destination } = webCallback('kakao_state', pendingKey);
  return finish({ state, verifier }, destination === 'family' ? 'family' : 'home');
}

export async function finishKakaoFamilyWebConnection() {
  const { state, verifier, purpose } = webCallback('kakao_family_state', familyPendingKey);
  return { settings: await finishFamily({ state, verifier }), purpose };
}
