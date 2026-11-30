export const attentionFruitLabels = {
  watermelon: '수박',
  grapes: '포도',
  strawberry: '딸기',
  banana: '바나나',
  mango: '망고',
  avocado: '아보카도',
  pomegranate: '석류',
  apple: '사과',
} as const;

export type AttentionFruit = keyof typeof attentionFruitLabels;
