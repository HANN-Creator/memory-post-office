import type { WalkPlan } from '../../data/walks';
import { isPlaceCoordinate, type PlaceCoordinate, type WalkPlace } from './places';
import type { MapPosition } from './mapLocation';
import { AVOID_RADIUS_METERS, checkRouteAvoidance, coordinateDistanceMeters as distance, distanceToRouteMeters } from './routeAvoidance';

export const ROAD_REQUEST_LIMIT = 24;
const SNAP_METERS = 40;
export type RoadLegRequest = { start: PlaceCoordinate; end: PlaceCoordinate; waypoints: PlaceCoordinate[]; option: number };
export type RoadLeg = { coordinates: PlaceCoordinate[]; durationSeconds: number; distanceMeters: number;
  crossings: number; stairs: number; ramps: number; bridges: number; underpasses: number };
export type RoadCourse = RoadLeg & { id: string; title: string; minutes: number; distance: string; source: 'tmap' };
export type RoadConditions = { plan: WalkPlan; visits: WalkPlace[]; avoids: WalkPlace[] };
export type RoadRecommendation = { courses: RoadCourse[]; origin: MapPosition; conditionsKey: string; createdAt: number;
  excludedCount: number; incomplete: boolean };
export class RoadRouteError extends Error {
  constructor(public code: string, message: string) { super(message); this.name = 'RoadRouteError'; }
}
const invalid = () => new RoadRouteError('INVALID_ROUTE', '경로 정보를 확인하지 못했어요. 다시 찾아주세요.');
const object = (value: unknown): Record<string, unknown> => value !== null && typeof value === 'object' ? value as Record<string, unknown> : {};
const numeric = (value: unknown) => typeof value === 'number' && Number.isFinite(value);
export const roadConditionsKey = ({ plan, visits, avoids }: RoadConditions) => JSON.stringify({ plan, visits, avoids });

// The provider uses [longitude, latitude], metres and seconds. Only connected road lines are drawn.
export function parseTmapLeg(value: unknown, request: RoadLegRequest): RoadLeg {
  const data = object(value);
  if (data.type !== 'FeatureCollection' || !Array.isArray(data.features) || data.features.length > 20000) throw invalid();
  const coordinates: PlaceCoordinate[] = [];
  let durationSeconds: number | undefined, distanceMeters: number | undefined;
  let crossings = 0, stairs = 0, ramps = 0, bridges = 0, underpasses = 0;
  for (const entry of data.features) {
    const feature = object(entry), geometry = object(feature.geometry), properties = object(feature.properties);
    if (feature.type !== 'Feature') throw invalid();
    if (geometry.type === 'Point') {
      if (properties.pointType === 'SP' || properties.turnType === 200) {
        if (numeric(properties.totalTime)) durationSeconds = properties.totalTime as number;
        if (numeric(properties.totalDistance)) distanceMeters = properties.totalDistance as number;
      }
      const turn = properties.turnType;
      if (typeof turn === 'number' && turn >= 211 && turn <= 217) crossings++;
      if (turn === 127 || turn === 129) stairs++;
      if (turn === 128 || turn === 129) ramps++;
      if (turn === 125) bridges++;
      if (turn === 126) underpasses++;
      continue;
    }
    if (geometry.type !== 'LineString' || !Array.isArray(geometry.coordinates) || geometry.coordinates.length < 2) throw invalid();
    const line = geometry.coordinates.map((pair: unknown) => {
      if (!Array.isArray(pair) || pair.length !== 2) throw invalid();
      const point = { latitude: pair[1], longitude: pair[0] };
      if (!isPlaceCoordinate(point)) throw invalid();
      return point as PlaceCoordinate;
    });
    if (coordinates.length && distance(coordinates[coordinates.length - 1], line[0]) > 2) throw invalid();
    for (const point of line) if (!coordinates.length || distance(coordinates[coordinates.length - 1], point) > 0.01) coordinates.push(point);
    if (coordinates.length > 20000) throw invalid();
  }
  if (!durationSeconds || !distanceMeters || durationSeconds > 14400 || distanceMeters > 15000
    || durationSeconds < 0 || distanceMeters < 0 || coordinates.length < 2
    || checkRouteAvoidance(coordinates, []).status !== 'clear'
    || distance(coordinates[0], request.start) > SNAP_METERS || distance(coordinates[coordinates.length - 1], request.end) > SNAP_METERS
    || request.waypoints.some(point => distanceToRouteMeters(point, coordinates) > SNAP_METERS)) throw invalid();
  return { coordinates, durationSeconds, distanceMeters, crossings, stairs, ramps, bridges, underpasses };
}

function offset(point: PlaceCoordinate, metres: number, bearing: number): PlaceCoordinate {
  const radians = bearing * Math.PI / 180;
  return { latitude: point.latitude + Math.cos(radians) * metres / 111195,
    longitude: point.longitude + Math.sin(radians) * metres / (111195 * Math.cos(point.latitude * Math.PI / 180)) };
}
function nearestIndex(point: PlaceCoordinate, coordinates: PlaceCoordinate[]) {
  let result = 0;
  for (let index = 1; index < coordinates.length; index++) if (distance(point, coordinates[index]) < distance(point, coordinates[result])) result = index;
  return result;
}

// Detour points are requests to the road provider, never straight lines shown as walking routes.
function detourWaypoints(leg: RoadLeg, request: RoadLegRequest, conflicts: WalkPlace[], side: number) {
  const points = request.waypoints.map(point => ({ point, order: nearestIndex(point, leg.coordinates) }));
  for (const avoid of conflicts) {
    const index = nearestIndex(avoid, leg.coordinates);
    const before = leg.coordinates[Math.max(0, index - 1)], after = leg.coordinates[Math.min(leg.coordinates.length - 1, index + 1)];
    const bearing = Math.atan2((after.longitude - before.longitude) * Math.cos(avoid.latitude * Math.PI / 180), after.latitude - before.latitude) * 180 / Math.PI;
    points.push({ point: offset(avoid, AVOID_RADIUS_METERS * 3, bearing + side * 90), order: index + 0.1 });
  }
  return points.sort((a, b) => a.order - b.order).map(value => value.point);
}

export function validateRoadConditions(input: RoadConditions, origin: MapPosition) {
  if (!isPlaceCoordinate(origin) || origin.latitude < 32 || origin.latitude > 40 || origin.longitude < 124 || origin.longitude > 132)
    throw new RoadRouteError('OUTSIDE_AREA', '국내 위치에서 산책길을 찾아주세요.');
  if (origin.accuracy === null || origin.accuracy > 100)
    throw new RoadRouteError('LOCATION_INACCURATE', '현재 위치 오차가 커요. 위치를 다시 확인해 주세요.');
  if (![15, 30, 45].includes(input.plan.minutes) || input.visits.length > 5 || input.avoids.length > 5
    || [...input.visits, ...input.avoids].some(point => !isPlaceCoordinate(point)))
    throw new RoadRouteError('INVALID_CONDITIONS', '방문 장소와 피할 지점을 각각 5곳 이하로 골라주세요.');
  if (input.plan.visits.length) throw new RoadRouteError('VISIT_CATEGORY_UNSUPPORTED', '실제 길찾기에서는 공원·우체국·꽃길 대신 지도에서 방문 장소를 직접 골라주세요.');
  if (input.plan.avoids.some(value => value !== 'stairs'))
    throw new RoadRouteError('AVOID_CATEGORY_UNSUPPORTED', '오르막·붐비는 길 여부는 아직 확인할 수 없어요. 피하고 싶은 위치를 지도에 ×로 지정해 주세요.');
  if (input.visits.some(point => distance(origin, point) > 5000))
    throw new RoadRouteError('DESTINATION_TOO_FAR', '출발지에서 5km 안의 가까운 방문 장소를 골라주세요.');
  if ([origin, ...input.visits].some(point => input.avoids.some(avoid => distance(point, avoid) <= AVOID_RADIUS_METERS + 0.1)))
    throw new RoadRouteError('POINT_INSIDE_AVOID', '출발지나 방문 장소가 × 회피 구역 안에 있어요. 위치를 조정해 주세요.');
}

export function canStartRoadCourse(course: RoadCourse | undefined, result: RoadRecommendation | null, input: RoadConditions, now = Date.now()) {
  return !!course && !!result && result.conditionsKey === roadConditionsKey(input) && now - result.createdAt >= 0
    && now - result.createdAt <= 15 * 60000 && result.courses.includes(course)
    && checkRouteAvoidance(course.coordinates, input.avoids).status === 'clear'
    && input.visits.every(point => distanceToRouteMeters(point, course.coordinates) <= SNAP_METERS);
}

export async function buildRoadRecommendations(input: RoadConditions, origin: MapPosition,
  fetchLeg: (request: RoadLegRequest, signal: AbortSignal) => Promise<unknown>, signal: AbortSignal): Promise<RoadRecommendation> {
  validateRoadConditions(input, origin);
  let requests = 0, excludedCount = 0, incomplete = false;
  const courses: RoadCourse[] = [];
  const signatures = new Set<string>();
  async function request(input: RoadLegRequest) {
    if (signal.aborted) throw new RoadRouteError('CANCELLED', '길찾기를 취소했어요.');
    if (++requests > ROAD_REQUEST_LIMIT) throw new RoadRouteError('BUDGET', '조회 한도에 도달했어요.');
    const response = await fetchLeg(input, signal);
    if (signal.aborted) throw new RoadRouteError('CANCELLED', '길찾기를 취소했어요.');
    return parseTmapLeg(response, input);
  }
  async function safeLeg(input: RoadLegRequest): Promise<RoadLeg | null> {
    const first = await request(input);
    const check = checkRouteAvoidance(first.coordinates, inputAvoids);
    if (check.status === 'clear') return first;
    excludedCount++;
    const conflicts = inputAvoids.filter(point => check.conflictingIds.includes(point.id));
    if (!conflicts.length || input.waypoints.length + conflicts.length > 5) return null;
    for (const side of [-1, 1]) {
      const waypoints = detourWaypoints(first, input, conflicts, side);
      if (waypoints.some(point => inputAvoids.some(avoid => distance(point, avoid) <= AVOID_RADIUS_METERS))) continue;
      try {
        const candidate = await request({ ...input, waypoints });
        if (checkRouteAvoidance(candidate.coordinates, inputAvoids).status === 'clear') return candidate;
        excludedCount++;
      } catch (error) {
        if (!(error instanceof RoadRouteError) || !['INVALID_ROUTE', 'WALK_ROUTE_NOT_FOUND'].includes(error.code)) throw error;
        excludedCount++;
      }
    }
    return null;
  }
  const inputAvoids = input.avoids;
  const radius = input.plan.minutes * 70 / 2.7;
  for (let index = 0; index < 4; index++) {
    const stops = input.visits.length ? (index % 2 ? [...input.visits].reverse() : input.visits)
      : [offset(origin, radius, index * 90)];
    const option = input.plan.avoids.includes('stairs') ? 30 : [0, 4, 10, 0][index];
    const destination = stops[stops.length - 1];
    if (inputAvoids.some(avoid => distance(destination, avoid) <= AVOID_RADIUS_METERS)) { excludedCount++; continue; }
    try {
      const out = await safeLeg({ start: origin, end: destination, waypoints: stops.slice(0, -1), option });
      if (!out) continue;
      const back = await safeLeg({ start: out.coordinates[out.coordinates.length - 1], end: origin, waypoints: [], option });
      if (!back || distance(out.coordinates[out.coordinates.length - 1], back.coordinates[0]) > 2) { excludedCount++; continue; }
      const coordinates = [...out.coordinates, ...back.coordinates.slice(1)];
      const durationSeconds = out.durationSeconds + back.durationSeconds;
      const minutes = Math.ceil(durationSeconds / 60);
      const distanceMeters = out.distanceMeters + back.distanceMeters;
      if (Math.abs(minutes - input.plan.minutes) > 5 || checkRouteAvoidance(coordinates, inputAvoids).status !== 'clear'
        || (input.plan.avoids.includes('stairs') && out.stairs + back.stairs > 0)
        || input.visits.some(point => distanceToRouteMeters(point, coordinates) > SNAP_METERS)) { excludedCount++; continue; }
      const signature = [...new Set(coordinates.map(point => `${point.latitude.toFixed(4)},${point.longitude.toFixed(4)}`))].sort().join('|');
      if (signatures.has(signature)) continue;
      signatures.add(signature);
      courses.push({ id: `road-${Date.now()}-${index}`, source: 'tmap', title: input.visits.length ? '내가 고른 장소 왕복길' : '우리 동네 왕복길',
        coordinates, durationSeconds, distanceMeters, minutes, distance: (distanceMeters / 1000).toFixed(1),
        crossings: out.crossings + back.crossings, stairs: out.stairs + back.stairs, ramps: out.ramps + back.ramps,
        bridges: out.bridges + back.bridges, underpasses: out.underpasses + back.underpasses });
    } catch (error) {
      if (signal.aborted) throw error;
      if (error instanceof RoadRouteError && ['INVALID_ROUTE', 'WALK_ROUTE_NOT_FOUND'].includes(error.code)) { excludedCount++; continue; }
      if (error instanceof RoadRouteError && error.code === 'BUDGET') { incomplete = true; break; }
      // Authentication, quota and network failures must not look like a valid empty search.
      throw error;
    }
  }
  courses.sort((a, b) => Math.abs(a.minutes - input.plan.minutes) - Math.abs(b.minutes - input.plan.minutes));
  return { courses, origin, conditionsKey: roadConditionsKey(input), createdAt: Date.now(), excludedCount, incomplete };
}
