const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve, dirname } = require('node:path');
const { transpileModule, ModuleKind, ScriptTarget } = require('typescript');
const loaded = new Map();
function load(relative) {
  const file = resolve(__dirname, '../src', relative);
  if (loaded.has(file)) return loaded.get(file);
  const code = transpileModule(readFileSync(file, 'utf8'), { compilerOptions: { module: ModuleKind.CommonJS, target: ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', code)(name => {
    assert.ok(name.startsWith('.'), `Unexpected external dependency ${name}`);
    return load(resolve(dirname(file), `${name}.ts`));
  }, module, module.exports);
  loaded.set(file, module.exports);
  return module.exports;
}
const { checkRouteAvoidance, filterAvoidingRoutes, AVOID_RADIUS_METERS } = load('features/walk/routeAvoidance.ts');
const { previewRoutePoints, previewRouteAvoidsZones } = load('features/walk/previewAvoidance.ts');
const { recommendWalkCourses, canStartWalkCourse } = load('features/walk/walkRecommendations.ts');
const { walkCourses } = load('data/walks.ts');
const point = (latitude, longitude) => ({ latitude, longitude });
const pin = (latitude, longitude, id = 'avoid-1') => ({ ...point(latitude, longitude), id, name: '피할 길', kind: 'avoid' });
const crossing = [point(0, -0.002), point(0, 0.002)];
const offRoute = [point(0.002, -0.002), point(0.002, 0.002)];
const plan = { minutes: 30, visits: [], avoids: [] };

test('a segment crossing the 50m circle is rejected even when both endpoints are outside', () => {
  assert.equal(AVOID_RADIUS_METERS, 50);
  assert.deepEqual(checkRouteAvoidance(crossing, [pin(0, 0)]), { status: 'blocked', conflictingIds: ['avoid-1'] });
  assert.equal(checkRouteAvoidance(offRoute, [pin(0, 0)]).status, 'clear');
});

test('grazing the boundary is blocked, while a route outside the radius remains eligible', () => {
  const degreesPerMeter = 180 / (Math.PI * 6371008.8);
  for (const meters of [0, 49, 50]) assert.equal(checkRouteAvoidance(crossing, [pin(meters * degreesPerMeter, 0)]).status, 'blocked', `${meters}m`);
  for (const meters of [50.2, 51, 100]) assert.equal(checkRouteAvoidance(crossing, [pin(meters * degreesPerMeter, 0)]).status, 'clear', `${meters}m`);
});

test('endpoint overlap and every avoidance pin participate in the check without duplicate conflicts', () => {
  const avoids = [pin(0, -0.002, 'start'), pin(0, 0, 'middle'), pin(0, 0, 'middle'), pin(0.01, 0, 'far')];
  assert.deepEqual(checkRouteAvoidance(crossing, avoids).conflictingIds, ['start', 'middle']);
});

test('the checker handles reversed paths and repeated intermediate points consistently', () => {
  const path = [crossing[0], crossing[0], point(0, 0), crossing[1], crossing[1]];
  assert.equal(checkRouteAvoidance(path, [pin(0, 0)]).status, 'blocked');
  assert.deepEqual(checkRouteAvoidance(path, [pin(0, 0)]), checkRouteAvoidance([...path].reverse(), [pin(0, 0)]));
});

test('geographic checks work in Gangwon, at high latitudes and across the date line', () => {
  for (const [lat, lon] of [[37.8813, 127.7298], [70, 20], [-70, -20]]) {
    assert.equal(checkRouteAvoidance([point(lat, lon - 0.004), point(lat, lon + 0.004)], [pin(lat, lon)]).status, 'blocked');
  }
  assert.equal(checkRouteAvoidance([point(0, 179.998), point(0, -179.998)], [pin(0, 180)]).status, 'blocked');
  assert.equal(checkRouteAvoidance([point(0, 179.998), point(0, -179.998)], [pin(0, 0)]).status, 'clear');
});

test('missing, corrupt, empty, degenerate and ambiguous route geometries cannot pass', () => {
  for (const coordinates of [undefined, null, {}, 'M0 0L1 1', [], [point(0, 0)], [point(0, 0), point(0, 0)],
    [point(NaN, 0), point(0, 0)], [point(91, 0), point(0, 0)], [point(0, 181), point(0, 0)],
    [point(0, 0), null], [point(0, 0), point(0, 180)], new Array(2)]) {
    assert.equal(checkRouteAvoidance(coordinates, [pin(0, 0)]).status, 'unverifiable');
  }
});

test('invalid exclusion coordinates or radius cannot turn an unverified route into a recommendation', () => {
  for (const avoids of [[null], [pin(NaN, 0)], [pin(0, 181)], [pin(0, 0, '')], new Array(1)]) {
    assert.equal(checkRouteAvoidance(offRoute, avoids).status, 'unverifiable');
  }
  for (const radius of [0, -1, Infinity, NaN]) assert.equal(checkRouteAvoidance(offRoute, [pin(0, 0)], radius).status, 'unverifiable');
});

test('candidate filtering retains only verified detours, preserving their metrics and order', () => {
  const routes = [
    { id: 'short-crossing', coordinates: crossing, minutes: 20 },
    { id: 'verified-detour', coordinates: offRoute, minutes: 31 },
    { id: 'no-geometry', minutes: 29 },
  ];
  const result = filterAvoidingRoutes(routes, [pin(0, 0)]);
  assert.deepEqual(result.routes, [routes[1]]);
  assert.equal(result.blockedCount, 1);
  assert.equal(result.unverifiedCount, 1);
  assert.equal(routes.length, 3);
});

test('when every candidate is blocked, no short or unverified fallback is recommended', () => {
  const result = filterAvoidingRoutes([{ coordinates: crossing }, { coordinates: [...crossing].reverse() }, {}], [pin(0, 0)]);
  assert.deepEqual(result.routes, []);
  assert.equal(result.blockedCount, 2);
  assert.equal(result.unverifiedCount, 1);
});

test('preview geometry includes closing segments and curved sections, and rejects unsupported syntax', () => {
  assert.equal(previewRouteAvoidsZones('M139 157 339 157'), false);
  assert.equal(previewRouteAvoidsZones('M210 130 300 130 300 180'), true);
  assert.equal(previewRouteAvoidsZones('M210 130 300 130 300 180Z'), false);
  assert.equal(previewRouteAvoidsZones('M190 190Q239 124 288 190'), false);
  for (const path of ['', 'M0', 'M0 0L', 'M0 0C1 2 3 4 5 6', 'M0 0LNaN 5', 'M0 0ZL20 20']) assert.equal(previewRoutePoints(path), null);
});

test('the displayed preview X actually removes crossing courses for all time presets', () => {
  const thirty = recommendWalkCourses(plan, []);
  assert.deepEqual(thirty.courses.map(course => course.id), ['park', 'post', 'flower']);
  assert.equal(thirty.blockedCount, 1);
  assert.equal(thirty.needsRoadData, false);
  for (const minutes of [15, 30, 45]) {
    assert.ok(recommendWalkCourses({ ...plan, minutes }, []).courses.every(course => previewRouteAvoidsZones(course.path)));
  }
  assert.equal(recommendWalkCourses({ ...plan, minutes: 45 }, []).courses.some(course => course.id === 'long-stairs'), false);
});

test('real GPS exclusion pins never get compared with the illustrative coordinate space', () => {
  for (const avoids of [[pin(37.8813, 127.7298)], [pin(-33.8, 151.2)]]) {
    const result = recommendWalkCourses(plan, avoids);
    assert.deepEqual(result.courses, []);
    assert.equal(result.needsRoadData, true);
    assert.equal(result.unverifiedCount, 4);
  }
});

test('previously selected crossing or unverified routes cannot be started; removing a pin restores only eligible previews', () => {
  const park = walkCourses.find(course => course.id === 'park');
  const village = walkCourses.find(course => course.id === 'village');
  assert.equal(canStartWalkCourse(park, plan, []), true);
  assert.equal(canStartWalkCourse(village, plan, []), false);
  assert.equal(canStartWalkCourse(park, plan, [pin(37.8813, 127.7298)]), false);
  assert.equal(canStartWalkCourse(park, plan, []), true);
  assert.equal(canStartWalkCourse(park, { ...plan, minutes: 15 }, []), false);
  assert.equal(canStartWalkCourse(undefined, plan, []), false);
});

test('the existing visit and obstacle constraints remain mandatory alongside spatial avoidance', () => {
  assert.deepEqual(recommendWalkCourses({ ...plan, visits: ['postoffice'], avoids: ['crowded'] }, []).courses, []);
  assert.deepEqual(recommendWalkCourses({ ...plan, visits: ['flowers'] }, []).courses.map(course => course.id), ['flower']);
});
