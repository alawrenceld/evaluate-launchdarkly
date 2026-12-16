# Phase 1 — Account setup

> **Agent note:** account creation and credential entry are human steps. Your job is to make them a 5-minute checklist, then take over the moment the API token exists.

## 1. Human: sign up for the trial

Send the human this checklist:

1. Go to <https://app.launchdarkly.com/signup> and create an account with your work email.
   - The trial runs **14 days with all features**, then **auto-converts to a free developer tier** (free up to 1,000 contexts/month and 10,000 experiment keys). No payment method is required.
   - Guarded rollouts, AgentControl, and experimentation are available during the trial. AgentControl has a free tier (5K AI executions/month) after conversion.
2. Skip or minimize the in-app onboarding — the agent will create everything.
3. Create an API access token for the agent: **Organization settings → Authorization → Access tokens → Create token.**
   - Name: `agent-eval`
   - Role: **Writer** (or an admin-created custom role scoped to the `agent-eval` project if your org requires least privilege)
   - Copy the token (shown once).
4. Put the token in `.env` as `LD_API_TOKEN=api-...`.

## 2. Agent: validate

```bash
node scripts/check-prereqs.mjs
```

This calls `GET /api/v2/projects?limit=1` with the token and reports the account it landed in. If it fails with 401, the token is wrong; with 403, the role is too narrow.

## Notes for the report

- Record the timestamp when the account existed and when the first flag evaluation later succeeds — that delta is the **time-to-first-value** metric.
- Record exactly what the human had to do. The target is: signup, token creation, nothing else.
- EU/federal instances have no self-serve trial and no hosted MCP server — note this as a constraint if relevant to the evaluating organization.

Next: [02-tooling.md](02-tooling.md).
