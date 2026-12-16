#!/usr/bin/env node
// Scenario 03: judge-scored answers with same-turn escalation to a stronger config.
//
// Flow per turn:
//   1. invoke `support-answer` with skipJudges:true  -> answer + judgeTasks
//   2. runJudge(task, handlers) inline              -> score (also tracked to LD)
//   3. score < threshold ? invoke `support-answer-escalation` and use that answer
//   4. track `judge-escalation` event so escalation rate is chartable in LD
//
// Usage: node run.mjs [--turns 30] [--threshold 0.7]
//
// NOTE (agents): built against the documented Node AI SDK judge API
// (https://launchdarkly.com/docs/sdk/ai/node-js.md#run-judges-asynchronously).
// If signatures drifted, repair and log the repair in your report.
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { config, runJudge, getClient } from '@launchdarkly/ai-node';
import { writeArtifact, sleep } from '../../scripts/lib/state.mjs';

const PRIMARY = getArg('--config') ?? 'support-answer';
const ESCALATION = getArg('--escalation-config') ?? 'support-answer-escalation';
const THRESHOLD = Number(getArg('--threshold') ?? 0.7);
const turns = Number(getArg('--turns') ?? 30);
const questions = JSON.parse(readFileSync(new URL('questions.json', import.meta.url), 'utf8'));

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

const records = [];
console.log(`${turns} turns · primary "${PRIMARY}" · escalation "${ESCALATION}" · threshold ${THRESHOLD}`);

for (let i = 0; i < turns; i++) {
  const question = questions[i % questions.length];
  const context = { kind: 'user', key: `sim-customer-${i}`, custom: { source: 'simulator' } };
  const rec = { turn: i, question };
  const t0 = Date.now();
  try {
    // 1. Primary answer, judges deferred to us.
    const { invoke } = config({ key: PRIMARY, handlers, skipJudges: true });
    const { response, judgeTasks } = await invoke(question, context);
    rec.primaryAnswer = textOf(response);
    rec.primaryLatencyMs = Date.now() - t0;
    rec.primaryVariation = response?.config?.variationKey ?? 'unknown';

    // 2. Run attached judges inline (tracks evaluation metrics to LD as a side effect).
    const scores = [];
    for (const task of judgeTasks ?? []) {
      const result = await runJudge(task, handlers);
      if (result) {
        scores.push(result.score);
        if (task.evaluationMetricKey) {
          getClient().track(task.evaluationMetricKey, context, result.trackData, result.score);
        }
      }
    }
    rec.judgeScore = scores.length ? +(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(3) : null;
    if (!scores.length) rec.note = 'no judge attached or judge returned nothing — check scenario step 2/3';

    // 3. Escalate if below the quality floor.
    if (rec.judgeScore !== null && rec.judgeScore < THRESHOLD) {
      const tEsc = Date.now();
      const esc = config({ key: ESCALATION, handlers, skipJudges: true });
      const { response: escResponse, judgeTasks: escTasks } = await esc.invoke(question, context);
      rec.escalated = true;
      rec.escalationLatencyMs = Date.now() - tEsc;
      rec.finalAnswer = textOf(escResponse);
      // Re-judge the escalated answer with the same judge(s) for the before/after comparison.
      const rescores = [];
      for (const task of escTasks ?? []) {
        const r = await runJudge(task, handlers);
        if (r) rescores.push(r.score);
      }
      rec.escalatedScore = rescores.length ? +(rescores.reduce((a, b) => a + b, 0) / rescores.length).toFixed(3) : null;
      getClient().track('judge-escalation', context, { from: PRIMARY, to: ESCALATION, score: rec.judgeScore });
    } else {
      rec.escalated = false;
      rec.finalAnswer = rec.primaryAnswer;
    }
  } catch (e) {
    rec.error = String(e.message).slice(0, 300);
  }
  records.push(rec);
  const tag = rec.error ? '💥' : rec.escalated ? `⬆️ ${rec.judgeScore}→${rec.escalatedScore}` : `✓ ${rec.judgeScore}`;
  console.log(`  ${i + 1}/${turns} ${tag}`);
  await sleep(500);
}

const okRecords = records.filter((r) => !r.error && r.judgeScore !== null);
const escalated = okRecords.filter((r) => r.escalated);
const summary = {
  turns: records.length,
  errors: records.filter((r) => r.error).length,
  judged: okRecords.length,
  meanJudgeScore: mean(okRecords.map((r) => r.judgeScore)),
  escalations: escalated.length,
  escalationRate: okRecords.length ? +(escalated.length / okRecords.length).toFixed(3) : null,
  meanScoreBeforeEscalation: mean(escalated.map((r) => r.judgeScore)),
  meanScoreAfterEscalation: mean(escalated.map((r) => r.escalatedScore).filter((s) => s !== null)),
  meanEscalationLatencyMs: mean(escalated.map((r) => r.escalationLatencyMs)),
};

writeArtifact('03-judge-escalation', {
  scenario: '03-judge-escalation',
  primary: PRIMARY,
  escalation: ESCALATION,
  threshold: THRESHOLD,
  finishedAt: new Date().toISOString(),
  summary,
  detail: records,
});
console.log(JSON.stringify(summary, null, 2));

function textOf(response) {
  if (typeof response?.text === 'string') return response.text;
  const content = response?.content ?? response?.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map((c) => c.text ?? '').join(' ');
  return JSON.stringify(response ?? '').slice(0, 500);
}

function mean(arr) {
  const a = arr.filter((x) => typeof x === 'number');
  return a.length ? +(a.reduce((s, x) => s + x, 0) / a.length).toFixed(3) : null;
}

function getArg(flag) {
  const i = process.argv.indexOf(flag);
  return i === -1 ? undefined : process.argv[i + 1];
}
