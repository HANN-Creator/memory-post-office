const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function createApi() {
  const source = fs.readFileSync(require.resolve('../src/services/api.ts'), 'utf8');
  const javascript = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const timers = new Map();
  let now = 0;
  let nextId = 1;
  let complete;
  const exports = {};
  const context = {
    exports, process: { env: {} }, AbortController,
    require(name) {
      if (name === 'react-native') return { Platform: { OS: 'android' } };
      if (name === './session') return { getSession: () => null, setSession: () => {} };
      throw new Error(`Unexpected dependency ${name}`);
    },
    setTimeout(fn, ms) { const id = nextId++; timers.set(id, { fn, at: now + ms }); return id; },
    clearTimeout(id) { timers.delete(id); },
    fetch(_url, { signal }) {
      return new Promise((resolve, reject) => {
        complete = () => resolve({ ok: true, status: 200, json: async () => ({ ok: true }) });
        signal.addEventListener('abort', () => reject(new Error('aborted')));
      });
    },
  };
  vm.runInNewContext(javascript, context);
  return {
    ...exports,
    complete: () => complete(),
    advance(ms) {
      now += ms;
      for (const [id, timer] of timers) if (timer.at <= now) { timers.delete(id); timer.fn(); }
    },
  };
}

test('login can wait beyond 20 seconds for a sleeping server', async () => {
  const service = createApi();
  const result = service.api('/auth/kakao/start', { authenticated: false, timeoutMs: service.API_COLD_START_TIMEOUT_MS });
  service.advance(20_000);
  service.complete();
  assert.equal((await result).ok, true);
});

test('ordinary requests still time out and report connection failures', async () => {
  const service = createApi();
  const result = service.api('/test', { authenticated: false });
  service.advance(20_000);
  await assert.rejects(result, error => error.code === 'NETWORK_ERROR');
});
