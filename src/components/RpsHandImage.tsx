import { Image, View } from 'react-native';
import { rpsHandLabels, type RpsHand } from '../data/rpsColoring';

const source = require('../../assets/images/worksheet-redesign/5-rps-hands.png');
const indexes: Record<RpsHand, number> = { scissors: 0, paper: 1, rock: 2 };

export function RpsHandImage({ hand, size = 100, tintColor }: { hand: RpsHand; size?: number; tintColor?: string }) {
  const index = indexes[hand];
  return <View accessible accessibilityLabel={`${rpsHandLabels[hand]} 손 그림`}
    style={{ width: size, height: size, overflow: 'hidden', alignSelf: 'center' }}>
    {!!tintColor && <Image source={source} accessible={false} resizeMode="stretch"
      style={{ position: 'absolute', top: 0, left: -index * size, width: size * 3, height: size, tintColor }} />}
    <Image source={source} accessible={false} resizeMode="stretch"
      style={{ position: 'absolute', top: 0, left: -index * size, width: size * 3, height: size, opacity: tintColor ? 0.62 : 1 }} />
  </View>;
}
