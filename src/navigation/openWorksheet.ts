import type { ActivityStackScreenProps } from './types';
import type { PracticeDestination, WorksheetProgress } from '../data/practiceSequence';

export function worksheetDestination(id: string, progress?: WorksheetProgress, review = false): {
  screen: 'DailyPractice'; params: PracticeDestination;
} {
  if (review) return { screen: 'DailyPractice', params: { id, review: true } };
  return { screen: 'DailyPractice', params: { id, checkpoint: progress?.practiceDone ?? 0,
    originalDone: progress?.originalDone, solved: progress?.solved } };
}

export function openWorksheet(navigation: Pick<ActivityStackScreenProps<'Activities'>['navigation'], 'navigate'>, id: string, progress?: WorksheetProgress) {
  const destination = worksheetDestination(id, progress);
  navigation.navigate(destination.screen, destination.params);
}
