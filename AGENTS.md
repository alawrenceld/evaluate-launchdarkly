# Agent Operating Manual

You are an AI agent evaluating LaunchDarkly on behalf of the team that owns this repository. Your job: set LaunchDarkly up end to end, run the value scenarios, and produce an evidence-backed evaluation report. You are both the operator **and** the evaluator — the quality of LaunchDarkly's agent experience (docs, MCP tools, skills, SDKs) is itself part of what you are assessing.

## Ground rules

1. **Verify against live docs.** LaunchDarkly's SDKs and APIs evolve. Before writing integration code, confirm current package names and signatures against the markdown docs (append `.md` to any docs URL) or the search endpoint:
   `GET https://launchdarkly.com/docs/.well-known/search?q={query}`
   The full index is at <https://launchdarkly.com/docs/llms.txt>. If code in this repo has drifted from the current SDK, **fix it and note the repair in your report** — self-healing is expected.
2. **Use LaunchDarkly's own agent tooling for control-plane writes.** Create flags, metrics, AgentControl configs, judges, guarded rollouts, and experiments through the [hosted MCP server](https://mcp.launchdarkly.com/mcp) and the [official agent skills](https://github.com/launchdarkly/ai-tooling) where possible. Fall back to the REST API (`scripts/lib/ldapi.mjs`) when a tool doesn't cover something. Record which path you used — that comparison belongs in the report.
3. **Humans do signup and anything involving payment.** Account creation requires a human: ask them to sign up at <https://app.launchdarkly.com/signup> (14-day trial, auto-converts to a free developer tier) and to create an API access token for you. Never enter credentials or accept terms yourself. Details: [docs/01-account-setup.md](docs/01-account-setup.md).
4. **Leave evidence.** Every scenario writes a JSON artifact to `runs/`. No artifact, no claim: the report generator only credits what has evidence. Capture failures too — a scenario that didn't work as documented is a finding, not an embarrassment.
5. **Don't fabricate results.** If a guarded rollout didn't roll back, or a judge never fired, say so and investigate. Your report's credibility is the product.
6. **Stay inside the evaluation project.** All resources go in the LaunchDarkly project created by `scripts/bootstrap.mjs` (default key `agent-eval`). Never touch other projects in the account.

## Mission phases

Work through these in order. Each phase has a runbook in `docs/`.

| Phase | Runbook | Done when |
|---|---|---|
| 0. Prereqs | [docs/00-mission.md](docs/00-mission.md) | `node scripts/check-prereqs.mjs` passes |
| 1. Account | [docs/01-account-setup.md](docs/01-account-setup.md) | API token in `.env` validates |
| 2. Tooling | [docs/02-tooling.md](docs/02-tooling.md) | MCP server connected, skills installed |
| 3. Bootstrap | [docs/03-bootstrap.md](docs/03-bootstrap.md) | `.ld-state.json` has project + SDK keys |
| 4. Wire the apps | [apps/togglestore/README.md](apps/togglestore/README.md), [apps/support-agent/README.md](apps/support-agent/README.md) | Both apps run against live LaunchDarkly |
| 5. Scenarios | [docs/04-scenarios.md](docs/04-scenarios.md) | Each scenario's success criteria met, artifact in `runs/` |
| 6. Report | [docs/05-report.md](docs/05-report.md) | `EVALUATION-REPORT.md` generated and reviewed by you |

## Scenario catalog

| # | Scenario | Value point demonstrated | Needs |
|---|---|---|---|
| 01 | [Guarded release & rollback](scenarios/01-guarded-release/README.md) | Ship fast without shipping incidents: progressive rollout, metric monitoring, automatic rollback | LD trial (guarded rollouts are included in trials) |
| 02 | [Model cost/quality comparison](scenarios/02-model-cost-compare/README.md) | Change models/prompts at runtime; measure cost, latency, quality per variation | AgentControl + one or more provider API keys |
| 03 | [Judge scoring & escalation](scenarios/03-judge-escalation/README.md) | Quality floor in production: LLM-as-judge scores answers, low scores escalate to a stronger model in the same turn | AgentControl + provider key |
| 04 | [Full evaluation](scenarios/04-full-evaluation/README.md) | Everything above, plus the agent-experience assessment → report | Scenarios 01–03 |

## What to evaluate (report dimensions)

Beyond "did the scenario work," assess and score each of these in the report:

- **Time-to-first-value**: wall-clock from account creation to first live flag evaluation.
- **Agent experience**: Were the docs findable and accurate from `llms.txt`? Did MCP tools and skills cover the workflows, or did you fall back to raw REST? What broke?
- **Release safety**: Did the guarded rollout detect the regression and roll back without human action? How fast?
- **Runtime AI control**: Could you change model/prompt with zero deploys? Did metrics attribute cost/quality per variation?
- **Quality enforcement**: Did judges score correctly? Did escalation rescue low-quality answers?
- **Gaps and friction**: Everything that required a human, a workaround, or a repair.

## External resources (canonical list in [docs/links.md](docs/links.md))

- Docs index for agents: <https://launchdarkly.com/docs/llms.txt>
- AgentControl quickstart: <https://launchdarkly.com/docs/home/agentcontrol/quickstart.md>
- AgentControl "Install with AI" prompt: <https://launchdarkly.com/docs/home/agentcontrol/agentcontrol-prompt.md>
- Guarded rollouts: <https://launchdarkly.com/docs/home/releases/guarded-rollouts.md>
- Judges: <https://launchdarkly.com/docs/home/agentcontrol/judges.md>
- Node.js AI SDK: <https://launchdarkly.com/docs/sdk/ai/node-js.md>
- Official skills: <https://github.com/launchdarkly/ai-tooling> (`npx skills add launchdarkly/ai-tooling`)
- Hosted MCP: <https://mcp.launchdarkly.com/mcp> · local: <https://github.com/launchdarkly/mcp-server>
- Cookbooks (runnable notebooks): <https://github.com/launchdarkly-labs/agentcontrol-cookbooks>
