# @simotion/simulation-engine

A standalone, in-memory internal package for managing simulation execution, virtual clock progression, and typed events, with no dependencies on Express, Mongoose, or Socket.IO[cite: 6].

## Current Scope (M1-05 / Issue #7)

This package contains the foundational runtime skeleton, event contracts, and domain errors:

* **Core (`src/core/simulation-engine.ts`)**: `SimulationEngine` class extending `EventEmitter`, currently providing `runDevFixture` for development and testing purposes only.
* **Clock (`src/services/simulation-clock.ts`)**: `SimulationClock`, `validateRunConfig`, `computeNextTimeMs`, and `DEFAULT_CLOCK_CONFIG`, based on the time and playback speed constants from `@simotion/shared`.
* **Events & Types (`src/events/`, `src/types/`)**: `SimulationEngineEvents` contracts (`status`, `tick`, `event`, `anomaly`, `complete`) and `SimulationEngineError`.
* **Manual Fixture (`fixtures/manual.ts`)**: Local demo runner located outside of `src/`.

## Limitations & Unimplemented Methods

This is a foundational skeleton and not a complete implementation of the simulation run lifecycle:

* The methods `pause`, `resume`, `stop`, and `setSpeed` throw `SimulationEngineError`.
* Full `INITIALIZING` / `READY` state management, `RuntimeContext`, dynamic event processing, and real-time anomaly detection are not yet implemented.
* `runDevFixture` is intended strictly for development and testing and does not replace full server integration[cite: 5].

## Useful Commands

```powershell
npm.cmd run build -w @simotion/shared
npm.cmd run build -w @simotion/simulation-engine
npm.cmd run test -w @simotion/simulation-engine
```