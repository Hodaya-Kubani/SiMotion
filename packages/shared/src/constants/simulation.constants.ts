export const TICK_MS = 100;

export const ALLOWED_PLAYBACK_SPEEDS = [
  0.5, 0.75, 1, 1.25, 1.5, 2,
] as const;

export type PlaybackSpeed =
  (typeof ALLOWED_PLAYBACK_SPEEDS)[number];

export const DEFAULT_PLAYBACK_SPEED: PlaybackSpeed = 1;

export const MIN_DURATION_MS = 1_000;

export const MAX_DURATION_MS = 86_400_000;

export const MAX_ENTITIES = 200;