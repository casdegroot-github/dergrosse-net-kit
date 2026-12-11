# Verification skills

**Kind**: flow skill (kit) + per-app skills (app repos)

**Rule**: every app gets product-verification skills — a Playwright-driven check of its core user flow(s) and a smoke test of its MCP server (connect, list tools, call one read verb) — run before a feature counts as done (routing row in `conventions/flows.md`).

**Why**: inside Anthropic, product-verification skills had the most measurable impact on output quality of any skill category — the agent *seeing* the running product catches what review reads past. Closes the gap where tests pass but the flow is broken.

**How to apply**: the kit ships a `verify-app` skill holding the pattern (goals + gotchas, not scripted steps) — a legitimate custom skill, since matt has no product-verification coverage; each app repo carries its own flow definitions (which flows, which MCP verbs).

**Evidence**: Anthropic skill-authoring blog ("most measurable impact", worth "an engineering week"), 2026-11-24 research F7 (medium confidence — self-reported, no published metrics).

**Amends**: `conventions/flows.md` (adds row), new skill.

**Community pass (2026-11-24)**: the MCP smoke-test shape is no longer an open question — adapt anthropics/skills `mcp-builder` (`reference/evaluation.md` + `scripts/evaluation.py`): ~10 read-only, stable-answer QA pairs per MCP server as its eval harness. No community kit tests shipped MCP servers at all, so this is the kit's biggest differentiating piece. Superpowers' `verification-before-completion` skill (evidence before claims of done) is the complementary skill-level gate.
