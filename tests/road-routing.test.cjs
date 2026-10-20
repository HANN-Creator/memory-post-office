const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const cache = new Map();
function load(name) {
  const file = path.resolve(__dirname, '../src', name);
  if (cache.has(file)) return cache.get(file);
  const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', source)(id => load(path.relative(path.resolve(__dirname, '../src'), path.resolve(path.dirname(file), id + '.ts'))), module, module.exports);
  cache.set(file, module.exports); return module.exports;
}
const routing = load('features/walk/roadRoutes.ts');
const geometry = load('features/walk/routeAvoidance.ts');
const origin = { latitude: 37.8813, longitude: 127.7298, accuracy: 8, timestamp: Date.now(), simulated: true };
const destination = { id: 'visit', name: '테스트 방문지', kind: 'visit', latitude: origin.latitude + .004, longitude: origin.longitude };
const avoid = { id: 'avoid', name: '테스트 회피 지점', kind: 'avoid', latitude: origin.latitude + .002, longitude: origin.longitude };
const conditions = () => ({ plan: { minutes: 30, visits: [], avoids: [] }, visits: [destination], avoids: [] });
const controller = () => new AbortController();
function response(request, options = {}) {
  const coordinates = options.coordinates ?? [request.start, ...request.waypoints, request.end];
  return { type: 'FeatureCollection', features: [
    { type: 'Feature', geometry: { type: 'Point', coordinates: [request.start.longitude, request.start.latitude] }, properties: { pointType: 'SP', turnType: 200, totalTime: options.seconds ?? 900, totalDistance: options.metres ?? 1000 } },
    { type: 'Feature', geometry: { type: 'LineString', coordinates: coordinates.map(p => [p.longitude, p.latitude]) }, properties: {} },
    ...(options.turns ?? []).map(turnType => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [request.end.longitude, request.end.latitude] }, properties: { turnType } })),
  ] };
}
const request = () => ({ start: origin, end: destination, waypoints: [], option: 0 });

test('TMAP axes, seconds, metres and known walking facilities are parsed without invented flat-road claims', () => {
  const leg = routing.parseTmapLeg(response(request(), { turns: [211, 215, 125, 126, 127, 129, 128] }), request());
  assert.equal(leg.coordinates[0].latitude, origin.latitude);
  assert.equal(leg.coordinates[1].longitude, destination.longitude);
  assert.equal(leg.durationSeconds, 900); assert.equal(leg.distanceMeters, 1000);
  assert.deepEqual([leg.crossings, leg.bridges, leg.underpasses, leg.stairs, leg.ramps], [2, 1, 1, 2, 2]);
});

test('malformed geometry, missing metrics, gaps, backwards endpoints and ignored waypoints are rejected', () => {
  const samples = [response(request(), { seconds: 0 }), response(request(), { metres: -1 }),
    response(request(), { coordinates: [destination, origin] }), response(request(), { coordinates: [origin, { latitude: NaN, longitude: 127 }] }),
    { type: 'FeatureCollection', features: [] }];
  const missing = response(request()); delete missing.features[0].properties.totalTime; samples.push(missing);
  const gap = response(request()); gap.features.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: [[128, 38], [128.001, 38]] } }); samples.push(gap);
  for (const sample of samples) assert.throws(() => routing.parseTmapLeg(sample, request()), error => error.code === 'INVALID_ROUTE');
  assert.throws(() => routing.parseTmapLeg(response(request()), { ...request(), waypoints: [{ latitude: 37.9, longitude: 127.8 }] }));
});

test('real round trips join actual provider legs, use real metrics and deduplicate alternatives', async () => {
  const inputs = [];
  const result = await routing.buildRoadRecommendations(conditions(), origin, async req => { inputs.push(req); return response(req); }, controller().signal);
  assert.equal(result.courses.length, 1);
  const course = result.courses[0];
  assert.equal(course.minutes, 30); assert.equal(course.distance, '2.0'); assert.equal(course.source, 'tmap');
  assert.deepEqual(course.coordinates[course.coordinates.length - 1], { latitude: origin.latitude, longitude: origin.longitude });
  assert.equal(inputs.length, 8);
});

test('a crossing route is re-requested through an actual road provider and every returned segment is checked again', async () => {
  const input = conditions(); input.avoids = [avoid];
  const inputs = [];
  const result = await routing.buildRoadRecommendations(input, origin, async req => { inputs.push(req); return response(req); }, controller().signal);
  assert.ok(result.courses.length > 0); assert.ok(result.excludedCount > 0);
  assert.ok(inputs.some(value => value.waypoints.length > 0));
  for (const course of result.courses) assert.equal(geometry.checkRouteAvoidance(course.coordinates, [avoid]).status, 'clear');
  // A straight start/end-only check would miss this X; the original leg really crosses it.
  assert.equal(geometry.checkRouteAvoidance([origin, destination], [avoid]).status, 'blocked');
});

test('a provider that still crosses X or ignores detour waypoints cannot produce a fallback recommendation', async () => {
  const input = conditions(); input.avoids = [avoid]; let count = 0;
  const result = await routing.buildRoadRecommendations(input, origin, async req => { count++; return response(req, { coordinates: [req.start, req.end] }); }, controller().signal);
  assert.equal(result.courses.length, 0); assert.ok(count <= routing.ROAD_REQUEST_LIMIT);
});

test('all selected visits remain required even after detouring, and snap deviations are not accepted', async () => {
  const extra = { ...destination, id: 'second', latitude: origin.latitude + .006, longitude: origin.longitude + .003 };
  const input = conditions(); input.visits.push(extra);
  const good = await routing.buildRoadRecommendations(input, origin, async req => response(req), controller().signal);
  assert.ok(good.courses.length > 0);
  for (const course of good.courses) for (const point of input.visits) assert.ok(geometry.distanceToRouteMeters(point, course.coordinates) <= 40);
  const bad = await routing.buildRoadRecommendations(input, origin, async req => response(req, { coordinates: [req.start, req.end] }), controller().signal);
  assert.equal(bad.courses.length, 0);
});

test('stairs avoidance uses the documented option and discards responses that still report stairs', async () => {
  const input = conditions(); input.plan.avoids = ['stairs'];
  const result = await routing.buildRoadRecommendations(input, origin, async req => {
    assert.equal(req.option, 30); return response(req, { turns: [127] });
  }, controller().signal);
  assert.equal(result.courses.length, 0);
});

test('unsupported preferences, inaccurate location and origins or destinations inside X fail before provider calls', async () => {
  const cases = [];
  for (const preference of ['slope', 'crowded']) { const input = conditions(); input.plan.avoids = [preference]; cases.push([input, origin]); }
  const category = conditions(); category.plan.visits = ['park']; cases.push([category, origin]);
  const overlap = conditions(); overlap.avoids = [{ ...avoid, ...origin }]; cases.push([overlap, origin]);
  const overlapEnd = conditions(); overlapEnd.avoids = [{ ...avoid, ...destination }]; cases.push([overlapEnd, origin]);
  cases.push([conditions(), { ...origin, accuracy: 250 }], [conditions(), { ...origin, accuracy: null }]);
  cases.push([conditions(), { ...origin, latitude: 52 }]);
  for (const [input, start] of cases) await assert.rejects(routing.buildRoadRecommendations(input, start, async () => assert.fail('must not call provider'), controller().signal));
});

test('time mismatch gives no recommendation and an unset destination generates nearby provider requests', async () => {
  const input = conditions(); input.visits = [];
  let count = 0;
  const result = await routing.buildRoadRecommendations(input, origin, async req => {
    count++; assert.ok(geometry.coordinateDistanceMeters(origin, req.end) < 1500); return response(req, { seconds: 1800 });
  }, controller().signal);
  assert.equal(result.courses.length, 0); assert.equal(count, 8);
});

test('late replies after cancellation and authentication/network/quota errors never become empty success', async () => {
  const stop = controller();
  await assert.rejects(routing.buildRoadRecommendations(conditions(), origin, async req => { stop.abort(); return response(req); }, stop.signal), error => error.code === 'CANCELLED');
  for (const code of ['WALK_PROVIDER_AUTH', 'NETWORK_ERROR', 'WALK_ROUTING_BUSY'])
    await assert.rejects(routing.buildRoadRecommendations(conditions(), origin, async () => { throw new routing.RoadRouteError(code, 'test'); }, controller().signal), error => error.code === code);
});

test('start guard rejects old or changed conditions and re-checks the entire route', async () => {
  const input = conditions();
  const result = await routing.buildRoadRecommendations(input, origin, async req => response(req), controller().signal);
  const course = result.courses[0];
  assert.equal(routing.canStartRoadCourse(course, result, input), true);
  assert.equal(routing.canStartRoadCourse(course, result, input, result.createdAt + 16 * 60000), false);
  const changed = { ...input, avoids: [avoid] };
  assert.equal(routing.canStartRoadCourse(course, result, changed), false);
  result.conditionsKey = routing.roadConditionsKey(changed);
  assert.equal(routing.canStartRoadCourse(course, result, changed), false);
});
