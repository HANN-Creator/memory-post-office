import { Image } from 'react-native';

const handImages = {
  fist: require('../../assets/images/hands/raised-fist.png'),
  open: require('../../assets/images/hands/open.png'),
};

export function HandPose({ pose, hand, size = 92 }: { pose: 'fist' | 'open'; hand?: 'left' | 'right'; size?: number }) {
  return <Image source={handImages[pose]} style={{ width: size, height: size, transform: hand === 'right' ? [{ scaleX: -1 }] : undefined }} resizeMode="contain" accessible={false} />;
}
