import { z } from 'zod';
import { AnomalyType } from '../enums/anomaly-type.enum.js';
import { AnomalySeverity } from '../enums/anomaly-severity.enum.js';

export const anomalySchema = z.object({
  entityIds: z.array(z.string()),
  type: z.nativeEnum(AnomalyType),
  severity: z.nativeEnum(AnomalySeverity),
  simulationTimeMs: z.number().int().nonnegative(),
  message: z.string(),
  geometry: z
    .object({
      type: z.literal('Point'),
      coordinates: z.tuple([z.number(), z.number()]),
    })
    .optional(),
  details: z.record(z.string(), z.unknown()).optional(),
});

export type Anomaly = z.infer<typeof anomalySchema>;