import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

export function WorksheetNoSign({ kind, size = 142 }: { kind: number; size?: number }) {
  const ink = '#293534';
  return <Svg width={size} height={size} viewBox="0 0 120 120" accessible={false}>
    <Rect width={120} height={120} rx={18} fill="#FFFDF7" />
    <Circle cx={60} cy={60} r={42} fill="#FFFFFF" stroke="#DA413B" strokeWidth={8} />
    {kind === 0 && <>
      <Circle cx={69} cy={42} r={8} fill={ink} />
      <Path d="M34 71 Q46 60 57 69 Q69 78 83 67 M34 81 Q46 71 57 80 Q69 89 83 77 M49 64 l14 -11 l13 5" stroke={ink} strokeWidth={5} strokeLinecap="round" fill="none" />
    </>}
    {kind === 1 && <>
      <Rect x={34} y={46} width={52} height={34} rx={5} fill="#B8C9C2" stroke={ink} strokeWidth={4} />
      <Rect x={43} y={40} width={17} height={8} rx={3} fill={ink} />
      <Circle cx={62} cy={63} r={10} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
    </>}
    {kind === 2 && <>
      <Rect x={34} y={62} width={49} height={9} rx={3} fill="#E8B17D" stroke={ink} strokeWidth={3} />
      <Path d="M47 58 q-11 -12 0 -20 M64 58 q-11 -12 0 -20" fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />
    </>}
    {kind === 3 && <SvgText x={60} y={83} textAnchor="middle" fontSize={62} fontWeight="800" fill={ink}>P</SvgText>}
    {kind === 4 && <>
      <Circle cx={38} cy={77} r={13} fill="none" stroke={ink} strokeWidth={4} />
      <Circle cx={83} cy={77} r={13} fill="none" stroke={ink} strokeWidth={4} />
      <Path d="M38 77 L55 52 L68 77 L38 77 M55 52 L78 52 L83 77 M48 45 L60 45" fill="none" stroke={ink} strokeWidth={4} strokeLinejoin="round" />
    </>}
    <Line x1={30} y1={91} x2={91} y2={29} stroke="#DA413B" strokeWidth={9} strokeLinecap="round" />
  </Svg>;
}
