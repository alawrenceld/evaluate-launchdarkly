#!/usr/bin/env node
// Assemble EVALUATION-REPORT.md from TEMPLATE.md + .ld-state.json + runs/*.json + a live
// inventory of the evaluation project. The generator fills evidence; the agent writes the
// narrative at every <!-- agent --> marker (see docs/05-report.md).
import '../scripts/lib/env.mjs';
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { get } from '../scripts/lib/ldapi.mjs';
import { loadState } from '../scripts/lib/state.mjs';

const ROOT = new URL('../', import.meta.url);
const state = loadState() ?? {};
const projectKey = state.projectKey ?? process.env.LD_PROJECT_KEY ?? 'agent-eval';

let template = readFileSync(new URL('TEMPLATE.md', import.meta.url), 'utf8');

// --- Live inventory (best effort; skips sections the token can't read) --------
const inventory = [];
await section('Feature flags', `/api/v2/flags/${projectKey}?limit=50`, (f) => `\`${f.key}\` — ${f.kind}`);
await section('Metrics', `/api/v2/metrics/${projectKey}?limit=50`, (m) => `\`${m.key}\` — ${m.kind}${m.isNumeric ? ' (numeric)' : ''}`);
await section('AgentControl configs', `/api/v2/projects/${projectKey}/ai-configs?limit=50`, (c) => `\`${c.key ?? c._id}\` — ${c.name ?? ''}`, { apiVersion: 'beta' });
await section('Experiments', `/api/v2/projects/${projectKey}/environments/${state.defaultEnvironment ?? 'test'}/experiments?limit=20`, (e) => `\`${e.key}\` — ${e.name ?? ''}`);

async function section(title, path, fmt, opts) {
  try {
    const res = await get(path, opts);
    const items = res.items ?? [];
    inventory.push(`**${title}** (${items.length})\n` + (items.map((i) => `- ${fmt(i)}`).join('\n') || '- none'));
  } catch (e) {
    inventory.push(`**${title}**: could not list (${e.status ?? e.message}) — verify endpoint against https://launchdarkly.com/docs/api and list via MCP instead.`);
  }
}

// --- Run artifacts -------------------------------------------------------------
const runsDir = new URL('runs/', ROOT);
const artifacts = existsSync(runsDir)
  ? readdirSync(runsDir).filter((f) => f.endsWith('.json')).sort()
  : [];

const scenarioSections = artifacts.length
  ? artifacts.map((file) => {
      const data = JSON.parse(readFileSync(new URL(file, runsDir), 'utf8'));
      const summary = data.summary ?? data.byVariation ?? data.rollback ?? {};
      return [
        `### ${data.scenario ?? file}`,
        '',
        '| | |',
        '|---|---|',
        ...Object.entries(flatten(summary)).slice(0, 14).map(([k, v]) => `| ${k} | ${v} |`),
        '',
        `Artifact: \`runs/${file}\``,
        '',
        '<!-- agent: what was configured, what LaunchDarkly did vs. what you did, pass/fail against the',
        '     scenario README success criteria, and anything surprising. -->',
      ].join('\n');
    }).join('\n\n')
  : '_No artifacts in `runs/` yet — run the scenarios first._';

function flatten(obj, prefix = '') {
  const out = {};
  for (const [k, v] of Object.entries(obj ?? {})) {
    if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(out, flatten(v, `${prefix}${k}.`));
    else out[`${prefix}${k}`] = Array.isArray(v) ? JSON.stringify(v).slice(0, 80) : String(v);
  }
  return out;
}

// --- Render --------------------------------------------------------------------
template = template
  .replaceAll('{{GENERATED_AT}}', new Date().toISOString())
  .replaceAll('{{AGENT_NAME}}', process.env.AGENT_NAME ?? 'an AI agent')
  .replaceAll('{{PROJECT_KEY}}', projectKey)
  .replaceAll('{{APP_URL}}', state.appUrl ?? `https://app.launchdarkly.com/projects/${projectKey}`)
  .replaceAll('{{BOOTSTRAPPED_AT}}', state.createdAt ?? 'unknown — run scripts/bootstrap.mjs')
  .replaceAll('{{INVENTORY}}', inventory.join('\n\n'))
  .replaceAll('{{SCENARIOS}}', scenarioSections);

writeFileSync(new URL('EVALUATION-REPORT.md', ROOT), template);
console.log('Wrote EVALUATION-REPORT.md');
console.log(`Artifacts included: ${artifacts.length ? artifacts.join(', ') : 'none'}`);
console.log('Now fill every <!-- agent --> marker — the report is not done until the narrative is written.');
