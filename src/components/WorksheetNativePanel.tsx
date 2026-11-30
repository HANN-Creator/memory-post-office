import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

const colors = ['#E8C54A', '#EC744E', '#F195A2', '#8858B5', '#394C9E', '#4DBAC0', '#8AB957', '#A96A36'];

function ColorWheelRow({ index }: { index: number }) {
  const palette = [...colors.slice(index % 8), ...colors.slice(0, index % 8)];
  return <>
    {[0, 1, 2].map(column => <G key={column} transform={`translate(${67 + column * 132} 50)`}>
      <Circle r={38} fill="#FFFDF7" stroke="#B6B6A7" strokeWidth={2} />
      {Array.from({ length: 8 }, (_, i) => {
        const angle = i * Math.PI / 4 - Math.PI / 2;
        const x = Math.cos(angle) * 27, y = Math.sin(angle) * 27;
        const visible = column === 0 || column === 1 && i % 3 === index % 3;
        return <Circle key={i} cx={x} cy={y} r={7} fill={visible ? palette[i] : '#FFFFFF'} stroke="#747C74" strokeWidth={1.5} />;
      })}
    </G>)}
    <SvgText x={67} y={99} textAnchor="middle" fontSize={12} fill="#696A5F">예시</SvgText>
    <SvgText x={199} y={99} textAnchor="middle" fontSize={12} fill="#696A5F">힌트</SvgText>
    <SvgText x={331} y={99} textAnchor="middle" fontSize={12} fill="#696A5F">색칠하기</SvgText>
  </>;
}

function DotGrid({ x, y, connected, variant }: { x: number; y: number; connected: boolean; variant: number }) {
  const grid = Array.from({ length: 6 }, (_, row) => Array.from({ length: 6 }, (_, col) => <Circle key={`${row}-${col}`} cx={x + col * 17} cy={y + row * 17} r={2.2} fill="#474C49" />));
  const paths = [
    'M 0 0 L 34 0 L 34 17 L 51 34 L 17 51 L 68 85',
    'M 0 0 L 34 0 L 17 17 L 34 34 L 17 51 L 51 51 L 85 85',
    'M 0 0 L 34 17 L 68 0 L 68 85 L 0 85 Z',
    'M 17 0 L 34 17 L 51 0 L 68 17 L 51 34 L 68 51 L 51 68 L 17 68 L 0 51 L 17 34 L 0 17 Z',
    'M 0 34 L 34 34 L 51 0 L 68 34 L 85 34 L 51 51 L 68 85 L 42 68 L 17 85 L 34 51 Z',
  ];
  return <G>
    <Rect x={x - 11} y={y - 11} width={107} height={107} rx={8} fill="#FFFEFA" stroke="#AEB4A9" strokeWidth={2} />
    {grid}
    {connected && <Path d={paths[variant % paths.length]} transform={`translate(${x} ${y})`} fill="none" stroke="#417BB0" strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" />}
  </G>;
}

function ClockPanel({ index }: { index: number }) {
  const labels = ['1시 35분', '12시 15분', '7시 55분', '10시 00분'];
  return <>
    <Path d="M 33 130 L 50 40 L 120 4 L 190 40 L 207 130 Z" fill="#D9B782" stroke="#8B6D48" strokeWidth={4} />
    <Circle cx={120} cy={78} r={53} fill="#FFF9EA" stroke="#8B6D48" strokeWidth={5} />
    {Array.from({ length: 12 }, (_, i) => {
      const angle = i * Math.PI / 6 - Math.PI / 2;
      return <Circle key={i} cx={120 + Math.cos(angle) * 43} cy={78 + Math.sin(angle) * 43} r={2.2} fill="#514B3E" />;
    })}
    <Circle cx={120} cy={78} r={4} fill="#514B3E" />
    <SvgText x={120} y={162} textAnchor="middle" fontSize={17} fontWeight="700" fill="#594D3E">{labels[index]}</SvgText>
    <SvgText x={120} y={190} textAnchor="middle" fontSize={14} fill="#89775D">바늘을 그려주세요</SvgText>
  </>;
}

export function WorksheetNativePanel({ sourceNumber, index, width, height }: { sourceNumber: string; index: number; width: number; height: number }) {
  const colorWheel = sourceNumber === '64';
  const clock = sourceNumber === '79';
  const viewWidth = colorWheel ? 400 : clock ? 240 : 420;
  const viewHeight = colorWheel ? 110 : clock ? 210 : 160;
  return <Svg width={width} height={height} viewBox={`0 0 ${viewWidth} ${viewHeight}`} accessible={false}>
    <Rect width={viewWidth} height={viewHeight} rx={10} fill="#FFFDF7" />
    {colorWheel ? <ColorWheelRow index={index} /> : clock ? <ClockPanel index={index} /> : <>
      <DotGrid x={40} y={40} connected variant={sourceNumber === '75' ? index : index + 2} />
      <DotGrid x={255} y={40} connected={false} variant={index} />
      <SvgText x={93} y={153} textAnchor="middle" fontSize={15} fontWeight="700" fill="#5A6359">예시</SvgText>
      <SvgText x={308} y={153} textAnchor="middle" fontSize={15} fontWeight="700" fill="#5A6359">따라 그리기</SvgText>
      <Line x1={170} y1={82} x2={225} y2={82} stroke="#D8C898" strokeWidth={3} />
    </>}
  </Svg>;
}
