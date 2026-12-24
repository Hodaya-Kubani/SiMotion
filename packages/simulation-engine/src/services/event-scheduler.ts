import type { RuntimeContext } from '../domain/runtime-context.js';
import type { RuntimeEvent } from '../domain/runtime-event.js';

import { SimulationEngineError } from '../types/engine.types.js';
import type { ClockTick } from './simulation-clock.js';

//The function collects all events scheduled for time zero.
export class EventScheduler {
  public collectInitialEvents(
    context: RuntimeContext,
  ): RuntimeEvent[] {
    const events: RuntimeEvent[] = [];

    while (context.nextEventIndex < context.events.length) {
      const event = context.events[context.nextEventIndex];

      if (!event || event.atMs !== 0) {
        break;
      }

      events.push(event);
      context.nextEventIndex++;
    }

    return events;
  }

  //The function collects all events scheduled for current tick .
   public collectTickEvents(
    context: RuntimeContext,
    tick: ClockTick,
    ): RuntimeEvent[] {
    const events: RuntimeEvent[] = [];

    while (context.nextEventIndex < context.events.length) {
        const event = context.events[context.nextEventIndex];

        if (!event || event.atMs > tick.currentTimeMs) {
        break;
        }

        if (event.atMs <= tick.previousTimeMs) {
        throw new SimulationEngineError(
            'INVALID_RUN_TRANSITION',
            `Missed scheduled event: ${event.id}`,
        );
        }

        events.push(event);
        context.nextEventIndex++;
    }
        return events;
    }
}