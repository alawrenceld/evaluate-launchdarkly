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

## Convention: which environment is "production"?

The simulators generate synthetic traffic. Run scenarios against the **test** environment by default so the production environment stays clean for a human-facing demo. The scenario runbooks call this out where it matters (guarded rollouts are per-environment).

## Verify

- `node scripts/check-prereqs.mjs` now reports the project and SDK key as present.
- In the UI: <https://app.launchdarkly.com/projects> shows **Agent Evaluation**.

Next: wire the apps — [apps/togglestore/README.md](../apps/togglestore/README.md) and [apps/support-agent/README.md](../apps/support-agent/README.md) — then [04-scenarios.md](04-scenarios.md).
