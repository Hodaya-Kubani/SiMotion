import type { Anomaly, SimulationRunStatus } from '@simotion/shared';
import type {
  FiredEvent,
  SimulationResultData,
  TickDeltaPayload,
} from '../types/engine.types.js';

export interface EngineStatusPayload {
  runId: string;
  status: SimulationRunStatus;
  currentTimeMs: number;
  playbackSpeed: number;
}

export interface EngineAnomalyPayload {
  runId: string;
  anomaly: Anomaly;
}

export interface EngineCompletePayload {
  runId: string;
  status: 'COMPLETED' | 'STOPPED' | 'FAILED';
  currentTimeMs: number;
  result: SimulationResultData;
}

export interface SimulationEngineEvents {
  status: [payload: EngineStatusPayload];
  tick: [delta: TickDeltaPayload];
  event: [event: FiredEvent];
  anomaly: [payload: EngineAnomalyPayload];
  complete: [payload: EngineCompletePayload];
}