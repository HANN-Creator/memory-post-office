const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { transpileModule, ModuleKind, ScriptTarget } = require('typescript');

function load(file, dependencies = {}) {
  const source = readFileSync(resolve(__dirname, '../src', file), 'utf8');
  const code = transpileModule(source, { compilerOptions: { module: ModuleKind.CommonJS, target: ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', code)(name => {
    if (!(name in dependencies)) throw new Error(`Unexpected import ${name}`);
    return dependencies[name];
  }, module, module.exports);
  return module.exports;
}
const deadline = load('utils/async.ts');
const controller = load('features/walk/mapController.ts');
const places = load('features/walk/places.ts');
const fix = { coords: { latitude: 37.8813, longitude: 127.7298, accuracy: 15 }, timestamp: 1792398000000 };

test('standalone Android without a configured key cannot mount the native map, while Expo Go and iOS retain maps', () => {
  for (const [platform, expoGo, configured, expected] of [
    ['android', false, false, false], ['android', false, undefined, false],
    ['android', false, 'true', false], ['android', false, true, true],
    ['android', true, false, true], ['ios', false, false, true], ['web', true, true, false],
  ]) {
    const { nativeMapsAvailable } = load('features/walk/mapAvailability.ts', {
      'react-native': { Platform: { OS: platform } },
      expo: { isRunningInExpoGo: () => expoGo },
      'expo-constants': { expoConfig: { extra: { maps: { androidConfigured: configured } } } },
    });
    assert.equal(nativeMapsAvailable, expected, `${platform}, Expo Go=${expoGo}, configured=${configured}`);
  }
});

test('Android external map links preserve the selected coordinates and open Google Maps', () => {
  const { api } = fixture({}, true, 'android');
  const link = new URL(api.mapWebUrl({ latitude: 37.881312, longitude: 127.729856 }));
  assert.equal(link.origin, 'https://www.google.com');
  assert.equal(link.pathname, '/maps/search/');
  assert.equal(link.searchParams.get('query'), '37.881312,127.729856');
  assert.equal(link.searchParams.get('api'), '1');
});

function fixture(overrides = {}, isDevice = true, platform = 'ios', timing = deadline) {
  const calls = [];
  const location = {
    Accuracy: { High: 4 },
    requestForegroundPermissionsAsync: async () => { calls.push('request'); return { status: 'granted' }; },
    getForegroundPermissionsAsync: async () => { calls.push('check'); return { status: 'granted' }; },
    hasServicesEnabledAsync: async () => true,
    getCurrentPositionAsync: async options => { calls.push(options); return fix; },
    getLastKnownPositionAsync: () => { throw new Error('Cached positions are forbidden'); },
    ...overrides,
  };
  return { calls, api: load('features/walk/mapLocation.ts', {
    'expo-location': location, 'expo-device': { isDevice }, 'react-native': { Platform: { OS: platform } }, '../../utils/async': timing,
  }) };
}

test('map preserves the OS coordinates and accuracy rather than the coarse weather grid', async () => {
  const { api, calls } = fixture();
  const result = await api.locateMapPosition(new AbortController().signal, true);
  assert.deepEqual(result, { ...fix.coords, timestamp: fix.timestamp, simulated: false });
  assert.deepEqual(calls, ['request', { accuracy: 4 }]);
  assert.equal(api.mapRegion(result).latitude, 37.8813);
  assert.equal(api.mapRegion(result).longitude, 127.7298);
});

test('opening the map only checks existing permission and does not prompt or locate if unavailable', async () => {
  let located = false;
  const { api, calls } = fixture({ getForegroundPermissionsAsync: async () => ({ status: 'undetermined' }), getCurrentPositionAsync: async () => { located = true; return fix; } });
  assert.equal(await api.locateMapPosition(new AbortController().signal, false), null);
  assert.equal(located, false);
  assert.equal(calls.includes('request'), false);
  const allowed = fixture();
  await allowed.api.locateMapPosition(new AbortController().signal, false);
  assert.deepEqual(allowed.calls, ['check', { accuracy: 4 }]);
});

test('permission refusal and disabled location services expose actionable settings errors without GPS', async () => {
  for (const overrides of [
    { requestForegroundPermissionsAsync: async () => ({ status: 'denied' }) },
    { hasServicesEnabledAsync: async () => false },
  ]) {
    const { api, calls } = fixture(overrides);
    await assert.rejects(api.locateMapPosition(new AbortController().signal, true), error => error.settings === true);
    assert.equal(calls.some(call => typeof call === 'object'), false);
  }
});

test('invalid coordinates and timestamps never produce a marker or fallback city', async () => {
  for (const [key, value] of [['latitude', NaN], ['latitude', 91], ['longitude', Infinity], ['longitude', -181]]) {
    const { api } = fixture({ getCurrentPositionAsync: async () => ({ ...fix, coords: { ...fix.coords, [key]: value } }) });
    await assert.rejects(api.locateMapPosition(new AbortController().signal, true));
  }
  const { api } = fixture({ getCurrentPositionAsync: async () => ({ ...fix, timestamp: 0 }) });
  await assert.rejects(api.locateMapPosition(new AbortController().signal, true));
});

test('simulator identification is separate from real devices and web', async () => {
  for (const [device, platform, simulated] of [[false, 'ios', true], [false, 'android', true], [true, 'ios', false], [false, 'web', false]]) {
    const { api } = fixture({}, device, platform);
    assert.equal((await api.locateMapPosition(new AbortController().signal, true)).simulated, simulated);
  }
});

test('poor accuracy widens the map viewport; missing accuracy is not invented', async () => {
  const { api } = fixture({ getCurrentPositionAsync: async () => ({ ...fix, coords: { ...fix.coords, accuracy: null } }) });
  const normal = await api.locateMapPosition(new AbortController().signal, true);
  assert.equal(normal.accuracy, null);
  assert.ok(api.mapRegion({ ...normal, accuracy: 2000 }).latitudeDelta > api.mapRegion(normal).latitudeDelta);
  assert.ok(api.mapRegion({ ...normal, latitude: 90, accuracy: 100000 }).longitudeDelta <= 20);
  const url = new URL(api.mapWebUrl(normal));
  assert.equal(url.origin, 'https://maps.apple.com');
  assert.equal(url.pathname, '/frame');
  assert.equal(url.searchParams.get('center'), '37.8813,127.7298');
});

test('stalled native location is bounded and a cancelled request never starts GPS', async () => {
  const timing = { withDeadline: (task, signal) => deadline.withDeadline(task, signal, 5) };
  const stalled = fixture({ getCurrentPositionAsync: () => new Promise(() => {}) }, true, 'ios', timing);
  await assert.rejects(stalled.api.locateMapPosition(new AbortController().signal, true));
  const cancelled = fixture(); const stop = new AbortController(); stop.abort();
  await assert.rejects(cancelled.api.locateMapPosition(stop.signal, true));
  assert.deepEqual(cancelled.calls, []);
});

test('controller suppresses duplicate location requests and erases old markers on refresh failure', async () => {
  let finish; let fail = false; let calls = 0;
  const map = controller.createMapController(async () => {
    calls++;
    if (fail) throw Object.assign(new Error('위치 권한이 필요해요'), { settings: true });
    return new Promise(resolve => { finish = resolve; });
  });
  const first = map.refresh();
  await map.refresh(); assert.equal(calls, 1);
  finish(fix.coords); await first;
  assert.deepEqual(map.getSnapshot().position, fix.coords);
  fail = true; const second = map.refresh();
  assert.equal(map.getSnapshot().position, null);
  await second;
  assert.equal(map.getSnapshot().position, null);
  assert.equal(map.getSnapshot().settings, true);
  assert.match(map.getSnapshot().error, /권한/);
});

test('late native results cannot overwrite a cancelled request or a newer map position', async () => {
  const requests = [];
  const map = controller.createMapController((signal, permission) => new Promise(resolve => requests.push({ signal, permission, resolve })));
  const first = map.refresh(false); map.cancel();
  assert.equal(requests[0].signal.aborted, true);
  const second = map.refresh(true);
  requests[1].resolve(fix.coords); await second;
  requests[0].resolve({ latitude: 0, longitude: 0 }); await first;
  assert.deepEqual(map.getSnapshot().position, fix.coords);
  assert.deepEqual(requests.map(request => request.permission), [false, true]);
});

test('a destination requires an explicit valid map point and a nonblank name, preserving exact coordinates', () => {
  for (const coordinate of [null, {}, { latitude: NaN, longitude: 127 }, { latitude: 91, longitude: 127 }, { latitude: 37, longitude: -181 }]) {
    assert.throws(() => places.makeWalkPlace('p1', '벤치', coordinate));
  }
  for (const name of ['', '   ', '가'.repeat(31)]) assert.throws(() => places.makeWalkPlace('p1', name, fix.coords));
  assert.deepEqual(places.makeWalkPlace('p1', '  나무 아래 벤치  ', fix.coords), {
    id: 'p1', name: '나무 아래 벤치', latitude: 37.8813, longitude: 127.7298, kind: 'visit',
  });
});

function placeFixture(raw = null) {
  let saved = raw; let id = 0;
  const storage = { getItem: async () => saved, setItem: async (_key, value) => { saved = value; } };
  return { storage, store: places.createPlacesStore(storage, () => `place-${++id}`), saved: () => saved };
}

test('creating and reopening places preserves user names and selected pins, without GPS metadata', async () => {
  const { store, storage, saved } = placeFixture();
  await store.load();
  assert.deepEqual(store.getSnapshot().places, []);
  const point = { latitude: 37.8824567, longitude: 127.7301234 };
  await store.add('강변 벤치', point);
  const reopened = places.createPlacesStore(storage, () => 'next');
  await reopened.load();
  assert.deepEqual(reopened.getSnapshot().places, [{ id: 'place-1', name: '강변 벤치', ...point, kind: 'visit' }]);
  assert.equal(saved().includes('accuracy'), false);
  assert.equal(saved().includes('timestamp'), false);
});

test('adding before hydration and concurrent writes preserve existing and newly created places', async () => {
  const original = { id: 'old', name: '전에 고른 곳', latitude: 37, longitude: 128 };
  const { store } = placeFixture(JSON.stringify([original]));
  await Promise.all([store.add('첫 번째 장소', fix.coords), store.add('두 번째 장소', { latitude: 38, longitude: 128 })]);
  assert.deepEqual(store.getSnapshot().places.map(place => place.name), ['전에 고른 곳', '첫 번째 장소', '두 번째 장소']);
  await Promise.all([store.remove('old'), store.add('세 번째 장소', fix.coords)]);
  assert.deepEqual(store.getSnapshot().places.map(place => place.name), ['첫 번째 장소', '두 번째 장소', '세 번째 장소']);
});

test('failed writes leave the saved list intact and allow retry; successful deletion survives reopening', async () => {
  const { store, storage } = placeFixture();
  const first = await store.add('내 장소', fix.coords);
  const write = storage.setItem;
  storage.setItem = async () => { throw new Error('disk full'); };
  await assert.rejects(store.add('저장 실패', fix.coords), /저장하지 못/);
  await assert.rejects(store.remove(first.id), /저장하지 못/);
  assert.deepEqual(store.getSnapshot().places.map(place => place.name), ['내 장소']);
  storage.setItem = write;
  await store.remove(first.id);
  const reopened = places.createPlacesStore(storage, () => 'next');
  await reopened.load();
  assert.deepEqual(reopened.getSnapshot().places, []);
});

test('read failures and corrupt data never overwrite saved places, and loading can be retried', async () => {
  const { store, storage, saved } = placeFixture('not-json');
  await assert.rejects(store.add('새 장소', fix.coords), /불러오지 못/);
  assert.equal(saved(), 'not-json');
  assert.equal(store.getSnapshot().loading, false);
  assert.match(store.getSnapshot().error, /불러오지 못/);
  const read = storage.getItem;
  storage.getItem = async () => { throw new Error('storage offline'); };
  await assert.rejects(store.load());
  await storage.setItem('unused', '[]'); storage.getItem = read;
  await store.load();
  assert.equal(store.getSnapshot().error, '');
  await store.add('복구 후 추가', fix.coords);
  assert.equal(store.getSnapshot().places.length, 1);
});

test('malformed saved records and duplicate IDs cannot add invalid map markers', async () => {
  const good = { id: 'valid', name: '벤치', latitude: 37.88, longitude: 127.73 };
  const { store } = placeFixture(JSON.stringify([null, { ...good, latitude: 95 }, { ...good, name: ' ' }, good, { ...good, name: '중복' }]));
  await store.load();
  assert.deepEqual(store.getSnapshot().places, [{ ...good, kind: 'visit' }]);
});

test('existing destination records survive adding avoidance pins and reopening storage', async () => {
  const original = { id: 'old', name: '강변 벤치', latitude: 37.8812345, longitude: 127.7298765 };
  const { store, storage } = placeFixture(JSON.stringify([original]));
  const avoid = await store.add('가파른 계단길', { latitude: 37.8845678, longitude: 127.7312345 }, 'avoid');
  const reopened = places.createPlacesStore(storage, () => 'next');
  await reopened.load();
  assert.deepEqual(reopened.getSnapshot().places, [{ ...original, kind: 'visit' }, avoid]);
  assert.equal(avoid.kind, 'avoid');
});

test('same-named destinations and avoidance pins stay independent through creation, deletion and reload', async () => {
  const { store, storage } = placeFixture();
  const point = { latitude: 37.88, longitude: 127.73 };
  const [visit, avoid] = await Promise.all([store.add('동네 입구', point, 'visit'), store.add('동네 입구', point, 'avoid')]);
  assert.notEqual(visit.id, avoid.id);
  assert.equal(store.getSnapshot().places.filter(place => place.kind === 'visit').length, 1);
  assert.equal(store.getSnapshot().places.filter(place => place.kind === 'avoid').length, 1);
  await store.remove(avoid.id);
  const reopened = places.createPlacesStore(storage, () => 'next');
  await reopened.load();
  assert.deepEqual(reopened.getSnapshot().places, [visit]);
});

test('avoidance pins have the same coordinate and name requirements and reject unknown kinds', async () => {
  assert.throws(() => places.makeWalkPlace('a1', '계단', null, 'avoid'));
  assert.throws(() => places.makeWalkPlace('a1', '  ', fix.coords, 'avoid'));
  assert.throws(() => places.makeWalkPlace('a1', '계단', fix.coords, 'unknown'));
  const { store } = placeFixture(JSON.stringify([
    { id: 'unknown', name: '알 수 없는 종류', latitude: 37, longitude: 127, kind: 'unknown' },
    { id: 'avoid', name: '계단', latitude: 37, longitude: 127, kind: 'avoid' },
  ]));
  await store.load();
  assert.deepEqual(store.getSnapshot().places.map(place => [place.id, place.kind]), [['avoid', 'avoid']]);
});
