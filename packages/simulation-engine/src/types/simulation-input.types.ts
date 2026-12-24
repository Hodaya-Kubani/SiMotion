import type {
  SimulationRun,
  Scenario,
  Entity,
  EntityEvent,
} from '@simotion/shared';

import type { Polygon } from 'geojson';

export interface SimulationInput {
  run: Pick<SimulationRun, 'id' | 'durationMs' | 'playbackSpeed'>;

  scenario: Pick<Scenario, 'id' | 'name'> & {
    boundary?: Polygon;
  };

  entities: Entity[];

  events: EntityEvent[];
}