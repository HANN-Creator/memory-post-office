const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
function client(fetch) {
  const cache = new Map();
  function load(file) {
    file = path.resolve(file);
    if (file.endsWith('/services/api.ts')) return { API_URL: 'https://routing.example.test' };
    if (cache.has(file)) return cache.get(file);
    const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    const module = { exports: {} };
    new Function('require', 'module', 'exports', 'fetch', source)(id => load(path.resolve(path.dirname(file), id + '.ts')), module, module.exports, fetch);
    cache.set(file, module.exports); return module.exports;
  }
  return load(path.join(__dirname, '../src/features/walk/roadRoutingApi.ts'));
}
const ready = () => new Response(JSON.stringify({ available: true, provider: 'tmap' }), { headers: { 'Content-Type': 'application/json' } });
const flush = () => new Promise(resolve => setImmediate(resolve));

test('a cloud cold start lasting over one minute can complete before the status deadline', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let settled = false;
  const api = client(() => new Promise(resolve => setTimeout(() => resolve(ready()), 70000)));
  const pending = api.checkRoadRouting(new AbortController().signal).then(() => { settled = true; });
  t.mock.timers.tick(60000); await flush();
  assert.equal(settled, false);
  t.mock.timers.tick(10000); await pending;
  assert.equal(settled, true);
});

test('HTML loading and temporary gateway responses are retried only for the status GET', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let calls = 0;
  const api = client(async (_url, options) => {
    assert.equal(options.method, 'GET');
    calls++;
    if (calls === 1) return new Response('starting', { headers: { 'Content-Type': 'text/html' } });
    if (calls === 2) return new Response('starting', { status: 503 });
    return ready();
  });
  const pending = api.checkRoadRouting(new AbortController().signal);
  await flush(); t.mock.timers.tick(2000); await flush();
  t.mock.timers.tick(2000); await pending;
  assert.equal(calls, 3);
});

test('leaving the screen cancels a cold start and prevents further retries', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let calls = 0;
  const api = client(async () => { calls++; return new Response('starting', { status: 503 }); });
  const controller = new AbortController();
  const pending = assert.rejects(api.checkRoadRouting(controller.signal), error => error.name === 'AbortError');
  await flush(); controller.abort(); await pending;
  t.mock.timers.tick(120000); await flush();
  assert.equal(calls, 1);
});

test('route POST failures are not retried and retain their short deadline', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let calls = 0;
  const api = client(async (_url, options) => {
    calls++; assert.equal(options.method, 'POST');
    return new Response(JSON.stringify({ code: 'WALK_PROVIDER_UNAVAILABLE' }), { status: 503, headers: { 'Content-Type': 'application/json' } });
  });
  await assert.rejects(api.fetchRoadLeg({}, new AbortController().signal));
  assert.equal(calls, 1);
  const stalled = client(() => new Promise(() => {}));
  const pending = assert.rejects(stalled.fetchRoadLeg({}, new AbortController().signal), error => error.code === 'NETWORK_ERROR');
  t.mock.timers.tick(12000); await pending;
});
