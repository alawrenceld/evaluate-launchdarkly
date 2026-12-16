// Shared helpers for simulators: state file, SDK key resolution, run artifacts.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ROOT = new URL('../../', import.meta.url);

export function loadState() {
  try {
    return JSON.parse(readFileSync(new URL('.ld-state.json', ROOT), 'utf8'));
  } catch {
    return null;
  }
}

export function sdkKey() {
  if (process.env.LD_SDK_KEY) return process.env.LD_SDK_KEY;
  const state = loadState();
  const env = state?.environments?.[state?.defaultEnvironment];
  if (env?.sdkKey) return env.sdkKey;
  throw new Error('No SDK key: set LD_SDK_KEY or run `node scripts/bootstrap.mjs` first.');
}

export function writeArtifact(name, data) {
  mkdirSync(new URL('runs/', ROOT), { recursive: true });
  const path = new URL(`runs/${name}.json`, ROOT);
  writeFileSync(path, JSON.stringify(data, null, 2));
  console.log(`\nArtifact written: runs/${name}.json`);
  return path;
}

// Deterministic-ish gaussian noise for simulated latencies.
export function gaussian(mean, stddev) {
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.max(1, mean + stddev * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v));
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
