import type { PracticeLevel } from './practiceSequence';

export const colorWordHues = ['빨강', '주황', '노랑', '초록', '파랑', '보라', '분홍', '검정'] as const;
export type ColorWordHue = typeof colorWordHues[number];
export type ColorWordTile = { word: ColorWordHue; ink: ColorWordHue };

export const originalColorWordRows: readonly (readonly ColorWordTile[])[] = [
  [{ word: '빨강', ink: '빨강' }, { word: '주황', ink: '주황' }, { word: '빨강', ink: '빨강' }, { word: '보라', ink: '보라' }, { word: '노랑', ink: '노랑' }],
  [{ word: '분홍', ink: '보라' }, { word: '파랑', ink: '초록' }, { word: '노랑', ink: '파랑' }, { word: '파랑', ink: '파랑' }, { word: '파랑', ink: '초록' }],
  [{ word: '파랑', ink: '파랑' }, { word: '파랑', ink: '주황' }, { word: '분홍', ink: '주황' }, { word: '노랑', ink: '노랑' }, { word: '빨강', ink: '빨강' }],
  [{ word: '주황', ink: '주황' }, { word: '파랑', ink: '분홍' }, { word: '주황', ink: '파랑' }, { word: '보라', ink: '노랑' }, { word: '파랑', ink: '파랑' }],
  [{ word: '보라', ink: '보라' }, { word: '초록', ink: '파랑' }, { word: '빨강', ink: '빨강' }, { word: '빨강', ink: '빨강' }, { word: '초록', ink: '초록' }],
  [{ word: '빨강', ink: '노랑' }, { word: '파랑', ink: '파랑' }, { word: '분홍', ink: '분홍' }, { word: '초록', ink: '보라' }, { word: '초록', ink: '초록' }],
];

function shuffle<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  let state = seed >>> 0;
  for (let index = result.length - 1; index > 0; index--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const other = state % (index + 1);
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function colorWordGridRound(number: number, level: PracticeLevel = 1): ColorWordTile[][] {
  const seed = Math.max(1, number);
  const mapped = shuffle(colorWordHues, seed * 7919 + 74);
  const rename = (hue: ColorWordHue) => mapped[colorWordHues.indexOf(hue)];
  return originalColorWordRows.map((row, rowIndex) => shuffle(row.map(tile => {
    const word = rename(tile.word);
    const index = colorWordHues.indexOf(word);
    const offset = level === 1 ? 3 : level === 2 ? 2 : 1;
    const ink = tile.word === tile.ink ? word : colorWordHues[(index + offset) % colorWordHues.length];
    return { word, ink };
  }), seed * 2731 + rowIndex * 53));
}
