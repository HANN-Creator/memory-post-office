const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve, dirname } = require('node:path');
const { transpileModule, ModuleKind, ScriptTarget } = require('typescript');

function load(file) {
  const code = transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ModuleKind.CommonJS, target: ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', code)(name => {
    const dependency = resolve(dirname(file), name);
    return name.endsWith('.json') ? require(dependency) : load(`${dependency}.ts`);
  }, module, module.exports);
  return module.exports;
}

const { activityHistory, activityRecordDetail, activityRecordQuestion, activityRecordTitle, calendarWeeks, localDateKey, shiftMonth } = load(resolve(__dirname, '../src/data/activityHistory.ts'));

test('record titles hide worksheet numbers from legacy API records', () => {
  assert.equal(activityRecordTitle({ exerciseId: 'worksheet-attention-5', title: '학습지 활동 · 5번' }), '가위바위보 색칠하기');
  assert.equal(activityRecordTitle({ exerciseId: 'gostop-score-worksheet-6', title: '고스톱 점수 계산하기 · 6번' }), '고스톱 점수 계산하기');
  assert.equal(activityRecordTitle({ exerciseId: 'worksheet-spatial-8-part-1', title: '학습지 활동 · 8-1번' }), '학습지 활동');
});

test('history shows worksheet completions as readable text instead of stored answers', () => {
  const detail = (exerciseId, answer) => activityRecordDetail({ exerciseId, answer, scored: false, correct: true });
  assert.equal(detail('worksheet-spatial-97', '{"answers":[],"picks":["수영금지","촬영금지"],"drawn":false}'), '활동을 마쳤어요.');
  assert.equal(detail('worksheet-spatial-87', '{"answers":[],"picks":["①번","③번"],"drawn":false}'), '활동을 마쳤어요.');
  assert.equal(detail('worksheet-spatial-8', '["🐠","🦀"]'), '활동을 마쳤어요.');
  assert.equal(detail('worksheet-attention-5', 'practice:1'), '2번까지 완료했어요.');
  assert.equal(detail('daily-memory', 'practice:2'), '2번까지 완료했어요.');
  assert.equal(detail('reminiscence-town-v1', '친구들과 골목에서 놀았어요.'), '친구들과 골목에서 놀았어요.');
});

test('family sharing keeps progress summaries and omits written reflections', () => {
  const detail = (exerciseId, answer) => activityRecordDetail(
    { exerciseId, answer, scored: false, correct: true }, { includeReflection: false });
  assert.equal(detail('worksheet-attention-17', 'practice:1'), '2번까지 완료했어요.');
  assert.equal(detail('reminiscence-town-v1', '개인 메모'), '이야기를 나눴어요.');
});

test('family photos resolve the actual worksheet and question number for current and legacy records', () => {
  const question = (exerciseId, answer, correct = true) => activityRecordQuestion({ exerciseId, answer, correct });
  assert.deepEqual(question('daily-memory', 'question:32'), { source: 'memory', number: 32 });
  assert.deepEqual(question('daily-memory', 'practice:32'), { source: 'memory', number: 32 });
  assert.deepEqual(question('worksheet-attention-17', 'practice:1'), { source: '17', number: 2 });
  assert.deepEqual(question('gostop-score-worksheet-6', '21'), { source: '6', number: 1 });
  assert.equal(question('daily-memory', 'question:32', false), undefined);
  assert.equal(question('reminiscence-town-v1', '개인 메모'), undefined);
});

test('saved original results and additional checkpoints resume independently', () => {
  const attempt = (exerciseId, answer, flags = { correct: true, scored: true }) => ({
    exerciseId, answer, ...flags, createdAt: new Date(2026, 10, 28, 12).toISOString(),
  });
  const history = activityHistory([
    attempt('rps-color-worksheet-5', 'rock,paper,scissors'),
    attempt('worksheet-attention-5', 'practice:5', { correct: true, scored: false }),
    attempt('worksheet-attention-5', 'practice:2', { correct: true, scored: false }),
    attempt('gostop-score-worksheet-6', '20', { correct: false, scored: true }),
    attempt('worksheet-attention-17', 'practice:100', { correct: true, scored: false }),
  ]);
  assert.deepEqual(history.worksheetProgress.get('worksheet-attention-5'), {
    practiceDone: 5, originalDone: true, solved: [1, 2, 3, 4, 5, 6],
  });
  assert.equal(history.worksheetProgress.has('worksheet-attention-6'), false);
  assert.deepEqual(history.worksheetProgress.get('worksheet-attention-17'), {
    practiceDone: 99, solved: Array.from({ length: 100 }, (_, index) => index + 1),
  });
});

test('the calendar spans the entire month, with blanks outside it', () => {
  const february = new Date(2024, 1, 22);
  const weeks = calendarWeeks(february);
  assert.equal(weeks.length, 5);
  assert.ok(weeks.every(week => week.length === 7));
  assert.deepEqual(weeks[0].slice(0, 3), [null, null, null]);
  const dates = weeks.flat().filter(Boolean);
  assert.equal(dates[0].getDate(), 1);
  assert.equal(dates.at(-1).getDate(), 29);
  assert.equal(dates.length, 29);
  assert.equal(calendarWeeks(new Date(2026, 7, 1)).length, 6);
  assert.equal(localDateKey(shiftMonth(new Date(2026, 11, 31), 1)), '2027-01-01');
  assert.equal(localDateKey(shiftMonth(new Date(2026, 0, 31), -1)), '2025-12-01');
});

test('stamps reflect saved dates, and completed lessons are counted once', () => {
  const attempt = (exerciseId, day, correct = true, scored = true) => ({
    exerciseId, correct, scored, createdAt: new Date(2026, 10, day, 0, 5).toISOString(),
  });
  const attempts = [
    attempt('rps-color-worksheet-5', 2),
    attempt('worksheet-attention-5', 2),
    attempt('gostop-score-worksheet-6', 3, false),
    attempt('worksheet-reminiscence-12', 3, false, false),
    attempt('finger-exercise-step1', 4),
    attempt('memory-bag-v1', 4),
    attempt('memory-walk-v1', 4),
  ];
  const { activeDays, domains } = activityHistory(attempts);
  assert.deepEqual([...activeDays], ['2026-11-02', '2026-11-03', '2026-11-04']);
  assert.equal(domains.find(domain => domain.id === 'attention').completed, 1);
  assert.equal(domains.find(domain => domain.id === 'reminiscence').completed, 1);
  assert.equal(domains.find(domain => domain.id === 'memory').completed, 0);
  assert.equal(domains.reduce((total, domain) => total + domain.completed, 0), 2);
  const memory = activityHistory([...attempts, attempt('memory-post-v1', 5)]).domains.find(domain => domain.id === 'memory');
  assert.deepEqual({ completed: memory.completed, total: memory.total }, { completed: 1, total: 1 });
});

test('the completed list keeps the latest qualifying result across old and current worksheet IDs', () => {
  const attempt = (exerciseId, day, correct = true, scored = true) => ({
    exerciseId, correct, scored, createdAt: new Date(2026, 10, day, 12).toISOString(),
  });
  const history = activityHistory([
    attempt('rps-color-worksheet-5', 4, false),
    attempt('worksheet-attention-5', 3),
    attempt('rps-color-worksheet-5', 2),
    attempt('worksheet-reminiscence-12', 6, false, false),
    attempt('finger-exercise-step1', 7),
    attempt('memory-bag-v1', 2),
    attempt('memory-walk-v1', 3),
    attempt('memory-post-v1', 5),
  ]);
  assert.deepEqual(history.completedActivities.map(({ id }) => id), ['worksheet-reminiscence-12', 'memory', 'worksheet-attention-5']);
  assert.equal(history.completedActivities[2].number, '5');
  assert.equal(history.completedActivities[2].completedAt, new Date(2026, 10, 3, 12).toISOString());
});
