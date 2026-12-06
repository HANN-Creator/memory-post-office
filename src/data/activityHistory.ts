import { activities, type ActivityId } from './activities';
import { exercises, lessonFor } from './exercises';
import { flowerShadowExerciseId } from './flowerShadow';
import { gostopScoreExerciseId } from './gostopScore';
import { rpsColoringExerciseId } from './rpsColoring';
import { memoryPracticeId, practiceCount, practiceLimit, practiceOffset, type ActivityShareQuestion, type WorksheetProgress } from './practiceSequence';
import { worksheetFor, worksheets } from './worksheetCatalog';
import type { Attempt } from '../services/data';

const historyDomains = ['attention', 'language', 'spatial', 'sequence', 'reminiscence', 'memory'] as const satisfies readonly ActivityId[];

const worksheetAliases = new Map<string, string>([
  [rpsColoringExerciseId, 'worksheet-attention-5'],
  [gostopScoreExerciseId, 'worksheet-attention-6'],
  ['shape-connect-worksheet-3', 'worksheet-spatial-3'],
  [flowerShadowExerciseId, 'worksheet-spatial-4'],
]);
const memoryQuestions = lessonFor('memory');

export function worksheetForExercise(exerciseId: string | undefined) {
  return worksheetFor(exerciseId ? worksheetAliases.get(exerciseId) ?? exerciseId : undefined);
}

export function activityDomainForExercise(exerciseId: string): ActivityId | undefined {
  if (exerciseId === memoryPracticeId) return 'memory';
  if (exerciseId === 'picture-match-v1') return 'attention';
  return worksheetForExercise(exerciseId)?.activityId ?? exercises.find(exercise => exercise.id === exerciseId)?.activityId;
}

export function activityRecordTitle({ exerciseId, title }: Pick<Attempt, 'exerciseId' | 'title'>) {
  if (exerciseId === memoryPracticeId) return '그림 기억하기';
  if (exerciseId === 'worksheet-language-41') return '끝말잇기 · 비빔밥';
  if (exerciseId === 'worksheet-language-61') return '끝말잇기 · 거북이';
  if (exerciseId === 'worksheet-language-72') return '음식 이름 완성하기';
  return worksheetForExercise(exerciseId)?.title ?? title.replace(/\s*·\s*\d+(?:-\d+)?번$/, '');
}

export function activityRecordDetail(
  { exerciseId, answer, correct, scored }: Pick<Attempt, 'exerciseId' | 'answer' | 'correct' | 'scored'>,
  { includeReflection = true } = {},
) {
  const worksheet = exerciseId.startsWith('worksheet-') || exerciseId === memoryPracticeId;
  const checkpoint = worksheet && /^practice:([1-9]\d?|100)$/.exec(answer);
  const question = worksheet && /^question:([1-9]\d?|100)$/.exec(answer);
  if (checkpoint && correct) {
    const completed = Math.min(practiceCount, Number(checkpoint[1]) + practiceOffset(exerciseId));
    return `${completed}번까지 완료했어요.`;
  }
  if (question && correct) return `${question[1]}번 문제를 풀었어요.`;
  if (scored) return correct ? '알맞은 답을 찾았어요.' : '차근차근 살펴보았어요.';
  if (exerciseId === 'finger-exercise-step1') return '20회씩 네 세트를 마쳤어요.';
  if (exerciseId === 'finger-exercise-step2') return '왼손과 오른손을 번갈아 20회 움직였어요.';
  if (exerciseId === 'shape-connect-worksheet-1' || exerciseId === 'shape-connect-worksheet-3') {
    return '같은 모양 열두 쌍을 선으로 연결했어요.';
  }
  if (!worksheet && exercises.some(exercise => exercise.id === exerciseId && exercise.kind === 'reflection')) {
    return (includeReflection && answer.trim()) || '이야기를 나눴어요.';
  }
  return correct ? '활동을 마쳤어요.' : '활동에 참여했어요.';
}

export function activityRecordQuestion({ exerciseId, answer, correct }: Pick<Attempt, 'exerciseId' | 'answer' | 'correct'>): ActivityShareQuestion | undefined {
  if (!correct) return undefined;
  const worksheet = worksheetForExercise(exerciseId);
  const source = exerciseId === memoryPracticeId ? 'memory' : worksheet?.sourceNumber;
  if (!source) return undefined;
  const progress = /^(question|practice):([1-9]\d?|100)$/.exec(answer);
  if (!progress) return worksheet ? { source, number: 1 } : undefined;
  const number = Number(progress[2]) + (progress[1] === 'practice' ? practiceOffset(exerciseId) : 0);
  return { source, number: Math.min(practiceCount, number) };
}

export function latestActivityAttempts(attempts: readonly Attempt[]): Attempt[] {
  const latest = new Map<string, Attempt>();
  const other: Attempt[] = [];
  for (const attempt of attempts) {
    const id = worksheetAliases.get(attempt.exerciseId) ?? attempt.exerciseId;
    if (!id.startsWith('worksheet-') && id !== memoryPracticeId) {
      other.push(attempt);
      continue;
    }
    const previous = latest.get(id);
    const currentNumber = Number(/^(?:practice|question):(\d+)$/.exec(attempt.answer)?.[1] ?? 0);
    const previousNumber = Number(/^(?:practice|question):(\d+)$/.exec(previous?.answer ?? '')?.[1] ?? 0);
    if (!previous || currentNumber > previousNumber || currentNumber === previousNumber &&
      Date.parse(attempt.createdAt) > Date.parse(previous.createdAt)) latest.set(id, attempt);
  }
  return [...other, ...latest.values()].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

type CompletedActivity = {
  id: string;
  activityId: ActivityId;
  title: string;
  number?: string;
  completedAt: string;
};

export function localDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function shiftMonth(date: Date, offset: number) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}

export function calendarWeeks(month: Date) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const leadingCells = (firstDay + 6) % 7; // Monday is the first column.
  const dayCount = new Date(year, monthIndex + 1, 0).getDate();
  const rowCount = Math.ceil((leadingCells + dayCount) / 7);

  return Array.from({ length: rowCount }, (_, week) => Array.from({ length: 7 }, (_, column) => {
    const day = week * 7 + column - leadingCells + 1;
    return day >= 1 && day <= dayCount ? new Date(year, monthIndex, day) : null;
  }));
}

export function activityHistory(attempts: readonly Attempt[]) {
  const lastCompleted = new Map<string, string>();
  const worksheetProgress = new Map<string, WorksheetProgress>();
  const activeDays = new Set<string>();
  for (const attempt of attempts) {
    const date = new Date(attempt.createdAt);
    if (Number.isFinite(date.getTime())) activeDays.add(localDateKey(date));
    if (!attempt.correct && attempt.scored) continue;
    const id = worksheetAliases.get(attempt.exerciseId) ?? attempt.exerciseId;
    if (worksheetFor(id) || id === memoryPracticeId) {
      const saved = worksheetProgress.get(id) ?? { practiceDone: 0, solved: [] };
      const checkpoint = /^practice:(\d+)$/.exec(attempt.answer);
      const question = /^question:(\d+)$/.exec(attempt.answer);
      if (checkpoint) {
        const count = Number(checkpoint[1]);
        if (count > 0 && count <= practiceCount) {
          saved.practiceDone = Math.max(saved.practiceDone, Math.min(count, practiceLimit(id)));
          for (let n = 1; n <= Math.min(practiceCount, count + practiceOffset(id)); n++) saved.solved!.push(n);
        }
      } else if (question) {
        const number = Number(question[1]);
        if (number > 0 && number <= practiceCount) saved.solved!.push(number);
      } else {
        saved.originalDone = true;
        saved.solved!.push(1);
      }
      worksheetProgress.set(id, saved);
    }
    const previous = lastCompleted.get(id);
    if (!previous || date.getTime() > Date.parse(previous)) lastCompleted.set(id, attempt.createdAt);
  }
  for (const [id, saved] of worksheetProgress) {
    const solved = new Set(saved.solved);
    if (id !== memoryPracticeId && saved.originalDone) solved.add(1);
    let contiguous = 0;
    while (solved.has(contiguous + 1)) contiguous++;
    saved.practiceDone = Math.max(saved.practiceDone, Math.max(0, contiguous - practiceOffset(id)));
    saved.solved = [...solved].sort((a, b) => a - b);
  }

  const completedActivities: CompletedActivity[] = worksheets.flatMap(worksheet => {
    const completedAt = lastCompleted.get(worksheet.id);
    return completedAt ? [{
      id: worksheet.id, activityId: worksheet.activityId, title: worksheet.title, number: worksheet.sourceNumber, completedAt,
    }] : [];
  });
  const memoryPracticeDate = lastCompleted.get(memoryPracticeId);
  if (memoryPracticeDate || (memoryQuestions.length && memoryQuestions.every(question => lastCompleted.has(question.id)))) {
    const completedAt = memoryPracticeDate ?? memoryQuestions.map(question => lastCompleted.get(question.id)!)
      .reduce((latest, date) => Date.parse(date) > Date.parse(latest) ? date : latest);
    completedActivities.push({ id: 'memory', activityId: 'memory', title: activities.find(item => item.id === 'memory')!.title, completedAt });
  }
  completedActivities.sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt));

  const domains = historyDomains.map(id => {
    const activity = activities.find(item => item.id === id)!;
    const lessons = worksheets.filter(worksheet => worksheet.activityId === id);
    const hasMemoryLesson = id === 'memory' && memoryQuestions.length > 0;
    return {
      id,
      label: activity.domain,
      total: lessons.length + Number(hasMemoryLesson),
      completed: completedActivities.filter(item => item.activityId === id).length,
    };
  });

  return { activeDays, domains, completedActivities, worksheetProgress };
}
