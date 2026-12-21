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
});