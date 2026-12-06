import { memoryPracticeId, practiceCount, practiceOffset, type PracticeTrack } from './practiceSequence';
import { worksheets } from './worksheetCatalog';

export const practiceTestFirstQuestion = 1;
export const practiceTestMinimum = (_source: string) => 1;
export const practiceTracks: readonly PracticeTrack[] = [
  ...worksheets.map(({ id, sourceNumber, activityId, title }) => ({
    id, source: sourceNumber, domain: activityId, title,
  })),
  { id: memoryPracticeId, source: 'memory', domain: 'memory', title: '그림 기억하기' },
];

export function practiceTestRound(id: string, input: string) {
  const track = practiceTracks.find(item => item.id === id);
  const value = input.trim();
  if (!track || !/^\d{1,3}$/.test(value)) return null;
  const displayedNumber = Number(value);
  if (displayedNumber < practiceTestMinimum(track.source) || displayedNumber > practiceCount) return null;
  return { track, displayedNumber, number: displayedNumber - practiceOffset(id) };
}

export function isLocalPracticeTest(location: Pick<Location, 'hostname' | 'search'>) {
  return ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
    && new URLSearchParams(location.search).get('practice-test') === '1';
}
