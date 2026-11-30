import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';

export function AntInstrumentIcon({ kind, shadow = false, size = 92 }: { kind: number; shadow?: boolean; size?: number }) {
  const body = shadow ? '#34443A' : '#B7835B';
  const dark = shadow ? '#34443A' : '#5B493C';
  const metal = shadow ? '#34443A' : '#E8BD57';
  return <Svg width={size} height={size} viewBox="0 0 110 110" accessible={false}>
    <Circle cx={44} cy={32} r={16} fill={body} stroke={dark} strokeWidth={3} />
    <Ellipse cx={47} cy={70} rx={18} ry={22} fill={body} stroke={dark} strokeWidth={3} />
    <Path d="M34 19 Q24 7 20 13 M49 17 Q54 3 61 10 M32 61 L15 52 M60 61 L79 51 M35 87 L22 101 M57 88 L72 101" fill="none" stroke={dark} strokeWidth={5} strokeLinecap="round" />
    {!shadow && <><Circle cx={38} cy={31} r={2} fill="#2E302C" /><Circle cx={49} cy={31} r={2} fill="#2E302C" /></>}
    {kind === 0 && <>
      <Rect x={40} y={49} width={47} height={33} rx={5} fill={metal} stroke={dark} strokeWidth={3} />
      <Path d="M54 49 V82 M61 49 V82 M68 49 V82 M75 49 V82" stroke={dark} strokeWidth={2} />
    </>}
    {kind === 1 && <>
      <Path d="M39 55 H82 L99 40 V76 L82 61 H39 Z" fill={metal} stroke={dark} strokeWidth={3} />
      <Rect x={54} y={50} width={5} height={10} fill={dark} /><Rect x={64} y={50} width={5} height={10} fill={dark} />
    </>}
    {kind === 2 && <>
      <Path d="M24 83 L91 69 L94 80 L27 94 Z" fill={metal} stroke={dark} strokeWidth={3} />
      {[0, 1, 2, 3, 4].map(i => <Line key={i} x1={36 + i * 11} y1={81 - i * 2} x2={39 + i * 11} y2={88 - i * 2} stroke={dark} strokeWidth={2} />)}
      <Path d="M58 51 L94 62" stroke={dark} strokeWidth={4} />
    </>}
    {kind === 3 && <>
      <Ellipse cx={69} cy={80} rx={26} ry={14} fill={metal} stroke={dark} strokeWidth={3} />
      <Rect x={43} y={66} width={52} height={17} fill={metal} stroke={dark} strokeWidth={3} />
      <Ellipse cx={69} cy={65} rx={26} ry={10} fill={shadow ? dark : '#F5E6C5'} stroke={dark} strokeWidth={3} />
      <Path d="M43 55 L84 44" stroke={dark} strokeWidth={4} />
    </>}
    {kind === 4 && <>
      <Path d="M57 76Q39 63 44 55Q51 47 59 54Q61 40 73 40Q84 41 84 52L97 34L104 39L84 66Q86 79 72 85Q62 87 57 76Z"
        fill={metal} stroke={dark} strokeWidth={3} />
      <Circle cx={69} cy={65} r={5} fill={dark} />
    </>}
    {kind === 5 && <>
      <Path d="M40 60L91 39L96 46L45 70Z" fill={metal} stroke={dark} strokeWidth={3} />
      {[0, 1, 2].map(i => <Circle key={i} cx={62 + i * 8} cy={59 - i * 3} r={2} fill={dark} />)}
    </>}
    {kind === 6 && <>
      <Path d="M58 73L57 57L73 44L88 45L100 60L95 77L79 88Z" fill={metal} stroke={dark} strokeWidth={4} />
      <Circle cx={79} cy={65} r={12} fill={body} stroke={dark} strokeWidth={3} />
    </>}
    {kind === 7 && <>
      <Path d="M70 83V32L95 20V71M70 35L95 25M70 37L95 70M70 47L95 70"
        fill="none" stroke={dark} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M69 84H100" stroke={metal} strokeWidth={8} strokeLinecap="round" />
    </>}
  </Svg>;
}
