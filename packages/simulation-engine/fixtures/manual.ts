/**
 * Local dev-only runner for M1-05.
 * Prints lifecycle/tick events to stdout; not a production endpoint or full ISimulationEngine API.
 */
import { SimulationEngine } from '@simotion/simulation-engine';

const engine = new SimulationEngine();
const runId = 'dev-fixture-run-1';
let tickCount = 0;

engine.on('status', (payload) => {
  console.log(
    '[status]',
    payload.runId,
    payload.status,
    `t=${payload.currentTimeMs}ms`,
    `speed=${payload.playbackSpeed}`
  );
});

engine.on('tick', (delta) => {
  tickCount += 1;
  console.log(
    '[tick]',
    delta.runId,
    `t=${delta.currentTimeMs}ms`,
    `entities=${delta.entities.length}`
  );
});

engine.on('event', (event) => {
  console.log('[event]', event.runId, event.eventId, event.type);
});

engine.on('anomaly', (payload) => {
  console.log('[anomaly]', payload.runId, payload.anomaly);
});

engine.on('complete', (payload) => {
  console.log(
    '[complete]',
    payload.runId,
    payload.status,
    `ticks=${tickCount}`,
    payload.result
  );
});

engine.runDevFixture({
  runId,
  durationMs: 1000,
  playbackSpeed: 1,
});