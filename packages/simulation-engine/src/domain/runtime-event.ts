//ייצוג אירוע מתוזמן בזיכרון, כולל מעקב אחר מצב ביצועו במהלך הסימולציה.
import type { EntityEvent, EntityEventType } from '@simotion/shared';
//ההבדל המרכזי מישות אירוע ב SHARED הוא הוספת מצב הביצוע בזמן
export interface RuntimeEvent {
  id: string;
  entityId: string;
  type: EntityEventType;
  atMs: number;
  durationMs: number;
  payload: Record<string, unknown>;
  status: 'PENDING' | 'EXECUTED' | 'FAILED';
  createdAt?: string;
}

export function createRuntimeEvent(
  event: EntityEvent,
): RuntimeEvent {
  return {
    ...structuredClone(event),
    status: 'PENDING',
  };
}