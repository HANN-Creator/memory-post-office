import * as Location from 'expo-location';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { nearbyWeatherPlace, withDeadline, type WeatherPlace } from './weather';
import { weatherRegionName } from './regionName';

export const isWeatherSimulator = Platform.OS !== 'web' && !Device.isDevice;
class LocationUnavailable extends Error {}

// Permission prompts are allowed only after the user taps "현재 위치 사용".
// Automatic refresh checks existing permission and always obtains a fresh location.
export async function locateWeatherPlace(signal: AbortSignal, requestPermission = true): Promise<WeatherPlace> {
  if (signal.aborted) throw new Error('취소된 요청입니다.');
  try {
    const permission = requestPermission
      ? await Location.requestForegroundPermissionsAsync()
      : await Location.getForegroundPermissionsAsync();
    if (signal.aborted) throw new Error('취소된 요청입니다.');
    if (permission.status !== 'granted') {
      throw new LocationUnavailable('위치 권한이 필요해요. 기기 설정에서 이 앱의 위치 접근을 허용한 뒤 다시 눌러 주세요.');
    }
    const position = await withDeadline(async requestSignal => {
      if (!await Location.hasServicesEnabledAsync()) {
        throw new LocationUnavailable('위치 서비스가 꺼져 있어요. 기기 설정에서 위치 서비스를 켠 뒤 다시 눌러 주세요.');
      }
      if (requestSignal.aborted) throw new Error('취소된 요청입니다.');
      return Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    }, signal, 20000);
    if (signal.aborted) throw new Error('취소된 요청입니다.');
    const { latitude, longitude } = position.coords;
    const place = nearbyWeatherPlace(latitude, longitude);
    let regionName: string | null = null;
    if (Platform.OS !== 'web') {
      try {
        // The device geocoder needs the original fix to identify the correct neighborhood.
        // Only the coarse coordinates in `place` go to the weather API.
        const addresses = await withDeadline(() => Location.reverseGeocodeAsync({ latitude, longitude }), signal, 5000);
        regionName = addresses.map(weatherRegionName).find(name => name !== null) ?? null;
      } catch {
        // A missing/slow address must not prevent weather for a valid GPS position.
      }
    }
    if (signal.aborted) throw new Error('취소된 요청입니다.');
    return { ...place, name: isWeatherSimulator
      ? regionName ? `${regionName} · 테스트` : '시뮬레이터 테스트 위치'
      : regionName ?? place.name };
  } catch (error) {
    if (signal.aborted) throw new Error('취소된 요청입니다.');
    if (error instanceof LocationUnavailable) throw error;
    throw new Error(isWeatherSimulator
      ? Platform.OS === 'ios'
        ? '시뮬레이터 위치를 확인하지 못했어요. Device Hub의 Device > Location에서 테스트 위치를 설정해 주세요.'
        : '에뮬레이터 위치를 확인하지 못했어요. 가상 기기의 위치 설정에서 테스트 위치를 지정해 주세요.'
      : '현재 위치를 확인하지 못했어요. 위치 서비스와 앱의 위치 권한을 확인한 뒤 다시 눌러 주세요.');
  }
}
