import type { Scramble } from './illustratedPractice';
import type { PracticeLevel } from './practiceSequence';

export type ColorKey = { label: string; color: string };
export type NumberCard = {
  tokens: (string | number | null)[];
  answer: number | string;
  options?: string[];
  prompt: string;
};
export type NumberTrack = { colors?: readonly number[]; slots: { number: number; card?: number }[] };
export type NumberWorksheet = {
  kind: 'number-worksheet';
  prompt: string;
  illustration?: 'shape' | 'color' | 'bulb-code';
  legend?: readonly ColorKey[];
  example?: NumberCard;
  cards: NumberCard[];
  trail?: { kind: 'bulbs' | 'pumpkins'; rows: NumberTrack[] };
  decodedWord?: { codes: number[]; letters: string[]; options: string[]; answer: string };
};

const red = { label: '빨강', color: '#D34440' };
const blue = { label: '파랑', color: '#3069B3' };
const lightBlue = { label: '하늘색', color: '#29A8C4' };
const green = { label: '초록', color: '#408347' };
const orange = { label: '주황', color: '#D96C1D' };
const yellow = { label: '노랑', color: '#F2CB36' };
const pink = { label: '진분홍', color: '#D13C77' };
const purple = { label: '보라', color: '#7D4AA1' };
const shapeKey = [lightBlue, { label: '연두', color: '#8EB942' }, red, { label: '회색', color: '#677F8C' }, orange, yellow, pink, blue, green];
const dotKey = [red, purple, blue, pink, orange, { label: '갈색', color: '#825C48' }, green];
const bulbKey = [red, { ...lightBlue, color: '#71CAD9' }, green, orange, yellow];
export const trailBulbPalette = [red, lightBlue, green, orange, purple, pink];
const numberSources = ['30', '48', '52', '62', '63', '71', '73', '81', '83'] as const;
type NumberSource = typeof numberSources[number];
export function isNumberWorksheet(source: string): source is NumberSource {
  return (numberSources as readonly string[]).includes(source);
}

const missingPrompt = '앞뒤 수를 보고 빈칸에 들어갈 수를 골라보세요.';
const bulbCodePrompt = '전구의 색에 맞는 숫자를 왼쪽부터 골라보세요.';
const dotPrompt = '색깔표를 보고 점 네 개의 숫자 순서를 골라보세요.';
const calculationPrompt = '색깔표에서 도형의 숫자를 찾아 계산하고 답을 골라보세요.';
const equalPrompt = '양쪽 식의 값이 같도록 빈칸의 수를 보기에서 골라보세요.';
const worksheet = (prompt: string, cards: NumberCard[], details?: Omit<NumberWorksheet, 'kind' | 'prompt' | 'cards'>): NumberWorksheet =>
  ({ kind: 'number-worksheet', prompt, cards, ...details });

function trailWorksheet(source: '30' | '62', index: number, seed: number, shuffle: Scramble, level: PracticeLevel): NumberWorksheet {
  const bulbs = source === '30';
  const original = index < 0;
  const step = level === 1 ? 1 : level === 2 ? index % 2 === 0 ? 5 : 10 : index % 2 === 0 ? 50 : 100;
  const object = bulbs ? '전구' : '호박';
  const prompt = `${object}의 수가 ${step}씩 커져요. 빈칸의 숫자를 골라보세요.`;
  const rows = bulbs ? [3, 4, 3] : [5, 5, 5];
  const first = original ? 1 : 2 + (index * 37 + 11) % 99;
  const starts = original ? [22, 30, 44] : [12, 42, 73].map((start, row) => start + (index * (21 + row * 2) + row * 13) % 29);
  const originalBlanks = bulbs ? [[1], [1, 2], [0, 2]] : [[1, 3], [0, 3], [1, 4]];
  const cards: NumberCard[] = [];
  let seen = 0;
  const tracks = rows.map((count, row) => {
    const choices = Array.from({ length: count }, (_, n) => n).filter(n => n !== 0 || !bulbs || row !== 0);
    const missing = original ? originalBlanks[row] : shuffle(choices, seed + row * 149).slice(0, bulbs && row === 0 ? 1 : 2);
    const slots = Array.from({ length: count }, (_, position) => {
      const number = bulbs ? first + (seen + position) * step : starts[row] + position * step;
      if (!missing.includes(position)) return { number };
      const card = cards.length;
      cards.push({ tokens: [null], answer: number, prompt });
      return { number, card };
    });
    seen += count;
    const colors = bulbs ? slots.map((_, position) =>
      (original ? [[1, 0, 3], [4, 5, 3, 0], [1, 4, 3]][row][position] : (position + row + Math.floor(index / 9)) % trailBulbPalette.length))
      : undefined;
    return { colors, slots };
  });
  return worksheet(prompt, cards, { trail: { kind: bulbs ? 'bulbs' : 'pumpkins', rows: tracks } });
}

function betweenWorksheet(source: '52' | '71', index: number, seed: number, shuffle: Scramble, level: PracticeLevel): NumberWorksheet {
  const originals = source === '52' ? [16, 24, 28, 33, 47, 60, 66, 72] : [88, 94, 98, 103, 107, 120, 126, 132];
  const gap = [1, 2, 5][level - 1];
  const start = level === 1 ? 2 + (index * 13 + 7) % 50 : 1 + (index * 7 + 3) % (91 - 8 * gap);
  const numbers = index < 0 ? originals : Array.from({ length: 8 }, (_, i) => start + (i + 1) * gap);
  return worksheet(missingPrompt, numbers.map(answer => ({
    tokens: gap === 1 ? [String(answer - 1), '와', String(answer + 1), '사이의 수는', null]
      : [String(answer - gap), '→', null, '→', String(answer + gap)],
    answer, prompt: gap === 1 ? `${answer - 1}와 ${answer + 1} 사이에 있는 수를 골라보세요.`
      : `${answer - gap}부터 ${answer + gap}까지 같은 간격으로 세면 가운데 수는 무엇일까요?`,
  })));
}

function coloredEquation(a: number, op: '+' | '−', b: number, c: number): NumberCard {
  return {
    tokens: [a - 1, op, b - 1, '+', c - 1, '=', null],
    answer: a + (op === '−' ? -b : b) + c,
    prompt: calculationPrompt,
  };
}

const originalShapeExpressions = [
  [8, '+', 9, 6], [8, '+', 5, 2], [8, '−', 1, 7],
  [1, '+', 7, 6], [1, '+', 8, 8], [4, '+', 7, 8],
] as const;
function shapeWorksheet(index: number, seed: number, shuffle: Scramble, level: PracticeLevel): NumberWorksheet {
  const original = index < 0;
  const pool = Array.from({ length: 9 }, (_, i) => i + 1);
  const cards = original ? originalShapeExpressions.map(([a, op, b, c]) => coloredEquation(a, op, b, c))
    : Array.from({ length: 6 }, (_, row) => {
      const colors = shuffle(pool, seed + row * 127).slice(0, level + 1);
      const values = colors.map((color, position) => 1 + (color + index + row + position * 3) % (level === 1 ? 8 : level === 2 ? 9 : 7));
      const operators = values.slice(1).map((_, position) => (index + row + position) % 3 === 0 ? '−' : '+');
      let answer = values.reduce((total, value, position) => position === 0 ? value :
        total + (operators[position - 1] === '−' ? -value : value), 0);
      if (answer < 1) {
        operators.fill('+');
        answer = values.reduce((total, value, position) => position === 0 ? value :
          total + (operators[position - 1] === '−' ? -value : value), 0);
      }
      const tokens: NumberCard['tokens'] = [colors[0] - 1];
      colors.slice(1).forEach((color, position) => tokens.push(operators[position], color - 1));
      tokens.push('=', null);
      return { tokens, answer, prompt: calculationPrompt };
    });
  const [a, b, c] = shuffle(pool, seed + 333);
  const example = original ? coloredEquation(5, '−', 2, 2) : coloredEquation(Math.max(a, b), '−', Math.min(a, b), c);
  return worksheet(calculationPrompt, cards, { legend: shapeKey, illustration: 'shape', example: original ? example : undefined });
}

const originalDots = ['5374', '7653', '3564', '4631', '1362', '3547', '5137', '1437', '2137'];
function colorCard(code: string, prompt: string, paletteLength: number, seed: number, shuffle: Scramble, level: PracticeLevel = 1): NumberCard {
  const values = [...code].map(Number);
  const replacements = shuffle(values.map((_, index) => index), seed).slice(0, 3);
  const alternatives = replacements.map((position, i) => values.map((value, index) =>
    index === position ? (value + (4 - level) - 1 + (i % 2)) % paletteLength + 1 : value).join(''));
  return { tokens: [...values.map(value => value - 1), null], answer: code, prompt,
    options: shuffle([code, ...alternatives], seed + 19) };
}

function colorWorksheet(source: '73' | '83', index: number, seed: number, shuffle: Scramble, level: PracticeLevel): NumberWorksheet {
  if (source === '73') {
    const original = index < 0;
    const palettes = shuffle([1, 2, 3, 4, 5, 6, 7], 83);
    const codeAt = (position: number) => {
      let key = (position * 761 + 329) % 2401;
      return Array.from({ length: 4 }, () => {
        const digit = palettes[key % 7];
        key = Math.floor(key / 7);
        return digit;
      }).join('');
    };
    const rows = original ? originalDots : originalDots.map((_, row) => codeAt(index * 9 + row));
    const example = colorCard(original ? '1325' : codeAt(index + 911), dotPrompt, 7, seed + 997, shuffle);
    return worksheet(dotPrompt, rows.map((row, i) => colorCard(row, dotPrompt, 7, seed + i * 79, shuffle, level)),
      { legend: dotKey, illustration: 'color', example });
  }

  const rows = index < 0 ? ['4213542135', '123412123412'] : [10, 12].map((length, row) => {
    const order = shuffle([1, 2, 3, 4, 5], seed + row * 127);
    const rest = shuffle([1, 1, 2, 2, 3, 3, 4, 4, 5, 5], seed + row * 137 + 23);
    if (level === 1) return [...order, ...order, ...order].slice(0, length).join('');
    if (level === 2) return [...order, ...rest.slice(0, length - order.length)].join('');
    return shuffle([...order, ...rest.slice(0, length - order.length)], seed + row * 101 + 33).join('');
  });
  const cards = rows.map(answer => ({ tokens: [...answer].map(digit => Number(digit) - 1), answer, prompt: bulbCodePrompt }));
  return worksheet(bulbCodePrompt, cards, { legend: bulbKey, illustration: 'bulb-code' });
}

const words = [
  '채소가게', '초코파이', '종이인형', '사과나무', '노란우산', '우리동네', '손목시계', '바다여행', '우리학교', '겨울장갑',
  '봄꽃구경', '아침햇살', '동네잔치', '시장구경', '기차여행', '가을소풍', '겨울나무', '작은정원', '골목가게', '달빛산책',
  '나무의자', '나무탁자', '종이기차', '종이접기', '구슬치기', '고무줄놀이', '짝꿍사이', '마을회관', '시골마을', '바닷마을',
  '산골마을', '주말나들이', '국화화분', '연두색잎', '가을하늘', '매미소리', '참새소리', '피리소리', '장구소리', '전화소리',
  '들꽃향기', '솔잎향기', '빨간장화', '하얀양말', '여름모자', '분홍장갑', '빨간리본', '초록치마', '겨울외투', '체육시간',
  '동요시간', '옛날이야기', '짧은편지', '감사편지', '생일카드', '새해인사', '추석인사', '명절선물', '생일선물', '학교친구',
  '오랜친구', '이웃친구', '새벽하늘', '은하수길', '하얀구름', '봄날햇살', '푸른바다', '등대불빛', '저녁노을', '단풍나무',
  '은행나무', '벚꽃나무', '매실나무', '포도송이', '오곡밥상', '보리밥상', '아침밥상', '저녁밥상', '된장찌개', '김치찌개',
  '소고기국', '콩나물국', '감자조림', '고등어찜', '달걀말이', '호박전병', '사과주스', '포도주스', '유자차잔', '딸기우유',
  '구운감자', '햇감자전', '팥빙수컵', '오이김치', '파김치통', '설날떡국', '송편잔치', '호두과자', '약과접시', '빨간사과',
  '노란참외', '검은콩밥', '고구마밭', '감나무집', '아버지댁', '할머니댁', '어머니댁', '고향친구', '우리마을', '과일가게',
  '동네서점', '택시기사', '동네찻집', '놀이동산', '산책공원', '동물병원', '종이상자', '색종이별', '별빛하늘', '달맞이꽃',
  '시계바늘', '빗방울길', '책상서랍', '책갈피끈', '저금통장', '고무장갑', '기차역길', '버스기사', '의자방석', '솜이불보',
].filter(word => word.length === 4);
export const sequenceWordBank = words;

const originalAddition = [[10, 30, 20], [20, 30, 40], [50, 20, 30], [10, 40, 20]] as const;
// The last printed equation omits +20. The worksheet's code table
// and the intended word both require the missing value to be 50.
const originalSubtraction = [[97, 7, 10], [82, 2, 20], [93, 3, 20], [78, 8, 20]] as const;

function equalWorksheet(source: '63' | '81', index: number, seed: number, shuffle: Scramble, level: PracticeLevel): NumberWorksheet {
  const subtraction = source === '81';
  const original = index < 0;
  const cap = level === 1 ? 40 : level === 2 ? 50 : 60;
  const base = original ? subtraction ? 50 : 10 : 5 + (index * 7 + (subtraction ? 11 : 0)) % (cap - 14);
  const codes = Array.from({ length: 4 }, (_, i) => base + (original ? 10 : 3) * i);
  if (subtraction) codes.reverse();
  const originalWord = subtraction ? '초코파이' : '채소가게';
  const bank = words.filter(word => word !== originalWord);
  const answerWord = original ? originalWord : bank[(index + (subtraction ? 29 : 0)) % bank.length];
  const expressions = original ? subtraction ? originalSubtraction : originalAddition : shuffle(codes, seed).map((answer, row) => {
    const preferredRight = 10 + ((index + row * 3) % 5) * 10;
    // Both sides equal answer + right, so the limit applies to the full sum.
    const maxRight = cap - answer;
    const right = !subtraction && level > 1 && preferredRight > maxRight
      ? 1 + (index * 3 + row * 7) % maxRight
      : preferredRight;
    const operand = subtraction ? 1 + (index + row * 2) % 9 + (level - 1) * 13
      : Math.min(answer + right - 1, 10 + ((index * 3 + row) % 4) * 10 + (level - 1) * 7);
    return [answer + right + (subtraction ? operand : -operand), operand, right];
  });
  const cards = expressions.map(([left, operand, right]) => ({
    tokens: [String(left), subtraction ? '−' : '+', String(operand), '=', null, '+', String(right)],
    answer: left + (subtraction ? -operand : operand) - right, prompt: equalPrompt,
  }));
  const letters = cards.map(card => answerWord[codes.indexOf(card.answer)]);
  return worksheet(equalPrompt, cards, { decodedWord: {
    codes, letters, answer: answerWord,
    options: shuffle([answerWord, ...shuffle(bank.filter(word => word !== answerWord), seed).slice(0, 3)], seed + 61),
  } });
}

export function numberWorksheet(source: NumberSource, index: number, seed: number, shuffle: Scramble, level: PracticeLevel = 1): NumberWorksheet {
  switch (source) {
    case '30':
    case '62': return trailWorksheet(source, index, seed, shuffle, level);
    case '52':
    case '71': return betweenWorksheet(source, index, seed, shuffle, level);
    case '48': return shapeWorksheet(index, seed, shuffle, level);
    case '73':
    case '83': return colorWorksheet(source, index, seed, shuffle, level);
    case '63':
    case '81': return equalWorksheet(source, index, seed, shuffle, level);
  }
}
