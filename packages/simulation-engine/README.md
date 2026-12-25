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

- Deterministic time progression.
- Configurable playback speeds.
- Final tick clamping and accurate `ClockTick` time deltas.
- Independent timer management.
- Duplicate timer prevention and cleanup.

The development fixture uses `SimulationClock`.

## Runtime State

- `SimulationInput` — data received from the server.
- `RuntimeEntity` — mutable entity state.
- `RuntimeEvent` — scheduled event execution state.
- `RuntimeContext` — simulation run state.

Runtime initialization uses deep cloning to preserve original
input data and isolate simulation contexts.

## Geospatial Utilities

Geographic calculations use Turf.js and GeoJSON:

- Distance in meters.
- Destination coordinates.
- Geographic midpoint.
- Point-in-polygon checks, including polygon boundaries.

## Geographic Areas

Geographic entities of type `POLYGON` or `CIRCLE`
require an `areaType`.

| Area type | Purpose |
| --- | --- |
| `RESTRICTED_AREA` | Restricted area |
| `DANGER_ZONE` | Danger zone |
| `SCENARIO_BOUNDARY` | Scenario boundary |

Circles are represented as GeoJSON polygons.

All geographic areas are provided through the entities
collection in `SimulationInput`. The runtime entity
preserves the original area type.

No separate scenario boundary field, automatic bounding box,
or additional boundary buffer is required.

Area-based anomaly detection remains pending.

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
- Geographic area classification.
- Simulation clock and timer management.
- Deterministic event scheduling.
- Unit tests.

Pending:

- Event execution.
- Entity movement.
- Anomaly detection.
- Result aggregation.
- Production runtime orchestration and lifecycle controls.
- Snapshots and resource management.
- Server and client integration for geographic area types.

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