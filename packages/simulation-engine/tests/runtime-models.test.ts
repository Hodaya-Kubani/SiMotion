import { describe, expect, it } from 'vitest';

import {
  EntityCategory,
  EntityType,
  EntityEventType,
  SimulationRunStatus,
  AreaType,
  type Entity,
  type EntityEvent,
} from '@simotion/shared';

import { createRuntimeEntity } from '../src/domain/runtime-entity.js';
import { createRuntimeEvent } from '../src/domain/runtime-event.js';
import { createRuntimeContext } from '../src/domain/runtime-context.js';
import type { SimulationInput } from '../src/types/simulation-input.types.js';

function makeEntity(): Entity {
  return {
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
  };
}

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

describe('Runtime models', () => {
  it('initializes runtime entity', () => {
    const entity = createRuntimeEntity(makeEntity(), 'run-1');

    expect(entity.runId).toBe('run-1');
    expect(entity.speedMps).toBe(0);
    expect(entity.headingDeg).toBe(0);
    expect(entity.currentAltitude).toBeNull();
    expect(entity.display).toEqual({});
    expect(entity.dirty).toBe(false);
    expect(entity.circularMotion).toBeNull();
    expect(entity.altitudeTransition).toBeNull();
    expect(entity.areaType).toBeUndefined();
  });

  it('clones entity geometry independently', () => {
    const original = makeEntity();
    const runtime = createRuntimeEntity(original, 'run-1');

    expect(runtime.geometry).toEqual(original.geometry);
    expect(runtime.geometry).not.toBe(original.geometry);

    if (runtime.geometry.type === 'Point') {
      runtime.geometry.coordinates[0] = 35;
    }

    expect(original.geometry).toEqual({
      type: 'Point',
      coordinates: [34.8, 32.1],
    });
  });

  it('initializes and clones runtime event', () => {
    const original = makeEvent('event-1', 1000);
    const runtime = createRuntimeEvent(original);

    expect(runtime.status).toBe('PENDING');
    expect(runtime.payload).not.toBe(original.payload);

    runtime.payload.speedMps = 20;

    expect(original.payload).toEqual({ speedMps: 10 });
  });

  it('initializes runtime context and sorts events', () => {
    const input: SimulationInput = {
      run: {
        id: 'run-1',
        durationMs: 5000,
        playbackSpeed: 1,
      },
      scenario: {
        id: 'scenario-1',
        name: 'Test scenario',
      },
      entities: [makeEntity()],
      events: [
        makeEvent('event-3', 2000),
        makeEvent('event-2', 1000),
        makeEvent('event-1', 1000),
      ],
    };

    const context = createRuntimeContext(input);

    expect(context.status).toBe(
      SimulationRunStatus.INITIALIZING,
    );
    expect(context.currentTimeMs).toBe(0);
    expect(context.entities.size).toBe(1);

    expect(context.events.map(event => event.id)).toEqual([
      'event-1',
      'event-2',
      'event-3',
    ]);

    expect(context.statistics).toEqual({
      totalEntities: 1,
      totalEvents: 3,
      executedEvents: 0,
      failedEvents: 0,
    });

    expect(context.nextEventIndex).toBe(0);
    expect(context.anomalies).toEqual([]);
    expect(context.activeConditions.size).toBe(0);
    expect(context.timer).toBeNull();

    expect(input.events[0]?.id).toBe('event-3');
  });

  it('keeps runtime contexts independent', () => {
    const input: SimulationInput = {
      run: {
        id: 'run-1',
        durationMs: 5000,
        playbackSpeed: 1,
      },
      scenario: {
        id: 'scenario-1',
        name: 'Test scenario',
      },
      entities: [makeEntity()],
      events: [makeEvent('event-1', 1000)],
    };

    const first = createRuntimeContext(input);

    const second = createRuntimeContext({
      ...input,
      run: { ...input.run, id: 'run-2' },
    });

    first.entities.get('entity-1')!.speedMps = 20;
    first.events[0]!.status = 'EXECUTED';
    first.statistics.executedEvents = 1;
    first.activeConditions.add('test-condition');

    expect(second.entities.get('entity-1')?.speedMps).toBe(0);
    expect(second.events[0]?.status).toBe('PENDING');
    expect(second.statistics.executedEvents).toBe(0);
    expect(second.activeConditions.size).toBe(0);
  });

  it('initializes and clones a scenario boundary entity', () => {
    const boundary: Entity = {
      id: 'boundary-1',
      scenarioId: 'scenario-1',
      name: 'Scenario boundary',
      category: EntityCategory.GEOGRAPHIC,
      type: EntityType.POLYGON,
      areaType: AreaType.SCENARIO_BOUNDARY,
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [34, 32],
          [35, 32],
          [35, 33],
          [34, 33],
          [34, 32],
        ]],
      },
      createdBy: 'user-1',
      version: 0,
    };

    const input: SimulationInput = {
      run: {
        id: 'run-1',
        durationMs: 5000,
        playbackSpeed: 1,
      },
      scenario: {
        id: 'scenario-1',
        name: 'Test scenario',
      },
      entities: [makeEntity(), boundary],
      events: [],
    };

    const context = createRuntimeContext(input);
    const runtimeBoundary = context.entities.get('boundary-1');

    expect(context.entities.size).toBe(2);

    expect(runtimeBoundary?.areaType)
      .toBe(AreaType.SCENARIO_BOUNDARY);

    expect(runtimeBoundary?.geometry).toEqual(boundary.geometry);
    expect(runtimeBoundary?.geometry).not.toBe(boundary.geometry);

    if (runtimeBoundary?.geometry.type !== 'Polygon') {
      throw new Error('Expected polygon geometry');
    }

    runtimeBoundary.geometry.coordinates[0]![0]![0] = 34.1;

    expect(boundary.geometry.coordinates[0]?.[0]?.[0]).toBe(34);
  });
});