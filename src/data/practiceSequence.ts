import type { ActivityId } from './activities';

export const practiceCount = 100;
export const memoryPracticeId = 'daily-memory';

export type PracticeTrack = { id: string; source: string; domain: ActivityId; title: string };
export type WorksheetProgress = { originalDone?: boolean; practiceDone: number };

export function practiceOffset(id: string) {
  return id === memoryPracticeId ? 0 : 1;
}

export function practiceLimit(id: string) {
  return practiceCount - practiceOffset(id);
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
