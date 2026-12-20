import type { SimulationRunStatus } from '@simotion/shared';
import type { TickDeltaPayload } from '../types/engine.types.js';

export interface EngineStatusPayload {
  runId: string;
  status: SimulationRunStatus;
  currentTimeMs: number;
  playbackSpeed: number;
}

// TODO(issue-4): Add `event`, `anomaly`, and `complete` once their Shared contracts are exported.
export interface SimulationEngineEvents {
  status: [payload: EngineStatusPayload];
  tick: [payload: TickDeltaPayload];
}