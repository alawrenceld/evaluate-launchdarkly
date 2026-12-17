#!/usr/bin/env node
// Scenario 03: judge-scored answers with same-turn escalation to a stronger config.
//
// Flow per turn:
//   1. invoke `support-answer` with skipJudges:true  -> answer + judgeTasks
//   2. runJudge(task, handlers) inline               -> score (tracked to LD)
//   3. score < threshold ? invoke `support-answer-escalation` and use that answer
//   4. track `judge-escalation` event so escalation rate is chartable in LD
//
// Usage: node run.mjs [--turns 30] [--threshold 0.7]
//
// Verified against @launchdarkly/ai-server 1.x (dry run 2026-12-17):
//   config({ key, handler, skipJudges }) ; ProviderResponse { response, usage, trackData, judgeTasks }
//   runJudge(task, handlers) -> JudgeRunResult { score, trackData } | null
//   The escalation config must also have the judge attached, so its invoke yields judgeTasks too.
import '../../scripts/lib/env.mjs';
import { readFileSync } from 'node:fs';
import { writeArtifact, sleep, sdkKey } from '../../scripts/lib/state.mjs';

process.env.LD_SDK_KEY ||= sdkKey();

const { config, runJudge, getClient, shutdown } = await import('@launchdarkly/ai-node');
const { createClaudeMessagesHandler } = await import('@launchdarkly/ai-claude-messages');

const PRIMARY = getArg('--config') ?? 'support-answer';
const ESCALATION = getArg('--escalation-config') ?? 'support-answer-escalation';
const THRESHOLD = Number(getArg('--threshold') ?? 0.7);
const turns = Number(getArg('--turns') ?? 30);
const questions = JSON.parse(readFileSync(new URL('questions.json', import.meta.url), 'utf8'));

const handlers = [createClaudeMessagesHandler()];
if (process.env.OPENAI_API_KEY) {
  const { createOpenAIMessagesHandler } = await import('@launchdarkly/ai-openai-messages');
  handlers.push(createOpenAIMessagesHandler());
}

const records = [];
console.log(`${turns} turns · primary "${PRIMARY}" · escalation "${ESCALATION}" · threshold ${THRESHOLD}`);

for (let i = 0; i < turns; i++) {
  const question = questions[i % questions.length];
  const context = { kind: 'user', key: `sim-customer-${i}`, custom: { source: 'simulator' } };
  const rec = { turn: i, question };
  const t0 = Date.now();
  try {
    // 1. Primary answer, judges deferred to us.
    const { invoke } = config({ key: PRIMARY, handler: handlers, skipJudges: true });
    const result = await invoke(question, context);
    rec.primaryAnswer = String(result.response).slice(0, 400);
    rec.primaryLatencyMs = Date.now() - t0;
    rec.primaryVariation = result.trackData?.variationKey ?? 'unknown';

    // 2. Run attached judges inline (runJudge tracks the evaluation metric itself via task metadata).
    rec.judgeScore = await judgeScore(result, context);
    if (rec.judgeScore === null) rec.note = 'no judge attached or judge returned nothing — check scenario steps 2-3';

    // 3. Escalate if below the quality floor.
    if (rec.judgeScore !== null && rec.judgeScore < THRESHOLD) {
      const tEsc = Date.now();
      const esc = config({ key: ESCALATION, handler: handlers, skipJudges: true });
      const escResult = await esc.invoke(question, context);
      rec.escalated = true;
      rec.escalationLatencyMs = Date.now() - tEsc;
      rec.finalAnswer = String(escResult.response).slice(0, 400);
      rec.escalatedScore = await judgeScore(escResult, context); // re-judge the rescue
      getClient().track('judge-escalation', context, { from: PRIMARY, to: ESCALATION, score: rec.judgeScore });
    } else {
      rec.escalated = false;
      rec.finalAnswer = rec.primaryAnswer;
    }
  } catch (e) {
    rec.error = String(e.message).slice(0, 300);
  }
  records.push(rec);
  const tag = rec.error ? '💥 ' + rec.error.slice(0, 50) : rec.escalated ? `⬆️ ${rec.judgeScore}→${rec.escalatedScore}` : `✓ ${rec.judgeScore}`;
  console.log(`  ${i + 1}/${turns} ${tag}`);
  await sleep(300);
}

async function judgeScore(providerResponse, context) {
  const scores = [];
  for (const task of providerResponse.judgeTasks ?? []) {
    const r = await runJudge(task, handlers);
    if (r && typeof r.score === 'number') {
      scores.push(r.score);
      if (task.evaluationMetricKey) {
        getClient().track(task.evaluationMetricKey, context, r.trackData, r.score);
      }
    }
  }
  return scores.length ? +(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(3) : null;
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
await shutdown();

function mean(arr) {
  const a = arr.filter((x) => typeof x === 'number');
  return a.length ? +(a.reduce((s, x) => s + x, 0) / a.length).toFixed(3) : null;
}

function getArg(flag) {
  const i = process.argv.indexOf(flag);
  return i === -1 ? undefined : process.argv[i + 1];
}
