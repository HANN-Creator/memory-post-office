const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

const source = fs.readFileSync(require.resolve('../src/data/todayDate.ts'), 'utf8');
const javascript = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const moduleObject = { exports: {} };
new Function('exports', 'module', javascript)(moduleObject.exports, moduleObject);
const { checkTodayDate, localDayKey } = moduleObject.exports;

test('accepts the local date with or without leading zeroes', () => {
  const today = new Date(2028, 1, 29, 23, 59);
  assert.equal(checkTodayDate({ year: '2028', month: '02', day: '29' }, today).status, 'correct');
  assert.equal(checkTodayDate({ year: '2028', month: '2', day: '29' }, today).status, 'correct');
});

test('identifies incomplete and incorrect date fields without accepting them', () => {
  const today = new Date(2026, 10, 26);
  assert.equal(checkTodayDate({ year: '2026', month: '', day: '26' }, today).status, 'incomplete');
  assert.equal(checkTodayDate({ year: '2026', month: '1x', day: '26' }, today).status, 'incomplete');
  assert.deepEqual(checkTodayDate({ year: '2025', month: '11', day: '27' }, today), { status: 'incorrect', fields: ['year', 'day'] });
});

test('uses the new local date after midnight and at the year boundary', () => {
  const before = new Date(2026, 11, 31, 23, 59);
  const after = new Date(2027, 0, 1, 0, 0);
  assert.notEqual(localDayKey(before), localDayKey(after));
  assert.equal(checkTodayDate({ year: '2026', month: '12', day: '31' }, after).status, 'incorrect');
  assert.equal(checkTodayDate({ year: '2027', month: '1', day: '1' }, after).status, 'correct');
});
