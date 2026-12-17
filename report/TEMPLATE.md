# LaunchDarkly Evaluation Report

> Generated {{GENERATED_AT}} by {{AGENT_NAME}} from the `evaluate-launchdarkly` toolkit.
> Evidence: run artifacts in `runs/`, resources in LaunchDarkly project `{{PROJECT_KEY}}` ({{APP_URL}}).

<!-- agent: this report evaluates LaunchDarkly — the product — for the team that commissioned it.
     Feedback about this toolkit (drift repaired, unclear runbooks, script bugs) belongs in
     runs/repo-feedback.json, never in this report. -->

## 1. Executive summary

<!-- agent: five sentences max. Verdict first, then the three strongest evidence points, then the biggest caveat. -->

**Scores (1–5):**

| Dimension | Score | One-line justification |
|---|---|---|
| Release safety | <!-- agent --> | <!-- agent --> |
| Runtime AI control | <!-- agent --> | <!-- agent --> |
| Quality enforcement | <!-- agent --> | <!-- agent --> |
| Agent experience | <!-- agent --> | <!-- agent --> |
| Time-to-value | <!-- agent --> | <!-- agent --> |

## 2. Evaluation context

<!-- agent: who commissioned this evaluation and what they need from LaunchDarkly, from
     runs/evaluation-context.json. One row per stated need: the need, the scenario or capability
     that tested it, and the verdict. If no needs were stated, say so and name the default claims
     from docs/00-mission.md as the scope. -->

## 3. What was set up

{{INVENTORY}}

<!-- agent: for each row, note whether it was created via MCP tool, skill, REST fallback, or human. -->

## 4. Time-to-first-value

| Milestone | Timestamp |
|---|---|
| Account created | <!-- agent --> |
| API token in hand | <!-- agent --> |
| Project bootstrapped | {{BOOTSTRAPPED_AT}} |
| First live flag evaluation (ToggleStore wired) | <!-- agent --> |
| First AgentControl-served answer (support-agent migrated) | <!-- agent --> |

## 5. Scenario results

{{SCENARIOS}}

## 6. Agent experience assessment

<!-- agent: LaunchDarkly's agent surfaces only — docs discoverability from llms.txt; MCP tool and
     skill coverage vs. REST fallbacks; API error-message quality; SDK ergonomics; anything in
     LaunchDarkly's surface area that broke, was undocumented, or needed a workaround. Be specific —
     this is the section nobody else can write. Toolkit problems go to runs/repo-feedback.json. -->

## 7. Human involvement log

<!-- agent: every step a person performed, with rough minutes. Target was: signup + token, nothing else. -->

## 8. Gaps, friction, and open questions

<!-- agent: LaunchDarkly plan gates hit, features not exercised (e.g. experiments at significance,
     adaptive triggers, agent graphs, observability), stated needs not fully answered, anything
     you'd test next with more time or traffic. -->

## 9. Recommendation

<!-- agent: answer the stated needs from section 2 first, one verdict per need. Then: who should
     adopt this and for what; what to pilot first; what to negotiate or verify with LaunchDarkly
     before committing. -->
