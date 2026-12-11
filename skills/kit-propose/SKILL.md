---
name: kit-propose
description: "Use when something worth sharing across dergrosse-net apps surfaces: Cas says 'kit convention' / 'propose to kit', a preference or gotcha repeats, or a /retro finding is app-family-scoped rather than repo-local. Files it as a kit-proposal issue on the kit repo."
---

# kit-propose

Capture a candidate kit addition — convention, flow, subagent, hook, or template — as a reviewable proposal. Proposals are an inbox, not canon: Cas accepts or rejects on the kit repo, and a kit session integrates accepted ones.

**Timing**: `/retro` is the detector — when it runs, route its app-family findings here. Offer independently only at a pause point no retro covered (a feature lands without one, Cas expresses the same preference a second time). During active flow, hold the observation.

## Steps

1. **Scope check.** Repo-local (this app's voice, its domain) → record it in the app repo instead, done. Universal beyond the apps → suggest Cas's global `~/.claude/CLAUDE.md`, done. App-family → continue.
2. **Dedupe.** Read the kit's `conventions/` index (`${CLAUDE_PLUGIN_ROOT}/conventions/README.md`) and any proposal issues already open (`gh issue list -R casdegroot-github/dergrosse-net-kit -l kit-proposal`). If an existing convention or proposal covers the ground, the proposal becomes an *amendment to that one* — name it.
3. **Draft** the entry:
   - **Kind**: convention / flow skill / subagent / hook / template
   - **Rule** (one or two sentences, imperative)
   - **Why** (the cost it prevents)
   - **How to apply** (the signal that triggers it)
   - **Evidence** (what happened in this session: repo, file, Cas's words)
   - **Amends** (existing convention/proposal it modifies, or "new")
4. **File it**: `gh issue create -R casdegroot-github/dergrosse-net-kit -l kit-proposal -t "<Kind>: <rule gist>" -b "<draft>"`. Show Cas the draft before creating; show the issue URL after.

Done when the issue exists (or the scope check routed it elsewhere and that's recorded where it landed).
