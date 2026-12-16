# Scenario 01 — Guarded release & automatic rollback

**Claim under test:** you can ship a regression to production and LaunchDarkly detects it and rolls it back automatically — no human, no incident.

**How it works:** checkout v2 (behind `release-new-checkout`) is secretly slower and error-prone. You release it with a *guarded rollout*: traffic ramps progressively while LaunchDarkly runs sequential statistical tests on attached metrics. When the regression becomes significant, LaunchDarkly rolls the flag back on its own. The simulator is the app's "users."

Docs: [Guarded rollouts](https://launchdarkly.com/docs/home/releases/guarded-rollouts.md) · skill: `feature-flags/launchdarkly-guarded-rollout` · metrics skill: `metrics/launchdarkly-metric-create`

## Steps

All control-plane steps via MCP/skills; environment: `test` in project `agent-eval`.

### 1. Create the metrics

| Key | Kind | Event key | Direction |
|---|---|---|---|
| `checkout-error-rate` | occurrence (conversion: binary) | `checkout-error` | lower is better |
| `checkout-latency-ms` | numeric, mean | `checkout-latency` | lower is better |

### 2. Create the flag

`release-new-checkout`, boolean, default rule **off** (serve `false`), targeting ON. (Reuse the flag if you already created it wiring ToggleStore.)

### 3. Baseline traffic

Give the metrics a healthy control sample:

```bash
node scenarios/01-guarded-release/simulate.mjs --phase baseline --minutes 3
```

### 4. Start the guarded rollout

Via the `launchdarkly-guarded-rollout` skill or MCP: on the default rule, release `true` with a guarded rollout —

- monitor both metrics above
- progressive stages (e.g. 10% → 25% → 50% → 100%)
- regression action: **roll back automatically** (not just notify)

### 5. Ship the regression

The simulator serves honest traffic: contexts that get v2 experience worse latency and a ~7% error rate.

```bash
node scenarios/01-guarded-release/simulate.mjs --phase regress --minutes 10 --watch
```

`--watch` polls the flag's default rule via the REST API each cycle and stops when LaunchDarkly has rolled it back.

### 6. Capture evidence

The simulator writes `runs/01-guarded-release.json` (per-variation counts, error rates, latency distributions, rollback detection timestamp). Also screenshot-worthy: the flag's **Monitoring** tab shows the regression chart and the rollback event; the audit log shows LaunchDarkly (not you) made the change.

## Success criteria

- [ ] Rollout ramped automatically through its stages
- [ ] LaunchDarkly flagged a regression on at least one metric
- [ ] The flag was rolled back **by LaunchDarkly**, while the simulator was still running
- [ ] Time from first regressing event to rollback recorded in the artifact

## Troubleshooting

- *No regression detected*: guarded rollouts need a minimum sample per stage — lengthen the run (`--minutes 15`) or raise `--rps`. Events can take ~1–2 min to appear in metric charts.
- *Guarded rollout option missing*: it's plan-gated; trials include it, converted developer-tier accounts may not. Record as a finding if gated.
- *Rollback happened but simulator didn't stop*: server SDKs cache flag rules for seconds; the `--watch` poll uses the REST API and may lag the actual rollback by one cycle. The artifact records both timestamps.
