import { API_URL } from '../../services/api';
import { withDeadline } from '../../utils/async';
import { RoadRouteError, type RoadLegRequest } from './roadRoutes';

async function retryDelay(signal: AbortSignal) {
  await new Promise<void>((resolve, reject) => {
    if (signal.aborted) { reject(new Error('취소된 요청입니다.')); return; }
    const cancel = () => { clearTimeout(timer); reject(new Error('취소된 요청입니다.')); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', cancel); resolve(); }, 2000);
    signal.addEventListener('abort', cancel, { once: true });
  });
}

async function request(path: string, signal: AbortSignal, body?: RoadLegRequest): Promise<unknown> {
  try {
    return await withDeadline(async bounded => {
      let response: Response;
      do {
        response = await fetch(`${API_URL}/api/v1/walk-routing/${path}`, {
        method: body ? 'POST' : 'GET', signal: bounded, credentials: 'omit',
        headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        });
        // A sleeping host can return an HTML loading page or a temporary gateway response.
        // Only retry the status GET; never replay a coordinate POST automatically.
        const warming = !body && ([502, 503, 504].includes(response.status)
          || (response.ok && response.headers.get('content-type')?.includes('text/html')));
        if (!warming) break;
        await retryDelay(bounded);
      } while (!bounded.aborted);
      const data = await response.json();
      if (!response.ok) {
        const messages: Record<string, string> = {
          WALK_ROUTING_NOT_CONFIGURED: '실제 도보 길찾기를 준비하고 있어요.',
          WALK_PROVIDER_AUTH: '도보 길찾기 연결을 확인하고 있어요. 잠시 후 다시 시도해 주세요.',
          WALK_ROUTING_BUSY: '길찾기 요청이 많아요. 잠시 후 다시 시도해 주세요.',
          WALK_ROUTE_NOT_FOUND: '이 지점을 잇는 보행 경로를 찾지 못했어요.',
        };
        const code = typeof data?.code === 'string' && data.code in messages ? data.code : 'WALK_PROVIDER_UNAVAILABLE';
        throw new RoadRouteError(code, code === 'WALK_ROUTING_NOT_CONFIGURED' ? '실제 도보 길찾기를 준비하고 있어요.' : messages[code] ?? '도보 경로를 받지 못했어요. 잠시 후 다시 시도해 주세요.');
      }
      return data;
    }, signal, body ? 12000 : 120000);
  } catch (error) {
    if (signal.aborted || error instanceof RoadRouteError) throw error;
    throw new RoadRouteError('NETWORK_ERROR', '길찾기 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.');
  }
}
export async function checkRoadRouting(signal: AbortSignal) {
  const value = await request('status', signal) as { available?: boolean; provider?: string };
  if (value?.available !== true || value?.provider !== 'tmap') throw new RoadRouteError('WALK_ROUTING_NOT_CONFIGURED', '실제 도보 길찾기를 준비하고 있어요. 연결이 완료되면 내 주변 코스를 찾을 수 있어요.');
}
export const fetchRoadLeg = (input: RoadLegRequest, signal: AbortSignal) => request('pedestrian', signal, input);
