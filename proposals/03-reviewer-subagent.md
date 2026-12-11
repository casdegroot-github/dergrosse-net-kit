# Read-only reviewer subagent

**Kind**: subagent (first occupant of `agents/`)

**Rule**: the kit ships focused, read-only reviewer lenses (frontmatter `tools: Read, Grep, Glob`, harness-enforced) for **on-demand use only** — invoked when a change feels risky, never as a routine step. `/code-review` (inside `/implement`) remains the one standing review.

**Why**: `/implement` already reviews every ticket; a second standing pass is review inflation — both research rounds flagged that a reviewer asked to find problems always finds something. The lenses earn their place only on the changes where a general review reads past the specific failure mode (swallowed errors, type design). Fresh context + "skip style" + the tool restriction keep each invocation cheap and non-anchored.

**How to apply**: `agents/` gets the lenses; `conventions/flows.md` carries the routing row (risky change, mid-ticket → lens, on demand).

**Evidence**: code.claude.com best-practices (read-only reviewer pattern, "skip style" NOTE), verified 2026-11-24 (research F5/F4, 3-0).

**Amends**: `agents/` (fills the slot), `build-flow` (optional step).

**Community pass (2026-11-24)**: claude-plugins-official's `pr-review-toolkit/agents/` ships focused single-lens reviewers worth adapting as variants: `silent-failure-hunter` (swallowed errors), `type-design-analyzer`, `pr-test-analyzer` — narrower lenses than one general reviewer, same read-only pattern. wshobson/agents adds: lint-style findings must ship a concrete fix string, not just a complaint.
