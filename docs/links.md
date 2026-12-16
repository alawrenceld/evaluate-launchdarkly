# Supporting links

Canonical, annotated list of every external resource this evaluation uses. (Machine-readable copy: [manifest.json](../manifest.json).)

## Docs built for agents

| Resource | URL | Notes |
|---|---|---|
| Docs index (llms.txt) | <https://launchdarkly.com/docs/llms.txt> | Every page, organized by product area, markdown links |
| Full docs snapshot | <https://launchdarkly.com/docs/llms-full.txt> | Single file, large |
| Agent search endpoint | `https://launchdarkly.com/docs/.well-known/search?q={query}` | GET; markdown results; use instead of crawling |
| Any docs page as markdown | append `.md` to the URL | e.g. `/docs/home/agentcontrol/quickstart.md` |

## Getting started

| Resource | URL |
|---|---|
| Trial signup | <https://app.launchdarkly.com/signup> |
| Getting started guide | <https://launchdarkly.com/docs/home/getting-started.md> |
| Sample data in new trials | <https://launchdarkly.com/docs/home/getting-started/sample-data.md> |
| REST API reference | <https://launchdarkly.com/docs/api> |

## Agent tooling (first-party)

| Resource | URL | Notes |
|---|---|---|
| Hosted MCP installer | <https://mcp.launchdarkly.com/mcp> | Per-client install prompts |
| MCP docs | <https://launchdarkly.com/docs/home/getting-started/mcp.md> | Hosted + local |
| Local MCP server | <https://github.com/launchdarkly/mcp-server> | For EU/federal or air-gapped |
| Agent skills (official) | <https://github.com/launchdarkly/ai-tooling> | `npx skills add launchdarkly/ai-tooling`; agent-skills open standard; also served by the hosted MCP `guides` toolset |
| Skills on skills.sh | <https://www.skills.sh/launchdarkly/ai-tooling> | Browsable catalog |
| Agent prompts (Labs) | <https://github.com/launchdarkly-labs/agent-prompts> | Prompt collection for coding agents |
| Cursor rules (Labs) | <https://github.com/launchdarkly-labs/cursor-rules> | For Cursor users |

## AgentControl

| Resource | URL |
|---|---|
| AgentControl overview | <https://launchdarkly.com/docs/home/agentcontrol.md> |
| Quickstart | <https://launchdarkly.com/docs/home/agentcontrol/quickstart.md> |
| "Install with AI" prompt | <https://launchdarkly.com/docs/home/agentcontrol/agentcontrol-prompt.md> |
| Agents (agent-mode configs) | <https://launchdarkly.com/docs/home/agentcontrol/agents.md> |
| Judges | <https://launchdarkly.com/docs/home/agentcontrol/judges.md> |
| Online evaluations | <https://launchdarkly.com/docs/home/agentcontrol/online-evaluations.md> |
| Experiments with AgentControl | <https://launchdarkly.com/docs/home/agentcontrol/experimentation.md> |
| Monitoring / AI Insights | <https://launchdarkly.com/docs/home/agentcontrol/monitor.md> |
| Node.js AI SDK | <https://launchdarkly.com/docs/sdk/ai/node-js.md> |
| js-ai-sdk repo + examples | <https://github.com/launchdarkly/js-ai-sdk> |
| Cookbooks — runnable notebooks (Labs) | <https://github.com/launchdarkly-labs/agentcontrol-cookbooks> |
| LangGraph + AgentControl guide | <https://launchdarkly.com/docs/guides/agentcontrol.md> |

## Releases & experimentation

| Resource | URL |
|---|---|
| Guarded rollouts | <https://launchdarkly.com/docs/home/releases/guarded-rollouts.md> |
| Managing guarded rollouts | <https://launchdarkly.com/docs/home/releases/managing-guarded-rollouts.md> |
| Metrics | <https://launchdarkly.com/docs/home/metrics.md> |
| Experimentation | <https://launchdarkly.com/docs/home/experimentation.md> |
| Node server SDK | <https://launchdarkly.com/docs/sdk/server-side/node-js.md> |

## Example apps (Labs)

| Resource | URL | Notes |
|---|---|---|
| ToggleWear Mini, 16 languages | search `ld-sample-app-` in <https://github.com/orgs/launchdarkly-labs/repositories> | One-screen store per language/SDK |
| devrel-agents-tutorial | <https://github.com/launchdarkly-labs/devrel-agents-tutorial> | LangGraph + RAG + AgentControl multi-agent tutorial |
