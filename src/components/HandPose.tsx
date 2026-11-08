import Svg, { G, Path, Rect } from 'react-native-svg';

export function HandPose({ pose, size = 92 }: { pose: 'fist' | 'open'; size?: number }) {
  const skin = '#EAA77F';
  const shade = '#CD8460';
  return <Svg width={size} height={size} viewBox="0 0 180 180" accessible={false}>
    {pose === 'open' ? <G fill={skin}>
      <Rect x={72} y={119} width={39} height={47} rx={17} />
      <Rect x={45} y={28} width={19} height={74} rx={9.5} />
      <Rect x={67} y={11} width={19} height={84} rx={9.5} />
      <Rect x={89} y={7} width={19} height={88} rx={9.5} />
      <Rect x={111} y={20} width={19} height={78} rx={9.5} />
      <Path d="M50 77 31 64c-8-5-17-2-21 5-4 7-1 15 6 20l31 25 10-16Z" />
      <Rect x={43} y={63} width={91} height={72} rx={31} />
    </G> : <G>
      <Rect x={71} y={120} width={41} height={47} rx={17} fill={skin} />
      <Rect x={47} y={49} width={89} height={78} rx={28} fill={skin} />
      <Rect x={54} y={34} width={19} height={45} rx={9.5} fill={skin} />
      <Rect x={75} y={29} width={19} height={45} rx={9.5} fill={skin} />
      <Rect x={96} y={31} width={19} height={43} rx={9.5} fill={skin} />
      <Rect x={117} y={42} width={17} height={37} rx={8.5} fill={skin} />
      <Path d="M51 78 36 69c-7-4-16-1-19 6-3 7 0 15 7 19l24 15" fill="none" stroke={skin} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M55 82c20 8 43 8 66 0M55 100c18 7 39 7 58 0" fill="none" stroke={shade} strokeWidth={3} strokeLinecap="round" />
    </G>}
  </Svg>;
}
