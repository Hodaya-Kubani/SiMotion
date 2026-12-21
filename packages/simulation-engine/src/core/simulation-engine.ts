import { EventEmitter } from 'node:events';
import { SimulationRunStatus } from '@simotion/shared';
import type { SimulationEngineEvents } from '../events/engine.events.js';
import {
  SimulationEngineError,
  type SimulationResultData,
  type TickDeltaPayload,
} from '../types/engine.types.js';
import {
  computeNextTimeMs,
  DEFAULT_CLOCK_CONFIG,
  validateRunConfig,
  type ClockConfig,
} from '../services/simulation-clock.js';

export interface DevFixtureOptions {
  runId: string;
  durationMs?: number;
  playbackSpeed?: number;
  clockConfig?: ClockConfig;
}

/**
 * Minimal in-memory engine foundation for M1-05 (Issue #7).
 * Does not implement full ISimulationEngine lifecycle controls.
 */
export class SimulationEngine extends EventEmitter {
  private timer: ReturnType<typeof setInterval> | null = null;
  private isFinished = false;

  public override on<E extends keyof SimulationEngineEvents>(
    eventName: E,
    listener: (...args: SimulationEngineEvents[E]) => void
  ): this {
    return super.on(eventName, listener);
  }

  public override emit<E extends keyof SimulationEngineEvents>(
    eventName: E,
    ...args: SimulationEngineEvents[E]
  ): boolean {
    return super.emit(eventName, ...args);
  }

  public runDevFixture(options: DevFixtureOptions): void {
    const clockConfig = options.clockConfig ?? DEFAULT_CLOCK_CONFIG;
    const durationMs = options.durationMs ?? 500;
    const playbackSpeed = options.playbackSpeed ?? clockConfig.defaultSpeed;

    validateRunConfig(durationMs, playbackSpeed, clockConfig);
    this.clearTimer();

    let currentTimeMs = 0;
    this.isFinished = false;

    this.emit('status', {
      runId: options.runId,
      status: SimulationRunStatus.RUNNING,
      currentTimeMs,
      playbackSpeed,
    });

    this.timer = setInterval(() => {
      if (this.isFinished) {
        this.clearTimer();
        return;
      }

      currentTimeMs = computeNextTimeMs(
        currentTimeMs,
        playbackSpeed,
        durationMs,
        clockConfig.tickMs
      );

      const delta: TickDeltaPayload = {
        runId: options.runId,
        currentTimeMs,
        entities: [],
      };
      this.emit('tick', delta);

      if (currentTimeMs >= durationMs) {
        this.isFinished = true;
        this.clearTimer();

        this.emit('status', {
          runId: options.runId,
          status: SimulationRunStatus.COMPLETED,
          currentTimeMs,
          playbackSpeed,
        });

        const result: SimulationResultData = {
          runId: options.runId,
          status: SimulationRunStatus.COMPLETED,
          totalEntities: 0,
          totalEvents: 0,
          executedEvents: 0,
          failedEvents: 0,
          totalAnomalies: 0,
          failureReason: null,
          anomalies: [],
        };

        this.emit('complete', {
          runId: options.runId,
          status: 'COMPLETED',
          currentTimeMs,
          result,
        });
      }
    }, clockConfig.tickMs);
  }

  public pause(): never {
    throw new SimulationEngineError(
      'INVALID_RUN_TRANSITION',
      'pause is not implemented in M1-05'
    );
  }

  public resume(): never {
    throw new SimulationEngineError(
      'INVALID_RUN_TRANSITION',
      'resume is not implemented in M1-05'
    );
  }

  public stop(): never {
    throw new SimulationEngineError(
      'INVALID_RUN_TRANSITION',
      'stop is not implemented in M1-05'
    );
  }

  public setSpeed(): never {
    throw new SimulationEngineError(
      'INVALID_SPEED',
      'setSpeed is not implemented in M1-05'
    );
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}