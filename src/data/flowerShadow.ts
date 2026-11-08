import type { ImageSourcePropType } from 'react-native';

export const flowerShadowExerciseId = 'flower-shadow-worksheet-4';

export type FlowerShadowQuestion = {
  number: number;
  flower: ImageSourcePropType;
  flowerDescription: string;
  shadows: readonly ImageSourcePropType[];
  correctIndex: number;
  choiceColor: string;
};

// Row 1 is the worked example in the supplied worksheet. Rows 2–6 are played.
export const flowerShadowQuestions: readonly FlowerShadowQuestion[] = [
  {
    number: 1, flower: require('../../assets/images/spatial-shadow/flower-1.png'),
    flowerDescription: '노란 꽃 두 송이와 잎이 있는 그림', choiceColor: '#238DBD', correctIndex: 2,
    shadows: [
      require('../../assets/images/spatial-shadow/shadow-1-1.png'),
      require('../../assets/images/spatial-shadow/shadow-1-2.png'),
      require('../../assets/images/spatial-shadow/shadow-1-3.png'),
      require('../../assets/images/spatial-shadow/shadow-1-4.png'),
    ],
  },
  {
    number: 2, flower: require('../../assets/images/spatial-shadow/flower-2.png'),
    flowerDescription: '아래로 고개를 숙인 파란 꽃 여러 송이', choiceColor: '#4D9D61', correctIndex: 0,
    shadows: [
      require('../../assets/images/spatial-shadow/shadow-2-1.png'),
      require('../../assets/images/spatial-shadow/shadow-2-2.png'),
      require('../../assets/images/spatial-shadow/shadow-2-3.png'),
      require('../../assets/images/spatial-shadow/shadow-2-4.png'),
    ],
  },
  {
    number: 3, flower: require('../../assets/images/spatial-shadow/flower-3.png'),
    flowerDescription: '빨간 튤립 한 송이', choiceColor: '#9752AA', correctIndex: 1,
    shadows: [
      require('../../assets/images/spatial-shadow/shadow-3-1.png'),
      require('../../assets/images/spatial-shadow/shadow-3-2.png'),
      require('../../assets/images/spatial-shadow/shadow-3-3.png'),
      require('../../assets/images/spatial-shadow/shadow-3-4.png'),
    ],
  },
  {
    number: 4, flower: require('../../assets/images/spatial-shadow/flower-4.png'),
    flowerDescription: '보라색 작은 꽃이 긴 줄기에 모여 있는 그림', choiceColor: '#D34479', correctIndex: 3,
    shadows: [
      require('../../assets/images/spatial-shadow/shadow-4-1.png'),
      require('../../assets/images/spatial-shadow/shadow-4-2.png'),
      require('../../assets/images/spatial-shadow/shadow-4-3.png'),
      require('../../assets/images/spatial-shadow/shadow-4-4.png'),
    ],
  },
  {
    number: 5, flower: require('../../assets/images/spatial-shadow/flower-5.png'),
    flowerDescription: '분홍색 장미 한 송이', choiceColor: '#C17916', correctIndex: 0,
    shadows: [
      require('../../assets/images/spatial-shadow/shadow-5-1.png'),
      require('../../assets/images/spatial-shadow/shadow-5-2.png'),
      require('../../assets/images/spatial-shadow/shadow-5-3.png'),
      require('../../assets/images/spatial-shadow/shadow-5-4.png'),
    ],
  },
  {
    number: 6, flower: require('../../assets/images/spatial-shadow/flower-6.png'),
    flowerDescription: '노란 해바라기 한 송이', choiceColor: '#238DBD', correctIndex: 3,
    shadows: [
      require('../../assets/images/spatial-shadow/shadow-6-1.png'),
      require('../../assets/images/spatial-shadow/shadow-6-2.png'),
      require('../../assets/images/spatial-shadow/shadow-6-3.png'),
      require('../../assets/images/spatial-shadow/shadow-6-4.png'),
    ],
  },
];

export const flowerShadowAnswer = flowerShadowQuestions.slice(1).map(question => question.correctIndex + 1).join(',');
