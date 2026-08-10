# Accounts, Payments, and Activity Section Implementation Plan

Date: 2026-07-31
Owner: Founder + Product + Web + Design + Legal/Compliance
Status: Implemented locally; public claims remain illustrative pending provider review
Scope: Poza public homepage only; no backend, live rail, or provider integration

## 1. Objective

Add the homepage section immediately after the Cards showcase that explains one
clear consumer outcome:

> See where your money is, move it with confidence, and understand every step.

The section must bring Accounts, Payments, and Activity into one coherent story
without implying that all account types, currencies, payment rails, FX routes,
or stablecoin capabilities are live.

The implementation must:

- make account balances and account details the durable product surface;
- present receive, send, and convert as actions from an eligible account;
- use payment and transaction status as proof of clarity and control;
- keep provider names and operational architecture out of public copy;
- distinguish illustrative product direction from enabled capability;
- remain useful if the first production rail is narrower than the visual;
- avoid adding interest, crypto trading, self-custody, or a public liquidity
  marketplace to the section;
- preserve a gated path for future USDC funding where it becomes legally and
  operationally available.

This plan does not authorize public claims about Airwallex, Yellow Card, Bridge,
Circle, Alpaca, or any other provider.

## 2. Product Decision

### Selected information architecture

Use one combined marketing section:

```text
Accounts
  -> Receive, send, and convert actions
  -> Unified activity and payment status
```

Do not create a separate Transactions marketing section. A transaction is not
the primary customer promise; it is evidence that the account and payment
experience is understandable and recoverable.

Inside the product, Accounts and Activity may remain separate destinations.
The website should compress them into one story because a visitor needs to see:

1. where money is held or available;
2. what action the user can take;
3. what happened after the action;
4. whether the movement is pending, complete, reversed, failed, or needs review.

### Interest and yield

Exclude interest, APY, savings growth, and treasury yield from this section.

The current Savings interface is a prototype and no reviewed Poza document
establishes an enabled interest-bearing account. If an approved product later
exists, position it under a separate Grow story with its product-specific legal,
risk, rate, fee, and provider disclosures.

### Stablecoin decision

Treat stablecoins as a possible funding or settlement rail, not as a peer to
Accounts, Payments, or Investing.

Initial public release:

- do not add a Crypto heading, tile, account, balance, or navigation item;
- do not add BTC, ETH, USDT, token prices, charts, trading, or wallet language;
- do not imply that Poza provides self-custody or controls user private keys;
- do not show Yellow Card, Bridge, Circle, or Alpaca logos;
- keep the stablecoin route hidden from public UI until the release gates in
  this plan are satisfied.

Future eligible release:

- allow a small `USDC funding` route inside the payment-route or activity
  visualization;
- describe the customer outcome as funding or transfer, not crypto investing;
- show asset, network, fees, limits, custody, and status clearly;
- gate the route by country, customer type, provider eligibility, asset, and
  network;
- use `Where available` and route-specific risk copy;
- keep all provider implementation details behind Poza-owned language.

Do not create a standalone stablecoin section until Poza has an approved route
that delivers a broader customer outcome than one funding method. The promotion
criteria are defined in Section 13.

## 3. Evidence Boundary

The website must separate product direction from production availability.

| Surface | Allowed state | Public treatment |
| --- | --- | --- |
| Account setup and identity | Existing Poza capability or approved product direction | Describe at a consumer level without infrastructure language. |
| Balance and account-detail visual | Illustrative until exact programme scope is confirmed | Mark the product composition `Illustrative view`. |
| Receive, send, and convert | Country, route, and programme dependent | Use availability caveat; do not use `available now`. |
| Activity states | Product behavior and status vocabulary | Safe to demonstrate with fictional, clearly illustrative entries. |
| Interest or yield | Unverified | Omit. |
| USDC funding | Provider and regulatory hypothesis | Hidden by default. |
| Crypto trading and broad crypto wallet | Deferred | Omit. |
| Public LP marketplace | Deferred | Omit. |

Before final copy approval, build a capability matrix with these labels:

- `Live`
- `Contract-approved`
- `Sandbox-verified`
- `Built/mock`
- `Planned`
- `Research thesis`

Only `Live` and `Contract-approved` capabilities may be phrased as available,
and contract-approved claims still need country, customer, and launch checks.

## 4. Narrative And Working Copy

### Narrative sequence

The section should answer four questions in order:

1. What money can I see?
2. What can I do with it?
3. What is happening to a movement now?
4. What proof or next step do I have if something changes?

### Working public copy

This is a design and implementation baseline, not final approved copy.

```text
Section label
Accounts & payments

Headline
See where your money is, and where it is going.

Support
Balances, account details and payment status in one clear view. Receive, send
and convert through eligible routes, with every movement explained from start
to finish.

Availability note
Accounts, currencies and payment routes vary by country, eligibility and
programme. Product view is illustrative.
```

Do not use these claims without evidence:

- `Global accounts`
- `Local accounts in X countries`
- `Instant transfers`
- `Free transfers`
- `Best exchange rate`
- `Bank account`
- `Your money earns interest`
- `Protected` or `insured` without the exact protection and jurisdiction
- `Hold every currency`
- `Send anywhere`
- `Buy crypto`
- `Cash out crypto instantly`

### Product-surface labels

Preferred action labels:

- `Receive`
- `Send`
- `Convert`
- `Account details`

Preferred status labels:

- `Complete`
- `Pending`
- `Needs review`
- `Failed`
- `Reversed`

Avoid provider-native status names in the interface. Normalize them into Poza
language and preserve provider detail only in internal diagnostics.

## 5. Experience Concept

### Visual direction: Glass Ledger

Build a full-width navy editorial band with three unframed chapters. Glass is a
material metaphor for visibility, separation, and a durable record. It must not
resemble a screenshot of a finished Poza dashboard.

The chapters are:

1. **Keep**: overlapping ZAR and USD account sheets communicate distinct but
   connected places for money. Do not show exact balances, account numbers, or
   canonical controls.
2. **Move**: a payment token crosses the visible stages `Started`, `Checks
   complete`, `In transit`, and `Received`. Treat the stages as an illustrative
   route, not a timing or processing guarantee.
3. **Follow**: translucent receipt layers explain `Complete`, `In progress`,
   and `Needs attention` as useful states with a clear record.

Each chapter pairs one focused illustration with explanatory HTML copy. Use
origin orange for initiation, gold for active movement, and destination green
only for completion. Review states must use orange rather than completion
green.

### Editorial scene rules

- Keep every meaningful label and explanation in HTML.
- Mark the visual figures as illustrative and hide decorative scene internals
  from assistive technology.
- Use no phone shell, navigation rail, tablist, editable field, exact balance,
  or simulated transaction control.
- Keep ZAR and USD subject to the capability matrix and programme caveat. Do
  not add currencies merely to imply global coverage.
- Use a fictional recipient only as visual texture. Never use real account,
  customer, payment, or provider data.
- Let each illustration explain one concept. Do not combine the three chapters
  into a dense product workspace.

### Stable dimensions

- Give every visual scene a responsive minimum height so transformed layers do
  not resize the chapter.
- Keep account sheets, route cards, receipts, labels, and captions inside their
  scene at all required widths.
- Use fixed icon and status-marker dimensions.
- Remove secondary route labels on small screens before reducing core text.
- Do not allow transformed glass layers to create horizontal page scrolling.

## 6. Motion Contract

The section is a static editorial explanation, not an interactive product demo
or transaction form. It must be complete and readable without client-side
JavaScript.

Permitted motion:

- a slow sheen across an account layer;
- a restrained pulse on the in-transit payment token;
- one scroll-linked entrance for each chapter where supported;
- no motion that changes a financial value, status, or product meaning;
- reduced-motion mode disables all scene and entrance animation.

Do not implement:

- editable amount fields;
- fake send/convert confirmation flows;
- copyable account details;
- live exchange-rate timers;
- simulated blockchain confirmations;
- autoplay that changes financial values without user input;
- external provider links.

## 7. Accessibility Contract

- The section uses one `h2` and logical `h3` headings.
- The chapter order is `Keep`, `Move`, then `Follow` in source and visual order.
- Status is always written as text and never conveyed by color alone.
- Decorative routes, textures, scene internals, and icons use
  `aria-hidden="true"`.
- Each visual has a concise caption that identifies it as illustrative.
- Core labels and explanations remain available to screen readers outside the
  decorative scene.
- Text meets WCAG AA contrast and remains readable at 200 percent zoom.
- No horizontal scrolling is allowed at 320 CSS pixels.

## 8. Responsive Behavior

### Wide desktop, 1280 pixels and above

- Use a two-column chapter composition with copy and visual side by side.
- Alternate the `Move` chapter so its visual appears before the copy.
- Keep each scene large enough to read as an editorial object rather than a
  small product thumbnail.

### Tablet, 768 to 1023 pixels

- Stack copy above the visual for all three chapters.
- Restore the same semantic order for `Move`; do not carry the desktop visual
  reversal into a one-column layout.
- Verify transformed glass layers stay within the visual frame.

### Mobile, below 768 pixels

- Use one content column.
- Place chapter explanation before its visual.
- Stack account keys and status definitions when horizontal tracks no longer
  fit.
- Hide secondary labels inside the decorative route before reducing primary
  copy.
- Reduce scene height while preserving the account, route, and receipt
  silhouettes.
- Do not turn any scene into a full-page phone mockup or horizontal carousel.

Test at minimum:

- `1440x900`
- `1280x720`
- `1024x768`
- `768x1024`
- `430x932`
- `390x844`
- `360x800`
- `320x568`

## 9. Implementation Surface

### New component

Create:

```text
src/components/MoneyMovementShowcase.astro
```

Responsibilities:

- own the section HTML, fixture data, scoped styles, and small interaction
  script;
- render the first selected state on the server;
- expose a single root hook such as `data-money-movement-showcase`;
- use `astro-icon` and Lucide icons already installed in the project;
- avoid adding a framework island or a new runtime dependency.

Suggested fixture shape:

```ts
type MovementStatus = "complete" | "pending" | "review" | "failed" | "reversed";

interface AccountStory {
  id: string;
  label: string;
  balance: string;
  availableLabel: string;
  availableValue: string;
  pendingValue?: string;
  actions: Array<"receive" | "send" | "convert" | "details">;
  movements: MovementStory[];
}

interface MovementStory {
  id: string;
  type: "funding" | "transfer" | "card" | "stablecoin";
  title: string;
  detail: string;
  amount: string;
  status: MovementStatus;
  steps: Array<{
    label: string;
    state: "complete" | "current" | "upcoming" | "exception";
  }>;
}
```

The initial public fixtures must not include `type: "stablecoin"`. Keep that
type reserved so a future approved route does not require redesigning the
section.

### Existing component change

Modify:

```text
src/components/Hero.astro
```

- import `MoneyMovementShowcase`;
- render it immediately after `<CardsShowcase />`;
- do not enable or alter the dormant `SHOW_BELOW_HERO_SECTIONS` content;
- do not refactor the rest of the homepage in this feature.

### Assets

Use existing Poza marks and Lucide icons. The section should use real product
visual language from the mobile balance and account-detail surfaces as its
reference, but critical content must remain HTML/CSS.

Do not generate a full UI screenshot. If a bitmap texture or supporting product
asset is genuinely required:

1. confirm existing mobile or generated assets cannot satisfy the need;
2. create a dry-run prompt using the checked-in image-generation workflow;
3. keep the asset text-free;
4. record its prompt, source, hash, and component use;
5. verify that it remains legible and nonessential when images fail.

## 10. Visual Tokens

Reuse the established Poza palette:

```css
--poza-cream: #fff9f3;
--poza-primary: #0e5a6e;
--poza-orange: #f06a2a;
--poza-green: #86c84a;
--poza-ink: #14212b;
--poza-navy: #0e2a36;
--poza-mist: #eceef0;
--poza-gold: #d6a85a;
```

Section-specific guidance:

- use navy as a deliberate contrast to the warm metallic Cards section;
- use cream for readable account and activity surfaces without turning every
  region into a floating card;
- use thin route lines, endpoint dots, and restrained woven geometry;
- keep corners at 8 pixels or less for framed activity/tool surfaces;
- do not use purple gradients, crypto imagery, coins, token symbols, glowing
  networks, or cyberpunk treatments;
- reserve green for confirmed completion;
- use orange for initiation or attention, not failure;
- use a dedicated danger tone for failed or reversed states.

Motion should explain state:

- one route draws on initial entry;
- selected activity changes the highlighted route and timeline;
- no continuously moving money, ticker, parallax, or decorative orbit;
- all motion stops under `prefers-reduced-motion: reduce`.

## 11. Stablecoin Provider Diligence

Founder-provided research order for a future stablecoin/on-off-ramp route:

1. Yellow Card
2. Bridge
3. Circle

This order does not replace Alpaca as the existing brokerage-specific USDC
funding hypothesis. The two questions are different:

- Alpaca: can an eligible brokerage customer fund buying power with USDC?
- Yellow Card, Bridge, or Circle: can Poza support a compliant local fiat to
  stablecoin to fiat or broader cross-border route?

For each candidate, document:

- supported countries and prohibited jurisdictions;
- individual consumer versus business eligibility;
- direct contracting entity and licensing posture;
- fiat currencies, local collection methods, and payout methods;
- supported stablecoins and networks;
- named-chain deposit and withdrawal behavior;
- whether wallet addresses are omnibus, segregated, or user-specific;
- custody, safeguarding, bankruptcy, and private-key responsibilities;
- quote, spread, fee, slippage, expiry, and minimum/maximum rules;
- source-of-funds, AML, sanctions, PEP, and Travel Rule responsibilities;
- transaction monitoring and manual-review ownership;
- settlement finality, reversals, failed transfers, and wrong-network handling;
- webhook events, signatures, retries, ordering, and reconciliation reports;
- liquidity commitment, off-ramp reliability, cut-off times, and SLAs;
- chargeback, fraud, complaint, dispute, and support responsibilities;
- data processing, retention, residency, and regulator-access terms;
- branding and required user disclosures;
- reserve, prefunding, collateral, and treasury requirements;
- termination, migration, and treatment of in-flight customer funds.

Create no public provider comparison and no provider badge from this work.

## 12. Stablecoin Release Gates

The USDC route remains hidden until all of these gates are passed:

### Product

- One precise customer outcome and corridor is selected.
- USDC is demonstrably better than the available bank/card route for that use
  case after fees, time, failure rate, and support cost.
- The user can understand deposit, conversion, transfer, and off-ramp status.
- The route has an explicit failure and recovery experience.

### Legal and compliance

- Written approval exists for each launch jurisdiction and customer type.
- The regulated roles of Poza and every provider are documented.
- Custody, safeguarding, disclosures, AML, sanctions, Travel Rule, tax, and
  reporting obligations are assigned.
- Marketing copy and risk disclosures have legal approval.

### Provider and operations

- A signed contract covers the exact fund flow.
- Sandbox tests cover all required assets and networks.
- End-to-end fiat on-ramp and off-ramp are proven with reconciliation.
- Liquidity, limits, fees, spreads, and operational cut-offs are acceptable.
- Webhook, idempotency, duplicate-event, and out-of-order-event behavior is
  tested.
- Support can diagnose pending, failed, wrong-network, and needs-review cases.

### Security and engineering

- The mobile/web client never holds provider secrets or private keys.
- Provider calls sit behind Poza-owned ports and normalized models.
- Address, asset, network, amount, and destination confirmation are explicit.
- Audit, monitoring, reconciliation, and incident response are ready.
- Country and capability feature flags fail closed.

### Commercial

- Unit economics include spread, provider fees, network fees, prefunding,
  liquidity, fraud, compliance review, support, and failed-settlement cost.
- A small controlled pilot has explicit volume and exposure limits.
- The route can be paused without trapping users or in-flight funds.

## 13. When Stablecoins Deserve Their Own Section

Keep stablecoins inside the funding/payment-route story while they are only an
implementation rail.

Consider a separate public section only when all of the following are true:

1. at least one production corridor is approved and launched;
2. users receive a material benefit that can be stated concretely;
3. Poza supports a complete on-ramp and off-ramp or a complete funding outcome;
4. custody and regulatory language is settled;
5. the product has a distinct user workflow beyond selecting a payment method;
6. support, disputes, reconciliation, and risk operations are production-ready;
7. product usage justifies the additional homepage prominence.

Even then, prefer a customer-outcome name such as `Fund globally` or `Move
across borders` over `Crypto`. Stablecoin infrastructure can be explained
inside the section where it helps an informed user make a decision.

## 14. Delivery Phases

### Phase 0: Evidence lock

- Review the signed Airwallex programme scope and user-supplied documentation.
- Build the capability matrix for accounts, currencies, collection, payments,
  payouts, FX, account details, statuses, statements, and webhooks.
- Confirm whether the visual may show ZAR, USD, and any additional currency.
- Approve the working copy or replace it with evidence-backed copy.
- Keep stablecoin mode hidden.

Exit criterion: every visible capability and caveat has an owner and evidence
state.

### Phase 1: Static semantic composition

- Add `MoneyMovementShowcase.astro`.
- Render the intro, Keep, Move, Follow, and availability note.
- Keep explanatory labels in HTML and decorative scene details hidden.
- Mount after `CardsShowcase`.
- Verify the section contains no client-side product-selection behavior.

Exit criterion: the section reads correctly in source order and at mobile and
desktop widths without interaction.

### Phase 2: Visual system

- Implement the navy Glass Ledger composition.
- Add translucent account layers, payment-route geometry, receipt layers, and
  status tokens.
- Reuse established type, spacing, container, and icon patterns.
- Ensure it is visually distinct from Cards without breaking page continuity.

Exit criterion: screenshots are nonblank, balanced, and free of overlap at all
required viewports.

### Phase 3: Motion and accessibility

- Add only ambient sheen, route-token pulse, and supported scroll entrance.
- Keep all meaning unchanged when motion is disabled.
- Verify source order, figure captions, status text, contrast, zoom, and
  reduced-motion behavior.

Exit criterion: the static, animated, and reduced-motion states communicate the
same content without relying on visual color or scene internals.

### Phase 4: Content and compliance review

- Compare every visible noun and verb against the capability matrix.
- Remove unsupported currencies, account labels, speeds, fees, and protections.
- Confirm the illustrative-view label and availability note are visible.
- Search for provider names, operational language, and banned claims.
- Confirm interest and stablecoin claims remain absent.

Exit criterion: Product and Legal/Compliance approve final public copy.

### Phase 5: Validation and release

- Run the production build.
- Test all required desktop, tablet, and mobile viewports.
- Test reduced motion, 200 percent zoom, and 320-pixel width.
- Check for layout shift, clipped text, overlap, and transformed layers outside
  their visual frames.
- Verify the section appears immediately after Cards in the production bundle.
- Commit and deploy only after founder review of local screenshots.

Exit criterion: build, responsive, accessibility, copy, and production smoke
checks pass.

## 15. Validation Checklist

Run from `poza-web`:

```bash
npm run build
```

Browser checks:

- all three chapters remain complete without JavaScript;
- statuses remain understandable without relying on color;
- no product value changes automatically;
- no text overlaps or clips at required viewports;
- the mobile section does not create horizontal page scroll;
- reduced-motion mode removes scene and entrance animation;
- no real personal, account, payment, or provider-reference data appears;
- no interest, APY, crypto trading, USDT, or self-custody claim appears;
- no provider name appears in public HTML;
- the availability note remains readable on desktop and mobile.

Production smoke checks after deployment:

- section order matches Hero -> Cards -> Accounts/Payments/Activity;
- CSS and icons load without console errors;
- the waitlist form and Cards interactions still work;
- desktop and mobile screenshots match the approved local baseline.

## 16. Acceptance Criteria

The implementation is complete when:

- visitors understand Accounts, Payments, and Activity as one connected money
  experience;
- the section does not read as three unrelated feature cards;
- transactions function as status and proof, not a separate marketing promise;
- interest and yield are absent;
- stablecoins are absent from the initial public UI but supported as a future
  gated movement type in the component model;
- no provider relationship or capability is overstated;
- every shown currency, action, and status is approved or explicitly
  illustrative;
- the design feels like Poza and remains distinct from the Cards section;
- the page is usable by reduced-motion users and screen readers;
- the Astro production build succeeds;
- responsive and production smoke checks pass.

## 17. Open Inputs Before Release

The Glass Ledger direction and combined hierarchy are approved. These evidence
inputs remain release gates:

1. Airwallex documentation or signed-scope extract for Accounts, wallet/balance,
   collection, payout, FX, transaction status, statements, and webhooks.
2. Confirmation that ZAR and USD may remain in the illustrative composition.
3. Final public-copy review against the capability matrix.

None of these inputs blocks internal stablecoin diligence. They block public
capability claims and final visual copy.

## 18. Source References

Use these as implementation and review sources:

```text
poza-web/AGENTS.md
poza-web/docs/context/brand-brief.md
poza-web/docs/context/marketing-brief.md
poza-web/docs/context/pmf-brief.md
poza-web/docs/context/product-brief.md
poza-web/src/components/Hero.astro
poza-web/src/components/CardsShowcase.astro
poza-mobile/lib/screens/home/home_shell.dart
poza-demo-web/src/views/HomeView.vue
poza-docs/company/product_boundaries.md
poza-docs/company/ports_and_adapters.md
poza-docs/company/data_api_contracts.md
poza-docs/company/fintech_flow_specifications.md
poza-docs/company/research/embedded_finance_provider_and_payins_diligence.md
```
