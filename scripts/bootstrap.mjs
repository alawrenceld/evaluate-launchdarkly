#!/usr/bin/env node
// Phase 3: create (or adopt) the evaluation project and capture SDK keys into .ld-state.json.
// Idempotent. Control-plane resources beyond the project itself are created in the scenarios,
// via MCP/skills — this script only lays the foundation the simulators need.
import 'dotenv/config';
import { writeFileSync } from 'node:fs';
import { get, post } from './lib/ldapi.mjs';

const PROJECT_KEY = process.env.LD_PROJECT_KEY || 'agent-eval';
const PROJECT_NAME = 'Agent Evaluation';

async function ensureProject() {
  try {
    const p = await get(`/api/v2/projects/${PROJECT_KEY}?expand=environments`);
    console.log(`Project "${PROJECT_KEY}" already exists — adopting it.`);
    return p;
  } catch (e) {
    if (e.status !== 404) throw e;
  }
  console.log(`Creating project "${PROJECT_KEY}"…`);
  await post('/api/v2/projects', { key: PROJECT_KEY, name: PROJECT_NAME });
  return get(`/api/v2/projects/${PROJECT_KEY}?expand=environments`);
}

const project = await ensureProject();

// Environments: the expand may be inline or need a second call depending on API version.
let envs = project.environments?.items ?? project.environments;
if (!Array.isArray(envs)) {
  const res = await get(`/api/v2/projects/${PROJECT_KEY}/environments?limit=20`);
  envs = res.items;
}

const environments = {};
for (const env of envs) {
  environments[env.key] = {
    name: env.name,
    sdkKey: env.apiKey,          // server-side SDK key
    mobileKey: env.mobileKey,
    clientSideId: env._id ? undefined : env.clientSideId,
  };
}

const state = {
  createdAt: new Date().toISOString(),
  projectKey: PROJECT_KEY,
  projectName: PROJECT_NAME,
  defaultEnvironment: environments.test ? 'test' : Object.keys(environments)[0],
  environments,
  appUrl: `https://app.launchdarkly.com/projects/${PROJECT_KEY}`,
};

writeFileSync(new URL('../.ld-state.json', import.meta.url), JSON.stringify(state, null, 2));
console.log(`\nWrote .ld-state.json`);
console.log(`Environments: ${Object.keys(environments).join(', ')}`);
console.log(`Default simulator environment: ${state.defaultEnvironment}`);
console.log(`\nExport for the simulators:`);
console.log(`  export LD_SDK_KEY=${environments[state.defaultEnvironment].sdkKey}`);
console.log(`\nUI: ${state.appUrl}`);
