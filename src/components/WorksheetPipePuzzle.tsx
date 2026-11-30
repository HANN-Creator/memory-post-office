import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';

export function WorksheetPipePuzzle({ focus }: { focus: number }) {
  const pipe = '#A8754E'; const edge = '#6F513A';
  return <Svg width="100%" height={270} viewBox="0 0 340 270" accessible accessibilityLabel={`파이프 연결 그림, ${focus === 0 ? '위쪽' : '아래쪽'} 빈칸을 살펴보세요`}>
    <Rect width={340} height={270} rx={16} fill="#F8F3E8" />
    {[0, 1, 2].map(i => <Rect key={i} x={22 + i * 106} y={17} width={82} height={65} rx={10} fill="#FFE5D2" stroke="#C6A98B" strokeWidth={2} />)}
    <Path d="M48 47 h30 M63 32 v30 M151 47 h30 M266 35 h25 v23" fill="none" stroke={pipe} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M48 47 h30 M63 32 v30 M151 47 h30 M266 35 h25 v23" fill="none" stroke={edge} strokeWidth={2} />
    {[0, 1, 2].map(i => <SvgText key={i} x={63 + i * 106} y={76} textAnchor="middle" fontSize={16} fontWeight="700" fill="#5E4C3B">{['①', '②', '③'][i]}</SvgText>)}
    <Path d="M30 154 h85 M169 154 h62 M289 154 h23 v68 h-50 M80 154 v80 h94 M174 234 h40" fill="none" stroke={edge} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M30 154 h85 M169 154 h62 M289 154 h23 v68 h-50 M80 154 v80 h94 M174 234 h40" fill="none" stroke={pipe} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    <Circle cx={80} cy={192} r={17} fill="#FFF9ED" stroke={edge} strokeWidth={5} />
    <Rect x={115} y={127} width={55} height={55} rx={7} fill="#FFFDF7" stroke={focus === 0 ? '#D64E43' : '#BCAB91'} strokeWidth={focus === 0 ? 5 : 3} />
    <Rect x={206} y={207} width={55} height={55} rx={7} fill="#FFFDF7" stroke={focus === 1 ? '#D64E43' : '#BCAB91'} strokeWidth={focus === 1 ? 5 : 3} />
    <SvgText x={143} y={162} textAnchor="middle" fontSize={28} fontWeight="700" fill="#BFAE99">?</SvgText>
    <SvgText x={233} y={242} textAnchor="middle" fontSize={28} fontWeight="700" fill="#BFAE99">?</SvgText>
  </Svg>;
}
