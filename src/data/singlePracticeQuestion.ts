import { practiceParts, scramble, wordChainQuestion, worksheetStarterParts, type PracticePart } from './practiceRounds';
import { practiceLevel } from './practiceSequence';
import { proverbRound } from './wordChoiceRounds';
import { sequenceWordBank } from './numberPractice';

function decodedWordQuestion(displayedNumber: number): PracticePart {
  const word = sequenceWordBank[Math.floor(displayedNumber / 5) - 1];
  const letters = [...word];
  const shift = displayedNumber % 3 + 1;
  const mixed = [...letters.slice(shift), ...letters.slice(0, shift)];
  const alternatives = [
    [letters[1], letters[0], letters[2], letters[3]].join(''),
    [letters[0], letters[2], letters[1], letters[3]].join(''),
    [letters[3], letters[1], letters[2], letters[0]].join(''),
  ];
  const choices = scramble([...new Set([word, ...alternatives])], displayedNumber * 47);
  return {
    kind: 'pick',
    prompt: '아래 빈칸에 들어갈 알맞은 단어는 무엇일까요?',
    caption: '흩어진 글자를 바르게 놓아보세요.',
    display: [{ text: mixed.join('  ') }],
    options: choices.map(text => ({ text })),
    answer: word,
  };
}

function oneFrom(parts: PracticePart[], position: number): PracticePart {
  const part = parts[position % parts.length];
  if (part.kind === 'language-group') return part.questions[position % part.questions.length];
  if (part.kind === 'number-worksheet') {
    const card = position % part.cards.length;
    return {
      ...part,
      cards: [part.cards[card]],
      decodedWord: undefined,
      trail: part.trail ? {
        ...part.trail,
        rows: part.trail.rows.map(row => ({ ...row, slots: row.slots.map(slot => ({
          ...slot, card: slot.card === card ? 0 : undefined,
        })) })),
      } : undefined,
    };
  }
  if (part.kind === 'addition') return { ...part, problems: [part.problems[position % part.problems.length]] };
  if (part.kind === 'fruit-equations') return { ...part, equations: [part.equations[position % part.equations.length]],
    fruitNumbers: [part.equations[position % part.equations.length].answer] };
  if (part.kind === 'wall-maze') return { ...part, puzzles: [part.puzzles[position % part.puzzles.length]] };
  if (part.kind === 'numbered-dots') return { ...part, puzzles: [part.puzzles[position % part.puzzles.length]] };
  if (part.kind === 'dot-tracing') return { ...part, routes: [part.routes[position % part.routes.length]] };
  if (part.kind === 'shape-differences') return { ...part, puzzles: [part.puzzles[position % part.puzzles.length]] };
  if (part.kind === 'clock-reading') return { ...part, clocks: [part.clocks[position % part.clocks.length]] };
  if (part.kind === 'number-color-grid') return { ...part, grids: [part.grids[0], part.grids[1 + position % (part.grids.length - 1)]] };
  return part;
}

function candidateQuestion(source: string, displayedNumber: number, variant: number): PracticePart {
  if (source === 'memory') return practiceParts(source, variant, displayedNumber)[0];
  if (source === '63' && displayedNumber % 5 === 0) return decodedWordQuestion(displayedNumber);
  if (source === '13') return wordChainQuestion(displayedNumber);
  if (source === '31') return proverbRound(displayedNumber);
  if (source === '46') return practiceParts(source, displayedNumber)[0];
  if (source === '30' && variant % 2 === 0) source = '62';
  if (source === '33') source = (['33', '75', '80'] as const)[(variant - 1) % 3];
  if (source === '17') source = (['17', '24', '45', '50'] as const)[(variant - 1) % 4];
  if (source === '78') source = (['78', '88', '95', '100'] as const)[(variant - 1) % 4];
  if (source === '15' && variant % 3 === 0) source = '4';

  // A group in the source material is split into visible, countable questions.
  const groupSize: Record<string, number> = {
    '3': 3, '4': 5, '5': 3, '13': 5, '25': 3,
    '34': 5, '59': 2, '79': 4, '89': 2, '87': 2,
  };
  const size = groupSize[source] ?? 1;
  const group = Math.floor((variant - 1) / size);
  const position = (variant - 1) % size;
  // The original worksheet can contain a whole group; later groups use the
  // generated bank. Each result still has its own progress number.
  const starter = group === 0 ? worksheetStarterParts(source) : undefined;
  const generatedOnly = ['5', '6', '8', '15', '17', '18', '24', '25', '32', '33', '39', '45', '48', '50', '78', '87'].includes(source);
  const parts = generatedOnly ? practiceParts(source, group + 1, displayedNumber)
    : starter ?? practiceParts(source, group, displayedNumber);
  const flattened = parts.flatMap(part => part.kind === 'language-group' ? [...part.questions] : [part]);
  return oneFrom(flattened, size === 1 ? Math.floor(variant / 3) : position);
}

const questionBanks = new Map<string, { questions: PracticePart[]; keys: Set<string> }>();

function distinctQuestionKey(source: string, part: PracticePart) {
  if (source === '31' && part.kind === 'word-choices') return part.sentence;
  if (source === '46' && part.kind === 'word-maze') return part.puzzle.sentence;
  if (source === '12' && part.kind === 'weather-table') return JSON.stringify([part.month, part.forecast]);
  if (source === '87' && part.kind === 'pick') {
    const board = part.display?.find(tile => tile.symbol === 'pipe-board');
    if (board) return `${part.answer}/${board.pipeGap?.join(':')}/${JSON.stringify(board.shape)}`;
  }
  if (source === '89' && part.kind === 'pick') {
    const cavity = part.display?.find(tile => tile.symbol === 'cavity')?.shape;
    if (cavity) {
      const minX = Math.min(...cavity.map(([x]) => x));
      const minY = Math.min(...cavity.map(([, y]) => y));
      return cavity.map(([x, y]) => `${x - minX}:${y - minY}`).sort().join('|');
    }
  }
  return JSON.stringify(part);
}

/** Maps each visible number to a distinct activity. Weather keeps three questions on the same forecast. */
export function singlePracticeQuestion(source: string, displayedNumber: number): PracticePart {
  if (!Number.isInteger(displayedNumber) || displayedNumber < 1 || displayedNumber > 100) throw new Error('Invalid question number');
  let bank = questionBanks.get(source);
  if (!bank) {
    bank = { questions: [], keys: new Set() };
    questionBanks.set(source, bank);
  }
  while (bank.questions.length < displayedNumber) {
    const next = bank.questions.length + 1;
    let accepted = false;
    for (let attempt = 0; attempt < 1000; attempt++) {
      const part = candidateQuestion(source, next, next + attempt);
      const key = distinctQuestionKey(source, part);
      if (bank.keys.has(key)) continue;
      bank.keys.add(key);
      bank.questions.push(part);
      accepted = true;
      break;
    }
    if (!accepted) throw new Error(`Could not make 100 distinct questions for ${source}`);
  }
  return bank.questions[displayedNumber - 1];
}

export function questionLevel(source: string, displayedNumber: number) {
  if (['15', '18', '32', '33', '64', '78', '79', '87', '89', '13', '31', '46', '92', '17'].includes(source)) return undefined;
  if (source === '8') return displayedNumber <= 30 ? 1 : displayedNumber <= 65 ? 2 : 3;
  return practiceLevel(displayedNumber);
}
