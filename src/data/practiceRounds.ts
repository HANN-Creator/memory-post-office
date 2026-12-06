import { animals, countries, food, fruit, oldThings, type PictureWord } from './practiceVocabulary';
import { recallParts, type RecallChoice, type WeatherRound, type YutRound } from './recallPractice';
import { kitchenRiddle, type KitchenClue } from './kitchenClues';
import { literatureInstruction, literatureQuestion } from './literatureClues';
import { foodWordRound, proverbRound, type WordChoiceRound } from './wordChoiceRounds';
import { syllableWordInstruction, syllableWords } from './syllableWords';
import { countryInstruction, countryRiddle } from './countryRiddles';
import { ingredientMatchInstruction, ingredientPictures, originalIngredientMatch, type IngredientMatch } from './ingredientMatching';
import { actionInstruction, actionSceneGroups } from './actionScenes';
import { initialSoundInstruction, initialSoundOriginals, initialSoundExtras } from './initialSoundWords';
import wordChoiceIconData from './wordChoiceIcons.json';
import countryIconData from './countryHintIcons.json';
import initialSoundIconData from './initialSoundIcons.json';
import { attentionFruitLabels, type AttentionFruit } from './attentionFruit';
import { countKinds, countLabels, withSubject, type CountKind } from './countingIllustrations';
import { originalAdditionProblems, type AdditionProblem } from './addition';
import { gostopPracticeGroups } from './gostopScore';
import { rpsColoringRounds, rpsChoices, type RpsHand } from './rpsColoring';
import { shapePuzzles, type ShapeKind, type ShapePuzzle } from './shapeConnect';
import { numberColorGridRound } from './numberColorGrid';
import { colorWordGridRound, type ColorWordTile } from './colorWordGrid';
import { dotPractice, mazePractice, scenePractice, shapeDifferencePractice, treePractice, wordMazePractice,
  type BoardPoint, type SceneVariant, type ShapePair, type TreeRow, type WallMaze, type WordMaze } from './illustratedPractice';
import { isNumberWorksheet, numberWorksheet, sequenceWordBank, type NumberWorksheet } from './numberPractice';
import { executionWorksheetCounts, isGroupedLanguageWorksheet, practiceCount, practiceLevel, spatialWorksheetCounts, worksheetLevel, type PracticeLevel } from './practiceSequence';
import { executionFoodRound, type ExecutionFood } from './executionFood';
import { flowerShadowQuestions } from './flowerShadow';
import { extraSpatialFlags, generatedShapePuzzle, originalSpatialFlags, originalWheels, orthogonalTraces, spatialSigns, spatialTrace, wheelColors,
  type GridPoint } from './spatialPractice';

export { memoryPracticeId, practiceCount, practiceLevel } from './practiceSequence';
export type Point = readonly [x: number, y: number];
type Illustration =
  | { kind: 'hand'; hand: RpsHand }
  | { kind: 'fruit'; fruit: AttentionFruit }
  | { kind: 'gostop'; cards: readonly number[] }
  | { kind: 'atlas'; source: string; index: number }
  | { kind: 'sign'; index: number }
  | { kind: 'food-plate'; art: ExecutionFood['art'] }
  | { kind: 'garden-picture'; index: number }
  | { kind: 'recall-object'; item: string }
  | { kind: 'custom-glyph'; glyph: string }
  | { kind: 'juice' };
export type Tile = {
  text: string; symbol?: string; color?: string; count?: number; shape?: number[][];
  illustration?: Illustration; pipeGap?: Point; pipeWorksheetPanel?: number;
};
export type Pick = { kind: 'pick' | 'memory' | 'difference' | 'colors'; prompt: string; caption?: string; display?: Tile[]; options: Tile[]; answer: string; alternatives?: readonly string[]; letterBank?: string[]; positions?: number[]; countingFruit?: AttentionFruit; clues?: readonly KitchenClue[]; syllables?: readonly string[]; correctDetail?: string; hwatuHints?: PracticeLevel };
export type Line = {
  kind: 'trace' | 'maze' | 'clock' | 'connect'; prompt: string; paths: Point[][]; targets?: Tile[][];
  hour?: number; minute?: number; dotGrid?: { columns: number; rows: number; showEnds?: boolean };
};
export type Match = { kind: 'match'; prompt: string; pairs: [Tile, Tile][] };
export type Sudoku = { kind: 'sudoku'; prompt: string; symbols: Tile[]; result: number[]; blanks: number[]; boxes?: boolean };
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
  rows: CountKind[][];
  answers: Record<CountKind, number>;
  target: CountKind;
};
export type GostopBreakdown = {
  kind: 'gostop-breakdown'; prompt: string;
  groups: readonly { label: string; cards: readonly number[]; points: number }[];
};
type LiteratureRound = { kind: 'literature'; prompt: string; task: ReturnType<typeof literatureQuestion> };
type CountryRound = { kind: 'country'; prompt: string; country: ReturnType<typeof countryRiddle>; original: boolean };
type IngredientRound = { kind: 'ingredient-match'; prompt: string; round: IngredientMatch };
export type LanguageGroup = { kind: 'language-group'; prompt: string; questions: readonly (Pick | WordChoiceRound)[] };
export type FlowerRound = { kind: 'flower-shadow'; prompt: string; flowerKind: number; shadowKinds: readonly number[]; correctIndex: number; choiceColor: string };
export type ShapeConnectRound = { kind: 'shape-connect'; prompt: string; puzzle: ShapePuzzle };
export type NumberColorGridRound = { kind: 'number-color-grid'; prompt: string; grids: number[][] };
export type ColorWordGridRound = { kind: 'color-word-grid'; prompt: string; rows: ColorWordTile[][]; targets?: readonly ColorWordTile[] };
type IllustratedRound = { prompt: string } & (
  | { kind: 'wall-maze'; puzzles: WallMaze[] }
  | { kind: 'numbered-dots'; puzzles: BoardPoint[][] }
  | { kind: 'ant-shadows'; ants: number[]; shadows: number[] }
  | { kind: 'tree-shadows'; rows: TreeRow[] }
  | { kind: 'dot-tracing'; routes: GridPoint[][] }
  | { kind: 'spatial-original'; source: string }
  | { kind: 'word-maze'; puzzle: WordMaze }
  | { kind: 'shape-differences'; puzzles: ShapePair[] }
  | { kind: 'scene-differences'; variant: SceneVariant; detailIndices: number[] }
  | { kind: 'clock-reading'; clocks: { hour: number; minute: number }[] }
  | { kind: 'color-wheel'; codes: number[]; hints: number[]; palette: Tile[] }
);
export type PracticePart = Pick | Line | Match | Sudoku | Addition | FruitEquationMatch | FruitCountRound | GostopBreakdown | RecallChoice | WeatherRound | YutRound | LiteratureRound | CountryRound | IngredientRound | WordChoiceRound | LanguageGroup | FlowerRound | ShapeConnectRound | NumberColorGridRound | ColorWordGridRound | IllustratedRound | NumberWorksheet;

const blank = '□';
const palette = ['#C4413A','#297C49','#235D9E','#8A44A1','#A56308','#137883','#A33566','#4A544B'];
const colorNames = ['빨강','초록','파랑','보라','주황','청록','분홍','회색'];
const colorTile = (index: number): Tile => ({ text: colorNames[index], color: palette[index], symbol: '●' });
const items = [...fruit, ...food, ...animals, ...oldThings];
const clockTimes = ['정각','5분','10분','15분','20분','25분','30분','35분','40분','45분','50분','55분'];
const countingFruit = Object.keys(attentionFruitLabels) as AttentionFruit[];
const pieces = [
  [[0,0],[1,0],[0,1],[1,1]],
  [[0,0],[1,0],[2,0],[1,1]],
  [[0,0],[0,1],[0,2],[1,2]],
  [[1,0],[1,1],[1,2],[0,2]],
  [[0,0],[1,0],[2,0],[3,0]],
  [[1,0],[2,0],[0,1],[1,1]],
  [[0,0],[1,0],[1,1],[2,1]],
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
function fruitPicture(fruit: AttentionFruit): Tile {
  return { text: attentionFruitLabels[fruit], illustration: { kind: 'fruit', fruit } };
}

function picture([text, symbol]: PictureWord): Tile {
  if (symbol === '🐢' || symbol === '🦜') return { text, illustration: { kind: 'custom-glyph', glyph: symbol } };
  const illustratedFruit = countingFruit.find(kind => attentionFruitLabels[kind] === text);
  if (illustratedFruit) return { ...fruitPicture(illustratedFruit), symbol };
  const atlas: Record<string, readonly string[]> = {
    '92': initialSoundOriginals,
    '7': ['포도', '바나나', '산딸기', '오렌지'],
    '7-extra': extraFruitIllustrations,
    '20': ['주전자'],
    '35': ['꼬치', '쌀밥', '군만두', '만두'],
    '42': ['청국장', '된장찌개', '소고기무국'],
    '57': ['보쌈', '만두', '짜장면'],
    '59': ['연', '제기'],
    '72': ['소주', '김밥', '김치'],
  };
  for (const [source, names] of Object.entries(atlas)) {
    const index = names.indexOf(text);
    if (index >= 0) return { text, symbol, illustration: { kind: 'atlas', source, index } };
  }
  if (['팽이', '부채', '지게', '붕어빵', '비빔밥', '주먹밥'].includes(text)) return { text, illustration: { kind: 'recall-object', item: text } };
  return symbol && (symbol in initialWordIcons || symbol in initialCountryIcons || symbol in initialSoundIcons)
    ? bundledPicture([text, symbol]) : { text, symbol };
}

function matchingOrder(count: number, level: PracticeLevel, seed: number) {
  const order = Array.from({ length: count }, (_, index) => index);
  const slots = scramble(order, seed);
  if (level === 1) {
    const a = slots[0] % (count - 1);
    [order[a], order[a + 1]] = [order[a + 1], order[a]];
    return order;
  }
  if (level === 2) return slots.every((item, i) => i === item) ? [...slots.slice(1), slots[0]] : slots;
  const descending = order.reverse();
  const pair = slots[0] % (count - 1);
  if (seed % 2 === 0) [descending[pair], descending[pair + 1]] = [descending[pair + 1], descending[pair]];
  return descending;
}

function illustratedMatch(prompt: string, pairs: [Tile, Tile][], seed: number, fixedOrder?: readonly number[], inset = .10): Line {
  const order = fixedOrder ?? scramble(pairs.map((_, index) => index), seed);
  const targets = !fixedOrder && order.every((item, index) => item === index) ? [...order.slice(1), order[0]] : order;
  const y = (index: number) => inset + (1 - inset * 2) * index / (pairs.length - 1);
  return { kind: 'connect', prompt,
    targets: [pairs.map(([left]) => left), targets.map(index => pairs[index][1])],
    paths: pairs.map((_, index) => [[.35, y(index)], [.65, y(targets.indexOf(index))]]),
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
    const level = practiceLevel(index + 1);
    const rotatingSlot = (firstBlank + appearances) % name.length;
    const slot = appearances < name.length || level === 2 ? rotatingSlot
      : level === 1 ? name.length - 1
        : name.length <= 2 ? 0 : 1 + rotatingSlot % (name.length - 2);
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

const initials = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
const vowels = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const tails = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];

function hangulParts(letter: string) {
  const code = letter.charCodeAt(0) - 0xac00;
  if (code < 0 || code >= 11172) return [letter];
  return [initials[Math.floor(code / 588)], vowels[Math.floor((code % 588) / 28)], tails[code % 28]].filter(Boolean);
}

function syllableWordPart(number: number, seed: number, level: PracticeLevel): Pick {
  const answer = syllableWords[(number - 1) % syllableWords.length];
  const similar = syllableWords.filter(word => word !== answer && (word[0] === answer[0] || word[1] === answer[1]));
  const other = syllableWords.filter(word => word !== answer && !similar.includes(word));
  if (level === 3) other.sort((a, b) => spellingSimilarity(answer, b) - spellingSimilarity(answer, a));
  const distractors = (level === 1 ? [...scramble(other, seed + 1), ...scramble(similar, seed)]
    : [...scramble(similar, seed), ...(level === 2 ? scramble(other, seed + 1) : other)]).slice(0, 3);
  return {
    ...pick(syllableWordInstruction, answer, distractors, seed),
    syllables: Array.from(answer, letter => hangulParts(letter).join(' + ')),
  };
}

const actionWords = actionSceneGroups.flatMap(group => group.map(([answer]) => ({
  answer, candidates: group.map(([word]) => word),
})));

function actionPart(number: number, seed: number, level: PracticeLevel): Pick {
  const position = (number - 1) % actionWords.length;
  const { answer, candidates } = actionWords[position];
  const original = position < 2;
  const scene: Tile = {
    text: '제시 그림',
    illustration: { kind: 'atlas', source: original ? '90' : '90-scenes', index: original ? position : position - 2 },
  };
  const unrelated = scramble(actionWords.map(entry => entry.answer).filter(word => !candidates.includes(word)), seed + 71);
  const similar = scramble(candidates.filter(word => word !== answer), seed + 89);
  const options = [...similar.slice(0, level - 1), ...unrelated.slice(0, 4 - level)];
  return pick(actionInstruction, answer, options, seed, [scene]);
}

const initialSoundWords = [...initialSoundOriginals, ...initialSoundExtras.map(([word]) => word)];
const initialWordIcons: Record<string, number> = wordChoiceIconData.glyphs;
const initialCountryIcons: Record<string, number> = countryIconData.glyphs;
const initialSoundIcons: Record<string, number> = initialSoundIconData.glyphs;

function initialSoundPart(position: number, level: PracticeLevel): Pick {
  const word = initialSoundWords[position];
  const extra = initialSoundExtras[position - initialSoundOriginals.length];
  const symbol = extra?.[1];
  let picture: Tile = { text: '제시 그림', illustration: { kind: 'atlas', source: '92', index: position } };
  if (symbol) {
    const source = symbol in initialWordIcons ? 'word-icons' : symbol in initialCountryIcons ? 'country-hints' : '92-word-icons';
    const index = initialWordIcons[symbol] ?? initialCountryIcons[symbol] ?? initialSoundIcons[symbol];
    picture = { text: '제시 그림', illustration: { kind: 'atlas', source, index } };
  }
  const hidden = position % word.length;
  const letters = Array.from(word, (letter, index) => level === 3 && index === hidden ? '□' : hangulParts(letter)[0]).join(' ');
  return { kind: 'pick', prompt: initialSoundInstruction, answer: word, options: [], display: [picture], caption: letters };
}

function languageGroup(source: string, number: number): LanguageGroup {
  const level = practiceLevel(number);
  const seed = number * 181 + Number(source) * 1821;
  // Pair different entries from the existing banks. The two passes through the
  // 50 proverbs use different offsets so no pair of sayings is repeated.
  const offset = source === '31' ? (number <= 50 ? 17 : 23) : 37;
  const paired = (number - 1 + offset) % practiceCount + 1;
  let questions: LanguageGroup['questions'];
  switch (source) {
    case '31': questions = [proverbRound(number, level), proverbRound(paired, level)]; break;
    case '35': questions = [foodWordRound(number, level), foodWordRound(paired, level)]; break;
    case '60': questions = [syllableWordPart(number, seed, level), syllableWordPart(paired, seed + 17, level)]; break;
    case '90': questions = [actionPart(number, seed, level), actionPart(paired, seed + 17, level)]; break;
    case '92': questions = [initialSoundPart(number - 1, level), initialSoundPart(practiceCount + ((number - 1) * 37 + 23) % practiceCount, level)]; break;
    default: throw new Error(`Unsupported language group: ${source}`);
  }
  return { kind: 'language-group', prompt: questions[0].prompt, questions };
}

const kimchiChain = ['김치', '치마', '마차', '차표', '표지', '지갑'];
const wordChains = [
  ['책상', '상자', '자전거', '거울', '울타리', '리본'],
  ['우산','산책','책상','상어','어항','항아리'], ['나무','무지개','개구리','리본','본보기','기차'], ['연필','필통','통나무','무지개','개구리','리본'],
  ['기차','차표','표범','범인','인사','사과'], ['바다','다리','리본','본보기','기차','차도'], ['도토리','리본','본전','전구','구두','두부'],
  ['포도','도장','장갑','갑옷','옷걸이','이불'], ['가방','방울','울타리','리어카','카드','드라마'], ['주전자','자전거','거울','울음','음악','악기'],
];
const wordChainChoices = [...new Set([...kimchiChain, ...wordChains.flat(), ...initialSoundOriginals,
  ...initialSoundExtras.map(([word]) => word), ...fruit.map(([word]) => word), ...food.map(([word]) => word),
  ...animals.map(([word]) => word), ...oldThings.map(([word]) => word), ...sequenceWordBank])];

function spellingSimilarity(left: string, right: string) {
  return Array.from(left).reduce((score, letter, i) => {
    const other = right[i];
    if (other === undefined) return score;
    return score + (letter === other ? 3 : hangulParts(letter)[0] === hangulParts(other)[0] ? 1 : 0);
  }, 0);
}

function wordChainParts(chain: readonly string[], seed: number, level: PracticeLevel = 1): Pick[] {
  return chain.slice(1).map((answer, position) => {
    const word = chain[position];
    const initial = word.at(-1);
    let alternatives = wordChainChoices.filter(option => option[0] !== initial);
    if (level > 1) {
      alternatives = [...new Set(alternatives)].sort((a, b) => spellingSimilarity(answer, b) - spellingSimilarity(answer, a))
        .slice(0, level === 3 ? 4 : 10);
    }
    const sequence = chain.slice(0, position + 1).join(' → ');
    return pick(`‘${word}’의 마지막 글자로 시작하는 낱말을 골라보세요.`, answer, alternatives, seed + position, undefined, `${sequence} → □`);
  });
}

function pictureLetterPart(entry: PictureWord, bank: readonly PictureWord[], seed: number, level: PracticeLevel = 1): Pick {
  const [word] = entry;
  const drawing = { ...picture(entry), text: '제시 그림' };
  const letters = [...new Set(bank.flatMap(([name]) => [...name]))].filter(letter => !word.includes(letter));
  const other = scramble(letters, seed);
  if (level > 1) other.sort((a, b) => Math.max(...Array.from(word, letter => spellingSimilarity(letter, b))) -
    Math.max(...Array.from(word, letter => spellingSimilarity(letter, a))));
  const distractors = other.slice(0, 4 + level);
  return {
    ...pick('글자판에서 두 글자를 골라 그림의 이름을 만들어 보세요.', word, bank.map(([name]) => name), seed, [drawing]),
    letterBank: scramble([...word, ...distractors], seed + 89),
  };
}

const openingWordPictures: readonly PictureWord[] = [
  ['사과', '🍎', '아삭한 과일'], ['만두', '🥟', '피에 속을 넣은 음식'],
  ['토끼', '🐇', '귀가 긴 동물'], ['버섯', '🍄', '갓과 자루가 있는 그림'], ['제기', '🪶', '발로 차는 전래 놀잇감'],
];
const openingKimchiChain = wordChainParts(kimchiChain, 130);
const wordChainAnswers = scramble(wordChainChoices.filter(word =>
  !kimchiChain.slice(1).includes(word) && wordChainChoices.some(start => start !== word && start.at(-1) === word[0])), 13013);
export function wordChainQuestion(displayedNumber: number): Pick {
  if (displayedNumber <= openingKimchiChain.length) return openingKimchiChain[displayedNumber - 1];
  const answer = wordChainAnswers[displayedNumber - openingKimchiChain.length - 1];
  const predecessors = wordChainChoices.filter(word => word !== answer && word.at(-1) === answer[0]);
  const start = predecessors[(displayedNumber * 17) % predecessors.length];
  return wordChainParts([start, answer], displayedNumber * 137, worksheetLevel('13', displayedNumber))[0];
}
const openingPictureWords = openingWordPictures.map((entry, index) => pictureLetterPart(entry, openingWordPictures, 140 + index));

function kitchenPart(displayedNumber: number, seed: number): Pick {
  const { name, clues, candidates } = kitchenRiddle(displayedNumber);
  const level = practiceLevel(displayedNumber);
  return { ...pick('질문과 답을 읽고 알맞은 주방 도구를 보기에서 골라보세요.', name, candidates, seed),
    clues: level === 3 ? [clues[0], clues[2]] : clues };
}

export function worksheetStarterParts(source: string): PracticePart[] | undefined {
  const recall = recallParts(source, -1, Number(source) * 1821, scramble);
  if (recall) return recall;
  if (isNumberWorksheet(source)) return [numberWorksheet(source, -1, Number(source) * 1821, scramble)];
  if (source === '42') return foodParts(-1, 42);
  if (source === '67') return [gardenSudoku(-1, 67)];
  if (source === '7') return fruitWordParts(1);
  if (source === '13') return openingKimchiChain;
  if (source === '14') return openingPictureWords;
  if (source === '20') return [kitchenPart(1, 200)];
  if (source === '57') return vocabularyRounds(source, -1, 570, 1);
  if (isGroupedLanguageWorksheet(source)) return [languageGroup(source, 1)];
  return spatialStarterParts(source);
}

function foodParts(index: number, seed: number, level: PracticeLevel = 1): [Line, Pick] {
  const { foods, answer, rightOrder } = executionFoodRound(index, seed, scramble);
  const artwork = (food: ExecutionFood, showName: boolean): Tile => ({
    text: showName ? food.name : '제시 음식',
    illustration: food.originalIndex === undefined
      ? { kind: 'food-plate', art: food.art } : { kind: 'atlas', source: '42', index: food.originalIndex },
  });
  const other = foods.find(food => food !== answer)!;
  return [
    illustratedMatch('왼쪽 음식 그림을 보고 오른쪽 이름까지 선을 그어 이어보세요.',
      foods.map(food => [artwork(food, false), label(food.name)]), seed + 53, index < 0 ? rightOrder : matchingOrder(foods.length, level, seed), .15),
    { kind: 'pick', prompt: '세 음식 중 나머지 두 음식과 주재료가 다른 것을 골라보세요.', answer: answer.name,
      options: foods.map(food => artwork(food, true)),
      correctDetail: `정답이에요! ${answer.name}의 주재료는 ${answer.main}, 나머지 두 음식의 주재료는 ${other.main}이에요.` },
  ];
}

function vocabularyRounds(source: string, index: number, seed: number, level: PracticeLevel): PracticePart[] | undefined {
  if (source === '14') {
    const bank = items.filter(([word]) => word.length === 2);
    return uniqueSequence(bank, index, 5).map((entry, part) => pictureLetterPart(entry, bank, seed + part, level));
  }
  if (source === '57') {
    const originals: PictureWord[] = [
      ['보쌈', '🥬', '돼지고기를 채소와 싸 먹어요'], ['만두', '🥟', '피에 속을 넣어요'],
      ['짜장면', '🍜', '춘장으로 만든 소스를 면에 비벼요'],
    ];
    const bank: PictureWord[] = [
      ['꼬치', '🍢', '꼬챙이에 재료를 끼웠어요'], ['쌀밥', '🍚', '쌀로 지었어요'],
      originals[1], originals[0], originals[2],
      ['김치', '🥬', '배추를 양념해 익혀요'], ...food,
    ];
    const entries = index === -1 ? originals : uniqueSequence(bank, index, 3);
    const letters = [...new Set(bank.flatMap(([name]) => [...name]))];
    return entries.map((entry, part) => {
      const [word] = entry;
      const drawing = { ...picture(entry), text: '제시 그림' };
      const slot = index === -1 ? [1, 0, 2][part] : level === 1 ? word.length - 1 : (index + part) % word.length;
      const answer = word[slot];
      const candidates = level === 1 ? letters : letters
        .filter(letter => letter !== answer)
        .sort((a, b) => spellingSimilarity(answer, b) - spellingSimilarity(answer, a))
        .slice(0, level === 2 ? 12 : 5);
      return pick('음식 그림을 보고 빠진 글자를 보기에서 골라보세요.', answer, candidates, seed + part, [drawing], word.slice(0, slot) + blank + word.slice(slot + 1));
    });
  }
  if (source === '13') return wordChainParts(wordChains[index % wordChains.length], seed, level);
  if (source === '46') {
    return [{ kind: 'word-maze', prompt: '이어진 딸기를 차례로 눌러 속담을 만들어 보세요.', puzzle: wordMazePractice(index + 1, seed, scramble, level) }];
  }
  return undefined;
}

function clock(hour: number, minute: number): Line {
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

const polyominoCache = new Map<number, number[][][]>();
function polyominoes(size: number): number[][][] {
  const cached = polyominoCache.get(size);
  if (cached) return cached;
  let shapes: number[][][] = [[[0, 0]]];
  for (let count = 2; count <= size; count++) {
    const next = new Map<string, number[][]>();
    for (const shape of shapes) for (const [x, y] of shape) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (shape.some(([otherX, otherY]) => otherX === x + dx && otherY === y + dy)) continue;
      const grown = [...shape, [x + dx, y + dy]];
      const minX = Math.min(...grown.map(([pointX]) => pointX));
      const minY = Math.min(...grown.map(([, pointY]) => pointY));
      const normalized = grown.map(([pointX, pointY]) => [pointX - minX, pointY - minY]);
      next.set(shapeKey(normalized), normalized);
    }
    shapes = [...next.values()];
  }
  const bounded = shapes.filter(shape => Math.max(...shape.map(([x]) => x)) < 4 && Math.max(...shape.map(([, y]) => y)) < 4);
  polyominoCache.set(size, bounded);
  return bounded;
}

function blockRound(source: string, index: number, panel: number, seed: number, level: PracticeLevel = 1): Pick {
  const originalWorksheet = index < 0;
  const variant = originalWorksheet ? panel : index + panel * 53;
  const bank = originalWorksheet ? pieces : polyominoes(level + 4);
  const pieceId = originalWorksheet ? [1, 5][panel] : variant * 37 % bank.length;
  const original = bank[pieceId];
  const angle = originalWorksheet ? [0, 1][panel] : 0;
  const target=turnShape(original,angle);
  const rotated=source==='98';
  const alternatives=rotated ? [
    ...Array.from({length:3},(_,i)=>turnShape(original,(angle+i+1)%4)),
    ...scramble(pieces.filter((_,i)=>i!==pieceId),seed),
  ] : scramble(bank.filter((_,i)=>i!==pieceId),seed).slice(0, 12);
  if (index >= 0 && level > 1) {
    const distanceToTarget = (shape: number[][]) => shape.filter(point => !target.some(candidate => candidate[0] === point[0] && candidate[1] === point[1])).length;
    alternatives.sort((a, b) => distanceToTarget(a) - distanceToTarget(b));
    if (level === 2 && alternatives.length > 2) alternatives.push(alternatives.shift()!);
  }
  const seen=new Set([shapeKey(target)]);
  const shapes=[target];
  for(const candidate of alternatives) {
    const key=shapeKey(candidate);
    if(!seen.has(key)){seen.add(key);shapes.push(candidate);}
    if(shapes.length===5) break;
  }
  const color = palette[(Math.floor(variant / 7) + pieceId) % palette.length];
  const colors = scramble(['#4185C5', '#E46157', '#F4A64F', '#75B767', '#EAB448'], seed + 51);
  const options = scramble(shapes, seed + 3).map((shape, i) => ({
    text: `조각 ${i + 1}`, symbol: 'piece', shape, color: colors[i],
  }));
  const cavity: Tile = { text: '블록의 빈자리', symbol: 'cavity',
    shape: target.map(([x, y]) => [x + variant % 2, y + Math.floor(variant / 7) % 2]), color };
  const display: Tile[] = rotated
    ? [{ text: '돌리기 전', symbol: 'piece', shape: turnShape(original, 0), color }, cavity]
    : [cavity];
  const turns=['돌리지 않았을 때','오른쪽으로 한 번 돌렸을 때','반 바퀴 돌렸을 때','왼쪽으로 한 번 돌렸을 때'];
  const prompt = rotated ? `조각을 돌려 빈자리에 꼭 맞게 채워보세요. ${turns[angle]}의 모양을 골라주세요.` : '빈자리를 꼭 맞게 채우는 조각은 어느 것일까요?';
  return { kind: 'pick', prompt, answer: options.find(option => shapeKey(option.shape) === shapeKey(target))!.text, options, display };
}

const pipeKinds = ['━', '┃', '┏', '┓', '┗', '┛', '╋', '┳', '┻', '┣', '┫'];
const pipeDirections: Record<string, number[]> = {
  '━': [1, 3], '┃': [0, 2], '┏': [1, 2], '┓': [2, 3], '┗': [0, 1], '┛': [0, 3],
  '╋': [0, 1, 2, 3], '┳': [1, 2, 3], '┻': [0, 1, 3], '┣': [0, 1, 2], '┫': [0, 2, 3],
};
const pipeNames: Record<string, string> = {
  '━': '가로 직선', '┃': '세로 직선', '┏': '오른쪽과 아래', '┓': '왼쪽과 아래', '┗': '위와 오른쪽',
  '┛': '위와 왼쪽', '╋': '네 방향 십자', '┳': '왼쪽과 오른쪽과 아래', '┻': '왼쪽과 오른쪽과 위',
  '┣': '위와 아래와 오른쪽', '┫': '위와 아래와 왼쪽',
};
function pipeRound(index: number, panel: number, seed: number, level: PracticeLevel = 1): Pick {
  const variant = Math.max(0, index) + panel * 41;
  const target = index < 0 ? ['┓', '╋'][panel] : pipeKinds[variant % pipeKinds.length];
  const centers: Point[] = [[2, 2], [1, 2], [3, 2], [2, 1], [2, 3], [1, 1], [3, 3], [1, 3], [3, 1]];
  const [cx, cy] = index < 0 ? centers[0] : centers[Math.floor(variant / pipeKinds.length) % centers.length];
  const offsets = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const exits=pipeDirections[target];
  const board = exits.flatMap(direction => {
    const [dx, dy] = offsets[direction];
    const capX = cx + dx * 2, capY = cy + dy * 2;
    return [[cx + dx, cy + dy, direction % 2 + 1],
      ...(capX >= 0 && capX < 5 && capY >= 0 && capY < 5 ? [[capX, capY, 3]] : [])];
  });
  if (index >= 0 && variant >= 99 && (cx !== 2 || cy !== 2)) {
    const opposite = [4 - cx, 4 - cy];
    if (!board.some(([x, y]) => x === opposite[0] && y === opposite[1])) board.push([...opposite, 3]);
  }
  const options = index < 0 ? ['╋', '┃', '┓']
    : scramble([target, ...scramble(pipeKinds.filter(kind => kind !== target), seed).slice(0, level + 1)], seed + 33);
  return { kind: 'pick', prompt: '비어 있는 칸에 들어갈 파이프 조각을 골라보세요.',
    answer: pipeNames[target], display: [{ text: '파이프 길', symbol: 'pipe-board', shape: board, pipeGap: [cx, cy],
      pipeWorksheetPanel: index < 0 ? panel : undefined }],
    options: options.map(symbol => ({ text: pipeNames[symbol], symbol })) };
}

function spatialFlag([text, symbol]: readonly [string, string, ...string[]]): Tile {
  const code = Array.from(symbol, letter => String.fromCharCode(letter.codePointAt(0)! - 127397)).join('');
  const index = initialCountryIcons[code];
  return index === undefined ? { text, symbol } : { text, symbol, illustration: { kind: 'atlas', source: 'country-hints', index } };
}

function flagPractice(index: number, seed: number, level: PracticeLevel = 1) {
  const flags = index < 0 ? originalSpatialFlags : uniqueSequence([...countries, ...extraSpatialFlags], index, 6);
  return illustratedMatch('같은 국기를 찾아 손가락으로 선을 그어 이어보세요.',
    flags.map(flag => [spatialFlag(flag), spatialFlag(flag)]), seed, index < 0 ? [2, 5, 0, 3, 1, 4] : matchingOrder(flags.length, level, seed));
}

function juicePractice(index: number, seed: number, level: PracticeLevel = 1) {
  const groups = [
    ['보라색', '#84579C', [2]], ['분홍색', '#D65975', [3, 7]], ['노란색', '#F1C527', [5, 9, 10]],
    ['주황색', '#EF912E', [6]], ['초록색', '#73A943', [8, 1]], ['빨간색', '#C83E58', [11, 0, 4]],
  ] as const;
  const entries = index < 0 ? [groups[3], groups[5], groups[4]] : uniqueSequence(groups, index, 3);
  return illustratedMatch('주스와 같은 색의 과일을 찾아 손가락으로 선을 그어 이어보세요.',
    entries.map(([text, color, choices], position) => {
      const item = index < 0 ? choices[0] : choices[(Math.floor(index / 6) + position) % choices.length];
      return [{ text, color, illustration: { kind: 'juice' } }, picture(fruit[item])];
    }), seed, index < 0 ? [2, 0, 1] : matchingOrder(entries.length, level, seed));
}

function signPractice(index: number, seed: number, level: PracticeLevel = 1) {
  const entries = index < 0 ? spatialSigns.slice(0, 5) : uniqueSequence(spatialSigns, index, 5);
  return illustratedMatch('표지판과 알맞은 뜻 사이에 손가락으로 선을 그어보세요.',
    entries.map(text => [{ text: '제시 표지판', illustration: { kind: 'sign', index: spatialSigns.indexOf(text) } }, label(text)]),
    seed, index < 0 ? [1, 2, 4, 0, 3] : matchingOrder(entries.length, level, seed));
}

const colorWheelPalette = wheelColors.map(([text, color]): Tile => ({ text, color }));
const wheelPrompt = '예시를 보고 동그라미를 같은 위치에 같은 색으로 칠해보세요.';
function wheelPractice(index: number, seed: number, level: PracticeLevel = 1): PracticePart[] {
  const wheels = index < 0 ? originalWheels : Array.from({ length: spatialWorksheetCounts['64'] }, (_, panel) => ({
    codes: scramble(colorWheelPalette.map((_, code) => code), seed + panel * 419),
    hints: scramble([0, 1, 2, 3, 4, 5, 6, 7], seed + panel * 419 + 371).slice(0, 5 - level),
  }));
  return wheels.map(wheel => ({ kind: 'color-wheel', prompt: wheelPrompt, ...wheel, palette: colorWheelPalette }));
}

function spatialStarterParts(source: string): PracticePart[] | undefined {
  const outlinePrompt = '꽃의 모양을 살펴보고 같은 그림자를 골라보세요.';
  const shapesPrompt = '다른 도형을 피해 같은 모양끼리 손가락으로 선을 그어 이어보세요.';
  switch (source) {
    case '3': return shapePuzzles.slice(1).map(puzzle => ({ kind: 'shape-connect', prompt: shapesPrompt, puzzle }));
    case '4': return flowerShadowQuestions.slice(1).map(question => ({ ...question, kind: 'flower-shadow', prompt: outlinePrompt }));
    case '51': return [flagPractice(-1, 0)];
    case '64': return wheelPractice(-1, 0);
    case '75':
    case '80': return Array.from({ length: spatialWorksheetCounts[source] }, (_, panel) => spatialTrace(source, -1, panel, scramble));
    case '76': return [juicePractice(-1, 0)];
    case '79': return [[1, 35], [12, 15], [7, 55], [10, 0]].map(([hour, minute]) => clock(hour, minute));
    case '87': return [pipeRound(-1, 0, 0), pipeRound(-1, 1, 0)];
    case '89':
    case '98': return [blockRound(source, -1, 0, 237), blockRound(source, -1, 1, 401)];
    case '97': return [signPractice(-1, 0)];
    default:
      if (Object.hasOwn(spatialWorksheetCounts, source)) return [{ kind: 'spatial-original', prompt: '', source }];
  }
}

function sudokuBlanks(result: number[], count: number, seed: number, boxes = true) {
  const cells = [...result];
  const candidates = scramble(result.map((_, index) => index), seed);
  const blanks: number[] = [];
  const house = (index: number) => [Math.floor(index / 4), index % 4,
    ...(boxes ? [Math.floor(index / 8) * 2 + Math.floor(index % 4 / 2)] : [])];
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

const gardenPictures: Tile[] = ['꽃', '꿀벌', '애벌레', '나비'].map((text, index) =>
  ({ text, illustration: { kind: 'garden-picture', index } }));
const gardenSolution = [0, 1, 2, 3, 1, 3, 0, 2, 3, 2, 1, 0, 2, 0, 3, 1];

const gardenThemes = [
  [['사과', '🍎'], ['배', '🍐'], ['포도', '🍇'], ['바나나', '🍌']],
  [['다람쥐', '🐿️'], ['토끼', '🐇'], ['개구리', '🐸'], ['오리', '🦆']],
  [['소나무', '🌲'], ['선인장', '🌵'], ['튤립', '🌷'], ['단풍잎', '🍁']],
  [['당근', '🥕'], ['옥수수', '🌽'], ['가지', '🍆'], ['피망', '🫑']],
  [['달팽이', '🐌'], ['무당벌레', '🐞'], ['개미', '🐜'], ['메뚜기', '🦗']],
  [['양동이', '🪣'], ['우산', '☂️'], ['장갑', '🧤'], ['모자', '🧢']],
  [['공작', '🦚'], ['까마귀', '🐦‍⬛'], ['백조', '🦢'], ['부엉이', '🦉']],
];

function bundledPicture([text, symbol]: string[]): Tile {
  const source = symbol in initialWordIcons ? 'word-icons' : symbol in initialCountryIcons ? 'country-hints' : '92-word-icons';
  const index = initialWordIcons[symbol] ?? initialCountryIcons[symbol] ?? initialSoundIcons[symbol];
  return { text, illustration: { kind: 'atlas', source, index } };
}

function orderedSudoku(seed: number): number[] {
  const order = scramble([0, 1, 2, 3], seed);
  const groups = (variation: number) => scramble([[0, 1], [2, 3]], variation)
    .flatMap((group, i) => scramble(group, variation + (i + 1) * 29));
  const columns = groups(seed + 11);
  return groups(seed + 7).flatMap(row => columns.map(column => order[(column + [0, 2, 1, 3][row]) % 4]));
}

function gardenSudoku(index: number, seed: number): Sudoku {
  // The source answer sheet is a Latin square: only rows and columns are constrained.
  const prompt = '빈칸에 들어갈 그림을 골라보세요. 가로줄과 세로줄에 같은 그림이 겹치면 안 돼요.';
  if (index < 0) return { kind: 'sudoku', prompt, symbols: gardenPictures, boxes: false,
    result: gardenSolution, blanks: [0, 1, 5, 7, 10, 11, 12, 14] };
  const values = [0, 1, 2, 3];
  const rows = scramble(values, seed + 29);
  const columns = scramble(values, seed + 53);
  const order = scramble(values, seed + 97);
  const result = rows.flatMap(row => columns.map(column => order[gardenSolution[row * 4 + column]]));
  const theme = index % (gardenThemes.length + 1);
  const symbols = theme === 0 ? gardenPictures : gardenThemes[theme - 1].map(bundledPicture);
  return { kind: 'sudoku', prompt, symbols, result, boxes: false, blanks: sudokuBlanks(result, 8, seed + 17, false) };
}

function practiceClockTime(index: number, panel: number, level: PracticeLevel) {
  const minutes = [
    [0, 15, 30, 45],
    [10, 20, 40, 50],
    [5, 25, 35, 55],
  ][level - 1];
  return { hour: (index + panel * (3 + Math.floor(index / 48))) % 12 + 1,
    minute: minutes[(Math.floor(index / 12) + panel) % minutes.length] };
}

export function practiceParts(source: string, number: number, displayedNumber = number): PracticePart[] {
  if (number === 0 && Object.hasOwn(spatialWorksheetCounts, source)) return spatialStarterParts(source)!;
  if (number === 0 && Object.hasOwn(executionWorksheetCounts, source)) return worksheetStarterParts(source)!;
  if (source === '7') return fruitWordParts(displayedNumber);
  const index = number - 1;
  const level = worksheetLevel(source, displayedNumber);
  const seed = number * 181 + (Number(source) || 113) * 1821;
  const recall = recallParts(source, index, seed, scramble, level);
  if (recall) return recall;
  if (source === '20') return [kitchenPart(number + 1, seed)];
  if (isGroupedLanguageWorksheet(source)) return [languageGroup(source, number + 1)];
  if (source === '68') return [{ kind: 'country', prompt: countryInstruction, country: countryRiddle(number + 1), original: number === 0 }];
  if (source === '82') {
    if (number === 0) return [{ kind: 'ingredient-match', prompt: ingredientMatchInstruction, round: originalIngredientMatch }];
    const pictures = scramble(ingredientPictures, seed).slice(0, 4);
    const names = matchingOrder(pictures.length, level, seed + 311).map(i => pictures[i].name);
    return [{ kind: 'ingredient-match', prompt: ingredientMatchInstruction, round: { pictures, names } }];
  }
  if (source === '26') {
    const task = literatureQuestion(number + 1);
    return [{ kind: 'literature', prompt: literatureInstruction, task: { ...task, bank: scramble(task.bank, seed) } }];
  }
  if (isNumberWorksheet(source)) return [numberWorksheet(source, index, seed, scramble, level)];
  if (source === '42') return foodParts(index, seed, level);
  if (source === '67') return [gardenSudoku(index, seed)];
  const words = vocabularyRounds(source, index, seed, level);
  if (words) return words;
  if (source === 'memory') {
    const deck = scramble([...fruit, ...animals, ...oldThings.filter(([word]) => word === '연' || word === '제기')], seed).map(picture);
    const display = deck.slice(0, level + 2);
    const extra = deck[level + 2];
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
        const result = 3 + index % 22 + row * (1 + Math.floor(index / 22) % 3) + (level - 1) * 13;
        const first = 1 + ((index % 7 + Math.floor(index / 22) + row * 3) % (result - 1));
        return { text: `${first} + ${result - first}`, answer: result };
      }
      if (source === '45') {
        const result = 25 + index % 21 + row + (level - 1) * 18;
        const addend = 10 + Math.floor(index / 21) + (level - 1) * (3 + row);
        return { text: `${result - addend} + ${addend}`, answer: result };
      }
      const result = 15 + index % 21 + row * 2 + (level - 1) * 16;
      const subtrahend = (Math.floor(index / 21) + row) % 2 === 0 ? 10 + (level - 1) * 7 : 20 + (level - 1) * 8;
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
    const target = countKinds[(displayedNumber - 1) % countKinds.length];
    const answer = level === 1 ? 4 : level === 2 ? 6 : 8;
    const distractors = scramble(countKinds.filter(kind => kind !== target), seed).slice(0, 3);
    const answers = Object.fromEntries(countKinds.map(kind => [kind, kind === target ? answer : 0])) as Record<CountKind, number>;
    const fruitBoard = scramble([...Array<CountKind>(answer).fill(target), ...distractors.flatMap((kind, position) =>
      Array<CountKind>(1 + (index + position) % 3).fill(kind))], seed);
    const rowCount = Math.ceil(fruitBoard.length / 5);
    const rows = Array.from({ length: rowCount }, (_, row) =>
      fruitBoard.slice(row * 5, row * 5 + 5));
    return [{ kind: 'fruit-count', prompt: `${withSubject(countLabels[target])} 몇 개인지 세어 보세요.`, rows, answers, target }];
  }
  if (source === '5') return [0,1,2].map(part => {
    const round = rpsColoringRounds[(index + part) % rpsColoringRounds.length];
    const rule = level === 1 ? '지는' : level === 2 ? '이기는' : (['지는', '이기는', '비기는'] as const)[(index + part * 2) % 3];
    const answer = rule === '지는' ? round.answerLabel : rule === '비기는' ? round.referenceLabel
      : rpsChoices.find(choice => choice.id !== round.reference && choice.id !== round.answer)!.label;
    const targetColor = colorTile((Math.floor(index / 3) + part * (1+Math.floor(index/24))) % palette.length);
    const options = rpsChoices.map(({ id, label }): Tile => ({
      text: label,
      illustration: { kind: 'hand', hand: id },
      color: targetColor.color,
    }));
    return {
      kind: 'pick',
      prompt: `${round.referenceLabel}${rule === '비기는' ? '와' : '에'} ${rule} 손은 무엇일까요?`,
      caption: `${rule} 손을 골라 보기와 같은 ${targetColor.text}으로 칠해 보세요.`,
      display: [{ text: round.referenceLabel, illustration: { kind: 'hand', hand: round.reference }, color: targetColor.color }],
      options: scramble(options, seed + part),
      answer,
    };
  });
  if (source === '6') {
    const groups = gostopPracticeGroups(index);
    if (level === 3) return [{ kind: 'gostop-breakdown', prompt: '광 패, 고도리, 피 패의 점수를 각각 골라보세요.', groups }];
    const display = groups.map((group): Tile => ({
      text: `${group.label} ${group.cards.length}장 · ${group.points}점`,
      illustration: { kind: 'gostop', cards: group.cards },
    }));
    const answer = groups.reduce((total, group) => total + group.points, 0);
    return [{ ...numberPick('패의 점수를 모두 더하면 몇 점일까요?', answer, seed, display), hwatuHints: level,
      caption: level > 1 ? '광 5장 15점, 광 4장 4점, 광 3장 3점(비광 포함 2점) · 고도리 5점 · 피 10장부터 1점씩' : undefined }];
  }
  if (source === '49') return [{
    kind: 'number-color-grid',
    prompt: '색깔표와 예시를 보고 숫자에 맞는 색으로 여덟 개의 표를 칠해 보세요.',
    grids: numberColorGridRound(number, level),
  }];
  if (source === '64') return wheelPractice(index, seed, level);
  if (source === '74') {
    const rows = colorWordGridRound(number, level);
    const targets: ColorWordTile[] = level === 2 ? [{ word: '분홍', ink: '검정' }]
      : level === 3 ? [{ word: '빨강', ink: '노랑' }, { word: '파랑', ink: '분홍' }] : [];
    if (targets.length) targets.forEach((target, index) => { rows[index][index + 1] = target; });
    return [{ kind: 'color-word-grid', prompt: level === 1 ? '말과 글자색이 다른 칸을 모두 찾아 눌러보세요.'
      : targets.map(target => `‘${target.word}’이 ${target.ink}색인 칸`).join('과 ') + '을 찾아 눌러보세요.',
      rows, targets: targets.length ? targets : undefined }];
  }
  if (source === '78') return [{ kind: 'shape-differences', prompt: '두 그림을 비교해 모양, 색, 크기가 다른 칸 아홉 개를 찾아보세요.', puzzles: shapeDifferencePractice(seed, scramble, level) }];
  if (source === '88' || source === '95' || source === '100') return [{
    kind: 'scene-differences', variant: source, detailIndices: scenePractice(source, number, level),
    prompt: `두 그림을 비교해 다른 곳 ${source === '100' ? '열' : '다섯'} 개를 찾아보세요.`,
  }];
  if (source === '32') return [{ kind: 'clock-reading', prompt: '시계 바늘을 보고 시와 분을 보기에서 골라보세요.',
    clocks: Array.from({ length: 4 }, (_, panel) => practiceClockTime(index, panel, level)) }];
  if (source === '79') return Array.from({ length: 4 }, (_, panel) => {
    const { hour, minute } = practiceClockTime(index * 7, panel, level);
    return clock(hour, minute);
  });
  if (source === '33') return [{ kind: 'dot-tracing', prompt: '위 그림을 보고 아래 점판에 같은 선을 직접 그려보세요.', routes: orthogonalTraces(index, scramble, level) }];
  if (source === '75' || source === '80') {
    return Array.from({ length: spatialWorksheetCounts[source] }, (_, panel) => spatialTrace(source, index, panel, scramble, level));
  }
  if (source === '18') return [{ kind: 'wall-maze', prompt: '출발에서 도착까지 벽을 피해 길을 그려보세요.', puzzles: mazePractice(seed, scramble, level) }];
  if (source === '25') return [{ kind: 'numbered-dots', prompt: `1번부터 ${level === 1 ? 7 : level === 2 ? 8 : 10}번까지 숫자 순서대로 점을 이어 주세요.`, puzzles: dotPractice(seed, scramble, level) }];
  if (source === '3') {
    return Array.from({ length: spatialWorksheetCounts['3'] }, (_, panel) => ({
      kind: 'shape-connect', prompt: '다른 도형을 피해 같은 모양끼리 손가락으로 선을 그어 이어보세요.',
      puzzle: generatedShapePuzzle(number, panel, scramble, level),
    }));
  }
  if (source === '15') {
    const kinds = [0, 1, 2, 3, 4, 5, 6, 7];
    const ants = uniqueSequence(kinds, (index * 17 + 253) % 1680, 4);
    const orders = Array.from({ length: 24 }, (_, i) => uniqueSequence(ants, i, 4))
      .filter(order => order.filter((kind, position) => kind === ants[position]).length <= 1);
    return [{ kind: 'ant-shadows', prompt: '같은 악기를 연주하는 개미와 그림자를 직선으로 이어보세요.',
      ants, shadows: level === 2 ? orders[index % orders.length] : matchingOrder(ants.length, level, seed).map(position => ants[position]) }];
  }
  if (source === '4') {
    const kinds = Array.from({ length: 12 }, (_, kind) => kind);
    return uniqueSequence(kinds, (index * 311 + 731) % 95040, 5).map((flowerKind, panel) => {
      const other = scramble(kinds.filter(kind => kind !== flowerKind), seed + panel);
      if (level === 3) other.sort((a, b) => Math.abs(a - flowerKind) - Math.abs(b - flowerKind));
      const shadowKinds = scramble([flowerKind, ...other.slice(0, 3)], seed + panel * 13 + 9);
      return { kind: 'flower-shadow', prompt: '꽃의 모양을 살펴보고 같은 그림자를 골라 보세요.',
      flowerKind, shadowKinds, correctIndex: shadowKinds.indexOf(flowerKind),
      choiceColor: ['#D6EBF2', '#E3F2DE', '#F1E3F3', '#F8E0EA', '#F9ECD6'][(flowerKind + index) % 5] };
    });
  }
  if (source === '27') return [{ kind: 'tree-shadows', prompt: '나무의 윤곽을 보고 같은 그림자를 골라보세요.', rows: treePractice(seed, scramble, level) }];
  if (source === '44') return Array.from({ length: 5 }, (_, row) => {
    const indexOfDifferent = (index + row + Math.floor(index / (row + 2))) % 4;
    const commonDirection = (Math.floor(index / 4) + row) % 2;
    const display = Array.from({ length: 4 }, (_, i) => ({
      text: `${i + 1}번 물고기`,
      symbol: (i === indexOfDifferent ? 1 - commonDirection : commonDirection) === 0 ? 'fish-left' : 'fish-right',
      color: palette[(Math.floor(index / 8) + row + (level > 1 ? i : 0)) % palette.length],
      shape: [[(Math.floor(index / 10) + row + (level === 3 ? i : 0)) % 6]],
    }));
    return { kind: 'pick', prompt: '다른 방향으로 헤엄치는 물고기를 보기에서 골라보세요.',
      answer: display[indexOfDifferent].text, options: display };
  });
  if (source === '51') return [flagPractice(index, seed, level)];
  if (source === '76') return [juicePractice(index, seed, level)];
  if (source === '8') {
    const size = level + 1;
    const order = scramble(Array.from({ length: size }, (_, value) => value), seed + 5);
    const rows = scramble(Array.from({ length: size }, (_, value) => value), seed + 11);
    const columns = scramble(Array.from({ length: size }, (_, value) => value), seed + 17);
    const result = size === 4 ? orderedSudoku(seed) : rows.flatMap(row => columns.map(column => order[(row + column) % size]));
    const blanks = size === 4 ? sudokuBlanks(result, 8, seed + 17)
      : scramble(result.map((_, index) => index), seed + 31).slice(0, size === 2 ? 1 : 3).sort((a, b) => a - b);
    const themes = [
      [['물고기','🐠'], ['꽃게','🦀'], ['새우','🦐'], ['불가사리','⭐']],
      [['사과','🍎'], ['배','🍐'], ['포도','🍇'], ['바나나','🍌']],
      [['나비','🦋'], ['꿀벌','🐝'], ['달팽이','🐌'], ['무당벌레','🐞']],
      [['코끼리','🐘'], ['기린','🦒'], ['사자','🦁'], ['얼룩말','🦓']],
      [['버스','🚌'], ['기차','🚄'], ['자전거','🚲'], ['자동차','🚗']],
      [['당근','🥕'], ['피망','🫑'], ['옥수수','🌽'], ['가지','🍆']],
      [['노란 꽃','🌷'], ['소나무','🌲'], ['선인장','🌵'], ['단풍잎','🍁']],
      [['책','📖'], ['열쇠','🔑'], ['우산','☂️'], ['시계','⌚']],
    ];
    const symbols = themes[index % themes.length].slice(0, size).map(bundledPicture);
    return [{kind:'sudoku',prompt:`${size}×${size} 그림판의 빈칸을 채워보세요. 가로줄과 세로줄에 같은 그림이 겹치면 안 돼요.`,result,blanks,symbols,boxes:size===4}];
  }
  if (source === '87') return [pipeRound(index, 0, seed, level), pipeRound(index, 1, seed + 7, level)];
  if (source === '89' || source === '98') return [blockRound(source, index, 0, seed, level), blockRound(source, index, 1, seed + 7, level)];
  if (source === '97') return [signPractice(index, seed, level)];
  return [numberPick('앞뒤 숫자 사이에 들어갈 수를 골라보세요.', number + 10, seed, [{ text: `${number + 9} · □ · ${number + 11}` }])];
}
