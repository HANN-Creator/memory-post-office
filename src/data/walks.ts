// Illustrative neighborhood courses only. These are not GPS coordinates or calculated directions.
export const visitOptions = [
  { id: 'park', label: '공원' },
  { id: 'postoffice', label: '우체국' },
  { id: 'flowers', label: '꽃길' },
] as const;
export const avoidOptions = [
  { id: 'stairs', label: '계단' },
  { id: 'slope', label: '오르막' },
  { id: 'crowded', label: '붐비는 길' },
] as const;
export type VisitId = typeof visitOptions[number]['id'];
export type AvoidId = typeof avoidOptions[number]['id'];
export type WalkPlan = { minutes: 15 | 30 | 45; visits: VisitId[]; avoids: AvoidId[] };
export type PackingItem = { id: string; label: string; checked: boolean };
export type WalkCourse = {
  id: string; title: string; minutes: number; distance: string;
  visits: VisitId[]; obstacles: AvoidId[]; crossings: number; path: string;
};

const parkPath = 'M330 270 308 273 276 259 260 306Q224 277 185 270L124 259 108 289 161 304 198 312 246 334 286 343Z';
const postPath = 'M330 270 286 343 337 340 307 421Q282 424 245 405L240 416 165 410 158 423Q96 428 47 405L124 259 185 270Q224 277 260 306L276 259 308 273Z';
const flowerPath = 'M330 270 286 343 247 450 225 479 158 474 177 412 165 410 180 345 161 304 108 289 124 259 185 270Q224 277 260 306L276 259 308 273Z';
const stairPath = 'M330 270 367 163 327 145 289 125 256 112 241 163 207 152 179 220 124 259 108 289 161 304 180 345 165 410 240 416 245 405 307 421 337 340 286 343Z';
const longPath = 'M330 270 286 343 337 340 307 421 268 483 225 479 158 474 85 481 105 426 47 405 75 319 108 289 124 259 185 270Q224 277 260 306L276 259 308 273Z';

export const walkCourses: WalkCourse[] = [
  { id: 'short-park', title: '작은 공원길', minutes: 15, distance: '0.7', visits: ['park'], obstacles: [], crossings: 1, path: parkPath },
  { id: 'short-post', title: '우체국 마실', minutes: 18, distance: '0.9', visits: ['park', 'postoffice'], obstacles: ['crowded'], crossings: 2, path: postPath },
  { id: 'short-flower', title: '꽃길 한 바퀴', minutes: 19, distance: '1.0', visits: ['park', 'flowers'], obstacles: ['slope'], crossings: 1, path: flowerPath },
  { id: 'park', title: '공원 한 바퀴', minutes: 28, distance: '1.4', visits: ['park'], obstacles: [], crossings: 1, path: parkPath },
  { id: 'post', title: '우체국 가는 길', minutes: 30, distance: '1.5', visits: ['park', 'postoffice'], obstacles: ['crowded'], crossings: 2, path: postPath },
  { id: 'flower', title: '꽃길 따라 걷기', minutes: 32, distance: '1.6', visits: ['park', 'flowers'], obstacles: [], crossings: 2, path: flowerPath },
  { id: 'village', title: '동네 둘레길', minutes: 34, distance: '1.7', visits: ['park', 'flowers'], obstacles: ['stairs', 'slope'], crossings: 2, path: stairPath },
  { id: 'long-village', title: '여유로운 동네길', minutes: 43, distance: '2.1', visits: ['park', 'postoffice', 'flowers'], obstacles: ['crowded'], crossings: 3, path: longPath },
  { id: 'long-flower', title: '느긋한 꽃길', minutes: 45, distance: '2.2', visits: ['park', 'flowers'], obstacles: [], crossings: 2, path: flowerPath },
  { id: 'long-stairs', title: '언덕 둘레길', minutes: 48, distance: '2.4', visits: ['park', 'flowers'], obstacles: ['stairs', 'slope'], crossings: 2, path: stairPath },
];

export function findWalkCourses(plan: WalkPlan) {
  return walkCourses.filter(course => Math.abs(course.minutes - plan.minutes) <= 5
    && plan.visits.every(place => course.visits.includes(place))
    && plan.avoids.every(obstacle => !course.obstacles.includes(obstacle)));
}

export function formatWalkTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
