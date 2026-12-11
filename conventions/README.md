# Conventions

How dergrosse-net apps are designed, built, and documented. One file per topic; each entry carries Rule / Why / How to apply / Evidence, per the no-stale-rules discipline.

- [flows.md](flows.md) — when to use which skill: matt's by default, kit only where matt has nothing
- [ai-first.md](ai-first.md) — every capability agent-operable; MCP default-on
- [design.md](design.md) — mockups before components; own input everywhere
- [code.md](code.md) — explainable code, vertical slices, modify before adding
- [docs.md](docs.md) — current state only; history lives in git

**Enforcement**: `/dergrosse-init` generates each app repo's `CODING_STANDARDS.md` from these files, and mattpocock's `/code-review` Standards axis reads that — so conventions are review-enforced, not aspirational. Changing a convention here + re-running init propagates it.

**Evolution**: additions and amendments arrive as `kit-proposal` issues (see the `kit-propose` skill). Integrating one means amending the existing convention it touches before adding a new entry.
