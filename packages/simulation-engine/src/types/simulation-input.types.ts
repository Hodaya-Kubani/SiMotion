import type {
  SimulationRun,
  Scenario,
  Entity,
  EntityEvent,
} from '@simotion/shared';

export interface SimulationInput {
  run: Pick<SimulationRun, 'id' | 'durationMs' | 'playbackSpeed'>;

  scenario: Pick<Scenario, 'id' | 'name'>;

  entities: Entity[];

  events: EntityEvent[];
}