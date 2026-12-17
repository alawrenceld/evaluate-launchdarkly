# Phase 6 — The evaluation report

The report is the deliverable: a document a buying team can read to understand what LaunchDarkly did, how it worked, and whether it meets their stated needs — written by the agent that actually operated it.

## Scope: LaunchDarkly, not this toolkit

The report evaluates **LaunchDarkly**. It MUST NOT contain feedback about this repository — drift you repaired, runbooks that confused you, script bugs, missing instructions. Route all of that to `runs/repo-feedback.json` (one entry per issue: what was wrong, what you did, severity) so the repository's owners can fix it. The one exception: if a toolkit defect blocked a scenario entirely, name the blocked scenario in section 8 without editorializing about the toolkit.

## Generate

```bash
node report/generate.mjs
```

This merges `.ld-state.json`, every artifact in `runs/`, and a live inventory of the `agent-eval` project (flags, metrics, configs) into `EVALUATION-REPORT.md`, following [report/TEMPLATE.md](../report/TEMPLATE.md). The generator fills in the evidence; **you write the narrative** at every `<!-- agent: ... -->` marker.

## Required sections (see TEMPLATE.md)

1. **Executive summary** — verdict in five sentences, with the three strongest evidence points.
2. **Evaluation context** — the operator's stated needs from `runs/evaluation-context.json`, each mapped to the scenario or capability that tested it; or the default claims from [00-mission.md](00-mission.md) when none were stated.
3. **What was set up** — inventory table: project, flags, metrics, configs, judges, rollouts, experiments. Who created each (MCP tool / skill / REST / human).
4. **Time-to-first-value** — account creation → first live flag evaluation, with timestamps.
5. **Scenario results** — per scenario: what was configured, what the simulator did, what LaunchDarkly did, evidence (numbers, event counts, rollback timestamps), and a pass/fail against the success criteria.
6. **Agent experience assessment** — LaunchDarkly's agent surfaces only: docs discoverability, MCP/skill coverage, where REST fallback was needed, error-message quality, anything in LaunchDarkly's surface area that needed a workaround.
7. **Human involvement log** — every step that needed a person.
8. **Gaps, friction, and open questions** — honest list, LaunchDarkly-scoped; include stated needs not fully answered.
9. **Recommendation** — answer each stated need first, then: what this platform is worth adopting for, for whom, and what to pilot next.

## Grading rubric

Score each dimension 1–5 with one-line justification: release safety · runtime AI control · quality enforcement · agent experience · time-to-value.

## Honesty requirements

- No claim without an artifact or a UI-verifiable resource.
- Failures and partial results are findings, reported with the same prominence as successes.
- Distinguish "LaunchDarkly did X automatically" from "I did X via the API" — the difference is the product.
