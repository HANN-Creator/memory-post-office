import assert from 'node:assert/strict';
import test from 'node:test';
import { recognizeHandwrittenDigit } from '../src/utils/handwrittenDigit.ts';

function stroke(...coordinates) {
  const points = [];
  for (let index = 0; index < coordinates.length; index += 2)
    points.push({ x: coordinates[index], y: coordinates[index + 1] });
  return points;
}

test('reads common handwritten answers for worksheet 17', () => {
  assert.equal(recognizeHandwrittenDigit([stroke(85, 12, 29, 13, 28, 51, 57, 52, 81, 68, 70, 91, 38, 95, 22, 83)]), 5);
  assert.equal(recognizeHandwrittenDigit([stroke(20, 12, 91, 12, 45, 92)]), 7);
  assert.equal(recognizeHandwrittenDigit([stroke(69, 56, 42, 54, 22, 36, 29, 13, 55, 9, 78, 28, 73, 62, 53, 95)]), 9);
});

test('can distinguish a wrong answer and asks for confirmation on a tap', () => {
  assert.equal(recognizeHandwrittenDigit([stroke(74, 13, 40, 31, 20, 61, 31, 88, 59, 93, 78, 75, 65, 55, 40, 56, 24, 75)]), 6);
  assert.equal(recognizeHandwrittenDigit([stroke(50, 50, 52, 51)]), null);
});
