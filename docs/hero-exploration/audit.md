# Hero exploration audit

Date: 2026-11-24. Remote base: `9f62dd47630387d3e8b1b01dcc57b56bd9f8b44c` on `PozaHQ/poza-web/main`.

## Scope and source

The user's current instruction authorizes publishing the comparison routes to main. It supersedes the attached brief's exploration-only branch restriction. The homepage, signup, legal pages and existing v2 routes remain unchanged. Only the sitemap filter changes outside new lab files.

Shell Git authentication was unavailable. Source was retrieved at the exact remote SHA with the authenticated GitHub connector. A local isolated Git snapshot was used for diff review; published commits are created against the actual upstream parent, not that synthetic local snapshot. Binary assets downloaded from poza.co were checked against Git blob hashes. No original asset is modified or added by this change.

Read AGENTS.md, docs/context/*, Hero, ProductTour, ProductShot, CardDemo, MoneyDemo, CardsShowcase, MoneyMovementShowcase, AgenticShowcase, global styles, asset prompts, screenshot import pipeline and both v2 route implementations. The attached business exploration brief takes precedence over the older consumer positioning for these new routes only.

## Asset inspection

`assets.json` records all 33 top-level generated and webapp PNGs with actual dimensions and provenance. All 13 webapp originals are present. The source contact sheet was rendered and visually inspected. Existing reference screens have sparse cream layouts, compact sidebars, dark teal purchasing cards, rounded white financial panels and mobile navigation. All new product views are HTML/CSS concepts using these conventions, not screenshots of shipped software. The originals, including investing and travel examples, are preserved and excluded from the new heroes.

Reused assets: approved `app-icon-foreground.png` and its white counterpart. No generated marketing image, icon ticker, stock-market symbol or external integration logo is introduced. The index thumbnails are decorative CSS miniatures, not product screenshots. No paid image generation was needed.

## Globe history

Inspected historical hero-globe.ts at `fe24212992a345404c98acc5a1da3ce7eff01066` (August 1, 42,012 characters) and `8dd559fa8a4ab31a66db587b766b46f45f14d076` (August 13, 39,897 characters). The August 1 implementation contains a loading-gate hook. August 13 contains the later ticker treatment and Flaticon attribution in its commit message. Neither full historical page is transplanted. Historical rendered captures are unavailable in this environment.

The new globe uses an isolated copy of `src/scripts/concept-globe.ts` from the verified base, introduced with the September v2 concepts. Geographic points are reused unchanged from `src/data/concept-land.json`, generated from Natural Earth through world-atlas by `scripts/generate-concept-globe.mjs`. Existing attribution is retained. The adapter contains unlabelled connection arcs, no coverage promise, no ticker or gate. The lab wrapper draws a geographic 2D view first, skips Three.js entirely for mobile/reduced motion, lazy-loads the animated adapter near the viewport, retains the static view on import failure and uses the adapter's WebGL fallback, offscreen pause, visibility pause and disposal on page exit.

## Reuse and decisions

- Independent HeroLabLayout avoids altering production layout, navigation, analytics or CSS.
- ProductTour's roving-tabindex interaction is adapted in hero-lab.ts. Its consumer image set and autoplay are deliberately not reused.
- Primary CTA: existing `/early-access`. Secondary CTA: `#demo`, a focusable in-page demonstration appropriate to each concept.
- All fixtures come from typed `src/data/hero-lab.ts`. Approvals are explicit local simulations. A second approval is disabled; reset restores the initial balance/status.
- No dependencies were added. No payment API or signup backend was added.
- Sitemap filter excludes both `/v2` and `/hero-lab`; lab HTML carries noindex.

## Baseline and verification constraints

`npm ci` succeeded. Baseline `npm run build` succeeded: 19 routes, zero errors, zero warnings, one existing unused-variable hint in hero-globe.ts.

Local Playwright execution is blocked before test execution: the pinned browser download is denied by the environment; the installed Chromium process fails at socket creation with `Operation not permitted`. The separate cloud browser cannot reach this machine's localhost. These are test-environment failures, not passing tests. No Lighthouse or runtime performance score is claimed. Tests and reproducible screenshot capture are included for normal CI/browser environments. Public deployed-page inspection is performed after publication and recorded separately.
