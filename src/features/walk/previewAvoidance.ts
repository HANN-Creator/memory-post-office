// The illustration has its own coordinate space. Never compare these points with GPS coordinates.
export type PreviewPoint = { x: number; y: number };
export const PREVIEW_AVOID_ZONES = [{ id: 'preview-avoid', x: 239, y: 157, radius: 24 }] as const;

// The bundled course paths use only M/L/Q/Z. Keep their SVG as the single source of geometry.
// Quadratic curves are flattened to chords no longer than one illustration unit.
export function previewRoutePoints(path: string): PreviewPoint[] | null {
  const tokens = path.match(/[MLQZ]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g) ?? [];
  if (!tokens.length || path.replace(/[MLQZ]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g, '').replace(/[\s,]/g, '')) return null;
  const points: PreviewPoint[] = [];
  let index = 0;
  let command = '';
  const pair = (): PreviewPoint | null => {
    const x = Number(tokens[index++]); const y = Number(tokens[index++]);
    return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
  };
  while (index < tokens.length) {
    if (/^[MLQZ]$/.test(tokens[index])) command = tokens[index++];
    if (command === 'Z') {
      if (!points.length || index !== tokens.length) return null;
      points.push(points[0]); break;
    }
    if (command === 'M' || command === 'L') {
      if ((command === 'M' && points.length) || (command === 'L' && !points.length)) return null;
      const point = pair(); if (!point) return null;
      points.push(point); command = 'L';
    } else if (command === 'Q' && points.length) {
      const start = points[points.length - 1];
      const control = pair(); const end = pair();
      if (!control || !end) return null;
      const steps = Math.max(1, Math.ceil(Math.hypot(start.x - control.x, start.y - control.y) + Math.hypot(control.x - end.x, control.y - end.y)));
      if (steps > 5000) return null;
      for (let step = 1; step <= steps; step++) {
        const t = step / steps; const u = 1 - t;
        points.push({ x: u * u * start.x + 2 * u * t * control.x + t * t * end.x,
          y: u * u * start.y + 2 * u * t * control.y + t * t * end.y });
      }
    } else return null;
    if (points.length > 10000) return null;
  }
  return points.length >= 2 ? points : null;
}

function segmentDistance(point: PreviewPoint, a: PreviewPoint, b: PreviewPoint) {
  const dx = b.x - a.x; const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared ? Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared)) : 0;
  return Math.hypot(point.x - a.x - t * dx, point.y - a.y - t * dy);
}

export function previewRouteAvoidsZones(path: string) {
  const points = previewRoutePoints(path);
  if (!points) return false;
  return PREVIEW_AVOID_ZONES.every(zone => points.every((point, index) => index === 0
    || segmentDistance(zone, points[index - 1], point) > zone.radius + 0.5));
}
