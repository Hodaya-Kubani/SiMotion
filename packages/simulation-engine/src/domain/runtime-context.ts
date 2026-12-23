//ריכוז כל המידע הנדרש לניהול הרצה אחת של הסימולציה בזיכרון.
import type { Polygon } from 'geojson';
import type { Anomaly } from '@simotion/shared';

import type { RuntimeEntity } from './runtime-entity.js';
import type { RuntimeEvent } from './runtime-event.js';
import type { RuntimeStatistics } from '../types/engine.types.js';

import { SimulationRunStatus } from '@simotion/shared';
import type { SimulationInput } from '../types/simulation-input.types.js';

import { createRuntimeEntity } from './runtime-entity.js';
import { createRuntimeEvent } from './runtime-event.js';

export interface RuntimeContext {
  runId: string;
  scenarioId: string;
  status: SimulationRunStatus;
  currentTimeMs: number;
  durationMs: number;
  playbackSpeed: number;

  entities: Map<string, RuntimeEntity>;
  events: RuntimeEvent[];
  statistics: RuntimeStatistics;
  anomalies: Anomaly[];

  nextEventIndex: number;
  boundary: Polygon | null;
  activeConditions: Set<string>;
  timer: NodeJS.Timeout | null;
}
//קבלת SimulationInput מהשרת ובניית מצב ההרצה הראשוני בזיכרון.
export function createRuntimeContext(
  input: SimulationInput,
): RuntimeContext {
  const entities = new Map<string, RuntimeEntity>();

  for (const entity of input.entities) {
    entities.set(
      entity.id,
      createRuntimeEntity(entity, input.run.id),
    );
  }

  const events = [...input.events]
    .sort((a, b) =>
      a.atMs - b.atMs ||
      Date.parse(a.createdAt) - Date.parse(b.createdAt) ||
      a.id.localeCompare(b.id)
    )
    .map(createRuntimeEvent);

  return {
    runId: input.run.id,
    scenarioId: input.scenario.id,
    status: SimulationRunStatus.INITIALIZING,
    currentTimeMs: 0,
    durationMs: input.run.durationMs,
    playbackSpeed: input.run.playbackSpeed,

    entities,
    events,

    statistics: {
      totalEntities: entities.size,
      totalEvents: events.length,
      executedEvents: 0,
      failedEvents: 0,
    },

    anomalies: [],
    nextEventIndex: 0,
    boundary: input.scenario.boundary ? structuredClone(input.scenario.boundary) : null,
    activeConditions: new Set<string>(),
    timer: null,
  };
}
