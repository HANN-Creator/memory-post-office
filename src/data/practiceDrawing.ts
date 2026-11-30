import type { Line, Point } from './practiceRounds';

type Stroke = readonly { x: number; y: number }[];

function distance(a: Point, b: Point) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function distanceToSegment(p: Point, a: Point, b: Point) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const length = dx * dx + dy * dy;
  const t = length ? Math.max(0, Math.min(1, ((p[0]-a[0])*dx + (p[1]-a[1])*dy) / length)) : 0;
  return distance(p, [a[0]+dx*t, a[1]+dy*t]);
}

function segments(path: readonly Point[]) {
  return path.slice(1).map((p, i) => [path[i], p] as const);
}

const sample = ([a, b]: readonly [Point, Point]) => [0, .25, .5, .75, 1].map((t): Point =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);

function follows(path: Point[], strokes: Point[][], tolerance: number, requireEnds: boolean) {
  const guide = segments(path), ink = strokes.flatMap(segments);
  if (!ink.length) return false;
  if (requireEnds && !strokes.some(s => {
    const a = s[0], b = s[s.length-1];
    return (distance(a,path[0]) < tolerance && distance(b,path[path.length-1]) < tolerance)
      || (distance(b,path[0]) < tolerance && distance(a,path[path.length-1]) < tolerance);
  })) return false;
  return guide.every(segment => sample(segment).every(p => ink.some(([a,b])=>distanceToSegment(p,a,b) < tolerance)))
    && ink.every(segment => sample(segment).every(p => guide.some(([a,b])=>distanceToSegment(p,a,b) < tolerance * 1.25)));
}

function traceFeedback(path: Point[], strokes: Point[][], tolerance: number) {
  if (follows(path, strokes, tolerance, false)) return 'correct';
  const edges = segments(path);
  const inside = strokes.flatMap(segments).every(ink =>
    sample(ink).every(point => edges.some(([a, b]) => distanceToSegment(point, a, b) < tolerance * 1.25)));
  return inside ? 'partial' : 'wrong';
}

function clockHandMatches([center, tip]: Point[], stroke: Point[]) {
  const first = stroke[0], last = stroke.at(-1)!;
  const start = distance(first, center) <= distance(last, center) ? first : last;
  const end = start === first ? last : first;
  const expectedLength = distance(center, tip);
  const length = distance(center, end);
  if (distance(start, center) > .085 || Math.abs(length - expectedLength) > .072) return false;
  const dot = (tip[0] - center[0]) * (end[0] - center[0]) + (tip[1] - center[1]) * (end[1] - center[1]);
  return dot / (expectedLength * length) >= Math.cos(Math.PI / 12)
    && stroke.every(point => distanceToSegment(point, center, end) < .065);
}

export function drawingFeedback(question: Line, rawStrokes: readonly Stroke[]): 'empty' | 'partial' | 'wrong' | 'correct' {
  const strokes = rawStrokes.filter(s=>s.length>1).map(s=>s.map(({x,y}):Point=>[x,y]));
  if (!strokes.length) return 'empty';
  if (question.kind === 'trace') return traceFeedback(question.paths[0], strokes, question.dotGrid ? .048 : .085);
  if (question.kind === 'maze' || !question.targets && question.kind === 'connect') {
    const path = question.paths[0];
    let correct: boolean;
    if (question.kind === 'maze') {
      correct = strokes.some(stroke => distance(stroke[0],path[0]) < .085 &&
        distance(stroke[stroke.length-1],path[path.length-1]) < .085 && follows(path,[stroke],.075,true));
    } else {
      correct = strokes.some(stroke => distance(stroke[0],path[0]) < .09 &&
        distance(stroke[stroke.length-1],path[path.length-1]) < .09 && follows(path,[stroke],.09,true));
    }
    return correct ? 'correct' : 'wrong';
  }
  const clock = question.kind === 'clock';
  const used = new Set<number>();
  for (const path of question.paths) {
    const match = strokes.findIndex((stroke,i)=>!used.has(i) && (
      !clock && question.prompt.includes('피해') ?
        distance(stroke[0],path[0]) < .12 && distance(stroke[stroke.length-1],path[1]) < .12
          && question.paths.filter(other=>other!==path).flat().every(target=>segments(stroke).every(([a,b])=>distanceToSegment(target,a,b) > .075)) :
        clock ? clockHandMatches(path, stroke) : follows(path, [stroke], .10, true)
    ));
    if (match >= 0) used.add(match);
  }
  if (used.size === question.paths.length && used.size === strokes.length) return 'correct';
  return used.size === strokes.length ? 'partial' : 'wrong';
}
