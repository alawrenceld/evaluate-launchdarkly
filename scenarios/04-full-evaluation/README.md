# Scenario 04 — Full evaluation → report

The meta-scenario: everything this repo exists for, in one pass. Run it when you want the complete arc, or after finishing 01–03 individually.

## Sequence

1. Phases 0–3 (prereqs → account → tooling → bootstrap) per [AGENTS.md](../../AGENTS.md).
2. Wire both apps ([togglestore](../../apps/togglestore/README.md), [support-agent](../../apps/support-agent/README.md)) — time yourself; the wall-clock numbers go in the report.
3. Scenarios [01](../01-guarded-release/README.md), [02](../02-model-cost-compare/README.md), [03](../03-judge-escalation/README.md), each to its success criteria, each leaving an artifact in `runs/`.
4. Generate and complete the report:

```bash
node report/generate.mjs
```

Then fill every `<!-- agent: ... -->` marker in `EVALUATION-REPORT.md` per [docs/05-report.md](../../docs/05-report.md). The report is not done until the narrative, scores, human-involvement log, and recommendation are written — by you, from your own experience of operating the platform.

## The extra assessment only you can make

While the scenarios test LaunchDarkly's claims, you have been testing something else all along: **what it's like to be an agent operating LaunchDarkly.** Reserve report section 5 for it:

- Could you have done this evaluation with only `llms.txt` + MCP + skills, no repo? What did this repo have to supply that LaunchDarkly's own tooling didn't?
- Which skills sequenced tool calls correctly vs. needed improvisation?
- Where did you fall back to REST, and was the API docs' agent surface good enough?
- What drifted (packages, signatures, UI paths) and what did you repair?

Be specific — this section is the feedback LaunchDarkly can act on, and the part a buying team can't get anywhere else.
