import { attentionFruitLabels, type AttentionFruit } from './attentionFruit';

export const mailCountKinds = ['letter', 'postcard', 'flower', 'star', 'butterfly', 'bird', 'heart', 'parcel'] as const;
export type MailCountKind = typeof mailCountKinds[number];
export type CountKind = AttentionFruit | MailCountKind;

export const countLabels: Record<CountKind, string> = {
  ...attentionFruitLabels,
  letter: '편지', postcard: '엽서', flower: '꽃', star: '별',
  butterfly: '나비', bird: '새', heart: '하트', parcel: '선물 상자',
};

export const countKinds = [...mailCountKinds, ...Object.keys(attentionFruitLabels) as AttentionFruit[]] as const;

function hasFinalConsonant(word: string) {
  const code = word.at(-1)!.charCodeAt(0) - 0xac00;
  return code >= 0 && code < 11172 && code % 28 !== 0;
}

export const withSubject = (word: string) => `${word}${hasFinalConsonant(word) ? '이' : '가'}`;
export const withTopic = (word: string) => `${word}${hasFinalConsonant(word) ? '은' : '는'}`;
