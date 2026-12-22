import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  simulationRunSchema,
  simulationResultSchema,
  SimulationRunStatus,
  AnomalyType,
  AnomalySeverity,
} from '../dist/index.js';

const run = {
  id: 'run-1',
  scenarioId: 'scenario-1',
  scenarioName: 'Test Scenario',
  startedBy: 'user-1',
  durationMs: 1000,
  createdAt: '2026-12-22T10:00:00.000Z',
};

const result = {
  id: 'result-1',
  runId: 'run-1',
  totalEntities: 2,
  totalEvents: 3,
  createdAt: '2026-12-22T10:00:00.000Z',
};

// SimulationRun tests

test('Applies default simulation run values', () => {
  const parsed = simulationRunSchema.parse(run);

  assert.equal(parsed.status, SimulationRunStatus.CREATED);
  assert.equal(parsed.currentTimeMs, 0);
  assert.equal(parsed.playbackSpeed, 1);
  assert.equal(parsed.startedAt, null);
  assert.equal(parsed.endedAt, null);
});

test('Rejects invalid playback speed', () => {
  assert.equal(simulationRunSchema.safeParse({
    ...run,
    playbackSpeed: 3,
  }).success, false);
});

test('Rejects simulation time exceeding duration', () => {
  assert.equal(simulationRunSchema.safeParse({
    ...run,
    currentTimeMs: 2000,
  }).success, false);
});

test('Rejects invalid simulation duration', () => {
  assert.equal(simulationRunSchema.safeParse({
    ...run,
    durationMs: 500,
  }).success, false);
});

// SimulationResult tests

test('Accepts valid simulation result', () => {
  assert.equal(simulationResultSchema.safeParse({
    ...result,
    executedEvents: 2,
    failedEvents: 1,
  }).success, true);
});

test('Rejects inconsistent event counters', () => {
  assert.equal(simulationResultSchema.safeParse({
    ...result,
    executedEvents: 3,
    failedEvents: 1,
  }).success, false);
});

test('Rejects inconsistent anomaly count', () => {
  assert.equal(simulationResultSchema.safeParse({
    ...result,
    totalAnomalies: 2,
    anomalies: [],
  }).success, false);
});

test('Accepts result containing an anomaly', () => {
  assert.equal(simulationResultSchema.safeParse({
    ...result,
    totalAnomalies: 1,
    anomalies: [{
      entityIds: ['entity-1', 'entity-2'],
      type: AnomalyType.PROXIMITY,
      severity: AnomalySeverity.WARNING,
      simulationTimeMs: 500,
      message: 'Proximity detected',
    }],
  }).success, true);
});