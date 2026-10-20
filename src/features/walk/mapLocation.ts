import * as Location from 'expo-location';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { withDeadline } from '../../utils/async';
import type { PlaceCoordinate } from './places';

export type MapPosition = { latitude: number; longitude: number; accuracy: number | null; timestamp: number; simulated: boolean };
export class MapLocationError extends Error {
  constructor(message: string, public settings = false) { super(message); }
}

export async function locateMapPosition(signal: AbortSignal, requestPermission: boolean): Promise<MapPosition | null> {
  if (signal.aborted) throw new Error('취소된 요청입니다.');
  const permission = requestPermission ? await Location.requestForegroundPermissionsAsync() : await Location.getForegroundPermissionsAsync();
  if (signal.aborted) throw new Error('취소된 요청입니다.');
  if (permission.status !== 'granted') {
    if (!requestPermission) return null;
    throw new MapLocationError('내 주변 지도를 보려면 위치 권한이 필요해요. 설정에서 위치 접근을 허용해 주세요.', true);
  }
  try {
    const position = await withDeadline(async boundedSignal => {
      if (!await Location.hasServicesEnabledAsync()) throw new MapLocationError('위치 서비스가 꺼져 있어요. 기기 설정에서 위치 서비스를 켜 주세요.', true);
      if (boundedSignal.aborted) throw new Error('취소된 요청입니다.');
      return Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    }, signal, 20000);
    const { latitude, longitude, accuracy } = position.coords;
    if (signal.aborted) throw new Error('취소된 요청입니다.');
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180
      || !Number.isFinite(position.timestamp) || position.timestamp <= 0) throw new Error('Invalid location');
    // Unlike weather's coarse grid, a map must use the actual position supplied by the OS.
    return { latitude, longitude, accuracy: accuracy !== null && Number.isFinite(accuracy) && accuracy >= 0 ? accuracy : null,
      timestamp: position.timestamp, simulated: Platform.OS !== 'web' && !Device.isDevice };
  } catch (error) {
    if (signal.aborted) throw error;
    if (error instanceof MapLocationError) throw error;
    throw new MapLocationError('현재 위치를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.');
  }
}

export function mapRegion(position: PlaceCoordinate & { accuracy?: number | null }) {
  const latitudeDelta = Math.max(0.008, Math.min((position.accuracy ?? 0) * 3 / 111000, 2));
  const longitudeDelta = Math.min(latitudeDelta / Math.max(Math.cos(position.latitude * Math.PI / 180), 0.1), 20);
  return { latitude: position.latitude, longitude: position.longitude, latitudeDelta, longitudeDelta };
}

export function mapWebUrl(position: PlaceCoordinate & { accuracy?: number | null }) {
  if (Platform.OS === 'android') return `https://www.google.com/maps/search/?api=1&query=${position.latitude},${position.longitude}`;
  const region = mapRegion(position);
  return `https://maps.apple.com/frame?center=${position.latitude},${position.longitude}&span=${region.longitudeDelta},${region.latitudeDelta}`;
}
