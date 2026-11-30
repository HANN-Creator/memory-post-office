import Svg, { Circle, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';

function Flag({ kind, x, y }: { kind: number; x: number; y: number }) {
  const w = 82; const h = 53;
  return <G transform={`translate(${x} ${y})`}>
    <Rect width={w} height={h} rx={3} fill="#FFFFFF" stroke="#554C3C" strokeWidth={2} />
    {kind === 0 && <>
      <Polygon points="1,1 80,1 1,50" fill="#3A6A9A" />
      <Polygon points="81,3 81,52 2,52" fill="#3F995F" />
      <Path d="M0 52 L76 0 L82 0 L82 8 L10 53 Z" fill="#D94D50" stroke="#FFFFFF" strokeWidth={3} />
      <Circle cx={16} cy={13} r={6} fill="#F4CD4C" />
    </>}
    {kind === 1 && <><Rect y={0} width={82} height={18} fill="#C94B4A" /><Rect y={35} width={82} height={18} fill="#35639B" /></>}
    {kind === 2 && <>
      <Circle cx={41} cy={26} r={14} fill="#D84848" />
      <Path d="M27 26 Q41 11 41 26 Q41 40 55 26 A14 14 0 0 1 27 26" fill="#3168A5" />
      {[17, 58].map(xx => <G key={xx}><Line x1={xx} y1={13} x2={xx + 12} y2={13} stroke="#252A2D" strokeWidth={3} /><Line x1={xx} y1={38} x2={xx + 12} y2={38} stroke="#252A2D" strokeWidth={3} /></G>)}
    </>}
    {kind === 3 && <>
      {[0, 1, 2, 3, 4, 5, 6].map(i => <Rect key={i} y={i * 7.5} width={82} height={7.5} fill={i % 2 === 0 ? '#C93F49' : '#FFFFFF'} />)}
      <Rect width={35} height={30} fill="#31558F" /><SvgText x={17} y={22} textAnchor="middle" fontSize={20} fill="#FFFFFF">★</SvgText>
    </>}
    {kind === 4 && <>
      <Rect width={82} height={53} fill="#247A48" />
      <Polygon points="0,0 82,53 82,39 17,0" fill="#F5D15A" />
      <Polygon points="82,0 0,53 0,39 65,0" fill="#F5D15A" />
      <Polygon points="0,0 82,53 82,47 9,0" fill="#202525" />
      <Polygon points="82,0 0,53 0,47 73,0" fill="#202525" />
    </>}
    {kind === 5 && <>
      <Rect width={82} height={53} fill="#338752" />
      <Polygon points="41,4 77,26 41,49 5,26" fill="#F1CC52" />
      <Circle cx={41} cy={26} r={13} fill="#295C9C" />
      <Path d="M29 25 Q41 19 53 27" fill="none" stroke="#FFFFFF" strokeWidth={3} />
    </>}
    <Rect width={w} height={h} rx={3} fill="none" stroke="#554C3C" strokeWidth={2} />
  </G>;
}

function FlagBoard() {
  const left = [0, 1, 2, 3, 4, 5];
  const right = [2, 5, 0, 3, 1, 4];
  return <>
    <SvgText x={65} y={35} textAnchor="middle" fontSize={19} fontWeight="700" fill="#4E4D3E">왼쪽</SvgText>
    <SvgText x={275} y={35} textAnchor="middle" fontSize={19} fontWeight="700" fill="#4E4D3E">오른쪽</SvgText>
    {left.map((kind, index) => <G key={`left-${index}`}><Flag kind={kind} x={25} y={53 + index * 93} /><SvgText x={65} y={126 + index * 93} textAnchor="middle" fontSize={17} fill="#6C6350">{index + 1}</SvgText></G>)}
    {right.map((kind, index) => <G key={`right-${index}`}><Flag kind={kind} x={233} y={53 + index * 93} /><SvgText x={274} y={126 + index * 93} textAnchor="middle" fontSize={17} fill="#6C6350">{index + 1}</SvgText></G>)}
  </>;
}

function JuiceBoard() {
  const drinks = ['#F3AA4E', '#C94F75', '#91BA58'];
  return <>
    <SvgText x={78} y={38} textAnchor="middle" fontSize={19} fontWeight="700" fill="#4E4D3E">주스</SvgText>
    <SvgText x={268} y={38} textAnchor="middle" fontSize={19} fontWeight="700" fill="#4E4D3E">과일</SvgText>
    {drinks.map((color, index) => <G key={index} transform={`translate(37 ${65 + index * 160})`}>
      <Path d="M18 5 L101 5 L91 107 Q60 120 28 107 Z" fill="#FFFFFF" stroke="#5C7470" strokeWidth={4} />
      <Path d="M25 27 L94 27 L87 102 Q60 113 34 102 Z" fill={color} />
      <Path d="M61 25 L70 -10" stroke="#5C7470" strokeWidth={5} strokeLinecap="round" />
    </G>)}
    <G transform="translate(267 114)"><Path d="M-37 0 Q-8 -47 37 0 Q18 35 -18 35 Z" fill="#8FC36B" stroke="#688E52" strokeWidth={4} /><Path d="M-28 0 Q0 -29 29 0" fill="none" stroke="#F9F3D6" strokeWidth={12} /></G>
    <G transform="translate(267 274)"><Path d="M-39 0 Q-18 -37 0 -28 Q20 -37 39 0 Q16 35 0 30 Q-17 35 -39 0 Z" fill="#F4B355" stroke="#B8763E" strokeWidth={4} /><Path d="M0 -29 L0 30" stroke="#F6D99E" strokeWidth={4} /></G>
    <G transform="translate(267 436)"><Circle cx={-20} cy={6} r={22} fill="#C9455D" stroke="#8A4248" strokeWidth={4} /><Circle cx={20} cy={6} r={22} fill="#D34E65" stroke="#8A4248" strokeWidth={4} /><Path d="M-20 -17 Q-22 -46 0 -52 Q22 -45 20 -17" fill="none" stroke="#618C54" strokeWidth={5} /><Path d="M0 -52 Q15 -58 25 -51" fill="none" stroke="#618C54" strokeWidth={5} /></G>
  </>;
}

function YutBoard() {
  const perimeter = [
    ...Array.from({ length: 5 }, (_, i) => ({ x: 48 + i * 61, y: 186 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 292, y: 247 + i * 61 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 231 - i * 61, y: 430 })),
    ...Array.from({ length: 3 }, (_, i) => ({ x: 48, y: 369 - i * 61 })),
  ];
  return <>
    <SvgText x={170} y={42} textAnchor="middle" fontSize={20} fontWeight="700" fill="#4E4D3E">윷의 이름을 적고 길을 따라가요</SvgText>
    {[0, 1, 2, 3].map(i => <G key={i} transform={`translate(${52 + i * 61} 68)`}>
      <Rect width={40} height={73} rx={7} fill="#D9AE75" stroke="#835C37" strokeWidth={3} />
      {i < 3 && <Path d="M10 20 L30 44 M30 20 L10 44" fill="none" stroke="#774A2D" strokeWidth={4} />}
    </G>)}
    <Path d="M48 186 H292 V430 H48 Z M48 186 L292 430 M292 186 L48 430" fill="none" stroke="#B6C2A0" strokeWidth={3} />
    {perimeter.map((point, index) => <Circle key={index} cx={point.x} cy={point.y} r={16} fill="#A5BA73" stroke="#506B43" strokeWidth={3} />)}
    {[0, 1, 2].map(i => <Circle key={i} cx={109 + i * 61} cy={247 + i * 61} r={13} fill="#A5BA73" stroke="#506B43" strokeWidth={3} />)}
    {[0, 1, 2].map(i => <Circle key={`other-${i}`} cx={231 - i * 61} cy={247 + i * 61} r={13} fill="#A5BA73" stroke="#506B43" strokeWidth={3} />)}
    <Circle cx={292} cy={430} r={19} fill="#E67C6D" stroke="#84513E" strokeWidth={3} />
    <SvgText x={273} y={474} fontSize={16} fontWeight="700" fill="#785B43">출발</SvgText>
  </>;
}

export function WorksheetNativeDrawingGuide({ sourceNumber, width, height }: { sourceNumber: string; width: number; height: number }) {
  const boardHeight = sourceNumber === '51' ? 620 : 550;
  return <Svg width={width} height={height} viewBox={`0 0 340 ${boardHeight}`} accessible={false}>
    <Rect width={340} height={boardHeight} rx={18} fill="#FFFEFA" />
    {sourceNumber === '51' ? <FlagBoard /> : sourceNumber === '76' ? <JuiceBoard /> : <YutBoard />}
  </Svg>;
}
