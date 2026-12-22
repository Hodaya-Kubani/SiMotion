import { z } from 'zod';

import { EntityCategory } from '../enums/entity-category.enum.js';
import { EntityType } from '../enums/entity-type.enum.js';

import {
  geoJsonGeometrySchema,
  geoJsonPointSchema,
  geoJsonPolygonSchema,
} from './geojson.schema.js';

// Base Entity

export const baseEntitySchema = z.object({
  id: z.string().min(1),
  scenarioId: z.string().min(1),
  name: z.string().trim().min(1).max(100),
  category: z.enum(EntityCategory),
  type: z.enum(EntityType),
  geometry: geoJsonGeometrySchema,
  createdBy: z.string().min(1),
  version: z.number().int().nonnegative(),
});

// Geographic Entity

export const geographicEntitySchema = baseEntitySchema
  .extend({
    category: z.literal(EntityCategory.GEOGRAPHIC),
    type: z.enum([
      EntityType.POLYGON,
      EntityType.LINE,
      EntityType.CIRCLE,
      EntityType.POINT,
    ]),
  })
  .refine(
    ({ type, geometry }) =>
      (
        (type === EntityType.POLYGON ||
          type === EntityType.CIRCLE) &&
        geometry.type === 'Polygon'
      ) ||
      (type === EntityType.LINE &&
        geometry.type === 'LineString') ||
      (type === EntityType.POINT &&
        geometry.type === 'Point'),
    {
      message: 'Geometry does not match geographic entity type',
      path: ['geometry'],
    },
  );

// Physical Entity Base

const physicalEntityBaseSchema = baseEntitySchema.extend({
  category: z.enum([
    EntityCategory.GROUND,
    EntityCategory.AIR,
    EntityCategory.MARITIME,
    EntityCategory.STATIC,
  ]),
});

// Ground Entity

export const groundEntitySchema = physicalEntityBaseSchema.extend({
  category: z.literal(EntityCategory.GROUND),
  type: z.enum([
    EntityType.TANK,
    EntityType.JEEP,
    EntityType.TRUCK,
    EntityType.APC,
    EntityType.D9,
  ]),
  geometry: geoJsonPointSchema,
});

// Air Entity

export const airEntitySchema = physicalEntityBaseSchema.extend({
  category: z.literal(EntityCategory.AIR),
  type: z.enum([
    EntityType.DRONE,
    EntityType.FIGHTER_JET,
    EntityType.HELICOPTER,
    EntityType.UAV,
    EntityType.OBSERVATION_BALLOON,
  ]),
  geometry: geoJsonPointSchema,
});

// Maritime Entity

export const maritimeEntitySchema = physicalEntityBaseSchema.extend({
  category: z.literal(EntityCategory.MARITIME),
  type: z.enum([
    EntityType.SHIP,
    EntityType.SUBMARINE,
    EntityType.AIRCRAFT_CARRIER,
    EntityType.JET_SKI,
  ]),
  geometry: geoJsonPointSchema,
});

// Static Entity

export const staticEntitySchema = physicalEntityBaseSchema.extend({
  category: z.literal(EntityCategory.STATIC),
  type: z.enum([
    EntityType.BUILDING,
    EntityType.TARGET,
    EntityType.HOSPITAL,
    EntityType.AIRPORT,
    EntityType.AIRSTRIP,
    EntityType.GAS_STATION,
    EntityType.RADAR,
  ]),
  geometry: z.union([
    geoJsonPointSchema,
    geoJsonPolygonSchema,
  ]),
});

// Entity Union

export const entitySchema = z.discriminatedUnion('category', [
  geographicEntitySchema,
  groundEntitySchema,
  airEntitySchema,
  maritimeEntitySchema,
  staticEntitySchema,
]);

// Types

export type BaseEntity = z.infer<typeof baseEntitySchema>;
export type GeographicEntity = z.infer<typeof geographicEntitySchema>;
export type GroundEntity = z.infer<typeof groundEntitySchema>;
export type AirEntity = z.infer<typeof airEntitySchema>;
export type MaritimeEntity = z.infer<typeof maritimeEntitySchema>;
export type StaticEntity = z.infer<typeof staticEntitySchema>;

export type PhysicalEntity =
  | GroundEntity
  | AirEntity
  | MaritimeEntity
  | StaticEntity;

export type Entity = z.infer<typeof entitySchema>;