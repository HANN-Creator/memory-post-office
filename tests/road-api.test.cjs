const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
function client(fetch) {
  const cache = new Map();
  const apiPath = path.resolve(__dirname, '../src/services/api.ts');
  function load(file) {
    file = path.resolve(file);
    if (file === apiPath) return { API_URL: 'https://routing.example.test' };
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

test('a 100 second server wake-up can complete within the overall connection deadline', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let settled = false, serverReady = false;
  const api = client(async () => serverReady ? ready() : new Response('starting', { status: 503 }));
  const pending = api.checkRoadRouting(new AbortController().signal).then(() => { settled = true; });
  await flush();
  for (let seconds = 0; seconds < 98; seconds += 2) { t.mock.timers.tick(2000); await flush(); }
  assert.equal(settled, false);
  serverReady = true;
  t.mock.timers.tick(2000); await pending;
  assert.equal(settled, true);
});

test('a stuck mobile status connection is aborted and replaced without waiting two minutes', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let calls = 0, firstSignal;
  const api = client(async (_url, options) => {
    calls++;
    if (calls === 1) { firstSignal = options.signal; return new Promise(() => {}); }
    return ready();
  });
  const pending = api.checkRoadRouting(new AbortController().signal);
  await flush(); t.mock.timers.tick(10000); await flush();
  assert.equal(firstSignal.aborted, true);
  t.mock.timers.tick(2000); await pending;
  assert.equal(calls, 2);
});

test('an interrupted network connection is retried for status only', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let calls = 0;
  const api = client(async () => {
    if (++calls === 1) throw new TypeError('Network request failed');
    return ready();
  });
  const pending = api.checkRoadRouting(new AbortController().signal);
  await flush(); t.mock.timers.tick(2000); await pending;
  assert.equal(calls, 2);
});

test('a server that never answers fails visibly at the total deadline and stops retrying', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let calls = 0;
  const signals = [];
  const api = client((_url, options) => { calls++; signals.push(options.signal); return new Promise(() => {}); });
  const pending = assert.rejects(api.checkRoadRouting(new AbortController().signal), error =>
    error.code === 'NETWORK_ERROR' && error.message.includes('연결 대기 시간 초과'));
  for (let seconds = 0; seconds < 120; seconds += 2) { t.mock.timers.tick(2000); await flush(); }
  await pending;
  assert.ok(calls > 1);
  assert.ok(signals.every(signal => signal.aborted));
  const previousCalls = calls;
  t.mock.timers.tick(120000); await flush();
  assert.equal(calls, previousCalls);
});

test('a stalled response body is also bounded and can recover', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let calls = 0;
  const api = client(async () => ++calls === 1
    ? { ok: true, status: 200, headers: new Headers(), json: () => new Promise(() => {}) } : ready());
  const pending = api.checkRoadRouting(new AbortController().signal);
  await flush(); t.mock.timers.tick(10000); await flush();
  t.mock.timers.tick(2000); await pending;
  assert.equal(calls, 2);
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

test('explicit cancellation interrupts a stuck native request even if fetch ignores abort', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let calls = 0;
  const api = client(() => { calls++; return new Promise(() => {}); });
  const controller = new AbortController();
  const pending = assert.rejects(api.checkRoadRouting(controller.signal), error => error.name === 'AbortError');
  controller.abort(); await pending;
  t.mock.timers.tick(120000); await flush();
  assert.equal(calls, 1);
});

test('a reachable server without its provider configuration is not treated as a cold start', async () => {
  let calls = 0;
  const api = client(async () => { calls++; return new Response(JSON.stringify({ available: false, provider: 'tmap' })); });
  await assert.rejects(api.checkRoadRouting(new AbortController().signal), error => error.code === 'WALK_ROUTING_NOT_CONFIGURED');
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
