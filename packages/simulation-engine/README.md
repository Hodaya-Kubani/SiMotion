# SiMotion Simulation Engine

## Overview

`@simotion/simulation-engine` is an independent, in-memory simulation
engine package for the SiMotion platform.

This package currently implements the initial simulation engine
foundation as part of Issue #7 (M1-05).

The engine depends on `@simotion/shared` for shared domain contracts,
types, enums, and simulation constants.

It does not depend on Express, Mongoose, MongoDB, Socket.IO, or
the SiMotion server application.

## Architecture

```text
@simotion/server
        |
        v
@simotion/simulation-engine
        |
        v
@simotion/shared
```

The engine is responsible for simulation runtime logic.
External communication, persistence, and API handling belong
to the server layer.

## Package Structure

```text
simulation-engine/
├── src/
│   ├── core/
│   │   └── simulation-engine.ts
│   ├── events/
│   │   └── engine.events.ts
│   ├── services/
│   │   └── simulation-clock.ts
│   ├── types/
│   │   └── engine.types.ts
│   └── index.ts
├── fixtures/
│   └── manual.ts
├── tests/
│   └── simulation-engine.test.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Current Capabilities

- Independent TypeScript package with JavaScript and declaration output.
- Public API exposed through `src/index.ts`.
- Typed Node.js EventEmitter.
- Domain-specific errors using `SimulationEngineError`.
- Simulation clock configuration and validation.
- Playback speed validation against Shared constants.
- Simulation time progression and duration clamping.
- Bounded synthetic development fixture.
- Prevention of overlapping fixture runs on the same engine instance.
- Timer cleanup after successful fixture completion.
- Sequential fixture execution.
- Automated unit tests using Vitest.

## Simulation Clock

The default clock configuration is based on constants defined
in `@simotion/shared`.

| Parameter | Default / Allowed Values |
| --- | --- |
| Tick interval | 100 ms |
| Default playback speed | 1 |
| Allowed playback speeds | 0.5, 1, 2, 5, 10 |
| Minimum duration | 1000 ms |
| Maximum duration | 86400000 ms |

Simulation time advances according to:

```text
nextTimeMs = min(
  currentTimeMs + tickMs * playbackSpeed,
  durationMs
)
```

Custom clock configurations must use valid timer intervals
and supported playback speeds.

## Engine Events

| Event | Purpose | Emitted by Current Fixture |
| --- | --- | --- |
| status | Reports simulation lifecycle status | Yes |
| tick | Reports simulation time and entity updates | Yes |
| event | Reports an executed simulation event | No |
| anomaly | Reports a detected anomaly | No |
| complete | Reports final simulation status and result | Yes |

All five event contracts are defined and typed.

The `event` and `anomaly` contracts are available for future
implementation but are not emitted by the current fixture.

## Public API

The package exposes:

- `SimulationEngine`
- `SimulationClock`
- `SimulationEngineError`
- `SimulationEngineErrorCode`
- `SimulationEngineEvents`
- `SimulationResultData`
- `TickDeltaPayload`
- `FiredEvent`
- `EngineStatusPayload`
- `EngineAnomalyPayload`
- `EngineCompletePayload`
- `DevFixtureOptions`
- `ClockConfig`
- `DEFAULT_CLOCK_CONFIG`
- `validateRunConfig`
- `computeNextTimeMs`

Consumers should import from the package public entry point
rather than internal source files.

## Development Fixture

The development fixture demonstrates basic simulation time
progression and typed event emission.

```typescript
import { SimulationEngine } from '@simotion/simulation-engine';

const engine = new SimulationEngine();

engine.on('status', (payload) => {
  console.log(payload);
});

engine.on('tick', (delta) => {
  console.log(delta.currentTimeMs);
});

engine.on('complete', (payload) => {
  console.log(payload.result);
});

engine.runDevFixture({
  runId: 'dev-fixture-run-1',
  durationMs: 1000,
  playbackSpeed: 1,
});
```

Expected lifecycle:

```text
RUNNING
   |
   v
tick: 100 ms
tick: 200 ms
...
tick: 1000 ms
   |
   v
COMPLETED
   |
   v
complete
```

The fixture uses synthetic data and does not execute real
scenario entities or simulation events.

## Domain Errors

The engine defines the following error codes:

- `INVALID_RUN_TRANSITION`
- `INVALID_SPEED`
- `MAX_ENTITIES_EXCEEDED`
- `RUN_NOT_FOUND`
- `RUN_ALREADY_EXISTS`
- `INVALID_INPUT`

Not all error codes are used by the current foundation.

Errors are exposed through `SimulationEngineError`.
The consuming application is responsible for handling and logging them.

## Current Limitations

This package is an initial foundation, not a complete
production simulation engine.

The following capabilities are not implemented yet:

- Full production simulation lifecycle.
- Scenario initialization and runtime entity management.
- Entity movement and geographic calculations.
- Simulation event execution.
- Anomaly detection.
- Real simulation result aggregation.
- Multiple concurrent runs within a single engine instance.
- Production pause, resume, stop, and speed-change operations.
- Snapshot, run release, and shutdown operations.

The existing `pause`, `resume`, `stop`, and `setSpeed`
methods explicitly throw domain errors because they are
not implemented in this milestone.

The fixture emits synthetic results containing zero counters
and an empty anomaly array.

## Development Commands

Run the following commands from the monorepo root.

### Build Shared

```bash
npm run build -w @simotion/shared
```

### Type Check

```bash
npm run typecheck -w @simotion/simulation-engine
```

### Build

```bash
npm run build -w @simotion/simulation-engine
```

### Run Unit Tests

```bash
npm run test -w @simotion/simulation-engine
```

### Run Manual Fixture

```bash
npm run fixture -w @simotion/simulation-engine
```

On Windows PowerShell, use `npm.cmd` if script execution
policies prevent running `npm`.

## Test Coverage

The current foundation includes 12 unit tests covering:

- Duration and playback speed validation.
- Invalid fixture options.
- Simulation time clamping.
- Fixture lifecycle and event emission.
- Timer cleanup.
- Unimplemented control errors.
- Public clock API.
- Default fixture configuration.
- Overlapping run prevention.
- Empty run identifier validation.
- Double-speed time progression.
- Invalid clock configuration.
- Sequential fixture execution.

## Development Status

- Issue: #7
- Milestone task: M1-05
- Phase: Foundation

Future development will extend this foundation according
to the SiMotion system specification.
