import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

type ShapeProps = { kind: number; shadow?: boolean; size?: number };

export function FlowerShape({ kind, shadow = false, size = 128 }: ShapeProps) {
  const dark = '#263B30';
  const stem = shadow ? dark : '#558A55';
  const leaf = shadow ? dark : '#82B976';
  const colors = ['#F5C94C', '#728FDF', '#E9756B', '#AC8BCC', '#E991AB', '#E8B84E',
    '#F7E9C9', '#F1AB52', '#A396D9', '#D58AAB', '#EBA0A0', '#8B75CC'];
  const petal = shadow ? dark : colors[kind % colors.length];
  const outline = shadow ? dark : '#76563F';
  const blossom = (x: number, y: number, scale: number) => <G transform={`translate(${x} ${y}) scale(${scale})`}>
    {[0, 1, 2, 3, 4].map(index => <Ellipse key={index} cx={0} cy={-13} rx={8} ry={14} transform={`rotate(${index * 72})`} fill={petal} stroke={outline} strokeWidth={2.5} />)}
    <Circle r={7} fill={shadow ? dark : '#FBE8A6'} />
  </G>;
  return <Svg width={size} height={size} viewBox="0 0 128 128" accessible={false}>
    <Path d="M64 116 Q61 89 63 53 M63 88 Q44 70 29 69 M63 82 Q82 67 100 68" fill="none" stroke={stem} strokeWidth={6} strokeLinecap="round" />
    <Path d="M50 89 Q23 88 20 69 Q37 67 50 89 Z M76 85 Q100 84 108 65 Q88 65 76 85 Z" fill={leaf} stroke={shadow ? dark : '#4D8250'} strokeWidth={2.5} />
    {kind === 0 && <>{blossom(48, 42, 1.05)}{blossom(85, 51, 0.78)}</>}
    {kind === 1 && <>
      <Path d="M43 53 Q33 44 34 32 Q42 23 49 33 Q55 43 43 53 Z M65 42 Q56 30 61 22 Q70 17 75 28 Q76 36 65 42 Z M88 53 Q80 43 84 34 Q94 28 99 39 Q98 47 88 53 Z" fill={petal} stroke={outline} strokeWidth={3} />
    </>}
    {kind === 2 && <Path d="M39 52 Q31 36 36 20 L51 31 L64 13 L77 31 L92 20 Q97 36 89 52 Q77 68 64 69 Q50 68 39 52 Z" fill={petal} stroke={outline} strokeWidth={3} />}
    {kind === 3 && <>{[0, 1, 2, 3, 4].map(i => <Ellipse key={i} cx={64 + (i % 2 ? 10 : -10)} cy={24 + i * 10} rx={8} ry={10} fill={petal} stroke={outline} strokeWidth={2} />)}</>}
    {kind === 4 && <>
      <Path d="M64 70 C26 67 21 35 42 23 C47 10 62 14 66 20 C84 8 104 28 93 44 C105 59 88 74 64 70 Z" fill={petal} stroke={outline} strokeWidth={3} />
      {!shadow && <Path d="M43 42 Q58 52 73 38 Q91 40 81 55 Q67 63 57 52" fill="none" stroke="#B85B78" strokeWidth={3} />}
    </>}
    {kind === 5 && <>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => <Ellipse key={i} cx={64} cy={23} rx={8} ry={17} transform={`rotate(${i * 30} 64 48)`} fill={petal} stroke={outline} strokeWidth={2} />)}
      <Circle cx={64} cy={48} r={18} fill={shadow ? dark : '#80522B'} stroke={outline} strokeWidth={2} />
    </>}
    {kind === 6 && blossom(65, 37, 1.16)}
    {kind === 7 && <Path d="M64 25L78 12L82 29L98 39L80 50L79 67L63 57L46 67L46 51L29 40L47 29L47 12Z"
      fill={petal} stroke={outline} strokeWidth={3} strokeLinejoin="round" />}
    {kind === 8 && <>{blossom(40, 50, .60)}{blossom(64, 22, .66)}{blossom(89, 50, .60)}</>}
    {kind === 9 && <Path d="M33 29Q49 17 64 29Q79 17 95 29L84 43L88 52L77 54L74 64L64 58L54 64L51 54L40 52L44 43Z"
      fill={petal} stroke={outline} strokeWidth={3} strokeLinejoin="round" />}
    {kind === 10 && <Path d="M64 67Q44 57 36 41Q23 14 43 14Q57 13 64 28Q72 13 86 14Q105 14 93 40Q86 57 64 67Z"
      fill={petal} stroke={outline} strokeWidth={3} />}
    {kind === 11 && <>{blossom(64, 23, .60)}{blossom(64, 58, .53)}{blossom(38, 39, .46)}{blossom(90, 39, .46)}</>}
  </Svg>;
}

export function TreeShape({ kind, shadow = false, size = 128 }: ShapeProps) {
  const dark = '#2F3E32';
  const crown = shadow ? dark : ['#77AF56', '#A4C759', '#4E9367', '#8FBA5B', '#72AF73', '#92C56A'][kind % 6];
  const trunk = shadow ? dark : '#A96E42';
  const outline = shadow ? dark : '#476A3C';
  return <Svg width={size} height={size} viewBox="0 0 128 128" accessible={false}>
    <Path d="M53 111 L56 72 L72 72 L75 111 Z" fill={trunk} stroke={shadow ? dark : '#815333'} strokeWidth={3} />
    {kind === 0 && <>
      <Circle cx={43} cy={57} r={24} fill={crown} stroke={outline} strokeWidth={3} />
      <Circle cx={73} cy={45} r={30} fill={crown} stroke={outline} strokeWidth={3} />
      <Circle cx={92} cy={62} r={20} fill={crown} stroke={outline} strokeWidth={3} />
    </>}
    {kind === 1 && <Path d="M45 88 Q30 66 42 29 Q50 8 64 10 Q78 8 86 29 Q98 66 82 88 Z" fill={crown} stroke={outline} strokeWidth={3} />}
    {kind === 2 && <Path d="M64 5 L96 43 L82 43 L106 75 L83 75 L102 92 L26 92 L45 75 L22 75 L46 43 L32 43 Z" fill={crown} stroke={outline} strokeWidth={3} />}
    {kind === 3 && <>
      <Circle cx={40} cy={51} r={24} fill={crown} stroke={outline} strokeWidth={3} />
      <Circle cx={87} cy={51} r={24} fill={crown} stroke={outline} strokeWidth={3} />
      <Circle cx={64} cy={35} r={25} fill={crown} stroke={outline} strokeWidth={3} />
    </>}
    {kind === 4 && <>
      <Path d="M64 43 Q41 12 14 29 Q41 29 57 56 Q29 40 14 66 Q42 58 60 60 Q78 28 111 30 Q84 21 67 54 Q98 43 114 71 Q88 60 68 62 Z" fill={crown} stroke={outline} strokeWidth={3} />
      <Rect x={57} y={52} width={14} height={59} fill={trunk} />
    </>}
    {kind === 5 && <>
      <Circle cx={31} cy={43} r={18} fill={crown} stroke={outline} strokeWidth={3} />
      <Circle cx={61} cy={30} r={20} fill={crown} stroke={outline} strokeWidth={3} />
      <Circle cx={92} cy={47} r={20} fill={crown} stroke={outline} strokeWidth={3} />
      <Circle cx={45} cy={65} r={18} fill={crown} stroke={outline} strokeWidth={3} />
      <Circle cx={84} cy={70} r={17} fill={crown} stroke={outline} strokeWidth={3} />
    </>}
    {kind === 6 && <Path d="M64 11Q34 10 27 42Q3 62 22 82Q25 97 50 89L64 82L76 89Q103 97 108 78Q124 57 100 40Q94 10 64 11Z"
      fill={crown} stroke={outline} strokeWidth={3} />}
    {kind === 7 && <Path d="M59 8L72 25L92 34L80 44L102 58L89 64L109 83L79 88L63 101L53 86L18 88L36 69L24 60L44 44L34 33L52 28Z"
      fill={crown} stroke={outline} strokeWidth={3} strokeLinejoin="round" />}
    {kind === 8 && <Path d="M19 84Q10 60 25 45Q32 36 42 36Q49 9 72 15Q90 20 89 41Q116 39 113 64Q110 83 90 82Q65 64 58 88Z"
      fill={crown} stroke={outline} strokeWidth={3} />}
    {kind === 9 && <Path d="M37 88Q51 55 24 47Q28 31 44 32Q37 9 61 8Q83 12 81 32Q102 27 105 47Q81 52 91 88Z"
      fill={crown} stroke={outline} strokeWidth={3} />}
    {kind === 10 && <><Ellipse cx={63} cy={31} rx={29} ry={24} fill={crown} stroke={outline} strokeWidth={3} />
      <Ellipse cx={62} cy={70} rx={49} ry={18} fill={crown} stroke={outline} strokeWidth={3} /></>}
    {kind === 11 && <Path d="M10 54Q18 25 43 28Q53 12 68 18Q91 13 102 39Q125 53 114 72L105 93L93 83L81 99L70 86L59 97L45 86L33 99L23 82Z"
      fill={crown} stroke={outline} strokeWidth={3} strokeLinejoin="round" />}
  </Svg>;
}
