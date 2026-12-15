---
name: dergrosse-init
description: "Use when setting up a dergrosse-net app repo for agent development, or re-running to pull kit updates: materializes the kit-managed files (AGENTS.md stub, matt-skills config, CODING_STANDARDS.md, CI + duplication gate, plugin settings) from templates."
---

# dergrosse-init

Materialize the kit's per-repo files into the current app repo. Idempotent: re-run any time; only kit-managed files change.

**Managed marker**: every file this skill writes carries `managed-by: dergrosse-net-kit` in a comment near the top. With the marker, the kit owns the file; without it, the app does — leave it and report a conflict instead.

## Steps

1. **Resolve sources.** Kit templates: `${CLAUDE_PLUGIN_ROOT}/templates/`. Matt-skills config seeds: the installed mattpocock-skills plugin, `skills/engineering/setup-matt-pocock-skills/` (`issue-tracker-github.md`, `domain.md`, `triage-labels.md`). If mattpocock-skills isn't installed yet, skip its seeds this run — step 3's settings install it, then re-run.
2. **Plan.** For each target in step 3, classify: *create* / *update* / *unchanged* / **conflict** (exists without marker, or marker present but content differs from what the kit last generated — i.e. hand-edited). Show the table with diffs and wait for approval. A conflicted file is never written; it's listed with the difference for Cas to decide.
3. **Write** (each with the managed marker, `<slug>` = this app's slug from the infra repo's `docs/naming.md`):
   - `AGENTS.md` ← `templates/AGENTS.stub.md` — includes the `## Agent skills` block, so `/setup-matt-pocock-skills` never needs to run here
   - `docs/agents/issue-tracker.md`, `docs/agents/domain.md`, `docs/agents/triage-labels.md` ← matt-skills seeds (tracker = GitHub Issues, single-context domain docs, default labels); create missing labels with `gh label create`
   - `CODING_STANDARDS.md` ← generated from the kit's `conventions/` (repo-local so `/code-review`'s standards search finds it)
   - `.github/workflows/ci.yml` ← `templates/ci.yml` (Actions → GHCR per ADR-0008; checks and a production build first)
   - `Dockerfile` ← `templates/Dockerfile.next`, and `.npmrc` ← `templates/npmrc` (the kit's packages from GitHub Packages, infra ADR-0020)
   - `.github/workflows/quality.yml` + `.jscpd.json` ← duplication gate (fails only on *new* clones vs. the PR base)
   - `.claude/settings.json` ← merge the keys from `templates/settings.json` (only `extraKnownMarketplaces` and `enabledPlugins` entries are managed, never the whole file)
4. **Report**: the final table (target → action taken), labels created, conflicts with reasons, and "restart the session to load newly enabled plugins" when settings changed.

Done when every target is created, updated, unchanged, or listed as a conflict with its reason — and the report is shown.
