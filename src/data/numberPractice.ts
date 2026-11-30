import type { Scramble } from './illustratedPractice';

export type ColorKey = { label: string; color: string };
export type NumberCard = {
  tokens: (string | number | null)[];
  answer: number | string;
  prompt: string;
};
export type NumberWorksheet = {
  kind: 'number-worksheet';
  prompt: string;
  illustration?: 'bulb' | 'pumpkin' | 'shape' | 'color';
  legend?: readonly ColorKey[];
  cards: NumberCard[];
  decodedWord?: { letters: string[]; options: string[]; answer: string };
};

const red = { label: '빨강', color: '#D84D47' };
const blue = { label: '파랑', color: '#4382BE' };
const lightBlue = { label: '하늘색', color: '#81CCE5' };
const green = { label: '초록', color: '#4F965B' };
const orange = { label: '주황', color: '#E48841' };
const yellow = { label: '노랑', color: '#E9BD43' };
const pink = { label: '분홍', color: '#D879A5' };
const numberSources = ['30', '48', '52', '62', '63', '71', '73', '81', '83'] as const;
type NumberSource = typeof numberSources[number];
export function isNumberWorksheet(source: string): source is NumberSource {
  return (numberSources as readonly string[]).includes(source);
}

export function numberWorksheet(source: NumberSource, index: number, seed: number, shuffle: Scramble): NumberWorksheet {
  if (source === '30' || source === '52' || source === '62' || source === '71') {
    const step = source === '30' ? 10 : 1;
    const count = source === '30' ? 5 : source === '62' ? 6 : 8;
    const start = index + (source === '71' ? 87 : source === '62' ? 23 : source === '30' ? 11 : 16);
    const illustration = source === '30' ? 'bulb' : source === '62' ? 'pumpkin' : undefined;
    const instruction = step === 10 ? '10씩 커지는 수를 보고 빈칸을 채워보세요.' : '앞뒤 숫자를 보고 빈칸에 들어갈 수를 골라보세요.';
    return { kind: 'number-worksheet', prompt: instruction, illustration, cards: Array.from({ length: count }, (_, row) => {
      const answer = start + row * (step === 10 ? 10 : 3 + row % 3);
      return { tokens: [String(answer - step), null, String(answer + step)], answer, prompt: `${answer - step}와 ${answer + step} 사이에 있는 수를 골라보세요.` };
    }) };
  }
  if (source === '48' || source === '73' || source === '83') {
    const legend = source === '48' ? [lightBlue, { label: '연두색', color: '#9EBD55' }, red, { label: '회색', color: '#7F8A92' }, orange, yellow, pink, blue, green]
      : source === '73' ? [red, { label: '보라', color: '#8F65B5' }, blue, pink, orange, { label: '갈색', color: '#936446' }, green]
      : [red, lightBlue, green, orange, yellow];
    const prompt = source === '48' ? '색깔표를 보고 도형의 값을 계산해 보세요.' : '색깔표를 보고 왼쪽부터 알맞은 숫자를 골라보세요.';
    const count = source === '48' ? 6 : source === '73' ? 8 : 2;
    return { kind: 'number-worksheet', prompt, legend, illustration: source === '48' ? 'shape' : source === '83' ? 'bulb' : 'color',
      cards: Array.from({ length: count }, (_, row) => {
        const keys = shuffle(legend.map((_, code) => code), seed + row * 37);
        if (source === '48') {
          const [a, b, c] = keys;
          const subtract = row % 3 === 2;
          const [first, second] = subtract && a < b ? [b, a] : [a, b];
          return { tokens: [first, subtract ? '−' : '+', second, '+', c, '=', null],
            answer: first + 1 + (subtract ? -(second + 1) : second + 1) + c + 1, prompt };
        }
        const codes = source === '73' ? keys.slice(0, 4) : [...keys, ...shuffle(keys, seed + row * 131), ...(row ? keys.slice(0, 2) : [])];
        return { tokens: [...codes, null], answer: codes.map(code => code + 1).join(''), prompt };
      }) };
  }
  const subtraction = source === '81';
  const codeBase = (subtraction ? 50 : 10) + 10 * Math.floor(index / 25);
  const codes = [codeBase, codeBase + 10, codeBase + 20, codeBase + 30];
  const words = ['채소가게', '초코파이', '종이인형', '사과나무', '노란우산', '우리동네', '손목시계', '바다여행', '우리학교', '겨울장갑'];
  const answerWord = words[(index + (subtraction ? 1 : 0)) % words.length];
  const prompt = '양쪽 식의 값이 같도록 빈칸을 채운 뒤 나온 글자를 읽어보세요.';
  const cards = shuffle(codes, seed).map((answer, row) => {
    const right = 10 + (index % 25) + row * 2;
    const operand = subtraction ? 1 + index % 9 + row : 2 + index % 10 + row;
    const left = answer + right + (subtraction ? operand : -operand);
    return { tokens: [String(left), subtraction ? '−' : '+', String(operand), '=', null, '+', String(right)], answer, prompt };
  });
  const letters = cards.map(card => [...answerWord][codes.indexOf(Number(card.answer))]);
  return { kind: 'number-worksheet', prompt, cards, decodedWord: {
    letters, answer: answerWord,
    options: shuffle([answerWord, ...shuffle(words.filter(word => word !== answerWord), seed).slice(0, 3)], seed + 61),
  } };
}
