export const attentionFruitLabels = {
  watermelon: '수박',
  grapes: '포도',
  strawberry: '딸기',
  banana: '바나나',
  mango: '망고',
  avocado: '아보카도',
  pomegranate: '석류',
  apple: '사과',
  pear: '배',
  peach: '복숭아',
  kiwi: '키위',
  pineapple: '파인애플',
  lemon: '레몬',
  orange: '오렌지',
  cherry: '체리',
} as const;

export type AttentionFruit = keyof typeof attentionFruitLabels;
