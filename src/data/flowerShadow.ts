export const flowerShadowExerciseId = 'flower-shadow-worksheet-4';

export type FlowerShadowQuestion = {
  number: number;
  flowerKind: number;
  flowerDescription: string;
  shadowKinds: readonly number[];
  correctIndex: number;
  choiceColor: string;
};

// Row 1 is the worked example. Every choice is a newly drawn vector silhouette.
const answers = [2, 0, 1, 3, 0, 3] as const;
const descriptions = [
  '노란 꽃 두 송이와 잎이 있는 그림', '아래로 고개를 숙인 파란 꽃 여러 송이',
  '빨간 튤립 한 송이', '보라색 작은 꽃이 긴 줄기에 모여 있는 그림',
  '분홍색 장미 한 송이', '노란 해바라기 한 송이',
];
const choiceColors = ['#D6EBF2', '#E3F2DE', '#F1E3F3', '#F8E0EA', '#F9ECD6', '#D6EBF2'];

export const flowerShadowQuestions: readonly FlowerShadowQuestion[] = answers.map((correctIndex, flowerKind) => {
  const distractors = [1, 2, 3, 4, 5, 0].filter(kind => kind !== flowerKind);
  const shadowKinds = Array.from({ length: 4 }, (_, index) => index === correctIndex
    ? flowerKind : distractors[index < correctIndex ? index : index - 1]);
  return {
    number: flowerKind + 1, flowerKind, flowerDescription: descriptions[flowerKind],
    shadowKinds, correctIndex, choiceColor: choiceColors[flowerKind],
  };
});

export const flowerShadowAnswer = flowerShadowQuestions.slice(1).map(question => question.correctIndex + 1).join(',');
