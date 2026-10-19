import type { ImageSourcePropType } from 'react-native';

export type Story = { image: ImageSourcePropType; imageDescription: string; introduction: string; body: string };

export const stories: readonly Story[] = [
  {
    image: require('../../assets/images/story-post-office.png'),
    imageDescription: '노란 하늘 아래, 빨간 우편함과 꽃이 반기는 작은 추억우체국',
    introduction: '우리 동네 작은 골목에\n‘추억우체국’이 문을 열었어요.',
    body: '이곳에서는\n산책길에서 만난 작은 풍경과\n그림과 낱말 속에서 떠오른 이야기가\n한 장의 소중한 엽서가 된답니다.',
  },
  {
    image: require('../../assets/images/story-walk.png'),
    imageDescription: '노란 운동화를 신고 꽃이 핀 산책길을 천천히 걷는 모습',
    introduction: '우체국을 나서니\n기분 좋은 산책길이 펼쳐졌어요.',
    body: '천천히 걸으며\n길가의 꽃과 나무를 만나 보세요.\n오늘 눈에 들어온 작은 풍경이\n첫 번째 추억 엽서가 된답니다.',
  },
  {
    image: require('../../assets/images/story-activities.png'),
    imageDescription: '그림 찾기 책과 끝말잇기 카드, 꽃 우표와 엽서가 놓인 책상',
    introduction: '산책을 마치고 돌아오니\n재미있는 활동이 기다리고 있어요.',
    body: '그림 찾기와 끝말잇기를 하며\n떠오르는 이야기를 나눠 보세요.\n즐겁게 활동하고 모은 우표로\n나만의 엽서를 꾸밀 수 있답니다.',
  },
];
