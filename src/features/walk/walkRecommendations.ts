import { findWalkCourses, type WalkCourse, type WalkPlan } from '../../data/walks';
import type { WalkPlace } from './places';
import { filterAvoidingRoutes } from './routeAvoidance';
import { previewRouteAvoidsZones } from './previewAvoidance';

export function recommendWalkCourses(plan: WalkPlan, avoids: readonly WalkPlace[]) {
  const candidates = findWalkCourses(plan);
  if (avoids.length) {
    // Current catalog entries contain SVG paths, not real road polylines. Explicitly leave the
    // geographic geometry absent: the same mandatory check rejects unverified API results.
    const result = filterAvoidingRoutes(candidates.map(course => ({ course, coordinates: undefined })), avoids);
    return { courses: result.routes.map(route => route.course), blockedCount: result.blockedCount,
      unverifiedCount: result.unverifiedCount, needsRoadData: true };
  }
  const courses = candidates.filter(course => previewRouteAvoidsZones(course.path));
  return { courses, blockedCount: candidates.length - courses.length, unverifiedCount: 0, needsRoadData: false };
}

export function canStartWalkCourse(course: WalkCourse | undefined, plan: WalkPlan, avoids: readonly WalkPlace[]) {
  return !!course && recommendWalkCourses(plan, avoids).courses.some(candidate => candidate.id === course.id);
}
