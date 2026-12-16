# Phase 6 — The evaluation report

The report is the deliverable: a document a buying team can read to understand what LaunchDarkly did, how it worked, and whether the value claims held up — written by the agent that actually operated it.

## Generate

```bash
node report/generate.mjs
```

This merges `.ld-state.json`, every artifact in `runs/`, and a live inventory of the `agent-eval` project (flags, metrics, configs) into `EVALUATION-REPORT.md`, following [report/TEMPLATE.md](../report/TEMPLATE.md). The generator fills in the evidence; **you write the narrative** at every `<!-- agent: ... -->` marker.

## Required sections (see TEMPLATE.md)

1. **Executive summary** — verdict in five sentences, with the three strongest evidence points.
2. **What was set up** — inventory table: project, flags, metrics, configs, judges, rollouts, experiments. Who created each (MCP tool / skill / REST / human).
3. **Time-to-first-value** — account creation → first live flag evaluation, with timestamps.
4. **Scenario results** — per scenario: what was configured, what the simulator did, what LaunchDarkly did, evidence (numbers, event counts, rollback timestamps), and a pass/fail against the success criteria.
5. **Agent experience assessment** — docs discoverability, MCP/skill coverage, where REST fallback was needed, anything that broke or drifted, repairs made.
6. **Human involvement log** — every step that needed a person.
7. **Gaps, friction, and open questions** — honest list.
8. **Recommendation** — what this platform is worth adopting for, for whom, and what to pilot next.

## Grading rubric

Score each dimension 1–5 with one-line justification: release safety · runtime AI control · quality enforcement · agent experience · time-to-value.

## Honesty requirements

- No claim without an artifact or a UI-verifiable resource.
- Failures and partial results are findings, reported with the same prominence as successes.
- Distinguish "LaunchDarkly did X automatically" from "I did X via the API" — the difference is the product.
