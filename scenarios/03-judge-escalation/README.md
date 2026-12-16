# Scenario 03 — Judge scoring & same-turn model escalation

**Claim under test:** AgentControl can hold a quality floor in production — an LLM judge scores every answer, and a sub-threshold answer is rescued by escalating to a stronger config *before the customer sees it*.

**How it works:** a custom judge (`answer-quality`) is attached to the `support-answer` config. The runner invokes the config with `skipJudges: true` so it receives the judge tasks directly, runs the judge inline via `runJudge()`, and when the score is below threshold re-invokes with the `support-answer-escalation` config (frontier model). Both the judge score and the escalation are tracked, so the trends are visible in LaunchDarkly.

To make escalations actually happen, the budget variation gets a deliberately terse prompt, and [`questions.json`](questions.json) includes questions it will answer poorly.

Docs: [Judges](https://launchdarkly.com/docs/home/agentcontrol/judges.md) · [Online evaluations](https://launchdarkly.com/docs/home/agentcontrol/online-evaluations.md) · [Run judges asynchronously](https://launchdarkly.com/docs/sdk/ai/node-js.md#run-judges-asynchronously) · skill: `agentcontrol/online-evals`

## Steps

1. **Enable online evaluations** for the `agent-eval` project (project settings; the `online-evals` skill covers this).
2. **Create the judge** (skill: `agentcontrol/online-evals` or the UI): a custom judge config `answer-quality` that scores 0–1 on: *"Does the response correctly and completely answer the customer's question using ToggleStore's policies (30-day returns with receipt, free shipping over $50, 7-day price match), and offer escalation when it doesn't know?"* Use a cheap, reliable model for the judge.
3. **Attach the judge** to the `support-answer` config's variations.
4. **Create the escalation config** `support-answer-escalation`: single variation, frontier model, full system prompt (copy from [apps/support-agent](../../apps/support-agent/agent.mjs)).
5. **Degrade the budget path** so the demo has something to catch: edit the `budget` variation's prompt to something terse like *"Answer in 10 words or fewer."* (Runtime config — no deploy. That's the point.)
6. **Run:**

```bash
cd scenarios/03-judge-escalation && npm install
node run.mjs --turns 30 --threshold 0.7
```

Per turn the runner records: question, first answer + judge score, whether escalation fired, final answer + (optional) re-judge score, and total added latency. Artifact: `runs/03-judge-escalation.json`.

7. **Verify in LaunchDarkly:** judge scores appear under online evaluation metrics for the config; your `judge-escalations` custom events are chartable.

## Success criteria

- [ ] Judge scores recorded in LaunchDarkly for live traffic
- [ ] At least some low-scoring answers detected (if none, the degraded prompt isn't degraded enough — that's a knob, not a failure)
- [ ] Escalated answers re-judge meaningfully higher than their originals
- [ ] Artifact shows the rescue rate and the latency cost of escalation

## Troubleshooting

- Judge API surface: this runner uses `config({ skipJudges: true })` → `invoke()` → `judgeTasks` → `runJudge(task, handlers)` per the Node AI SDK docs. If signatures have drifted, consult the [SDK reference](https://launchdarkly.com/docs/sdk/ai/node-js.md) and [examples](https://github.com/launchdarkly/js-ai-sdk/tree/main/examples), repair, and log the repair.
- Judge metrics not appearing: online evaluations must be enabled at the project level, and the SDK version must support them.
- An alternative production pattern is LaunchDarkly-side **adaptive triggers** acting on judge metrics (changing targeting when quality drops). This scenario demonstrates the in-turn SDK pattern; note the trigger pattern in the report as the fleet-level complement.
