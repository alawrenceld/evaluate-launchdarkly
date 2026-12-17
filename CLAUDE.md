# Claude Code instructions

Read [AGENTS.md](AGENTS.md) — it is the operating manual for this repository and applies to all agents, including you. The machine-readable repo map is [manifest.json](manifest.json).

Repo-specific conventions ([STYLE.md](STYLE.md) governs all instruction files — RFC 2119 keywords, imperative procedures, exact LaunchDarkly terminology):

- Node.js >= 20, ES modules (`.mjs`). No build step.
- Control-plane writes (flags, metrics, configs, rollouts) go through the LaunchDarkly MCP server or the `launchdarkly/ai-tooling` skills first; `scripts/lib/ldapi.mjs` is the REST fallback.
- Every scenario run writes a JSON artifact to `runs/`. Never delete artifacts; the report generator consumes them.
- Secrets live in `.env` (gitignored). Never commit tokens or write them into `runs/` artifacts.
