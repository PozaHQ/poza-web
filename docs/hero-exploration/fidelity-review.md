# Product visual fidelity review

**Status: correction implemented locally; visual acceptance incomplete. Nothing merged or deployed.**

Branch: `design/product-visual-fidelity`. Baseline: production commit `a6798fd062551a2d5f5b9da368059858527cf14c` (local source snapshot counterpart `4448355`). The original homepage, all v2 files, approved hero copy, CTAs and merchant fixture module are unchanged.

## Inspect first

1. `comparisons/original-product-contact-sheet.jpg`: all nine required original PNGs.
2. `comparisons/overview-comparison.jpg`, `payments-comparison.jpg`, `cards-comparison.jpg`, `inventory-comparison.jpg`, `automation-comparison.jpg`: original desktop/mobile references beside the derivatives.
3. `product-assets.json`: exact dimensions, original reference paths and hashes, output hashes, state, method, concept status and intended hero use for ten PNGs and ten WebP encodings.
4. `generation-prompts.json`: all initial prompts plus targeted correction prompts.
5. `globe-comparison.md`: historical source comparison, adaptation provenance and rendering limitation.

All five comparison sheets were inspected at full image resolution. They show preservation of the cream canvas, teal treatment, P mark, white rounded surfaces, card artwork, application hierarchy and native mobile navigation. The generated designs are concepts, not screenshots of released business functionality. Generation can vary tiny icon shapes, typography and labels; these are not pixel-identical reproductions of the app. The warm illustrated savings safe remains as a decorative sales tile illustration on desktop, while the incorrect safe in mobile stock was replaced with a cooking-oil bottle. Additional stock rows are illustrative demo content, not backend data.

## Product source reuse

The actual [poza-webapp source](https://github.com/PozaHQ/poza-webapp/tree/8cd25e3859b4fd0158d2ca0a102eac24584ecc0b) was accessible. Inspected `DashboardChrome.vue`, `MobileNavBar.vue`, `MotifField.vue`, `AppIcon.vue` and `brand-icons.ts`. Its Vue shell depends on router, onboarding stores and application feature flags; importing that runtime into the marketing site would bring unrelated dependencies. The original screenshot shell and navigation were used directly in generation. The interactive approval area follows the app's pill controls, thin borders, cream surfaces and teal treatment, and uses the existing `agent-network` icon shared with the actual app. No live app API, login or backend component is connected.

## Compositions implemented

| Hero | Product treatment | Mobile treatment | Interaction retained |
| --- | --- | --- | --- |
| Workspace | Large full business overview | Dedicated native overview | Existing CTAs |
| Connected business | Four overlapping, differently scaled application views | Four native product states with their own navigation | Existing CTAs |
| Business journey | Five milestones with three staggered application views | Payment review, stock and mandate screens | Existing CTAs |
| Intelligent workspace | Overview context crop beside an Ask Poza procurement screen | Dedicated Ask Poza mandate | Approval, decline and reset with live HTML demo values |
| Interactive platform | Complete product views under four tabs | Dedicated native view for each tab | Roving keyboard tabs and procurement simulation |
| Connected world | Atmospheric geographic scene with business payments view | Static geographic approximation and native payment review | Pause on animated desktop; reduced-motion fallback |

All product figures are visibly labelled static concepts with fictional data and have descriptive alt text. The approval simulation explains that the screenshot remains a static initial state while the values below update. It still debits 84 from 2,480 exactly once in local state, rejects repeated approval, supports decline/reset and makes no payment request. Those behaviors are preserved in source; browser execution of this revision remains unverified.

## Test and capture results, November 26

| Check | Result | Evidence / limits |
| --- | --- | --- |
| Astro check and build | Passed | 26 routes; zero errors and warnings; one pre-existing unused-variable hint in the production globe |
| Original-reference hashes | Passed | Nine reference PNGs match the recorded SHA-256 values |
| New asset integrity | Passed | Ten derivative PNG hashes and PNG/WebP dimensions match the inventory |
| Built lab structure | Passed | All six routes contain their intended product states, unchanged headline/CTA, noindex and dedicated mobile sources; local asset paths exist |
| Production scope | Passed | No correction changes to homepage, v2, shared production components or merchant fixtures |
| Browser tests | Blocked at launch | Desktop attempt: 1 launch failure, 41 not run. Pinned Chromium executable absent; installation endpoint returns 403. This is not a passed test suite |
| Six desktop and six mobile hero captures | Blocked | Capture script fails before rendering. No old screenshots substituted |
| Historical full-page globe captures | Blocked | Same browser launch limitation; source inspection is not visual inspection |
| Animated revised globe | Not visually verified | Shader adaptation compiles; runtime appearance still needs browser review |

The initial implementation's 252 passing tests belong to the previous deployed revision, not this correction. Generated Playwright reports caused a later local check to scan bundled report JavaScript; `tsconfig.json` now excludes generated report/artifact folders. The final build was run again after that fix.

## Review package and reproduction

`node scripts/package-hero-review.mjs` packages actual built pages into self-contained HTML under `artifacts/hero-fidelity-review/site/`. Open `index.html` locally to review the six pages without hosting. These files are offline build output, not browser screenshots. The managed browser's URL policy rejected opening local files, so this package has not been browser-validated here.

On a browser-enabled checkout:

```sh
npm ci
npx playwright install --with-deps chromium webkit
npm run verify
node scripts/capture-hero-lab.mjs
node scripts/capture-historical-globes.mjs
```

The normal capture script waits for product image decoding, produces twelve required reduced-motion captures plus a separate desktop globe capture, and records whether WebGL or fallback rendered. The historical script requires the exact commits in a complete clone and captures their full homepage, plus September v2. It never deploys.

## Approval gate

Before merging or deploying: inspect all twelve updated hero captures, the revised animated globe and both historical renders; resolve layout/contrast/asset concerns; run the full 252-test suite; then obtain the user's explicit visual approval. The current work is preserved for review but does not satisfy final visual acceptance. No production or preview deployment was triggered.
