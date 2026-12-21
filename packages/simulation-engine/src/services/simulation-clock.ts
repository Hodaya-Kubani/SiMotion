/**
 * Simulation Clock Service
 * Manages simulation time progression, tick calculations, and validation
 * of run duration and playback speed constraints.
 */
import {
  ALLOWED_PLAYBACK_SPEEDS,
  DEFAULT_PLAYBACK_SPEED,
  MAX_DURATION_MS,
  MIN_DURATION_MS,
  TICK_MS,
  type PlaybackSpeed,
} from '@simotion/shared';
import { SimulationEngineError } from '../types/engine.types.js';

// Type definition for clock configuration
export interface ClockConfig {
  tickMs: number;
  allowedSpeeds: readonly number[];
  defaultSpeed: number;
}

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
  config: ClockConfig = DEFAULT_CLOCK_CONFIG
): asserts playbackSpeed is PlaybackSpeed {
    if (
      !Number.isSafeInteger(config.tickMs) ||
      config.tickMs <= 0 ||
      config.tickMs > 2_147_483_647
  ) {
      throw new SimulationEngineError(
        'INVALID_INPUT',
        'tickMs must be a valid positive timer interval'
      );
  }
  if (
    !Number.isSafeInteger(durationMs) ||
    durationMs < MIN_DURATION_MS ||
    durationMs > MAX_DURATION_MS
  ) {
    throw new SimulationEngineError(
      'INVALID_INPUT',
      `durationMs must be between ${MIN_DURATION_MS} and ${MAX_DURATION_MS}`
    );
  }

  if (
    !Number.isFinite(playbackSpeed) ||
    playbackSpeed <= 0 ||
    !ALLOWED_PLAYBACK_SPEEDS.some( speed => speed === playbackSpeed) ||
    !config.allowedSpeeds.includes(playbackSpeed)
  ) {
    throw new SimulationEngineError(
      'INVALID_SPEED',
      `Unsupported playbackSpeed: ${playbackSpeed}`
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
}