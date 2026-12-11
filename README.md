# dergrosse-net-kit

The shared kit for dergrosse-net apps (Gipfeli, Mise, app N+1): a Claude Code **plugin** carrying Cas's app-development flows, conventions, and platform knowledge — and, once ticket 19 resolves, the shared **code packages** (OIDC glue, MCP proxy module, LiteLLM client, observability preset).

> **Status: prototype** (ticket 20 of the dergrosse-net server spec). The plugin is not yet installed anywhere; the first code package, `packages/dergrosse-mail`, is in use.

## What app repos get

| Piece | How it arrives |
|---|---|
| Flows: mattpocock-skills (installed by default) routed per `conventions/flows.md` — matt's skill over a custom one, always | plugin dependency + routing doc |
| Platform: `/platform-app` (add this app to dergrosse-net) | plugin skill |
| Capture: `/kit-propose` (new convention/flow/subagent → issue on this repo) | plugin skill |
| Scaffolding: CI workflow, duplication gate, AGENTS.md stub, settings | `/dergrosse-init` materializes from `templates/`, re-run to update |
| Conventions (ai-first, design, code, docs) | `conventions/` docs, pointed at — read on demand |
| Subagents | `agents/` — empty slot, filled via kit-propose |
| Code: `dergrosse-mail` (send an App's own mail templates from its mailbox; infra ADR-0019) | `packages/dergrosse-mail/`, installed from git (its README) |

## Install (once the repo is on GitHub)

```
/plugin marketplace add casdegroot-github/dergrosse-net-kit
/plugin install dergrosse-net-kit
/dergrosse-init        # in each app repo
```

App repos pin both this plugin and mattpocock-skills in `.claude/settings.json` (done by init), so a fresh clone prompts any agent to install them.

## How the kit evolves

Proposals arrive as GitHub Issues labeled `kit-proposal` (filed by `/kit-propose` from any app session). Cas accepts/rejects; a kit session integrates accepted ones — modifying an existing convention before adding a new one. The kit tracks `main`; no releases.

## Layer rule (one home per fact)

- `~/.claude/CLAUDE.md` — universal principles, every project Cas touches.
- **This kit** — how dergrosse-net apps are designed, built, and run.
- App repo — that app only (e.g. Gipfeli's voice).
