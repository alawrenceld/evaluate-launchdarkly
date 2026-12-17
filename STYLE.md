# Writing standard for this repository

This repository is written for AI agents first and humans second. Every file except `README.md` follows the rules below. `README.md` is human-first and may persuade. Agents that edit this repository MUST follow these rules; contributors SHOULD.

## Requirement keywords

Instruction files use [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) keywords, always capitalized:

- **MUST / MUST NOT** — absolute requirement or prohibition.
- **SHOULD / SHOULD NOT** — follow unless you have a specific reason not to; record the reason.
- **MAY** — optional.

A lowercase "should" or "must" in this repository is an editing error. Fix it or escalate it to a keyword.

## Procedures

- Write steps in the imperative mood: "Create the flag," not "The flag should be created."
- One instruction per sentence.
- State the condition before the command: "If the trial lacks guarded rollouts, record a finding and skip this scenario."
- Number steps that MUST run in order. Use bullets only for unordered items.
- Every scenario MUST define success criteria as a checklist. A scenario without met criteria or a written finding is not done.

## Terminology

- Use LaunchDarkly's exact terms: flag, variation, context, targeting rule, default rule (fallthrough), guarded rollout, AgentControl config, judge, metric, environment, project. Agents ground against the docs, the REST API, and MCP tools by these tokens.
- One name per concept. Do not introduce synonyms for an existing term.
- Do not simplify domain vocabulary (this repository intentionally does **not** follow a controlled dictionary such as ASD-STE100; replacing exact terms breaks agent grounding).

## Links and endpoints

- Link to the markdown form of a docs page (append `.md` to the URL).
- Give endpoints verbatim and complete, for example: `GET https://launchdarkly.com/docs/.well-known/search?q={query}`.

## Evidence and honesty

- A claim MUST cite its evidence: a `runs/` artifact, a UI-verifiable resource, or a linked doc.
- Report failures and partial results as findings with the same prominence as successes.

## Tone

- In runbooks and instruction files: no rhetorical flourishes, jokes, or motivational prose. Every sentence either instructs, defines, or states a fact.
- Structure carries meaning: prefer a table or checklist over a paragraph when the content is enumerable.

## Machine readability

- When you add or change structure (a new scenario, phase, or env var), update `manifest.json` and `llms.txt` in the same change.
