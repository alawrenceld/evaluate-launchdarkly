# Support Agent — the AgentControl migration exercise

A CLI support agent for ToggleStore with its **model, prompt, and parameters hardcoded** in [`agent.mjs`](agent.mjs) — the way most teams' first AI feature actually ships. Your task, agent: migrate it onto LaunchDarkly AgentControl so all of that becomes runtime-changeable config.

There is an official skill for exactly this: **`agentcontrol/migrate`** from [launchdarkly/ai-tooling](https://github.com/launchdarkly/ai-tooling). Use it, and judge how well it works.

## The task

1. Confirm the current Node AI SDK against <https://launchdarkly.com/docs/sdk/ai/node-js.md>. At time of writing: core `@launchdarkly/ai-node`, plus a handler package per provider/mode (`@launchdarkly/ai-openai-messages`, `@launchdarkly/ai-claude-messages`, …).
2. Create an AgentControl config `support-answer` (completion/messages mode) in the `agent-eval` project with the same system prompt and a sensible default model. Use the `agentcontrol/configs-create` skill or MCP tools.
3. Replace the hardcoded provider call in `agent.mjs` with the AI SDK (`config()` + handlers, or a convenience function). Keep `--question` behavior identical.
4. Prove runtime control: change the model or prompt in the LaunchDarkly UI (or via MCP), re-run the CLI, and show the new behavior **with no code change**. Record both transcripts.

```bash
cd apps/support-agent && npm install
node agent.mjs --question "What is your return policy?"
```

**Done when:** the answer provably comes from the config variation LaunchDarkly serves, metrics (tokens, latency) appear under the config's Monitoring tab, and a prompt edit in LD changes the output with zero deploys.

Scenarios [02](../../scenarios/02-model-cost-compare/README.md) and [03](../../scenarios/03-judge-escalation/README.md) build on the `support-answer` config you create here.
