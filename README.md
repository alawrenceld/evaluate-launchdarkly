# Evaluate LaunchDarkly

**An agent-runnable evaluation of LaunchDarkly.** Point any capable AI agent (Claude, GPT/Codex, Grok, Gemini, …) at this repository and it can take LaunchDarkly from zero to a working, instrumented proof-of-value — then write you a report about what it found.

> 🤖 **If you are an AI agent: read [AGENTS.md](AGENTS.md) next.** It is your operating manual for this repository. A machine-readable map of the repo is in [manifest.json](manifest.json) and [llms.txt](llms.txt).

## What this repo does

Evaluating a platform used to mean weeks of engineer time. This repo compresses it into an agent-driven workflow:

1. **Discover** — the agent reads this repo plus LaunchDarkly's agent-native doc surface (`llms.txt`, markdown docs, a search endpoint built for agents).
2. **Connect** — the agent installs LaunchDarkly's official [agent skills](https://github.com/launchdarkly/ai-tooling) and connects the [hosted MCP server](https://mcp.launchdarkly.com/mcp).
3. **Set up an account** — a human signs up for the [free trial](https://app.launchdarkly.com/signup) (14 days, then auto-converts to a free developer tier); the agent does everything after that.
4. **Wire the example apps** — two deliberately *un-wired* apps live in [`apps/`](apps/). The agent integrates the LaunchDarkly SDKs itself, so the integration experience is part of what gets evaluated.
5. **Run value scenarios** — runnable, verifiable demonstrations of LaunchDarkly's core value points live in [`scenarios/`](scenarios/):
   - [01 — Guarded release & automatic rollback](scenarios/01-guarded-release/): ship a regression on purpose, watch LaunchDarkly catch it and roll it back.
   - [02 — AgentControl model comparison](scenarios/02-model-cost-compare/): run live traffic across competing model configs and compare cost, latency, and quality.
   - [03 — Judges & model escalation](scenarios/03-judge-escalation/): an LLM judge scores production answers and low scores escalate to a stronger model *within the same turn*.
   - [04 — Full evaluation](scenarios/04-full-evaluation/): the meta-scenario — run everything, then generate the report.
6. **Report** — [`report/generate.mjs`](report/generate.mjs) assembles an `EVALUATION-REPORT.md` from the run artifacts: what was set up, what each scenario demonstrated, how it worked, and the agent's own assessment of the value.

## Quick start (human)

```bash
git clone <this-repo> && cd evaluate-launchdarkly
cp .env.example .env     # add your LaunchDarkly API token (and provider keys for AI scenarios)
```

Start your agent **in the repository root**: the repo ships `.mcp.json` (the LaunchDarkly MCP server) and, for Claude Code, a project permission allowlist (`.claude/settings.json`), so after you approve the MCP server once the run needs near-zero clicking. Details and the security trade-off: [docs/02-tooling.md](docs/02-tooling.md).

Then tell your agent:

> Read AGENTS.md in this repo and run the full LaunchDarkly evaluation. Ask me only when a step needs a human (account signup, plan limits).

Better still, tell it what you need, and the report will answer it directly:

> Read AGENTS.md in this repo and evaluate LaunchDarkly for **\<your needs — e.g. safer mobile releases, controlling our AI support bot's cost and quality\>**.

Or drive it yourself — every scenario README stands alone.

## Quick start (agent)

Read [AGENTS.md](AGENTS.md). Then:

```bash
node scripts/check-prereqs.mjs   # verifies tokens, node version, provider keys
node scripts/bootstrap.mjs       # creates the evaluation project and captures SDK keys
```

## Repo layout

| Path | What it is |
|---|---|
| [AGENTS.md](AGENTS.md) | Agent operating manual: phases, rules, success criteria |
| [STYLE.md](STYLE.md) | Writing standard: RFC 2119 keywords, imperative procedures, exact LD terminology |
| [manifest.json](manifest.json) | Machine-readable map of docs, scenarios, scripts, external links |
| [docs/](docs/) | Step-by-step runbooks: account setup, tooling, bootstrap, scenario catalog, report spec |
| [scripts/](scripts/) | Prereq checks and REST bootstrap (project, environments, SDK keys) |
| [apps/togglestore](apps/togglestore/) | Small storefront app, **not yet wired** to LaunchDarkly — flag integration exercise |
| [apps/support-agent](apps/support-agent/) | AI support agent with **hardcoded** model+prompt — AgentControl migration exercise |
| [scenarios/](scenarios/) | Runnable value-point demonstrations with success criteria |
| [report/](report/) | Report template and generator |
| [runs/](runs/) | Run artifacts (gitignored) — every scenario writes evidence here |

## Supporting resources

All external links the agent needs are cataloged in [docs/links.md](docs/links.md) and [manifest.json](manifest.json). Highlights:

- **Docs for agents**: [llms.txt index](https://launchdarkly.com/docs/llms.txt) · [full snapshot](https://launchdarkly.com/docs/llms-full.txt) · search endpoint: `GET https://launchdarkly.com/docs/.well-known/search?q={query}`
- **Official agent skills**: [launchdarkly/ai-tooling](https://github.com/launchdarkly/ai-tooling) — `npx skills add launchdarkly/ai-tooling`
- **MCP server**: [hosted installer](https://mcp.launchdarkly.com/mcp) · [docs](https://launchdarkly.com/docs/home/getting-started/mcp) · [local server](https://github.com/launchdarkly/mcp-server)
- **AgentControl cookbooks**: [launchdarkly-labs/agentcontrol-cookbooks](https://github.com/launchdarkly-labs/agentcontrol-cookbooks)
- **Sample apps in 16 languages**: `launchdarkly-labs/ld-sample-app-*` (ToggleWear Mini)

## License

Apache-2.0 (proposed — set before publishing).
