import type { ImageSourcePropType } from 'react-native';

export type Story = { image: ImageSourcePropType; imageDescription: string; introduction: string; body: string };

export const stories: readonly Story[] = [
  {
    image: require('../../assets/images/story-post-office.png'),
    imageDescription: '노란 하늘 아래, 빨간 우편함과 꽃이 반기는 작은 추억우체국',
    introduction: '우리 동네 작은 골목에\n‘추억우체국’이 문을 열었어요.',
    body: '이곳에서는\n익숙한 그림을 살피고 낱말을 떠올리며\n천천히 기억을 되짚어볼 수 있어요.',
  },
  {
    image: require('../../assets/images/story-activities.png'),
    imageDescription: '그림 찾기 책과 끝말잇기 카드가 놓인 책상',
    introduction: '추억우체국 안에는\n재미있는 활동이 기다리고 있어요.',
    body: '그림 찾기와 끝말잇기를 하며\n떠오르는 이야기를 나눠 보세요.\n하고 싶은 활동부터\n천천히 시작해도 괜찮아요.',
  },
];
