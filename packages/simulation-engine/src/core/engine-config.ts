import {
  MAX_ENTITIES,
  MIN_DURATION_MS,
  MAX_DURATION_MS,
} from '@simotion/shared';

import { DEFAULT_CLOCK_CONFIG } from '../services/simulation-clock.js';
import { SimulationEngineError } from '../types/engine.types.js';

import {
  engineConfigSchema,
  type EngineConfig,
} from '../schemas/engine-config.schema.js';

export type { EngineConfig } from '../schemas/engine-config.schema.js';

export const DEFAULT_ENGINE_CONFIG: Readonly<EngineConfig> = {
  ...DEFAULT_CLOCK_CONFIG,

  maxEntities: MAX_ENTITIES,
  minDurationMs: MIN_DURATION_MS,
  maxDurationMs: MAX_DURATION_MS,

  proximityM: 50,
  collisionM: 10,
  boundsBufferM: 20,
};

export function createEngineConfig(
  overrides: Partial<EngineConfig> = {},
): EngineConfig {
  const result = engineConfigSchema.safeParse({
    ...DEFAULT_ENGINE_CONFIG,
    ...overrides,
  });

  if (!result.success) {
    const isSpeedError = result.error.issues.every(
      (issue) =>
        issue.path[0] === 'allowedSpeeds' ||
        issue.path[0] === 'defaultSpeed',
    );

    throw new SimulationEngineError(
      isSpeedError ? 'INVALID_SPEED' : 'INVALID_INPUT',
      result.error.issues
        .map((issue) => issue.message)
        .join('; '),
    );
  }

  return result.data;
}