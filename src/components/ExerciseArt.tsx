import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export function ExerciseArt({ name, size = 72, silhouette = false }: { name: string; size?: number; silhouette?: boolean }) {
  const gold = '#E9BD50', green = '#96AE76', coral = '#E99D79', blue = '#9BB9C0';
  const shape = silhouette ? '#626D58' : gold;
  return <Svg width={size} height={size} viewBox="0 0 100 100" accessible={false}>
    {name === 'circle' && <Circle cx={50} cy={50} r={33} fill={shape} />}
    {name === 'triangle' && <Path d="M50 13 90 83H10Z" fill={shape} stroke={shape} strokeWidth={5} strokeLinejoin="round" />}
    {name === 'square' && <Rect x={18} y={18} width={64} height={64} rx={5} fill={shape} />}
    {name === 'apple' && <><Path d="M50 32c-25-19-49 15-27 47 12 17 22 6 27 6s15 11 27-6C99 47 75 13 50 32" fill={coral} /><Path d="M50 30V14" stroke="#766445" strokeWidth={6} strokeLinecap="round" /><Ellipse cx={62} cy={19} rx={14} ry={7} fill={green} rotation={-25} origin="62,19" /></>}
    {name === 'cup' && <><Path d="M71 33h10c18 0 18 31 0 31H70" fill="none" stroke={blue} strokeWidth={9} /><Path d="M20 26h53v45q0 14-26 14T20 71Z" fill={blue} /><Ellipse cx={46} cy={27} rx={27} ry={7} fill="#DDE8E8" /></>}
    {name === 'hat' && <><Ellipse cx={50} cy={72} rx={43} ry={12} fill={gold} /><Path d="M22 67 30 28q20-12 40 0l8 39Z" fill="#F7DA85" /><Path d="m25 53 50 0 3 14H22Z" fill={coral} /></>}
    {name === 'umbrella' && <><Path d="M10 48a40 37 0 0 1 80 0q-10-10-20 0-10-10-20 0-10-10-20 0-10-10-20 0" fill={gold} /><Path d="M50 48v32c0 18 22 15 20 2" fill="none" stroke="#766445" strokeWidth={5} strokeLinecap="round" /></>}
    {name === 'tree' && <><Rect x={43} y={46} width={14} height={43} rx={4} fill="#B99D6A" /><Circle cx={50} cy={30} r={25} fill={green} /><Circle cx={30} cy={49} r={22} fill={green} /><Circle cx={70} cy={49} r={22} fill={green} /></>}
    {name === 'house' && <><Rect x={23} y={42} width={54} height={45} rx={4} fill="#F7D78B" /><Path d="M12 46 50 14 88 46" fill="#EBA87E" stroke="#EBA87E" strokeWidth={8} strokeLinejoin="round" /><Rect x={42} y={59} width={17} height={28} rx={5} fill="#A4956A" /><Rect x={62} y={51} width={10} height={12} rx={2} fill="#FFF9E8" /></>}
    {name === 'sun' && <><G stroke={gold} strokeWidth={6} strokeLinecap="round"><Path d="M50 6v9m0 70v9M6 50h9m70 0h9M19 19l7 7m48 48 7 7M19 81l7-7m48-48 7-7" /></G><Circle cx={50} cy={50} r={25} fill={gold} /></>}
    {name === 'flower' && <><Path d="M50 48v43" stroke={green} strokeWidth={6} /><Ellipse cx={36} cy={73} rx={16} ry={8} rotation={30} origin="36,73" fill={green} /><Ellipse cx={65} cy={81} rx={16} ry={8} rotation={-30} origin="65,81" fill={green} /><G fill={coral}>{[0,72,144,216,288].map(angle => <Ellipse key={angle} cx={50} cy={21} rx={12} ry={17} rotation={angle} origin="50,37" />)}</G><Circle cx={50} cy={37} r={11} fill={gold} /></>}
    {name === 'envelope' && <><Rect x={10} y={24} width={80} height={54} rx={7} fill="#F7D78B" /><Path d="m13 28 37 29 37-29M14 75l25-24m47 24L61 51" fill="none" stroke="#C8A45E" strokeWidth={3} /></>}
    {name === 'stamp' && <><Rect x={22} y={12} width={56} height={76} rx={3} fill="#FFF8DC" stroke={gold} strokeWidth={7} strokeDasharray="4 5" /><Rect x={31} y={24} width={38} height={48} rx={3} fill="#DDE7CB" /><Circle cx={50} cy={46} r={12} fill={coral} /><Circle cx={50} cy={46} r={5} fill={gold} /></>}
    {name === 'pencil' && <G rotation={35} origin="50,50"><Rect x={39} y={13} width={22} height={60} fill={gold} /><Rect x={39} y={9} width={22} height={14} rx={4} fill={coral} /><Path d="m39 73 11 20 11-20" fill="#D3B68A" /><Path d="m46 85 4 8 4-8" fill="#675C47" /></G>}
    {name === 'mailbox' && <><Rect x={27} y={13} width={46} height={64} rx={20} fill={coral} /><Rect x={35} y={37} width={30} height={6} rx={2} fill="#8F6A50" /><Rect x={34} y={48} width={32} height={17} rx={3} fill="#FFF7DF" /><Rect x={43} y={76} width={14} height={16} fill="#B99D6A" /></>}
    {name === 'water' && <><Path d="M53 13C47 30 24 49 24 66a27 27 0 0 0 54 0c0-17-19-38-25-53" fill={blue} /><Path d="M35 64q0 13 11 15" stroke="#E8F1ED" fill="none" strokeWidth={5} strokeLinecap="round" /></>}
    {name === 'soap' && <><Rect x={13} y={42} width={74} height={41} rx={18} fill={coral} /><Ellipse cx={50} cy={58} rx={21} ry={7} fill="#F4B9A0" /><Circle cx={30} cy={30} r={10} fill="#D8E8E6" /><Circle cx={58} cy={23} r={14} fill="#D8E8E6" /><Circle cx={77} cy={39} r={7} fill="#D8E8E6" /></>}
    {name === 'towel' && <><Rect x={15} y={18} width={70} height={65} rx={7} fill="#EED493" /><Path d="M22 66h56M22 73h56" stroke="#BEA56B" strokeWidth={3} /><Path d="M23 83v8m12-8v8m12-8v8m12-8v8m12-8v8" stroke="#D9BE7D" strokeWidth={4} /></>}
    {name === 'seed' && <><Ellipse cx={50} cy={78} rx={39} ry={11} fill="#BCA779" /><Path d="M50 77V42" stroke={green} strokeWidth={5} /><Ellipse cx={37} cy={42} rx={20} ry={10} rotation={35} origin="37,42" fill={green} /><Ellipse cx={65} cy={34} rx={20} ry={10} rotation={-30} origin="65,34" fill="#B3C58F" /></>}
    {name === 'watering' && <><Path d="M27 40C0 19 4 76 29 62" fill="none" stroke={green} strokeWidth={7} /><Path d="M61 52 85 30l6 12-27 33" fill={green} /><Rect x={23} y={35} width={44} height={48} rx={10} fill={green} /><Path d="m85 51-4 8m12-6-4 8" stroke={blue} strokeWidth={4} strokeLinecap="round" /></>}
    {name === 'rainbow' && <><Path d="M13 77a37 49 0 0 1 74 0" fill="none" stroke={coral} strokeWidth={12} /><Path d="M25 77a25 37 0 0 1 50 0" fill="none" stroke={gold} strokeWidth={11} /><Path d="M36 77a14 26 0 0 1 28 0" fill="none" stroke={green} strokeWidth={10} /></>}
    {name === 'snack' && <><Circle cx={50} cy={52} r={34} fill="#E4BD77" /><G fill="#A77F50"><Circle cx={40} cy={35} r={5} /><Circle cx={62} cy={48} r={5} /><Circle cx={36} cy={64} r={5} /><Circle cx={58} cy={72} r={4} /></G></>}
    {name === 'ticket' && <><Path d="M12 27h76v17a9 9 0 0 0 0 18v16H12V62a9 9 0 0 0 0-18Z" fill={gold} /><Path d="M63 32v40M25 44h26m-26 14h17" stroke="#A18243" strokeWidth={3} strokeDasharray="5 3" /></>}
  </Svg>;
}
