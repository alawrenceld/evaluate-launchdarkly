#!/usr/bin/env node
// Migrated to LaunchDarkly AgentControl (dry run, 2026-12-17). The original hardcoded
// version is in git history. Model, prompt, and parameters now come from the
// `support-answer` config at runtime; the SDK calls the provider and records metrics.
import 'dotenv/config';
import { sdkKey } from '../../scripts/lib/state.mjs';

process.env.LD_SDK_KEY ||= sdkKey();

const { claudeMessages } = await import('@launchdarkly/ai-claude-messages');
const { shutdown } = await import('@launchdarkly/ai-node');

const question = getArg('--question') ?? 'What is your return policy?';
const userKey = getArg('--user') ?? 'cli-user';
const context = { kind: 'user', key: userKey };

console.log(`Q: ${question}\n`);
const result = await claudeMessages('support-answer', question, context);
console.log(`A: ${textOf(result)}`);
await shutdown();

function textOf(r) {
  if (typeof r === 'string') return r;
  if (typeof r?.response === 'string') return r.response; // observed shape: { response, usage, trackData }
  if (typeof r?.text === 'string') return r.text;
  const content = r?.response?.content ?? r?.content ?? r?.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map((c) => c.text ?? '').join(' ');
  return JSON.stringify(r)?.slice(0, 800);
}

function getArg(flag) {
  const i = process.argv.indexOf(flag);
  return i === -1 ? undefined : process.argv[i + 1];
}
