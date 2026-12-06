import type { Line, Point } from './practiceRounds';
import type { Scramble } from './illustratedPractice';
import type { Cell, ShapeKind, ShapePuzzle } from './shapeConnect';
import type { PracticeLevel } from './practiceSequence';

export const spatialSigns = [
  '수영 금지', '촬영 금지', '흡연 금지', '주차 금지', '자전거 출입 금지',
  '차량 진입 금지', '보행자 통행 금지', '우회전 금지', '좌회전 금지', '유턴 금지', '경적 금지', '반려견 출입 금지',
] as const;

const worksheetFlags = [
  ['나미비아', '🇳🇦'], ['네덜란드', '🇳🇱'], ['대한민국', '🇰🇷'],
  ['라이베리아', '🇱🇷'], ['자메이카', '🇯🇲'], ['브라질', '🇧🇷'],
] as const;
export const originalSpatialFlags = worksheetFlags;
export const extraSpatialFlags = worksheetFlags.filter((_, index) => index !== 2 && index !== 5);

export const wheelColors = [
  ['분홍', '#D32A6D'], ['보라', '#7F479D'], ['남색', '#29368B'], ['청록', '#43AEA9'],
  ['주황', '#F38B23'], ['갈색', '#955631'], ['연두', '#7DAB43'], ['노랑', '#EDC940'],
] as const;
export const originalWheels = [
  { codes: [0, 1, 2, 3, 4, 5, 6, 7], hints: [0, 2, 7] },
  { codes: [0, 4, 5, 1, 6, 3, 7, 2], hints: [0, 3, 5] },
  { codes: [4, 0, 3, 2, 1, 6, 7, 5], hints: [2, 3, 5, 6] },
  { codes: [3, 6, 2, 1, 4, 0, 7, 5], hints: [1, 2, 3] },
  { codes: [5, 4, 3, 6, 2, 1, 7, 0], hints: [1, 5, 7] },
];

export type GridPoint = readonly [number, number];
const originalFishTraces: readonly GridPoint[][] = [
  [[1, 1], [2, 0], [3, 0], [3, 1], [2, 1], [3, 2], [4, 3], [3, 4], [4, 4]],
  [[1, 0], [2, 0], [1, 1], [2, 2], [1, 3], [1, 4], [2, 4], [3, 5], [4, 5]],
];
const originalShapeTraces: readonly GridPoint[][] = [
  [[0, 0], [2, 1], [4, 0], [4, 4], [0, 4], [0, 0]],
  [[0, 1], [1, 0], [2, 1], [3, 0], [4, 1], [4, 2], [3, 3], [3, 4], [1, 4], [1, 3], [0, 2], [0, 1]],
  [[0, 1], [1, 1], [2, 0], [3, 1], [4, 1], [3, 2], [4, 4], [2, 3], [0, 4], [1, 2], [0, 1]],
];
const moreShapeTraces: readonly GridPoint[][] = [
  [[0, 4], [0, 2], [2, 0], [4, 2], [4, 4], [3, 4], [3, 3], [1, 3], [1, 4], [0, 4]],
  [[0, 2], [2, 0], [4, 2], [2, 4], [0, 2]],
  [[0, 1], [2, 1], [2, 0], [4, 2], [2, 4], [2, 3], [0, 3], [0, 1]],
  [[1, 0], [3, 0], [3, 1], [4, 2], [3, 4], [1, 4], [0, 2], [1, 1], [1, 0]],
  [[0, 1], [3, 1], [4, 2], [3, 3], [0, 3], [1, 2], [0, 1]],
  [[2, 0], [4, 1], [3, 3], [2, 4], [1, 3], [0, 1], [2, 0]],
  [[0, 4], [1, 2], [2, 3], [3, 2], [4, 4], [0, 4]],
  [[0, 0], [4, 0], [3, 1], [3, 2], [4, 3], [0, 3], [1, 2], [1, 1], [0, 0]],
];

export function traceDots(columns: number, rows: number) {
  return Array.from({ length: columns * rows }, (_, index): Point =>
    gridPoint([index % columns, Math.floor(index / columns)], columns, rows));
}

function gridPoint([x, y]: GridPoint, columns: number, rows: number): Point {
  return [(x + 0.5) / columns, (y + 0.5) / rows];
}

export function spatialTrace(source: '75' | '80', index: number, panel: number, shuffle: Scramble, level: PracticeLevel = 1): Line {
  const fish = source === '75';
  const rows = fish ? 6 : 5;
  const bank = fish ? originalFishTraces : [...originalShapeTraces, ...moreShapeTraces];
  let route = bank[panel];
  if (index >= 0) {
    if (fish) {
      // Build a new continuous trail on the grid, with no repeated dots.
      const xy = (node: number): GridPoint => [node % 5, Math.floor(node / 5)];
      const seed = (index + 1) * 193 + panel * 43;
      const length = 5 + level * 2;
      const build = (nodes: number[]): number[] | undefined => {
        if (nodes.length === length) return nodes;
        const [x, y] = xy(nodes.at(-1)!);
        const neighbors = Array.from({ length: 30 }, (_, i) => i).filter(node => {
          const [nx, ny] = xy(node);
          return !nodes.includes(node) && Math.max(Math.abs(nx - x), Math.abs(ny - y)) === 1;
        });
        for (const next of shuffle(neighbors, seed + nodes.length * 31 + x + y * 5)) {
          const found = build([...nodes, next]);
          if (found) return found;
        }
      };
      route = build([shuffle(Array.from({ length: 30 }, (_, i) => i), seed)[0]])!.map(xy);
    } else {
      const variant = index + panel * 31;
      const ordered = [...bank].sort((a, b) => a.length - b.length);
      const group = ordered.slice((level - 1) * 3, level === 3 ? ordered.length : level * 3);
      const turn = Math.floor(variant / group.length) % 4;
      const mirror = Math.floor(variant / (group.length * 4)) % 2 === 1;
      route = group[variant % group.length].map(([x, y]): GridPoint => {
        if (mirror) x = 4 - x;
        for (let i = 0; i < turn; i++) [x, y] = [4 - y, x];
        return [x, y];
      });
      // Vary the placement of lines inside the board as well as the silhouette.
      if (Math.floor(variant / (group.length * 8)) % 2 === 1) route = route.map(([x, y]) => [x === 4 ? 3 : x, y]);
      if (Math.floor(variant / (group.length * 16)) % 2 === 1) route = route.map(([x, y]) => [x, y === 4 ? 3 : y]);
      route = route.filter(([x, y], position) => position === 0 || x !== route[position - 1][0] || y !== route[position - 1][1]);
    }
  }
  return {
    kind: 'trace', prompt: '보기의 점과 선을 보고 같은 모양을 직접 그려보세요.',
    paths: [route.map(point => gridPoint(point, 5, rows))], dotGrid: { columns: 5, rows, showEnds: fish && (index < 0 || level < 3) },
  };
}

const gridCells = Array.from({ length: 25 }, (_, i): Cell => ({ row: Math.floor(i / 5), col: i % 5 }));
const neighbors = gridCells.map(({ row, col }) => gridCells.flatMap((cell, i) =>
  Math.abs(row - cell.row) + Math.abs(col - cell.col) === 1 ? [i] : []));
const shapes: readonly ShapeKind[] = ['circle', 'triangle', 'square', 'diamond'];

export function generatedShapePuzzle(number: number, panel: number, shuffle: Scramble, level: PracticeLevel = 1): ShapePuzzle {
  // Reserve a hidden, non-intersecting path for each pair before publishing
  // its endpoints. Every board therefore has an orthogonal solution.
  const seed = number * 367 + panel * 1129;
  const used = new Set<number>();
  const search = (path: number[], left: number): number[] | undefined => {
    if (left === 0) {
      const start = gridCells[path[0]], end = gridCells[path.at(-1)!];
      return Math.abs(start.row - end.row) + Math.abs(start.col - end.col) >= Math.min(level + 1, path.length - 1) ? path : undefined;
    }
    for (const next of shuffle(neighbors[path.at(-1)!], seed + left * 41 + path[0])) {
      if (used.has(next) || path.includes(next)) continue;
      const candidate = search([...path, next], left - 1);
      if (candidate) return candidate;
    }
  };
  const fill = (i: number): ShapePuzzle['pairs'] | undefined => {
    if (i === shapes.length) return [];
    const starts = shuffle(gridCells.map((_, index) => index), seed + i * 231);
    const preferred = level + 1 + ((number + i + panel) % 2);
    for (const length of [preferred, 2]) {
      for (const start of starts) {
        if (used.has(start)) continue;
        const path = search([start], length);
        if (!path) continue;
        path.forEach(cell => used.add(cell));
        const remaining = fill(i + 1);
        if (remaining) return [{ kind: shapes[i], first: gridCells[start], second: gridCells[path.at(-1)!] }, ...remaining];
        path.forEach(cell => used.delete(cell));
      }
    }
  };
  const pairs = fill(0);
  if (!pairs) throw new Error('Could not create a solvable shape board');
  return { number: panel + 1, pairs };
}

function gridLoop(vertices: GridPoint[], offsetX: number, offsetY: number): GridPoint[] {
  const route: GridPoint[] = [vertices[0]];
  for (const [x, y] of vertices.slice(1)) {
    let [a, b] = route.at(-1)!;
    while (a !== x || b !== y) {
      a += Math.sign(x - a);
      b += Math.sign(y - b);
      route.push([a, b]);
    }
  }
  return route.map(([x, y]) => [x + offsetX, y + offsetY]);
}

const orthogonalBank: GridPoint[][] = [];
for (const width of [3, 4]) {
  for (const height of [3, 4]) {
    for (let x = 0; x + width <= 4; x++) {
      for (let y = 0; y + height <= 4; y++) {
        for (let opening = 1; opening + 1 < width; opening++) {
          for (let depth = 1; depth < height; depth++) {
            orthogonalBank.push(gridLoop([[0,0], [width,0], [width,height], [opening + 1,height],
              [opening + 1,height - depth], [opening,height - depth], [opening,height], [0,height], [0,0]], x, y));
            orthogonalBank.push(gridLoop([[0,0], [opening,0], [opening,depth], [opening + 1,depth],
              [opening + 1,0], [width,0], [width,height], [0,height], [0,0]], x, y));
          }
        }
        for (let opening = 1; opening + 1 < height; opening++) {
          for (let depth = 1; depth < width; depth++) {
            orthogonalBank.push(gridLoop([[0,0], [width,0], [width,opening], [width - depth,opening],
              [width - depth,opening + 1], [width,opening + 1], [width,height], [0,height], [0,0]], x, y));
            orthogonalBank.push(gridLoop([[0,0], [width,0], [width,height], [0,height], [0,opening + 1],
              [depth,opening + 1], [depth,opening], [0,opening], [0,0]], x, y));
          }
        }
        orthogonalBank.push(gridLoop([[0,0], [1,0], [1,1], [2,1], [2,0], [width,0], [width,height],
          [2,height], [2,height - 1], [1,height - 1], [1,height], [0,height], [0,0]], x, y));
      }
    }
  }
}

export function orthogonalTraces(index: number, shuffle: Scramble, level: PracticeLevel = 1): GridPoint[][] {
  const sorted = shuffle(orthogonalBank, 1816).sort((a, b) => a.length - b.length);
  const size = Math.floor(sorted.length / 3);
  const group = sorted.slice((level - 1) * size, level === 3 ? sorted.length : level * size);
  const cycle = Math.floor(index / group.length);
  return [0, 31, 67].map((offset, panel) => group[(index + offset + cycle * (panel + 1) * 3) % group.length]);
}
