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

function follows(path: Point[], strokes: Point[][], tolerance: number, requireEnds: boolean) {
  const guide = segments(path), ink = strokes.flatMap(segments);
  if (!ink.length) return false;
  if (requireEnds && !strokes.some(s => {
    const a = s[0], b = s[s.length-1];
    return (distance(a,path[0]) < tolerance && distance(b,path[path.length-1]) < tolerance)
      || (distance(b,path[0]) < tolerance && distance(a,path[path.length-1]) < tolerance);
  })) return false;
  const sample = ([a,b]: readonly [Point,Point]) => [0,.25,.5,.75,1].map((t): Point =>
    [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
  return guide.every(segment => sample(segment).every(p => ink.some(([a,b])=>distanceToSegment(p,a,b) < tolerance)))
    && ink.every(segment => sample(segment).every(p => guide.some(([a,b])=>distanceToSegment(p,a,b) < tolerance * 1.25)));
}

export function drawingFeedback(question: Line, rawStrokes: readonly Stroke[]): 'empty' | 'partial' | 'wrong' | 'correct' {
  const strokes = rawStrokes.filter(s=>s.length>1).map(s=>s.map(({x,y}):Point=>[x,y]));
  if (!strokes.length) return 'empty';
  if (question.kind === 'maze' || question.kind === 'trace' || !question.targets && question.kind === 'connect') {
    const path = question.paths[0];
    let correct: boolean;
    if (question.kind === 'maze') {
      correct = strokes.some(stroke => distance(stroke[0],path[0]) < .085 &&
        distance(stroke[stroke.length-1],path[path.length-1]) < .085 && follows(path,[stroke],.075,true));
    } else if (question.kind === 'connect') {
      correct = strokes.some(stroke => distance(stroke[0],path[0]) < .09 &&
        distance(stroke[stroke.length-1],path[path.length-1]) < .09 && follows(path,[stroke],.09,true));
    } else {
      correct = follows(path,strokes,.085,false);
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
        follows(path,[stroke],clock ? .085 : .10,true)
    ));
    if (match >= 0) used.add(match);
  }
  if (used.size === question.paths.length) return 'correct';
  return used.size === strokes.length ? 'partial' : 'wrong';
}
