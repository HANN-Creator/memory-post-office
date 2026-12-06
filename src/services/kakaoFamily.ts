import { ApiError, api } from './api';

export type FamilyRecipient = { id: string; name: string };
export type FamilySettings = {
  available: boolean;
  receiving: boolean;
  canSend: boolean;
  recipient: FamilyRecipient | null;
};

const path = '/me/kakao-family';

export async function familyApi<T>(route: string, options?: Parameters<typeof api>[1]) {
  try {
    return await api<T>(route, { ...options, confirmUnauthorized: true });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new ApiError(503, 'FEATURE_UNAVAILABLE', '가족 알림을 아직 불러올 수 없어요. 서버에 최신 버전이 적용됐는지 확인해 주세요.');
    }
    throw error;
  }
}

export const kakaoFamily = {
  settings: () => familyApi<FamilySettings>(path),
  friends: () => familyApi<FamilyRecipient[]>(`${path}/friends`),
  select: (recipientId: string) => familyApi<FamilySettings>(`${path}/recipient`, { method: 'PUT', body: { recipientId } }),
  remove: () => familyApi<FamilySettings>(`${path}/recipient`, { method: 'DELETE' }),
  uploadPicture: (jpeg: string) =>
    familyApi<{ id: string }>(`${path}/images`, { method: 'POST', body: { jpeg } }),
  send: (recipientId: string, requestId: string, activityTitle: string, picture?: { imageId: string; questionNumber: number }) =>
    familyApi<void>(`${path}/messages`, { method: 'POST', body: { recipientId, requestId, activityTitle, ...picture } }),
};
