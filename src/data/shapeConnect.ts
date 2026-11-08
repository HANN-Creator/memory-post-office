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

export const pointCell = ({ x, y }: Point): Cell => ({
  row: Math.min(4, Math.floor(y / 100)),
  col: Math.min(4, Math.floor(x / 100)),
});

// Follow the grid boundaries crossed by one finger movement. Every returned
// step changes only a row or a column, so a diagonal swipe never draws a
// diagonal line across the worksheet.
export function cellsAlongMove(from: Point, to: Point): Cell[] {
  const start = pointCell(from);
  const end = pointCell(to);
  let { row, col } = start;
  const cells: Cell[] = [];
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const stepX = Math.sign(dx);
  const stepY = Math.sign(dy);
  const intervalX = stepX ? 100 / Math.abs(dx) : Infinity;
  const intervalY = stepY ? 100 / Math.abs(dy) : Infinity;
  let nextX = stepX ? ((stepX > 0 ? (col + 1) * 100 : col * 100) - from.x) / dx : Infinity;
  let nextY = stepY ? ((stepY > 0 ? (row + 1) * 100 : row * 100) - from.y) / dy : Infinity;

  while (row !== end.row || col !== end.col) {
    if (col !== end.col && (row === end.row || nextX <= nextY)) {
      col += stepX;
      nextX += intervalX;
    } else {
      row += stepY;
      nextY += intervalY;
    }
    cells.push({ row, col });
  }
  return cells;
}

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
