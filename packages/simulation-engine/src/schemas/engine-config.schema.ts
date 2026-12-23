import { z } from 'zod';

import {
  MAX_ENTITIES,
  durationSchema,
} from '@simotion/shared';

import { clockConfigSchema } from './clock-config.schema.js';

export const engineConfigSchema = clockConfigSchema
  .safeExtend({
    maxEntities: z.number().int().positive().max(MAX_ENTITIES),

    minDurationMs: durationSchema,
    maxDurationMs: durationSchema,

    proximityM: z.number().positive(),
    collisionM: z.number().positive(),
    boundsBufferM: z.number().nonnegative(),
  })
  .refine(
    (config) => config.minDurationMs <= config.maxDurationMs,
    {
      message: 'Minimum duration cannot exceed maximum duration',
      path: ['minDurationMs'],
    },
  )
  .refine(
    (config) => config.collisionM < config.proximityM,
    {
      message: 'Collision distance must be smaller than proximity distance',
      path: ['collisionM'],
    },
  );

export type EngineConfig = z.infer<typeof engineConfigSchema>;