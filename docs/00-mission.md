# Phase 0 — The mission

## What this evaluation proves (or disproves)

LaunchDarkly's pitch, condensed to testable claims:

1. **Release safety**: you can ship a bad change to production and LaunchDarkly will catch and reverse it before it becomes an incident (guarded rollouts, automatic rollback). → Scenario 01.
2. **Runtime AI control**: the things that shape agent behavior (model, prompt, parameters, tools) live outside the codebase, change in under a second without a deploy, and every variation is measured for cost, latency, and quality. → Scenario 02.
3. **Quality enforcement**: production AI output is scored continuously by judges, and sub-threshold answers are rescued by escalating to a stronger config within the same turn. → Scenario 03.
4. **Agent-native platform**: an AI agent can operate all of the above through first-party docs (`llms.txt`), MCP tools, and skills — with minimal human involvement. → The whole evaluation, assessed in the report.

## Success criteria for the evaluation itself

- Every scenario either meets its documented success criteria or produces a written finding explaining why not.
- All claims in the final report trace to an artifact in `runs/` or a resource visible in the LaunchDarkly UI.
- Human involvement is logged: every step that required a person is listed in the report (target: signup, API token, plan-gated features — nothing else).

## Prerequisites

- Node.js >= 20 (`node --version`)
- Network access to `app.launchdarkly.com`, `launchdarkly.com/docs`, `mcp.launchdarkly.com`, npm
- A human available for Phase 1 (signup) — about 5 minutes of their time
- For scenarios 02–03: an OpenAI or Anthropic API key

Verify with:

```bash
node scripts/check-prereqs.mjs
```

Then proceed to [01-account-setup.md](01-account-setup.md).
