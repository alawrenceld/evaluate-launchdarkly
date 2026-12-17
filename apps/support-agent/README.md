# Support Agent — the AgentControl migration exercise

A CLI support agent for ToggleStore with its model, prompt, and parameters hardcoded in [`agent.mjs`](agent.mjs) — the way most teams' first AI feature ships. Your task, agent: migrate it onto LaunchDarkly AgentControl so model, prompt, and parameters become runtime-changeable config.

An official skill exists for exactly this migration: `agentcontrol/migrate` from [launchdarkly/ai-tooling](https://github.com/launchdarkly/ai-tooling). You SHOULD use it, and you MUST record how well it worked.

## Task

1. Verify the current Node AI SDK against <https://launchdarkly.com/docs/sdk/ai/node-js.md>. At time of writing: core `@launchdarkly/ai-node`, plus one handler package per provider and mode (`@launchdarkly/ai-openai-messages`, `@launchdarkly/ai-claude-messages`, …).
2. Create an AgentControl config `support-answer` (messages/completion mode) in the `agent-eval` project, with the system prompt from `agent.mjs` and a sensible default model (skill: `agentcontrol/configs-create`, or MCP). Do NOT copy `temperature` into the config when targeting Claude 5 family models: LaunchDarkly accepts the parameter but those models reject it at runtime with a 400. If you hit that, fix it in the config (UI or MCP) — repairing a bad parameter with zero deploys is itself evidence for the report.
3. Replace the hardcoded provider call in `agent.mjs` with the AI SDK (`config()` + handlers, or a convenience function). Keep the `--question` CLI behavior unchanged.
4. Prove runtime control: change the model or prompt in LaunchDarkly (UI or MCP), re-run the CLI, and confirm the new behavior with no code change. Record both transcripts. A brand-new config or variation MAY take ~30 seconds to reach the SDK; an immediate "config not found" error right after creation is propagation, not a defect — wait and retry once before recording a finding.

```bash
cd apps/support-agent && npm install
node agent.mjs --question "What is your return policy?"
```

**Done when:** the answer provably comes from the config variation LaunchDarkly serves, metrics (tokens, latency) appear under the config's Monitoring tab, and a prompt edit in LaunchDarkly changes the output with zero deploys.

Scenarios [02](../../scenarios/02-model-cost-compare/README.md) and [03](../../scenarios/03-judge-escalation/README.md) build on the `support-answer` config you create here.
