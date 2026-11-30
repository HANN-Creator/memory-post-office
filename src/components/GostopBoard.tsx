import { Image } from 'react-native';

const fullBoard = require('../../assets/images/attention-gostop/full-board.png');
const brightCards = require('../../assets/images/attention-gostop/bright.png');

export function GostopBoard({ width, height, preview = false }: { width: number; height?: number; preview?: boolean }) {
  const ratio = preview ? 200 / 395 : 1556 / 1784;
  return <Image source={preview ? brightCards : fullBoard}
    style={{ width, height: height ?? width * ratio }} resizeMode="contain" accessible={false} />;
}
