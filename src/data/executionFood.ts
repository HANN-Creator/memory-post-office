import type { Scramble } from './illustratedPractice';

export type FoodPiece = 'tofu' | 'bean' | 'sprout' | 'rice' | 'seaweed' | 'grain' | 'beef' | 'rib' | 'green' | 'pepper'
  | 'potato' | 'fries' | 'pancake' | 'egg' | 'roll' | 'custard' | 'fish' | 'salmon' | 'radish' | 'noodle'
  | 'dumpling' | 'dough' | 'cabbage' | 'kimchi' | 'rice-cake';

export type ExecutionFood = {
  name: string;
  main: string;
  art: { dish: 'bowl' | 'plate' | 'board'; tone: string; pieces: readonly FoodPiece[] };
  originalIndex?: number;
};

type FoodEntry = readonly [name: string, dish: ExecutionFood['art']['dish'], tone: string, ...pieces: FoodPiece[]];
const menu: readonly (readonly [main: string, ...foods: FoodEntry[]])[] = [
  ['콩',
    ['청국장', 'bowl', '#C68745', 'bean', 'bean', 'tofu', 'tofu', 'green', 'pepper'],
    ['된장찌개', 'bowl', '#A66A40', 'tofu', 'tofu', 'green', 'pepper', 'radish'],
    ['두부부침', 'plate', '#FFF1D0', 'tofu', 'tofu', 'tofu', 'tofu', 'green'],
    ['콩나물무침', 'plate', '#FAEAD0', 'sprout', 'sprout', 'sprout', 'sprout', 'pepper']],
  ['쌀',
    ['쌀밥', 'bowl', '#E4D5B2', 'rice', 'rice', 'rice', 'rice', 'rice'],
    ['김밥', 'board', '#EFE4C1', 'seaweed', 'seaweed', 'seaweed', 'seaweed'],
    ['주먹밥', 'plate', '#F4EBD8', 'rice', 'grain', 'rice', 'grain'],
    ['가래떡', 'board', '#FAEAC5', 'rice-cake', 'rice-cake', 'rice-cake', 'rice-cake']],
  ['소고기',
    ['소고기무국', 'bowl', '#E2C792', 'beef', 'beef', 'radish', 'radish', 'green'],
    ['소불고기', 'plate', '#F1EDDC', 'beef', 'beef', 'beef', 'pepper', 'green', 'beef'],
    ['소갈비찜', 'bowl', '#AA6741', 'rib', 'rib', 'potato', 'green'],
    ['소고기구이', 'board', '#ECD4A5', 'beef', 'beef', 'beef', 'green']],
  ['감자',
    ['찐 감자', 'plate', '#FEF2D2', 'potato', 'potato', 'potato', 'potato'],
    ['감자튀김', 'board', '#F1DBBD', 'fries', 'fries', 'fries', 'fries', 'fries'],
    ['감자전', 'plate', '#FBF2D0', 'pancake', 'pancake', 'green'],
    ['감자조림', 'bowl', '#AB703E', 'potato', 'potato', 'potato', 'green', 'potato']],
  ['달걀',
    ['달걀프라이', 'plate', '#FAEAD5', 'egg', 'egg'],
    ['달걀말이', 'board', '#F7E9CD', 'roll', 'roll', 'roll', 'roll'],
    ['달걀찜', 'bowl', '#FADE77', 'custard', 'custard', 'green', 'green'],
    ['달걀국', 'bowl', '#FDE2A4', 'custard', 'green', 'custard', 'sprout']],
  ['생선',
    ['고등어구이', 'plate', '#F4E5D5', 'fish', 'fish', 'radish'],
    ['생선전', 'plate', '#FFF1CF', 'fish', 'pancake', 'fish', 'green'],
    ['연어구이', 'board', '#F6E2BD', 'salmon', 'salmon', 'green'],
    ['명태찌개', 'bowl', '#CA683C', 'fish', 'radish', 'pepper', 'green', 'fish']],
  ['밀가루',
    ['칼국수', 'bowl', '#E9D3AC', 'noodle', 'noodle', 'green', 'green'],
    ['찐 만두', 'board', '#FFF2D7', 'dumpling', 'dumpling', 'dumpling', 'dumpling'],
    ['식빵', 'board', '#EECF9A', 'dough', 'dough', 'dough'],
    ['수제비', 'bowl', '#EAD9AC', 'dumpling', 'green', 'dumpling', 'potato', 'dumpling']],
  ['배추',
    ['배추김치', 'plate', '#F5E3D3', 'kimchi', 'kimchi', 'kimchi', 'pepper'],
    ['배추된장국', 'bowl', '#BD874B', 'cabbage', 'cabbage', 'cabbage', 'green'],
    ['배추전', 'plate', '#F9EDD4', 'pancake', 'cabbage', 'pancake'],
    ['배추겉절이', 'plate', '#FFF1D9', 'cabbage', 'kimchi', 'cabbage', 'pepper']],
];

const originalArtwork: Record<string, number> = { 청국장: 0, 된장찌개: 1, 소고기무국: 2 };
const foodGroups = menu.map(([main, ...foods]) => foods.map(([name, dish, tone, ...pieces]): ExecutionFood => ({
  name, main, art: { dish, tone, pieces }, originalIndex: originalArtwork[name],
})));
const pairs = [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3], [1, 2]] as const;

export function executionFoodRound(index: number, seed: number, shuffle: Scramble) {
  if (index < 0) return {
    foods: [foodGroups[0][1], foodGroups[2][0], foodGroups[0][0]],
    answer: foodGroups[2][0], rightOrder: [2, 0, 1],
  };
  const group = (index * 3) % foodGroups.length;
  const round = Math.floor(index / foodGroups.length);
  const other = (group + 1 + Math.floor(round / pairs.length)) % foodGroups.length;
  const answer = foodGroups[other][(round + group) % foodGroups[other].length];
  const pair = pairs[round % pairs.length].map(position => foodGroups[group][position]);
  return { foods: shuffle([...pair, answer], seed + 53), answer, rightOrder: undefined };
}
