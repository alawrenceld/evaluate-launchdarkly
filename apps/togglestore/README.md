# ToggleStore — the flag-wiring exercise

A small storefront (Express, one file). It decides everything with hardcoded constants in [`features.mjs`](features.mjs). Your task, agent: wire it to LaunchDarkly.

The wiring is left undone on purpose. Finding the docs, installing the SDK, initializing the client, replacing constants with flag evaluations, and passing a context is the exercise, and how it goes is evidence for the report.

## Task

1. Verify the current Node server SDK setup against <https://launchdarkly.com/docs/sdk/server-side/node-js.md>. Package at time of writing: `@launchdarkly/node-server-sdk`.
2. Create these flags in the `agent-eval` project (skill: `launchdarkly-flag-create`, or MCP):
   - `release-new-checkout` — boolean, default rule serves `false`. Gates checkout v2.
   - `store-banner` — string: `"none" | "holiday" | "clearance"`, default rule serves `"none"`.
3. Rewrite `features.mjs`: initialize the SDK once with `LD_SDK_KEY`, build a user context from the request (`user` query param, default `anonymous`), and evaluate both flags per request. Keep the exported function signatures unchanged.
4. Run it and prove runtime control:

   ```bash
   cd apps/togglestore && npm install && node server.mjs
   # EADDRINUSE on port 3000 → an older instance is still running (`lsof -ti :3000`);
   # stop it first — it may be serving stale flags from a previous project's SDK key.
   ```

   ```bash
   curl -s "localhost:3000/api/storefront?user=user-1" | jq
   ```

   Turn `release-new-checkout` ON (UI or MCP), then repeat the request without restarting the server.

**Done when:** a flag change in LaunchDarkly changes the API response within seconds, with the server untouched. Record the timestamp of the first live flag evaluation — it ends the time-to-first-value clock.

## Endpoints

- `GET /` — storefront HTML (renders checkout version + banner)
- `GET /api/storefront?user=<key>` — JSON: `{ user, checkoutVersion, banner }`
- `POST /api/checkout?user=<key>` — simulated checkout. Scenario 01's simulator evaluates the same flag directly; it does not call this endpoint.
