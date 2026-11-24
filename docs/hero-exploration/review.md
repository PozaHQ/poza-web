# Review six business hero concepts

Open `/hero-lab/` to compare. Production `/` and `/v2` remain intact.

| Route | Product breadth | Connection treatment | Intelligence treatment | Mobile composition | Hierarchy | Runtime / complexity |
| --- | --- | --- | --- | --- | --- | --- |
| workspace | Balance, sales, activity, inventory, card | One workspace | Pending order indicator | Native stacked overview with navigation | Centred copy, large workspace | HTML/CSS; shared panels |
| connected | Payments, card, stock | Aligned panels and connector label | Suggested reorder | Stacked related panels | Split copy and product | HTML/CSS; responsive composition |
| journey | Payment to supplier order | Five explicit stages | Preparation before approval | Vertical numbered sequence | Copy above workflow | HTML/CSS; no animation required |
| intelligent | Full workspace and task panel | Evidence adjacent to order | Instruction, spending check, simulated approval | Inline task after overview | Workspace with contextual assistant | Local state transitions |
| platform | Four product areas | Tabs share the same merchant | Interactive automation tab | Wrapping tabs and stacked view | Copy above selected product | Roving tabindex, no autoplay |
| globe | Payments and pending supplier order | Reused geographic motif | Pending order only | Static globe with native payment panel | Split copy and globe/product | Largest optional chunk; Three.js only on visible desktop with motion enabled |

The table describes implementation, not usability-study outcomes. Compare **workspace** for immediate breadth and **intelligent** for the context-to-approval story first. No winner has been selected.

## Reproduce validation and captures

```sh
npm ci
npx playwright install --with-deps chromium webkit
npm run verify
node scripts/capture-hero-lab.mjs
```

The capture command starts a preview server when needed and writes twelve full-page primary screenshots and a manifest to `artifacts/hero-lab/`. The tests also attach per-project screenshots to test-results. Review the initial 1440x1000 and 390x844 viewport composition as well as the full page. These PNGs are review artifacts, not generated images or production app captures.

A dedicated push workflow runs verification for lab changes and uploads screenshots with the test report. Original public assets are not altered. Build output can verify all seven routes, exact locked copy, noindex, CTA destinations and sitemap exclusions even when a browser cannot launch.

## Known limits

- Original historical pages were inspected in source, not rendered.
- The runtime blocks local Chromium and the pinned browser download. Local responsive/axe/keyboard tests are not claimed as passed. CI and live-page inspection provide the remaining validation path.
- Inter follows the existing system fallback stack; no third-party font request is introduced.
- Existing ProductTour and the current homepage keep their previous behavior.
- The globe indicates connection, not verified country availability.
