# Phase 5 — Value scenarios

Each scenario is a self-contained runbook + simulator. Run them in order; 02 and 03 share the `support-agent` wiring.

**The division of labor, everywhere:**

- **Control plane** (create flags, metrics, configs, judges, rollouts, experiments): you, the agent, via MCP tools / skills. This is deliberate — operating the control plane with LaunchDarkly's own agent tooling is part of the evaluation.
- **Data plane** (SDK traffic, metric events, AI calls): the repo's simulators, so the workload is deterministic and reproducible.
- **Evidence**: every run writes `runs/<scenario>.json`. The report generator consumes these.

| # | Scenario | Demonstrates | Success criterion (short form) |
|---|---|---|---|
| 01 | [Guarded release & rollback](../scenarios/01-guarded-release/README.md) | Progressive rollout, metric regression detection, automatic rollback | LaunchDarkly rolls the flag back without human action after the regressing phase |
| 02 | [Model cost/quality comparison](../scenarios/02-model-cost-compare/README.md) | Runtime model/prompt control, per-variation cost & latency & satisfaction | Two model variations served from one call site; per-variation metrics visible; a winner identified |
| 03 | [Judge scoring & escalation](../scenarios/03-judge-escalation/README.md) | LLM-as-judge online evaluation, same-turn escalation to a stronger config | Low-scoring answers detected by the judge and rescued by the escalation config |
| 04 | [Full evaluation](../scenarios/04-full-evaluation/README.md) | Everything + agent-experience assessment | `EVALUATION-REPORT.md` complete per [05-report.md](05-report.md) |

## General rules

- Run against the **test** environment (see [03-bootstrap.md](03-bootstrap.md)).
- Confirm current SDK APIs against the live docs before and after installing packages; repair drift and log the repair.
- If a scenario needs a plan-gated feature your trial doesn't have, record the gate as a finding and move on.
- Timestamps matter: record start/end of each phase in the artifact (the simulators do this for you).
