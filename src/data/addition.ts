export type AdditionKind = 'bean' | 'button' | 'flower' | 'tomato';
export type AdditionProblem = { kind: AdditionKind; first: number; second: number; label: string };

export const originalAdditionProblems: readonly AdditionProblem[] = [
  { kind: 'bean', first: 3, second: 2, label: '콩' },
  { kind: 'button', first: 4, second: 3, label: '단추' },
  { kind: 'flower', first: 6, second: 1, label: '꽃' },
  { kind: 'tomato', first: 5, second: 4, label: '토마토' },
];
