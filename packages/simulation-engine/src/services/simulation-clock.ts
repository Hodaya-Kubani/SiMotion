import type { RuntimeContext } from '../domain/runtime-context.js';
import {
  ALLOWED_PLAYBACK_SPEEDS,
  DEFAULT_PLAYBACK_SPEED,
  TICK_MS,
  durationSchema,
  playbackSpeedSchema,
  type PlaybackSpeed,
} from '@simotion/shared';

import { SimulationEngineError } from '../types/engine.types.js';

import {
  clockConfigSchema,
  type ClockConfig,
} from '../schemas/clock-config.schema.js';

export type { ClockConfig } from '../schemas/clock-config.schema.js';

// Default clock configuration values
export const DEFAULT_CLOCK_CONFIG: ClockConfig = {
  tickMs: TICK_MS,
  allowedSpeeds: ALLOWED_PLAYBACK_SPEEDS,
  defaultSpeed: DEFAULT_PLAYBACK_SPEED,
};

// Validates run duration and playback speed, throwing a domain error if invalid
export function validateRunConfig(
  durationMs: number,
  playbackSpeed: number,
  config: ClockConfig = DEFAULT_CLOCK_CONFIG,
): asserts playbackSpeed is PlaybackSpeed {
  const configResult = clockConfigSchema.safeParse(config);

  if (!configResult.success) {
    const isSpeedError = configResult.error.issues.every(
      (issue) =>
        issue.path[0] === 'allowedSpeeds' ||
        issue.path[0] === 'defaultSpeed',
    );

    throw new SimulationEngineError(
      isSpeedError ? 'INVALID_SPEED' : 'INVALID_INPUT',
      configResult.error.issues
        .map((issue) => issue.message)
        .join('; '),
    );
  }

  if (!durationSchema.safeParse(durationMs).success) {
    throw new SimulationEngineError(
      'INVALID_INPUT',
      'Invalid simulation duration',
    );
  }

  if (
    !playbackSpeedSchema.safeParse(playbackSpeed).success ||
    !configResult.data.allowedSpeeds.includes(playbackSpeed)
  ) {
    throw new SimulationEngineError(
      'INVALID_SPEED',
      `Unsupported playbackSpeed: ${playbackSpeed}`,
    );
  }
}

// Computes the next simulation timestamp per tick, clamped to total duration
export function computeNextTimeMs(
  currentTimeMs: number,
  playbackSpeed: number,
  durationMs: number,
  tickMs: number = TICK_MS
): number {
  const next = currentTimeMs + tickMs * playbackSpeed;
  return next >= durationMs ? durationMs : next;
}

export interface ClockTick {
  previousTimeMs: number;
  currentTimeMs: number;
  deltaTimeMs: number;
}

// Manages simulation clock logic using default or custom configuration
export class SimulationClock {
  public readonly config: ClockConfig;

  // Initializes the clock with provided or default config
  constructor(config: ClockConfig = DEFAULT_CLOCK_CONFIG) {
    this.config = config;
  }
  // Validates run parameters against this clock's configuration
  public validate(
    durationMs: number,
    playbackSpeed: number
  ): asserts playbackSpeed is PlaybackSpeed {
    validateRunConfig(durationMs, playbackSpeed, this.config);
  }
  // Calculates the next timestamp using this clock's tick interval
  public nextTimeMs(
    currentTimeMs: number,
    playbackSpeed: number,
    durationMs: number
  ): number {
    return computeNextTimeMs(
      currentTimeMs,
      playbackSpeed,
      durationMs,
      this.config.tickMs
    );
  }

  //The function provides the engine services with the previous time, the current time, and the precise time difference between them.
  public nextTick(
    currentTimeMs: number,
    playbackSpeed: number,
    durationMs: number,
  ): ClockTick {
    const nextTimeMs = this.nextTimeMs(
      currentTimeMs,
      playbackSpeed,
      durationMs,
    );

    return {
      previousTimeMs: currentTimeMs,
      currentTimeMs: nextTimeMs,
      deltaTimeMs: nextTimeMs - currentTimeMs,
    };
  }

  // Validates the run configuration, extracts the required timing fields, and starts a fixed-interval tick loop.
  public startTimer(
    context: Pick<RuntimeContext, 'timer' | 'durationMs' | 'playbackSpeed'>,
    onTick: () => void,
  ): void {
    if (context.timer !== null) {
      throw new SimulationEngineError(
        'INVALID_RUN_TRANSITION',
        'Simulation timer is already running',
      );
    }

    validateRunConfig(
      context.durationMs,
      context.playbackSpeed,
      this.config,
    );

    context.timer = setInterval(onTick, this.config.tickMs);
  }

  //stop the timer
  public stopTimer(
    context: Pick<RuntimeContext, 'timer'>,
  ): void {
    if (context.timer !== null) {
      clearInterval(context.timer);
      context.timer = null;
    }
  }
}