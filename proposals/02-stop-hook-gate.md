# Stop-hook completion gate

**Kind**: hook (plugin `hooks/hooks.json` or init-materialized settings)

**Rule**: in app repos, a Stop hook runs typecheck (and fast tests) when a turn tries to end; exit 2 blocks completion until they pass. "Compiles and tests green" has zero exceptions, so per the deterministic line it belongs in a hook, not prose.

**Why**: Anthropic's escalation ladder (prompt → /goal → Stop hook → CI) puts exception-free completion criteria in the harness, where the model can't skip them. Catches "done" declared on broken builds at the moment it's cheapest.

**How to apply**: hook script calls the repo's own check command (from package.json — the environment is the source of truth); exit 2 with the error output on failure. Scope: typecheck + fast unit tests only — full suites stay in CI (the final backstop; hooks aren't tamper-proof). Does **not** change the duplication gate decision (that stays CI-only — it has exceptions).

**Gate placement ladder** (decided 2026-11-24, Cas asked about pre-commit skills): skills never run on git hooks — a skill needs an agent session and `/implement` already reviews. Each check sits at its cheapest effective point: **git pre-commit** = deterministic seconds-fast only (sops ciphertext guard per ADR-0007; optionally lint/typecheck) — protects even non-agent commits; **Stop hook** = typecheck + fast tests at turn end (this proposal); **CI on PR** = jscpd gate, full tests, build (merge is the deploy boundary, ADR-0002); **agent-time** = `/code-review` in `/implement`, lenses on demand. `/dergrosse-init` gains the pre-commit guard as a managed file if accepted.

**Evidence**: code.claude.com/docs/en/best-practices Stop-hook example (exit 2 blocks the stop), verified 2026-11-24 (research F4, 3-0). Known edge: plugin-shipped Stop hooks had a continue bug (#10412) — test on first install.

**Amends**: new; `templates/settings.json` or plugin hooks.

**Community pass (2026-11-24)**: implement via the **hookify pattern** (claude-plugins-official `hookify` plugin): one generic hook engine evaluating declarative markdown rule files (their `require-tests-stop` rule is literally this gate) instead of bespoke scripts per rule — new gates become rule files, not code. Superpowers' lean-hooks posture (a single SessionStart hook total) independently confirms our hooks-minimal line.
