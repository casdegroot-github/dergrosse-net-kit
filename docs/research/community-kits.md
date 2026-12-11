# Community Claude Code kits — what's worth adopting in dergrosse-net-kit

Research notes, 2026-11-24. All claims verified against the named repo/file via the GitHub API
unless marked UNVERIFIED. Scope: what real community/practitioner kits ship beyond Anthropic's
docs (which a prior pass covered). Repos inspected at their state on this date.

## TL;DR — adoptable items

1. **MCP eval/smoke harness per app** — `anthropics/skills` → `skills/mcp-builder/reference/evaluation.md`
   + `scripts/evaluation.py` + `scripts/connections.py`. Pattern: 10 read-only, independent,
   stable-answer QA pairs per MCP server, run by a script that connects to the server and grades
   single verifiable answers. Adapt as an `mcp-smoke` skill + CI job for each dergrosse app's MCP
   server — this is the only serious primary-source answer to "how do I test an MCP server" found.
2. **Focused reviewer subagents instead of one generic reviewer** —
   `anthropics/claude-plugins-official` → `plugins/pr-review-toolkit/agents/`:
   `silent-failure-hunter.md`, `type-design-analyzer.md`, `pr-test-analyzer.md`,
   `comment-analyzer.md`, `code-simplifier.md`. Each is a single review lens with non-negotiable
   principles and a worked process. Adopt silent-failure-hunter and type-design-analyzer as extra
   lenses in build-flow's review step (they complement mattpocock code-review's standards/spec axes).
3. **Declarative hook rules (hookify pattern)** — same repo → `plugins/hookify/`: generic
   `hooks/pretooluse.py`/`stop.py` engines that evaluate markdown rule files
   (`examples/require-tests-stop.local.md`: Stop-event rule that blocks if the transcript lacks a
   test command). Adopt the shape — one generic hook runner + per-repo markdown rules — or just
   install hookify rather than accreting bespoke hook scripts in the kit.
4. **verification-before-completion gate skill** — `obra/superpowers` →
   `skills/verification-before-completion/SKILL.md`. "NO COMPLETION CLAIMS WITHOUT FRESH
   VERIFICATION EVIDENCE" + a claim→required-evidence table (tests pass → fresh run output, agent
   completed → VCS diff, not agent's report). Small, portable, directly strengthens build-flow.
5. **SessionStart bootstrap that injects the kit's index skill** — `obra/superpowers` →
   `hooks/hooks.json` (their ONLY hook) + `hooks/session-start` + `skills/using-superpowers/SKILL.md`.
   The hook inlines the full using-superpowers skill ("if 1% chance a skill applies, invoke it",
   plus a red-flags table of rationalizations, plus "process skills before implementation skills").
   Adopt a lightweight version: inject a one-screen kit index + skill-first rule at session start.
6. **Deterministic trigger/routing evals in CI** — `addyosmani/agent-skills` → `evals/README.md`,
   `evals/cases/*.json`, `scripts/run-evals.js`. Tier 2 is CI-safe and token-free: positive prompts
   must rank their skill top-k via stemmed TF-IDF over descriptions; negative prompts must not; no
   two descriptions may near-collide. Catches the two real trigger bugs (missing user vocabulary;
   over-broad description outranking the right skill). Adopt the idea: per-skill positive/negative
   trigger prompts checked in kit CI.
7. **Trigger-phrase-saturated descriptions** — `addyosmani/agent-skills` →
   `skills/test-driven-development/SKILL.md` frontmatter: enumerates user phrasings AND
   pre-empts rationalization ("even when the code is pasted inline, the request does not mention
   tests and the answer looks obvious"). A concrete style target for the kit's skill descriptions.
8. **AGENTS.md canonical, CLAUDE.md as symlink; validators ship remediation hints** —
   `wshobson/agents` → `ARCHITECTURE.md` invariants: one authored `AGENTS.md`, `CLAUDE.md` is a
   symlink; context files cap ~150 lines; skill bodies cap ~8 KB with detail in
   `references/details.md`; "every lint finding ships with a concrete fix string". Adopt the
   symlink + caps in dergrosse-init; adopt the remediation-hint convention for kit CI checks.
9. **Postgres schema skill seed** — `wshobson/agents` →
   `plugins/database-design/skills/postgresql-table-design/{SKILL.md,references/details.md}`.
   Decision-point body (types, constraints, partitioning, zero-downtime changes) + reference file
   with DDL catalog. One of the few genuinely deep skills in that 91-plugin repo; good seed for a
   dergrosse Postgres convention skill.
10. **MCP tool-design reference set** — `anthropics/claude-plugins-official` →
    `plugins/mcp-server-dev/skills/build-mcp-server/references/` (`tool-design.md`, `auth.md`,
    `versions.md`, `remote-http-scaffold.md`, …). Since every dergrosse app exposes an MCP server,
    wire these (or a distilled version) into design-flow's spec step for MCP surfaces.
11. **CLAUDE.md/AGENTS.md curation as a command** — `anthropics/claude-plugins-official` →
    `plugins/claude-md-management/` (`commands/revise-claude-md.md`,
    `skills/claude-md-improver/references/quality-criteria.md`). Pairs naturally with kit-propose:
    a periodic "curate the always-loaded file" pass with explicit quality criteria.
12. **Version-bump enforcement for plugin changes** — `VoltAgent/awesome-claude-code-subagents` →
    `.github/workflows/enforce-plugin-version-bump.yml` (CI fails if plugin content changes without
    a `plugin.json` version bump); `obra/superpowers` → `scripts/bump-version.sh`,
    `.version-bump.json`, `RELEASE-NOTES.md`. Adopt a bump-check in dergrosse-net-kit CI so app
    repos can pin/trust kit versions.
13. **Web smoke-test wrapper** — `anthropics/skills` → `skills/webapp-testing/scripts/with_server.py`
    (start server, wait, run Playwright script, tear down). Trivially adaptable to
    `docker compose up` → smoke → down for the home-server apps.

## Per-kit findings

### obra/superpowers (~325k stars, active; v7.0.2 in `.claude-plugin/plugin.json`)
- Core loop: brainstorming → writing-plans → executing-plans / subagent-driven-development →
  requesting/receiving-code-review → finishing-a-development-branch (all under `skills/`).
  `skills/brainstorming/SKILL.md`: "You MUST use this before any creative work". Largely overlaps
  the kit's design-flow/build-flow — confirmation, not a gap.
- Hook usage is minimal by design: one SessionStart hook (`hooks/hooks.json`) that injects
  `using-superpowers` content; everything else is skills. Convergent with "lean hooks".
- `skills/subagent-driven-development/` is the most built-out part: per-task implementer/reviewer
  prompts (`implementer-prompt.md`, `task-reviewer-prompt.md`, `re-review-prompt.md`) plus
  references for fix loops, batching, resuming, and "cannot verify" handling. Worth reading before
  extending build-flow's ticket execution.
- `skills/writing-skills/` + `references/bulletproofing.md`: skills are tested by running
  pressure-scenario prompts against subagents — "TDD for skills". Rationale in the launch post
  (blog.fsck.com/2025/10/09/superpowers/): quiz-style tests were useless; realistic pressure
  scenarios worked; failures fed back into the bootstrap skill.
- `skills/systematic-debugging/` ships runnable helpers (`find-polluter.sh`,
  condition-based-waiting examples) — skills carrying scripts, not just prose.
- Kit evolution: design docs for its own features live in `docs/superpowers/specs/*-design.md`
  (dated, current-state) — same shape as the kit's proposal inbox, at larger scale.
- Multi-harness support (`.codex-plugin/`, `.cursor-plugin/`, `hooks/run-hook.cmd` polyglot,
  per-harness `references/*-tools.md`) is most of its complexity — irrelevant for a solo
  Claude-Code-only kit; don't copy.

### anthropics/claude-plugins-official (48k stars, active; marketplace in `anthropics/claude-code` → `.claude-plugin/marketplace.json`, installs via git-subdir)
- Most adoptable: `pr-review-toolkit`, `hookify`, `mcp-server-dev`, `claude-md-management`
  (details in TL;DR). Also `ralph-loop` (Stop-hook self-continuing loop,
  `plugins/ralph-loop/hooks/stop-hook.sh`) — the canonical Stop-hook-as-driver example.
- `code-review` plugin is a single `commands/code-review.md` orchestrating multiple agents with
  confidence scoring (per marketplace description) — thinner than pr-review-toolkit; prefer the
  latter's agents.
- `external_plugins/playwright` wraps the Playwright MCP — the sanctioned route for browser smoke
  checks rather than hand-rolled drivers.
- Distribution pattern worth noting: the marketplace entry points at a git repo subdir with a ref —
  exactly how a `dergrosse-net` marketplace can pin kit versions per app.

### anthropics/skills (~200k stars)
- Mostly document/artifact skills; the dev-relevant trio is `mcp-builder`, `webapp-testing`,
  `skill-creator` (TL;DR items 1, 13).
- `skills/skill-creator/` now ships real eval machinery: `agents/{analyzer,comparator,grader}.md`,
  `scripts/improve_description.py`, `scripts/quick_validate.py`, `references/schemas.md`, an
  eval-viewer. If the kit grows its own skills, run them through this rather than inventing a QA
  process.

### addyosmani/agent-skills (120k stars, active)
- 26 process skills (`skills/*/SKILL.md`) + 5 agents (`agents/`: code-reviewer, security-auditor,
  test-engineer, accessibility-auditor, web-performance-auditor) + paired commands in three formats.
- Its real contribution is the eval system (TL;DR 6): structural validators, deterministic routing
  eval, behavioral headless-`claude` eval — `evals/README.md` explicitly positions Tier 2 as what
  neither Anthropic's skill-creator nor superpowers provides. Also `.github/workflows/`
  `test-plugin-install.yml` — CI that actually installs the plugin.
- Skills themselves are solid but generic (no stack specifics); the kit already covers most of
  their ground via mattpocock-skills. Take the eval infra and the description style, not the skills.

### wshobson/agents (43k stars, active; 91 plugins)
- Write-once architecture (TL;DR 8): canonical Claude Code format under `plugins/`, generated
  adapters for six other harnesses, `Makefile` targets `validate`/`garden`.
- Honest about its own eval framework: `docs/plugin-eval.md` says the LLM-judge and Monte Carlo
  layers are "experimental, not validated against human labels"; badges rest on static lint alone.
  Copy the static-lint-with-fix-strings part only.
- Stack coverage is broad but mostly shallow (one or two agents + a command per plugin, e.g.
  `plugins/database-migrations/` = 2 agents + 2 commands). `postgresql-table-design` (TL;DR 9) is
  the standout exception. Nothing substantive on Docker Compose or MCP server testing.

### mattpocock/skills (upstream of the kit's wrapped plugin; ~332k stars, pushed 2026-11-19)
- Healthy and actively maintained — keeping the kit as a wrapper (rather than forking) remains the
  right call; track upstream for new skills.

## Stack-specific gaps (Q3, negative result)
- **Docker Compose**: no inspected kit ships anything Compose-specific beyond thin generic plugins
  (wshobson `deployment-strategies`, `kubernetes-operations` — k8s-oriented). The kit's
  compose-on-home-server conventions have no community prior worth copying; write your own.
- **MCP server testing**: only `anthropics/skills` mcp-builder's eval harness (TL;DR 1) and the
  `mcp-server-dev` references exist as primary sources. Community kits talk about *consuming* MCP
  servers, not testing ones you ship. This is the kit's biggest open opportunity.
- **Postgres**: wshobson's table-design skill is the only deep primary-source asset found.

## Negative findings / stale or low-value despite popularity
- **VoltAgent/awesome-claude-code-subagents** (26.7k stars): 100+ persona subagents, template-
  generated. `categories/02-language-specialists/typescript-pro.md` instructs the agent to "Query
  context manager" — a tool that doesn't exist in Claude Code. Breadth without verification; its
  only adoptable artifact is the version-bump CI workflow (TL;DR 12).
- **davila7/claude-code-templates** (34k stars): registry + install CLI for thousands of community
  components. Useful as a browsing index; the components themselves are unvetted crowd submissions
  (depth per component UNVERIFIED — not individually inspected). Don't source conventions from it.
- **disler/claude-code-hooks-mastery** (4k stars, last push 2026-03): the best *map* of all hook
  events (one `uv run --script` single-file Python hook per event under `.claude/hooks/`, incl. a
  dangerous-`rm` regex blocker in `pre_tool_use.py`). Demo/education-grade: regex blocklists are
  bypassable, and Anthropic ships the same idea officially
  (`anthropics/claude-code` → `examples/hooks/bash_command_validator_example.py`). Adopt the
  uv-single-file-script *form* for kit hooks if any; not the content.
- **wshobson plugin-eval composite scores/badges**: self-declared experimental (see above) — don't
  import the scoring, only the lint-with-remediation convention.
- **hesreallyhim/awesome-claude-code** (58.7k stars): a curated index, not a kit; fine as a
  discovery feed for the proposal inbox, nothing to vendor.

## Convergent patterns across independent kits (strong signals)
1. Brainstorm/grill → plan/spec → ticketed TDD implementation → review, packaged as skills
   (superpowers, addyosmani, mattpocock, official feature-dev) — the kit's flows match the field.
2. Hooks kept minimal and deterministic; one SessionStart injection + optional Stop gate is the
   ceiling in serious kits (superpowers, hookify, ralph-loop).
3. Skills get tested: superpowers subagent pressure-tests, addyosmani 3-tier evals, skill-creator
   grader agents, wshobson lint. An untested skill catalog is now the mark of a low-quality kit.
4. Progressive disclosure everywhere: short SKILL.md + `references/` detail files; explicit line/KB
   caps (wshobson ~150-line context files, 8 KB skill bodies).
5. Review = multiple narrow lenses run in parallel, not one omnibus reviewer (pr-review-toolkit,
   addyosmani agents, superpowers requesting-code-review).
6. Distribution via marketplace git-subdir + semver plugin.json + CI bump enforcement.

## Sources
- https://github.com/anthropics/skills (`skills/mcp-builder/`, `skills/webapp-testing/`, `skills/skill-creator/`)
- https://github.com/anthropics/claude-plugins-official (`plugins/{pr-review-toolkit,hookify,mcp-server-dev,claude-md-management,ralph-loop,code-review}/`)
- https://github.com/anthropics/claude-code (`.claude-plugin/marketplace.json`, `plugins/README.md`, `examples/hooks/`)
- https://github.com/obra/superpowers (`hooks/`, `skills/`, `docs/superpowers/specs/`, `scripts/bump-version.sh`)
- https://blog.fsck.com/2025/10/09/superpowers/ (design rationale; first-party per brief)
- https://github.com/addyosmani/agent-skills (`skills/`, `evals/README.md`, `agents/`, `.github/workflows/test-plugin-install.yml`)
- https://github.com/wshobson/agents (`ARCHITECTURE.md`, `docs/plugin-eval.md`, `plugins/database-design/`)
- https://github.com/mattpocock/skills (upstream health check only)
- https://github.com/VoltAgent/awesome-claude-code-subagents (`categories/`, `.github/workflows/enforce-plugin-version-bump.yml`)
- https://github.com/davila7/claude-code-templates (structure only)
- https://github.com/disler/claude-code-hooks-mastery (`.claude/hooks/`)
- https://github.com/hesreallyhim/awesome-claude-code (README index)
