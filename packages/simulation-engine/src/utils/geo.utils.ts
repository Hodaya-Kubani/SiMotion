import {
  distance,
  destination,
  midpoint,
  booleanPointInPolygon,
} from '@turf/turf';

import type { Position, Polygon } from 'geojson';

// מחשבת את המרחק הגאוגרפי בין שתי נקודות במטרים.
export function calculateDistanceM(
  from: Position,
  to: Position,
): number {
  return distance(from, to, { units: 'meters' });
}

// מחשבת מיקום חדש לפי נקודת מוצא, מרחק וכיוון תנועה.
export function calculateDestination(
  origin: Position,
  distanceM: number,
  headingDeg: number,
): Position {
  return destination(origin, distanceM, headingDeg, {
    units: 'meters',
  }).geometry.coordinates;
}

// מחשבת את נקודת האמצע תוך התחשבות בעקמומיות כדור הארץ.
export function calculateMidpoint(
  first: Position,
  second: Position,
): Position {
  return midpoint(first, second).geometry.coordinates;
}

// בודקת האם נקודה נמצאת בתוך הפוליגון או על גבולו.
export function isPointInPolygon(
  position: Position,
  polygon: Polygon,
): boolean {
  return booleanPointInPolygon(position, polygon, {
    ignoreBoundary: false,
  });
}

// בודקת האם נקודה נמצאת מחוץ לגבול התרחיש.
// כאשר לא הוגדר גבול, לא מזוהה חריגה.
export function isOutsideScenarioBoundary(
  position: Position,
  boundary: Polygon | null,
): boolean {
  if (boundary === null) {
    return false;
  }

  return !isPointInPolygon(position, boundary);
}