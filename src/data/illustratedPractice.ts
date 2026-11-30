export type BoardPoint = { x: number; y: number };
export type WallMaze = { cells: string[]; start: BoardPoint; goal: BoardPoint };
export type TreeRow = { tree: number; shadows: readonly number[] };
export type ShapeCell = `${'diamond' | 'star' | 'heart' | 'circle' | 'triangle' | 'square'}:${'blue' | 'orange' | 'purple' | 'red' | 'green' | 'yellow'}:${'s' | 'l'}`;
export type ShapePair = { left: ShapeCell[]; right: ShapeCell[] };
export type WordMaze = {
  nodes: (BoardPoint & { syllable: string })[];
  edges: readonly (readonly [number, number])[];
  solution: readonly number[];
  sentence: string;
};
export type Scramble = <T>(items: readonly T[], seed: number) => T[];
export type SceneVariant = '88' | '95' | '100';

const sceneDetails = { '88': [9, 5], '95': [9, 5], '100': [13, 10] } as const;

export function scenePractice(variant: SceneVariant, number: number) {
  const [available, required] = sceneDetails[variant];
  const combinations: number[][] = [];
  const select = (chosen: number[], next: number) => {
    if (chosen.length === required) {
      combinations.push(chosen);
      return;
    }
    for (let index = next; index <= available - required + chosen.length; index++)
      select([...chosen, index], index + 1);
  };
  select([], 0);
  return combinations[1 + (number * 37 + 11) % (combinations.length - 1)];
}

export function dotPractice(seed: number, shuffle: Scramble): BoardPoint[][] {
  const points = Array.from({ length: 16 }, (_, index) => ({
    x: 77 + (index % 4) * 148,
    y: 77 + Math.floor(index / 4) * 148,
  }));
  return Array.from({ length: 3 }, (_, panel) => {
    const order = shuffle(points, seed + panel * 197);
    const extend = (line: BoardPoint[]): BoardPoint[] | undefined => {
      if (line.length === 7) return line;
      const start = line.at(-1)!;
      for (const end of shuffle(order, seed + panel * 197 + line.length * 17)) {
        if (line.includes(end)) continue;
        const dx = end.x - start.x, dy = end.y - start.y;
        const clear = points.every(other => {
          if (other === start || other === end) return true;
          const t = Math.max(0, Math.min(1, ((other.x - start.x) * dx + (other.y - start.y) * dy) / (dx * dx + dy * dy)));
          return Math.hypot(other.x - start.x - dx * t, other.y - start.y - dy * t) > 48;
        });
        if (!clear) continue;
        const route = extend([...line, end]);
        if (route) return route;
      }
    };
    return extend([order[0]])!;
  });
}

export function mazePractice(seed: number, shuffle: Scramble): WallMaze[] {
  return Array.from({ length: 4 }, (_, panel) => {
    const grid = Array.from({ length: 7 }, () => Array<string>(7).fill('#'));
    const start = [0, panel % 2 === 0 ? 0 : 6];
    const goal = [6, panel < 2 ? 6 : 0];
    const visit = (x: number, y: number) => {
      grid[y][x] = '.';
      const neighbors = shuffle([[2, 0], [0, 2], [-2, 0], [0, -2]], seed + panel * 223 + x * 29 + y * 31);
      for (const [dx, dy] of neighbors) {
        const nx = x + dx;
        const ny = y + dy;
        if (grid[ny]?.[nx] !== '#') continue;
        grid[y + dy / 2][x + dx / 2] = '.';
        visit(nx, ny);
      }
    };
    visit(start[0], start[1]);
    return {
      cells: grid.map(row => row.join('')),
      start: { x: 30 + start[0] * 40, y: 30 + start[1] * 40 },
      goal: { x: 30 + goal[0] * 40, y: 30 + goal[1] * 40 },
    };
  });
}

export function treePractice(seed: number, shuffle: Scramble): TreeRow[] {
  const kinds = Array.from({ length: 12 }, (_, index) => index);
  return shuffle(kinds, seed).slice(0, 5).map((tree, index) => ({
    tree,
    shadows: shuffle([tree, ...shuffle(kinds.filter(kind => kind !== tree), seed + index * 37).slice(0, 3)], seed + index * 139),
  }));
}

export function shapeDifferencePractice(seed: number, shuffle: Scramble): ShapePair[] {
  const shapes = ['diamond', 'star', 'heart', 'circle', 'triangle', 'square'] as const;
  const hues = ['blue', 'orange', 'purple', 'red', 'green', 'yellow'] as const;
  const sizes = ['s', 'l'] as const;
  const bank = shapes.flatMap(shape => hues.flatMap(hue => sizes.map((size): ShapeCell => `${shape}:${hue}:${size}`)));
  return [seed, seed + 113].map(key => {
    const left = shuffle(bank, key).slice(0, 25);
    const positions = new Map(shuffle(left.map((_, index) => index), key + 67).slice(0, 9).map((index, offset) => [index, offset % 3]));
    const right = left.map((cell, index) => {
      const dimension = positions.get(index);
      if (dimension === undefined) return cell;
      const [shape, hue, size] = cell.split(':');
      const options = bank.filter(candidate => {
        const [nextShape, nextHue, nextSize] = candidate.split(':');
        if (dimension === 0) return nextShape !== shape && nextHue === hue && nextSize === size;
        if (dimension === 1) return nextShape === shape && nextHue !== hue && nextSize === size;
        return nextShape === shape && nextHue === hue && nextSize !== size;
      });
      return shuffle(options, key + index * 17)[0];
    });
    return { left, right };
  });
}

const sentences = [
  '가는 말이 고와야 오는 말이 곱다.', '소 잃고 외양간 고친다.', '낮말은 새가 듣고 밤말은 쥐가 듣는다.',
  '티끌 모아 태산.', '돌다리도 두들겨 보고 건너라.', '원숭이도 나무에서 떨어진다.',
  '아니 땐 굴뚝에 연기 나랴.', '윗물이 맑아야 아랫물이 맑다.', '세 살 버릇 여든까지 간다.',
  '시작이 반이다.', '백지장도 맞들면 낫다.', '가는 날이 장날이다.',
] as const;

export function wordMazePractice(number: number, seed: number, shuffle: Scramble): WordMaze {
  const sentence = sentences[(number - 1) % sentences.length];
  const letters = [...sentence.replace(/[ .]/g, '')];
  const rows = [0, 1, 2, 3];
  const reverse = Math.floor((number - 1) / sentences.length) % 2;
  const ordered = rows.flatMap(row => rows.map(col => row * 4 + ((row + reverse) % 2 ? 3 - col : col)));
  const solution = ordered.slice(0, letters.length);
  const filler = shuffle([...new Set('강하늘마음사람바다노래별꽃바람구름학교웃음감사건강친구')].filter(letter => !letters.includes(letter)), seed);
  const nodes = rows.flatMap(row => rows.map(col => {
    const index = row * 4 + col;
    return { x: 43 + col * 91, y: 98 + row * 145, syllable: letters[solution.indexOf(index)] ?? filler[index] };
  }));
  const edges = nodes.flatMap((_, index): [number, number][] => [
    ...(index % 4 < 3 ? [[index, index + 1] as [number, number]] : []),
    ...(index < 12 ? [[index, index + 4] as [number, number]] : []),
  ]);
  return { sentence, nodes, edges, solution };
}
