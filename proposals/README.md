# Proposals (pre-GitHub inbox)

Kit-proposal candidates awaiting Cas's accept/reject — the file form of what becomes `kit-proposal` issues once the repo is on GitHub. These five came from the 2026-11-24 deep-research pass (verified against live Anthropic docs; caveat: all sources first-party Anthropic, no community kit survived verification).

- [01 — verification skills](01-verification-skills.md): per-app Playwright flow checks + MCP smoke tests
- [02 — stop-hook gate](02-stop-hook-gate.md): typecheck/tests must pass before a turn may end
- [03 — reviewer subagent](03-reviewer-subagent.md): read-only reviewer, first occupant of `agents/`
- [04 — skill authoring](04-skill-authoring.md): trigger-phrase descriptions, gotchas accretion, guarded side effects
- [05 — evolution triggers](05-evolution-triggers.md): the wrong-twice table into kit-propose; path-scoped rules via init
- [06 — AGENTS.md hygiene](06-agents-md-hygiene.md): AGENTS.md canonical + CLAUDE.md symlink, size cap at init
- [07 — auto-cleanup trigger](07-auto-cleanup-trigger.md): hook-fired `/simplify` at ticket boundaries, never per edit

The 2026-11-24 community-kit pass (`docs/research/community-kits.md`, primary-source verified) amended 01–04 in place and added 06.
