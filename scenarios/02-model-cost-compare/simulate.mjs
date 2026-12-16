#!/usr/bin/env node
// Scenario 02: drive support questions through the `support-answer` AgentControl config
// and record which variation served each turn, with local latency + a naive quality signal.
// LaunchDarkly's AI SDK records duration/token/cost metrics per variation automatically.
//
// Usage: node simulate.mjs [--turns 60] [--config support-answer]
//
// NOTE (agents): the AI SDK is newer than the server SDK and moves fast. Verify package
// names and the config()/handler API against https://launchdarkly.com/docs/sdk/ai/node-js.md
// and https://github.com/launchdarkly/js-ai-sdk/tree/main/examples. Repair drift; log it.
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { config } from '@launchdarkly/ai-node';
import { writeArtifact, sleep } from '../../scripts/lib/state.mjs';

const CONFIG_KEY = getArg('--config') ?? 'support-answer';
const turns = Number(getArg('--turns') ?? 60);
const prompts = JSON.parse(readFileSync(new URL('prompts.json', import.meta.url), 'utf8'));

// Register a handler per provider key present, so whichever provider the served
// variation names, a matching handler exists.
const handlers = [];
if (process.env.OPENAI_API_KEY) {
  const { createOpenAIMessagesHandler } = await import('@launchdarkly/ai-openai-messages');
  handlers.push(createOpenAIMessagesHandler());
}
if (process.env.ANTHROPIC_API_KEY) {
  const { createClaudeMessagesHandler } = await import('@launchdarkly/ai-claude-messages');
  handlers.push(createClaudeMessagesHandler());
}
if (!handlers.length) throw new Error('Set OPENAI_API_KEY and/or ANTHROPIC_API_KEY.');

const results = [];
console.log(`Driving ${turns} turns through config "${CONFIG_KEY}"…`);

for (let i = 0; i < turns; i++) {
  const prompt = prompts[i % prompts.length];
  const context = { kind: 'user', key: `sim-shopper-${i}`, custom: { source: 'simulator' } };
  const t0 = Date.now();
  try {
    const { invoke } = config({ key: CONFIG_KEY, handlers });
    const result = await invoke(prompt.q, context);
    const latencyMs = Date.now() - t0;
    const text = textOf(result);
    const good = prompt.expect === 'escalate'
      ? /escalat|human|don't know|not sure/i.test(text)
      : new RegExp(prompt.expect, 'i').test(text);
    results.push({
      turn: i,
      question: prompt.q,
      variation: result?.config?.variationKey ?? result?.variationKey ?? 'unknown',
      model: result?.config?.model?.name ?? result?.model ?? 'unknown',
      latencyMs,
      usage: result?.metrics?.usage ?? result?.usage ?? null,
      good,
    });
    process.stdout.write(`\r  ${i + 1}/${turns}  last: ${results.at(-1).variation} ${latencyMs}ms ${good ? '👍' : '👎'}   `);
  } catch (e) {
    results.push({ turn: i, question: prompt.q, error: String(e.message).slice(0, 200) });
    process.stdout.write(`\r  ${i + 1}/${turns}  error: ${String(e.message).slice(0, 60)}   `);
  }
  await sleep(500); // be polite to provider rate limits
}

const byVariation = {};
for (const r of results.filter((r) => !r.error)) {
  const b = (byVariation[r.variation] ??= { turns: 0, good: 0, latencies: [] });
  b.turns++;
  if (r.good) b.good++;
  b.latencies.push(r.latencyMs);
}
for (const [k, b] of Object.entries(byVariation)) {
  b.satisfaction = +(b.good / b.turns).toFixed(3);
  b.latencyP50 = b.latencies.sort((a, z) => a - z)[Math.floor(b.latencies.length / 2)];
  delete b.latencies;
}

writeArtifact('02-model-cost-compare', {
  scenario: '02-model-cost-compare',
  configKey: CONFIG_KEY,
  startedAt: new Date(Date.now()).toISOString(),
  turns: results.length,
  errors: results.filter((r) => r.error).length,
  byVariation,
  note: 'Local view only. Pull per-variation cost/token metrics from the LD Monitoring tab or MCP and add them to the report.',
  detail: results,
});
console.log('\n' + JSON.stringify(byVariation, null, 2));

function textOf(result) {
  // Shape differs slightly by handler/mode; cover the common cases.
  if (typeof result?.text === 'string') return result.text;
  if (typeof result?.response?.text === 'string') return result.response.text;
  const content = result?.response?.content ?? result?.content ?? result?.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map((c) => c.text ?? '').join(' ');
  return JSON.stringify(result ?? '').slice(0, 500);
}

function getArg(flag) {
  const i = process.argv.indexOf(flag);
  return i === -1 ? undefined : process.argv[i + 1];
}
