import type { EventEmitter } from 'node:events';
import type { SimulationEngineEvents } from '../events/engine.events.js';
import type { SimulationInput } from './simulation-input.types.js';
import type { Geometry } from 'geojson';
import type {
  Anomaly,
  EntityEventType,
  SimulationResult,
  SimulationRunStatus,
} from '@simotion/shared';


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

export interface FiredEvent {
  runId: string;
  eventId: string;
  entityId: string;
  type: EntityEventType;
  atMs: number;
  durationMs: number;
  payload: Record<string, unknown>;
}

export type SimulationResultData = Omit<
  SimulationResult,
  'id' | 'createdAt'
>;

export type RuntimeStatistics = Pick<
  SimulationResult,
  | 'totalEntities'
  | 'totalEvents'
  | 'executedEvents'
  | 'failedEvents'
>;

export interface RuntimeEntityDisplay {
  color?: string;
  visible?: boolean;
  opacity?: number;
  status?: string;
}

export interface RunSnapshot {
  runId: string;
  scenarioId: string;
  status: SimulationRunStatus;
  currentTimeMs: number;
  durationMs: number;
  playbackSpeed: number;

  entities: Array<
    TickDeltaPayload['entities'][number] & {
      display: RuntimeEntityDisplay;
    }
  >;

  anomalies: Anomaly[];
}

export interface ISimulationEngine
  extends EventEmitter<SimulationEngineEvents> {

  start(input: SimulationInput): Promise<void>;

  pause(runId: string): Promise<void>;

  resume(runId: string): Promise<void>;

  stop(runId: string): Promise<void>;

  setSpeed(runId: string, speed: number): Promise<void>;

  snapshot(runId: string): RunSnapshot | null;

  releaseRun(runId: string): void;

  shutdown(): Promise<void>;
}