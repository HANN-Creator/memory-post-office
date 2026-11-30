const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { transpileModule, ModuleKind } = require('typescript');

// Run the actual TS modules with in-memory device adapters, without an emulator.
function load(name, dependencies, globals = {}) {
  const source = readFileSync(resolve(__dirname, '../src/features/sound', name), 'utf8');
  const code = transpileModule(source, { compilerOptions: { module: ModuleKind.CommonJS } }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', ...Object.keys(globals), code)(name => {
    if (!(name in dependencies)) throw new Error(`Unexpected import: ${name}`);
    return dependencies[name];
  }, module, module.exports, ...Object.values(globals));
  return module.exports;
}
const tick = () => new Promise(resolve => setImmediate(resolve));
function deferred() { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; }

function nativeFixture() {
  let allowed = true;
  const players = [];
  const mode = [];
  const module = load('engine.ts', {
    './catalog': { soundSources: { correct: 1, complete: 2, saved: 3, tap: 4 }, soundVolume: 0.5 },
    'expo-audio': {
      setAudioModeAsync: async options => { mode.push(options); },
      createAudioPlayer: () => {
        const player = { isLoaded: true, playing: false, plays: 0, seeks: [], removed: false,
          play() { this.playing = true; this.plays++; }, pause() { this.playing = false; },
          async seekTo(position) { this.seeks.push(position); }, remove() { this.removed = true; },
        };
        players.push(player); return player;
      },
    },
  });
  return { engine: module.createSoundEngine(() => allowed), players, mode, mute: () => { allowed = false; } };
}

test('repeated effects restart, never overlap, and release on dispose', async () => {
  const { engine, players, mode } = nativeFixture();
  assert.equal(await engine.play('correct'), true);
  assert.equal(await engine.play('correct'), true);
  assert.deepEqual(players[0].seeks, [0, 0]);
  assert.equal(await engine.play('complete'), true);
  assert.equal(players[0].playing, false);
  assert.equal(players[1].playing, true);
  assert.equal(mode[0].playsInSilentMode, false);
  assert.equal(mode[0].shouldPlayInBackground, false);
  engine.dispose();
  assert.ok(players.every(player => player.removed && !player.playing));
  assert.equal(await engine.play('saved'), false);
});

test('muting while seek is pending cancels the effect', async () => {
  const { engine, players, mute } = nativeFixture();
  const seek = deferred();
  players[0].seekTo = () => seek.promise;
  const pending = engine.play('correct');
  await tick(); mute(); engine.stop(); seek.resolve();
  assert.equal(await pending, false);
  assert.equal(players[0].plays, 0);
  engine.dispose();
});

test('a newer effect cancels an older pending effect', async () => {
  const { engine, players } = nativeFixture();
  const seek = deferred();
  players[0].seekTo = () => seek.promise;
  const pending = engine.play('correct');
  await tick();
  assert.equal(await engine.play('complete'), true);
  seek.resolve();
  assert.equal(await pending, false);
  assert.equal(players[0].plays, 0);
  engine.dispose();
});

test('touch sounds play without cutting off feedback and stop when muted', async () => {
  const { engine, players, mute } = nativeFixture();
  assert.equal(await engine.play('complete'), true);
  assert.equal(await engine.play('tap'), true);
  assert.equal(await engine.play('tap'), true);
  assert.equal(players[1].playing, true);
  assert.equal(players[3].plays, 2);
  mute();
  engine.stop();
  assert.equal(await engine.play('tap'), false);
  assert.ok(players.every(player => !player.playing));
  engine.dispose();
});

test('web plays one sound per pointer press and supports keyboard activation', async () => {
  const handlers = new Map();
  const playback = [];
  let enabled = true;
  const { createSoundEngine } = load('engine.web.ts', {
    './catalog': { soundSources: { tap: 'tap.wav' }, soundVolume: 0.5 },
    'expo-asset': { Asset: { fromModule: uri => ({ uri }) } },
  }, {
    document: {
      hidden: false,
      addEventListener: (name, handler) => handlers.set(name, handler),
      removeEventListener: name => handlers.delete(name),
    },
    fetch: async uri => ({ ok: true, arrayBuffer: async () => uri }),
    AudioContext: class {
      state = 'running';
      createGain() { return { gain: {}, connect() {}, disconnect() {} }; }
      async decodeAudioData(uri) { return uri; }
      createBufferSource() {
        return { connect() {}, disconnect() {}, start() { playback.push(this.buffer); }, stop() {} };
      }
      async close() {}
    },
  });
  const engine = createSoundEngine(() => enabled);
  handlers.get('pointerdown')({ button: 0 });
  handlers.get('click')({ detail: 1 });
  await tick();
  assert.deepEqual(playback, ['tap.wav']);
  handlers.get('click')({ detail: 0 });
  await tick();
  assert.deepEqual(playback, ['tap.wav', 'tap.wav']);
  enabled = false;
  handlers.get('pointerdown')({ button: 0 });
  await tick();
  assert.equal(playback.length, 2);
  engine.dispose();
  assert.equal(handlers.size, 0);
});

function settingsFixture(storage) {
  let onState;
  const calls = { plays: [], stops: 0, disposed: false };
  const engine = { play: async name => { calls.plays.push(name); return true; }, stop: () => { calls.stops++; }, dispose: () => { calls.disposed = true; } };
  const settings = load('sounds.ts', {
    react: { useSyncExternalStore: (_, snapshot) => snapshot() },
    'react-native': { AppState: { currentState: 'active', addEventListener: (_, callback) => { onState = callback; return { remove() {} }; } } },
    '@react-native-async-storage/async-storage': storage,
    './engine': { createSoundEngine: () => engine },
  });
  return { settings, calls, background: () => onState('background') };
}

test('saved mute is respected and no sound plays before preferences load', async () => {
  const saved = deferred();
  const { settings, calls } = settingsFixture({ getItem: () => saved.promise, setItem: async () => {} });
  const dispose = settings.startSounds();
  assert.equal(await settings.playSound('correct'), false);
  saved.resolve('false'); await tick();
  assert.equal(settings.useSoundSettings().enabled, false);
  assert.equal(await settings.playSound('complete'), false);
  assert.deepEqual(calls.plays, []);
  dispose();
});

test('rapid toggles persist in order and backgrounding stops sound', async () => {
  const writes = [];
  const firstWrite = deferred();
  const { settings, calls, background } = settingsFixture({
    getItem: async () => null,
    setItem: async (_, value) => { writes.push(value); if (writes.length === 1) await firstWrite.promise; },
  });
  const dispose = settings.startSounds(); await tick();
  settings.setSoundEnabled(false); settings.setSoundEnabled(true); settings.setSoundEnabled(false);
  await tick(); assert.deepEqual(writes, ['false']);
  firstWrite.resolve(); await tick(); assert.deepEqual(writes, ['false', 'true', 'false']);
  settings.setSoundEnabled(true);
  assert.equal(await settings.playSound('saved'), true);
  background();
  assert.equal(await settings.playSound('complete'), false);
  assert.ok(calls.stops >= 3);
  dispose(); assert.equal(calls.disposed, true);
});

test('storage failure is visible and does not stop activities or mute control', async () => {
  const { settings, calls } = settingsFixture({ getItem: async () => null, setItem: async () => { throw new Error('disk unavailable'); } });
  const dispose = settings.startSounds(); await tick();
  settings.setSoundEnabled(false); await tick();
  assert.equal(settings.useSoundSettings().enabled, false);
  assert.match(settings.useSoundSettings().message, /저장하지 못했어요/);
  assert.equal(await settings.playSound('correct'), false);
  assert.deepEqual(calls.plays, []);
  dispose();
});
