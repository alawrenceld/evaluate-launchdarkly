# Phase 3 — Bootstrap the evaluation project

Everything this evaluation creates lives in one dedicated LaunchDarkly project so it can be inspected and torn down cleanly.

## Run it

```bash
node scripts/bootstrap.mjs
```

What it does (REST API; idempotent — safe to re-run):

1. Creates project `agent-eval` ("Agent Evaluation") if it doesn't exist. New projects come with `production` and `test` environments.
2. Reads back both environments' **server-side SDK keys**.
3. Writes `.ld-state.json` (gitignored) with the project key, environment keys, and SDK keys.
4. Prints the SDK key to export: simulators read `LD_SDK_KEY` from the environment or fall back to `.ld-state.json` (test environment).

## Before you delete or recreate the project

If you delete and recreate `agent-eval` (for example to exercise creation paths on a reused account), first stop every running app server and simulator from earlier runs: `lsof -ti :3000` finds a ToggleStore instance. A process holding the deleted project's SDK key keeps serving its last-known flags from the stream cache — and keeps the port — which looks exactly like a propagation failure in the new project (observed: a fresh `node server.mjs` crashed `EADDRINUSE` while requests kept hitting the stale instance). Note: project deletion itself is REST-only (`DELETE /api/v2/projects/{key}`); the MCP server has no delete-project tool.

## Convention: which environment is "production"?

The simulators generate synthetic traffic. Run scenarios against the **test** environment by default so the production environment stays clean for a human-facing demo. The scenario runbooks call this out where it matters (guarded rollouts are per-environment).

## Verify

- `node scripts/check-prereqs.mjs` now reports the project and SDK key as present.
- In the UI: <https://app.launchdarkly.com/projects> shows **Agent Evaluation**.

Next: wire the apps — [apps/togglestore/README.md](../apps/togglestore/README.md) and [apps/support-agent/README.md](../apps/support-agent/README.md) — then [04-scenarios.md](04-scenarios.md).
