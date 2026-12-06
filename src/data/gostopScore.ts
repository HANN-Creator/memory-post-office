export const gostopScoreExerciseId = 'gostop-score-worksheet-6';
export const gostopCardGroups = [
  { id: 'bright', label: '광 패', count: 5, score: 15, hint: '광 5장은 오광이라 15점이에요.' },
  { id: 'birds', label: '고도리', count: 3, score: 5, hint: '고도리를 이루는 새 패 3장은 5점이에요.' },
  { id: 'pi', label: '피 패', count: 10, score: 1, hint: '피 10장은 1점이에요.' },
] as const;

export const gostopScoreAnswer = gostopCardGroups.reduce((total, group) => total + group.score, 0);
export const gostopScoreChoices = [19, 20, gostopScoreAnswer, 22] as const;

// Zero-based cells in the Wikimedia Hwatu atlas, read left to right.
const rainBright = 40;
const brightSets = [
  [0, 8, 28, 44, rainBright], // 송학, 벚꽃, 달, 오동, 비
  [0, 8, 28, 44],
  [0, 8, 28],
  [0, 8, rainBright],
];
const godoriCards = [4, 12, 30]; // 매화·등나무·억새의 새
const singlePiCards = [
  1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 45,
  3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 47,
]; // Two ordinary pi per month from January through November.

export function gostopPracticeGroups(index: number) {
  if (index >= 70) {
    const brights = [0, 8, 28, 44];
    const bright = brights.filter((_, position) => position !== index % brights.length);
    const pi = singlePiCards.filter((_, position) => position !== index % singlePiCards.length);
    return [
      { label: '광 패', cards: bright, points: 3 },
      { label: '고도리', cards: godoriCards, points: 5 },
      { label: '피 패', cards: pi, points: 12 },
    ];
  }
  const bright = brightSets[Math.floor(index / 26)];
  const birds = index % 2 === 0 ? godoriCards : [];
  const pi = singlePiCards.slice(0, 10 + Math.floor(index % 26 / 2));
  const cards = { bright, birds, pi };
  const points = {
    bright: bright.length === 5 ? 15 : bright.length === 4 ? 4 : bright.includes(rainBright) ? 2 : 3,
    birds: birds.length === godoriCards.length ? 5 : 0,
    pi: Math.max(0, pi.length - 9),
  };
  return gostopCardGroups.filter(group => cards[group.id].length > 0)
    .map(group => ({ label: group.label, cards: cards[group.id], points: points[group.id] }));
}
