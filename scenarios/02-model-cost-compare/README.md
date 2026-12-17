# Scenario 02 — AgentControl model cost/quality comparison

**Claim under test:** the model, prompt, and parameters behind an AI feature are runtime config. Competing variations run against live traffic from one unchanged call site, and LaunchDarkly attributes cost, latency, tokens, and satisfaction to each variation.

**Mechanism:** the `support-answer` config (created in the [support-agent migration](../../apps/support-agent/README.md)) gets a second variation on a stronger, costlier model, split 50/50 by percentage rollout. The simulator replays a fixed set of support questions as distinct user contexts. The AI SDK records metrics per variation automatically.

Docs: [AgentControl quickstart](https://launchdarkly.com/docs/home/agentcontrol/quickstart.md) · [Monitoring](https://launchdarkly.com/docs/home/agentcontrol/monitor.md) · [Experiments with AgentControl](https://launchdarkly.com/docs/home/agentcontrol/experimentation.md) · skills: `agentcontrol/configs-variations`, `agentcontrol/configs-targeting`, `experiments/launchdarkly-experiment-setup`

## Preconditions

- The `support-answer` config exists and `apps/support-agent` runs against it.
- At least one provider API key is set. If you have only one provider key, use two models from the same provider; the comparison still works.
- Before you run the simulator, verify the AI SDK packages and the `config()`/handler API against the [Node AI SDK reference](https://launchdarkly.com/docs/sdk/ai/node-js.md) and the [js-ai-sdk examples](https://github.com/launchdarkly/js-ai-sdk/tree/main/examples). Repair drift and record the repair.

## Steps

1. Add two variations to `support-answer` with the same system prompt (skill: `agentcontrol/configs-variations`):
   - `budget` — a small, cheap model (for example `gpt-4.1-mini` or `claude-haiku-5-5`).
   - `frontier` — a stronger model (for example `gpt-5.2` or `claude-sonnet-5-5`).
2. Split traffic (skill: `agentcontrol/configs-targeting`): default rule → percentage rollout, 50% per variation.
3. RECOMMENDED: create an experiment on the config with a satisfaction metric, so LaunchDarkly computes statistical significance instead of you eyeballing dashboards.
4. Drive traffic:

   ```bash
   cd scenarios/02-model-cost-compare && npm install
   node simulate.mjs --turns 60
   ```

   The simulator asks the questions in [`prompts.json`](prompts.json) as distinct user contexts. It records the serving variation, local latency and usage, and a naive quality signal (pass if the answer contains the expected policy fact). The AI SDK separately records duration, tokens, and cost per variation.

5. Read the results in the config's **Monitoring** tab / **AI Insights**: cost, latency, tokens, and satisfaction per variation. The simulator writes its local view to `runs/02-model-cost-compare.json`; add the LaunchDarkly-side numbers to the report via MCP reads or screenshots.
6. Switch the default rule to 100% of the winning variation and confirm the simulator output changes with no code change.

## Success criteria

- [ ] Two variations served from a single unchanged call site.
- [ ] LaunchDarkly shows cost, latency, and token metrics per variation.
- [ ] A winner is identified with numbers, or "no significant difference" is recorded as the finding.
- [ ] Moving 100% of traffic to the winner was a targeting change, not a deploy.

## If it fails

- If AI metrics are missing in the UI: they MAY lag 1–2 minutes. If they never appear, check the SDK version against the docs and record a finding.
- If `invoke()` errors on every turn: a handler/variation provider mismatch is the most common cause. Confirm each variation's provider has a registered handler.
