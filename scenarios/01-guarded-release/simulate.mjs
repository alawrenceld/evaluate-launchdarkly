#!/usr/bin/env node
// Scenario 01 traffic simulator.
// Honest workload: evaluates `release-new-checkout` per synthetic user and emits
// checkout events whose quality depends on the variation actually served.
//   v1 (false): ~120ms latency, 0.5% errors     v2 (true): ~280ms latency, 7% errors
//
// Usage:
//   node simulate.mjs --phase baseline --minutes 3
//   node simulate.mjs --phase regress --minutes 10 --watch [--rps 20]
//
// NOTE (agents): verify the server SDK package/API against
// https://launchdarkly.com/docs/sdk/server-side/node-js.md before first run; repair drift and log it.
import '../../scripts/lib/env.mjs';
import { init } from '@launchdarkly/node-server-sdk';
import { sdkKey, loadState, writeArtifact, gaussian, sleep } from '../../scripts/lib/state.mjs';

const FLAG_KEY = 'release-new-checkout';
const phase = getArg('--phase') ?? 'baseline';
const minutes = Number(getArg('--minutes') ?? 3);
const rps = Number(getArg('--rps') ?? 15);
const watch = process.argv.includes('--watch');

const PROFILES = {
  v1: { latencyMean: 120, latencySd: 20, errorRate: 0.005 },
  v2: { latencyMean: 280, latencySd: 45, errorRate: 0.07 },
};

const client = init(sdkKey());
await client.waitForInitialization({ timeout: 10 });
console.log(`SDK initialized. Phase: ${phase}, ${minutes} min at ~${rps} req/s`);

const stats = {
  scenario: '01-guarded-release',
  phase,
  startedAt: new Date().toISOString(),
  flag: FLAG_KEY,
  byVariation: { v1: blank(), v2: blank() },
  rollback: null,
};

const endAt = Date.now() + minutes * 60_000;
let i = 0;
let lastWatch = 0;

while (Date.now() < endAt) {
  const batch = [];
  for (let n = 0; n < rps; n++) {
    const context = { kind: 'user', key: `sim-user-${i++ % 5000}`, custom: { source: 'simulator' } };
    batch.push(handleRequest(context));
  }
  await Promise.all(batch);

  if (watch && Date.now() - lastWatch > 20_000) {
    lastWatch = Date.now();
    const rolledBack = await checkRolledBack();
    if (rolledBack) {
      stats.rollback = { detectedAt: new Date().toISOString(), via: 'REST poll of default rule' };
      console.log('\n🛑 LaunchDarkly rolled the flag back — stopping simulator.');
      break;
    }
  }
  process.stdout.write(`\r  served v1:${stats.byVariation.v1.requests}  v2:${stats.byVariation.v2.requests}  v2 errors:${stats.byVariation.v2.errors}   `);
  await sleep(1000);
}

stats.endedAt = new Date().toISOString();
finishStats();
await client.flush();
await client.close();
writeArtifact('01-guarded-release', stats);
console.log(JSON.stringify(summarize(), null, 2));

// --- helpers -----------------------------------------------------------------

async function handleRequest(context) {
  const useV2 = await client.variation(FLAG_KEY, context, false);
  const key = useV2 ? 'v2' : 'v1';
  // In the regress phase v2 misbehaves; in baseline, if v2 is somehow on, treat it as healthy-ish.
  const profile = phase === 'regress' ? PROFILES[key] : PROFILES.v1;
  const s = stats.byVariation[key];
  s.requests++;

  const latency = gaussian(profile.latencyMean, profile.latencySd);
  s.latencies.push(latency);
  client.track('checkout-latency', context, undefined, latency);

  if (Math.random() < profile.errorRate) {
    s.errors++;
    client.track('checkout-error', context);
  }
}

async function checkRolledBack() {
  try {
    const state = loadState();
    const envKey = state?.defaultEnvironment ?? 'test';
    const res = await fetch(
      `https://app.launchdarkly.com/api/v2/flags/${state?.projectKey ?? 'agent-eval'}/${FLAG_KEY}?env=${envKey}`,
      { headers: { Authorization: process.env.LD_API_TOKEN } },
    );
    if (!res.ok) return false;
    const flag = await res.json();
    const env = flag.environments?.[envKey];
    // Rolled back = default rule (fallthrough) serves the `false` variation again and no active rollout.
    const fallthrough = env?.fallthrough;
    if (!fallthrough) return false;
    if (fallthrough.rollout) return false; // still ramping
    const falseIndex = flag.variations.findIndex((v) => v.value === false);
    return fallthrough.variation === falseIndex;
  } catch {
    return false;
  }
}

function blank() { return { requests: 0, errors: 0, latencies: [] }; }

function finishStats() {
  for (const key of ['v1', 'v2']) {
    const s = stats.byVariation[key];
    s.errorRate = s.requests ? +(s.errors / s.requests).toFixed(4) : 0;
    s.latencyP50 = pct(s.latencies, 0.5);
    s.latencyP95 = pct(s.latencies, 0.95);
    delete s.latencies; // keep artifact small
  }
}

function pct(arr, p) {
  if (!arr.length) return null;
  const sorted = [...arr].sort((a, b) => a - b);
  return +sorted[Math.floor(p * (sorted.length - 1))].toFixed(1);
}

function summarize() {
  return { phase, byVariation: stats.byVariation, rollback: stats.rollback };
}

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  return idx === -1 ? undefined : process.argv[idx + 1];
}
