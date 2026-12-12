import { ApiError } from './api';
import { centerService } from './centers';
import { dataService } from './data';
import { acknowledgePracticeUpload, acknowledgeQuestionOutcome, pendingPracticeUploads, pendingQuestionOutcomes } from './practiceProgress';
import { getSession } from './session';

const syncing = new Map<string, Promise<void>>();

export function syncPracticeHistory(owner: string): Promise<void> {
  const active = syncing.get(owner);
  if (active) return active;
  const run = uploadPending(owner).finally(() => { syncing.delete(owner); });
  syncing.set(owner, run);
  return run;
}

async function uploadPending(owner: string) {
  const deferred = new Set<string>();
  while (getSession()?.user.id === owner) {
    const outcome = (await pendingQuestionOutcomes(owner)).find(item => !deferred.has(item.requestId));
    if (getSession()?.user.id !== owner) return;
    if (outcome) {
      try {
        await centerService.recordOutcome(outcome);
        await acknowledgeQuestionOutcome(owner, outcome.requestId);
      } catch (error) {
        if (!(error instanceof ApiError) || ![400, 403, 404, 409].includes(error.status)) return;
        deferred.add(outcome.requestId);
      }
      continue;
    }
    const upload = (await pendingPracticeUploads(owner)).find(item => !deferred.has(item.requestId));
    if (!upload || getSession()?.user.id !== owner) return;
    try {
      await dataService.submitExercise(upload.requestId, upload.id,
        upload.question === undefined ? `practice:${upload.completed}` : `question:${upload.question}`, upload.createdAt);
      await acknowledgePracticeUpload(owner, upload);
    } catch (error) {
      // An older backend can reject a particular activity. Keep it queued while sending the others.
      if (!(error instanceof ApiError) || error.status !== 400) return;
      deferred.add(upload.requestId);
    }
  }
}
