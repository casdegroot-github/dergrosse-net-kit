# Design

**Mockups before components.** New screens and features get cheap visual mockups (canvas/HTML) for Cas to react to before any component code exists. *Why*: reacting to a picture is 10× cheaper than reacting to a built feature. *Apply*: `design-flow` step 3; skipping it needs Cas's explicit OK. *Evidence*: Cas's standing Gipfeli instruction, 2025–2026 sessions.

**Own input everywhere.** Every fixed choice list (dropdowns, chips, presets) also offers "+ your own" / a typed value. *Why*: fixed lists always miss someone's real case; the escape hatch costs one option. *Apply*: when a mockup or component shows an enumerated choice, add the open variant by default. *Evidence*: Cas feedback, repeated across Gipfeli features.

App *voice* (tone, information density — e.g. Gipfeli's "calm, not hidden") is per-app, not kit: it lives in that app's repo.
