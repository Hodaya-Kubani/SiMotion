//מייצג את מצב הישות בזיכרון במהלך הסימולציה.
import type { Geometry, Position } from 'geojson';
import type { EntityCategory, EntityType, Entity, AreaType} from '@simotion/shared';
import type { RuntimeEntityDisplay } from '../types/engine.types.js';

export interface RuntimeEntity {
  id: string;
  scenarioId: string;
  runId: string;
  name: string;
  category: EntityCategory;
  type: EntityType;
  areaType?: AreaType;
  geometry: Geometry;
  createdBy: string;

  currentAltitude: {
    valueM: number;
    reference: 'GROUND' | 'SEA_LEVEL';
  } | null;

  speedMps: number;
  headingDeg: number;
  display: RuntimeEntityDisplay;
  dirty: boolean;

  circularMotion: {
    center: Position;
    radiusM: number;
    speedMps: number;
    currentAngleDeg: number;
  } | null;

  altitudeTransition: {
    targetAltitudeM: number;
    rateMps: number;
  } | null;

  [key: string]: unknown;
}

export function createRuntimeEntity(
  entity: Entity,
  runId: string,
): RuntimeEntity {
  return {
    ...structuredClone(entity),
    runId,
    currentAltitude: null,
    speedMps: 0,
    headingDeg: 0,
    display: {},
    dirty: false,
    circularMotion: null,
    altitudeTransition: null,
  };
}