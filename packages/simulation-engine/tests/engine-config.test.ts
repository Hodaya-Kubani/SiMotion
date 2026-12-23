import { describe, expect, it } from 'vitest';
import { MAX_ENTITIES } from '@simotion/shared';

import {
  createEngineConfig,
  DEFAULT_ENGINE_CONFIG,
} from '../src/core/engine-config.js';

import type { EngineConfig } from '../src/core/engine-config.js';

describe('EngineConfig', () => {
  it('creates valid default configuration', () => {
    expect(createEngineConfig()).toEqual(DEFAULT_ENGINE_CONFIG);
  });

  it('applies overrides without changing defaults', () => {
    const config = createEngineConfig({
      proximityM: 30,
    });

    expect(config.proximityM).toBe(30);
    expect(config.collisionM).toBe(10);
    expect(DEFAULT_ENGINE_CONFIG.proximityM).toBe(50);
  });

  it('accepts updated playback speeds', () => {
    expect(createEngineConfig().allowedSpeeds).toEqual([
      0.5, 0.75, 1, 1.25, 1.5, 2,
    ]);
  });

  it('rejects invalid engine configuration', () => {
    const cases: Partial<EngineConfig>[] = [
      { tickMs: 0 },
      { maxEntities: 0 },
      { maxEntities: MAX_ENTITIES + 1 },
      { minDurationMs: 2000, maxDurationMs: 1000 },
      { proximityM: 0 },
      { collisionM: 0 },
      { collisionM: 50 },
      { boundsBufferM: -1 },
    ];

    for (const overrides of cases) {
      expect(() => createEngineConfig(overrides))
        .toThrowError(
          expect.objectContaining({
            code: 'INVALID_INPUT',
          }),
        );
    }
  });

  it('rejects invalid playback configuration', () => {
    const cases: Partial<EngineConfig>[] = [
      { allowedSpeeds: [] },
      { allowedSpeeds: [1, 5] },
      { defaultSpeed: 10 },
      { allowedSpeeds: [0.5, 2], defaultSpeed: 1 },
    ];

    for (const overrides of cases) {
      expect(() => createEngineConfig(overrides))
        .toThrowError(
          expect.objectContaining({
            code: 'INVALID_SPEED',
          }),
        );
    }
  });
});