# Flow routing

**Cas doesn't type the skills; the agent runs the flow.** Most of matt's flow skills (`/grill-with-docs`, `/to-spec`, `/to-tickets`, `/implement`, `/retro`, …) are typed-only (`disable-model-invocation`), so the harness leaves them out of the agent's skill list; they are installed all the same (the plugin's `.claude-plugin/plugin.json`). When a row below fits, the agent says which skill it is following, reads that skill's `SKILL.md` from the installed plugin and follows it. It stops only where the skill itself waits for Cas: approving a spec, the ticket breakdown, a merge.

**The rule: a mattpocock skill over a custom one, always.** The kit adds a skill only where matt has nothing (platform wiring, repo init, cross-repo capture, product verification). `/ask-matt` is the generic index; this file carries only the dergrosse-net deltas.

| Situation | Use | dergrosse-net delta |
|---|---|---|
| New feature / screen / app idea | `/grill-with-docs` → `/to-spec` | Before `/to-spec`: mockups before components ([design.md](design.md)) and name the agent surface — MCP verbs alongside screens ([ai-first.md](ai-first.md)) |
| Behavior/state question mid-design | `/prototype` | — |
| Multi-session build | `/to-spec` → `/to-tickets` → `/implement` (or `/implement-spec`) | Tracker is GitHub Issues (init already configured it) |
| Review | `/code-review` (runs inside `/implement`) | Standards axis reads the kit-generated `CODING_STANDARDS.md` — conventions enforce themselves; no extra review pass |
| Risky change, mid-ticket | focused lens subagent (proposal 03) | **On demand only, never routine** — `/implement` already reviews per ticket |
| Ticket implementation closing (commit/PR) | `/simplify` (built-in), diff-scoped | Auto-triggered by hook at the boundary (proposal 07) — cleanup before review sees the code; never after individual edits |
| After a build | `/retro` | Route findings by scope: app-family → `/kit-propose`, repo-local → this repo, universal → Cas's global rules |
| Huge foggy effort | `/wayfinder` | Map + decision tickets land on this repo's GitHub Issues (init configured the tracker); when the map clears, hand off via `/to-spec` — never straight to `/implement` |
| Incoming bug reports / requests (family & friends are real users) | `/triage` | The five labels already exist (init created them); tickets born from `/to-tickets` are agent-ready — never triage those |
| Spare moment, codebase upkeep | `/improve-codebase-architecture` | A surfaced pattern that holds across the app family → `/kit-propose`; repo-local candidates → `/grill-with-docs` as usual |
| Reading legwork / investigate a question | `/research` | For broad multi-source fact-checked reports, Cas may ask for the deep-research workflow instead — `/research` is the default: cited notes committed to the repo |
| Steps only a human can do (provision a service, credentials, dashboards) | `/wizard` | Platform secrets never land in `.env` only — they go through the sops flow (ADR-0007, infra repo); the wizard script should write to the sops-encrypted env |
| Hard bug | `/diagnosing-bugs` | — |
| PR body | matt's `/pr` fires model-invoked | **Cas's global PR rules win on conflict**: lean, current-state only, no journey; take `/pr`'s smallest-visual and before/after evidence only when they orient a reviewer faster than prose |
| Platform wiring | `/platform-app` (kit) | — |
| Repo setup / kit update | `/dergrosse-init` (kit) | — |
| Learning worth sharing | `/kit-propose` (kit) | `/retro` is the detector; offer independently only at a pause point when no retro ran |

## While iterating

The table above starts work; this is the loop once it runs. matt's loop is per ticket: `/to-tickets` cuts the spec into tracer-bullet slices (each demoable alone, sized for one fresh session, with blocking edges), then `/implement` one ticket per session, which never reopens the plan, then `/retro`. Here a round is one such ticket: build it, get it live, look at it, decide the next. A slice is done when it's live and checked, not when the code is written.

Something new comes up mid-slice. Sort it before acting on it:

| What came up | Where it goes |
|---|---|
| A correction to the slice (wrong label, a missed case) | Do it in the slice |
| It changes a decision the spec made (interface, data shape, flow) | Pause the build, `/grill-with-docs` on that one decision, rewrite the spec in place, then carry on |
| A new idea that doesn't block the slice | A GitHub issue; never into the current diff |
| A platform question (deploy, sign-in, monitoring) | An ADR in the infra repo, in its own session; the app carries on the current way meanwhile |
| "Is the AI's output good?" | The app's evals: change one thing, re-run, compare runs, not by eye |
| Not sure what you want | `/prototype`, or options with a recommendation; decide once you've seen it |

**The side-path guard.** Every new idea Cas brings while a ticket is in progress gets one line from the agent before anything else: *side path, parked as #N* (the default: a GitHub issue, then back to the ticket) or *this changes the current ticket* (then the table above). It starts work on a side path only when Cas says "now", and never opens a session for one unasked.

**The checkpoint.** Every ticket ends with one, before the next starts; it is what keeps the work prioritised and in check. The agent does it and shows it in a few lines:
1. **Destination**: the map's Destination line (`/wayfinder`), and whether this ticket moved toward it.
2. **Live**: what is live and checked now.
3. **Parked since the last checkpoint**, triaged (`/triage`): dropped, a ticket under the map, the map's Not yet specified, or Out of scope.
4. **Docs follow**: a changed decision is rewritten in the spec and gisted in the map's Decisions so far, in place, never appended.
5. **Next**: the one unblocked ticket that moves the destination most, as one question for Cas.

**Parallel sessions, one ticket each.** The main session holds the map and does the checkpoints; tickets are built in their own sessions. Every unblocked ticket on the frontier may get a session at the same time, each in its own worktree, as long as no two touch the same files (then they go one after the other). One open design question at a time; the rest wait on the map.

**A session stays inside its ticket.** Its brief is the ticket. When Cas or the work pulls it outside (another feature, a refactor nearby, a new idea), it says so in one line and parks it on the map, as the side-path guard does; it carries on only on Cas's "now". When its ticket is done (merged, the checkpoint run), the main session archives it; a session that has drifted is stopped and its useful part becomes a ticket.
