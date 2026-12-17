# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

Motion should reflect this development’s visual identity. Use the Dunhua tree canopy, quiet Anhe lanes, olive-and-gold palette, and architectural photography to guide pacing and transitions. Respect reduced-motion preferences.

Use transparent team portraits. Alternate portrait placement left, right, left on both desktop and mobile. Keep long biographies full-width on mobile.

Behind each team portrait, use a separate gold ellipse matching the source artwork on desktop and mobile. On mobile, align each portrait with its heading and separate the full-width biography with a thin divider.

Use more visible motion beats across the opening, landscapes, portraits, and galleries while keeping the approved layout and existing artwork.
Keep the opening image static in its original framing. Start the opening animations after the visible artwork decodes and loop the warm light sweep at the shared animation pace.
Give the opening wordmark a pronounced entrance and stagger the copy with directional reveals. Settle the text into its original placement.

Use the shared motion time multiplier for timed animations, transitions, and staggered delays.
