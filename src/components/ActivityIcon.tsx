import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import type { ActivityId } from '../data/activities';
import { fonts } from '../theme';

export function ActivityIcon({ name, size = 36 }: { name: ActivityId; size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
    {name === 'attention' && <><Rect x={1} y={3} width={25} height={30} rx={5} fill="#E5D9AE" /><Rect x={9} y={7} width={28} height={30} rx={5} fill="#FFFEF5" stroke="#C9B879" strokeWidth={1.2} /><Path d="M23 22v10" stroke="#8A9F69" strokeWidth={2} /><G fill="#EE9D73">{[0, 72, 144, 216, 288].map(angle => <Ellipse key={angle} cx={23} cy={16} rx={3} ry={4} rotation={angle} origin="23,20" />)}</G><Circle cx={23} cy={20} r={2.5} fill="#F6CE69" /></>}
    {name === 'language' && <><Path d="M7 23 6 31l10-9" fill="#D6E2BE" /><Rect x={1} y={3} width={27} height={23} rx={7} fill="#D6E2BE" /><Rect x={13} y={15} width={26} height={21} rx={7} fill="#FFFCED" stroke="#9DAD81" /><SvgText x={7} y={21} fontFamily={fonts.bold} fontSize={16} fill="#6A7D52">가</SvgText><SvgText x={18} y={31} fontFamily={fonts.bold} fontSize={16} fill="#6A7D52">나</SvgText></>}
    {name === 'memory' && <><Rect x={1} y={6} width={24} height={30} rx={5} fill="#E9BEA6" /><Rect x={13} y={2} width={26} height={35} rx={5} fill="#FFF9EC" stroke="#D09D7C" strokeWidth={1.2} /><Path d="M26 28 18 20c-6-7 3-13 8-6 5-7 14-1 8 6Z" fill="#E39C77" /></>}
    {name === 'reminiscence' && <><Rect x={2} y={2} width={36} height={35} rx={4} fill="#FFFEF8" stroke="#B5AB86" strokeWidth={1.2} /><Rect x={6} y={6} width={28} height={23} rx={2} fill="#F8E9B5" /><Circle cx={12} cy={12} r={3.5} fill="#F4CB6C" /><Path d="m6 24 9-8 7 6 12-7v14H6Z" fill="#BDCE9C" /><Rect x={19} y={17} width={11} height={12} rx={1} fill="#FFF9E7" /><Path d="m17 18 8-7 8 7Z" fill="#DBAA82" /><Rect x={24} y={23} width={3} height={6} fill="#B7A27A" /><Path d="M13 33h14" stroke="#C7BD9D" strokeWidth={1.6} /></>}
    {name === 'spatial' && <><Circle cx={11} cy={10} r={9} fill="#F3D47C" /><Path d="m28 2 11 18H17Z" fill="#9CB481" /><Rect x={3} y={23} width={18} height={16} rx={4} fill="#D2DEBD" /><Rect x={25} y={24} width={14} height={15} rx={3} fill="#EFBD94" /></>}
    {name === 'sequence' && <>{[{ x: 1, y: 24, n: '1', fill: '#EFE0AE' }, { x: 13, y: 13, n: '2', fill: '#D5DFBA' }, { x: 25, y: 2, n: '3', fill: '#F2CA8B' }].map(item => <G key={item.n}><Rect x={item.x} y={item.y} width={14} height={15} rx={4} fill={item.fill} /><SvgText x={item.x + 7} y={item.y + 12} textAnchor="middle" fontFamily={fonts.bold} fontSize={11} fill="#6F7550">{item.n}</SvgText></G>)}</>}
  </Svg>;
}
