import { withDeadline } from '../../utils/async';
export { withDeadline } from '../../utils/async';

export type WeatherPlace = { id: string; name: string; latitude: number; longitude: number };
export type WeatherIconName = 'sun' | 'moon' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm' | 'unknown';
export type Weather = {
  temperature: number;
  description: string;
  icon: WeatherIconName;
  isDay: boolean;
  time: number;
  utcOffsetSeconds: number;
};

export const WEATHER_REFRESH_MS = 15 * 60 * 1000;
export const WEATHER_SOURCE_URL = 'https://open-meteo.com/';

export function describeWeather(code: number, isDay: boolean): Pick<Weather, 'description' | 'icon'> {
  if (code === 0 || code === 1) return { description: code === 0 ? '맑음' : '대체로 맑음', icon: isDay ? 'sun' : 'moon' };
  if (code === 2 || code === 3) return { description: code === 2 ? '구름 조금' : '흐림', icon: 'cloud' };
  if ([45, 48].includes(code)) return { description: '안개', icon: 'fog' };
  if ([51, 53, 55].includes(code)) return { description: '이슬비', icon: 'rain' };
  if ([56, 57, 66, 67].includes(code)) return { description: '어는 비', icon: 'rain' };
  if ([61, 63, 65].includes(code)) return { description: code === 65 ? '강한 비' : '비', icon: 'rain' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { description: code === 75 || code === 86 ? '강한 눈' : '눈', icon: 'snow' };
  if ([80, 81, 82].includes(code)) return { description: code === 82 ? '강한 소나기' : '소나기', icon: 'rain' };
  if ([95, 96, 97, 99].includes(code)) return { description: code === 96 || code === 99 ? '뇌우·우박' : '뇌우', icon: 'storm' };
  return { description: '상태 정보 없음', icon: 'unknown' };
}

function finite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function parseWeather(payload: unknown): Weather {
  const data = payload as { current?: Record<string, unknown>; current_units?: Record<string, unknown>; utc_offset_seconds?: unknown } | null;
  const current = data?.current;
  if (!current || !finite(current.temperature_2m) || !finite(current.weather_code) || !Number.isInteger(current.weather_code)
    || !finite(current.time) || current.time <= 0 || !finite(data?.utc_offset_seconds)
    || (current.is_day !== 0 && current.is_day !== 1)
    || data?.current_units?.temperature_2m !== '°C' || data?.current_units?.time !== 'unixtime') {
    throw new Error('날씨 정보를 읽을 수 없어요. 잠시 후 다시 시도해 주세요.');
  }
  return {
    temperature: Math.round(current.temperature_2m),
    ...describeWeather(current.weather_code, current.is_day === 1),
    isDay: current.is_day === 1,
    time: current.time * 1000,
    utcOffsetSeconds: data.utc_offset_seconds,
  };
}

export function weatherTimeLabel(weather: Weather): string {
  // The API returns Unix time in UTC; show the selected area's local time, not the phone's.
  const time = new Date(weather.time + weather.utcOffsetSeconds * 1000);
  return `${time.getUTCMonth() + 1}/${time.getUTCDate()} ${String(time.getUTCHours()).padStart(2, '0')}:${String(time.getUTCMinutes()).padStart(2, '0')}`;
}

export function nearbyWeatherPlace(latitude: number, longitude: number): WeatherPlace {
  if (!finite(latitude) || !finite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('위치를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.');
  }
  // Send only a coarse grid to the weather provider; never persist device coordinates.
  const lat = Math.round(latitude * 10) / 10;
  const lon = Math.round(longitude * 10) / 10;
  return { id: `nearby:${lat}:${lon}`, name: '현재 위치 주변', latitude: lat, longitude: lon };
}

export async function fetchWeather(place: WeatherPlace, signal?: AbortSignal): Promise<Weather> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,weather_code,is_day&temperature_unit=celsius&timezone=auto&timeformat=unixtime&forecast_days=1`;
  return withDeadline(async requestSignal => {
    const response = await fetch(url, { signal: requestSignal });
    if (!response.ok) throw new Error('날씨를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.');
    return parseWeather(await response.json());
  }, signal);
}
