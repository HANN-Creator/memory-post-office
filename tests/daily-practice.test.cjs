const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

require.extensions['.ts'] = (mod, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  mod._compile(outputText, filename);
};

const { worksheets } = require('../src/data/worksheetCatalog.ts');
const { singlePracticeQuestion, questionLevel } = require('../src/data/singlePracticeQuestion.ts');
const { practiceCount, practiceLevel, roundCompletionMessage, worksheetProgressAt } = require('../src/data/practiceSequence.ts');
const { practiceTestRound, practiceTracks } = require('../src/data/practiceTest.ts');
const { activityHistory, latestActivityAttempts } = require('../src/data/activityHistory.ts');
const { worksheetDestination } = require('../src/navigation/openWorksheet.ts');

const source = (number, question) => singlePracticeQuestion(number, question);

test('the original Gostop board and single-question directions are used in the daily practice flow', () => {
  assert.equal(source('6', 1).fullGostopBoard, true);
  assert.equal(source('6', 1).answer, '21');
  assert.equal(source('6', 2).fullGostopBoard, false);
  assert.deepEqual(source('6', 71).groups.map(group => group.cards.length), [3, 3, 21]);
  assert.match(source('46', 1).prompt, /연결된 글자/);
  const color = source('49', 1);
  assert.equal(color.grids.length, 2);
  assert.match(color.prompt, /아래 표의 숫자/);
});

function assertOneTask(part, label) {
  assert.notEqual(part.kind, 'language-group', label);
  const fields = {
    'number-worksheet': 'cards', addition: 'problems',
    'fruit-equations': 'equations', 'wall-maze': 'puzzles', 'numbered-dots': 'puzzles',
    'dot-tracing': 'routes', 'shape-differences': 'puzzles', 'clock-reading': 'clocks',
  };
  const field = fields[part.kind];
  if (field) assert.equal(part[field].length, 1, `${label}: ${field}`);
  if (part.kind === 'number-color-grid') assert.equal(part.grids.length, 2, label); // example + task
  if (['pick', 'memory'].includes(part.kind) && part.options.length) {
    assert.ok(part.options.some(choice => choice.text === part.answer || choice.symbol === part.answer), `${label}: answer absent`);
  }
}

test('the active catalog removes the requested activities and retains merged parents', () => {
  const sources = new Set(worksheets.map(item => `${item.activityId}:${item.sourceNumber}`));
  const removed = {
    sequence: ['42', '62'],
    spatial: ['27', '44', '51', '75', '76', '80', '97', '98'],
    language: ['7', '14', '20', '26', '35', '57', '60', '68', '82', '90'],
    attention: ['24', '45', '50', '88', '95', '100'],
    reminiscence: ['85'],
  };
  for (const [domain, numbers] of Object.entries(removed)) {
    for (const number of numbers) assert.equal(sources.has(`${domain}:${number}`), false, `${domain}:${number}`);
  }
  for (const key of ['sequence:30', 'spatial:15', 'spatial:33', 'attention:17', 'attention:78']) {
    assert.ok(sources.has(key), key);
  }
  const title = number => worksheets.find(item => item.sourceNumber === number)?.title;
  assert.equal(title('13'), '끝말잇기');
  assert.equal(title('15'), '그림자 맞추기');
  assert.equal(title('39'), '개수 세기');
  assert.equal(title('46'), '속담 만들기');
  assert.equal(title('89'), '테트리스');
});

test('each visible activity has 100 distinct, independently completed entries', () => {
  assert.equal(practiceCount, 100);
  assert.equal(practiceTracks.length, worksheets.length + 1);
  for (const track of practiceTracks) {
    const keys = new Set();
    for (let number = 1; number <= 100; number++) {
      const part = source(track.source, number);
      assertOneTask(part, `${track.source}:${number}`);
      const key = JSON.stringify(part);
      assert.equal(keys.has(key), false, `${track.source}:${number} repeats a question`);
      keys.add(key);
    }
    assert.equal(keys.size, 100, track.source);
  }
});

test('each of the 100 weather forecasts keeps three answerable questions on the same table', () => {
  const tables = new Set();
  for (let number = 1; number <= 100; number++) {
    const round = source('12', number);
    const key = JSON.stringify([round.month, round.forecast]);
    assert.ok(!tables.has(key), `repeated forecast ${number}`);
    tables.add(key);
    assert.equal(round.questions.length, 3);
    assert.equal(new Set(round.questions.map(question => question.prompt)).size, 3);
    for (const question of round.questions) {
      assert.ok(question.options.includes(question.answer));
      assert.ok(question.answer.split(', ').every(day => round.forecast.some(entry => entry.day === day)));
    }
  }
});

test('both proverb activities have 100 unique sayings and every maze path spells its saying', () => {
  const { glyphs } = require('../src/data/wordChoiceIcons.json');
  const sentences = { '31': new Set(), '46': new Set() };
  for (let number = 1; number <= 100; number++) {
    const choice = source('31', number);
    sentences['31'].add(choice.sentence);
    if (choice.pictures.kind === 'symbols') choice.pictures.symbols.forEach(symbol => assert.ok(symbol in glyphs));
    const { puzzle } = source('46', number);
    sentences['46'].add(puzzle.sentence);
    assert.ok(puzzle.nodes.every(node => typeof node.syllable === 'string'));
    assert.equal(puzzle.solution.map(node => puzzle.nodes[node].syllable).join(''), puzzle.sentence.replace(/[ .]/g, ''));
    assert.equal(new Set(puzzle.solution).size, puzzle.solution.length);
    puzzle.solution.slice(1).forEach((to, index) => {
      const from = puzzle.solution[index];
      assert.ok(puzzle.edges.some(([a, b]) => a === from && b === to || b === from && a === to));
    });
  }
  assert.equal(sentences['31'].size, 100);
  assert.equal(sentences['46'].size, 100);
});

test('levels and problem counts match the requested boundaries', () => {
  assert.deepEqual([1, 35, 36, 70, 71, 100].map(practiceLevel), [1, 1, 2, 2, 3, 3]);
  assert.deepEqual([1, 30, 31, 65, 66, 100].map(number => questionLevel('8', number)), [1, 1, 2, 2, 3, 3]);
  for (const mixed of ['13', '15', '17', '18', '31', '32', '33', '46', '78', '79', '87', '89', '92']) {
    assert.equal(questionLevel(mixed, 42), undefined, mixed);
  }
  assert.equal(roundCompletionMessage(32), '32번 문제까지 완료했어요.');
  assert.equal(roundCompletionMessage(100), '100문항을 모두 완료했어요.');
  for (const [number, count] of [[1, 3], [35, 3], [36, 4], [70, 4], [71, 5], [100, 5]]) {
    assert.equal(source('memory', number).display.length, count, `memory ${number}`);
  }
  for (const [number, size] of [[1, 2], [30, 2], [31, 3], [65, 3], [66, 4], [100, 4]]) {
    assert.equal(source('8', number).result.length, size * size, `sudoku ${number}`);
  }
});

test('selected levels change the task and keep the answer within the requested limits', () => {
  for (const [number, expected] of [[1, 4], [36, 6], [71, 8]]) {
    const count = source('39', number);
    assert.equal(count.answers[count.target], expected);
    assert.equal(count.rows.flat().filter(kind => kind === count.target).length, expected);
  }
  assert.ok(new Set(Array.from({ length: 100 }, (_, i) => source('39', i + 1).target)).size > 8);
  assert.ok(Array.from({ length: 100 }, (_, i) => source('39', i + 1).target).some(kind => kind === 'letter'));
  for (const [number, size] of [[1, 2], [36, 3], [71, 4]]) {
    const card = source('48', number);
    assert.equal(card.cards.length, 1);
    assert.equal(card.cards[0].tokens.filter(token => typeof token === 'number').length, size);
    assert.ok(card.cards[0].answer <= (size === 2 ? 20 : 30));
  }
  for (const number of [5, 35, 70, 100]) {
    const word = source('63', number);
    assert.equal(word.kind, 'pick');
    assert.equal(word.prompt, '아래 빈칸에 들어갈 알맞은 단어는 무엇일까요?');
    assert.equal(word.options.length, 4);
    assert.ok(word.options.some(option => option.text === word.answer));
  }
  for (const [number, dots] of [[1, 7], [36, 8], [71, 10]]) {
    assert.equal(source('25', number).puzzles[0].length, dots);
  }
  for (const number of [71, 85, 100]) {
    assert.deepEqual(source('6', number).groups.map(group => group.cards.length), [3, 3, 21]);
  }
  assert.equal(source('93', 1).result, '걸');
  assert.equal(source('93', 1).sticks.filter(Boolean).length, 3);
});

test('addition keeps the original opening and caps both sides in levels two and three', () => {
  assert.deepEqual(source('63', 1).cards[0].tokens, ['10', '+', '30', '=', null, '+', '20']);
  for (const [first, last, cap] of [[36, 70, 50], [71, 100, 60]]) {
    for (let number = first; number <= last; number++) {
      const part = source('63', number);
      if (number % 5 === 0) {
        assert.equal(part.kind, 'pick', 'Every fifth question is a word choice');
        continue;
      }

      assert.equal(part.kind, 'number-worksheet');
      const [{ tokens, answer }] = part.cards;
      const [left, , operand, , , , right] = tokens;
      const sum = Number(left) + Number(operand);
      assert.equal(sum, answer + Number(right), 'Both sides must equal the same sum');
      assert.ok([Number(left), Number(operand), answer, Number(right)].every(n => n > 0), 'Operands must be positive');
      assert.ok(sum <= cap, 'Question ' + number + ' exceeds the sum limit of ' + cap);
    }
  }
});

test('word chains, singers and object associations do not repeat their answer or pair', () => {
  const chain = Array.from({ length: 100 }, (_, i) => source('13', i + 1));
  assert.equal(new Set(chain.map(item => item.answer)).size, 100);
  for (const item of chain) {
    const start = /‘(.+)’/.exec(item.prompt)?.[1];
    assert.ok(start && start.at(-1) === item.answer[0], item.prompt);
  }
  for (const number of ['34', '59']) {
    const questions = Array.from({ length: 100 }, (_, i) => source(number, i + 1));
    assert.equal(new Set(questions.map(item => item.answer)).size, 100, number);
    assert.ok(questions.every(item => item.options.includes(item.answer)), number);
  }
});

test('pipeline boards and Tetris silhouettes each change across all 100 questions', () => {
  const pipes = Array.from({ length: 100 }, (_, i) => source('87', i + 1));
  assert.equal(new Set(pipes.map(part => JSON.stringify([part.answer, part.display[0].pipeGap, part.display[0].shape]))).size, 100);
  const blocks = Array.from({ length: 100 }, (_, i) => source('89', i + 1));
  const silhouette = part => {
    const points = part.display[0].shape;
    const minX = Math.min(...points.map(([x]) => x));
    const minY = Math.min(...points.map(([, y]) => y));
    return points.map(([x, y]) => `${x - minX}:${y - minY}`).sort().join('|');
  };
  assert.equal(new Set(blocks.map(silhouette)).size, 100);
});

test('the preview and public worksheet routes open the individual-question flow', () => {
  for (const track of practiceTracks) {
    assert.equal(practiceTestRound(track.id, '1')?.displayedNumber, 1);
    assert.equal(practiceTestRound(track.id, '100')?.displayedNumber, 100);
    assert.equal(practiceTestRound(track.id, '101'), null);
  }
  const first = worksheets[0];
  assert.equal(worksheetDestination(first.id, { originalDone: false, practiceDone: 0 }).screen, 'DailyPractice');
});

test('a solved question from a selected level survives reopening the worksheet', () => {
  const id = 'worksheet-attention-39';
  const saved = worksheetProgressAt(id, { completed: 2, originalDone: true, solved: [1, 2, 3, 36] },
    { practiceDone: 1, solved: [1, 2, 71] });
  assert.deepEqual(saved.solved, [1, 2, 3, 36, 71]);
  assert.deepEqual(worksheetDestination(id, saved).params, {
    id, checkpoint: 2, originalDone: true, solved: [1, 2, 3, 36, 71],
  });
});

test('history keeps one latest row per activity and distinguishes chosen questions', () => {
  const at = (answer, minute) => ({
    id: answer, exerciseId: 'worksheet-attention-39', answer, correct: true, scored: false,
    createdAt: new Date(2026, 11, 6, 10, minute).toISOString(), title: '개수 세기', feedback: '',
  });
  const attempts = [at('completed', 1), at('question:2', 2), at('question:36', 3), at('question:3', 4)];
  const progress = activityHistory(attempts).worksheetProgress.get('worksheet-attention-39');
  assert.equal(progress.practiceDone, 2); // questions 1–3, with level-2 question 36 also solved
  assert.deepEqual(progress.solved, [1, 2, 3, 36]);
  assert.equal(latestActivityAttempts(attempts).length, 1);
});
