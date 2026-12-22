import { z } from 'zod';

import { EntityEventType } from '../enums/entity-event-type.enum.js';
import { entityEventPayloadSchemas,} from './entity-event-payload.schema.js';

export const baseEntityEventSchema = z.object({
  id: z.string().min(1),
  entityId: z.string().min(1),
  type: z.enum(EntityEventType),
  atMs: z.number().int().nonnegative(),
  durationMs: z.number().int().nonnegative().default(0),
  payload: z.record(z.string(), z.unknown()).default({}),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

function forEventType<T extends EntityEventType>(type: T) {
  return baseEntityEventSchema.extend({
    type: z.literal(type),
    payload: entityEventPayloadSchemas[type],
  });
}

export const entityEventSchema = z.discriminatedUnion('type', [
  forEventType(EntityEventType.START_MOVEMENT),
  forEventType(EntityEventType.STOP_MOVEMENT),
  forEventType(EntityEventType.CHANGE_SPEED),
  forEventType(EntityEventType.CHANGE_DIRECTION),
  forEventType(EntityEventType.CIRCULAR_MOVEMENT),
  forEventType(EntityEventType.CHANGE_ALTITUDE),
  forEventType(EntityEventType.TAKEOFF),
  forEventType(EntityEventType.LANDING),
  forEventType(EntityEventType.ACTIVATE_ENTITY),
  forEventType(EntityEventType.DEACTIVATE_ENTITY),
  forEventType(EntityEventType.SIMULATE_FAILURE),
  forEventType(EntityEventType.RECOVER_ENTITY),
  forEventType(EntityEventType.LOSE_CONNECTION),
  forEventType(EntityEventType.RESTORE_CONNECTION),
  forEventType(EntityEventType.SIMULATED_RELEASE),
  forEventType(EntityEventType.SIMULATED_EXPLOSION),
  forEventType(EntityEventType.SIMULATED_IMPACT),
]);

export type EntityEvent = z.infer<typeof entityEventSchema>;
export type BaseEntityEvent = z.infer<typeof baseEntityEventSchema>;