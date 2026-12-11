# Evolution triggers

**Kind**: amendment to `kit-propose` + init template

**Rule**: `kit-propose` gains Anthropic's trigger table as its "what kind of thing is this" guide — *corrected twice* → convention/CLAUDE.md line; *prompt typed repeatedly* → skill; *must happen every time* → hook; *second repo needs it* → it belongs in the kit at all. Additionally, `/dergrosse-init` may materialize **path-scoped rules** (`.claude/rules/*.md` with `paths:` frontmatter) for conventions that only apply to part of a repo (e.g. API conventions under `src/api/`), keeping them out of always-loaded context.

**Why**: the table turns "something feels worth capturing" into a routing decision with no judgment overhead, and matches the evolution loop we designed (proposals, no central ceremony — Anthropic's own kits evolve the same way: informal sharing, promote on traction). Path-scoped rules are the right home for sub-repo conventions the kit currently has nowhere to put.

**How to apply**: one table in `kit-propose` step 3; init gains an optional rules target. Open question from research: whether plugins can *ship* rules files directly — init materializing them sidesteps that.

**Evidence**: code.claude.com features-overview trigger table + rules `paths:` docs, verified 2026-11-24 (research F10/F5, 3-0).

**Amends**: `skills/kit-propose/SKILL.md`, `skills/dergrosse-init/SKILL.md`.
