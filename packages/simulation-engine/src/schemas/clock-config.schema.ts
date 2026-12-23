import { z } from 'zod';
import { playbackSpeedSchema } from '@simotion/shared';

const clockSpeedSchema = z.number().refine(
  (speed) => playbackSpeedSchema.safeParse(speed).success,
  { message: 'Unsupported playback speed' },
);

export const clockConfigSchema = z.object({
  tickMs: z.number().int().min(1).max(2_147_483_647),
  allowedSpeeds: z.array(clockSpeedSchema).min(1).readonly(),
  defaultSpeed: clockSpeedSchema,
}).refine(
  (config) => config.allowedSpeeds.includes(config.defaultSpeed),
  {
    message: 'Default speed must be an allowed speed',
    path: ['defaultSpeed'],
  },
);

export type ClockConfig = z.infer<typeof clockConfigSchema>;