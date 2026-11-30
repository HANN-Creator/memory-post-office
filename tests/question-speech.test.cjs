const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const assert = require('node:assert/strict');
const test = require('node:test');
const { transpileModule, ModuleKind } = require('typescript');

const source = readFileSync(resolve(__dirname, '../src/data/questionSpeech.ts'), 'utf8');
const { outputText } = transpileModule(source, { compilerOptions: { module: ModuleKind.CommonJS } });
const speech = {};
new Function('exports', outputText)(speech);
const { normalizeQuestionSpeech, questionSpeech } = speech;

test('question numbers use Korean counting words and keep first/second wording intact', () => {
  assert.equal(normalizeQuestionSpeech('1번 점부터 7번 점까지 이으세요. 2번 보기. 100번. 8-1번. 1번째 줄.'),
    '일 번 점부터 칠 번 점까지 이으세요. 이 번 보기. 백 번. 팔 다시 일 번. 1번째 줄.');
});

test('reads math signs, blank boxes, and consonants aloud', () => {
  assert.equal(normalizeQuestionSpeech('①번 10 + 30 = □ + 20. ㄱ + ㅏ. 7 − 2.'),
    '일 번 10 더하기 30 는 빈칸 더하기 20. 기역 더하기 아. 7 빼기 2.');
  assert.equal(questionSpeech('문제입니다', '보기입니다.', undefined, '문제입니다'), '문제입니다. 보기입니다.');
});
