import catalog from '../../backend/src/main/resources/catalog/exercises.json';
import type { ActivityId } from './activities';
export type ExerciseChoice = { id: string; label: string; art: string };
export type Exercise = { id: string; activityId: ActivityId; kind: 'word' | 'memory' | 'shape' | 'sequence' | 'reflection'; title: string; prompt: string; cue: string; choices: ExerciseChoice[]; answer: string; explanation: string; reference: ExerciseChoice[] };
// The server retains retired exercises for activity history and submissions from older app versions.
export const exercises = (catalog as Exercise[]).filter(exercise => !exercise.id.startsWith('word-chain-'));
export const lessonFor = (id: ActivityId) => exercises.filter(question => question.activityId === id);
export type ActivityCompletion = {
  activityId: ActivityId;
  count: number;
  correct: number;
  saved?: boolean;
  activityTitle?: string;
  summary?: string;
  unscored?: boolean;
  practiceId?: string;
  nextPracticeId?: string;
  nextPracticeCheckpoint?: number;
  nextPracticeReview?: boolean;
  nextPracticeNumber?: number;
};
export const activityInstructions: Record<ActivityId, string[]> = {
  attention: ['위의 꽃 그림을 살펴보세요.', '같은 그림을 하나 골라주세요.'],
  language: ['낱말의 마지막 글자를 살펴보세요.', '그 글자로 시작하는 낱말을 골라요.', '답을 확인하고 다음 낱말로 넘어가요.'],
  memory: ['세 가지 그림을 천천히 살펴보세요.', '준비되면 그림을 가려보세요.', '처음에 없었던 그림을 찾아요.'],
  reminiscence: ['어릴 적 우리 동네를 떠올려 보세요.', '생각나는 이야기를 편하게 적어요.'],
  spatial: ['커다란 그림자를 살펴보세요.', '모서리와 둥근 부분을 비교해요.', '같은 모양을 하나 골라주세요.'],
  sequence: ['익숙한 일의 차례를 떠올려 보세요.', '먼저 할 일부터 하나씩 눌러요.', '고른 순서를 확인해 보세요.'],
};
