import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { ExecutionFood, FoodPiece } from '../data/executionFood';

export function WorksheetBulb({ color, width = 55, height = 70, number = false }: {
  color: string; width?: number | string; height?: number | string; number?: boolean;
}) {
  return <Svg width={width} height={height} viewBox="0 0 64 84" accessible={false} pointerEvents="none">
    <Path d="M32 0Q26 8 32 15" stroke="#415963" strokeWidth={3} fill="none" />
    <Rect x={21} y={8} width={22} height={19} rx={4} fill="#819298" stroke="#45575D" strokeWidth={2} />
    <Path d="M23 13H41M23 19H41" stroke="#B4C0BE" strokeWidth={2} />
    <Path d="M16 26Q8 32 9 45Q12 69 28 81Q32 85 36 80Q53 63 55 45Q56 32 48 26Q32 18 16 26Z"
      fill={color} stroke="#394C49" strokeWidth={2.2} />
    <Path d="M18 34Q13 42 19 53M24 68Q29 75 31 75" stroke="#FFFFFF" opacity={.82} strokeWidth={3.5} strokeLinecap="round" fill="none" />
    {number && <Ellipse cx={32} cy={48} rx={16.5} ry={17} fill="#FFFCF1" stroke="#FFFFFF" strokeWidth={1.5} />}
  </Svg>;
}

export function WorksheetPumpkin({ width = 68, height = 74 }: { width?: number | string; height?: number | string }) {
  return <Svg width={width} height={height} viewBox="0 0 86 85" accessible={false} pointerEvents="none">
    <Path d="M43 23Q47 15 47 8M46 17Q66 1 80 9Q76 22 55 24M41 22Q30 9 20 14Q24 26 38 24"
      fill="#77A449" stroke="#446D39" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
    <Ellipse cx={27} cy={49} rx={22} ry={26} fill="#B95124" stroke="#8B3B24" strokeWidth={2.3} />
    <Ellipse cx={59} cy={49} rx={22} ry={26} fill="#D46C2B" stroke="#8B3B24" strokeWidth={2.3} />
    <Ellipse cx={43} cy={49} rx={25} ry={29} fill="#ED8A38" stroke="#AA5427" strokeWidth={2.1} />
    <Path d="M21 33Q12 47 21 63M65 34Q73 48 65 62" stroke="#FBC27C" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    <Ellipse cx={43} cy={49} rx={20.2} ry={19} fill="#FFF8E7" stroke="#B86136" strokeWidth={1.7} />
  </Svg>;
}

export function GardenPicture({ index, size = 56 }: { index: number; size?: number }) {
  const ink = '#5B452D';
  return <Svg width={size} height={size} viewBox="0 0 90 90" accessible={false}>
    {index === 0 && <>
      {[0, 1, 2, 3, 4, 5].map(i => <Ellipse key={i} cx={45} cy={22} rx={13} ry={17} rotation={i * 60}
        originX={45} originY={45} fill={i % 2 ? '#EC8C45' : '#F4A45A'} stroke={ink} strokeWidth={2} />)}
      <Circle cx={45} cy={45} r={16} fill="#F8DA6C" stroke={ink} strokeWidth={2.5} />
      <Path d="M38 51Q45 58 52 51" fill="none" stroke={ink} strokeWidth={2.3} strokeLinecap="round" />
      <Circle cx={40} cy={43} r={2.4} fill={ink} /><Circle cx={50} cy={43} r={2.4} fill={ink} />
    </>}
    {index === 1 && <>
      <Path d="M41 43C19 15 3 31 16 49Q28 64 43 51M50 43C72 15 88 31 75 49Q63 64 47 51"
        fill="#F7F0E6" stroke={ink} strokeWidth={2.2} />
      <Ellipse cx={45} cy={55} rx={17} ry={22} fill="#F5C949" stroke={ink} strokeWidth={2.5} />
      <Path d="M30 53Q45 59 60 53M31 62Q45 70 59 62" fill="none" stroke={ink} strokeWidth={5} />
      <Circle cx={45} cy={31} r={13} fill="#F5C949" stroke={ink} strokeWidth={2.5} />
      <Path d="M42 20L35 12M49 20L55 12" stroke={ink} strokeWidth={2.8} strokeLinecap="round" />
      <Circle cx={41} cy={30} r={2.3} fill={ink} /><Circle cx={49} cy={30} r={2.3} fill={ink} />
    </>}
    {index === 2 && <>
      {[66, 57, 48, 39].map((x, i) => <Ellipse key={x} cx={x} cy={55} rx={10 + i} ry={11 + i}
        fill={i % 2 ? '#A9BD5C' : '#88A34D'} stroke={ink} strokeWidth={2} />)}
      <Ellipse cx={27} cy={43} rx={17} ry={20} fill="#B8CE68" stroke={ink} strokeWidth={2.5} />
      <Path d="M22 27L18 17M30 26L35 15M23 49Q28 54 33 49" stroke={ink} strokeWidth={2.5} strokeLinecap="round" fill="none" />
      <Circle cx={24} cy={41} r={2.6} fill={ink} /><Circle cx={32} cy={40} r={2.6} fill={ink} />
    </>}
    {index === 3 && <>
      <Path d="M45 44C30 14 6 13 10 35Q12 49 32 53Q13 61 20 71Q26 81 44 62M45 44C60 14 84 13 80 35Q78 49 58 53Q77 61 70 71Q64 81 46 62"
        fill="#80ADD9" stroke={ink} strokeWidth={2.5} />
      <Path d="M43 50Q25 28 20 36Q18 43 41 54Q22 63 29 68Q38 72 45 59M47 50Q65 28 70 36Q72 43 49 54Q68 63 61 68Q52 72 45 59"
        fill="#E691A5" stroke="#A55778" strokeWidth={1.9} />
      <Ellipse cx={45} cy={51} rx={6} ry={18} fill="#E8B657" stroke={ink} strokeWidth={2.2} />
      <Path d="M44 34L37 23M46 34L53 23" stroke={ink} strokeWidth={2.8} strokeLinecap="round" />
    </>}
  </Svg>;
}

function FoodShape({ piece }: { piece: FoodPiece }) {
  switch (piece) {
    case 'tofu': return <><Path d="M-14 0L-3 -11L15 -5L7 9L-11 7Z" fill="#F7E1AE" stroke="#AD7847" strokeWidth={1.7} /><Path d="M-14 0L4 2L15 -5M4 2L7 9" stroke="#D09859" fill="none" strokeWidth={1.4} /></>;
    case 'bean': return <>{[-10, 0, 10].map((x, i) => <Ellipse key={x} cx={x} cy={i - 1} rx={6} ry={4} fill="#D8A45E" stroke="#895735" strokeWidth={1.4} />)}</>;
    case 'sprout': return <><Path d="M-18 4Q-4 -14 10 2M-16 8Q-2 -8 14 8M-5 9Q2 -1 18 1" stroke="#F5E5B4" strokeWidth={3} fill="none" strokeLinecap="round" /><Ellipse cx={10} cy={2} rx={5} ry={3} fill="#D7A549" /><Ellipse cx={17} cy={1} rx={4} ry={2.8} fill="#BA9149" /></>;
    case 'rice': return <><Path d="M-17 3Q-13 -10 0 -11Q13 -11 17 1L12 9Q0 14 -13 8Z" fill="#FFF7E3" stroke="#D2BA8C" strokeWidth={1.5} /><Path d="M-9 2l4 -2m6 -5l4 2m0 7l5 -2" stroke="#CEBA90" strokeWidth={1.4} strokeLinecap="round" /></>;
    case 'seaweed': return <><Ellipse cx={0} cy={0} rx={16} ry={14} fill="#30483D" stroke="#20332D" strokeWidth={2} /><Ellipse cx={0} cy={0} rx={12.8} ry={10.6} fill="#F5E7C2" /><Rect x={-6} y={-5} width={6} height={7} rx={2} fill="#DA7750" /><Rect x={1} y={-3} width={7} height={7} rx={2} fill="#6E9952" /><Circle cx={-2} cy={5} r={2.8} fill="#D9A641" /></>;
    case 'grain': return <Path d="M-15 5Q-10 -8 0 -6Q8 -10 15 1Q10 9 -10 9Z" fill="#E5D9AC" stroke="#A58D60" strokeWidth={1.5} />;
    case 'beef': return <><Path d="M-16 1Q-12 -10 -3 -7Q2 -11 11 -7Q20 -4 15 5Q9 12 0 8Q-11 12 -16 1Z" fill="#A75E44" stroke="#77462F" strokeWidth={1.7} /><Path d="M-8 1Q-5 -4 4 -2L10 -4M-5 5L7 3" stroke="#DB9E6B" fill="none" strokeWidth={1.7} /></>;
    case 'rib': return <><Rect x={-22} y={-5} width={44} height={10} rx={5} fill="#F6D7AD" stroke="#986E51" strokeWidth={1.5} /><Path d="M-14 -9L13 -11Q21 -2 11 9L-12 9Q-19 2 -14 -9Z" fill="#935640" stroke="#6B4030" strokeWidth={1.8} /></>;
    case 'green': return <><Ellipse cx={-8} cy={-1} rx={7} ry={3} fill="#688D4D" stroke="#466742" strokeWidth={1.3} /><Ellipse cx={4} cy={4} rx={7} ry={3} fill="#7A9B4C" stroke="#466742" strokeWidth={1.3} /></>;
    case 'pepper': return <Path d="M-13 2Q-7 -4 -3 0Q4 5 12 -4Q11 9 0 9Q-7 8 -13 2Z" fill="#CA583F" stroke="#963A29" strokeWidth={1.6} />;
    case 'potato': return <><Path d="M-12 -3Q-7 -12 3 -9Q13 -7 15 3Q13 12 1 11Q-14 10 -12 -3Z" fill="#D9A04F" stroke="#976239" strokeWidth={1.7} /><Path d="M-5 -4l2 -1m2 9l3 -1m5 -3l2 -1" stroke="#976239" strokeWidth={1.5} /></>;
    case 'fries': return <>{[-10, -4, 3, 9].map((x, i) => <Rect key={x} x={x} y={-9} width={5.5} height={20} rx={2} rotation={i * 13 - 21} fill="#EEC15C" stroke="#A46D31" strokeWidth={1.25} />)}</>;
    case 'pancake': return <><Ellipse rx={19} ry={11} fill="#DFA555" stroke="#936435" strokeWidth={1.7} /><Path d="M-10 -2Q0 -7 10 -2M-7 5l6 -2m5 2l6 -3" fill="none" stroke="#AC6134" strokeWidth={1.5} /></>;
    case 'egg': return <><Path d="M-20 0Q-15 -12 -7 -8Q2 -15 9 -7Q20 -6 21 1Q20 12 3 11Q-8 16 -15 9Z" fill="#FFF9E8" stroke="#D0B678" strokeWidth={1.5} /><Ellipse cx={0} cy={0} rx={8} ry={7} fill="#EEAA29" stroke="#CA832B" strokeWidth={1.5} /></>;
    case 'roll': return <><Rect x={-13} y={-8} width={26} height={17} rx={6} fill="#F1C352" stroke="#AA742D" strokeWidth={1.6} /><Path d="M-9 1Q0 -7 7 -1Q10 3 3 4" fill="none" stroke="#DB9236" strokeWidth={1.5} /><Circle r={2} cx={4} cy={-3} fill="#6E9951" /></>;
    case 'custard': return <Path d="M-17 4Q-14 -9 -7 -5Q4 -11 10 -6Q18 -5 17 5Q5 12 -6 8Z" fill="#F8D87D" stroke="#C89D4A" strokeWidth={1.5} />;
    case 'fish': return <><Path d="M-21 3Q-10 -10 10 -6L20 -10L17 0L21 8L10 5Q-8 13 -21 3Z" fill="#879C9D" stroke="#5A6B6B" strokeWidth={1.7} /><Path d="M-12 3Q-1 -2 11 0" fill="none" stroke="#E5DBC2" strokeWidth={2} /><Circle cx={-13} cy={-1} r={1.7} fill="#46483D" /></>;
    case 'salmon': return <><Path d="M-19 5L-13 -8L15 -9L19 6L9 12L-10 10Z" fill="#DF905F" stroke="#A75C42" strokeWidth={1.7} /><Path d="M-10 2Q-4 -4 3 -4M-4 6Q4 0 11 -1" fill="none" stroke="#F7BE94" strokeWidth={2} /></>;
    case 'radish': return <Rect x={-13} y={-6} width={26} height={13} rx={4} fill="#F5EAD1" stroke="#C1AC80" strokeWidth={1.6} />;
    case 'rice-cake': return <><Rect x={-19} y={-6} width={38} height={13} rx={6.5} fill="#FFF7DF" stroke="#C1AC80" strokeWidth={1.6} />
      <Ellipse cx={-13} cy={.5} rx={5.5} ry={5.5} fill="#EDDCB5" stroke="#C1AC80" strokeWidth={1.1} /></>;
    case 'noodle': return <Path d="M-21 -3Q-14 -11 -6 -3Q0 6 8 -2Q15 -10 23 -2M-21 3Q-14 -5 -6 3Q0 12 8 4Q15 -4 23 4"
      fill="none" stroke="#FFF0BD" strokeWidth={4.7} strokeLinecap="round" />;
    case 'dumpling': return <><Path d="M-16 5Q-9 -15 3 -12Q14 -10 17 5Q0 14 -16 5Z" fill="#F1DDAD" stroke="#A98255" strokeWidth={1.8} /><Path d="M-5 1L-4 -6M2 1L4 -7M8 2L10 -4" stroke="#C9A66F" strokeWidth={1.5} /></>;
    case 'dough': return <><Path d="M-14 10V-1Q-18 -10 -10 -11Q-2 -16 8 -11Q17 -9 14 -1V10Z" fill="#F4DEA6" stroke="#A26A39" strokeWidth={2.6} /><Path d="M-11 -4Q0 -9 11 -4" stroke="#E4BD78" fill="none" strokeWidth={2} /></>;
    case 'cabbage':
    case 'kimchi': return <><Path d="M-16 6Q-8 -13 -1 -7Q7 -13 17 -2Q14 7 5 8L1 12Z"
      fill={piece === 'kimchi' ? '#D87645' : '#9EBA68'} stroke={piece === 'kimchi' ? '#9D4A30' : '#6B883F'} strokeWidth={1.7} /><Path d="M-11 4L8 3L13 0M-4 3L0 -3M5 3L9 6" fill="none" stroke="#F4D49A" strokeWidth={2} /></>;
  }
}

export function FoodPlate({ art, size = 120 }: { art: ExecutionFood['art']; size?: number }) {
  const board = art.dish === 'board';
  const bowl = art.dish === 'bowl';
  const places = art.pieces.length <= 2 ? [[-23, 1], [24, 0]]
    : art.pieces.length === 3 ? [[-25, -4], [6, -8], [19, 12]]
    : [[-28, -4], [3, -15], [28, -3], [-8, 13], [20, 15], [-25, 13]];
  return <Svg width={size} height={Math.round(size * .8)} viewBox="0 0 150 120" accessible={false}>
    <Rect x={2} y={2} width={146} height={116} rx={15} fill="#F6F0E4" />
    <Ellipse cx={75} cy={93} rx={55} ry={12} fill="#3D3F31" opacity={.13} />
    {board ? <Rect x={13} y={27} width={124} height={66} rx={12} fill="#C99059" stroke="#855834" strokeWidth={2.3} />
      : <Ellipse cx={75} cy={bowl ? 66 : 61} rx={60} ry={bowl ? 35 : 36}
        fill={bowl ? '#645047' : '#FDF9EF'} stroke={bowl ? '#493A34' : '#A9A182'} strokeWidth={2.7} />}
    {board ? <Rect x={20} y={32} width={110} height={55} rx={9} fill={art.tone} stroke="#B68B5B" strokeWidth={1.8} />
      : <Ellipse cx={75} cy={56} rx={bowl ? 53 : 49} ry={bowl ? 28 : 27} fill={art.tone} stroke={bowl ? '#926A47' : '#D4C6A7'} strokeWidth={2} />}
    <G transform="translate(75 56)">
      {art.pieces.map((piece, i) => <G key={i} transform={`translate(${places[i][0]} ${places[i][1]}) rotate(${(i % 3 - 1) * 15})`}>
        <FoodShape piece={piece} />
      </G>)}
    </G>
  </Svg>;
}
