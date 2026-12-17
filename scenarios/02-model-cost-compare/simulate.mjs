#!/usr/bin/env node
// Scenario 02: drive support questions through the `support-answer` AgentControl config
// and record which variation served each turn, with local latency + a naive quality signal.
// LaunchDarkly's AI SDK records duration/token/cost metrics per variation automatically.
//
// Usage: node simulate.mjs [--turns 60] [--config support-answer]
//
// Verified against @launchdarkly/ai-server 1.x (dry run 2026-12-17):
//   config({ key, handler }) -> { invoke } ; invoke() -> ProviderResponse
//   { response: string, usage: TokenUsage, trackData: { variationKey, modelName, ... } }
import '../../scripts/lib/env.mjs';
import { readFileSync } from 'node:fs';
import { writeArtifact, sleep, sdkKey } from '../../scripts/lib/state.mjs';

process.env.LD_SDK_KEY ||= sdkKey();

const { config, shutdown } = await import('@launchdarkly/ai-node');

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
const startedAt = new Date().toISOString();
console.log(`Driving ${turns} turns through config "${CONFIG_KEY}"…`);

for (let i = 0; i < turns; i++) {
  const prompt = prompts[i % prompts.length];
  const context = { kind: 'user', key: `sim-shopper-${i}`, custom: { source: 'simulator' } };
  const t0 = Date.now();
  try {
    const { invoke } = config({ key: CONFIG_KEY, handler: handlers });
    const result = await invoke(prompt.q, context);
    const latencyMs = Date.now() - t0;
    const text = typeof result.response === 'string' ? result.response : JSON.stringify(result.response);
    const good = prompt.expect === 'escalate'
      ? /escalat|human|don't know|do not know|not sure|can't help|cannot help/i.test(text)
      : new RegExp(prompt.expect, 'i').test(text);
    results.push({
      turn: i,
      question: prompt.q,
      variation: result.trackData?.variationKey ?? 'unknown',
      model: result.trackData?.modelName ?? 'unknown',
      latencyMs,
      usage: result.usage ?? null,
      good,
    });
    process.stdout.write(`\r  ${i + 1}/${turns}  last: ${results.at(-1).variation} ${latencyMs}ms ${good ? '👍' : '👎'}   `);
  } catch (e) {
    results.push({ turn: i, question: prompt.q, error: String(e.message).slice(0, 200) });
    process.stdout.write(`\r  ${i + 1}/${turns}  error: ${String(e.message).slice(0, 60)}   `);
  }
  await sleep(400); // be polite to provider rate limits
}

const byVariation = {};
for (const r of results.filter((r) => !r.error)) {
  const b = (byVariation[r.variation] ??= { turns: 0, good: 0, latencies: [], inputTokens: 0, outputTokens: 0 });
  b.turns++;
  if (r.good) b.good++;
  b.latencies.push(r.latencyMs);
  b.inputTokens += r.usage?.input ?? 0;
  b.outputTokens += r.usage?.output ?? 0;
}
for (const b of Object.values(byVariation)) {
  b.satisfaction = +(b.good / b.turns).toFixed(3);
  b.latencyP50 = b.latencies.sort((a, z) => a - z)[Math.floor(b.latencies.length / 2)];
  delete b.latencies;
}

writeArtifact('02-model-cost-compare', {
  scenario: '02-model-cost-compare',
  configKey: CONFIG_KEY,
  startedAt,
  endedAt: new Date().toISOString(),
  turns: results.length,
  errors: results.filter((r) => r.error).length,
  byVariation,
  note: 'Local view only. Pull per-variation cost/token metrics from the LD Monitoring tab or API and add them to the report.',
  detail: results,
});
console.log('\n' + JSON.stringify(byVariation, null, 2));
await shutdown();

function getArg(flag) {
  const i = process.argv.indexOf(flag);
  return i === -1 ? undefined : process.argv[i + 1];
}
