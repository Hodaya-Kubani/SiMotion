import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  entitySchema,
  EntityCategory,
  EntityType,
} from '../dist/index.js';

const baseEntity = {
  id: 'entity-1',
  scenarioId: 'scenario-1',
  name: 'Test Entity',
  createdBy: 'user-1',
  version: 0,
};

const point = {
  type: 'Point',
  coordinates: [34.8, 32.1],
};

const polygon = {
  type: 'Polygon',
  coordinates: [
    [
      [34.8, 32.1],
      [34.9, 32.1],
      [34.8, 32.2],
      [34.8, 32.1],
    ],
  ],
};

test('Accepts valid entities from all categories', () => {
  const cases = [
    [EntityCategory.GROUND, EntityType.D9, point],
    [EntityCategory.AIR, EntityType.DRONE, point],
    [EntityCategory.MARITIME, EntityType.SHIP, point],
    [EntityCategory.STATIC, EntityType.TARGET, point],
    [EntityCategory.GEOGRAPHIC, EntityType.POLYGON, polygon],
  ];

  for (const [category, type, geometry] of cases) {
    assert.equal(entitySchema.safeParse({
      ...baseEntity,
      category,
      type,
      geometry,
    }).success, true);
  }
});

test('Accepts a circle represented as a polygon', () => {
  assert.equal(entitySchema.safeParse({
    ...baseEntity,
    category: EntityCategory.GEOGRAPHIC,
    type: EntityType.CIRCLE,
    geometry: polygon,
  }).success, true);
});

test('Rejects incompatible category and entity type', () => {
  assert.equal(entitySchema.safeParse({
    ...baseEntity,
    category: EntityCategory.GROUND,
    type: EntityType.DRONE,
    geometry: point,
  }).success, false);
});

test('Rejects incompatible entity geometry', () => {
  assert.equal(entitySchema.safeParse({
    ...baseEntity,
    category: EntityCategory.GROUND,
    type: EntityType.D9,
    geometry: polygon,
  }).success, false);
});

test('Rejects invalid coordinates', () => {
  assert.equal(entitySchema.safeParse({
    ...baseEntity,
    category: EntityCategory.GROUND,
    type: EntityType.D9,
    geometry: {
      type: 'Point',
      coordinates: [200, 32.1],
    },
  }).success, false);
});