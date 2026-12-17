# Scenario 01 — Guarded release & automatic rollback

**Claim under test:** a regression shipped to production is detected and rolled back by LaunchDarkly automatically, with no human action.

**Mechanism:** checkout v2, behind the flag `release-new-checkout`, performs worse than v1 (higher latency, higher error rate). You release it with a guarded rollout: traffic ramps progressively while LaunchDarkly runs sequential statistical tests on the attached metrics. When the regression is significant, LaunchDarkly rolls the flag back. The simulator supplies the traffic, and its event quality depends on the variation each context is actually served.

Docs: [Guarded rollouts](https://launchdarkly.com/docs/home/releases/guarded-rollouts.md) · skills: `feature-flags/launchdarkly-guarded-rollout`, `metrics/launchdarkly-metric-create`

## Preconditions

- Phases 0–3 complete (`.ld-state.json` exists).
- Run every step against the `test` environment of project `agent-eval`.
- You SHOULD perform steps 1, 2, and 4 through MCP tools or skills; record the path you used.

## Steps

1. Create the metrics:

   | Key | Kind | Event key | Direction |
   |---|---|---|---|
   | `checkout-error-rate` | occurrence (binary conversion) | `checkout-error` | lower is better |
   | `checkout-latency-ms` | numeric, mean | `checkout-latency` | lower is better |

2. Create the flag `release-new-checkout`: boolean, targeting ON, default rule serves `false`. If you already created it while wiring ToggleStore, reuse it.

3. Generate baseline traffic so the metrics have a healthy control sample:

   ```bash
   node scenarios/01-guarded-release/simulate.mjs --phase baseline --minutes 3
   ```

4. Start the guarded rollout on the default rule, releasing `true`:
   - Monitor both metrics from step 1.
   - Use progressive stages (for example 10% → 25% → 50%). Each stage's weight MUST NOT exceed 50% (`rolloutWeight` 50000); do not add a 100% stage — LaunchDarkly completes the rollout after the last stage passes.
   - Set the regression action to **roll back automatically**, not notify-only.
   - Preferred path (verified): the hosted MCP server's `start-guarded-rollout` tool. Its description instructs you to load the `feature-flags/launchdarkly-guarded-rollout` skill with `load-skill` first; the skill documents weights (thousandths), monitoring windows (milliseconds), and the metrics shape. One call starts the rollout; verify with `get-flags` (the fallthrough gains a `rollout` with `experimentAllocation.type: "measuredRollout"`).
   - REST fallback: a semantic patch with `kind: startAutomatedRelease`, `releaseKind: guarded` (full shape in [docs/04-scenarios.md](../../docs/04-scenarios.md)); this instruction has no public REST documentation.

5. Run the regressing traffic:

   ```bash
   node scenarios/01-guarded-release/simulate.mjs --phase regress --minutes 10 --watch
   ```

   Contexts served v2 get ~280 ms latency and a ~7% error rate; contexts served v1 stay healthy. `--watch` polls the flag's default rule through the REST API every 20 seconds and stops the simulator after LaunchDarkly rolls the flag back.

6. Capture evidence. The simulator writes `runs/01-guarded-release.json` (per-variation counts, error rates, latency percentiles, rollback detection timestamp). Also record from the UI: the flag's **Monitoring** tab (regression chart, rollback event) and the audit log entry showing LaunchDarkly — not you — made the change.

## Success criteria

- [ ] The rollout ramped through its stages automatically.
- [ ] LaunchDarkly flagged a regression on at least one metric.
- [ ] LaunchDarkly rolled the flag back while the simulator was still running.
- [ ] The artifact records the time from first regressing event to rollback.

## If it fails

- If no regression is detected: guarded rollouts need a minimum sample per stage. Lengthen the run (`--minutes 15`) or raise `--rps`. Events MAY take 1–2 minutes to appear in metric charts.
- If the guarded rollout option is missing: the feature is plan-gated. Trials include it; converted developer-tier accounts may not. Record the gate as a finding and skip the scenario.
- If the rollback happened but the simulator kept running: the `--watch` poll lags the rollback by up to one 20-second cycle, and server SDKs cache flag rules for a few seconds. The artifact records both timestamps; this is expected, not a failure.
