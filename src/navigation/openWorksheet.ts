import type { NavigatorScreenParams } from '@react-navigation/native';
import type { ActivityStackParamList, ActivityStackScreenProps } from './types';
import { memoryPracticeId, type WorksheetProgress } from '../data/practiceSequence';

const originalScreens = {
  'worksheet-attention-5': 'RpsColoring',
  'worksheet-attention-6': 'GostopScore',
  'worksheet-spatial-3': 'ShapeConnect',
  'worksheet-spatial-4': 'FlowerShadow',
} as const;
type OriginalScreen = typeof originalScreens[keyof typeof originalScreens];
type WorksheetDestination = Extract<NavigatorScreenParams<ActivityStackParamList>, {
  screen: 'WorksheetPlay' | 'DailyPractice' | OriginalScreen;
}>;

export function worksheetDestination(id: string, progress?: WorksheetProgress, review = false): WorksheetDestination {
  if (review) return { screen: 'DailyPractice', params: { id, review: true } };
  if (id === memoryPracticeId || progress?.originalDone || progress?.practiceDone) {
    return { screen: 'DailyPractice', params: { id, checkpoint: progress?.practiceDone ?? 0 } };
  }
  const screen = (originalScreens as Partial<Record<string, OriginalScreen>>)[id];
  return screen ? { screen } : { screen: 'WorksheetPlay', params: { id } };
}

export function openWorksheet(navigation: Pick<ActivityStackScreenProps<'Activities'>['navigation'], 'navigate'>, id: string, progress?: WorksheetProgress) {
  const destination = worksheetDestination(id, progress);
  if (destination.screen === 'WorksheetPlay' || destination.screen === 'DailyPractice') {
    navigation.navigate(destination.screen, destination.params);
  } else navigation.navigate(destination.screen);
}
