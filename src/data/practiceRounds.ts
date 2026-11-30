import { actions, animals, countries, food, fruit, oldThings, singers, stories, type PictureWord } from './practiceVocabulary';
import { kitchenRiddle, type KitchenClue } from './kitchenClues';
import { literatureInstruction, literatureQuestion } from './literatureClues';
import { foodWordRound, proverbRound, type WordChoiceRound } from './wordChoiceRounds';
import { attentionFruitLabels, type AttentionFruit } from './attentionFruit';
import { originalAdditionProblems, type AdditionProblem } from './addition';
import { gostopPracticeGroups } from './gostopScore';
import { rpsColoringRounds, rpsChoices, type RpsHand } from './rpsColoring';
import { shapePuzzles, type ShapeKind, type ShapePuzzle } from './shapeConnect';
import { numberColorGridRound } from './numberColorGrid';
import { colorWordGridRound, type ColorWordTile } from './colorWordGrid';
import { dotPractice, mazePractice, scenePractice, shapeDifferencePractice, treePractice, wordMazePractice,
  type BoardPoint, type SceneVariant, type ShapePair, type TreeRow, type WallMaze, type WordMaze } from './illustratedPractice';
import { isNumberWorksheet, numberWorksheet, type NumberWorksheet } from './numberPractice';
import { practiceCount } from './practiceSequence';

export { memoryPracticeId, practiceCount } from './practiceSequence';
export const practiceLevel = (number: number) => number <= 50 ? 1 : number <= 75 ? 2 : 3;
export type Point = readonly [x: number, y: number];
type Illustration =
  | { kind: 'hand'; hand: RpsHand }
  | { kind: 'fruit'; fruit: AttentionFruit }
  | { kind: 'gostop'; cards: readonly number[] }
  | { kind: 'atlas'; source: string; index: number }
  | { kind: 'sign'; index: number }
  | { kind: 'juice' };
export type Tile = { text: string; symbol?: string; color?: string; count?: number; shape?: number[][]; illustration?: Illustration };
export type Pick = { kind: 'pick' | 'memory' | 'difference' | 'colors'; prompt: string; caption?: string; display?: Tile[]; options: Tile[]; answer: string; alternatives?: readonly string[]; letterBank?: string[]; positions?: number[]; countingFruit?: AttentionFruit; clues?: readonly KitchenClue[] };
export type Line = { kind: 'trace' | 'maze' | 'clock' | 'connect'; prompt: string; paths: Point[][]; targets?: Tile[][]; hour?: number; minute?: number };
export type Match = { kind: 'match'; prompt: string; pairs: [Tile, Tile][] };
export type Sudoku = { kind: 'sudoku'; prompt: string; symbols: Tile[]; result: number[]; blanks: number[] };
type Addition = { kind: 'addition'; prompt: string; problems: readonly AdditionProblem[] };
export type FruitEquationMatch = {
  kind: 'fruit-equations';
  prompt: string;
  variant: '24' | '45' | '50';
  equations: readonly { text: string; answer: number }[];
  fruitNumbers: readonly number[];
};
export type FruitCountRound = {
  kind: 'fruit-count'; prompt: string;
  rows: AttentionFruit[][];
  answers: Record<AttentionFruit, number>;
};
export type WeatherRound = {
  kind: 'weather-table'; prompt: string; month: number;
  forecast: readonly { day: string; label: string; icon: 'partly' | 'sunny' | 'rainy' }[];
  questions: readonly { prompt: string; answer: string }[];
};
type LiteratureRound = { kind: 'literature'; prompt: string; task: ReturnType<typeof literatureQuestion> };
export type FlowerRound = { kind: 'flower-shadow'; prompt: string; flowerKind: number; shadowKinds: readonly number[]; correctIndex: number; choiceColor: string };
export type ShapeConnectRound = { kind: 'shape-connect'; prompt: string; puzzle: ShapePuzzle };
export type NumberColorGridRound = { kind: 'number-color-grid'; prompt: string; grids: number[][] };
export type ColorWordGridRound = { kind: 'color-word-grid'; prompt: string; rows: ColorWordTile[][] };
type IllustratedRound = { prompt: string } & (
  | { kind: 'wall-maze'; puzzles: WallMaze[] }
  | { kind: 'numbered-dots'; puzzles: BoardPoint[][] }
  | { kind: 'ant-shadows'; ants: (0 | 1 | 2 | 3)[]; shadows: (0 | 1 | 2 | 3)[] }
  | { kind: 'tree-shadows'; rows: TreeRow[] }
  | { kind: 'word-maze'; puzzle: WordMaze }
  | { kind: 'shape-differences'; puzzles: ShapePair[] }
  | { kind: 'scene-differences'; variant: SceneVariant; detailIndices: number[] }
  | { kind: 'clock-reading'; clocks: { hour: number; minute: number }[] }
  | { kind: 'color-wheel'; codes: number[]; hints: number[]; palette: Tile[] }
  | { kind: 'yut-board'; sticks: boolean[]; result: string; spaces: number; start: number; black: boolean }
);
export type PracticePart = Pick | Line | Match | Sudoku | Addition | FruitEquationMatch | FruitCountRound | WeatherRound | LiteratureRound | WordChoiceRound | FlowerRound | ShapeConnectRound | NumberColorGridRound | ColorWordGridRound | IllustratedRound | NumberWorksheet;

const blank = '□';
const palette = ['#C4413A','#297C49','#235D9E','#8A44A1','#A56308','#137883','#A33566','#4A544B'];
const colorNames = ['빨강','초록','파랑','보라','주황','청록','분홍','회색'];
const colorTile = (index: number): Tile => ({ text: colorNames[index], color: palette[index], symbol: '●' });
const items = [...fruit, ...food, ...animals, ...oldThings];
const clockTimes = ['정각','5분','10분','15분','20분','25분','30분','35분','40분','45분','50분','55분'];
const signs = ['수영 금지', '촬영 금지', '흡연 금지', '주차 금지', '자전거 출입 금지'];
const countingFruit = Object.keys(attentionFruitLabels) as AttentionFruit[];
const yut = ['모','도','개','걸','윷'];
const pieces = [
  [[0,0],[1,0],[0,1],[1,1]],
  [[0,0],[1,0],[2,0],[1,1]],
  [[0,0],[0,1],[0,2],[1,2]],
  [[1,0],[1,1],[1,2],[0,2]],
  [[0,0],[1,0],[2,0],[3,0]],
  [[1,0],[2,0],[0,1],[1,1]],
  [[0,0],[1,0],[1,1],[2,1]],
];
const landmarks = [
  ['북촌','전주','한옥'], ['성북','은평','한옥'], ['안동','순천','민속'],
  ['통영 동피랑','부산 감천','벽화'], ['남해 독일','아산 지중해','마을'],
  ['강릉','제주','바다'], ['경주','공주','옛 도읍'], ['양평','광주','경기도'],
  ['춘천','원주','강원도'], ['전주','군산','전북'], ['목포','여수','전남'], ['경주','포항','경북'],
];

export function scramble<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  let state = seed >>> 0;
  for (let i = result.length - 1; i > 0; i--) {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
    const j = ((mixed ^ (mixed >>> 14)) >>> 0) % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function uniqueSequence<T>(bank: readonly T[], index: number, length: number): T[] {
  const remaining=[...bank];
  const chosen:T[]=[];
  for(let i=0;i<length;i++) {
    const position=index%remaining.length;
    index=Math.floor(index/remaining.length);
    chosen.push(remaining.splice(position,1)[0]);
  }
  return chosen;
}
function pairAt<T>(bank: readonly T[], index: number): [T, T] {
  const first = index % bank.length;
  const second = (first + 1 + Math.floor(index / bank.length)) % bank.length;
  return [bank[first], bank[second]];
}
function fruitPicture(fruit: AttentionFruit): Tile {
  return { text: attentionFruitLabels[fruit], illustration: { kind: 'fruit', fruit } };
}

function picture([text, symbol]: PictureWord): Tile {
  const atlas: Record<string, readonly string[]> = {
    '7': ['포도', '바나나', '산딸기', '오렌지'],
    '7-extra': extraFruitIllustrations,
    '20': ['주전자'],
    '35': ['꼬치', '쌀밥', '군만두', '만두'],
    '42': ['청국장', '된장찌개', '소고기무국'],
    '57': ['보쌈', '만두', '짜장면'],
    '59': ['연', '제기'],
    '72': ['소주', '김밥', '김치'],
    '90': ['물레질', '구슬 꿰기'],
    '92': ['거북이', '앵두', '참외', '고슴도치', '원숭이', '상어', '앵무새', '박쥐', '고양이'],
  };
  for (const [source, names] of Object.entries(atlas)) {
    const index = names.indexOf(text);
    if (index >= 0) return { text, symbol, illustration: { kind: 'atlas', source, index } };
  }
  const illustratedFruit = countingFruit.find(kind => attentionFruitLabels[kind] === text);
  return illustratedFruit ? { ...fruitPicture(illustratedFruit), symbol } : { text, symbol };
}

function illustratedMatch(prompt: string, pairs: [Tile, Tile][], seed: number): Line {
  const order = scramble(pairs.map((_, index) => index), seed);
  const y = (index: number) => .10 + .80 * index / (pairs.length - 1);
  return { kind: 'connect', prompt,
    targets: [pairs.map(([left]) => left), order.map(index => pairs[index][1])],
    paths: pairs.map((_, index) => [[.20, y(index)], [.80, y(order.indexOf(index))]]),
  };
}
function label(text: string): Tile { return { text }; }
function pick(prompt: string, answer: string, candidates: readonly string[], seed: number, display?: Tile[], caption?: string): Pick {
  const wrong = scramble([...new Set(candidates)].filter(value => value !== answer), seed).slice(0, 3);
  return { kind: 'pick', prompt, answer, options: scramble([answer, ...wrong], seed + 311).map(label), display, caption };
}
function numberPick(prompt: string, answer: number, seed: number, display?: Tile[], caption?: string) {
  return pick(prompt, String(answer), [-2,-1,1,2,3].map(delta => answer + delta).filter(n => n >= 0).map(String), seed, display, caption);
}

// Keep this order in sync with the rows of 7-fruits-extra.png.
const extraFruitIllustrations = [
  '배', '단감', '감귤', '복숭아', '자두', '매실', '살구',
  '대추', '키위', '파인애플', '레몬', '자몽', '체리', '블루베리',
  '청포도', '천도복숭아', '무화과', '오디', '블랙베리', '라임', '유자',
  '한라봉', '파파야', '코코넛', '용과', '리치', '구아바', '패션프루트',
];

type FruitWord = { name: string; firstBlank: number };
const fruitWordBank: readonly FruitWord[] = [
  { name: '포도', firstBlank: 1 },
  { name: '바나나', firstBlank: 1 },
  { name: '산딸기', firstBlank: 1 },
  { name: '오렌지', firstBlank: 0 },
  ...['사과', '수박', '참외', '딸기', '망고', '석류', ...extraFruitIllustrations, '앵두', '아보카도'].map(name => ({ name, firstBlank: 1 })),
];
const fruitWordLetters = fruitWordBank.flatMap(({ name }) => [...name]);
const fruitNameOrder = (items: readonly FruitWord[]) => items.map(({ name }) => name).join(' ');
const fruitsPerQuestion = 4;
const fruitQuestionsPerBlock = fruitWordBank.length / fruitsPerQuestion;
const lessFamiliarFruits = new Set(['오디', '블랙베리', '라임', '파파야', '코코넛', '용과', '리치', '구아바', '패션프루트', '무화과']);
const similarFruitPairs = [
  ['딸기', '산딸기'], ['포도', '청포도'], ['앵두', '체리'], ['복숭아', '천도복숭아'],
  ['오디', '블랙베리'], ['감귤', '한라봉'], ['오렌지', '감귤'], ['레몬', '유자'],
];

function fruitWordBlock(seed: number, opening: boolean) {
  const firstFruits = opening ? fruitWordBank.slice(0, 10) : [];
  const familiar = [
    ...firstFruits.slice(8),
    ...scramble(fruitWordBank.filter(fruit => !firstFruits.includes(fruit) && !lessFamiliarFruits.has(fruit.name)), seed),
  ];
  const lessFamiliar = scramble(fruitWordBank.filter(fruit => lessFamiliarFruits.has(fruit.name)), seed + 97);
  return Array.from({ length: fruitQuestionsPerBlock }, (_, question) => {
    if (opening && question === 0) return firstFruits.slice(0, 4);
    if (opening && question === 1) return scramble(firstFruits.slice(4, 8), 337);
    const newFruits = opening && question >= fruitQuestionsPerBlock - 2 ? 2 : 1;
    return scramble([...familiar.splice(0, fruitsPerQuestion - newFruits), ...lessFamiliar.splice(0, newFruits)], seed + question * 13);
  });
}

function buildFruitWordRounds() {
  const groups: FruitWord[][] = [];
  const usedOrders = new Set<string>();
  const seenFruit = new Map<string, number>();
  // Each block uses every fruit once. Keep lookalikes apart and
  // change at least two fruits across each block boundary.
  for (let seed = 761; groups.length < practiceCount; seed++) {
    const block = fruitWordBlock(seed, groups.length === 0);
    const first = block[0];
    const previous = groups.at(-1);
    if (previous && (first[0] === previous[0] || first.filter(item => previous.includes(item)).length > 2)) continue;
    if (block.some(cards => similarFruitPairs.some(pair => pair.every(name => cards.some(item => item.name === name))))) continue;
    const orders = block.map(fruitNameOrder);
    if (orders.some(order => usedOrders.has(order))) continue;
    groups.push(...block);
    orders.forEach(order => usedOrders.add(order));
  }
  return groups.map((items, index) => items.map(({ name, firstBlank }, step) => {
    const appearances = seenFruit.get(name) ?? 0;
    const slot = (firstBlank + appearances) % name.length;
    seenFruit.set(name, appearances + 1);
    const spelling = [...name].map((letter, position) => position === slot ? blank : letter).join(' ');
    return pick('과일 그림을 보고 빈칸에 들어갈 한 글자를 적어보세요.', name[slot], fruitWordLetters,
      (index + 1) * 181 + step, [{ ...picture([name, '', '']), text: '제시 그림' }], spelling);
  }));
}

let fruitWordRounds: Pick[][] | undefined;
export function fruitWordParts(displayedNumber: number): Pick[] {
  fruitWordRounds ??= buildFruitWordRounds();
  return fruitWordRounds[displayedNumber - 1];
}

function hangulParts(word: string, onlyInitial = false) {
  const initials = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
  const vowels = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
  const tails = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  return [...word].map(letter => {
    const code = letter.charCodeAt(0) - 0xac00;
    if (code < 0 || code >= 11172) return letter;
    const head = initials[Math.floor(code / 588)];
    if (onlyInitial) return head;
    return [head, vowels[Math.floor((code % 588) / 28)], tails[code % 28]].filter(Boolean).join(' + ');
  }).join(onlyInitial ? '' : ' · ');
}

const wordChains = [
  ['김치','치마','마차','차표','표지','지갑'], ['비빔밥','밥상','상자','자동차','차도','도장'], ['거북이','이불','불꽃','꽃병','병원','원숭이'],
  ['우산','산책','책상','상어','어항','항아리'], ['나무','무지개','개구리','리본','본보기','기차'], ['연필','필통','통나무','무지개','개구리','리본'],
  ['기차','차표','표범','범인','인사','사과'], ['바다','다리','리본','본보기','기차','차도'], ['도토리','리본','본전','전구','구두','두부'],
  ['포도','도장','장갑','갑옷','옷걸이','이불'], ['가방','방울','울타리','리어카','카드','드라마'], ['주전자','자전거','거울','울음','음악','악기'],
];

function wordChainParts(chain: readonly string[], seed: number): Pick[] {
  return chain.slice(1).map((answer, position) => {
    const word = chain[position];
    const initial = word.at(-1);
    const alternatives = [...wordChains.flat(), ...chain].filter(option => option[0] !== initial);
    const sequence = chain.slice(0, position + 1).join(' → ');
    return pick(`‘${word}’의 마지막 글자로 시작하는 낱말을 골라보세요.`, answer, alternatives, seed + position, undefined, `${sequence} → □`);
  });
}

function pictureLetterPart(entry: PictureWord, bank: readonly PictureWord[], seed: number): Pick {
  const [word] = entry;
  const drawing = { ...picture(entry), text: '제시 그림' };
  const letters = [...new Set(bank.flatMap(([name]) => [...name]))].filter(letter => !word.includes(letter));
  const distractors = scramble(letters, seed).slice(0, 5);
  return {
    ...pick('글자판에서 두 글자를 골라 그림의 이름을 만들어 보세요.', word, bank.map(([name]) => name), seed, [drawing]),
    letterBank: scramble([...word, ...distractors], seed + 89),
  };
}

const openingWordPictures: readonly PictureWord[] = [
  ['사과', '🍎', '아삭한 과일'], ['만두', '🥟', '피에 속을 넣은 음식'],
  ['토끼', '🐇', '귀가 긴 동물'], ['버섯', '🍄', '갓과 자루가 있는 그림'], ['제기', '🪶', '발로 차는 전래 놀잇감'],
];
const openingKimchiChain = wordChainParts(wordChains[0], 130);
const openingPictureWords = openingWordPictures.map((entry, index) => pictureLetterPart(entry, openingWordPictures, 140 + index));

function kitchenPart(displayedNumber: number, seed: number): Pick {
  const { name, clues, candidates } = kitchenRiddle(displayedNumber);
  return { ...pick('질문과 답을 읽고 알맞은 주방 도구를 보기에서 골라보세요.', name, candidates, seed), clues };
}

export function worksheetStarterParts(source: string): Pick[] | undefined {
  if (source === '7') return fruitWordParts(1);
  if (source === '13') return openingKimchiChain;
  if (source === '14') return openingPictureWords;
  if (source === '20') return [kitchenPart(1, 200)];
}

function vocabularyRounds(source: string, index: number, seed: number, level: number): PracticePart[] | undefined {
  if (['57','72','92','60','14'].includes(source)) {
    const mealBank: PictureWord[] = [
      ['꼬치', '🍢', '꼬챙이에 재료를 끼웠어요'], ['쌀밥', '🍚', '쌀로 지었어요'], ['만두', '🥟', '피에 속을 넣어요'],
      ['보쌈', '🥬', '돼지고기를 채소와 싸 먹어요'], ['짜장면', '🍜', '춘장으로 만든 소스를 면에 비벼요'],
      ['김치', '🥬', '배추를 양념해 익혀요'],
    ];
    const bank = source === '92' ? [...animals, ...fruit] :
      source === '60' || source === '14' ? items.filter(entry => entry[0].length === 2) : food;
    const examples = ['57', '72'].includes(source) ? [...mealBank, ...bank] : bank;
    const count = source === '92' ? 9 : source === '60' ? 6 : source === '14' ? 5 : 3;
    return uniqueSequence(examples, index, count).map((entry, part) => {
      const [word] = entry;
      const drawing = { ...picture(entry), text: '제시 그림' };
      if (source === '92') return pick(`‘${hangulParts(word, true)}’으로 시작하는 그림 이름은 무엇일까요?`, word, examples.map(row => row[0]), seed + part, [drawing]);
      if (source === '14') return pictureLetterPart(entry, bank, seed + part);
      if (source === '60') {
        return pick('자음과 모음을 합치면 어떤 낱말이 될까요?', word, bank.map(row => row[0]), seed + part, undefined, hangulParts(word));
      }
      const slot = level === 1 ? word.length - 1 : (index + part) % word.length;
      const answer = word[slot];
      return pick('그림의 이름을 완성하려면 어느 글자가 들어갈까요?', answer, examples.flatMap(row => [...row[0]]), seed + part, [drawing], word.slice(0, slot) + blank + word.slice(slot + 1));
    });
  }
  if (['13','41','61'].includes(source)) {
    const first = source === '13' ? 0 : source === '41' ? 1 : 2;
    const chain = source === '13' && index === 0
      ? ['책상', '상자', '자전거', '거울', '울타리', '리본']
      : wordChains[(first + index) % wordChains.length];
    return wordChainParts(chain, seed);
  }
  if (source === '59' || source === '90') {
    const bank = source === '59' ? oldThings : actions;
    return pairAt(bank, index).map(([word, symbol, clue], part) => pick(
      `${clue}. 무엇일까요?`, word, bank.map(item => item[0]), seed + part,
      [{ text: '제시 그림', symbol }],
    ));
  }
  if (source === '43') return pairAt(stories, index).map(([caption, prompt, answer], part) => {
    const art: Tile[] | undefined = caption === '흥부전' ? [{ text: '제시 그림', illustration: { kind: 'atlas', source: '43', index: 0 } }] : undefined;
    return pick(prompt, answer, stories.map(row => row[2]), seed + part, art, caption);
  });
  if (source === '34') return uniqueSequence(singers, index, 5).map(([hint, answer], part) =>
    pick('이 노래를 부른 가수는 누구일까요?', answer, singers.map(row => row[1]), seed + part, undefined, hint));
  if (source === '68') return pairAt(countries, index).map(([name, symbol, hint], part) => ({
    ...pick(`${hint}를 떠올리면 어느 나라일까요?`, name, countries.map(row => row[0]), seed + part, [{ text: '제시 국기', symbol }]),
    alternatives: name === '대한민국' ? ['한국', '남한'] : undefined,
  }));
  if (source === '85') return pairAt(landmarks, index).map(([a,b,answer], part) =>
    pick('두 장소에 공통으로 어울리는 말을 골라보세요.', answer, landmarks.map(row => row[2]), seed + part, undefined, `${a} · ${b}`));
  if (source === '82') {
    const ingredients = uniqueSequence([...food.slice(8), ...fruit], index, 4);
    return [illustratedMatch('재료 그림에서 알맞은 이름까지 선을 그어보세요.',
      ingredients.map(entry => [picture(entry), label(entry[0])]), seed)];
  }
  if (source === '46') {
    return [{ kind: 'word-maze', prompt: '이어진 딸기를 차례로 눌러 속담을 만들어 보세요.', puzzle: wordMazePractice(index + 1, seed, scramble) }];
  }
  return undefined;
}

const trackX = (x: number) => (x + 1) / 8;
const trackY = (y: number) => (y + 1) / 6;
const point = (x: number, y: number): Point => [trackX(x), trackY(y)];
function trace(index: number, level: number, seed: number, ordinal = 0): Line {
  const anchorX = index % 5;
  const anchorY = Math.floor(index / 5) % 2;
  const shape = (Math.floor(index / 10) + ordinal) % 5;
  const dx = 2;
  const dy = 1 + Math.floor(index / 10) % 2;
  const a = point(anchorX,anchorY), b = point(anchorX+dx,anchorY), c = point(anchorX+dx,anchorY+dy), d = point(anchorX,anchorY+dy);
  const patterns = [[a,b],[a,d],[d,point(anchorX+1,anchorY),c,d],[a,b,c,d,a],[a,c]];
  const simple = patterns[shape];
  const complex = uniqueSequence([a,b,c,d,point(anchorX+1,anchorY+1)],Math.floor(index/10)+seed%13,level+1);
  return { kind: 'trace', prompt: '위의 모양을 보고 아래 점판에 같은 선을 그어보세요.', paths: [level === 1 ? simple : [...complex, ...(level === 3 ? [complex[0]] : [])]] };
}
function clock(index: number): Line {
  const hour = index % 12 + 1;
  const minuteUnit = Math.floor(index / 12);
  const minute = (minuteUnit % 12) * 5;
  const center: Point = [.5,.5];
  const hand = (position: number, length: number): Point =>
    [.5 + Math.sin(position * Math.PI * 2) * length, .5 - Math.cos(position * Math.PI * 2) * length];
  const prompt = `${hour}시 ${clockTimes[minute / 5]}`;
  const lines = [[center, hand((hour + minute / 60) / 12, .24)],[center, hand(minute / 60, .39)]];
  return { kind: 'clock', prompt: `시계에 ${prompt}의 짧은 바늘과 긴 바늘을 그려보세요.`, hour, minute, paths: lines };
}
function turnShape(shape: number[][], times: number) {
  let result=shape;
  for(let i=0;i<times;i++) result=result.map(([x,y])=>[-y,x]);
  const minX=Math.min(...result.map(([x])=>x)), minY=Math.min(...result.map(([,y])=>y));
  return result.map(([x,y])=>[x-minX,y-minY]);
}
function shapeKey(shape: number[][]) { return shape.map(p=>p.join(':')).sort().join('|'); }

function blockRound(source: string, index: number, level: number, seed: number): Pick {
  const pieceId=index%pieces.length;
  const original=pieces[pieceId];
  const angle=Math.floor(index / pieces.length)%4;
  const target=turnShape(original,angle);
  const rotated=source==='98';
  const alternatives=rotated ? [
    ...Array.from({length:3},(_,i)=>turnShape(original,(angle+i+1)%4)),
    ...scramble(pieces.filter((_,i)=>i!==pieceId),seed),
  ] : scramble(pieces.filter((_,i)=>i!==pieceId),seed).map((piece,i)=>turnShape(piece,(angle+i)%4));
  const seen=new Set([shapeKey(target)]);
  const shapes=[target];
  for(const candidate of alternatives) {
    const key=shapeKey(candidate);
    if(!seen.has(key)){seen.add(key);shapes.push(candidate);}
    if(shapes.length===Math.min(5,level+2)) break;
  }
  const color=palette[(Math.floor(index/28)+pieceId)%palette.length];
  const options=shapes.map((shape,i)=>({text:`조각 ${i+1}`,symbol:'piece',shape,color}));
  const cavity: Tile = { text: '블록의 빈자리', symbol: 'cavity', shape: target.map(([x, y]) => [x + index % 2, y + Math.floor(index / 7) % 2]), color };
  const display: Tile[] = rotated
    ? [{ text: '돌리기 전', symbol: 'piece', shape: turnShape(original, 0), color }, cavity]
    : [cavity];
  const turns=['돌리지 않았을 때','오른쪽으로 한 번 돌렸을 때','반 바퀴 돌렸을 때','왼쪽으로 한 번 돌렸을 때'];
  const prompt = rotated ? `조각을 돌려 빈자리에 꼭 맞게 채워보세요. ${turns[angle]}의 모양을 골라주세요.` : '빈자리를 꼭 맞게 채우는 조각은 어느 것일까요?';
  return {kind:'pick',prompt,answer:options[0].text,options:scramble(options,seed+3),display};
}

const pipeKinds=['━','┃','┏','┓','┗','┛'];
const pipeDirections: Record<string,number[]> = { '━':[1,3], '┃':[0,2], '┏':[1,2], '┓':[2,3], '┗':[0,1], '┛':[0,3] };
function pipeRound(index: number, level: number, seed: number): Pick {
  const target=pipeKinds[index%6];
  const cells=[[2,1],[3,2],[2,3],[1,2]];
  const exits=pipeDirections[target];
  const board: number[][] = exits.flatMap(direction=>{
    const [x,y]=cells[direction];
    const [farX,farY]=[2+(x-2)*2,2+(y-2)*2];
    return [[x,y,direction%2+1],[farX,farY,3]];
  });
  const noise=Math.floor(index/6);
  const [x,y]=[[0,0],[0,4],[4,0],[4,4],[0,1]][Math.floor(noise/4)%5];
  if(noise>0) board.push([x,y,noise%2+1]);
  return {kind:'pick',prompt:'두 파이프가 이어지도록 가운데 빈칸에 맞는 조각을 골라보세요.',
    answer:target,display:[{text:'파이프 길',symbol:'pipe-board',shape:board}],
    options:scramble([target,...scramble(pipeKinds.filter(x=>x!==target),seed).slice(0,level+2)],seed+33).map(symbol=>({text:symbol,symbol,color:'#235D72'}))};
}

function sudokuBlanks(result: number[], count: number, seed: number) {
  const cells = [...result];
  const candidates = scramble(result.map((_, index) => index), seed);
  const blanks: number[] = [];
  const house = (index: number) => [Math.floor(index / 4), index % 4, Math.floor(index / 8) * 2 + Math.floor(index % 4 / 2)];
  const peers = cells.map((_, index) => cells.map((_, other) => other).filter(other =>
    other !== index && house(index).some((value, group) => value === house(other)[group])));
  function solutions(board: number[]): number {
    const empty = board.indexOf(-1);
    if (empty === -1) return 1;
    let total = 0;
    for (let value = 0; value < 4; value++) {
      if (peers[empty].some(peer => board[peer] === value)) continue;
      board[empty] = value;
      total += solutions(board);
      board[empty] = -1;
      if (total > 1) return total;
    }
    return total;
  }
  for (const index of candidates) {
    if (blanks.length === count) break;
    cells[index] = -1;
    if (solutions(cells) === 1) blanks.push(index);
    else cells[index] = result[index];
  }
  return blanks.sort((a, b) => a - b);
}

export function practiceParts(source: string, number: number, displayedNumber = number): PracticePart[] {
  if (source === '7') return fruitWordParts(displayedNumber);
  const index = number - 1;
  const level = practiceLevel(displayedNumber);
  const seed = number * 181 + (Number(source) || 113) * 1821;
  if (source === '20') return [kitchenPart(number + 1, seed)];
  if (source === '31') return [proverbRound(number + 1)];
  if (source === '35') return [foodWordRound(number + 1)];
  if (source === '26') {
    const task = literatureQuestion(number + 1);
    return [{ kind: 'literature', prompt: literatureInstruction, task: { ...task, bank: scramble(task.bank, seed) } }];
  }
  if (isNumberWorksheet(source)) return [numberWorksheet(source, index, seed, scramble)];
  const words = vocabularyRounds(source, index, seed, level);
  if (words) return words;
  if (source === 'memory') {
    const deck = scramble([...fruit, ...animals, ...oldThings.filter(([word]) => word === '연' || word === '제기')], seed).map(picture);
    const display = deck.slice(0, level + 4);
    const extra = deck[level + 4];
    const removed = index % display.length;
    const shown = scramble([...display.filter((_, position) => position !== removed), extra], seed + 1);
    return [{ kind: 'memory', prompt: '처음에 없었던 그림을 골라보세요.', answer: extra.text, display, options: shown }];
  }
  if (source === '17') return [{
    kind: 'addition',
    prompt: '그림과 숫자를 보고 보기에서 답을 골라보세요.',
    problems: originalAdditionProblems.map((problem, position) => ({
      ...problem,
      first: index % 10 + 1 + (level - 1) * 4 + position,
      second: Math.floor(index / 10) + 1 + (level - 1) * 3,
    })),
  }];
  if (source === '24' || source === '45' || source === '50') {
    const equations = Array.from({ length: 5 }, (_, row) => {
      if (source === '24') {
        const result = 3 + index % 22 + row * (1 + Math.floor(index / 22) % 3);
        const first = 1 + ((index % 7 + Math.floor(index / 22) + row * 3) % (result - 1));
        return { text: `${first} + ${result - first}`, answer: result };
      }
      if (source === '45') {
        const result = 25 + index % 21 + row;
        const addend = 10 + Math.floor(index / 21);
        return { text: `${result - addend} + ${addend}`, answer: result };
      }
      const result = 15 + index % 21 + row * 2;
      const subtrahend = (Math.floor(index / 21) + row) % 2 === 0 ? 10 : 20;
      return { text: `${result + subtrahend} − ${subtrahend}`, answer: result };
    });
    return [{
      kind: 'fruit-equations', variant: source,
      prompt: `계산한 답과 같은 숫자의 ${source === '24' ? '망고' : '사과'}까지 선을 이으세요.`,
      equations,
      fruitNumbers: scramble(equations.map(item => item.answer), seed),
    }];
  }
  if (source === '39') {
    const answers = Object.fromEntries(countingFruit.map((kind, position) =>
      [kind, 1 + (index + position * 5 + Math.floor(index / 8)) % 7])) as Record<AttentionFruit, number>;
    const fruitBoard = scramble(countingFruit.flatMap(kind => Array.from({ length: answers[kind] }, () => kind)), seed);
    const rows = Array.from({ length: 6 }, (_, row) =>
      fruitBoard.slice(Math.floor(row * fruitBoard.length / 6), Math.floor((row + 1) * fruitBoard.length / 6)));
    return [{ kind: 'fruit-count', prompt: '과일이 각각 몇 개 있는지 세어 보세요.', rows, answers }];
  }
  if (source === '5') return [0,1,2].map(part => {
    const round = rpsColoringRounds[(index + part) % rpsColoringRounds.length];
    const targetColor = colorTile((Math.floor(index / 3) + part * (1+Math.floor(index/24))) % palette.length);
    const options = rpsChoices.map(({ id, label }): Tile => ({
      text: label,
      illustration: { kind: 'hand', hand: id },
      color: targetColor.color,
    }));
    return {
      kind: 'pick',
      prompt: `${round.referenceLabel}에 지는 손은 무엇일까요?`,
      caption: `지는 손을 골라 보기와 같은 ${targetColor.text}으로 칠해 보세요.`,
      display: [{ text: round.referenceLabel, illustration: { kind: 'hand', hand: round.reference }, color: targetColor.color }],
      options: scramble(options, seed + part),
      answer: round.answerLabel,
    };
  });
  if (source === '6') {
    const groups = gostopPracticeGroups(index);
    const display = groups.map((group): Tile => ({
      text: `${group.label} ${group.cards.length}장 · ${group.points}점`,
      illustration: { kind: 'gostop', cards: group.cards },
    }));
    const answer = groups.reduce((total, group) => total + group.points, 0);
    return [numberPick('패의 점수를 모두 더하면 몇 점일까요?', answer, seed, display)];
  }
  if (source === '49') return [{
    kind: 'number-color-grid',
    prompt: '색깔표와 예시를 보고 숫자에 맞는 색으로 여덟 개의 표를 칠해 보세요.',
    grids: numberColorGridRound(number),
  }];
  if (source === '64') {
    return Array.from({ length: 5 }, (_, panel) => ({
      kind: 'color-wheel', prompt: '예시와 같은 위치에 같은 색을 칠해보세요.',
      codes: uniqueSequence([0, 1, 2, 3, 4, 5, 6, 7], index + panel * 389, 8),
      hints: [panel % 3, panel % 3 + 3, panel % 3 + 5],
      palette: palette.map((_, code) => colorTile(code)),
    }));
  }
  if (source === '74') return [{
    kind: 'color-word-grid',
    prompt: '글자의 뜻과 실제 글자색이 다른 칸을 모두 찾아 눌러 보세요.',
    rows: colorWordGridRound(number),
  }];
  if (source === '78') return [{ kind: 'shape-differences', prompt: '두 그림을 비교해 모양, 색, 크기가 다른 칸 아홉 개를 찾아보세요.', puzzles: shapeDifferencePractice(seed, scramble) }];
  if (source === '88' || source === '95' || source === '100') return [{
    kind: 'scene-differences', variant: source, detailIndices: scenePractice(source, number),
    prompt: `두 그림을 비교해 다른 곳 ${source === '100' ? '열' : '다섯'} 개를 찾아보세요.`,
  }];
  if (source === '32') return [{ kind: 'clock-reading', prompt: '시계 바늘을 보고 시와 분을 보기에서 골라보세요.',
    clocks: Array.from({ length: 4 }, (_, panel) => {
      const offset = (index + panel * 37) % 144;
      return { hour: offset % 12 + 1, minute: Math.floor(offset / 12) * 5 };
    }) }];
  if (source === '79') return Array.from({ length: 4 }, (_, panel) => clock((index + panel * 37) % 144));
  if (source === '33' || source === '75' || source === '80') {
    return Array.from({ length: source === '75' ? 2 : 3 }, (_, panel) =>
      trace((index + panel * 17) % 100, level, seed + panel * 71, panel + Number(source)));
  }
  if (source === '18') return [{ kind: 'wall-maze', prompt: '출발에서 도착까지 벽을 피해 길을 그려보세요.', puzzles: mazePractice(seed, scramble) }];
  if (source === '25') return [{ kind: 'numbered-dots', prompt: '1번부터 7번까지 숫자 순서대로 점을 이어 주세요.', puzzles: dotPractice(seed, scramble) }];
  if (source === '3') {
    const base = shapePuzzles[1 + index % (shapePuzzles.length - 1)];
    const rotation = Math.floor(index / 3) % 4;
    const mirror = Math.floor(index / 12) % 2 === 1;
    const shapeOrder: ShapeKind[] = ['circle', 'triangle', 'square', 'diamond'];
    const shift = Math.floor(index / 24) % 4;
    const swap = Math.floor(index / 96) % 2 === 1;
    const transform = ({ row, col }: { row: number; col: number }) => {
      let x = mirror ? 4 - col : col;
      let y = row;
      for (let turn = 0; turn < rotation; turn++) [x, y] = [4 - y, x];
      return { row: y, col: x };
    };
    return [{ kind: 'shape-connect', prompt: '다른 도형을 피해 같은 모양끼리 손가락으로 선을 그어 이어 주세요.',
      puzzle: { number: displayedNumber, pairs: base.pairs.map(pair => ({
        kind: shapeOrder[(shift + (swap ? 4 - shapeOrder.indexOf(pair.kind) : shapeOrder.indexOf(pair.kind))) % 4],
        first: transform(pair.first), second: transform(pair.second),
      })) } }];
  }
  if (source === '15') {
    const kinds = [0, 1, 2, 3] as const;
    const ants = uniqueSequence(kinds, index % 24, 4);
    const orders = Array.from({ length: 24 }, (_, i) => uniqueSequence(kinds, i, 4))
      .filter(order => order.filter((kind, position) => kind === ants[position]).length <= 1);
    return [{ kind: 'ant-shadows', prompt: '같은 악기를 연주하는 개미와 그림자를 직선으로 이어보세요.',
      ants, shadows: orders[(Math.floor(index / 24) + index % 24) % orders.length] }];
  }
  if (source === '4') {
    const kinds = [0, 1, 2, 3, 4, 5];
    return uniqueSequence(kinds, index, 5).map((flowerKind, panel) => {
      const shadowKinds = scramble([flowerKind, ...scramble(kinds.filter(kind => kind !== flowerKind), seed + panel).slice(0, 3)], seed + panel * 13 + 9);
      return { kind: 'flower-shadow', prompt: '꽃의 모양을 살펴보고 같은 그림자를 골라 보세요.',
      flowerKind, shadowKinds, correctIndex: shadowKinds.indexOf(flowerKind),
      choiceColor: ['#D6EBF2', '#E3F2DE', '#F1E3F3', '#F8E0EA', '#F9ECD6'][(flowerKind + index) % 5] };
    });
  }
  if (source === '27') return [{ kind: 'tree-shadows', prompt: '나무의 윤곽을 보고 같은 그림자를 골라보세요.', rows: treePractice(seed, scramble) }];
  if (source === '44') return Array.from({ length: 5 }, (_, row) => {
    const indexOfDifferent = (index + row + Math.floor(index / (row + 2))) % 4;
    const commonDirection = (Math.floor(index / 4) + row) % 2;
    const display = Array.from({ length: 4 }, (_, i) => ({
      text: `${i + 1}번 물고기`,
      symbol: (i === indexOfDifferent ? 1 - commonDirection : commonDirection) === 0 ? 'fish-left' : 'fish-right',
      color: palette[(Math.floor(index / 8) + row) % palette.length],
      shape: [[row % 2]],
    }));
    return pick('다른 방향으로 헤엄치는 물고기는 몇 번째일까요?', String(indexOfDifferent + 1), display.map((_, i) => String(i + 1)), seed + row, display);
  });
  if (source === '51') {
    const set = uniqueSequence(countries, index, 6);
    return [illustratedMatch('좌우에서 같은 국기를 찾아 손가락으로 이어보세요.',
      set.map(([text, symbol]) => [{ text, symbol }, { text, symbol }]), seed)];
  }
  if (source === '76') {
    const drinks = [
      [fruit[2], '보라색', '#84579C'], [fruit[3], '분홍색', '#DA6E8A'], [fruit[5], '노란색', '#E7B845'],
      [fruit[6], '주황색', '#E68739'], [fruit[8], '초록색', '#71A856'], [fruit[0], '붉은색', '#C15445'],
    ] as const;
    const orders = uniqueSequence(drinks, index, 3);
    return [illustratedMatch('주스와 같은 색의 과일을 찾아 선으로 이어보세요.',
      orders.map(([entry, text, color]) => [{ text, color, illustration: { kind: 'juice' } }, picture(entry)]), seed)];
  }
  if (source === '8' || source === '67') {
    const order = scramble([0,1,2,3],seed);
    const result = Array.from({length:16},(_,i)=>order[(i%4 + [0,2,1,3][Math.floor(i/4)])%4]);
    const blanks = sudokuBlanks(result, 6 + level + (source === '8' ? 1 : 0), seed + 17);
    const images = source === '8' ? [['물고기','🐠'], ['꽃게','🦀'], ['해파리','🪼'], ['불가사리','⭐']]
      : [['애벌레','🐛'], ['나비','🦋'], ['벌','🐝'], ['꽃','🌼']];
    const symbols = images.map(([text, symbol]) => ({ text, symbol }));
    return [{kind:'sudoku',prompt:'빈칸을 누르고 가로줄, 세로줄, 작은 네모 안에 같은 그림이 겹치지 않게 채워보세요.',result,blanks,symbols}];
  }
  if (source === '87') return [pipeRound(index, level, seed), pipeRound((index + 31) % 100, level, seed + 7)];
  if (source === '89' || source === '98') return [blockRound(source, index, level, seed), blockRound(source, (index + 31) % 100, level, seed + 7)];
  if (source === '97') {
    return [illustratedMatch('표지판의 그림을 보고 알맞은 뜻까지 선으로 이어보세요.',
      uniqueSequence(signs, index, 5).map(text => [{ text: '제시 표지판', illustration: { kind: 'sign', index: signs.indexOf(text) } }, label(text)]), seed)];
  }
  if (source === '93') {
    return [0, 1].map(panel => {
      const count = (index + panel * 2) % 5;
      return { kind: 'yut-board', prompt: '윷의 이름을 고르고 나온 칸 수만큼 말을 옮겨보세요.',
        sticks: scramble([0, 1, 2, 3].map(value => value < count), seed + panel),
        result: yut[count], spaces: count || 5, start: (Math.floor(index / 5) + panel * 7) % 20, black: panel === 1 };
    });
  }
  if (source === '12') {
    const start = index % 25 + 1;
    const weather = scramble(['partly', 'sunny', 'rainy', 'sunny'] as const, seed);
    const forecast = weather.map((icon, position) => ({
      day: `${start + position}일`, icon,
      label: icon === 'partly' ? '구름 낀 맑음' : icon === 'rainy' ? '비' : '맑음',
    }));
    return [{
      kind: 'weather-table', prompt: '날씨 표를 보고 질문에 알맞은 날짜를 보기에서 골라보세요.', month: 1 + Math.floor(index / 25), forecast,
      questions: [
        { prompt: '구름이 낀 날은 며칠일까요?', answer: forecast.find(item => item.icon === 'partly')!.day },
        { prompt: '비가 예보된 날은 며칠일까요?', answer: forecast.find(item => item.icon === 'rainy')!.day },
        { prompt: '구름이 없는 맑은 날은 며칠, 며칠일까요?', answer: forecast.filter(item => item.icon === 'sunny').map(item => item.day).join(', ') },
      ],
    }];
  }
  if (source === '42') {
    const cooked: { category: string; items: PictureWord[] }[] = [
      { category: '콩', items: [['청국장', '🥣', '콩을 발효해 끓여요'], ['된장찌개', '🍲', '콩으로 만든 된장을 넣어요'], ['두부', '🧊', '콩물을 굳혀 만들어요'], ['두유', '🥛', '콩을 갈아 마시는 음료예요']] },
      { category: '쌀', items: [['쌀밥', '🍚', '쌀을 물에 지어요'], ['김밥', '🍙', '밥과 재료를 김에 말아요'], ['가래떡', '🍡', '멥쌀로 길게 뽑아요'], ['누룽지', '🍘', '밥을 지을 때 솥바닥에 눌어붙어요']] },
      { category: '소고기', items: [['소고기무국', '🥣', '소고기와 무로 끓여요'], ['소불고기', '🥩', '얇게 썬 소고기를 양념해 구워요'], ['육포', '🥓', '소고기를 양념해 말려요'], ['소갈비찜', '🍖', '소갈비를 양념해 푹 익혀요']] },
    ];
    const group = cooked[index % cooked.length];
    const ingredients = uniqueSequence(group.items, Math.floor(index / 3) % 12, 2);
    const other = cooked[(index + 1 + (Math.floor(index / 36) % 2)) % cooked.length];
    const different = other.items[Math.floor(index / 12) % other.items.length];
    const order = scramble([...ingredients, different], seed);
    const all = cooked.flatMap(category => category.items.map(([word]) => word));
    return [
      ...order.map((entry, row) => pick('그림과 설명에 알맞은 음식은 무엇일까요?', entry[0], all, seed + row,
        [{ ...picture(entry), text: '제시 그림' }], entry[2])),
      { ...pick(`세 음식 중 ${group.category}(이)가 주재료가 아닌 음식은 무엇일까요?`, different[0], ingredients.map(([word]) => word), seed),
        options: order.map(picture) },
    ];
  }
  return [numberPick('앞뒤 숫자 사이에 들어갈 수를 골라보세요.', number + 10, seed, [{ text: `${number + 9} · □ · ${number + 11}` }])];
}
