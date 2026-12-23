import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  entityEventSchema,
  EntityEventType,
} from '../dist/index.js';

const baseEvent = {
  id: 'event-1',
  entityId: 'entity-1',
  atMs: 1000,
  durationMs: 0,
  createdAt: '2026-12-22T10:00:00.000Z',
  updatedAt: '2026-12-22T10:00:00.000Z',
};

test('Accepts valid event payload', () => {
  const result = entityEventSchema.safeParse({
    ...baseEvent,
    type: EntityEventType.CHANGE_SPEED,
    payload: { speedMps: 20 },
  });

  assert.equal(result.success, true);
});

test('Rejects invalid event payloads', () => {
  const cases = [
    [EntityEventType.CHANGE_SPEED, { speedMps: -10 }],
    [EntityEventType.CHANGE_SPEED, {}],
    [EntityEventType.CHANGE_DIRECTION, { headingDeg: 400 }],
    [EntityEventType.STOP_MOVEMENT, { speedMps: 10 }],
    [EntityEventType.CHANGE_ALTITUDE, {
      altitudeM: 100,
      rateMps: 0,
    }],
    [EntityEventType.CIRCULAR_MOVEMENT, {
      center: {
        type: 'Point',
        coordinates: [34.8, 32.1],
      },
      radiusM: 0,
      speedMps: 10,
    }],
  ];

  for (const [type, payload] of cases) {
    assert.equal(entityEventSchema.safeParse({
      ...baseEvent,
      type,
      payload,
    }).success, false);
  }
});

test('Applies empty payload default', () => {
  const result = entityEventSchema.parse({
    ...baseEvent,
    type: EntityEventType.STOP_MOVEMENT,
  });

  assert.deepEqual(result.payload, {});
});

test('Rejects missing required payload', () => {
  assert.equal(entityEventSchema.safeParse({
    ...baseEvent,
    type: EntityEventType.CHANGE_SPEED,
  }).success, false);
});

test('Rejects negative event time', () => {
  assert.equal(entityEventSchema.safeParse({
    ...baseEvent,
    type: EntityEventType.STOP_MOVEMENT,
    atMs: -100,
  }).success, false);
});

test('Rejects unknown event type', () => {
  assert.equal(entityEventSchema.safeParse({
    ...baseEvent,
    type: 'UNKNOWN_EVENT',
  }).success, false);
});