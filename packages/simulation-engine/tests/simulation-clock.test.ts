import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SimulationClock } from '../src/services/simulation-clock.js';
import type { RuntimeContext } from '../src/domain/runtime-context.js';

function makeContext(): Pick<
  RuntimeContext,
  'timer' | 'durationMs' | 'playbackSpeed'
> {
  return {
    timer: null,
    durationMs: 5000,
    playbackSpeed: 1,
  };
}

describe('SimulationClock', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('calculates tick timestamps', () => {
    const clock = new SimulationClock();

    expect(clock.nextTick(100, 1, 5000)).toEqual({
      previousTimeMs: 100,
      currentTimeMs: 200,
      deltaTimeMs: 100,
    });
  });

  it('respects playback speed', () => {
    const clock = new SimulationClock();

    expect(clock.nextTick(0, 1.5, 5000).deltaTimeMs)
      .toBe(150);
  });

  it('clamps the final tick to duration', () => {
    const clock = new SimulationClock();

    expect(clock.nextTick(4970, 1, 5000)).toEqual({
      previousTimeMs: 4970,
      currentTimeMs: 5000,
      deltaTimeMs: 30,
    });
  });

  it('starts a timer and invokes tick callback', () => {
    const clock = new SimulationClock();
    const context = makeContext();
    const onTick = vi.fn();

    clock.startTimer(context, onTick);

    expect(context.timer).not.toBeNull();

    vi.advanceTimersByTime(300);

    expect(onTick).toHaveBeenCalledTimes(3);
  });

  it('rejects duplicate timers', () => {
    const clock = new SimulationClock();
    const context = makeContext();

    clock.startTimer(context, vi.fn());

    expect(() => clock.startTimer(context, vi.fn()))
      .toThrow(expect.objectContaining({
        code: 'INVALID_RUN_TRANSITION',
      }));

    expect(vi.getTimerCount()).toBe(1);
  });

  it('stops timer and clears its reference', () => {
    const clock = new SimulationClock();
    const context = makeContext();
    const onTick = vi.fn();

    clock.startTimer(context, onTick);
    clock.stopTimer(context);

    expect(context.timer).toBeNull();

    vi.advanceTimersByTime(500);

    expect(onTick).not.toHaveBeenCalled();
  });

  it('allows stopping an inactive timer', () => {
    const clock = new SimulationClock();
    const context = makeContext();

    expect(() => clock.stopTimer(context)).not.toThrow();
    expect(context.timer).toBeNull();
  });

  it('manages independent timers for multiple runs', () => {
    const clock = new SimulationClock();
    const first = makeContext();
    const second = makeContext();

    const firstTick = vi.fn();
    const secondTick = vi.fn();

    clock.startTimer(first, firstTick);
    clock.startTimer(second, secondTick);

    vi.advanceTimersByTime(200);

    expect(firstTick).toHaveBeenCalledTimes(2);
    expect(secondTick).toHaveBeenCalledTimes(2);

    clock.stopTimer(first);

    vi.advanceTimersByTime(200);

    expect(firstTick).toHaveBeenCalledTimes(2);
    expect(secondTick).toHaveBeenCalledTimes(4);

    clock.stopTimer(second);

    expect(vi.getTimerCount()).toBe(0);
    });
});