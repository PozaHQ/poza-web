# Generated Asset Prompts

Built-in image generation mode was used for the first Poza web bitmap assets.
Final project copies are stored in `public/assets/generated/`.

## `hero-global-money-cover.png`

Premium fintech website hero visual for a consumer money app serving Africa and
the diaspora. Warm cream editorial canvas, deep teal route geometry, restrained
modern African patterning, smartphone product composition, currency/card/market
and trust-state ticker bands. Matte materials, calm confidence. Avoid neon,
cyberpunk, floating coins, generic AI dashboards, and loud cultural motifs.

Note: this first generated version contains some baked-in display text, so the
site uses it only as a supporting asset. The actual production hero keeps all
important copy in HTML/CSS.

## `pattern-route-weave.png`

Contemporary geometric pattern based on route geometry, woven paths,
tessellations, rounded-hex structures, and subtle money-movement endpoints.
Warm cream canvas, low-contrast teal and mist linework, sparse orange and green
endpoint dots. No words, logos, people, or devices.

## `product-control-panel.png`

Clean fintech product mockup showing a mobile app control panel for global
money, cards, account status, multi-currency balance, virtual card controls,
spending limit, funding status, card freeze toggle, and market watch cards.

## `trust-status-visual.png`

Premium trust-and-security visual showing identity verification, liveness,
consent, account protection, support, and verified proof states through layered
UI chips and route checkpoints.

## `og-social-card.png`

Social preview image with warm cream canvas, quiet geometric route-weave
background, mobile product crop, currency chips, card-control chip, and
trust-state chip. No headline text.

## `ask-poza-agentic-concept.png` / `ask-poza-agentic-concept-mobile.png`

Concept renders of the not-yet-shipped "Ask Poza" approval screen, generated
with real webapp screenshots (`10-home-dashboard-desktop.png`,
`21-cards-details-desktop.png`, `10-home-dashboard-mobile.png`) as reference
images so they sit in the app's own design system: cream `#FFF9F3` canvas,
248px sidebar with Ask Poza selected, white 20px-radius cards with a faint teal
topographic motif, Manrope-style type, teal `#0E5A6E` pill "Approve payment" +
outlined "Decline", chips for spend ceiling / airlines only / expiry, green
`#86C84A` check dots, and a "Receipt" side panel (Signed record, Revocable any
time, Verified by Poza). Mobile variant adds the 5-tab bottom nav with the
raised dark Ask Poza button. Flat, airy, no gradients, no dark mode, no people.

These are **concepts**, so every placement must label them "Concept preview"
(see `AgenticShowcase.astro`). Optimised copies live in `public/assets/webapp/`
as `ask-poza-concept-desktop.*` / `ask-poza-concept-mobile.*` via
`scripts/import-webapp-shots.mjs`.

## Real product screenshots (`public/assets/webapp/`)

Not generated. Captured from `poza-webapp` with `npm run screenshots` and
imported with `node scripts/import-webapp-shots.mjs`. See
`poza-docs/company/marketing.md` → "Website Product Visuals".
