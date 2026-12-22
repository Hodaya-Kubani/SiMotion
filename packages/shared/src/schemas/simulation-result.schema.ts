import { z } from 'zod';

import { anomalySchema } from './anomaly.schema.js';

export const simulationResultSchema = z.object({
  id: z.string().min(1),
  runId: z.string().min(1),

  totalEntities: z.number().int().nonnegative(),
  totalEvents: z.number().int().nonnegative(),
  executedEvents: z.number().int().nonnegative().default(0),
  failedEvents: z.number().int().nonnegative().default(0),
  totalAnomalies: z.number().int().nonnegative().default(0),

  failureReason: z.string().nullable().default(null),
  anomalies: z.array(anomalySchema).default([]),

  createdAt: z.iso.datetime(),
})
.refine(
  (result) =>
    result.executedEvents + result.failedEvents <= result.totalEvents,
  {
    message: 'Processed events cannot exceed total events',
    path: ['totalEvents'],
  },
)
.refine(
  (result) => result.totalAnomalies === result.anomalies.length,
  {
    message: 'Anomaly count must match anomalies array length',
    path: ['totalAnomalies'],
  },
);

export type SimulationResult = z.infer<typeof simulationResultSchema>;