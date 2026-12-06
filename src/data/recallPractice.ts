import { recallStories } from './recallStories';
import { singers } from './practiceVocabulary';
import type { PracticeLevel } from './practiceSequence';

type Shuffle = <T>(items: readonly T[], seed: number) => T[];

export type RecallArt =
  | { kind: 'atlas'; source: '43' | '59' | '85'; index: number }
  | { kind: 'scene'; scenery: 'yard' | 'forest' | 'water' | 'night'; glyphs: readonly string[]; variant: number }
  | { kind: 'object'; item: string; variant: number };

export type RecallChoice = {
  kind: 'recall-choice'; prompt: string; options: readonly string[]; answer: string;
  art?: RecallArt; secondArt?: RecallArt; heading?: string; story?: string; song?: string; initials?: string;
  places?: readonly [string, string]; spokenPrompt?: string;
};

export type WeatherKind = 'partly' | 'sunny' | 'rainy' | 'cloudy' | 'snowy' | 'windy';
export type WeatherRound = {
  kind: 'weather-table'; prompt: string; month?: number;
  forecast: readonly { day: string; label: string; icon: WeatherKind }[];
  questions: readonly { prompt: string; weather: WeatherKind; answer: string; options: readonly string[]; before?: boolean }[];
};

const weatherLabels = { partly: '구름 낀 맑음', sunny: '맑음', rainy: '비', cloudy: '흐림', snowy: '눈', windy: '바람' };
const weatherClues = {
  partly: '햇빛과 구름이 함께 보이는',
  sunny: '구름이 없는 맑은',
  rainy: '비가 예보된',
  cloudy: '흐린',
  snowy: '눈이 예보된',
  windy: '바람이 강한',
};

function pairs<T>(entries: readonly T[]): [T, T][] {
  return entries.flatMap((entry, index) => entries.slice(index + 1).map(other => [entry, other] as [T, T]));
}

function weatherRound(index: number, seed: number, shuffle: Shuffle, level: PracticeLevel): WeatherRound {
  const first = index < 0 ? 5 : 1 + Math.floor(index / 12) * 2;
  const month = 1 + index % 12;
  const seasonal: WeatherKind = [12, 1, 2].includes(month) ? 'snowy' : 'rainy';
  const types: readonly WeatherKind[] = index < 0 ? ['partly', 'rainy', 'sunny'] :
    shuffle(['partly', 'sunny', 'cloudy', 'windy', seasonal] as const, seed + 122).slice(0, 3);
  const [firstKind, secondKind, pairKind] = types;
  const icons = [firstKind, pairKind, secondKind, pairKind];
  const forecast = (index < 0 ? icons : shuffle(icons, seed)).map((icon, position) =>
    ({ day: `${first + position * level}일`, label: weatherLabels[icon], icon }));
  const dates = forecast.map(item => item.day);
  const pairDays = forecast.filter(item => item.icon === pairKind).map(item => item.day).join(', ');
  const otherPairs = pairs(dates).map(pair => pair.join(', ')).filter(pair => pair !== pairDays);
  return {
    kind: 'weather-table', prompt: '날씨 표를 보고 질문에 알맞은 날짜를 보기에서 골라보세요.',
    month: index < 0 ? undefined : month,
    forecast,
    questions: [
      ...[firstKind, secondKind].map((icon, position) => {
        const indexInTable = forecast.findIndex(item => item.icon === icon);
        const before = level === 3 && position === 1 && indexInTable > 0;
        return {
          prompt: before ? `표에서 ${weatherClues[icon]} 날의 바로 앞 칸은 며칠일까요?` : `${weatherClues[icon]} 날은 며칠일까요?`,
          weather: icon, before, answer: forecast[indexInTable - (before ? 1 : 0)].day,
          options: shuffle(dates, seed + 15 + position * 22),
        };
      }),
      { prompt: `${weatherClues[pairKind]} 날은 며칠, 며칠일까요?`, weather: pairKind, answer: pairDays,
        options: shuffle([pairDays, ...shuffle(otherPairs, seed + 49).slice(0, 3)], seed + 62) },
    ],
  };
}

function answerOptions(answer: string, alternatives: readonly string[], seed: number, shuffle: Shuffle) {
  return shuffle([answer, ...shuffle([...new Set(alternatives)].filter(option => option !== answer), seed + 17).slice(0, 3)], seed);
}

const singerBank = [
  ...singers.map(([hint, name]) => ({ name, song: hint.split(' · ')[1] })),
  { name: '주현미', song: '비 내리는 영동교' },
  { name: '김연자', song: '아모르 파티' },
  { name: '현숙', song: '춤추는 탬버린' },
  { name: '하춘화', song: '날 버린 남자' },
  { name: '문희옥', song: '성은 김이요' },
  { name: '김수희', song: '남행열차' },
  { name: '심수봉', song: '그때 그 사람' },
  { name: '조용필', song: '돌아와요 부산항에' },
  { name: '박현빈', song: '곤드레 만드레' },
  { name: '신유', song: '시계바늘' },
  { name: '문주란', song: '남자는 여자를 귀찮게 해' },
  { name: '배호', song: '돌아가는 삼각지' },
  { name: '박재홍', song: '울고 넘는 박달재' },
  { name: '현인', song: '신라의 달밤' },
];

const firstSingers = [
  ['ㄴ 훈 ㅇ', '테스형!', '나훈아'],
  ['이 ㅁ 자', '동백아가씨 · 아씨', '이미자'],
  ['ㄴ 진', '님과 함께 · 둥지', '남진'],
  ['ㅅ 운 ㄷ', '쌈바의 여인', '설운도'],
  ['태 ㅈ 아', '옥경이', '태진아'],
] as const;

function initials(name: string, visiblePosition: number) {
  const consonants = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  return [...name].map((letter, position) =>
    position === visiblePosition ? letter : consonants[Math.floor((letter.charCodeAt(0) - 0xAC00) / 588)]).join(' ');
}

function singerRound(index: number, seed: number, shuffle: Shuffle, level: PracticeLevel): RecallChoice[] {
  if (index >= 0) {
    const songPairs = shuffle(pairs(singerBank), 34119);
    return Array.from({ length: 5 }, (_, part) => {
      const [first, second] = songPairs[(index * 5 + part) % songPairs.length];
      const answer = `${first.name} · ${second.name}`;
      const alternatives = singerBank.filter(item => item.name !== first.name && item.name !== second.name);
      return {
        kind: 'recall-choice', prompt: '두 노래를 부른 가수를 왼쪽부터 순서대로 골라보세요.',
        song: `① ${first.song}     ② ${second.song}`,
        spokenPrompt: `첫 번째 노래는 ${first.song}, 두 번째 노래는 ${second.song}. 두 가수를 순서대로 골라보세요.`,
        answer,
        options: answerOptions(answer, [
          `${second.name} · ${first.name}`,
          `${first.name} · ${alternatives[(index + part) % alternatives.length].name}`,
          `${alternatives[(index + part + 7) % alternatives.length].name} · ${second.name}`,
        ], seed + part * 79, shuffle),
      };
    });
  }
  const ordered = shuffle(singerBank, 1134 + Math.floor(Math.max(index, 0) / singerBank.length) * 13);
  const entries: readonly (readonly [string, string, string])[] = index < 0 ? firstSingers
    : Array.from({ length: 5 }, (_, part) => {
      const { name, song } = ordered[(index * 7 + part) % ordered.length];
      return [initials(name, level === 3 ? -1 : (index + part) % name.length), song, name] as const;
    });
  return entries.map(([hint, song, answer], part) => ({
    kind: 'recall-choice', prompt: '이 노래를 부른 가수는 누구일까요?',
    song, initials: hint, spokenPrompt: `${song}. 이 노래를 부른 가수는 누구일까요?`, answer,
    options: answerOptions(answer, singerBank.map(entry => entry.name).filter(name => level === 1 || answer.length === name.length), seed + part * 79, shuffle),
  }));
}

function storyRound(index: number, seed: number, shuffle: Shuffle, level: PracticeLevel): RecallChoice {
  if (index < 0) {
    const prompt = '흥부에게 박씨를 물어다 준 새는 무엇일까요?';
    const story = '흥부는 다리가 부러진 새 한 마리를 정성껏 돌봤어요. 이듬해 봄, 그 새가 흥부에게 박씨를 물어다 주었어요.';
    return {
      kind: 'recall-choice', prompt, heading: '고전 소설 · 흥부전', story, spokenPrompt: `${story} ${prompt}`,
      art: { kind: 'atlas', source: '43', index: 0 }, answer: '제비',
      options: answerOptions('제비', ['까치', '참새', '기러기'], seed, shuffle),
    };
  }
  const [heading, passage, scenery, glyphs, ...questions] = recallStories[index % recallStories.length];
  const variant = Math.floor(index / recallStories.length);
  const [prompt, answer, ...alternatives] = questions[variant % questions.length];
  const story = level === 3 ? passage.split(/(?<=\.)\s/u)[0] : passage;
  return {
    kind: 'recall-choice', prompt, heading, story, spokenPrompt: `${story} ${prompt}`,
    art: { kind: 'scene', scenery, glyphs, variant }, answer,
    options: answerOptions(answer, alternatives, seed, shuffle),
  };
}

const objects = [
  ['연', '놀이'], ['제기', '놀이'], ['팽이', '놀이'], ['윷', '놀이'], ['공기돌', '놀이'], ['복주머니', '생활'],
  ['부채', '생활'], ['고무신', '생활'], ['지게', '생활'], ['호롱불', '생활'], ['괘종시계', '생활'],
  ['다듬잇돌', '도구'], ['맷돌', '도구'], ['가마솥', '도구'], ['항아리', '도구'], ['절구', '도구'],
  ['장구', '악기'], ['북', '악기'], ['징', '악기'], ['소고', '악기'], ['꽹과리', '악기'],
] as const;

function objectRound(index: number, seed: number, shuffle: Shuffle, level: PracticeLevel): RecallChoice[] {
  if (index < 0) return [objects[0], objects[1]].map(([answer, group], part) => ({
    kind: 'recall-choice', prompt: '이 물건의 이름을 골라보세요.', answer,
    options: answerOptions(answer, objects.filter(([, category]) => category === group).map(([name]) => name), seed + part * 79, shuffle),
    art: { kind: 'atlas', source: '59', index: part },
  }));
  const objectPairs = shuffle(pairs(objects), 17059);
  return Array.from({ length: 2 }, (_, part) => {
    const [first, second] = objectPairs[(index * 2 + part) % objectPairs.length];
    const answer = `${first[0]} · ${second[0]}`;
    const alternatives = objects.filter(([name]) => name !== first[0] && name !== second[0] &&
      (level !== 3 || objects.find(item => item[0] === name)?.[1] === second[1]));
    const wrong = alternatives.length ? alternatives : objects.filter(([name]) => name !== first[0] && name !== second[0]);
    return {
      kind: 'recall-choice', prompt: '두 그림의 이름을 왼쪽부터 순서대로 골라보세요.', answer,
      spokenPrompt: '왼쪽 그림과 오른쪽 그림의 이름을 차례대로 골라보세요.',
      options: answerOptions(answer, [
        `${second[0]} · ${first[0]}`,
        `${first[0]} · ${wrong[(index + part) % wrong.length][0]}`,
        `${wrong[(index + part + 3) % wrong.length][0]} · ${second[0]}`,
      ], seed + part * 79, shuffle),
      art: { kind: 'object', item: first[0], variant: (index + part) % 4 },
      secondArt: { kind: 'object', item: second[0], variant: (index + part + 1) % 4 },
    };
  });
}

type Places = { answer: string; scenery: 'yard' | 'forest' | 'water'; glyphs: readonly string[]; end?: string; names: readonly string[] };
const placeGroups: readonly Places[] = [
  { answer: '한옥', scenery: 'yard', glyphs: ['🏘️', '🌳', '🏯'], end: '마을', names: ['서울 북촌', '전주', '서울 은평', '서울 남산골', '강릉 오죽', '공주'] },
  { answer: '해수욕장', scenery: 'water', glyphs: ['🏖️', '🌊', '⛵'], names: ['부산 해운대', '부산 광안리', '강릉 경포', '인천 을왕리', '보령 대천', '속초'] },
  { answer: '국립공원', scenery: 'forest', glyphs: ['🏔️', '🌳', '🦌'], names: ['설악산', '지리산', '한라산', '북한산', '오대산', '내장산'] },
  { answer: '시장', scenery: 'yard', glyphs: ['🛒', '🍎', '🥬'], names: ['서울 남대문', '서울 동대문', '서울 광장', '대구 서문', '부산 자갈치', '수원 지동'] },
  { answer: '온천', scenery: 'water', glyphs: ['💦', '🪨', '♨️'], names: ['창녕 부곡', '아산 온양', '충주 수안보', '예산 덕산', '부산 동래', '대전 유성'] },
  { answer: '역', scenery: 'yard', glyphs: ['🚄', '🛤️', '🌳'], names: ['용산', '대전', '동대구', '부산', '천안아산', '광명'] },
  { answer: '댐', scenery: 'water', glyphs: ['💧', '🏔️', '🌉'], names: ['소양강', '충주', '대청', '안동', '합천', '용담'] },
  { answer: '대교', scenery: 'water', glyphs: ['🌉', '🌊', '🚗'], names: ['한남', '마포', '반포', '성산', '잠실', '동작'] },
];

function placeRound(index: number, seed: number, shuffle: Shuffle, level: PracticeLevel): RecallChoice {
  const pairsByGroup = placeGroups.flatMap(group => pairs(group.names).map(names => ({ group, names }))).slice(1);
  const { group, names } = index < 0 ? { group: placeGroups[0], names: [placeGroups[0].names[0], placeGroups[0].names[1]] }
    : shuffle(pairsByGroup, 17085)[index % pairsByGroup.length];
  const blank = level === 3 ? '□' : '□'.repeat(group.answer.length);
  const suffix = group.end ? ` ${group.end}` : '';
  const places: [string, string] = [`${names[0]} ${blank}${suffix}`, `${names[1]} ${blank}${suffix}`];
  const prompt = '두 이름에 공통으로 들어갈 말을 골라보세요.';
  const alternatives = group.answer === '한옥' ? ['벽화', '어촌', '민속']
    : group.answer === '대교' ? ['댐', '온천', '해수욕장'] : placeGroups.map(other => other.answer);
  return {
    kind: 'recall-choice', prompt, places, heading: index >= 0 && level === 1 ? `첫 글자 · ${group.answer[0]}` : undefined,
    spokenPrompt: `${places.map(name => name.replace(blank, '빈칸')).join('. ')}. ${prompt}`,
    answer: group.answer, options: answerOptions(group.answer, alternatives, seed, shuffle),
    art: index < 0 ? { kind: 'atlas', source: '85', index: 0 } : { kind: 'scene', scenery: group.scenery, glyphs: group.glyphs, variant: index % 4 },
  };
}

export const yutNames = ['도', '개', '걸', '윷', '모'] as const;
export const yutCells: readonly (readonly [number, number])[] = [
  [270, 270], [270, 222], [270, 174], [270, 126], [270, 78], [270, 30],
  [230, 30], [190, 30], [150, 30], [110, 30], [70, 30], [30, 30],
  [30, 78], [30, 126], [30, 174], [30, 222], [30, 270],
  [70, 270], [110, 270], [150, 270], [190, 270], [230, 270],
  [230, 70], [190, 110], [150, 150], [110, 190], [70, 230],
  [70, 70], [110, 110], [190, 190], [230, 230],
];
const outerRoute = Array.from({ length: 22 }, (_, cell) => cell);
export const yutRoutes = [
  outerRoute,
  [5, 22, 23, 24, 25, 26, ...outerRoute.slice(16)],
  [11, 27, 28, 24, 29, 30, ...outerRoute.slice(0, 12)],
] as const;

export type YutRound = {
  kind: 'yut-board'; prompt: string; sticks: readonly boolean[]; result: typeof yutNames[number]; spaces: number;
  moves: readonly [white: readonly number[], black: readonly number[]];
  lanes: readonly [white: readonly number[], black: readonly number[]];
};

type YutLane = { cells: readonly number[]; move: readonly number[] };

function yutLanes(spaces: number): YutLane[] {
  const unique = new Map<string, YutLane>();
  for (const route of yutRoutes) {
    for (let start = 0; start < route.length - spaces; start++) {
      const cells = route.slice(start);
      const move = cells.slice(0, spaces + 1);
      unique.set(move.join(','), { cells, move });
    }
  }
  return [...unique.values()];
}

const yutSetups = yutNames.map((_, index) => {
  const lanes = yutLanes(index + 1);
  return lanes.flatMap(white => lanes.filter(black => !black.move.some(cell => white.move.includes(cell)) &&
    !(index === 0 && white.move.join(',') === '7,8' && black.move.join(',') === '25,26'))
    .map(black => [white, black] as const));
});

function yutRound(index: number, seed: number, shuffle: Shuffle, level: PracticeLevel): YutRound {
  const spaces = index < 0 ? 3 : level + index % 3;
  const setups = yutSetups[spaces - 1];
  const [white, black] = setups[(Math.max(index, 0) * 67 + 93) % setups.length];
  return {
    kind: 'yut-board', prompt: '윷 이름을 고른 뒤 흰 말과 검은 말을 옮겨보세요.',
    sticks: index < 0 ? [true, true, true, false] : shuffle(Array.from({ length: 4 }, (_, stick) => spaces !== 5 && stick < spaces), seed),
    result: yutNames[spaces - 1], spaces,
    moves: [white.move, black.move],
    lanes: [white.cells, black.cells],
  };
}

export function recallParts(source: string, index: number, seed: number, shuffle: Shuffle, level: PracticeLevel = 1): (RecallChoice | WeatherRound | YutRound)[] | undefined {
  switch (source) {
    case '12': return [weatherRound(index, seed, shuffle, level)];
    case '34': return singerRound(index, seed, shuffle, level);
    case '43': return [storyRound(index, seed, shuffle, level)];
    case '59': return objectRound(index, seed, shuffle, level);
    case '85': return [placeRound(index, seed, shuffle, level)];
    case '93': return [yutRound(index, seed, shuffle, level)];
    default: return undefined;
  }
}
