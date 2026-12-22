/**
 * Unit tests for the M1-05 simulation-engine foundation:
 * clock validation/clamping, dev fixture event flow & timer cleanup, and unimplemented control errors.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_CLOCK_CONFIG,
  SimulationClock,
  SimulationEngine,
  SimulationEngineError,
  computeNextTimeMs,
  validateRunConfig,
  type SimulationEngineEvents,
} from '../src/index.js';

describe('simulation-engine foundation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('validates durationMs and playbackSpeed via validateRunConfig', () => {
    expect(() => validateRunConfig(0, 1, DEFAULT_CLOCK_CONFIG)).toThrowError(
      SimulationEngineError
    );
    expect(() => validateRunConfig(500, 1, DEFAULT_CLOCK_CONFIG)).toThrowError(
      SimulationEngineError
    );
    expect(() => validateRunConfig(-100, 1, DEFAULT_CLOCK_CONFIG)).toThrowError(
      SimulationEngineError
    );
    expect(() =>
      validateRunConfig(Number.NaN, 1, DEFAULT_CLOCK_CONFIG)
    ).toThrowError(SimulationEngineError);
    expect(() =>
      validateRunConfig(5000, 3, DEFAULT_CLOCK_CONFIG)
    ).toThrowError(SimulationEngineError);

    try {
      validateRunConfig(500, 1, DEFAULT_CLOCK_CONFIG);
      expect.unreachable('Expected SimulationEngineError');
    } catch (err) {
      expect(err).toBeInstanceOf(SimulationEngineError);
      expect((err as SimulationEngineError).code).toBe('INVALID_INPUT');
    }

    try {
      validateRunConfig(5000, 3, DEFAULT_CLOCK_CONFIG);
      expect.unreachable('Expected SimulationEngineError');
    } catch (err) {
      expect(err).toBeInstanceOf(SimulationEngineError);
      expect((err as SimulationEngineError).code).toBe('INVALID_SPEED');
    }
  });

  it('rejects invalid runDevFixture options before starting a timer', () => {
    const engine = new SimulationEngine();
    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');

    expect(() =>
      engine.runDevFixture({ runId: 'run-bad-dur', durationMs: 500 })
    ).toThrowError(SimulationEngineError);

    expect(() =>
      engine.runDevFixture({
        runId: 'run-bad-speed',
        durationMs: 5000,
        playbackSpeed: 99,
      })
    ).toThrowError(SimulationEngineError);

    expect(clearIntervalSpy).not.toHaveBeenCalled();
    clearIntervalSpy.mockRestore();
  });

  it('clamps computeNextTimeMs to durationMs across speeds', () => {
    expect(computeNextTimeMs(950, 1, 1000, 100)).toBe(1000);
    expect(computeNextTimeMs(0, 2, 350, 100)).toBe(200);
    expect(computeNextTimeMs(200, 2, 350, 100)).toBe(350);
    expect(computeNextTimeMs(0, 0.5, 100, 100)).toBe(50);
  });

  it('runs dev fixture, emits lifecycle events, resets counters, and stops trailing ticks', () => {
    const engine = new SimulationEngine();
    const statuses: string[] = [];
    const ticks: number[] = [];
    const events: unknown[] = [];
    const anomalies: unknown[] = [];
    const completes: Array<{
      status: string;
      totalEntities: number;
      totalEvents: number;
    }> = [];

    const onStatus: SimulationEngineEvents['status'][0] extends infer P
      ? (payload: P) => void
      : never = (payload) => statuses.push(payload.status);

    engine.on('status', onStatus);
    engine.on('tick', (delta) => ticks.push(delta.currentTimeMs));
    engine.on('event', (ev) => events.push(ev));
    engine.on('anomaly', (an) => anomalies.push(an));
    engine.on('complete', (payload) => {
      completes.push({
        status: payload.status,
        totalEntities: payload.result.totalEntities,
        totalEvents: payload.result.totalEvents,
      });
    });

    engine.runDevFixture({
      runId: 'run-1',
      durationMs: 1000,
      playbackSpeed: 1,
    });

    vi.advanceTimersByTime(1000);

    expect(statuses).toEqual(['RUNNING', 'COMPLETED']);
    expect(ticks).toEqual([100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]);
    expect(events).toEqual([]);
    expect(anomalies).toEqual([]);
    expect(completes).toEqual([
      { status: 'COMPLETED', totalEntities: 0, totalEvents: 0 },
    ]);

    vi.advanceTimersByTime(1000);
    expect(ticks).toEqual([100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]);
    expect(completes).toHaveLength(1);
  });

  it('throws SimulationEngineError with expected codes for unimplemented controls', () => {
    const engine = new SimulationEngine();

    for (const fn of [
      () => engine.pause(),
      () => engine.resume(),
      () => engine.stop(),
    ]) {
      try {
        fn();
        expect.unreachable('Expected SimulationEngineError');
      } catch (err) {
        expect(err).toBeInstanceOf(SimulationEngineError);
        expect((err as SimulationEngineError).code).toBe('INVALID_RUN_TRANSITION');
      }
    }

    try {
      engine.setSpeed();
      expect.unreachable('Expected SimulationEngineError');
    } catch (err) {
      expect(err).toBeInstanceOf(SimulationEngineError);
      expect((err as SimulationEngineError).code).toBe('INVALID_SPEED');
    }
  });

  it('exposes SimulationClock from public entry point', () => {
    expect(SimulationClock).toBeDefined();
    expect(DEFAULT_CLOCK_CONFIG.tickMs).toBeGreaterThan(0);
  });
    // Verifies that default fixture options are valid
  it('runs dev fixture with default options', () => {
    const engine = new SimulationEngine();
    const onComplete = vi.fn();

    engine.on('complete', onComplete);

    engine.runDevFixture({ runId: 'run-default' });

    vi.advanceTimersByTime(1000);

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({
      runId: 'run-default',
      status: 'COMPLETED',
      currentTimeMs: 1000,
      result: {
        runId: 'run-default',
        totalEntities: 0,
        totalEvents: 0,
        executedEvents: 0,
        failedEvents: 0,
        totalAnomalies: 0,
        failureReason: null,
        anomalies: [],
      },
    });

    expect(vi.getTimerCount()).toBe(0);
  });

  // Prevents overlapping fixture runs
  it('rejects concurrent fixture runs', () => {
    const engine = new SimulationEngine();
    const onComplete = vi.fn();

    engine.on('complete', onComplete);

    engine.runDevFixture({
      runId: 'run-first',
      durationMs: 1000,
    });

    expect(() =>
      engine.runDevFixture({
        runId: 'run-second',
        durationMs: 1000,
      })
    ).toThrowError(
      expect.objectContaining({
        code: 'INVALID_RUN_TRANSITION',
      })
    );

    expect(vi.getTimerCount()).toBe(1);

    vi.advanceTimersByTime(1000);

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({
        runId: 'run-first',
      })
    );
  });

  // Rejects missing or whitespace-only run identifiers
  it('rejects empty run identifiers', () => {
    const engine = new SimulationEngine();

    for (const runId of ['', '   ']) {
      expect(() =>
        engine.runDevFixture({ runId })
      ).toThrowError(
        expect.objectContaining({
          code: 'INVALID_INPUT',
        })
      );
    }

    expect(vi.getTimerCount()).toBe(0);
  });

  // Verifies actual fixture progression at double speed
  it('advances simulation time at double playback speed', () => {
    const engine = new SimulationEngine();
    const ticks: number[] = [];

    engine.on('tick', (delta) => {
      ticks.push(delta.currentTimeMs);
    });

    engine.runDevFixture({
      runId: 'run-double-speed',
      durationMs: 1000,
      playbackSpeed: 2,
    });

    vi.advanceTimersByTime(500);

    expect(ticks).toEqual([
      200, 400, 600, 800, 1000,
    ]);

    expect(vi.getTimerCount()).toBe(0);
  });

  // Rejects invalid clock configuration and run parameters
  it('rejects invalid clock and run configuration', () => {
    for (const tickMs of [
      0,
      -100,
      0.5,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      2_147_483_648,
    ]) {
      expect(() =>
        validateRunConfig(1000, 1, {
          ...DEFAULT_CLOCK_CONFIG,
          tickMs,
        })
      ).toThrowError(
        expect.objectContaining({
          code: 'INVALID_INPUT',
        })
      );
    }

    expect(() =>
      validateRunConfig(1000.5, 1)
    ).toThrowError(
      expect.objectContaining({
        code: 'INVALID_INPUT',
      })
    );

    expect(() =>
      validateRunConfig(1000, 3, {
        ...DEFAULT_CLOCK_CONFIG,
        allowedSpeeds: [1, 3],
      })
    ).toThrowError(
      expect.objectContaining({
        code: 'INVALID_SPEED',
      })
    );
  });

  // Allows a new fixture after the previous one completes
  it('allows a new fixture after completion', () => {
    const engine = new SimulationEngine();
    const completedRuns: string[] = [];

    engine.on('complete', (payload) => {
      completedRuns.push(payload.runId);
    });

    engine.runDevFixture({ runId: 'run-first' });

    vi.advanceTimersByTime(1000);

    engine.runDevFixture({ runId: 'run-second' });

    vi.advanceTimersByTime(1000);

    expect(completedRuns).toEqual([
      'run-first',
      'run-second',
    ]);

    expect(vi.getTimerCount()).toBe(0);
  });
});