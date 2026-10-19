const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { transpileModule, ModuleKind, ScriptTarget } = require('typescript');

// Exercise the actual TS modules with HTTP and device-location adapters.
function load(file, dependencies = {}, fetcher = globalThis.fetch) {
  const source = readFileSync(resolve(__dirname, '../src/features/weather', file), 'utf8');
  const code = transpileModule(source, { compilerOptions: { module: ModuleKind.CommonJS, target: ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', 'fetch', code)(name => {
    if (name === '../../utils/async') return load('../../utils/async.ts');
    if (!(name in dependencies)) throw new Error(`Unexpected import: ${name}`);
    return dependencies[name];
  }, module, module.exports, fetcher);
  return module.exports;
}
const weather = load('weather.ts');
const scenes = load('scene.ts', { '../../../assets/images/weather/palette.json': require('../assets/images/weather/palette.json') });
const regionNames = load('regionName.ts');
const regionAddress = { region: '강원특별자치도', subregion: '춘천시', city: '춘천시', district: '소양동' };
const regionLabel = '강원특별자치도 춘천시 소양동';
const samplePlace = weather.nearbyWeatherPlace(37.8813, 127.7298); // Public Chuncheon test coordinates.
const sample = () => ({
  utc_offset_seconds: 32400,
  current_units: { temperature_2m: '°C', time: 'unixtime' },
  current: { temperature_2m: 16.9, weather_code: 1, is_day: 1, time: Date.UTC(2026, 9, 18, 23, 30) / 1000 },
});

test('current API temperature and weather are used, with the selected area time zone', () => {
  const result = weather.parseWeather(sample());
  assert.equal(result.temperature, 17);
  assert.equal(result.description, '대체로 맑음');
  assert.equal(result.isDay, true);
  assert.equal(weather.weatherTimeLabel(result), '10/19 08:30');
  assert.equal(weather.weatherTimeLabel({ ...result, utcOffsetSeconds: -25200 }), '10/18 16:30');
});

test('missing values, wrong units and malformed weather responses never become sunny/zero-degree readings', () => {
  for (const invalid of [null, {}, { error: true }, 'unavailable']) assert.throws(() => weather.parseWeather(invalid));
  for (const key of ['temperature_2m', 'weather_code', 'time', 'is_day']) {
    for (const invalid of [null, undefined, '1', NaN, Infinity]) {
      const data = sample(); data.current[key] = invalid;
      assert.throws(() => weather.parseWeather(data), `${key}: ${invalid}`);
    }
  }
  const fahrenheit = sample(); fahrenheit.current_units.temperature_2m = '°F';
  assert.throws(() => weather.parseWeather(fahrenheit));
  const invalidDay = sample(); invalidDay.current.is_day = 2;
  assert.throws(() => weather.parseWeather(invalidDay));
  const freezing = sample(); freezing.current.temperature_2m = -7.6;
  assert.equal(weather.parseWeather(freezing).temperature, -8);
});

test('all documented WMO conditions and day/night have appropriate icons; unknown codes stay unknown', () => {
  const groups = { cloud: [2, 3], fog: [45, 48], rain: [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82], snow: [71, 73, 75, 77, 85, 86], storm: [95, 96, 97, 99] };
  for (const [icon, codes] of Object.entries(groups)) for (const code of codes) assert.equal(weather.describeWeather(code, true).icon, icon);
  for (const code of [0, 1]) {
    assert.equal(weather.describeWeather(code, true).icon, 'sun');
    assert.equal(weather.describeWeather(code, false).icon, 'moon');
  }
  assert.equal(weather.describeWeather(999, true).icon, 'unknown');
});

test('API conditions select all seven backgrounds, including clear nights and precipitation at night', () => {
  const cases = [[0, 'sun'], [3, 'cloud'], [45, 'fog'], [61, 'rain'], [75, 'snow'], [95, 'storm']];
  for (const [code, kind] of cases) {
    const payload = sample(); payload.current.weather_code = code;
    const daytime = scenes.weatherScene(weather.parseWeather(payload));
    assert.equal(daytime.kind, kind);
    assert.equal(daytime.shadeOpacity, 0);
    payload.current.is_day = 0;
    const reading = weather.parseWeather(payload);
    assert.equal(reading.isDay, false);
    const nighttime = scenes.weatherScene(reading);
    assert.equal(nighttime.kind, kind === 'sun' ? 'moon' : kind);
    assert.equal(nighttime.statusBar, 'light');
    assert.equal(nighttime.shadeOpacity > 0, kind !== 'sun');
    assert.notEqual(nighttime.backgroundColor, daytime.backgroundColor);
  }
});

test('missing or unknown weather uses a neutral background without suggesting sunshine or precipitation', () => {
  assert.equal(scenes.weatherScene(null).kind, 'neutral');
  assert.equal(scenes.weatherScene(null).statusBar, 'dark');
  const payload = sample(); payload.current.weather_code = 999;
  assert.equal(scenes.weatherScene(weather.parseWeather(payload)).kind, 'neutral');
});

test('request goes directly to Open-Meteo with explicit Celsius/current fields and no account token', async () => {
  let request;
  const client = load('weather.ts', {}, async (url, options) => {
    request = { url: new URL(url), options };
    return { ok: true, json: async () => sample() };
  });
  assert.equal((await client.fetchWeather(samplePlace)).temperature, 17);
  assert.equal(request.url.origin, 'https://api.open-meteo.com');
  assert.equal(request.url.searchParams.get('latitude'), '37.9');
  assert.equal(request.url.searchParams.get('current'), 'temperature_2m,weather_code,is_day');
  assert.equal(request.url.searchParams.get('temperature_unit'), 'celsius');
  assert.equal(request.options.headers, undefined);
});

test('HTTP failure, invalid JSON and offline requests reject instead of substituting sample weather', async () => {
  for (const fetcher of [
    async () => ({ ok: false, status: 429, json: async () => sample() }),
    async () => ({ ok: true, json: async () => { throw new SyntaxError('invalid JSON'); } }),
    async () => { throw new TypeError('Network request failed'); },
  ]) {
    const client = load('weather.ts', {}, fetcher);
    await assert.rejects(client.fetchWeather(samplePlace));
  }
});

test('stalled operations are bounded even if an adapter ignores abort', async () => {
  let requestSignal;
  await assert.rejects(weather.withDeadline(signal => {
    requestSignal = signal;
    return new Promise(() => {});
  }, undefined, 10), /응답이 늦어지고/);
  assert.equal(requestSignal.aborted, true);
});

test('cancellation aborts in-flight weather, and pre-cancelled requests never call HTTP', async () => {
  let calls = 0; let requestSignal;
  const client = load('weather.ts', {}, async (_, options) => {
    calls++; requestSignal = options.signal;
    return new Promise(() => {});
  });
  const controller = new AbortController();
  const pending = client.fetchWeather(samplePlace, controller.signal);
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
  assert.equal(requestSignal.aborted, true);
  await assert.rejects(client.fetchWeather(samplePlace, controller.signal), { name: 'AbortError' });
  assert.equal(calls, 1);
});

test('device coordinates are rounded before use, and invalid coordinates are rejected', () => {
  const place = weather.nearbyWeatherPlace(37.566535, 126.977969);
  assert.equal(place.latitude, 37.6);
  assert.equal(place.longitude, 127);
  assert.equal(weather.nearbyWeatherPlace(-33.86882, 151.20929).latitude, -33.9);
  for (const coords of [[NaN, 0], [91, 0], [0, 181]]) assert.throws(() => weather.nearbyWeatherPlace(...coords));
});

function locationFixture(overrides = {}, isDevice = true, platform = 'ios', weatherAdapter = weather) {
  const calls = [];
  const geocoded = [];
  const device = {
    Accuracy: { Balanced: 3 },
    requestForegroundPermissionsAsync: async () => { calls.push('permission'); return { status: 'granted' }; },
    getForegroundPermissionsAsync: async () => { calls.push('permission-check'); return { status: 'granted' }; },
    hasServicesEnabledAsync: async () => true,
    getLastKnownPositionAsync: async () => { throw new Error('Stale location must not be used'); },
    reverseGeocodeAsync: async coords => { geocoded.push(coords); return [regionAddress]; },
    getCurrentPositionAsync: async options => { calls.push(options); return { coords: { latitude: 37.8813, longitude: 127.7298 } }; },
    ...overrides,
  };
  return { calls, geocoded, ...load('location.ts', { 'expo-location': device, 'expo-device': { isDevice }, 'react-native': { Platform: { OS: platform } }, './weather': weatherAdapter, './regionName': regionNames }) };
}

test('location is opt-in, uses a fresh fix and supports Gangwon coordinates without city restrictions', async () => {
  const location = locationFixture();
  assert.deepEqual(location.calls, []);
  const place = await location.locateWeatherPlace(new AbortController().signal);
  assert.deepEqual(location.calls, ['permission', { accuracy: 3 }]);
  assert.equal(place.latitude, 37.9);
  assert.equal(place.longitude, 127.7);
  assert.equal(place.name, regionLabel);
  assert.deepEqual(location.geocoded, [{ latitude: 37.8813, longitude: 127.7298 }]);
});

test('denied permission and disabled services have distinct actionable errors and never read GPS', async () => {
  const denied = locationFixture({ requestForegroundPermissionsAsync: async () => ({ status: 'denied' }) });
  await assert.rejects(denied.locateWeatherPlace(new AbortController().signal), /위치 권한이 필요/);
  assert.deepEqual(denied.calls, []);
  const disabled = locationFixture({ hasServicesEnabledAsync: async () => false });
  await assert.rejects(disabled.locateWeatherPlace(new AbortController().signal), /위치 서비스가 꺼져/);
  assert.deepEqual(disabled.calls, ['permission']);
});

test('automatic refresh checks existing permission without showing a new prompt', async () => {
  const location = locationFixture();
  await location.locateWeatherPlace(new AbortController().signal, false);
  assert.deepEqual(location.calls, ['permission-check', { accuracy: 3 }]);
  const revoked = locationFixture({ getForegroundPermissionsAsync: async () => ({ status: 'denied' }) });
  await assert.rejects(revoked.locateWeatherPlace(new AbortController().signal, false), /위치 권한/);
  assert.deepEqual(revoked.calls, []);
});

test('simulated positions are labeled as test data, and simulator errors explain where to set a location', async () => {
  const simulator = locationFixture({}, false);
  assert.equal((await simulator.locateWeatherPlace(new AbortController().signal)).name, `${regionLabel} · 테스트`);
  const unavailable = locationFixture({ getCurrentPositionAsync: async () => { throw new Error('Location unknown'); } }, false);
  await assert.rejects(unavailable.locateWeatherPlace(new AbortController().signal), /Device Hub의 Device > Location/);
});

test('closing the sheet during a permission prompt prevents later GPS access', async () => {
  const controller = new AbortController();
  const location = locationFixture({ requestForegroundPermissionsAsync: async () => { controller.abort(); return { status: 'granted' }; } });
  await assert.rejects(location.locateWeatherPlace(controller.signal), /취소/);
  assert.deepEqual(location.calls, []);
});

const { createWeatherController } = load('controller.ts', { './weather': weather });
const tick = () => new Promise(resolve => setImmediate(resolve));
function deferred() { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; }

test('opening Home and automatic ticks do not fetch location or weather before opting in', async () => {
  let calls = 0;
  const controller = createWeatherController({ locate: async () => { calls++; return samplePlace; }, fetch: async () => { calls++; return weather.parseWeather(sample()); } });
  await controller.refresh(); await controller.refresh();
  assert.equal(calls, 0);
  assert.deepEqual(controller.getSnapshot(), { place: null, weather: null, phase: 'idle', error: '' });
});

test('location failure leaves weather empty and never calls the API or substitutes Seoul', async () => {
  let calls = 0;
  const controller = createWeatherController({ locate: async () => { throw new Error('위치 권한이 필요해요.'); }, fetch: async () => { calls++; return weather.parseWeather(sample()); } });
  await controller.useCurrentLocation();
  assert.equal(calls, 0);
  assert.equal(controller.getSnapshot().place, null);
  assert.equal(controller.getSnapshot().weather, null);
  assert.match(controller.getSnapshot().error, /위치 권한/);
});

test('each manual request obtains a fresh position; automatic refresh honors freshness and does not prompt', async () => {
  const permissions = []; const places = []; let clock = 0;
  const controller = createWeatherController({
    now: () => clock,
    locate: async (_, prompt) => { permissions.push(prompt); return weather.nearbyWeatherPlace(37.8 + permissions.length / 10, 127.7); },
    fetch: async place => { places.push(place); return weather.parseWeather(sample()); },
  });
  await controller.useCurrentLocation();
  assert.equal(controller.getSnapshot().weather.temperature, 17);
  clock = weather.WEATHER_REFRESH_MS - 1;
  await controller.refresh();
  assert.equal(permissions.length, 1);
  clock++;
  await controller.refresh();
  await controller.useCurrentLocation();
  assert.deepEqual(permissions, [true, false, true]);
  assert.deepEqual(places.map(place => place.latitude), [37.9, 38, 38.1]);
});

test('failed refresh clears the previous place and temperature instead of leaving a wrong location on screen', async () => {
  let fail = false;
  const controller = createWeatherController({ locate: async () => samplePlace, fetch: async () => {
    if (fail) throw new Error('offline');
    return weather.parseWeather(sample());
  } });
  await controller.useCurrentLocation();
  fail = true;
  await controller.useCurrentLocation();
  assert.equal(controller.getSnapshot().place, null);
  assert.equal(controller.getSnapshot().weather, null);
  assert.match(controller.getSnapshot().error, /인터넷 연결/);
});

test('cancelling a stale request prevents late results from replacing the new location', async () => {
  const oldResponse = deferred(); let requests = 0;
  const newPlace = weather.nearbyWeatherPlace(37.7519, 128.8761); // Gangneung test coordinates.
  const controller = createWeatherController({ locate: async () => ++requests === 1 ? samplePlace : newPlace, fetch: async () => requests === 1 ? oldResponse.promise : { ...weather.parseWeather(sample()), temperature: 20 } });
  const first = controller.useCurrentLocation();
  await tick();
  controller.cancel();
  await controller.useCurrentLocation();
  oldResponse.resolve({ ...weather.parseWeather(sample()), temperature: 5 });
  await first;
  assert.equal(controller.getSnapshot().weather.temperature, 20);
  assert.equal(controller.getSnapshot().place.id, newPlace.id);
});

test('app activation during a permission prompt does not duplicate or cancel the request', async () => {
  const permission = deferred(); let calls = 0;
  const controller = createWeatherController({ locate: async () => { calls++; return permission.promise; }, fetch: async () => weather.parseWeather(sample()) });
  const active = controller.useCurrentLocation();
  await controller.refresh();
  assert.equal(calls, 1);
  permission.resolve(samplePlace);
  await active;
  assert.equal(controller.getSnapshot().weather.temperature, 17);
});


test('region names contain administrative areas, remove duplicates, and never reveal a street or building', () => {
  assert.equal(regionNames.weatherRegionName({ ...regionAddress, name: '개인 주택', street: '중앙로', streetNumber: '123', formattedAddress: '상세 주소', postalCode: '12345' }), regionLabel);
  assert.equal(regionNames.weatherRegionName({ region: '서울특별시', city: '서울특별시', subregion: '강남구', district: '역삼동' }), '서울특별시 강남구 역삼동');
  assert.equal(regionNames.weatherRegionName({ region: ' 경기도 ', subregion: '성남시', city: '성남시   분당구', district: '정자동' }), '경기도 성남시 분당구 정자동');
  assert.equal(regionNames.weatherRegionName({ region: '강원특별자치도', subregion: '평창군', district: '대관령면' }), '강원특별자치도 평창군 대관령면');
});

test('incomplete or unavailable address results never invent a neighborhood', () => {
  for (const address of [null, undefined, {}, { region: ' ', city: null }, { country: '대한민국', name: '건물 이름', street: '중앙로' }]) {
    assert.equal(regionNames.weatherRegionName(address), null);
  }
  assert.equal(regionNames.weatherRegionName({ region: '강원특별자치도', city: '춘천시' }), '강원특별자치도 춘천시');
});

test('missing or failed reverse geocoding preserves usable weather coordinates and an honest fallback label', async () => {
  for (const reverseGeocodeAsync of [async () => [], async () => [{ street: '도로명' }], async () => { throw new Error('Geocoder offline'); }]) {
    const location = locationFixture({ reverseGeocodeAsync });
    const place = await location.locateWeatherPlace(new AbortController().signal);
    assert.equal(place.name, '현재 위치 주변');
    assert.equal(place.latitude, 37.9);
    assert.equal(place.longitude, 127.7);
  }
});

test('a stalled address lookup is bounded and does not turn a valid GPS position into a location error', async () => {
  const location = locationFixture({ reverseGeocodeAsync: async () => new Promise(() => {}) }, true, 'ios', {
    ...weather, withDeadline: (task, signal, timeout) => weather.withDeadline(task, signal, timeout === 5000 ? 10 : timeout),
  });
  assert.equal((await location.locateWeatherPlace(new AbortController().signal)).name, '현재 위치 주변');
});

test('web skips the unsupported native geocoder while retaining weather support', async () => {
  const location = locationFixture({}, true, 'web');
  const place = await location.locateWeatherPlace(new AbortController().signal);
  assert.equal(place.name, '현재 위치 주변');
  assert.deepEqual(location.geocoded, []);
});

test('cancelling while the address lookup is pending prevents a subsequent weather request', async () => {
  const address = deferred(); let weatherCalls = 0;
  const location = locationFixture({ reverseGeocodeAsync: async () => address.promise });
  const controller = createWeatherController({ locate: location.locateWeatherPlace, fetch: async () => { weatherCalls++; return weather.parseWeather(sample()); } });
  const pending = controller.useCurrentLocation();
  await tick();
  controller.cancel();
  address.resolve([regionAddress]);
  await pending;
  assert.equal(weatherCalls, 0);
  assert.equal(controller.getSnapshot().weather, null);
});
