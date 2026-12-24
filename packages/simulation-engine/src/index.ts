export { SimulationEngineError } from './types/engine.types.js';
export type {
  SimulationEngineErrorCode,
  TickDeltaPayload,
  FiredEvent,
  SimulationResultData,
} from './types/engine.types.js';

export type {
  SimulationEngineEvents,
  EngineStatusPayload,
  EngineAnomalyPayload,
  EngineCompletePayload,
} from './events/engine.events.js';

export {
  SimulationClock,
  DEFAULT_CLOCK_CONFIG,
  validateRunConfig,
  computeNextTimeMs,
  type ClockConfig,
} from './services/simulation-clock.js';

export { SimulationEngine } from './core/simulation-engine.js';

export {
  createEngineConfig,
  DEFAULT_ENGINE_CONFIG,
  type EngineConfig,
} from './core/engine-config.js';

export type {
  ISimulationEngine,
  RunSnapshot,
} from './types/engine.types.js';

export type {
  SimulationInput,
} from './types/simulation-input.types.js';

export type { ClockTick } from './services/simulation-clock.js';

//for fixture
export type { DevFixtureOptions } from './core/simulation-engine.js';