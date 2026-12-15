---
name: platform-app
description: "Use when adding an app to the dergrosse-net platform or changing its platform wiring (route, SSO, backups, observability, MCP endpoint): walks the platform contract."
---

# platform-app

Put an app onto dergrosse-net, or change how it's wired in. The contract and its walkthrough live in the infra repo (`casdegroot-github/dergrosse-net`) — this skill routes you there and holds the kit-side conventions; it never copies the contract.

## Steps

1. **Slug first**: the app needs one slug, used in every layer (subdomain, `/srv/<slug>/`, compose project, GHCR image, Authentik app, monitoring label). Check or add it in the infra repo's `docs/naming.md`.
2. **Follow the infra repo's `add-app` skill** (`.claude/skills/add-app/SKILL.md`), with `stacks/canary/` as the example stack: route and exposure class, its own Postgres, secrets, Komodo declaration, backups, health and metrics labels.
3. **Kit conventions on top**: the MCP service slot is **default-on** (ai-first convention) via the FastMCP OIDC-proxy pattern (ADR-0011); AI calls go through LiteLLM role aliases with the app's virtual key. The app itself is TypeScript on the kit's packages (infra ADR-0020): `/dergrosse-init` brings the CI, Dockerfile and `.npmrc`.
4. **Land it**: the filled-in contract and compose files go into the infra repo as a PR (compose files are canonical there — never Komodo-only glue, ADR-0002).

Done when the contract PR is merged and the app (or changed wiring) is reachable on the platform.
