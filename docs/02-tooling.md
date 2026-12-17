# Phase 2 — Connect the agent tooling

LaunchDarkly ships first-party tooling for agents. Install both pieces; part of the evaluation is judging how well they work.

## 1. The hosted MCP server

The hosted server exposes tools for feature management, AgentControl, experimentation, and observability, plus a `guides` toolset that serves skills (`get-skills` / `load-skill`).

- Guided install (per-client instructions): <https://mcp.launchdarkly.com/mcp>
- Manual configuration docs: <https://launchdarkly.com/docs/home/getting-started/mcp-hosted.md>
- Claude Code example:

```bash
claude mcp add --transport http launchdarkly https://mcp.launchdarkly.com/mcp
```

Authentication is via OAuth on first use or an API token, depending on client — follow the installer page. To narrow the tool list, append `?toolsets=...&writes=...` to the server URL (see the hosted-MCP docs).

If you cannot use the hosted server (EU/federal, or no network egress), run the local server: <https://github.com/launchdarkly/mcp-server>.

**Smoke test:** ask the MCP server to list projects. The result MUST show the account from Phase 1; if it does not, the server is connected to the wrong account or token.

## 2. Official agent skills

Skills are step-by-step playbooks that sequence the MCP tools correctly for multi-step workflows (flag creation, guarded rollouts, config variations, experiments, metrics).

```bash
npx skills add launchdarkly/ai-tooling
```

- Repo: <https://github.com/launchdarkly/ai-tooling> (also browsable at [skills.sh](https://www.skills.sh/launchdarkly/ai-tooling))
- You SHOULD read skills through the MCP server (`get-skills` to search, `load-skill` to read): it serves the current copy. A locally installed copy (`npx skills add` writes to `~/.agents/skills`) MAY be stale: skill content changes upstream without a frontmatter version bump, so you MUST NOT trust an installed copy's tool names or payload shapes without comparing against `load-skill` output or the GitHub main branch. Observed failure mode (2026-12-17): a 6-month-old installed `launchdarkly-guarded-rollout` named MCP tools that no longer exist (`get-flag`, `list-metrics`) and a `regressionThreshold`/`onRegression` payload the live `start-guarded-rollout` tool rejects.
- The skills this evaluation leans on most:
  - `feature-flags/launchdarkly-flag-create`
  - `feature-flags/launchdarkly-guarded-rollout`
  - `metrics/launchdarkly-metric-create`
  - `agentcontrol/configs-create`, `agentcontrol/configs-variations`, `agentcontrol/configs-targeting`
  - `agentcontrol/online-evals` (judges)
  - `agentcontrol/migrate` (used to wire `apps/support-agent`)
  - `experiments/launchdarkly-experiment-setup`

## 3. Docs access

You do not need to crawl launchdarkly.com. Use:

- Index: <https://launchdarkly.com/docs/llms.txt> — every page, with `.md` links
- Any docs page + `.md` = raw markdown
- Search: `GET https://launchdarkly.com/docs/.well-known/search?q={query}` — markdown results

## Notes for the report

- Which tools/skills you used vs. where you fell back to raw REST, and why.
- Any tool call that failed, returned a wrong schema, or needed a retry.

Next: [03-bootstrap.md](03-bootstrap.md).
