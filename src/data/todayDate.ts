export type DateField = 'year' | 'month' | 'day';
export type DateAnswer = Record<DateField, string>;

export function localDayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export function checkTodayDate(answer: DateAnswer, today: Date):
  | { status: 'incomplete' }
  | { status: 'correct' }
  | { status: 'incorrect'; fields: DateField[] } {
  const fields: DateField[] = ['year', 'month', 'day'];
  if (fields.some(field => !/^\d+$/.test(answer[field]))) return { status: 'incomplete' };
  const expected = { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() };
  const incorrect = fields.filter(field => Number(answer[field]) !== expected[field]);
  return incorrect.length ? { status: 'incorrect', fields: incorrect } : { status: 'correct' };
}
