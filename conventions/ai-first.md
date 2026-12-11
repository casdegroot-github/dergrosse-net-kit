# AI-first

**Rule**: every app capability ships agent-operable, not UI-only. Each app exposes an MCP server as a first-class interface — the platform contract's MCP service slot is **default-on** — and when a human can do something in the app, an agent can do it via MCP/API.

**Why**: the apps' primary consumers include Claude sessions (Gipfeli's MCP server *is* the app for planning); a UI-only feature is invisible to half the user base.

**How to apply**: `design-flow` names the agent surface (MCP verbs/resources) in the same pass as the screens, and the spec carries it. App-side AI calls go through LiteLLM role aliases (`small-fast` / `smart`) with the app's virtual key — never direct provider keys (ADR-0011).

**Evidence**: Gipfeli MCP server in daily use; platform contract `_template/` reserves the MCP service slot; ADR-0011 (FastMCP OIDC-proxy, LiteLLM). Cas, 2026-11-24.
