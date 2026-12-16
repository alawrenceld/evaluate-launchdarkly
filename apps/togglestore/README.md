# ToggleStore — the flag-wiring exercise

A tiny storefront (Express, one file). It currently decides everything with **hardcoded constants** in [`features.mjs`](features.mjs). Your task, agent: wire it to LaunchDarkly.

This is intentionally left undone. Integrating the SDK — finding the docs, installing the package, initializing the client, replacing the constants with flag evaluations, passing a context — *is the exercise*, and how it goes is evidence for the report.

## The task

1. Confirm the current Node server SDK setup against <https://launchdarkly.com/docs/sdk/server-side/node-js.md> (package: `@launchdarkly/node-server-sdk` at time of writing).
2. Create these flags in the `agent-eval` project (use the `launchdarkly-flag-create` skill or MCP):
   - `release-new-checkout` — boolean, default off. Gates checkout v2.
   - `store-banner` — string: `"none" | "holiday" | "clearance"`, default `"none"`.
3. Replace `features.mjs`'s constants with live evaluations: initialize the SDK once with `LD_SDK_KEY`, build a user context from the request (`user-<id>` query param, default `anonymous`), and evaluate both flags per request.
4. Run it and prove it:

```bash
cd apps/togglestore && npm install && node server.mjs
# in another shell:
curl -s localhost:3000/api/storefront?user=user-1 | jq
# flip release-new-checkout ON in the LD UI or via MCP, then re-request — no restart:
curl -s localhost:3000/api/storefront?user=user-1 | jq
```

**Done when:** flipping the flag in LaunchDarkly changes the API response within seconds, with the server untouched. Record the timestamp of the first live evaluation — that's the end of the time-to-first-value clock.

## Endpoints

- `GET /` — storefront HTML (renders checkout version + banner)
- `GET /api/storefront?user=<key>` — JSON: `{ user, checkoutVersion, banner }`
- `POST /api/checkout?user=<key>` — simulated checkout; scenario 01's simulator uses the same flag, not this endpoint
