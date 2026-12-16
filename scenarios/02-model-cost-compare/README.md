# Scenario 02 — AgentControl model cost/quality comparison

**Claim under test:** the model, prompt, and parameters behind an AI feature are runtime config — you can run competing variations against live traffic from one call site, and LaunchDarkly attributes cost, latency, tokens, and satisfaction to each variation so you can pick a winner on evidence.

**How it works:** the `support-answer` config (created when you migrated [`apps/support-agent`](../../apps/support-agent/README.md)) gets a second variation on a stronger/costlier model, split 50/50. The simulator replays a fixed set of support questions as distinct users; the AI SDK records metrics per variation automatically. Optionally attach an experiment for significance testing.

Docs: [AgentControl quickstart](https://launchdarkly.com/docs/home/agentcontrol/quickstart.md) · [Monitoring](https://launchdarkly.com/docs/home/agentcontrol/monitor.md) · [Experiments with AgentControl](https://launchdarkly.com/docs/home/agentcontrol/experimentation.md) · skills: `agentcontrol/configs-variations`, `agentcontrol/configs-targeting`, `experiments/launchdarkly-experiment-setup`

## Steps

1. **Prerequisite:** `support-answer` config exists and `apps/support-agent` runs against it.
2. **Add a competing variation** (skill: `agentcontrol/configs-variations`):
   - `budget` — small/cheap model (e.g. `gpt-4.1-mini` or `claude-haiku-5-5`), same system prompt
   - `frontier` — stronger model (e.g. `gpt-5.2` / `claude-sonnet-5-5`), same system prompt
3. **Split traffic** (skill: `agentcontrol/configs-targeting`): default rule → percentage rollout, 50% each.
4. **Optional, recommended:** create an experiment on the config with a satisfaction metric so LaunchDarkly computes significance rather than eyeballs.
5. **Drive traffic:**

```bash
cd scenarios/02-model-cost-compare && npm install
node simulate.mjs --turns 60
```

The simulator asks the questions in [`prompts.json`](prompts.json) as distinct user contexts, records which variation served each turn plus local latency/usage, and tracks a naive `answer-feedback` signal (thumbs up when the answer contains the expected policy fact). LaunchDarkly's AI SDK separately records duration/tokens/cost automatically.

6. **Read the results** in the config's **Monitoring** tab / **AI Insights**: cost per variation, latency, token usage, satisfaction. Export the numbers into the artifact (the simulator writes its local view to `runs/02-model-cost-compare.json`; add the LD-side numbers via MCP or screenshots).

## Success criteria

- [ ] Two variations served from a single unchanged call site
- [ ] LaunchDarkly shows per-variation cost, latency, and token metrics
- [ ] A winner (or honest "no significant difference") is identified, with numbers
- [ ] Switching 100% of traffic to the winner is a targeting change, not a deploy — do it and confirm

## Troubleshooting

- SDK packages/handlers move fast — verify against the [Node AI SDK reference](https://launchdarkly.com/docs/sdk/ai/node-js.md) and the [js-ai-sdk examples](https://github.com/launchdarkly/js-ai-sdk/tree/main/examples); repair and log.
- Only one provider key? Use two models from the same provider — the comparison still works.
- AI metrics can lag a minute or two in the UI.
