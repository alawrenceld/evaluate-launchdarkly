#!/usr/bin/env node
// Phase 0/1 verification: node version, env vars, API token validity, state file.
import './lib/env.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { get } from './lib/ldapi.mjs';

let failures = 0;
const ok = (msg) => console.log(`  ✅ ${msg}`);
const warn = (msg) => console.log(`  ⚠️  ${msg}`);
const fail = (msg) => { console.log(`  ❌ ${msg}`); failures++; };

console.log('Node runtime');
const major = Number(process.versions.node.split('.')[0]);
major >= 20 ? ok(`node ${process.versions.node}`) : fail(`node >= 20 required, found ${process.versions.node}`);

console.log('\nLaunchDarkly API token');
if (!process.env.LD_API_TOKEN) {
  fail('LD_API_TOKEN not set — a human must create it (docs/01-account-setup.md)');
} else {
  try {
    const projects = await get('/api/v2/projects?limit=1');
    ok(`token valid — account reachable (${projects.totalCount ?? projects.items?.length ?? '?'} project(s) visible)`);
  } catch (e) {
    if (e.status === 401) fail('token rejected (401) — wrong or expired token');
    else if (e.status === 403) fail('token lacks permission (403) — needs Writer role or project-scoped custom role');
    else fail(`API unreachable: ${e.message}`);
  }
}

console.log('\nEvaluation project state');
if (existsSync(new URL('../.ld-state.json', import.meta.url))) {
  const state = JSON.parse(readFileSync(new URL('../.ld-state.json', import.meta.url), 'utf8'));
  ok(`.ld-state.json present — project "${state.projectKey}", environments: ${Object.keys(state.environments || {}).join(', ')}`);
} else {
  warn('.ld-state.json missing — run `node scripts/bootstrap.mjs` (phase 3)');
}

console.log('\nAI provider keys (scenarios 02–03)');
const providers = ['OPENAI_API_KEY', 'ANTHROPIC_API_KEY'].filter((k) => process.env[k]);
providers.length
  ? ok(`present: ${providers.join(', ')}`)
  : warn('none set — scenarios 02 and 03 will be skipped unless one is added');

console.log(failures ? `\n${failures} check(s) failed.` : '\nAll required checks passed.');
process.exit(failures ? 1 : 0);
