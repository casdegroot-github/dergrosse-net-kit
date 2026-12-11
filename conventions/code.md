# Code

**Explainable code.** Small modules, vertical slices (a feature's UI, API, and data live together, not in horizontal layers), composition over inheritance. A reader new to the repo should trace one feature end-to-end without a map. *Evidence*: Cas's standing style across Gipfeli/Mise.

**Modify before adding.** Before writing a new file, function, or helper, find the existing one and extend it; a new artifact needs a reason the existing one can't absorb. When a change supersedes code, delete the old code in the same change. Scope this to the task's diff, and tolerate small duplication — three similar lines beat a premature abstraction. *(Mirrors Cas's global rule; this copy is the canonical one for app repos, mechanically backed by the jscpd gate on new clones.)* *Evidence*: GitClear 2023–2026 duplication data; Claude Code's own shipped prompt pairing.

**Comments** say what the code cannot: a constraint, an external-system quirk, a non-obvious why. One canonical home per fact. No ticket IDs in comments — state the reason in prose.

**Tests** pin behavior someone could plausibly break, through the public seam, integration-style where possible. Written after the design settles, never during exploration. Few high-value cases beat coverage.
