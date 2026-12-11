# Skill-authoring conventions

**Kind**: convention (new `conventions/skills.md`)

**Rule**: authoring kit/app skills follows mattpocock's `/writing-for-agents` (pointers, loads, hierarchy, leading words — don't restate it). The kit adds only three deltas: (1) a **Gotchas** section that accretes one entry per edge case hit — skills start small and grow, never written big up front; (2) side-effectful skills (deploy, release, migration — the v1 platform skills) set `disable-model-invocation: true` so only Cas can trigger them; (3) kit skill descriptions stay dergrosse-scoped so they never shadow a matt skill (matt's skill over a custom one, always).

**Why**: `/writing-for-agents` already owns description/pointer craft — duplicating it here would rot. Gotchas are the highest-signal skill content (Anthropic's finding) and the micro-capture loop; the invocation guard makes "agent can't deploy on its own judgment" structural; the scoping rule is what keeps the matt-first routing honest.

**How to apply**: checked when integrating any kit-proposal of kind *flow skill* or *subagent*; existing kit skills already follow (1) — add empty Gotchas sections as edge cases arrive, not before.

**Evidence**: Anthropic skill-authoring guidance + skills docs (`disable-model-invocation` verbatim), verified 2026-11-24 (research F6/F8 medium, F3 3-0).

**Amends**: new convention file; `conventions/README.md` index.

**Community pass (2026-11-24)**: two additions — write descriptions **trigger-saturated** in the addyosmani/agent-skills style (every phrase a user might actually say), and adopt its deterministic, token-free **trigger/routing CI check**: positive/negative prompt fixtures scored against skill descriptions (TF-IDF ranking), so a mis-firing or shadowed skill fails CI in the kit repo before it ever confuses a session.
