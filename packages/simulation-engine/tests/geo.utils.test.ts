import { describe, expect, it } from 'vitest';
import type { Polygon, Position } from 'geojson';

import {
  calculateDistanceM,
  calculateDestination,
  calculateMidpoint,
  isPointInPolygon,
  isOutsideScenarioBoundary,
} from '../src/utils/geo.utils.js';

const polygon: Polygon = {
  type: 'Polygon',
  coordinates: [[
    [0, 0],
    [2, 0],
    [2, 2],
    [0, 2],
    [0, 0],
  ]],
};

describe('Geospatial utilities', () => {
  it('calculates geographic distance in meters', () => {
    const result = calculateDistanceM([0, 0], [1, 0]);

    expect(result).toBeGreaterThan(111000);
    expect(result).toBeLessThan(112000);
    expect(calculateDistanceM([0, 0], [0, 0])).toBe(0);
  });

  it('calculates destination without mutating origin', () => {
    const origin: Position = [0, 0];

    const result = calculateDestination(origin, 1000, 90);

    expect(calculateDistanceM(origin, result))
      .toBeCloseTo(1000, 3);

    expect(result[0]).toBeGreaterThan(0);
    expect(result[1]).toBeCloseTo(0);
    expect(origin).toEqual([0, 0]);
  });

  it('calculates geographic midpoint', () => {
    const result = calculateMidpoint([0, 0], [2, 0]);

    expect(result[0]).toBeCloseTo(1);
    expect(result[1]).toBeCloseTo(0);
  });

  it('identifies points inside and outside a polygon', () => {
    expect(isPointInPolygon([1, 1], polygon)).toBe(true);
    expect(isPointInPolygon([3, 1], polygon)).toBe(false);
  });

  it('includes polygon boundaries', () => {
    expect(isPointInPolygon([0, 1], polygon)).toBe(true);
    expect(isPointInPolygon([0, 0], polygon)).toBe(true);
  });

  it('skips boundary checks when no boundary is defined', () => {
    expect(isOutsideScenarioBoundary([3, 1], null))
      .toBe(false);
  });

  it('detects points outside scenario boundaries', () => {
    expect(isOutsideScenarioBoundary([3, 1], polygon))
      .toBe(true);

    expect(isOutsideScenarioBoundary([1, 1], polygon))
      .toBe(false);

    expect(isOutsideScenarioBoundary([0, 1], polygon))
      .toBe(false);
  });
});