# SiMotion Simulation Engine

Independent, in-memory TypeScript simulation engine for SiMotion.

The engine consumes scenario data from the server and uses
`@simotion/shared` for domain contracts. Database access,
authentication, persistence, and network communication are
the responsibility of the server.

## Package Structure

| Directory | Responsibility |
| --- | --- |
| `src/core` | Engine orchestration and configuration |
| `src/domain` | Internal runtime models and initialization |
| `src/events` | Typed engine events |
| `src/schemas` | Zod configuration validation |
| `src/services` | Simulation services |
| `src/types` | Input types, interfaces, and contracts |
| `src/utils` | Geospatial utilities |
| `fixtures` | Manual development fixtures |
| `tests` | Unit tests |

## Engine Configuration

| Parameter | Default / Allowed Values |
| --- | --- |
| `tickMs` | 100 ms |
| `defaultSpeed` | 1 |
| `allowedSpeeds` | 0.5, 0.75, 1, 1.25, 1.5, 2 |
| `minDurationMs` | 1000 ms |
| `maxDurationMs` | 86400000 ms |
| `maxEntities` | 200 |
| `proximityM` | 50 m |
| `collisionM` | 10 m |

Configuration is validated using Zod.
Overrides are supported through `createEngineConfig`.

## Simulation Clock

- Deterministic simulation time progression.
- Playback speed and final tick clamping.
- Accurate time delta calculation through ClockTick.
- Independent timer management for each runtime context.
- Duplicate timer prevention and timer cleanup.

The development fixture uses SimulationClock.
Production lifecycle controls remain pending.

## Runtime State

- `SimulationInput` represents the data received from the server.
- `RuntimeEntity` represents mutable entity state.
- `RuntimeEvent` represents scheduled event execution state.
- `RuntimeContext` stores the state of a simulation run.

Runtime initialization uses deep cloning to preserve original
input data and isolate simulation contexts.

## Geospatial Utilities

Geographic calculations use Turf.js and GeoJSON:

- Distance in meters.
- Destination coordinates.
- Geographic midpoint.
- Point-in-polygon checks.
- Scenario boundary checks.

### Scenario Boundary

`SimulationInput.scenario.boundary` is an optional GeoJSON Polygon.

- Points on the boundary are considered inside.
- Boundary checks are skipped when no boundary is provided.
- No automatic bounding box or additional buffer is applied.

## Engine Events

- `status` — lifecycle status.
- `tick` — simulation time and entity updates.
- `event` — executed simulation event.
- `anomaly` — detected anomaly.
- `complete` — final simulation result.

## Development Status

Implemented:

- Engine foundation and development fixture.
- Configuration and public interfaces.
- Runtime models and initialization.
- Geospatial utilities.
- Unit tests.
- Simulation clock and timer management.
- Deterministic event scheduling with cursor-based event retrieval.

Pending integration:

- Full simulation lifecycle and runtime orchestration.
- Event execution and scheduler integration into the runtime loop.
- Entity movement.
- Anomaly detection, including boundary warnings.
- Result aggregation, snapshots, and resource management.

## Development Commands

Run from the monorepo root:

```bash
npm run build -w @simotion/shared
npm run typecheck -w @simotion/simulation-engine
npm run build -w @simotion/simulation-engine
npm run test -w @simotion/simulation-engine
npm run fixture -w @simotion/simulation-engine
```

Use `npm.cmd` on Windows PowerShell when required.