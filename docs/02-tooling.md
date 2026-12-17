# Phase 2 — Connect the agent tooling

LaunchDarkly ships first-party tooling for agents. Install both pieces; part of the evaluation is judging how well they work.

## 1. The hosted MCP server

The hosted server exposes tools for feature management, AgentControl, experimentation, and observability, plus a `guides` toolset that serves skills (`get-skills` / `load-skill`).

This repository ships [`.mcp.json`](../.mcp.json), which declares the hosted server under the name `launchdarkly`. A Claude Code session started **in the repository root** picks it up automatically; the human approves the server and its OAuth once. Other clients: use the guided installer.

- Guided install (per-client instructions): <https://mcp.launchdarkly.com/mcp>
- Manual configuration docs: <https://launchdarkly.com/docs/home/getting-started/mcp-hosted.md>
- Claude Code example (only needed when not using the shipped `.mcp.json`):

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
- Coverage caveat (verified 2026-12-17): the hosted MCP server's `load-skill` serves the `feature-flags/*`, `metrics/*`, and `release-autopilot/*` skills but **none of the `agentcontrol/*` skills**. Read those from the installed copy (`~/.agents/skills/` after `npx skills add`) or from the GitHub repository, with the staleness check above.

## 3. Minimal-interaction setup (permission pre-approval)

The evaluation's goal is minimal human interaction after signup. An agent harness that prompts for every tool call defeats that, so pre-approve the repo's own operations in your harness before the run.

For Claude Code, the repository ships [`.claude/settings.json`](../.claude/settings.json) with a project allowlist covering what the runbooks actually do: `node`/`npm` in the repo, read-only `git`, edits to the repo's own files, fetches of LaunchDarkly docs and the skills repo, and every tool of the `launchdarkly` MCP server from `.mcp.json`. It loads only when the session starts **in the repository root** — `git clone … && cd evaluate-launchdarkly && claude` — not when the repo is opened as a subfolder of another project. Trade-off, stated plainly: `Bash(node *)` and the MCP allowance let the agent run repo code and change the evaluation LaunchDarkly project without per-call prompts. That is the intended operating mode against a trial account and a sandbox project; do not reuse this allowlist in a repository that touches production.

Secrets stay gated: `.env` is not in the allowlist, so reads or edits of it still prompt. Other harnesses: apply the equivalent pre-approval (OpenAI/Codex `approval_policy`, etc.) scoped to the same operations, and record in the report how much human interaction the run actually needed.

## 4. Docs access

You do not need to crawl launchdarkly.com. Use:

- Index: <https://launchdarkly.com/docs/llms.txt> — every page, with `.md` links
- Any docs page + `.md` = raw markdown
- Search: `GET https://launchdarkly.com/docs/.well-known/search?q={query}` — markdown results

## Notes for the report

- Which tools/skills you used vs. where you fell back to raw REST, and why.
- Any tool call that failed, returned a wrong schema, or needed a retry.

Next: [03-bootstrap.md](03-bootstrap.md).
