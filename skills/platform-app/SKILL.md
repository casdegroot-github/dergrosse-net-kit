---
name: platform-app
description: "Use when adding an app to the dergrosse-net platform or changing its platform wiring (route, SSO, backups, observability, MCP endpoint): walks the platform contract."
---

# platform-app

Put an app onto dergrosse-net, or change how it's wired in. The contract and its walkthrough live in the infra repo (`casdegroot-github/dergrosse-net`) — this skill routes you there and holds the kit-side conventions; it never copies the contract.

## Steps

1. **Slug first**: the app needs one slug, used in every layer (subdomain, `/srv/<slug>/`, compose project, GHCR image, Authentik app, monitoring label). Check or add it in the infra repo's `docs/naming.md`.
2. **Follow the contract walkthrough**: the `_template/` stack + README in the infra repo (during spec phase at `.scratch/server-spec/prototypes/12-platform-contract/_template/`; it moves to its build home when the platform is built — search the infra repo for `_template` if the path has moved). Declare the app's needs; the platform guarantees route+TLS, SSO, deploy-from-push, secrets, DB, backups, observability.
3. **Kit conventions on top**: the MCP service slot is **default-on** (ai-first convention) via the FastMCP OIDC-proxy pattern (ADR-0011); AI calls go through LiteLLM role aliases with the app's virtual key.
4. **Land it**: the filled-in contract and compose files go into the infra repo as a PR (compose files are canonical there — never Komodo-only glue, ADR-0002).

Done when the contract PR is merged and the app (or changed wiring) is reachable on the platform.
