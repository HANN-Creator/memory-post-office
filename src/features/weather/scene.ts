import palette from '../../../assets/images/weather/palette.json';
import type { Weather } from './weather';

export type WeatherSceneKind = keyof typeof palette;
export type WeatherScene = ReturnType<typeof weatherScene>;

export function weatherScene(weather: Pick<Weather, 'icon' | 'isDay'> | null) {
  const kind: WeatherSceneKind = !weather || weather.icon === 'unknown' ? 'neutral' : weather.icon;
  // Precipitation keeps its own scene at night; a clear night uses the moon artwork.
  const night = weather?.isDay === false || kind === 'moon';
  const shadeOpacity = night && kind !== 'moon' ? 0.46 : 0;
  const shade = '#172942';
  const sky = palette[kind];
  const backgroundColor = '#' + [1, 3, 5].map(offset => Math.round(
    parseInt(sky.slice(offset, offset + 2), 16) * (1 - shadeOpacity)
    + parseInt(shade.slice(offset, offset + 2), 16) * shadeOpacity,
  ).toString(16).padStart(2, '0')).join('');
  const dark = night || kind === 'storm';
  return { kind, backgroundColor, shade, shadeOpacity, ink: dark ? '#FFF9E9' : '#454D3D', statusBar: dark ? 'light' as const : 'dark' as const };
}
