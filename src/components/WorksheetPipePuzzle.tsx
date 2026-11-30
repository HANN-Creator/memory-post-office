import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';

export function WorksheetPipePuzzle({ focus, width = '100%' }: { focus: number; width?: number | string }) {
  const pipe = '#AF7851';
  const edge = '#634732';
  const route = 'M82 178H65Q41 178 41 153V67Q41 43 67 43H164 M192 71V92Q192 117 218 117H254Q278 117 278 92V76 M109 152V73 M136 178H223Q250 178 250 204V221Q250 243 224 243H132Q109 243 109 218V205';
  return <Svg width={width} height={230} viewBox="0 0 312 270" accessible
    accessibilityLabel={`파이프 연결 그림, ${focus === 0 ? '위쪽' : '아래쪽'} 빈칸을 살펴보세요`}>
    <Rect width={312} height={270} rx={16} fill="#F8F3E8" />
    <Path d={route} fill="none" stroke={edge} strokeWidth={21} strokeLinecap="butt" strokeLinejoin="round" />
    <Path d={route} fill="none" stroke={pipe} strokeWidth={14} strokeLinecap="butt" strokeLinejoin="round" />
    <Path d="M84 43H104M41 121V142M151 178H171M164 243H184M267 76H289M98 73H120"
      fill="none" stroke="#CF986C" strokeWidth={5} strokeLinecap="round" />
    <Circle cx={109} cy={111} r={16} fill="#FFF9ED" stroke={edge} strokeWidth={4} />
    <Path d="M108 112L115 104" stroke={edge} strokeWidth={3} strokeLinecap="round" />
    {[[164, 15], [82, 151]].map(([x, y], index) => <Rect key={index} x={x} y={y} width={56} height={56} rx={7}
      fill="#FFFDF7" stroke={focus === index ? '#C64036' : '#9B8F80'} strokeWidth={focus === index ? 5 : 2} />)}
    {[[192, 51], [110, 187]].map(([x, y], index) => <SvgText key={index} x={x} y={y} textAnchor="middle"
      fontSize={26} fontWeight="700" fill={focus === index ? '#993728' : '#83725F'}>?</SvgText>)}
  </Svg>;
}
