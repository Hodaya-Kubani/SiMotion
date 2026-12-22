import { z } from 'zod';

import { EntityEventType } from '../enums/entity-event-type.enum.js';
import { geoJsonPointSchema } from './geojson.schema.js';

const emptyPayloadSchema = z.strictObject({}).default({});

const speedSchema = z.number().nonnegative();
const headingSchema = z.number().min(0).max(360);

export const entityEventPayloadSchemas = {
  // Movement Events

  [EntityEventType.START_MOVEMENT]: z.strictObject({
    speedMps: speedSchema.optional(),
    headingDeg: headingSchema.optional(),
  }).default({}),

  [EntityEventType.STOP_MOVEMENT]: emptyPayloadSchema,

  [EntityEventType.CHANGE_SPEED]: z.strictObject({
    speedMps: speedSchema,
  }),

  [EntityEventType.CHANGE_DIRECTION]: z.strictObject({
    headingDeg: headingSchema,
  }),

  [EntityEventType.CIRCULAR_MOVEMENT]: z.strictObject({
    center: geoJsonPointSchema,
    radiusM: z.number().positive(),
    speedMps: speedSchema,
  }),

  // Altitude Events

  [EntityEventType.CHANGE_ALTITUDE]: z.strictObject({
    altitudeM: z.number(),
    rateMps: z.number().positive().optional(),
  }),

  [EntityEventType.TAKEOFF]: z.strictObject({
    targetAltitudeM: z.number(),
    speedMps: speedSchema.optional(),
  }),

  [EntityEventType.LANDING]: z.strictObject({
    landingLocation: geoJsonPointSchema.optional(),
  }).default({}),

  // State Events

  [EntityEventType.ACTIVATE_ENTITY]: emptyPayloadSchema,

  [EntityEventType.DEACTIVATE_ENTITY]: emptyPayloadSchema,

  [EntityEventType.SIMULATE_FAILURE]: z.strictObject({
    failureType: z.string().min(1),
  }),

  [EntityEventType.RECOVER_ENTITY]: emptyPayloadSchema,

  // Communication Events

  [EntityEventType.LOSE_CONNECTION]: emptyPayloadSchema,

  [EntityEventType.RESTORE_CONNECTION]: emptyPayloadSchema,

  // Scenario Events

  [EntityEventType.SIMULATED_RELEASE]: z.strictObject({
    payloadType: z.string().min(1),
  }),

  [EntityEventType.SIMULATED_EXPLOSION]: z.strictObject({
    radiusM: z.number().positive().optional(),
  }).default({}),

  [EntityEventType.SIMULATED_IMPACT]: z.strictObject({
    targetEntityId: z.string().min(1).optional(),
  }).default({}),
} satisfies Record<EntityEventType, z.ZodType>;