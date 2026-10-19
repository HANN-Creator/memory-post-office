import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export type IconName = 'home' | 'album' | 'profile' | 'book' | 'walk' | 'envelope' | 'sun' | 'chevron' | 'back' | 'ticket' | 'replay' | 'exit' | 'close' | 'plus' | 'check' | 'pause' | 'play' | 'sound' | 'muted' | 'locate' | 'expand' | 'heart' | 'map';
type Props = { name: IconName; size?: number; color?: string };

export function AppIcon({ name, size = 24, color = '#73805F' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      {name === 'home' && <><Path d="m2 11 10-8 10 8M5 9v12h14V9" /><Path d="M9 21v-7h6v7" /></>}
      {name === 'album' && <><Rect x={2} y={2} width={20} height={20} rx={3} /><Circle cx={8} cy={8} r={1.5} fill={color} stroke="none" /><Path d="m4 19 5-6 4 4 4-7 3 9" /></>}
      {name === 'profile' && <><Circle cx={12} cy={7} r={4.5} /><Path d="M3 22c.5-10 17.5-10 18 0" /></>}
      {name === 'book' && <><Rect x={3} y={2} width={18} height={20} rx={3} /><Path d="M7 2v20m4-14h6m-6 5h6m-6 5h6" /></>}
      {name === 'walk' && <G fill={color} stroke="none"><G rotation={-20} origin="7,8"><Ellipse cx={7} cy={6} rx={3.3} ry={5} /><Rect x={4.7} y={12} width={4.6} height={4} rx={2} /></G><G rotation={20} origin="17,16"><Ellipse cx={17} cy={13} rx={3.3} ry={5} /><Rect x={14.7} y={19} width={4.6} height={4} rx={2} /></G></G>}
      {name === 'envelope' && <><Rect x={2} y={4} width={20} height={16} rx={3} /><Path d="m3 6 9 7 9-7" /></>}
      {name === 'sun' && <><Circle cx={12} cy={12} r={4.2} fill={color} stroke="none" /><Path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.4 1.4m12.8 12.8 1.4 1.4M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" /></>}
      {name === 'chevron' && <Path d="m9 5 7 7-7 7" />}
      {name === 'back' && <Path d="m15 5-7 7 7 7" />}
      {name === 'ticket' && <><Path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4Z" /><Path d="M15 6v2m0 3v2m0 3v2" /></>}
      {name === 'replay' && <><Path d="M4 9a8 8 0 1 1 1 9M4 3v6h6" /></>}
      {name === 'exit' && <><Path d="M10 3H4v18h6m4-14 5 5-5 5m-6-5h13" /></>}
      {name === 'close' && <Path d="m5 5 14 14M19 5 5 19" />}
      {name === 'plus' && <Path d="M12 4v16M4 12h16" />}
      {name === 'check' && <Path d="m4 12 5 5L20 6" />}
      {name === 'locate' && <><Circle cx={12} cy={12} r={7} /><Circle cx={12} cy={12} r={2.4} fill={color} stroke="none" /><Path d="M12 1v3m0 16v3M1 12h3m16 0h3" /></>}
      {name === 'expand' && <Path d="M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6" />}
      {name === 'heart' && <Path d="M12 20 3.8 12a5.2 5.2 0 0 1 7.4-7.3l.8.8.8-.8a5.2 5.2 0 0 1 7.4 7.3Z" fill={color} stroke="none" />}
      {name === 'map' && <><Path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16" /><Path d="m5 12 2-1m4 1 2 1m4-1 2-1" /></>}
      {name === 'pause' && <Path d="M8 5v14M16 5v14" strokeWidth={3} />}
      {name === 'play' && <Path d="m8 4 12 8-12 8Z" fill={color} stroke="none" />}
      {(name === 'sound' || name === 'muted') && <Path d="M3 9h4l5-5v16l-5-5H3Z" />}
      {name === 'sound' && <Path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />}
      {name === 'muted' && <Path d="m16 9 6 6m0-6-6 6" />}
    </Svg>
  );
}
