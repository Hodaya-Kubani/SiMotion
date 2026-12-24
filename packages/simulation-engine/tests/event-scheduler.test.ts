import { describe, expect, it } from 'vitest';
import { SimulationClock } from '../src/services/simulation-clock.js';

import {
  EntityCategory,
  EntityType,
  EntityEventType,
  type EntityEvent,
} from '@simotion/shared';

import { EventScheduler } from '../src/services/event-scheduler.js';
import { createRuntimeContext } from '../src/domain/runtime-context.js';
import type { ClockTick } from '../src/services/simulation-clock.js';

function makeEvent(id: string, atMs: number): EntityEvent {
  return {
    id,
    entityId: 'entity-1',
    type: EntityEventType.CHANGE_SPEED,
    atMs,
    durationMs: 0,
    payload: { speedMps: 10 },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

function makeContext(events: EntityEvent[]) {
  return createRuntimeContext({
    run: {
      id: 'run-1',
      durationMs: 5000,
      playbackSpeed: 1,
    },
    scenario: {
      id: 'scenario-1',
      name: 'Test scenario',
    },
    entities: [{
      id: 'entity-1',
      scenarioId: 'scenario-1',
      name: 'Test entity',
      category: EntityCategory.GROUND,
      type: EntityType.JEEP,
      geometry: {
        type: 'Point',
        coordinates: [34.8, 32.1],
      },
      createdBy: 'user-1',
      version: 0,
    }],
    events,
  });
}

function makeTick(
  previousTimeMs: number,
  currentTimeMs: number,
): ClockTick {
  return {
    previousTimeMs,
    currentTimeMs,
    deltaTimeMs: currentTimeMs - previousTimeMs,
  };
}

describe('EventScheduler', () => {
  const scheduler = new EventScheduler();

  it('collects initialization events', () => {
    const context = makeContext([
      makeEvent('event-1', 0),
      makeEvent('event-2', 0),
      makeEvent('event-3', 100),
    ]);

    const events = scheduler.collectInitialEvents(context);

    expect(events.map(event => event.id)).toEqual([
      'event-1',
      'event-2',
    ]);

    expect(context.nextEventIndex).toBe(2);
  });

  it('collects events across consecutive ticks', () => {
    const context = makeContext([
      makeEvent('event-1', 50),
      makeEvent('event-2', 100),
      makeEvent('event-3', 150),
    ]);

    const first = scheduler.collectTickEvents(
      context,
      makeTick(0, 100),
    );

    const second = scheduler.collectTickEvents(
      context,
      makeTick(100, 200),
    );

    expect(first.map(event => event.id))
      .toEqual(['event-1', 'event-2']);

    expect(second.map(event => event.id))
      .toEqual(['event-3']);

    expect(context.nextEventIndex).toBe(3);
  });

  it('preserves deterministic event ordering', () => {
    const context = makeContext([
      makeEvent('event-3', 100),
      makeEvent('event-1', 100),
      makeEvent('event-2', 100),
    ]);

    const events = scheduler.collectTickEvents(
      context,
      makeTick(0, 100),
    );

    expect(events.map(event => event.id)).toEqual([
      'event-1',
      'event-2',
      'event-3',
    ]);
  });

  it('does not collect the same event twice', () => {
    const context = makeContext([
      makeEvent('event-1', 100),
    ]);

    const tick = makeTick(0, 100);

    expect(scheduler.collectTickEvents(context, tick))
      .toHaveLength(1);

    expect(scheduler.collectTickEvents(context, tick))
      .toEqual([]);

    expect(context.events[0]?.status).toBe('PENDING');
  });

  it('rejects missed scheduled events', () => {
    const context = makeContext([
      makeEvent('event-1', 50),
    ]);

    expect(() =>
      scheduler.collectTickEvents(context, makeTick(100, 200)),
    ).toThrow(expect.objectContaining({
      code: 'INVALID_RUN_TRANSITION',
    }));
  });

  it('handles empty event lists', () => {
    const context = makeContext([]);

    expect(scheduler.collectInitialEvents(context)).toEqual([]);

    expect(scheduler.collectTickEvents(
      context,
      makeTick(0, 100),
    )).toEqual([]);

    expect(context.nextEventIndex).toBe(0);
  });

    it('schedules events across playback speed changes', () => {
    const clock = new SimulationClock();

    const context = makeContext([
        makeEvent('event-1', 0),
        makeEvent('event-2', 75),
        makeEvent('event-3', 150),
        makeEvent('event-4', 225),
        makeEvent('event-5', 300),
    ]);

    const initial = scheduler.collectInitialEvents(context);

    const firstTick = clock.nextTick(0, 0.75, 5000);
    const first = scheduler.collectTickEvents(context, firstTick);

    const secondTick = clock.nextTick(
        firstTick.currentTimeMs,
        1.5,
        5000,
    );

    const second = scheduler.collectTickEvents(context, secondTick);

    expect(initial.map(event => event.id)).toEqual(['event-1']);
    expect(first.map(event => event.id)).toEqual(['event-2']);
    expect(second.map(event => event.id)).toEqual([
        'event-3',
        'event-4',
    ]);

    expect(context.nextEventIndex).toBe(4);
    });
});