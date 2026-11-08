import type { ActivityId } from './activities';
import type { LatestActivity } from '../services/data';

export function selectMostRecentActivity<T extends { id: ActivityId }>(
  items: readonly T[],
  attempts: Partial<Record<ActivityId, LatestActivity>>,
): { activity: T; attempt: LatestActivity } | null {
  let mostRecent: { activity: T; attempt: LatestActivity } | null = null;
  for (const activity of items) {
    const attempt = attempts[activity.id];
    if (!attempt) continue;
    if (!mostRecent || Date.parse(attempt.createdAt) > Date.parse(mostRecent.attempt.createdAt)) {
      mostRecent = { activity, attempt };
    }
  }
  return mostRecent;
}
