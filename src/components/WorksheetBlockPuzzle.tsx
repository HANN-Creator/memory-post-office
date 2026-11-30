import Svg, { Rect, Text as SvgText } from 'react-native-svg';

const brickColors: Record<string, string> = { 파랑: '#4185C5', 빨강: '#E46157', 주황: '#F4A64F', 초록: '#75B767', 노랑: '#F2CB56' };
const answers: Record<string, readonly string[]> = { '89': ['주황', '초록'], '98': ['빨강', '파랑'] };
const sequence = ['파랑', '빨강', '주황', '초록', '노랑', '빨강', '초록', '주황', '파랑', '노랑'];

export function WorksheetBlockPuzzle({ sourceNumber, index }: { sourceNumber: string; index: number }) {
  const missing = index === 0 ? 3 : 6;
  const answer = answers[sourceNumber][index];
  return <Svg width="100%" height={230} viewBox="0 0 360 230" accessible accessibilityLabel={`색깔 블록 그림 ${index + 1}번, 흰 빈칸에 들어갈 블록을 고르세요`}>
    <Rect width={360} height={230} rx={16} fill="#F9F4E9" />
    <SvgText x={180} y={27} textAnchor="middle" fontSize={17} fontWeight="700" fill="#554D3E">빈칸에 알맞은 블록을 찾아요</SvgText>
    {sequence.map((color, column) => {
      const x = 21 + column * 32;
      const height = [3, 2, 2, 3, 2, 2, 3, 2, 3, 2][column];
      return Array.from({ length: height }, (_, row) => {
        const isBlank = column === missing && row < 2;
        return <Rect key={`${column}-${row}`} x={x} y={122 - row * 25} width={29} height={24} rx={3}
          fill={isBlank ? '#FFFFFF' : brickColors[column === missing ? answer : color]}
          stroke={isBlank ? '#B4AAA0' : '#8E7A5F'} strokeWidth={2} strokeDasharray={isBlank ? '4 3' : undefined} />;
      });
    })}
    <SvgText x={180} y={158} textAnchor="middle" fontSize={14} fill="#756A58">보기에서 알맞은 색 블록을 골라요</SvgText>
    {Object.entries(brickColors).map(([name, color], i) => <SvgText key={name} x={39 + i * 69} y={190} textAnchor="middle" fontSize={23} fill={color}>■</SvgText>)}
    {Object.keys(brickColors).map((name, i) => <SvgText key={name} x={39 + i * 69} y={213} textAnchor="middle" fontSize={12} fill="#514D43">{name}</SvgText>)}
  </Svg>;
}
