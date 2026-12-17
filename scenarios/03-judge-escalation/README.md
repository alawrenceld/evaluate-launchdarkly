# Scenario 03 — Judge scoring & same-turn model escalation

**Claim under test:** AgentControl holds a quality floor in production. An LLM judge scores every answer, and a sub-threshold answer is replaced by escalating to a stronger config before the customer sees it.

**Mechanism:** a custom judge (`answer-quality`) is attached to the `support-answer` config. The runner invokes the config with `skipJudges: true`, receives the judge tasks, runs the judge inline with `runJudge()`, and re-invokes the `support-answer-escalation` config (frontier model) when the score is below threshold. Judge scores and escalations are tracked, so both trend in LaunchDarkly. To guarantee escalations occur, the `budget` variation gets a deliberately terse prompt, and [`questions.json`](questions.json) contains questions it answers poorly.

Docs: [Judges](https://launchdarkly.com/docs/home/agentcontrol/judges.md) · [Online evaluations](https://launchdarkly.com/docs/home/agentcontrol/online-evaluations.md) · [Run judges asynchronously](https://launchdarkly.com/docs/sdk/ai/node-js.md#run-judges-asynchronously) · skill: `agentcontrol/online-evals`

## Preconditions

- Scenario 02 complete (the `support-answer` config exists with variations).
- A provider API key is set.
- The runner uses the documented judge flow: `config({ skipJudges: true })` → `invoke()` → `judgeTasks` → `runJudge(task, handlers)`. Before you run it, verify these signatures against the [Node AI SDK reference](https://launchdarkly.com/docs/sdk/ai/node-js.md). Repair drift and record the repair.

## Steps

1. No enablement step exists: there is no "enable online evaluations" switch in project settings, and evaluation metrics record as soon as a judge with a nonzero `samplingRate` is attached and scores flow (verified twice, 2026-12-17). Read the `agentcontrol/online-evals` skill for the judge workflow; skip anything it implies about enabling the feature first.
2. Create a custom judge config `answer-quality` that scores 0–1 on: "Does the response correctly and completely answer the customer's question using ToggleStore's policies (30-day returns with receipt, free shipping over $50, 7-day price match), and offer escalation when it doesn't know?" Use a cheap, reliable model for the judge.
3. Attach the judge to the `support-answer` config's variations.
4. Create the escalation config `support-answer-escalation`: one variation, frontier model, the full system prompt from [apps/support-agent/agent.mjs](../../apps/support-agent/agent.mjs).
5. Degrade the `budget` variation so the judge has something to catch: change its prompt to "Answer in 10 words or fewer." This is a runtime config edit — no deploy — which is itself part of the demonstration.
6. Run:

   ```bash
   cd scenarios/03-judge-escalation && npm install
   node run.mjs --turns 30 --threshold 0.7
   ```

   Per turn the runner records: question, first answer and judge score, whether escalation fired, final answer and re-judge score, and the latency cost of escalation. Artifact: `runs/03-judge-escalation.json`.

7. Verify in LaunchDarkly: judge scores appear under the config's online evaluation metrics, and the `judge-escalation` custom events are chartable.

## Success criteria

- [ ] Judge scores recorded in LaunchDarkly for live traffic.
- [ ] At least one answer scored below threshold and triggered escalation.
- [ ] Escalated answers re-judged higher than their originals.
- [ ] The artifact shows the escalation rate and the added latency per escalation.

## If it fails

- If no escalations fire: the degraded prompt is not degraded enough. Make step 5 harsher or raise `--threshold`. This is a tuning knob, not a failure.
- If judge metrics never appear: confirm the judge is attached to the serving variations with `samplingRate` 1 and that `runJudge` returns non-null (an API-created classifier judge reaches the SDK with empty `messages` and fails silently — give the judge variation an explicit prompt emitting `{score, reasoning}` JSON); otherwise record a finding.
- Note for the report: this scenario demonstrates the in-turn SDK escalation pattern. LaunchDarkly-side adaptive triggers acting on judge metrics are the fleet-level complement; record them as not exercised unless you test them.
