# AGENTS.md hygiene

**Kind**: template amendment (`templates/AGENTS.stub.md`, `dergrosse-init`)

**Rule**: `AGENTS.md` is the canonical file in app repos, with `CLAUDE.md` as a symlink to it (one source, both tool conventions served); init enforces a size cap on the stub it regenerates (~150 lines / 8 KB — ours is ~20, the cap guards drift).

**Why**: wshobson/agents (the largest maintained subagent collection) converged on exactly this layout independently of Anthropic's docs; the symlink costs nothing and keeps non-Claude tools (Cursor, Codex) reading the same conventions. The cap makes "pointer file, not prose" mechanically checkable at init time.

**How to apply**: init writes `AGENTS.md` + creates the `CLAUDE.md` symlink; the plan step flags a stub exceeding the cap as a conflict.

**Evidence**: wshobson/agents repo layout + size guidance, inspected via primary source 2026-11-24 (see `docs/research/community-kits.md`).

**Amends**: `templates/AGENTS.stub.md`, `skills/dergrosse-init/SKILL.md` step 3.
