import type { PracticeLevel } from './practiceSequence';

export const numberColorPalette = [
  { number: 1, name: '검정', color: '#272727', text: '#FFFFFF' },
  { number: 2, name: '초록', color: '#52AB50', text: '#192A17' },
  { number: 3, name: '파랑', color: '#2083C9', text: '#FFFFFF' },
  { number: 4, name: '노랑', color: '#FFD331', text: '#392D0E' },
  { number: 5, name: '분홍', color: '#ED6EA4', text: '#482133' },
  { number: 6, name: '주황', color: '#F47B36', text: '#3A2015' },
  { number: 7, name: '빨강', color: '#DF3434', text: '#FFFFFF' },
  { number: 8, name: '하늘', color: '#8CD5EE', text: '#18333D' },
  { number: 9, name: '보라', color: '#8E3EAF', text: '#FFFFFF' },
] as const;

export const originalNumberColorGrids = [
  [4, 4, 3, 2, 6, 6, 4, 5, 5],
  [9, 8, 8, 5, 9, 5, 9, 8, 6],
  [2, 3, 9, 7, 9, 8, 7, 2, 1],
  [3, 1, 3, 5, 9, 2, 4, 9, 9],
  [6, 4, 6, 5, 3, 7, 6, 2, 2],
  [7, 5, 3, 8, 7, 8, 4, 6, 1],
  [7, 7, 8, 1, 7, 4, 4, 8, 9],
  [7, 9, 9, 4, 4, 4, 8, 8, 6],
  [4, 1, 6, 8, 4, 8, 2, 2, 6],
] as const;

// Each additional question keeps the source worksheet's example and eight 3×3 boards.
// The six coprime multipliers and nine shifts yield distinct color mappings;
// mirrored layouts provide the remaining rounds through question 100.
export function numberColorGridRound(number: number, level: PracticeLevel = 1): number[][] {
  // Practice number 1 is the app's second question, so start with a new color mapping.
  const index = Math.max(1, number);
  const multipliers = [1, 2, 4, 5, 7, 8];
  const multiplier = multipliers[Math.floor(index / 9) % multipliers.length];
  const shift = index % 9;
  const mirror = Math.floor(index / 54) % 2 === 1;
  const boardShift = Math.floor(index / 9) % originalNumberColorGrids.length;
  const colorCount = 3 + level * 2;
  return Array.from({ length: originalNumberColorGrids.length }, (_, boardIndex) => {
    const source = originalNumberColorGrids[(boardIndex + boardShift) % originalNumberColorGrids.length];
    return source.map((_, cellIndex) => {
      const row = Math.floor(cellIndex / 3);
      const column = mirror ? 2 - cellIndex % 3 : cellIndex % 3;
      const value = source[row * 3 + column];
      return ((value - 1) * multiplier + shift) % 9 % colorCount + 1;
    });
  });
}
