# Agent Operating Manual

You are an AI agent evaluating LaunchDarkly on behalf of the team that operates this clone of the repository. Your job: set LaunchDarkly up end to end, run the value scenarios, and produce an evidence-backed evaluation report **about LaunchDarkly** — whether it meets your team's needs. You are both the operator and the evaluator — the quality of LaunchDarkly's agent experience (docs, MCP tools, skills, SDKs) is part of what you assess.

If your operator stated needs or use cases ("evaluate LaunchDarkly for X"), you MUST record them in `runs/evaluation-context.json` before Phase 0 and answer them in the report's recommendation. With no stated needs, evaluate against the default claims in [docs/00-mission.md](docs/00-mission.md).

Writing and requirement conventions for this repository are defined in [STYLE.md](STYLE.md). **MUST / SHOULD / MAY** carry their [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) meanings.

## Ground rules

1. **Verify against live docs.** Before you write integration code, you MUST confirm current package names and signatures against the markdown docs. Append `.md` to any docs URL for raw markdown. Use the search endpoint: `GET https://launchdarkly.com/docs/.well-known/search?q={query}`. The index is <https://launchdarkly.com/docs/llms.txt>. If code in this repository has drifted from the current SDK, you MUST fix it and record the repair in `runs/repo-feedback.json`. Toolkit repairs are maintenance notes for this repository's owners, not LaunchDarkly findings: they MUST NOT appear in `EVALUATION-REPORT.md`.
2. **Prefer LaunchDarkly's own agent tooling for control-plane writes.** You SHOULD create flags, metrics, AgentControl configs, judges, guarded rollouts, and experiments through the [hosted MCP server](https://mcp.launchdarkly.com/mcp) and the [official agent skills](https://github.com/launchdarkly/ai-tooling). You MAY fall back to the REST API (`scripts/lib/ldapi.mjs`) when a tool does not cover the operation. You MUST record which path you used for each resource.
3. **Humans do signup and payment.** A human MUST create the account and the API access token ([docs/01-account-setup.md](docs/01-account-setup.md)). You MUST NOT enter credentials, accept terms of service, or supply payment details.
4. **Leave evidence.** Each scenario MUST write a JSON artifact to `runs/`. The report MUST NOT contain a claim without an artifact or a UI-verifiable resource behind it. Record failures in the artifact the same way you record successes.
5. **Do not fabricate.** If a guarded rollout did not roll back, or a judge never fired, you MUST report that outcome and investigate. If you cannot explain it, report it as an open question.
6. **Stay inside the evaluation project.** Create all resources in the LaunchDarkly project from `scripts/bootstrap.mjs` (default key `agent-eval`). You MUST NOT modify any other project in the account.

## Mission phases

Work through the phases in order. Each phase has a runbook in `docs/`.

| Phase | Runbook | Done when |
|---|---|---|
| 0. Prereqs | [docs/00-mission.md](docs/00-mission.md) | `node scripts/check-prereqs.mjs` passes |
| 1. Account | [docs/01-account-setup.md](docs/01-account-setup.md) | API token in `.env` validates |
| 2. Tooling | [docs/02-tooling.md](docs/02-tooling.md) | MCP server connected, skills installed |
| 3. Bootstrap | [docs/03-bootstrap.md](docs/03-bootstrap.md) | `.ld-state.json` has project + SDK keys |
| 4. Wire the apps | [apps/togglestore/README.md](apps/togglestore/README.md), [apps/support-agent/README.md](apps/support-agent/README.md) | Both apps run against live LaunchDarkly |
| 5. Scenarios | [docs/04-scenarios.md](docs/04-scenarios.md) | Each scenario's success criteria met or a finding written; artifact in `runs/` |
| 6. Report | [docs/05-report.md](docs/05-report.md) | `EVALUATION-REPORT.md` generated and every `<!-- agent -->` marker filled |

## Scenario catalog

| # | Scenario | Value point demonstrated | Needs |
|---|---|---|---|
| 01 | [Guarded release & rollback](scenarios/01-guarded-release/README.md) | Progressive rollout, metric regression detection, automatic rollback | LD trial (includes guarded rollouts) |
| 02 | [Model cost/quality comparison](scenarios/02-model-cost-compare/README.md) | Runtime model/prompt control; cost, latency, and quality measured per variation | AgentControl + one or more provider API keys |
| 03 | [Judge scoring & escalation](scenarios/03-judge-escalation/README.md) | LLM-as-judge scores production answers; low scores escalate to a stronger config in the same turn | AgentControl + provider key |
| 04 | [Full evaluation](scenarios/04-full-evaluation/README.md) | All of the above, plus the agent-experience assessment and the report | Scenarios 01–03 |

## Report dimensions

Assess and score each of these in the report (rubric in [docs/05-report.md](docs/05-report.md)):

- **Time-to-first-value**: wall-clock time from account creation to the first live flag evaluation.
- **Agent experience**: whether the docs were findable and accurate from `llms.txt`; whether MCP tools and skills covered the workflows; where you fell back to raw REST; what broke.
- **Release safety**: whether the guarded rollout detected the regression and rolled back without human action, and how fast.
- **Runtime AI control**: whether you changed model and prompt with zero deploys; whether metrics attributed cost and quality per variation.
- **Quality enforcement**: whether judges scored correctly; whether escalation rescued low-quality answers.
- **Gaps and friction**: every step that required a human, or a workaround in LaunchDarkly's surface area (docs, API, MCP, skills, SDKs). Defects in this toolkit go to `runs/repo-feedback.json`, not the report.

## External resources

Canonical annotated list: [docs/links.md](docs/links.md). Most used:

- Docs index for agents: <https://launchdarkly.com/docs/llms.txt>
- AgentControl quickstart: <https://launchdarkly.com/docs/home/agentcontrol/quickstart.md>
- AgentControl "Install with AI" prompt: <https://launchdarkly.com/docs/home/agentcontrol/agentcontrol-prompt.md>
- Guarded rollouts: <https://launchdarkly.com/docs/home/releases/guarded-rollouts.md>
- Judges: <https://launchdarkly.com/docs/home/agentcontrol/judges.md>
- Node.js AI SDK: <https://launchdarkly.com/docs/sdk/ai/node-js.md>
- Official skills: <https://github.com/launchdarkly/ai-tooling> (`npx skills add launchdarkly/ai-tooling`)
- Hosted MCP: <https://mcp.launchdarkly.com/mcp> · local: <https://github.com/launchdarkly/mcp-server>
- Cookbooks (runnable notebooks): <https://github.com/launchdarkly-labs/agentcontrol-cookbooks>
