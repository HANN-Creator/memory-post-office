import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export type Attention21IconKind = 'duck' | 'panda' | 'rabbit' | 'penguin' | 'fairy' | 'elephant' | 'deer';

type Props = { kind: Attention21IconKind; small?: boolean; tone?: 'blue' | 'pink' };

export function Attention21Icon({ kind, small = false, tone = 'pink' }: Props) {
  const transform = small ? 'translate(8 11) scale(0.8)' : undefined;
  const fairyDress = tone === 'blue' ? '#86B4D9' : '#F29BAF';
  const fairyWing = tone === 'blue' ? '#C4E5F0' : '#F8D7E7';

  return <Svg width={42} height={78} viewBox="0 0 80 100" accessible={false}>
    <G transform={transform}>
      {kind === 'duck' && <>
        <Ellipse cx={43} cy={67} rx={25} ry={18} fill={small ? '#FFD869' : '#FFBF4B'} stroke="#D89A3D" strokeWidth={2} />
        <Path d="M58 65q14 1 12-12" fill="none" stroke="#D89A3D" strokeWidth={5} strokeLinecap="round" />
        <Circle cx={26} cy={42} r={17} fill={small ? '#FFE080' : '#FFD065'} stroke="#D89A3D" strokeWidth={2} />
        <Path d="M11 44 0 49l12 5Z" fill="#EE923D" stroke="#C87530" strokeWidth={1.5} />
        <Ellipse cx={45} cy={68} rx={12} ry={7} fill="#F9D678" stroke="#D9A64E" strokeWidth={1.5} />
        <Circle cx={23} cy={39} r={2.5} fill="#423C36" />
        <Path d="M36 83v9m15-9v9M30 92h13m3 0h13" stroke="#D78339" strokeWidth={3} strokeLinecap="round" />
      </>}
      {kind === 'panda' && <>
        <Ellipse cx={40} cy={70} rx={23} ry={23} fill="#403936" />
        <Ellipse cx={40} cy={67} rx={14} ry={17} fill="#FFFDF8" />
        <Circle cx={21} cy={22} r={10} fill="#403936" /><Circle cx={59} cy={22} r={10} fill="#403936" />
        <Circle cx={40} cy={43} r={24} fill="#FFFDF8" stroke="#403936" strokeWidth={2} />
        <Ellipse cx={31} cy={42} rx={7} ry={10} fill="#403936" transform="rotate(18 31 42)" />
        <Ellipse cx={49} cy={42} rx={7} ry={10} fill="#403936" transform="rotate(-18 49 42)" />
        <Circle cx={31} cy={41} r={2} fill="#FFFDF8" /><Circle cx={49} cy={41} r={2} fill="#FFFDF8" />
        <Ellipse cx={40} cy={51} rx={4} ry={3} fill="#403936" />
        <Ellipse cx={18} cy={75} rx={7} ry={11} fill="#403936" /><Ellipse cx={62} cy={75} rx={7} ry={11} fill="#403936" />
      </>}
      {kind === 'rabbit' && <>
        <Ellipse cx={28} cy={26} rx={8} ry={23} fill="#F7C7BD" stroke="#DA9C96" strokeWidth={2} transform="rotate(-12 28 26)" />
        <Ellipse cx={50} cy={25} rx={8} ry={23} fill="#F7C7BD" stroke="#DA9C96" strokeWidth={2} transform="rotate(10 50 25)" />
        <Ellipse cx={28} cy={27} rx={3} ry={17} fill="#EA9F9E" transform="rotate(-12 28 27)" />
        <Ellipse cx={50} cy={26} rx={3} ry={17} fill="#EA9F9E" transform="rotate(10 50 26)" />
        <Ellipse cx={42} cy={72} rx={22} ry={19} fill="#F9D9CE" stroke="#DA9C96" strokeWidth={2} />
        <Circle cx={39} cy={49} r={18} fill="#F9D9CE" stroke="#DA9C96" strokeWidth={2} />
        <Circle cx={53} cy={69} r={8} fill="#FFF4ED" />
        <Circle cx={33} cy={47} r={2} fill="#51443E" /><Circle cx={46} cy={47} r={2} fill="#51443E" />
        <Path d="M38 54q3 4 6 0" fill="none" stroke="#B87473" strokeWidth={2} strokeLinecap="round" />
        <Ellipse cx={29} cy={88} rx={11} ry={5} fill="#F9D9CE" stroke="#DA9C96" strokeWidth={1.5} />
      </>}
      {kind === 'penguin' && <>
        <Ellipse cx={40} cy={58} rx={25} ry={37} fill="#354553" stroke="#25343F" strokeWidth={2} />
        <Ellipse cx={40} cy={65} rx={17} ry={27} fill="#FFF8E8" />
        <Ellipse cx={21} cy={67} rx={7} ry={21} fill="#354553" transform="rotate(16 21 67)" />
        <Ellipse cx={59} cy={67} rx={7} ry={21} fill="#354553" transform="rotate(-16 59 67)" />
        <Circle cx={32} cy={37} r={3} fill="#FFFDF8" /><Circle cx={48} cy={37} r={3} fill="#FFFDF8" />
        <Circle cx={32} cy={37} r={1.5} fill="#28313B" /><Circle cx={48} cy={37} r={1.5} fill="#28313B" />
        <Path d="M34 43h12l-6 8Z" fill="#F0B34A" stroke="#CB8D39" strokeWidth={1.5} />
        <Path d="M27 91q-9 6-12 3m38-3q9 6 12 3" fill="none" stroke="#E9A644" strokeWidth={5} strokeLinecap="round" />
      </>}
      {kind === 'fairy' && <>
        <Ellipse cx={22} cy={53} rx={14} ry={19} fill={fairyWing} stroke="#BCAEC9" strokeWidth={1.5} transform="rotate(-26 22 53)" />
        <Ellipse cx={58} cy={53} rx={14} ry={19} fill={fairyWing} stroke="#BCAEC9" strokeWidth={1.5} transform="rotate(26 58 53)" />
        <Path d="M22 29q0-21 18-21t18 21v17H22Z" fill={tone === 'blue' ? '#D99D53' : '#A45B42'} />
        <Circle cx={40} cy={31} r={15} fill="#F7C69E" stroke="#BF8A70" strokeWidth={1.5} />
        <Circle cx={34} cy={30} r={1.5} fill="#483B36" /><Circle cx={46} cy={30} r={1.5} fill="#483B36" />
        <Path d="M35 37q5 4 10 0" fill="none" stroke="#A75A58" strokeWidth={1.5} strokeLinecap="round" />
        <Path d="M31 49h18l12 30H19Z" fill={fairyDress} stroke="#A87583" strokeWidth={2} />
        <Path d="M31 52 17 68m32-16 14 16M34 78l-5 16m17-16 5 16" stroke="#D69C81" strokeWidth={4} strokeLinecap="round" />
        <Path d="M28 95h8m14 0h8" stroke="#B97D6E" strokeWidth={3} strokeLinecap="round" />
        {tone === 'pink' && <Path d="m40 6 3 5 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1Z" fill="#F4C45B" />}
      </>}
      {kind === 'elephant' && <>
        <Ellipse cx={48} cy={59} rx={28} ry={24} fill="#8DB5C4" stroke="#668D9B" strokeWidth={2} />
        <Rect x={29} y={74} width={9} height={18} rx={4} fill="#8DB5C4" /><Rect x={55} y={74} width={9} height={18} rx={4} fill="#8DB5C4" />
        <Circle cx={27} cy={53} r={19} fill="#92BDCC" stroke="#668D9B" strokeWidth={2} />
        <Ellipse cx={34} cy={55} rx={12} ry={15} fill="#78A6B7" stroke="#668D9B" strokeWidth={1.5} />
        <Path d="M15 60q-5 17 1 25 4 4 9-2" fill="none" stroke="#92BDCC" strokeWidth={10} strokeLinecap="round" />
        <Circle cx={20} cy={49} r={2.5} fill="#354C59" />
        <Path d="M71 48q6 5 5 12" fill="none" stroke="#668D9B" strokeWidth={3} strokeLinecap="round" />
      </>}
      {kind === 'deer' && <>
        <Ellipse cx={49} cy={67} rx={24} ry={16} fill="#BE783F" stroke="#8E522E" strokeWidth={2} />
        <Path d="M29 64 22 39q-3-9 6-12l11 3 2 14-3 20Z" fill="#BE783F" stroke="#8E522E" strokeWidth={2} />
        <Ellipse cx={27} cy={32} rx={14} ry={10} fill="#C9894A" stroke="#8E522E" strokeWidth={2} />
        <Ellipse cx={15} cy={35} rx={5} ry={4} fill="#E7B17A" />
        <Path d="M20 22 15 13m13 10 2-12m2 11 9-13m-26 4-5-3m20 1-4-6m15 4 5-4" fill="none" stroke="#86522F" strokeWidth={3} strokeLinecap="round" />
        <Circle cx={29} cy={30} r={2} fill="#352D29" />
        <Path d="M36 79v15m16-14v14m13-14v14m-43-16v16" stroke="#92542D" strokeWidth={4} strokeLinecap="round" />
        <Path d="M69 62q9-5 8-12" fill="none" stroke="#92542D" strokeWidth={3} strokeLinecap="round" />
      </>}
    </G>
  </Svg>;
}
