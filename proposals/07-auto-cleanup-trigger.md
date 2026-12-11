# Auto-cleanup trigger

**Kind**: hook (hookify rule) + flows row

**Rule**: the cleanup/reassess pass (`/simplify`, diff-scoped — Claude Code's built-in, not a custom skill) runs automatically at **work boundaries**: when a ticket's implementation is about to close (commit of the ticket's work / PR creation), a hook fires and injects "run /simplify on this diff before closing". Never after individual edits.

**Why**: Cas wants cleanup to happen without remembering to ask — but every-operation triggering is the documented over-trigger failure mode (unrequested refactorings tangled into ~21% of agent patches; review passes always find something). Boundary-triggered, diff-scoped cleanup gets the modify-don't-accrete benefit at the moment it's cheapest, before review sees the code. A hook makes the trigger deterministic; prose in flows.md alone would be skipped under context pressure.

**How to apply**: a hookify-style rule matching the boundary (Bash `git commit`/`gh pr create` PostToolUse, or the proposal-02 Stop-hook engine checking "implementation diff present, simplify not yet run") that injects the instruction; `/simplify`'s own scope limits (skip behavior changes, stay in the diff, skip style) are the guard against churn. Mechanism honesty: the hook injects the instruction deterministically; the model executes it — that's the same contract as every hookify rule.

**Evidence**: `/simplify` shipped in Claude Code (verified live v2.1.311, research run 1 F4); over-trigger pitfall (arXiv 2605.22526 "Refactoring Runaway"; Anthropic "skip style" NOTE). Cas, 2026-11-25: "automatically invoke these skills after some operations to clean up and reassess."

**Amends**: proposal 02 (shares the hook engine), `conventions/flows.md` (new row).
