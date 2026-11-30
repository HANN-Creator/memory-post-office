const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

require.extensions['.ts'] = (mod, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  mod._compile(outputText, filename);
};

const { numericChoices } = require('../src/data/numericChoices.ts');
const { sourceWorksheetTasks } = require('../src/data/sourceWorksheetTasks.ts');

test('every numeric worksheet answer has four distinct tappable choices', () => {
  for (const [source, task] of Object.entries(sourceWorksheetTasks)) {
    for (const [index, field] of (task.fields ?? []).entries()) {
      if (!field.numeric) continue;
      const options = numericChoices(field.answer, index + Number(source));
      assert.equal(options.length, 4, `${source} field ${index}`);
      assert.equal(new Set(options).size, 4, `${source} field ${index}`);
      assert.ok(options.includes(field.answer), `${source} field ${index}`);
    }
  }
});

test('number and date choices include one correct answer and three alternatives', () => {
  for (const answer of ['0', '1', '7', '16', '30', '5374', '4213542135', '6, 8', '1일, 2일']) {
    const options = numericChoices(answer, 3);
    assert.equal(options.length, 4, answer);
    assert.equal(new Set(options).size, 4, answer);
    assert.ok(options.includes(answer), answer);
  }
});
