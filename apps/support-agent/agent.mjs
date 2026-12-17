#!/usr/bin/env node
// ⛳️ MIGRATION EXERCISE — everything below the fold is what AgentControl replaces.
//
// This agent ships the way most first AI features do: model name, prompt, and parameters
// hardcoded, provider called directly. Changing any of it means a code change and a deploy.
// Your task (see README.md): migrate it to the LaunchDarkly AI SDK + an AgentControl config
// named `support-answer`, so model/prompt/params are runtime config with metrics built in.
// The official `agentcontrol/migrate` skill walks through this.
import '../../scripts/lib/env.mjs'; // loads the repo root .env regardless of CWD

// ---- Hardcoded AI configuration (the problem) -------------------------------
const MODEL = 'gpt-4.1-mini';          // or claude-haiku — editing this file is the only way to change it
const TEMPERATURE = 0.3;
const MAX_TOKENS = 400;
const SYSTEM_PROMPT = `You are the support agent for ToggleStore, an online clothing store.
Policies: 30-day returns with receipt; free shipping over $50; price-match within 7 days.
Be concise, friendly, and only answer questions about ToggleStore. If you don't know, say so
and offer to escalate to a human.`;
// -----------------------------------------------------------------------------

const question = getArg('--question') ?? 'What is your return policy?';

async function answer(q) {
  if (process.env.OPENAI_API_KEY) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        temperature: TEMPERATURE,
        max_tokens: MAX_TOKENS,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: q }],
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(`OpenAI: ${JSON.stringify(data).slice(0, 300)}`);
    return data.choices[0].message.content;
  }
  if (process.env.ANTHROPIC_API_KEY) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-haiku-5-5',
        max_tokens: MAX_TOKENS,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: q }],
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(`Anthropic: ${JSON.stringify(data).slice(0, 300)}`);
    return data.content[0].text;
  }
  throw new Error('Set OPENAI_API_KEY or ANTHROPIC_API_KEY.');
}

function getArg(flag) {
  const i = process.argv.indexOf(flag);
  return i === -1 ? undefined : process.argv[i + 1];
}

console.log(`Q: ${question}\n`);
console.log(`A: ${await answer(question)}`);
