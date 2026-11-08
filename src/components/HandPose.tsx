import { Image } from 'react-native';

const handImages = {
  fist: require('../../assets/images/hands/raised-fist.png'),
  open: require('../../assets/images/hands/open.png'),
};

export function HandPose({ pose, size = 92 }: { pose: 'fist' | 'open'; size?: number }) {
  return <Image source={handImages[pose]} style={{ width: size, height: size }} resizeMode="contain" accessible={false} />;
}
