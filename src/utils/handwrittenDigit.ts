export type InkPoint = { x: number; y: number };

function path(...coordinates: number[]): InkPoint[] {
  const result: InkPoint[] = [];
  for (let index = 0; index < coordinates.length; index += 2)
    result.push({ x: coordinates[index], y: coordinates[index + 1] });
  return result;
}

// Simple digit shapes are bundled with the app so a written answer can be read offline.
// Each entry contains common one-stroke and multi-stroke ways to write the digit.
const digitShapes: Record<number, InkPoint[][][]> = {
  0: [
    [path(48, 5, 23, 11, 11, 31, 10, 64, 24, 88, 50, 96, 77, 86, 89, 62, 88, 32, 74, 11, 48, 5)],
  ],
  1: [
    [path(24, 28, 52, 5, 52, 94)],
    [path(50, 5, 50, 94), path(27, 94, 75, 94)],
  ],
  2: [
    [path(12, 29, 21, 12, 46, 5, 73, 13, 85, 34, 74, 53, 18, 94, 87, 94)],
    [path(15, 25, 32, 7, 64, 7, 85, 26, 78, 48, 13, 92, 87, 92)],
  ],
  3: [
    [path(15, 15, 49, 5, 79, 15, 84, 35, 55, 48, 83, 61, 81, 82, 51, 96, 14, 85)],
  ],
  4: [
    [path(66, 5, 15, 65, 85, 65), path(67, 5, 67, 96)],
    [path(65, 5, 65, 96), path(66, 8, 15, 64, 85, 64)],
  ],
  5: [
    [path(82, 7, 23, 7, 19, 46, 53, 43, 77, 52, 83, 72, 68, 92, 38, 96, 16, 84)],
    [path(80, 8, 21, 8, 19, 46, 64, 46, 84, 64, 74, 86, 42, 95, 17, 83)],
  ],
  6: [
    [path(78, 8, 42, 27, 19, 56, 23, 84, 48, 96, 76, 84, 77, 61, 56, 48, 31, 57, 21, 77)],
  ],
  7: [
    [path(13, 8, 87, 8, 35, 96)],
    [path(14, 8, 87, 8, 40, 96), path(38, 49, 69, 49)],
  ],
  8: [
    [path(49, 6, 25, 14, 25, 35, 50, 49, 77, 65, 73, 85, 50, 96, 23, 85, 21, 65, 50, 49, 76, 32, 72, 14, 49, 6)],
  ],
  9: [
    [path(70, 47, 47, 57, 22, 43, 20, 20, 41, 6, 69, 12, 80, 36, 77, 65, 54, 96)],
    [path(73, 48, 51, 56, 24, 44, 20, 22, 39, 7, 68, 12, 77, 36), path(77, 36, 73, 70, 54, 96)],
  ],
};

function sampled(strokes: readonly (readonly InkPoint[])[]): InkPoint[] {
  const points = strokes.flat();
  if (points.length < 2) return [];
  const minX = Math.min(...points.map(point => point.x));
  const maxX = Math.max(...points.map(point => point.x));
  const minY = Math.min(...points.map(point => point.y));
  const maxY = Math.max(...points.map(point => point.y));
  const scale = Math.max(maxX - minX, maxY - minY, 1);
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const output: InkPoint[] = [];
  for (const stroke of strokes) {
    if (stroke.length === 1) {
      output.push({ x: (stroke[0].x - centerX) / scale, y: (stroke[0].y - centerY) / scale });
      continue;
    }
    for (let index = 1; index < stroke.length; index++) {
      const a = stroke[index - 1];
      const b = stroke[index];
      const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / scale / 0.04));
      for (let step = 0; step < steps; step++) {
        const fraction = step / steps;
        output.push({
          x: (a.x + (b.x - a.x) * fraction - centerX) / scale,
          y: (a.y + (b.y - a.y) * fraction - centerY) / scale,
        });
      }
    }
    const last = stroke[stroke.length - 1];
    output.push({ x: (last.x - centerX) / scale, y: (last.y - centerY) / scale });
  }
  const stride = Math.max(1, Math.ceil(output.length / 180));
  return output.filter((_, index) => index % stride === 0);
}

function nearestDistance(source: readonly InkPoint[], target: readonly InkPoint[]) {
  let total = 0;
  for (const point of source) {
    let minimum = Infinity;
    for (const other of target) {
      const squared = (point.x - other.x) ** 2 + (point.y - other.y) ** 2;
      if (squared < minimum) minimum = squared;
    }
    total += Math.sqrt(minimum);
  }
  return total / source.length;
}

function distance(first: readonly InkPoint[], second: readonly InkPoint[]) {
  return (nearestDistance(first, second) + nearestDistance(second, first)) / 2;
}

const templates = Object.entries(digitShapes).flatMap(([digit, variants]) =>
  variants.map(variant => ({ digit: Number(digit), points: sampled(variant) })));

export function recognizeHandwrittenDigit(strokes: readonly (readonly InkPoint[])[]): number | null {
  const all = strokes.flat();
  if (all.length < 3) return null;
  const width = Math.max(...all.map(point => point.x)) - Math.min(...all.map(point => point.x));
  const height = Math.max(...all.map(point => point.y)) - Math.min(...all.map(point => point.y));
  if (Math.max(width, height) < 22) return null;
  const input = sampled(strokes);
  if (!input.length) return null;
  const bestByDigit = new Map<number, number>();
  for (const template of templates) {
    const score = distance(input, template.points);
    bestByDigit.set(template.digit, Math.min(bestByDigit.get(template.digit) ?? Infinity, score));
  }
  const ranked = [...bestByDigit.entries()].sort((a, b) => a[1] - b[1]);
  const [bestDigit, bestScore] = ranked[0];
  // Ambiguous writing is confirmed by a large number picker in the activity UI.
  if (bestScore > 0.145 || ranked[1][1] - bestScore < 0.013) return null;
  return bestDigit;
}
