import { activityDomainForExercise, localDateKey, worksheetForExercise } from './activityHistory';
import type { ActivityId } from './activities';
import { memoryPracticeId, practiceLimit, worksheetProgressAt, type WorksheetProgress } from './practiceSequence';
import { worksheets } from './worksheetCatalog';
import type { Attempt } from '../services/data';

const tracks = [
  ...worksheets.map(({ id, activityId }) => ({ id, activityId })),
  { id: memoryPracticeId, activityId: 'memory' },
] satisfies { id: string; activityId: ActivityId }[];

type LocalProgress = { completed: number; originalDone?: boolean; lastDay: string };

export function selectTodayActivity(
  attempts: readonly Pick<Attempt, 'exerciseId' | 'createdAt'>[],
  saved: ReadonlyMap<string, WorksheetProgress>,
  local: Readonly<Record<string, LocalProgress>>,
  today = new Date(),
) {
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 6);
  const end = new Date(today);
  end.setHours(24, 0, 0, 0);
  const usage = new Map<ActivityId, { recentCount: number; lastUsed: number }>();
  const attemptDays = new Set<string>();

  function recordUse(domain: ActivityId, time: number) {
    if (!Number.isFinite(time) || time >= end.getTime()) return;
    const current = usage.get(domain) ?? { recentCount: 0, lastUsed: 0 };
    if (time >= start.getTime()) current.recentCount++;
    current.lastUsed = Math.max(current.lastUsed, time);
    usage.set(domain, current);
  }

  for (const attempt of attempts) {
    const worksheet = worksheetForExercise(attempt.exerciseId);
    const domain = worksheet?.activityId ?? activityDomainForExercise(attempt.exerciseId);
    const date = new Date(attempt.createdAt);
    if (!domain || !Number.isFinite(date.getTime())) continue;
    recordUse(domain, date.getTime());
    const id = worksheet?.id ?? attempt.exerciseId;
    attemptDays.add(`${id}:${localDateKey(date)}`);
  }

  const candidates = tracks.map(({ id, activityId }) => {
    const record = local[id];
    if (record && !attemptDays.has(`${id}:${record.lastDay}`)) {
      recordUse(activityId, Date.parse(`${record.lastDay}T12:00:00`));
    }
    const progress = worksheetProgressAt(id, record, saved.get(id));
    const complete = progress.practiceDone >= practiceLimit(id);
    const started = progress.originalDone || progress.practiceDone > 0;
    return { id, activityId, progress, complete, priority: complete ? 2 : started ? 1 : 0 };
  });

  candidates.sort((a, b) => {
    const left = usage.get(a.activityId);
    const right = usage.get(b.activityId);
    return a.priority - b.priority ||
      (left?.recentCount ?? 0) - (right?.recentCount ?? 0) ||
      (left?.lastUsed ?? 0) - (right?.lastUsed ?? 0);
  });
  const { id, progress, complete } = candidates[0];
  return { id, progress, review: complete };
}
