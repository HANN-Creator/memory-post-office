import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

export function BrainMascot({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="18 13 104 110">
              <G>
                <Path d="M70 54V33" stroke="#5E9E3E" strokeWidth={3.6} strokeLinecap="round" />
                <Path d="M70 37C63 24 46 21 40 27C44 39 58 43 70 37Z" fill="#95D066" stroke="#5E9E3E" strokeWidth={2.8} />
                <Path d="M70 35C77 21 94 18 100 24C96 36 82 41 70 35Z" fill="#8BC65B" stroke="#5E9E3E" strokeWidth={2.8} />
                <Path d="M44 28C52 31 61 34 69 37M96 25C88 28 79 32 71 35" fill="none" stroke="#68A847" strokeWidth={1.8} strokeLinecap="round" />
                <Path d="M68 96C68 104 75 111 81 110C87 109 89 102 94 100C99 98 102 93 99 88" fill="#E98A8E" stroke="#C5686D" strokeWidth={3} />
                <Path d="M41 85C32 85 27 77 31 69C29 61 36 53 45 54C49 46 60 45 68 50C76 45 88 46 92 54C101 53 108 61 106 69C110 77 105 85 96 85C94 93 84 97 75 94C69 98 59 97 54 93C46 96 39 91 41 85Z" fill="#F6A5A8" stroke="#C5686D" strokeWidth={3.2} strokeLinejoin="round" />
                <Path d="M46 62C50 60 54 62 55 65M82 61C86 59 90 61 92 64M68 51C67 55 68 58 70 60M38 74C41 72 44 73 45 75M93 74C96 72 99 73 100 75" fill="none" stroke="#D6767B" strokeWidth={2.3} strokeLinecap="round" />
                <Circle cx={57} cy={75} r={3} fill="#2A1E1E" /><Circle cx={81} cy={75} r={3} fill="#2A1E1E" />
                <Path d="M64 78C66.5 81.5 71.5 81.5 74 78" fill="none" stroke="#2A1E1E" strokeWidth={2.8} strokeLinecap="round" />
                <Ellipse cx={49} cy={80} rx={4.5} ry={2.6} fill="#EB7B82" /><Ellipse cx={89} cy={80} rx={4.5} ry={2.6} fill="#EB7B82" />
              </G>
              </Svg>;
}
