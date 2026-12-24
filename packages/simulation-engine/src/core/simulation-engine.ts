import { EventEmitter } from 'node:events';
import { SimulationRunStatus } from '@simotion/shared';

import type { RuntimeContext } from '../domain/runtime-context.js';
import type { SimulationEngineEvents } from '../events/engine.events.js';

import {
  SimulationEngineError,
  type SimulationResultData,
  type TickDeltaPayload,
} from '../types/engine.types.js';

import {
  SimulationClock,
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
 * In-memory simulation engine with a development fixture.
 * Full simulation lifecycle controls are not implemented yet.
 */
export class SimulationEngine extends EventEmitter<SimulationEngineEvents> {
  private isFinished = false;
  private isRunning = false;

  public runDevFixture(options: DevFixtureOptions): void {
    if (this.isRunning) {
      throw new SimulationEngineError(
        'INVALID_RUN_TRANSITION',
        'A development fixture is already running',
      );
    }

    if (!options.runId.trim()) {
      throw new SimulationEngineError(
        'INVALID_INPUT',
        'runId must not be empty',
      );
    }

    const clockConfig = options.clockConfig ?? DEFAULT_CLOCK_CONFIG;
    const durationMs = options.durationMs ?? 1000;
    const playbackSpeed = options.playbackSpeed ?? clockConfig.defaultSpeed;

    validateRunConfig(durationMs, playbackSpeed, clockConfig);

    const clock = new SimulationClock(clockConfig);

    const timerContext: Pick<
      RuntimeContext,
      'timer' | 'durationMs' | 'playbackSpeed'
    > = {
      timer: null,
      durationMs,
      playbackSpeed,
    };

    this.isRunning = true;
    this.isFinished = false;

    let currentTimeMs = 0;

    this.emit('status', {
      runId: options.runId,
      status: SimulationRunStatus.RUNNING,
      currentTimeMs,
      playbackSpeed,
    });

    clock.startTimer(timerContext, () => {
      if (this.isFinished) {
        clock.stopTimer(timerContext);
        return;
      }

      currentTimeMs = clock.nextTick(
        currentTimeMs,
        playbackSpeed,
        durationMs,
      ).currentTimeMs;

      const delta: TickDeltaPayload = {
        runId: options.runId,
        currentTimeMs,
        entities: [],
      };

      this.emit('tick', delta);

      if (currentTimeMs >= durationMs) {
        this.isFinished = true;
        clock.stopTimer(timerContext);

        this.emit('status', {
          runId: options.runId,
          status: SimulationRunStatus.COMPLETED,
          currentTimeMs,
          playbackSpeed,
        });

        const result: SimulationResultData = {
          runId: options.runId,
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

        this.isRunning = false;
      }
    });
  }

  public pause(): never {
    throw new SimulationEngineError(
      'INVALID_RUN_TRANSITION',
      'pause is not implemented in M1-05',
    );
  }

  public resume(): never {
    throw new SimulationEngineError(
      'INVALID_RUN_TRANSITION',
      'resume is not implemented in M1-05',
    );
  }

  public stop(): never {
    throw new SimulationEngineError(
      'INVALID_RUN_TRANSITION',
      'stop is not implemented in M1-05',
    );
  }

  public setSpeed(): never {
    throw new SimulationEngineError(
      'INVALID_SPEED',
      'setSpeed is not implemented in M1-05',
    );
  }
}