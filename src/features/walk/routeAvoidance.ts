import { isPlaceCoordinate, type PlaceCoordinate } from './places';

export const AVOID_RADIUS_METERS = 50;
const EARTH_RADIUS_METERS = 6371008.8;
const BOUNDARY_TOLERANCE_METERS = 0.1;
export type AvoidanceCheck = { status: 'clear' | 'blocked' | 'unverifiable'; conflictingIds: string[] };
export type AvoidPoint = PlaceCoordinate & { id: string };
type Vector = [number, number, number];
const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const magnitude = (a: Vector) => Math.hypot(...a);
const angle = (a: Vector, b: Vector) => Math.atan2(magnitude(cross(a, b)), dot(a, b));
function unit(point: PlaceCoordinate): Vector {
  const lat = point.latitude * Math.PI / 180;
  const lon = point.longitude * Math.PI / 180;
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
}

export function coordinateDistanceMeters(a: PlaceCoordinate, b: PlaceCoordinate): number {
  return isPlaceCoordinate(a) && isPlaceCoordinate(b) ? angle(unit(a), unit(b)) * EARTH_RADIUS_METERS : Infinity;
}

export function distanceToRouteMeters(point: PlaceCoordinate, coordinates: readonly PlaceCoordinate[]): number {
  if (!isPlaceCoordinate(point) || coordinates.length < 2 || coordinates.some(value => !isPlaceCoordinate(value))) return Infinity;
  const p = unit(point);
  let minimum = Infinity;
  for (let index = 1; index < coordinates.length; index++) {
    const distance = arcDistance(p, unit(coordinates[index - 1]), unit(coordinates[index]));
    if (distance === null) return Infinity;
    minimum = Math.min(minimum, distance);
  }
  return minimum;
}

// Distance to the entire minor great-circle arc, not just its two sampled endpoints.
// This also works across the date line; a planar degrees-to-metres conversion does not.
function arcDistance(point: Vector, start: Vector, end: Vector): number | null {
  const length = angle(start, end);
  if (Math.PI - length < 1e-8) return null; // Antipodal endpoints do not define a unique arc.
  let distance = Math.min(angle(point, start), angle(point, end));
  if (length < 1e-12) return distance * EARTH_RADIUS_METERS;
  const normal = cross(start, end);
  const normalLength = magnitude(normal);
  const n = normal.map(value => value / normalLength) as Vector;
  const projection = point.map((value, index) => value - dot(point, n) * n[index]) as Vector;
  const projectionLength = magnitude(projection);
  if (projectionLength > 1e-12) {
    const q = projection.map(value => value / projectionLength) as Vector;
    if (angle(start, q) + angle(q, end) <= length + 1e-10) distance = Math.min(distance, angle(point, q));
  }
  return distance * EARTH_RADIUS_METERS;
}

export function checkRouteAvoidance(
  coordinates: readonly PlaceCoordinate[] | undefined,
  avoids: readonly AvoidPoint[],
  radiusMeters = AVOID_RADIUS_METERS,
): AvoidanceCheck {
  const unknown: AvoidanceCheck = { status: 'unverifiable', conflictingIds: [] };
  if (!Number.isFinite(radiusMeters) || radiusMeters <= 0 || !Array.isArray(avoids)
    || Array.from(avoids).some(point => !isPlaceCoordinate(point) || !('id' in point) || typeof point.id !== 'string' || !point.id)) return unknown;
  if (!Array.isArray(coordinates) || coordinates.length < 2 || Array.from(coordinates).some(point => !isPlaceCoordinate(point))) return unknown;
  const vertices = coordinates.map(unit);
  // Validate every segment before any early match, so malformed geometry never passes a check.
  if (vertices.some((vertex, index) => index > 0 && Math.PI - angle(vertices[index - 1], vertex) < 1e-8)) return unknown;
  if (!vertices.some((vertex, index) => index > 0 && angle(vertices[index - 1], vertex) > 1e-10)) return unknown;
  const conflicts = new Set<string>();
  for (const avoid of avoids) {
    const point = unit(avoid);
    for (let index = 1; index < vertices.length; index++) {
      const distance = arcDistance(point, vertices[index - 1], vertices[index]);
      if (distance === null) return unknown;
      if (distance <= radiusMeters + BOUNDARY_TOLERANCE_METERS) { conflicts.add(avoid.id); break; }
    }
  }
  return { status: conflicts.size ? 'blocked' : 'clear', conflictingIds: [...conflicts] };
}

export function filterAvoidingRoutes<T extends { coordinates?: readonly PlaceCoordinate[] }>(routes: readonly T[], avoids: readonly AvoidPoint[]) {
  const accepted: T[] = [];
  let blockedCount = 0;
  let unverifiedCount = 0;
  for (const route of routes) {
    const check = checkRouteAvoidance(route.coordinates, avoids);
    if (check.status === 'clear') accepted.push(route);
    else if (check.status === 'blocked') blockedCount++;
    else unverifiedCount++;
  }
  // Never relax the radius or fall back to rejected candidates to fill the recommendation cards.
  return { routes: accepted, blockedCount, unverifiedCount };
}
