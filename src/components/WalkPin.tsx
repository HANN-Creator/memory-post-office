import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { fonts } from '../theme';

export function WalkPin({ label, avoid = false, size = 36 }: { label: string; avoid?: boolean; size?: number }) {
  const color = avoid ? '#F2A060' : '#E8BF50';
  return <Svg width={size} height={size} viewBox="0 0 36 40" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Path d="M18 26v10" stroke={color} strokeWidth={3} strokeLinecap="round" />
    <Circle cx={18} cy={15} r={12.5} fill="#FFFFFF" stroke={color} strokeWidth={2.7} />
    {avoid ? <Path d="m14 11 8 8m0-8-8 8" stroke={color} strokeWidth={2} strokeLinecap="round" /> : <SvgText x={18} y={20} textAnchor="middle" fill="#A88124" fontSize={16} fontFamily={fonts.bold}>{label}</SvgText>}
  </Svg>;
}
