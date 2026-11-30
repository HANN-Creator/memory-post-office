function shuffle<T>(items: T[], seed: number): T[] {
  const output = [...items];
  let state = (seed + 1) >>> 0;
  for (let index = output.length - 1; index > 0; index--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const other = state % (index + 1);
    [output[index], output[other]] = [output[other], output[index]];
  }
  return output;
}

export function numericChoices(answer: string | number, seed = 0): string[] {
  const value = String(answer).trim();
  if (/^\d{1,3}$/.test(value)) {
    const target = Number(value);
    const alternatives = [target - 2, target - 1, target + 1, target + 2, target + 3]
      .filter(number => number >= 0).map(String);
    return shuffle([value, ...shuffle(alternatives, seed).slice(0, 3)], seed + 17);
  }
  const pair = value.match(/^(\d+)(일)?\s*,\s*(\d+)(일)?$/);
  if (pair) {
    const firstDay = Number(pair[1]);
    const secondDay = Number(pair[3]);
    const suffix = pair[2] || pair[4] ? '일' : '';
    const nearby = Array.from({ length: 7 }, (_, index) => Math.min(31, Math.max(1, firstDay - 2 + index)));
    const alternatives = [...new Set(nearby.flatMap((first, index) => nearby.slice(index + 1)
      .filter(second => first < second && (first !== firstDay || second !== secondDay))
      .map(second => `${first}${suffix}, ${second}${suffix}`)))];
    return shuffle([value, ...shuffle(alternatives, seed).slice(0, 3)], seed + 17);
  }
  if (/^\d{4,}$/.test(value)) {
    const alternatives = [1, 2, 3].map((offset) => {
      const position = (seed + offset - 1) % value.length;
      const digit = (Number(value[position]) + offset) % 10;
      return `${value.slice(0, position)}${digit}${value.slice(position + 1)}`;
    });
    return shuffle([value, ...alternatives], seed + 17);
  }
  return [value];
}
