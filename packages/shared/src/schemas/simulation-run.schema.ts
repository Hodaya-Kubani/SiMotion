import { z } from 'zod';

import { SimulationRunStatus } from '../enums/simulation-run-status.enum.js';

import {
  ALLOWED_PLAYBACK_SPEEDS,
  DEFAULT_PLAYBACK_SPEED,
} from '../constants/simulation.constants.js';

import {
  scenarioNameSchema,
  durationSchema,
} from './scenario.schema.js';

export const playbackSpeedSchema = z.literal(
  ALLOWED_PLAYBACK_SPEEDS,
);

export const simulationRunSchema = z.object({
  id: z.string().min(1),
  scenarioId: z.string().min(1),
  scenarioName: scenarioNameSchema,
  startedBy: z.string().min(1),

  status: z.enum(SimulationRunStatus)
    .default(SimulationRunStatus.CREATED),

  currentTimeMs: z.number().int().nonnegative().default(0),
  durationMs: durationSchema,
  playbackSpeed: playbackSpeedSchema.default(DEFAULT_PLAYBACK_SPEED),

  startedAt: z.iso.datetime().nullable().default(null),
  endedAt: z.iso.datetime().nullable().default(null),
  createdAt: z.iso.datetime(),
}).refine(
  (run) => run.currentTimeMs <= run.durationMs,
  {
    message: 'Simulation time cannot exceed duration',
    path: ['currentTimeMs'],
  },
);

export type SimulationRun = z.infer<typeof simulationRunSchema>;