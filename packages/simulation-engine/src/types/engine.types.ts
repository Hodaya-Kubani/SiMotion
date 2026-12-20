import type { Geometry } from 'geojson';

export type SimulationEngineErrorCode =
  | 'INVALID_RUN_TRANSITION'
  | 'INVALID_SPEED'
  | 'MAX_ENTITIES_EXCEEDED'
  | 'RUN_NOT_FOUND'
  | 'RUN_ALREADY_EXISTS'
  | 'INVALID_INPUT';

export class SimulationEngineError extends Error {
  constructor(
    public readonly code: SimulationEngineErrorCode,
    message: string
  ) {
    super(message);
    this.name = 'SimulationEngineError';
  }
}

export interface TickDeltaPayload {
  runId: string;
  currentTimeMs: number;
  entities: Array<{
    id: string;
    geometry: Geometry;
    currentAltitude: {
      valueM: number;
      reference: 'GROUND' | 'SEA_LEVEL';
    } | null;
  }>;
}

export interface DevelopmentFixtureInput {
  runId: string;
  durationMs: number;
  playbackSpeed?: number;
}