const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

require.extensions['.ts'] = (mod, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  mod._compile(outputText, filename);
};

const { worksheets } = require('../src/data/worksheetCatalog.ts');
const { lessonFor } = require('../src/data/exercises.ts');
const { drawingFeedback } = require('../src/data/practiceDrawing.ts');
const { sourceWorksheetTasks } = require('../src/data/sourceWorksheetTasks.ts');
const { foodWordRound, proverbRound } = require('../src/data/wordChoiceRounds.ts');
const wordChoiceIcons = require('../src/data/wordChoiceIcons.json');
const countryHintIcons = require('../src/data/countryHintIcons.json');
const initialSoundIcons = require('../src/data/initialSoundIcons.json');
const { fruitWordParts, practiceCount, practiceLevel, practiceParts, scramble, worksheetStarterParts } = require('../src/data/practiceRounds.ts');
const { executionWorksheetCounts, isContinuousWorksheet, recallWorksheetCounts, spatialWorksheetCounts } = require('../src/data/practiceSequence.ts');
const { yutCells, yutNames, yutRoutes } = require('../src/data/recallPractice.ts');
const { executionFoodRound } = require('../src/data/executionFood.ts');
const { activityHistory } = require('../src/data/activityHistory.ts');
const { selectTodayActivity } = require('../src/data/todayActivity.ts');
const { openWorksheet, worksheetDestination } = require('../src/navigation/openWorksheet.ts');
const { practiceOffset, practiceLimit, questionProgress, worksheetProgressAt, nextPracticeRound, roundCompletionMessage } = require('../src/data/practiceSequence.ts');
const { rpsColoringRounds } = require('../src/data/rpsColoring.ts');
const { isLocalPracticeTest, practiceTestRound, practiceTracks } = require('../src/data/practiceTest.ts');

test('preview covers every area and maps the visible additional question to the real practice round', () => {
  assert.equal(practiceTracks.length, worksheets.length + 1);
  assert.equal(new Set(practiceTracks.map(track => track.domain)).size, 6);
  for (const track of practiceTracks) {
    assert.equal(practiceTestRound(track.id, '2').number, track.id === 'daily-memory' ? 2 : 1);
    assert.equal(practiceTestRound(track.id, '100').number, practiceLimit(track.id));
    const first = practiceTestRound(track.id, '1');
    if (isContinuousWorksheet(track.source) || ['13', '68', '82'].includes(track.source)) assert.equal(first?.number, 0);
    else assert.equal(first, null);
    for (const input of ['101', '', '2.5', '2e1']) assert.equal(practiceTestRound(track.id, input), null);
  }
  assert.equal(practiceTestRound('not-a-worksheet', '2'), null);
  for (const id of ['worksheet-language-41', 'worksheet-language-61']) assert.equal(practiceTestRound(id, '2'), null);
  assert.equal(practiceTestRound('worksheet-language-72', '2'), null);
  assert.ok(practiceTestRound('worksheet-language-35', '2'));
  assert.deepEqual(worksheets.filter(worksheet => worksheet.title.startsWith('끝말잇기')).map(worksheet => worksheet.id), ['worksheet-language-13']);
  assert.ok(!lessonFor('language').some(exercise => exercise.id.startsWith('word-chain-')));
});

test('the browser preview opens only when requested on a loopback host', () => {
  assert.ok(isLocalPracticeTest(new URL('http://localhost:8082/?practice-test=1')));
  assert.ok(isLocalPracticeTest(new URL('http://127.0.0.1:8082/?practice-test=1')));
  assert.ok(isLocalPracticeTest(new URL('http://[::1]:8082/?practice-test=1')));
  assert.equal(isLocalPracticeTest(new URL('http://localhost:8082/')), false);
  assert.equal(isLocalPracticeTest(new URL('https://app.example.com/?practice-test=1')), false);
});

test('every round can resume from its completion screen without skipping or recording a review', () => {
  for (const { id } of practiceTracks) {
    const limit = practiceLimit(id);
    if (practiceOffset(id)) {
      assert.deepEqual(nextPracticeRound({ kind: 'original', id, answer: 'done' }), { id, checkpoint: 0 });
    }
    for (let number = 1; number <= limit; number++) {
      const round = { kind: 'practice', id, number, checkpoint: number - 1 };
      assert.deepEqual(nextPracticeRound(round), number < limit ? { id, checkpoint: number } : undefined);
      assert.deepEqual(nextPracticeRound({ ...round, review: true }),
        number < limit ? { id, review: true, reviewRound: number + 1 } : undefined);
    }
  }
  assert.equal(roundCompletionMessage(1), '1회차를 완료했어요.');
  assert.equal(roundCompletionMessage(2), '2회차를 완료했어요.');
  assert.equal(roundCompletionMessage(100), '100회차를 모두 완료했어요.');
});

test('fruit spelling keeps the first worksheet and mixes forty distinct illustrations across all rounds', () => {
  const first = fruitWordParts(1);
  assert.deepEqual(first.map(part => [part.caption, part.answer]), [
    ['포 □', '도'], ['바 □ 나', '나'], ['산 □ 기', '딸'], ['□ 렌 지', '오'],
  ]);
  const allOrders = new Set();
  const seen = new Map();
  const artOwners = new Map();
  const blockNames = new Set();
  let previous = [];
  for (let displayed = 1; displayed <= practiceCount; displayed++) {
    const parts = fruitWordParts(displayed);
    if (displayed > 1) assert.equal(practiceParts('7', displayed - 1, displayed), parts);
    const names = parts.map(({ caption, answer, display }) => {
      const art = display[0].illustration;
      assert.ok(['atlas', 'fruit'].includes(art.kind));
      const letters = caption.split(' ');
      assert.equal(letters.filter(letter => letter === '□').length, 1);
      const name = letters.join('').replace('□', answer);
      const artId = JSON.stringify(art);
      assert.equal(artOwners.get(artId) ?? name, name);
      artOwners.set(artId, name);
      blockNames.add(name);
      const entry = seen.get(name) ?? { count: 0, slots: new Set() };
      entry.count++;
      entry.slots.add(letters.indexOf('□'));
      seen.set(name, entry);
      return name;
    });
    assert.equal(new Set(names).size, 4);
    assert.ok(!(names.includes('딸기') && names.includes('산딸기')));
    assert.notEqual(names[0], previous[0]);
    assert.ok(names.filter(name => previous.includes(name)).length <= 2);
    allOrders.add(names.join(' '));
    previous = names;
    if (displayed % 10 === 0) {
      assert.equal(blockNames.size, 40, `through question ${displayed}`);
      blockNames.clear();
    }
  }
  assert.equal(allOrders.size, practiceCount);
  assert.equal(seen.size, 40);
  assert.equal(artOwners.size, 40);
  assert.ok(seen.has('망고') && seen.has('석류'));
  for (const [name, { count, slots }] of seen) {
    assert.equal(count, 10, name);
    assert.equal(slots.size, name.length, name);
  }
});

test('the first language worksheets use the same choice activities as their additional questions', () => {
  const starter = worksheetStarterParts('13');
  const additional = practiceParts('13', 1, 2);
  assert.ok(starter[0].caption.startsWith('김치'));
  assert.notEqual(additional[0].caption, starter[0].caption);
  for (const chain of [starter, additional]) {
    assert.equal(chain.length, 5);
    let previous = chain[0].caption.split(' → ')[0];
    for (const part of chain) {
      assert.equal(part.kind, 'pick');
      assert.ok(part.caption.endsWith(`${previous} → □`));
      assert.equal(part.options.length, 4);
      assert.equal(part.answer[0], previous.at(-1));
      assert.deepEqual(part.options.filter(({ text }) => text[0] === previous.at(-1)).map(({ text }) => text), [part.answer]);
      previous = part.answer;
    }
  }

  const pictureWords = worksheetStarterParts('14');
  assert.equal(pictureWords.length, 5);
  for (const part of [...pictureWords, ...practiceParts('14', 1, 2)]) {
    assert.equal(part.kind, 'pick');
    assert.equal(part.display.length, 1);
    assert.equal(part.letterBank.length, 7);
    const remaining = [...part.letterBank];
    for (const letter of part.answer) {
      assert.ok(remaining.includes(letter));
      remaining.splice(remaining.indexOf(letter), 1);
    }
  }
});

test('all 100 kitchen riddles have a different object, tiered clues, and four choices with one correct answer', () => {
  const tools = new Set();
  const correctPositions = new Set();
  for (let displayed = 1; displayed <= practiceCount; displayed++) {
    const parts = displayed === 1 ? worksheetStarterParts('20') : practiceParts('20', displayed - 1, displayed);
    assert.equal(parts.length, 1);
    const [part] = parts;
    assert.equal(part.kind, 'pick');
    assert.equal(part.answer === '주전자', displayed === 1);
    assert.ok(!tools.has(part.answer), part.answer);
    tools.add(part.answer);
    const options = part.options.map(({ text }) => text);
    assert.equal(new Set(options).size, 4);
    assert.equal(options.filter(answer => answer === part.answer).length, 1);
    correctPositions.add(options.indexOf(part.answer));
    assert.equal(part.display, undefined);
    assert.equal(new Set(part.clues.map(([question]) => question)).size, practiceLevel(displayed) === 3 ? 2 : 3);
    for (const [question, reply] of part.clues) {
      assert.ok(question.endsWith('?'));
      assert.ok(reply.trim().length > 8);
    }
  }
  assert.equal(tools.size, practiceCount);
  assert.equal(correctPositions.size, 4);
  for (const name of ['오븐', '빵칼', '유리컵', '쌀통', '병솔']) assert.ok(tools.has(name));
});

test('worksheet cards open the original activities before additional practice', () => {
  const customScreens = {
    'worksheet-attention-5': 'RpsColoring',
    'worksheet-attention-6': 'GostopScore',
    'worksheet-spatial-3': 'ShapeConnect',
    'worksheet-spatial-4': 'FlowerShadow',
  };
  for (const { id } of worksheets) {
    const calls = [];
    openWorksheet({ navigate: (...args) => calls.push(args) }, id);
    assert.deepEqual(calls, [customScreens[id] ? [customScreens[id]] : ['WorksheetPlay', { id }]], id);
  }
});

test('worksheet tracks count the original as the first of 100 and resume after saved progress', () => {
  const id = 'worksheet-attention-5';
  assert.equal(questionProgress(1), '1/100');
  assert.equal(questionProgress(practiceOffset(id) + 1), '2/100');
  assert.equal(questionProgress(practiceOffset(id) + practiceLimit(id)), '100/100');
  assert.equal(questionProgress(practiceOffset('daily-memory') + 1), '1/100');
  assert.equal(practiceLimit('daily-memory'), 100);
  const calls = [];
  const progress = worksheetProgressAt(id, { completed: 3 }, { originalDone: true, practiceDone: 6 });
  openWorksheet({ navigate: (...args) => calls.push(args) }, id, progress);
  assert.deepEqual(calls, [['DailyPractice', { id, checkpoint: 6 }]]);
  assert.equal(questionProgress(calls[0][1].checkpoint + 1 + practiceOffset(id)), '8/100');
  assert.equal(worksheetProgressAt(id, { completed: 100 }, undefined).practiceDone, 99);
});

test('today starts an untouched worksheet directly and favors less used domains over recent ones', () => {
  const now = new Date(2026, 10, 28, 10);
  const attempt = (exerciseId, day, answer = '{}') =>
    ({ exerciseId, createdAt: new Date(2026, 10, day, 8).toISOString(), answer, correct: true, scored: false });
  const start = (attempts, local = {}) =>
    selectTodayActivity(attempts, activityHistory(attempts).worksheetProgress, local, now);
  const first = start([]);
  assert.equal(first.id, 'worksheet-spatial-3');
  assert.deepEqual(worksheetDestination(first.id, first.progress), { screen: 'ShapeConnect' });

  const selection = start([
    attempt('shape-connect-worksheet-3', 28),
    attempt('worksheet-attention-5', 26, 'practice:3'),
    attempt('worksheet-language-7', 27),
  ], { 'worksheet-reminiscence-12': { completed: 0, originalDone: true, lastDay: '2026-11-28' } });
  assert.equal(worksheets.find(item => item.id === selection.id).activityId, 'sequence');
  assert.deepEqual(worksheetDestination(selection.id, selection.progress), { screen: 'WorksheetPlay', params: { id: selection.id } });

  const unstarted = worksheets.find(item => item.id === 'worksheet-attention-6');
  const allOtherStarted = [
    ...worksheets.filter(item => item.id !== unstarted.id).map(item => attempt(item.id, 16)),
    attempt('daily-memory', 16, 'practice:1'),
    attempt('picture-match-v1', 28),
  ];
  assert.equal(start(allOtherStarted).id, unstarted.id);
});

test('today counts use in the last seven days and breaks ties with the oldest use', () => {
  const today = new Date(2026, 10, 28, 10);
  const attempt = (exerciseId, day) => ({ exerciseId, createdAt: new Date(2026, 10, day, 8).toISOString() });
  const saved = new Map(worksheets.filter(item => item.activityId !== 'attention' && item.activityId !== 'spatial')
    .map(item => [item.id, { originalDone: true, practiceDone: 0 }]));
  saved.set('daily-memory', { practiceDone: 1 });

  const older = selectTodayActivity([
    attempt('shape-connect-worksheet-3', 21), attempt('picture-match-v1', 20),
  ], saved, {}, today);
  assert.equal(older.id, 'worksheet-attention-5');

  const lessFrequent = selectTodayActivity([
    attempt('shape-connect-worksheet-3', 28), attempt('picture-match-v1', 22), attempt('worksheet-attention-17', 22),
  ], saved, {}, today);
  assert.equal(lessFrequent.id, 'worksheet-spatial-3');
});

test('today continues from saved progress after all starters are done and reviews when everything is complete', () => {
  const saved = new Map(worksheets.map(({ id }) => [id, { originalDone: true, practiceDone: practiceLimit(id) }]));
  saved.set('daily-memory', { practiceDone: 100 });
  saved.set('worksheet-attention-5', { originalDone: true, practiceDone: 8 });
  let result = selectTodayActivity([], saved, { 'worksheet-attention-5': { completed: 9, lastDay: '2026-11-28' } });
  assert.equal(result.id, 'worksheet-attention-5');
  assert.deepEqual(worksheetDestination(result.id, result.progress, result.review),
    { screen: 'DailyPractice', params: { id: result.id, checkpoint: 9 } });

  saved.set('worksheet-attention-5', { originalDone: true, practiceDone: 99 });
  result = selectTodayActivity([], saved, {});
  assert.deepEqual(worksheetDestination(result.id, result.progress, result.review),
    { screen: 'DailyPractice', params: { id: result.id, review: true } });
  assert.deepEqual(worksheetDestination('daily-memory'), { screen: 'DailyPractice', params: { id: 'daily-memory', checkpoint: 0 } });
});

test('illustrated practice keeps the answer tied to the shown hand and fruit', () => {
  for (const number of [1, 51, 76, 100]) {
    for (const part of practiceParts('5', number)) {
      const reference = part.display[0];
      assert.equal(reference.illustration.kind, 'hand');
      const original = rpsColoringRounds.find(round => round.reference === reference.illustration.hand);
      const expected = part.prompt.includes('비기는') ? original.reference
        : part.prompt.includes('이기는') ? ['rock', 'paper', 'scissors'].find(hand => hand !== original.reference && hand !== original.answer)
          : original.answer;
      assert.equal(part.options.find(option => option.text === part.answer).illustration.hand, expected);
      assert.ok(part.options.every(option => option.color === reference.color));
    }

    const [fruitRound] = practiceParts('39', number);
    assert.equal(fruitRound.kind, 'fruit-count');
    assert.equal(fruitRound.rows.length, 5 + practiceLevel(number));
    assert.equal(Object.keys(fruitRound.answers).length, 8);
    for (const [kind, count] of Object.entries(fruitRound.answers)) {
      assert.equal(fruitRound.rows.flat().filter(fruit => fruit === kind).length, count);
    }
  }
});

test('number-to-color practice keeps the original nine-color, eight-board activity', () => {
  const signatures = new Set();
  const { originalNumberColorGrids } = require('../src/data/numberColorGrid.ts');
  for (let number = 1; number <= 99; number++) {
    const [round] = practiceParts('49', number, number + 1);
    assert.equal(round.kind, 'number-color-grid');
    assert.equal(round.grids.length, 9, `round ${number}`);
    assert.ok(round.grids.every(grid => grid.length === 9 &&
      grid.every(color => Number.isInteger(color) && color >= 1 && color <= 9)), `round ${number}`);
    signatures.add(JSON.stringify(round.grids));
  }
  assert.equal(signatures.size, 99);
  assert.notDeepEqual(practiceParts('49', 1)[0].grids, originalNumberColorGrids);
});

test('color-word practice keeps the original full grid and multiple mismatches', () => {
  const { originalColorWordRows, colorWordHues } = require('../src/data/colorWordGrid.ts');
  const signatures = new Set();
  for (let number = 1; number <= 99; number++) {
    const [round] = practiceParts('74', number, number + 1);
    assert.equal(round.kind, 'color-word-grid');
    assert.equal(round.rows.length, 6, `round ${number}`);
    assert.ok(round.rows.every(row => row.length === 5), `round ${number}`);
    assert.ok(round.rows.every(row => row.every(tile =>
      colorWordHues.includes(tile.word) && colorWordHues.includes(tile.ink))), `round ${number}`);
    assert.equal(round.rows[0].filter(tile => tile.word !== tile.ink).length, 0, `round ${number}`);
    assert.equal(round.rows.flat().filter(tile => tile.word !== tile.ink).length, 12, `round ${number}`);
    signatures.add(JSON.stringify(round.rows));
  }
  assert.equal(signatures.size, 99);
  assert.notDeepEqual(practiceParts('74', 1)[0].rows, originalColorWordRows);
});

test('additional arithmetic connections retain the five illustrated pairs from each original', () => {
  for (const source of ['24', '45', '50']) {
    for (const number of [1, 2, 50, 75, 99]) {
      const [round] = practiceParts(source, number, number + 1);
      assert.equal(round.kind, 'fruit-equations');
      assert.equal(round.variant, source);
      assert.equal(round.equations.length, 5);
      assert.equal(round.fruitNumbers.length, 5);
      assert.equal(new Set(round.fruitNumbers).size, 5);
      assert.deepEqual([...round.fruitNumbers].sort((a, b) => a - b), round.equations.map(({ answer }) => answer).sort((a, b) => a - b));
      for (const { text, answer } of round.equations) {
        const [left, operator, right] = text.split(' ');
        assert.equal(operator === '−' ? Number(left) - Number(right) : Number(left) + Number(right), answer);
      }
    }
  }
});

test('weather practice keeps the full forecast and each answer comes from the visible table', () => {
  const weather = new Set();
  for (let number = 0; number < practiceCount; number++) {
    const [round] = practiceParts('12', number);
    assert.equal(round.kind, 'weather-table');
    assert.equal(round.forecast.length, 4);
    assert.equal(round.questions.length, 3);
    const dates = round.forecast.map(item => item.day);
    for (const item of round.forecast) {
      weather.add(item.icon);
      if (item.icon === 'snowy') assert.ok([12, 1, 2].includes(round.month));
    }
    for (const question of round.questions) {
      const expected = question.before ? round.forecast[round.forecast.findIndex(item => item.icon === question.weather) - 1].day
        : round.forecast.filter(item => item.icon === question.weather).map(item => item.day).join(', ');
      assert.equal(question.answer, expected);
      assert.equal(new Set(question.options).size, 4);
      assert.ok(question.options.includes(question.answer));
      assert.ok(question.options.every(option => option.split(', ').every(date => dates.includes(date))));
    }
  }
  assert.equal(weather.size, 6);
});

test('reminiscence rounds preserve workbook tasks, original clues, and one hundred distinct rounds per activity', () => {
  const sources = Object.entries(recallWorksheetCounts);
  assert.deepEqual(worksheets.filter(item => item.activityId === 'reminiscence').map(item => item.sourceNumber), sources.map(([source]) => source));
  assert.deepEqual(worksheetStarterParts('12')[0].questions.map(part => part.answer), ['5일', '7일', '6일, 8일']);
  assert.deepEqual(worksheetStarterParts('34').map(part => part.answer), ['나훈아', '이미자', '남진', '설운도', '태진아']);
  assert.equal(worksheetStarterParts('43')[0].answer, '제비');
  assert.deepEqual(worksheetStarterParts('59').map(part => [part.answer, part.art.index]), [['연', 0], ['제기', 1]]);
  assert.equal(worksheetStarterParts('85')[0].answer, '한옥');
  assert.deepEqual(worksheetStarterParts('93')[0].moves, [[7, 8], [25, 26]]);
  assert.equal(yutCells.length, 31);

  const illustratedWorks = new Set(), oldItems = new Set(), singerNames = new Set(), placeTypes = new Set();
  for (const [source, count] of sources) {
    const expected = worksheetStarterParts(source);
    const rounds = new Set();
    assert.deepEqual(practiceParts(source, 0), expected);
    for (let number = 0; number < practiceCount; number++) {
      const parts = practiceParts(source, number);
      const first = parts[0];
      assert.equal(first.kind, expected[0].kind);
      if (first.kind === 'weather-table') {
        assert.equal(parts.length, 1);
        assert.equal(first.questions.length, count);
        rounds.add(JSON.stringify([first.month, first.forecast]));
      } else if (first.kind === 'yut-board') {
        assert.equal(parts.length, 1);
        assert.equal(first.moves.length + 1, count);
        assert.equal(first.sticks.length, 4);
        assert.equal(first.sticks.filter(Boolean).length, first.spaces % 5);
        assert.equal(first.result, yutNames[first.spaces - 1]);
        assert.notEqual(first.moves[0][0], first.moves[1][0]);
        for (const [index, path] of first.moves.entries()) {
          assert.equal(path.length, first.spaces + 1);
          assert.deepEqual(path, first.lanes[index].slice(0, path.length));
          assert.ok(yutRoutes.some(route => path.every((cell, offset) => route[route.indexOf(path[0]) + offset] === cell)));
        }
        rounds.add(JSON.stringify(first.moves));
      } else {
        assert.equal(parts.length, count);
        assert.equal(new Set(parts.map(part => part.answer)).size, count);
        for (const part of parts) {
          assert.equal(new Set(part.options).size, 4);
          assert.ok(part.options.includes(part.answer));
          if (source === '34') {
            assert.ok(part.initials && part.song);
            singerNames.add(part.answer);
          } else {
            assert.ok(part.art);
          }
          if (source === '43') illustratedWorks.add(part.heading.replace('고전 소설 · ', ''));
          if (source === '59') oldItems.add(part.answer);
          if (source === '85') placeTypes.add(part.answer);
        }
        rounds.add(JSON.stringify(parts.map(part => part.places ?? (part.heading ? [part.heading, part.prompt] : part.answer)).sort()));
      }
    }
    assert.equal(rounds.size, practiceCount, `worksheet ${source} reuses a round`);
  }
  assert.equal(illustratedWorks.size, 20);
  assert.equal(oldItems.size, 21);
  assert.equal(singerNames.size, 26);
  assert.equal(placeTypes.size, 8);
});
test('flower shadow practice uses the original flower illustration family', () => {
  for (const number of [1, 2, 50, 75, 99]) {
    const [round] = practiceParts('4', number, number + 1);
    assert.equal(round.kind, 'flower-shadow');
    assert.equal(round.shadowKinds.length, 4);
    assert.equal(new Set(round.shadowKinds).size, 4);
    assert.equal(round.shadowKinds[round.correctIndex], round.flowerKind);
    assert.ok(round.shadowKinds.every(kind => kind >= 0 && kind < 12));
  }
});

test('shape connection practice keeps four non-overlapping pairs on the original grid', () => {
  for (const number of [1, 2, 48, 97, 99]) {
    const [round] = practiceParts('3', number, number + 1);
    assert.equal(round.kind, 'shape-connect');
    assert.equal(round.puzzle.pairs.length, 4);
    const occupied = round.puzzle.pairs.flatMap(pair => [pair.first, pair.second]);
    assert.equal(new Set(occupied.map(cell => `${cell.row},${cell.col}`)).size, 8);
    assert.ok(occupied.every(cell => cell.row >= 0 && cell.row < 5 && cell.col >= 0 && cell.col < 5));
  }
});

test('every Hwatu practice round scores the same cards it displays', () => {
  for (let number = 1; number <= 100; number++) {
    const [round] = practiceParts('6', number);
    const seen = new Set();
    let total = 0;
    for (const tile of round.display) {
      assert.equal(tile.illustration.kind, 'gostop');
      const [label, shownCount, shownPoints] = tile.text.match(/^(.*?) (\d+)장 · (\d+)점$/u).slice(1);
      const cards = tile.illustration.cards;
      assert.equal(cards.length, Number(shownCount));
      for (const card of cards) {
        assert.ok(Number.isInteger(card) && card >= 0 && card < 48);
        assert.ok(!seen.has(card));
        seen.add(card);
      }
      const points = Number(shownPoints);
      if (label === '피 패') {
        assert.ok(cards.every(card => card % 2 === 1 && card !== 41 && card !== 43));
        assert.equal(points, cards.length - 9);
      } else if (label === '광 패') {
        assert.ok(cards.every(card => [0, 8, 28, 40, 44].includes(card)));
        assert.equal(points, cards.length === 5 ? 15 : cards.length === 4 ? 4 : cards.includes(40) ? 2 : 3);
      } else {
        assert.equal(label, '고도리');
        assert.deepEqual(cards, [4, 12, 30]);
        assert.equal(points, 5);
      }
      total += points;
    }
    assert.equal(Number(round.answer), total);
    assert.ok(round.options.some(option => option.text === round.answer));
  }
  const [round] = practiceParts('6', 3);
  assert.equal(round.display.find(tile => tile.text.startsWith('피 패')).text, '피 패 11장 · 2점');
});

test('every visible activity has 100 distinct and answerable rounds', () => {
  for (const source of [...worksheets.map(item => item.sourceNumber), 'memory']) {
    const rounds = new Set();
    for (let number = 1; number <= practiceCount; number++) {
      const parts = isContinuousWorksheet(source)
        ? number === 1 ? worksheetStarterParts(source) : practiceParts(source, number - 1, number)
        : practiceParts(source, number);
      rounds.add(JSON.stringify(parts));
      assert.ok(parts.length, `${source}/${number} has no parts`);
      for (const part of parts) {
        const context = `${source}/${number} ${part.kind}`;
        if (part.kind === 'pick' || part.kind === 'memory') {
          assert.ok(part.options.length >= 2, context);
          assert.equal(part.options.filter(option => option.text === part.answer || option.symbol === part.answer).length, 1, context);
        }
        if ('paths' in part) {
          for (const path of part.paths) {
            assert.ok(path.length >= 2, context);
            assert.ok(path.flat().every(value => value >= 0 && value <= 1), context);
          }
        }
      }
    }
    assert.equal(rounds.size, practiceCount, source);
  }
});

test('level boundaries follow the 50, 25, 25 split', () => {
  assert.deepEqual([1,50,51,75,76,100].map(practiceLevel), [1,1,2,2,3,3]);
});

test('all visible tracks have guidance and unique content through the actual practice entry points', () => {
  const { practiceHint } = require('../src/data/practiceGuidance.ts');
  for (const { id, source } of practiceTracks) {
    const first = practiceOffset(id) === 0 ? 1 : 2;
    const boards = new Set();
    for (let displayed = first; displayed <= practiceCount; displayed++) {
      const parts = practiceParts(source, displayed - practiceOffset(id), displayed);
      for (const part of parts) assert.ok(practiceHint(part)?.length > 10, `${id} ${displayed} ${part.kind}`);
      boards.add(JSON.stringify(parts));
    }
    assert.equal(boards.size, practiceCount - first + 1, id);
  }
});

test('the three tiers change how an activity is solved, without redrawing the starting worksheet', () => {
  const levels = [50, 51, 76];
  const get = (source, round = 20) => levels.map(displayed => practiceParts(source, round, displayed)[0]);
  assert.deepEqual(get('memory').map(round => round.display.length), [5, 6, 7]);
  assert.deepEqual(get('75').map(round => round.paths[0].length), [7, 9, 11]);
  assert.deepEqual(get('64').map(round => round.hints.length), [4, 3, 2]);
  assert.deepEqual(get('87').map(round => round.options.length), [3, 4, 5]);
  assert.deepEqual(get('39').map(round => round.rows.length), [6, 7, 8]);
  assert.deepEqual(get('24').map(round => round.equations[0].answer - get('24')[0].equations[0].answer), [0, 13, 26]);
  assert.deepEqual(get('12').map(round => parseInt(round.forecast[1].day) - parseInt(round.forecast[0].day)), [1, 2, 3]);
  assert.deepEqual(get('93').map(round => round.spaces), [2, 3, 4]);
  assert.deepEqual(worksheetStarterParts('12')[0].forecast.map(day => day.day), ['5일', '6일', '7일', '8일']);
});

test('spelling and memory activities use dedicated illustrations rather than unrelated emoji', () => {
  const art = new Set();
  for (const source of ['14', '57', 'memory']) {
    for (let number = 1; number <= practiceLimit(source === 'memory' ? 'daily-memory' : 'worksheet-language-' + source); number++) {
      for (const part of practiceParts(source, number, number + (source === 'memory' ? 0 : 1))) {
        for (const tile of part.display ?? []) {
          assert.ok(tile.illustration, `${source} ${number} ${part.answer}`);
          if (tile.illustration.kind === 'recall-object') art.add(tile.illustration.item);
          if (tile.illustration.kind === 'custom-glyph') art.add(tile.illustration.glyph);
        }
      }
    }
  }
  assert.deepEqual([...art].sort(), ['부채', '붕어빵', '비빔밥', '주먹밥', '지게', '팽이', '🐢', '🦜'].sort());
});

test('food syllable rounds preserve the opening words and offer four choices for all three blanks', () => {
  const originals = worksheetStarterParts('57');
  assert.deepEqual(originals.map(part => part.caption.replace('□', part.answer)), ['보쌈', '만두', '짜장면']);
  for (let number = 1; number <= 100; number++) {
    const parts = number === 1 ? originals : practiceParts('57', number - 1, number);
    assert.equal(parts.length, 3);
    for (const part of parts) {
      const options = part.options.map(tile => tile.text);
      assert.equal(new Set(options).size, 4);
      assert.ok(options.includes(part.answer));
    }
  }
});

test('language literature uses the original passage and three choices, with a different work in every question', () => {
  const first = sourceWorksheetTasks['26'];
  assert.equal(first.work, '김소월의 「엄마야 누나야」');
  assert.equal(first.fields[0].answer, '강변');
  assert.equal(first.story.match(/○○/g).length, 2);
  const tasks = [first];
  for (let displayed = 2; displayed <= practiceCount; displayed++) {
    const parts = practiceParts('26', displayed - 1, displayed);
    assert.equal(parts.length, 1, String(displayed));
    assert.equal(parts[0].kind, 'literature');
    tasks.push(parts[0].task);
  }
  assert.equal(new Set(tasks.map(task => task.work)).size, practiceCount);
  assert.equal(new Set(tasks.map(task => task.story)).size, practiceCount);
  const positions = new Set();
  for (const { work, story, intro, bank, fields } of tasks) {
    assert.ok(story.includes('○○') && intro.includes(work), work);
    assert.equal(fields.length, 1, work);
    assert.equal(bank.length, 3, work);
    assert.equal(new Set(bank).size, 3, work);
    assert.ok(bank.includes(fields[0].answer), work);
    positions.add(bank.indexOf(fields[0].answer));
  }
  assert.equal(positions.size, 3);
});

function languageGroupAt(source, displayed) {
  const parts = displayed === 1 ? worksheetStarterParts(source) : practiceParts(source, displayed - 1, displayed);
  assert.equal(parts.length, 1);
  const [group] = parts;
  assert.equal(group.kind, 'language-group');
  assert.equal(group.questions.length, 2);
  return group.questions;
}

test('proverbs and foods present two distinct illustrated choice problems per counted round', () => {
  const blanks = round => round.segments.filter(segment => typeof segment !== 'string');
  const proverbs = [];
  const foods = [];
  const pairs = { '31': new Set(), '35': new Set() };
  for (let displayed = 1; displayed <= practiceCount; displayed++) {
    for (const [source, factory, collection] of [['31', proverbRound, proverbs], ['35', foodWordRound, foods]]) {
      const round = factory(displayed);
      const questions = languageGroupAt(source, displayed);
      assert.deepEqual(questions[0], round);
      assert.notEqual(questions[0].sentence, questions[1].sentence);
      pairs[source].add(questions.map(question => question.sentence).sort().join('|'));
      for (const question of questions) {
        assert.equal(question.kind, 'word-choices');
        assert.equal(question.segments.map(segment => typeof segment === 'string' ? segment : segment.answer).join(''), question.sentence);
        for (const { answer, options } of blanks(question)) {
          assert.equal(new Set(options).size, 3, question.sentence);
          assert.equal(options.filter(option => option === answer).length, 1, question.sentence);
        }
        if (question.pictures.kind === 'symbols') {
          for (const symbol of question.pictures.symbols) assert.ok(Number.isInteger(wordChoiceIcons.glyphs[symbol]), question.sentence);
        }
      }
      collection.push(round);
    }
  }
  assert.equal(pairs['31'].size, practiceCount);
  assert.equal(pairs['35'].size, practiceCount);
  assert.equal(proverbs[0].sentence, '소 잃고 외양간 고친다.');
  assert.equal(proverbs[1].sentence, '가재는 게 편이라.');
  assert.deepEqual(proverbs.slice(0, 2).map(round => blanks(round).length), [2, 2]);
  assert.equal(new Set(proverbs.map(round => round.sentence)).size, 50);
  for (let index = 0; index < 50; index++) {
    assert.equal(proverbs[index + 50].sentence, proverbs[index].sentence);
    assert.notDeepEqual(proverbs[index + 50].segments, proverbs[index].segments);
  }
  assert.equal(foods[0].sentence, '꼬치');
  assert.equal(new Set(foods.map(round => round.sentence)).size, 100);
  for (const round of foods) {
    assert.equal(blanks(round).length, 1, round.sentence);
    assert.ok(blanks(round)[0].options.every(option => /^[가-힣]$/.test(option)), round.sentence);
  }
});

test('each syllable round has two different words with two clues and four choices apiece', () => {
  const rounds = Array.from({ length: practiceCount }, (_, i) => languageGroupAt('60', i + 1));
  const questions = rounds.flat();
  assert.deepEqual(rounds.slice(0, 6).map(([part]) => part.answer), ['그네', '자두', '우주', '조개', '로봇', '딸기']);
  assert.deepEqual(questions[0].syllables, ['ㄱ + ㅡ', 'ㄴ + ㅔ']);
  assert.deepEqual(rounds[4][0].syllables, ['ㄹ + ㅗ', 'ㅂ + ㅗ + ㅅ']);
  assert.equal(new Set(questions.map(part => part.answer)).size, practiceCount);
  assert.equal(new Set(rounds.map(parts => parts.map(part => part.answer).sort().join('|'))).size, practiceCount);
  assert.ok(rounds.every(([first, second]) => first.answer !== second.answer));
  for (const part of questions) {
    assert.equal(part.kind, 'pick');
    assert.equal(part.syllables.length, 2);
    assert.equal(new Set(part.options.map(option => option.text)).size, 4);
    assert.ok(part.options.some(option => option.text === part.answer));
  }
});

test('country riddles show a flag and three distinct, changing illustrations for each of 30 countries', () => {
  const previousHints = new Map();
  for (let displayed = 1; displayed <= practiceCount; displayed++) {
    const [part] = practiceParts('68', displayed - 1, displayed);
    assert.equal(part.kind, 'country');
    assert.equal(part.original, displayed === 1);
    const { flag, name, hints, task } = part.country;
    assert.equal(task.fields[0].answer, name);
    if (name === '대한민국') assert.deepEqual(task.fields[0].alternatives, ['한국', '남한']);
    assert.equal(hints.length, 3);
    assert.equal(new Set(hints.map(([symbol]) => symbol)).size, 3);
    for (const symbol of [flag, ...hints.map(([glyph]) => glyph)]) assert.ok(Number.isInteger(countryHintIcons.glyphs[symbol]), name);
    const fingerprint = hints.map(([glyph]) => glyph).sort().join(' ');
    const seen = previousHints.get(name) ?? new Set();
    assert.ok(!seen.has(fingerprint), name);
    seen.add(fingerprint);
    previousHints.set(name, seen);
  }
  assert.equal(previousHints.size, 30);
});

test('ingredient matching retains the starter layout and rotates 48 illustrated ingredients', () => {
  const seen = new Set();
  for (let displayed = 1; displayed <= practiceCount; displayed++) {
    const [part] = practiceParts('82', displayed - 1, displayed);
    assert.equal(part.kind, 'ingredient-match');
    const { pictures, names } = part.round;
    assert.equal(new Set(names).size, 4);
    assert.equal(pictures.length, 4);
    assert.deepEqual(pictures.map(({ name }) => name).sort(), [...names].sort());
    assert.ok(pictures.some(({ name }, index) => names[index] !== name));
    for (const { name, symbol } of pictures) {
      seen.add(name);
      if (displayed > 1) assert.ok(Number.isInteger(wordChoiceIcons.glyphs[symbol]), name);
    }
    if (displayed === 1) assert.deepEqual(pictures.map(({ name }) => name), ['오이', '완두콩', '양파', '당근']);
  }
  assert.equal(seen.size, 48);
});

test('each action round uses two distinct scenes and four choices for each scene', () => {
  const rounds = Array.from({ length: practiceCount }, (_, i) => languageGroupAt('90', i + 1));
  const questions = rounds.flat();
  assert.deepEqual(rounds.slice(0, 2).map(([part]) => part.answer), ['물레질', '구슬 꿰기']);
  assert.equal(new Set(questions.map(part => part.answer)).size, practiceCount);
  assert.equal(new Set(rounds.map(parts => parts.map(part => part.answer).sort().join('|'))).size, practiceCount);
  assert.ok(rounds.every(([first, second]) => first.answer !== second.answer));
  for (const [index, [part]] of rounds.entries()) {
    assert.deepEqual(part.display[0].illustration, { kind: 'atlas', source: index < 2 ? '90' : '90-scenes', index: index < 2 ? index : index - 2 });
  }
  for (const part of questions) {
    assert.equal(part.kind, 'pick');
    assert.equal(part.display.length, 1);
    assert.equal(new Set(part.options.map(option => option.text)).size, 4);
    assert.ok(part.options.some(option => option.text === part.answer));
  }
});

test('first-sound rounds use two different words each and never repeat words or pictures', () => {
  const rounds = Array.from({ length: practiceCount }, (_, i) => languageGroupAt('92', i + 1));
  const questions = rounds.flat();
  assert.equal(questions[0].answer, '거북이');
  assert.equal(questions[0].caption, 'ㄱ ㅂ ㅇ');
  assert.equal(rounds[8][0].caption, 'ㄱ ㅇ ㅇ');
  assert.equal(new Set(questions.map(part => part.answer)).size, practiceCount * 2);
  const pictures = new Set();
  for (const part of questions) {
    assert.equal(part.kind, 'pick');
    assert.match(part.caption, /^[ㄱ-ㅎ□]( [ㄱ-ㅎ□])*$/);
    assert.equal(part.caption.split(' ').length, part.answer.length, part.answer);
    assert.equal(part.display.length, 1);
    const { source, index } = part.display[0].illustration;
    const iconData = { 'word-icons': wordChoiceIcons, 'country-hints': countryHintIcons, '92-word-icons': initialSoundIcons }[source];
    assert.ok(Number.isInteger(index) && index >= 0 &&
      (source === '92' ? index < 9 : Object.values(iconData.glyphs).includes(index)), part.answer);
    pictures.add(`${source}:${index}`);
  }
  assert.equal(pictures.size, practiceCount * 2);
});

test('addition practice presents four illustrated equations together, including two-digit sums', () => {
  const parts = practiceParts('17', 1, 2);
  assert.equal(parts.length, 1);
  assert.equal(parts[0].kind, 'addition');
  assert.deepEqual(parts[0].problems.map(({ kind }) => kind), ['bean', 'button', 'flower', 'tomato']);
  assert.deepEqual(parts[0].problems.map(({ first, second }) => first + second), [2, 3, 4, 5]);
  const [last] = practiceParts('17', 99, 100);
  assert.deepEqual(last.problems.map(({ first, second }) => first + second), [33, 34, 35, 36]);
});

test('a clock needs both hands and a tracing round checks the whole path', () => {
  const asStroke = path => path.map(([x,y]) => ({x,y}));
  const [clock] = practiceParts('79', 1);
  assert.equal(drawingFeedback(clock, clock.paths.map(asStroke)), 'correct');
  assert.equal(drawingFeedback(clock, [asStroke(clock.paths[0])]), 'partial');
  const [trace] = practiceParts('75', 35);
  assert.equal(drawingFeedback(trace, [asStroke(trace.paths[0])]), 'correct');
  assert.equal(drawingFeedback(trace, [[{x:.99,y:.99},{x:.98,y:.99}]]), 'wrong');
});

test('the flag board keeps six pairs to draw and the destinations match each flag', () => {
  for (const number of [1,50,51,75,76,100]) {
    const [part] = practiceParts('51', number);
    assert.equal(part.kind, 'connect');
    assert.equal(part.paths.length, 6);
    assert.equal(part.targets[0].length, 6);
    assert.equal(part.targets[1].length, 6);
    part.paths.forEach(([, [, y]], index) => {
      assert.equal(part.targets[0][index].symbol, part.targets[1][Math.round((y - .10) * 5 / .80)].symbol);
    });
  }
});

test('all spatial rounds retain the workbook task counts and valid picture choices', () => {
  const originals = [...worksheets].filter(worksheet => worksheet.activityId === 'spatial');
  assert.deepEqual(originals.map(({ sourceNumber }) => sourceNumber).sort(), Object.keys(spatialWorksheetCounts).sort());
  for (const { sourceNumber } of originals) {
    for (let displayed = 1; displayed <= practiceCount; displayed++) {
      const parts = displayed === 1 ? worksheetStarterParts(sourceNumber) : practiceParts(sourceNumber, displayed - 1, displayed);
      const [first] = parts;
      const count = ({ 'spatial-original': () => spatialWorksheetCounts[sourceNumber], 'ant-shadows': () => first.ants.length,
        'wall-maze': () => first.puzzles.length, 'numbered-dots': () => first.puzzles.length,
        'tree-shadows': () => first.rows.length, 'clock-reading': () => first.clocks.length, 'dot-tracing': () => first.routes.length,
        connect: () => first.paths.length })[first.kind]?.() ?? parts.length;
      assert.equal(count, spatialWorksheetCounts[sourceNumber], `${sourceNumber}/${displayed}`);
      for (const part of parts) {
        if (part.kind === 'sudoku') {
          for (const tile of part.symbols) {
            const { source, index } = tile.illustration;
            const iconData = { 'word-icons': wordChoiceIcons, 'country-hints': countryHintIcons, '92-word-icons': initialSoundIcons }[source];
            assert.ok(Object.values(iconData.glyphs).includes(index), tile.text);
          }
        }
        if (part.options?.[0]?.symbol === 'piece') {
          const normalizedShape = shape => shape.map(([x, y]) =>
            [x - Math.min(...shape.map(point => point[0])), y - Math.min(...shape.map(point => point[1]))]
          ).sort().join('|');
          const cavity = part.display.find(tile => tile.symbol === 'cavity');
          const fits = part.options.filter(option => normalizedShape(option.shape) === normalizedShape(cavity.shape));
          assert.equal(fits.length, 1);
          assert.equal(fits[0].text, part.answer);
          assert.equal(part.options.length, 5);
        }
      }
    }
  }
});

test('spatial drawing gives partial credit, rejects extra strokes, and accepts either tracing direction', () => {
  const stroke = path => path.map(([x, y]) => ({ x, y }));
  for (const source of ['51', '76', '97']) {
    const [board] = worksheetStarterParts(source);
    assert.equal(drawingFeedback(board, [stroke(board.paths[0])]), 'partial');
    assert.equal(drawingFeedback(board, board.paths.map(stroke)), 'correct');
    const wrong = [board.paths[0][0], board.paths[1][1]];
    assert.equal(drawingFeedback(board, [stroke(wrong)]), 'wrong');
    assert.equal(drawingFeedback(board, [...board.paths.map(stroke), stroke(wrong)]), 'wrong');
  }
  for (const source of ['75', '80']) {
    const [part] = worksheetStarterParts(source);
    assert.equal(drawingFeedback(part, [stroke(part.paths[0].slice(0, 2))]), 'partial');
    assert.equal(drawingFeedback(part, [stroke([...part.paths[0]].reverse())]), 'correct');
  }
  assert.deepEqual(worksheetStarterParts('79').map(part => [part.hour, part.minute]), [[1,35], [12,15], [7,55], [10,0]]);
});

test('execution rounds preserve the full workbook tasks, valid solutions, and illustrated variety', () => {
  const sources = worksheets.filter(worksheet => worksheet.activityId === 'sequence').map(worksheet => worksheet.sourceNumber);
  assert.deepEqual(sources.sort(), Object.keys(executionWorksheetCounts).sort());
  const originals = ['30', '48', '52', '62', '63', '71', '73', '81', '83'].map(source => worksheetStarterParts(source)[0]);
  assert.deepEqual(originals.map(part => part.cards.map(card => card.answer)), [
    [11,41,51,71,91], [23,15,14,14,17,19], [16,24,28,33,47,60,66,72], [23,25,30,33,45,48],
    [20,10,40,30], [88,94,98,103,107,120,126,132],
    ['5374','7653','3564','4631','1362','3547','5137','1437','2137'], [80,60,70,50], ['4213542135','123412123412'],
  ]);
  const words = { '63': new Set(), '81': new Set() };
  const menus = new Set(), cuisines = new Set(), pictures = new Set();

  for (const source of sources) {
    for (let displayed = 1; displayed <= practiceCount; displayed++) {
      const parts = practiceParts(source, displayed - 1, displayed);
      const [first] = parts;
      const count = first.kind === 'number-worksheet' ? first.cards.length + (first.decodedWord ? 1 : 0)
        : first.kind === 'sudoku' ? first.blanks.length : first.paths.length + parts.length - 1;
      assert.equal(count, executionWorksheetCounts[source], `${source}/${displayed}`);
      if (first.trail) {
        const slots = first.trail.rows.flatMap(row => row.slots);
        assert.deepEqual(first.trail.rows.map(row => row.slots.length), source === '30' ? [3, 4, 3] : [5, 5, 5]);
        slots.filter(slot => slot.card !== undefined).forEach(slot => assert.equal(first.cards[slot.card].answer, slot.number));
        const lines = source === '30' ? [slots] : first.trail.rows.map(row => row.slots);
        const level = practiceLevel(displayed);
        const gap = source === '30' ? [10, 15, 25][level - 1] : level;
        lines.forEach(line => line.slice(1).forEach((slot, i) => assert.equal(slot.number - line[i].number, gap)));
      }
      if (first.decodedWord) {
        const { codes, letters, answer, options } = first.decodedWord;
        words[source].add(answer);
        assert.equal(codes.map(code => letters[first.cards.findIndex(card => card.answer === code)]).join(''), answer);
        assert.equal(new Set(options).size, 4);
        assert.equal(options.filter(option => option === answer).length, 1);
        for (const { tokens, answer } of first.cards) {
          assert.ok(Number(tokens[0]) > 0);
          assert.equal(Number(tokens[0]) + (tokens[1] === '−' ? -1 : 1) * Number(tokens[2]), answer + Number(tokens[6]));
        }
      }
      if (source === '48') {
        assert.equal(first.legend.length, 9);
        for (const { tokens, answer } of [first.example, ...first.cards]) {
          assert.equal(tokens[0] + 1 + (tokens[1] === '−' ? -1 : 1) * (tokens[2] + 1) + tokens[4] + 1, answer);
        }
      }
      if (source === '73' || source === '83') {
        for (const card of first.cards) {
          assert.equal(card.tokens.filter(token => token !== null).map(token => token + 1).join(''), card.answer);
          if (card.options) {
            assert.equal(new Set(card.options).size, 4);
            assert.equal(card.options.filter(option => option === card.answer).length, 1);
            assert.ok(card.options.every(option => /^[1-7]{4}$/.test(option)));
          }
        }
        if (source === '83') assert.deepEqual(first.cards.map(card => card.tokens.length), [10, 12]);
      }
      if (source === '42') {
        const seed = (displayed - 1) * 181 + 42 * 1821;
        const { foods, answer } = executionFoodRound(displayed - 2, seed, scramble);
        assert.equal(foods.filter(food => food.main === answer.main).length, 1);
        assert.equal(new Set(foods.filter(food => food.main !== answer.main).map(food => food.main)).size, 1);
        menus.add(foods.map(food => food.name).sort().join('|'));
        foods.forEach(food => cuisines.add(food.name));
        assert.equal(parts[1].answer, answer.name);
        assert.equal(parts[1].options.length, 3);
        assert.ok(parts[1].options.every(option => option.illustration.kind === 'food-plate' || option.illustration.source === '42'));
        assert.equal(drawingFeedback(first, first.paths.map(path => path.map(([x, y]) => ({ x, y })))), 'correct');
      }
      if (source === '67') {
        pictures.add(first.symbols.map(symbol => symbol.text).join('|'));
        assert.equal(first.boxes, false);
        for (const i of [0, 1, 2, 3]) {
          assert.equal(new Set(first.result.slice(i * 4, i * 4 + 4)).size, 4);
          assert.equal(new Set(first.result.filter((_, index) => index % 4 === i)).size, 4);
        }
        const grid = first.result.map((value, i) => first.blanks.includes(i) ? -1 : value);
        function solutions(position) {
          if (position === first.blanks.length) return 1;
          const cell = first.blanks[position];
          const row = Math.floor(cell / 4);
          const column = cell % 4;
          const nearby = new Set(grid.filter((_, i) => Math.floor(i / 4) === row || i % 4 === column));
          let count = 0;
          for (let value = 0; value < 4; value++) {
            if (nearby.has(value)) continue;
            grid[cell] = value;
            count += solutions(position + 1);
          }
          grid[cell] = -1;
          return count;
        }
        assert.equal(solutions(0), 1, `스도쿠 ${displayed}/100`);
      }
    }
  }
  assert.deepEqual(Object.values(words).map(words => words.size), [100, 100]);
  assert.equal(menus.size, 100);
  assert.equal(cuisines.size, 32);
  assert.equal(pictures.size, 8);
});

test('additional wall mazes are reachable and picture comparisons have their advertised count', () => {
  for (let number = 1; number <= 99; number++) {
    for (const { cells, start, goal } of practiceParts('18', number)[0].puzzles) {
      const toCell = ({ x, y }) => [Math.floor((x - 10) / 40), Math.floor((y - 10) / 40)];
      const queue = [toCell(start)];
      const visited = new Set(queue.map(cell => cell.join()));
      for (const [x, y] of queue) {
        for (const [nx, ny] of [[x-1,y], [x+1,y], [x,y-1], [x,y+1]]) {
          const position = [nx, ny].join();
          if (cells[ny]?.[nx] !== '.' || visited.has(position)) continue;
          visited.add(position);
          queue.push([nx, ny]);
        }
      }
      assert.equal(cells.length, 7);
      assert.ok(visited.has(toCell(goal).join()), `maze ${number}`);
    }
    const [dots] = practiceParts('25', number);
    assert.equal(dots.puzzles.length, 3);
    for (const points of dots.puzzles) assert.equal(new Set(points.map(({ x, y }) => `${x}:${y}`)).size, 7);
    const [shapes] = practiceParts('78', number);
    for (const { left, right } of shapes.puzzles) {
      assert.equal(left.length, 25);
      assert.equal(left.filter((cell, index) => cell !== right[index]).length, 9);
    }
    const { puzzle } = practiceParts('46', number)[0];
    assert.equal(puzzle.solution.map(index => puzzle.nodes[index].syllable).join(''), puzzle.sentence.replace(/[ .]/g, ''));
    puzzle.solution.slice(1).forEach((next, index) => {
      assert.ok(puzzle.edges.some(edge => edge.includes(next) && edge.includes(puzzle.solution[index])));
    });
    for (const variant of ['88', '95', '100']) {
      const [{ detailIndices }] = practiceParts(variant, number);
      assert.equal(new Set(detailIndices).size, variant === '100' ? 10 : 5);
      assert.ok(detailIndices.some(index => index >= (variant === '100' ? 10 : 5)));
    }
  }
});

test('number worksheets solve from the visible equations, color keys, and letters', () => {
  for (let index = 1; index <= 99; index++) {
    for (const source of ['48', '63', '73', '81', '83']) {
      const [round] = practiceParts(source, index);
      for (const { tokens, answer } of round.cards) {
        if (source === '48') {
          const [a, operator, b, , c] = tokens;
          assert.equal(answer, a + 1 + (operator === '+' ? b + 1 : -(b + 1)) + c + 1);
        } else if (source === '63' || source === '81') {
          const [a, operator, b, , , , c] = tokens;
          assert.equal(Number(a) + (operator === '+' ? Number(b) : -Number(b)), answer + Number(c));
        } else {
          const codes = tokens.filter(token => token !== null);
          assert.ok(codes.every(code => round.legend[code]));
          assert.equal(answer, codes.map(code => code + 1).join(''));
        }
      }
      if (round.decodedWord) assert.equal(round.cards.map(({ answer }, i) => [answer, round.decodedWord.letters[i]])
        .sort(([a], [b]) => round.decodedWord.codes.indexOf(a) - round.decodedWord.codes.indexOf(b))
        .map(([, letter]) => letter).join(''), round.decodedWord.answer);
    }
  }
});

test('a new app session restores the completed number separately per account and activity', async () => {
  const storage = new Map();
  let requestCounter = 0;
  const source = fs.readFileSync(require.resolve('../src/services/practiceProgress.ts'), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  function appSession(day) {
    const exports = {};
    vm.runInNewContext(outputText, {
      exports,
      require(name) {
        if (name === 'react') return {
          useCallback: callback => callback,
          useEffect: callback => callback(),
          useSyncExternalStore: (_, snapshot) => snapshot(),
        };
        if (name === 'expo-crypto') return { randomUUID: () => `practice-${++requestCounter}` };
        if (name === '@react-native-async-storage/async-storage') return {
          __esModule: true,
          default: {
            getItem: key => Promise.resolve(storage.get(key) ?? null),
            setItem: (key, value) => Promise.resolve(storage.set(key, value)),
          },
        };
        if (name.endsWith('/todayDate')) return { localDayKey: () => day };
        if (name.endsWith('/practiceSequence')) return { practiceCount, practiceLimit };
        throw Error(name);
      },
    });
    return exports;
  }
  const prior = appSession('2026-11-27');
  for (let i = 1; i <= 10; i++) await prior.recordPractice('alice', 'worksheet-attention-17', 'attention', i);
  await assert.rejects(prior.recordPractice('alice', 'worksheet-attention-17', 'attention', 12), /out of sequence/);
  await prior.recordOriginal('alice', 'worksheet-attention-5', 'attention');
  await prior.recordPractice('alice', 'worksheet-attention-17', 'attention', 11, 10);
  const reopened = appSession('2026-11-28');
  assert.equal(reopened.usePracticeProgress('alice').ready, false);
  assert.equal(reopened.usePracticeProgress('bob').ready, false);
  await new Promise(resolve => setImmediate(resolve));
  const alice = reopened.usePracticeProgress('alice').progress;
  assert.equal(alice.recent, 'worksheet-attention-17');
  assert.equal(alice.records[alice.recent].completed + 1, 12);
  assert.equal(alice.records['worksheet-attention-5'].completed, 0);
  assert.equal(alice.records['worksheet-attention-5'].originalDone, true);
  assert.equal(alice.records[alice.recent].lastDay, '2026-11-27');
  assert.equal(reopened.usePracticeProgress('bob').progress.recent, undefined);
  await reopened.recordPractice('bob', 'worksheet-attention-17', 'attention', 7, 6);
  assert.equal(reopened.usePracticeProgress('bob').progress.records['worksheet-attention-17'].completed, 7);
  const queue = await reopened.pendingPracticeUploads('alice');
  assert.equal(queue.length, 11);
  assert.equal(queue[0].completed, 1);
  await reopened.acknowledgePracticeUpload('alice', queue.at(-1));
  await reopened.queueEarlierPractice('alice', new Map());
  assert.equal((await reopened.pendingPracticeUploads('alice')).length, 10);
});

test('a failed server save leaves the same completion queued for the next connection', async () => {
  const source = fs.readFileSync(require.resolve('../src/services/syncPracticeHistory.ts'), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  const upload = { requestId: 'stable-request', id: 'worksheet-attention-5', completed: 2, createdAt: '2026-11-28T03:00:00.000Z' };
  const confirmed = [];
  const requests = [];
  let connected = false;
  let owner = 'alice';
  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    require(name) {
      if (name === './api') return { ApiError: Error };
      if (name === './session') return { getSession: () => ({ user: { id: owner } }) };
      if (name === './data') return { dataService: {
        async submitExercise(...args) {
          requests.push(args);
          if (!connected) throw new Error('offline');
        },
      } };
      if (name === './practiceProgress') return {
        pendingPracticeUploads: async () => confirmed.length ? [] : [upload],
        acknowledgePracticeUpload: async (_, item) => confirmed.push(item),
      };
      throw Error(name);
    },
  });
  await exports.syncPracticeHistory('alice');
  assert.equal(confirmed.length, 0);
  connected = true;
  owner = 'bob';
  await exports.syncPracticeHistory('alice');
  assert.equal(requests.length, 1);
  owner = 'alice';
  await exports.syncPracticeHistory('alice');
  assert.deepEqual(requests[0], requests[1]);
  assert.deepEqual(confirmed, [upload]);
});
