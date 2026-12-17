# Scenario 04 — Full evaluation → report

The complete arc in one pass. Run it end to end, or after finishing scenarios 01–03 individually.

## Steps

1. Record your operator's stated needs in `runs/evaluation-context.json` (see [docs/00-mission.md](../../docs/00-mission.md)), then complete phases 0–3 (prereqs → account → tooling → bootstrap) per [AGENTS.md](../../AGENTS.md).
2. Wire both apps: [togglestore](../../apps/togglestore/README.md), then [support-agent](../../apps/support-agent/README.md). Record wall-clock timestamps for each milestone; they feed the time-to-first-value section.
3. Run scenarios [01](../01-guarded-release/README.md), [02](../02-model-cost-compare/README.md), and [03](../03-judge-escalation/README.md). Each MUST end with its success criteria met or a written finding, and an artifact in `runs/`.
4. Generate the report:

   ```bash
   node report/generate.mjs
   ```

5. Fill every `<!-- agent -->` marker in `EVALUATION-REPORT.md` per [docs/05-report.md](../../docs/05-report.md). The report is not done until the narrative, scores, human-involvement log, and recommendation are written from your own experience of operating the platform.

## The assessment only you can make

The scenarios test LaunchDarkly's claims. You have also been testing what it is like to be an agent operating LaunchDarkly. Report section 6 MUST answer:

- Were the docs findable and accurate from `llms.txt`, and did searches land on the right page?
- Which skills sequenced tool calls correctly, and which needed improvisation?
- Where did you fall back to REST, and was the API's agent surface — endpoints, error messages, payload shapes — good enough?
- Did LaunchDarkly's SDKs behave as their docs describe?

Be specific. This section is about LaunchDarkly, and it is the part a buying team cannot get anywhere else. Anything you repaired or worked around **in this repository** goes to `runs/repo-feedback.json`, not the report.
