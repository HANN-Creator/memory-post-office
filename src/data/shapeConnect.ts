export type ShapeKind = 'circle' | 'triangle' | 'square' | 'diamond';
export type Cell = { row: number; col: number };
export type Point = { x: number; y: number };
export type ShapePair = { kind: ShapeKind; first: Cell; second: Cell };
export type ShapePuzzle = { number: number; pairs: ShapePair[] };
export type ShapeConnection = { kind: ShapeKind; points: Point[] };

export const shapeNames: Record<ShapeKind, string> = {
  circle: '동그라미', triangle: '세모', square: '네모', diamond: '마름모',
};

export const shapeColors: Record<ShapeKind, string> = {
  circle: '#E93368', triangle: '#4358C6', square: '#A52BBA', diamond: '#00B7CA',
};

export const cellCenter = ({ row, col }: Cell): Point => ({ x: col * 100 + 50, y: row * 100 + 50 });

// The first board is the worked example; boards 2–4 are the three activities.
export const shapePuzzles: ShapePuzzle[] = [
  { number: 1, pairs: [
    { kind: 'circle', first: { row: 0, col: 1 }, second: { row: 2, col: 0 } },
    { kind: 'triangle', first: { row: 0, col: 2 }, second: { row: 2, col: 2 } },
    { kind: 'square', first: { row: 0, col: 3 }, second: { row: 4, col: 4 } },
    { kind: 'diamond', first: { row: 3, col: 2 }, second: { row: 4, col: 0 } },
  ] },
  { number: 2, pairs: [
    { kind: 'circle', first: { row: 1, col: 2 }, second: { row: 4, col: 0 } },
    { kind: 'triangle', first: { row: 1, col: 4 }, second: { row: 4, col: 1 } },
    { kind: 'square', first: { row: 0, col: 3 }, second: { row: 3, col: 3 } },
    { kind: 'diamond', first: { row: 2, col: 1 }, second: { row: 3, col: 2 } },
  ] },
  { number: 3, pairs: [
    { kind: 'circle', first: { row: 0, col: 0 }, second: { row: 4, col: 1 } },
    { kind: 'triangle', first: { row: 0, col: 2 }, second: { row: 1, col: 1 } },
    { kind: 'square', first: { row: 3, col: 3 }, second: { row: 4, col: 2 } },
    { kind: 'diamond', first: { row: 0, col: 3 }, second: { row: 1, col: 4 } },
  ] },
  { number: 4, pairs: [
    { kind: 'circle', first: { row: 1, col: 4 }, second: { row: 4, col: 4 } },
    { kind: 'triangle', first: { row: 2, col: 0 }, second: { row: 2, col: 2 } },
    { kind: 'square', first: { row: 3, col: 2 }, second: { row: 4, col: 1 } },
    { kind: 'diamond', first: { row: 0, col: 3 }, second: { row: 3, col: 3 } },
  ] },
];

const examplePath = (kind: ShapeKind, middle: Cell[]): ShapeConnection => {
  const pair = shapePuzzles[0].pairs.find(item => item.kind === kind)!;
  return { kind, points: [pair.first, ...middle, pair.second].map(cellCenter) };
};

export const exampleConnections: ShapeConnection[] = [
  examplePath('circle', [{ row: 0, col: 0 }]),
  examplePath('triangle', []),
  examplePath('square', [{ row: 4, col: 3 }]),
  examplePath('diamond', [{ row: 3, col: 0 }]),
];
