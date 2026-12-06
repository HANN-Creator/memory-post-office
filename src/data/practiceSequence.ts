import type { ActivityId } from './activities';

export const practiceCount = 100;
export const memoryPracticeId = 'daily-memory';
export const roundFeedbackDelayMs = 1400;
export type PracticeLevel = 1 | 2 | 3;

export function practiceLevel(displayedNumber: number): PracticeLevel {
  return displayedNumber <= 50 ? 1 : displayedNumber <= 75 ? 2 : 3;
}

export function isGroupedLanguageWorksheet(source: string) {
  return ['31', '35', '60', '90', '92'].includes(source);
}

// A matching board may contain several pairs. These are the number of
// exercises or pairs the learner must finish in the first and later rounds.
export const spatialWorksheetCounts: Readonly<Record<string, number>> = {
  '3': 3, '4': 5, '8': 1, '15': 4, '18': 4, '25': 3, '27': 5, '32': 4, '33': 3, '44': 5,
  '51': 6, '64': 5, '75': 2, '76': 3, '79': 4, '80': 3, '87': 2, '89': 2, '97': 5, '98': 2,
};

export const executionWorksheetCounts: Readonly<Record<string, number>> = {
  '30': 5, '42': 4, '48': 6, '52': 8, '62': 6, '63': 5, '67': 8, '71': 8, '73': 9, '81': 5, '83': 2,
};

export const recallWorksheetCounts: Readonly<Record<string, number>> = {
  '12': 3, '34': 5, '43': 1, '59': 2, '85': 1, '93': 3,
};

export function isContinuousWorksheet(source: string) {
  return isGroupedLanguageWorksheet(source) || Object.hasOwn(spatialWorksheetCounts, source) ||
    Object.hasOwn(executionWorksheetCounts, source) || Object.hasOwn(recallWorksheetCounts, source);
}

export function nextPracticePartLabel(source: string, domain: ActivityId) {
  if (source === '42') return '다른 재료 고르기';
  if (domain === 'reminiscence') return '다음 문제 풀기';
  return domain === 'spatial' ? '다음 그림 풀기' : '다음 칸 풀기';
}

export type PracticeTrack = { id: string; source: string; domain: ActivityId; title: string };
export type WorksheetProgress = { originalDone?: boolean; practiceDone: number };
export type PracticeDestination = { id: string; checkpoint?: number; review?: boolean; reviewRound?: number };
export type RoundCompletion = { id: string } & (
  | { kind: 'original'; answer: string; exerciseId?: string; requireCorrect?: boolean }
  | { kind: 'practice'; number: number; checkpoint: number; review?: boolean }
);

export function practiceOffset(id: string) {
  return id === memoryPracticeId ? 0 : 1;
}

export function practiceLimit(id: string) {
  return practiceCount - practiceOffset(id);
}

export function nextPracticeRound(round: RoundCompletion): PracticeDestination | undefined {
  const number = round.kind === 'original' ? 0 : round.number;
  if (number >= practiceLimit(round.id)) return undefined;
  return round.kind === 'practice' && round.review
    ? { id: round.id, review: true, reviewRound: number + 1 }
    : { id: round.id, checkpoint: number };
}

export function roundCompletionMessage(displayedNumber: number) {
  return displayedNumber === practiceCount ? '100회차를 모두 완료했어요.' : `${displayedNumber}회차를 완료했어요.`;
}

export function questionProgress(number: number) {
  return `${number}/${practiceCount}`;
}

export function worksheetProgressAt(
  id: string,
  local: { originalDone?: boolean; completed: number } | undefined,
  remote: WorksheetProgress | undefined,
): WorksheetProgress {
  return {
    originalDone: local?.originalDone || remote?.originalDone,
    practiceDone: Math.min(practiceLimit(id), Math.max(local?.completed ?? 0, remote?.practiceDone ?? 0)),
  };
}
