# Poza web product demo

The website currently has a lightweight, scroll-activated tour of three authentic
web app captures. It pauses outside the viewport, when the tab is hidden, when a
visitor interacts, and for reduced-motion preferences. It is a screen tour, not
a recording of a live transaction.

Use the following brief with an agent that can access the Poza web app in its
approved demonstration environment and record it.

## Production prompt

Produce a polished 18-second demonstration of Poza's existing web app for
https://poza.co. Work from the actual product. Do not invent functionality,
render a fictional interface, or generate UI text with an image/video model.
Use only a seeded demo account and fictitious data approved for public display.
Do not enter real personal information or execute financial transactions.
If a flow requires a real payment or purchase, stop at its review screen.

Poza serves Africans and the diaspora. The tone is warm, capable and quietly
premium. The website palette is cream #FFF9F3, petrol #0E5A6E and ink #142F38,
with restrained orange and green accents. Use the approved hexagonal P mark
from `public/assets/brand/app-icon-foreground.png`. Keep the product's real
typography and interface. No address bars, browser chrome, phone frames,
"Live in Poza" labels, status-dot decorations, invented partner badges or
unverified capability claims.

The reference is Mercury's focused app clip at
https://mercury.com/videos/hero/flow_1.mp4. Study its pacing and gentle camera
movement, but do not reuse its frames, interface, sound or branding.

Storyboard:

| Time | Actual screen/action | What the visitor understands |
| --- | --- | --- |
| 0–4 s | Wallet overview. Hold on a currency balance and the available, held and pending amounts. | The money has understandable states. |
| 4–9 s | Open the subscriptions card. Focus on its purpose and monthly limit. Only demonstrate a limit change if the sandbox safely supports it. | Card spending has visible boundaries. |
| 9–14 s | Show the conversion review with source, destination, amount, rate and any displayed fees. Stop before confirmation. | The details are available before a decision. |
| 14–18 s | Return to the wallet overview, matching the opening frame. | One connected web experience, with a seamless loop. |

Use a deliberate cursor and short, restrained focus movements. Keep the active
area sharp. Blur only peripheral illustration layers, never information that
the viewer needs to read. Avoid rapid zooms, excessive perspective, simulated
notifications, or flashy transitions. Keep all essential explanations as live
HTML alongside the media on the website.

Deliver:

- A silent 1440 × 900 master and matching poster frame.
- Optimised H.264 MP4 and WebM, ideally under 3 MB each, with fast-start metadata.
- A second composition for narrow screens, focusing on the same desktop web
  product. Do not substitute the mobile app. Keep every demonstrated value in
  view. If that cannot remain readable, use the existing HTML examples and a
  user-initiated full-screen video instead of autoplay.
- A shot log naming the actual screens, demo data, and any edits or simulated
  movements, so the team can verify what the recording claims.
- Captions/transcript describing the demonstrated steps for accessibility.

Integrate into `src/components/ProductTour.astro` only after reviewing the
recording. Keep a poster fallback, play/pause button, visible written step
explanations, and the existing keyboard navigation. Autoplay only muted and
inline while in view. Respect reduced motion and data-saving preferences;
defer downloading video until near the viewport. Avoid scroll hijacking.
Verify the transition from the hero landscape through the real product screen
into the clip. Run `npm run verify` and visually review desktop and mobile
captures before merging. Keep the current screen tour until the recording is
approved and ready.

## Visual work delivered with this pass

Three original assets were generated with the built-in image generation tool.
Exact prompts are in `brand-art-pass2-prompts.json`. Production assets are:

- `public/assets/generated/brand/frosted-cards-v1.webp`
- `public/assets/generated/brand/editorial-paper-v1.webp`
- `public/assets/generated/brand/coastal-contours-v1.webp`

The reference screenshots informed materials, abstraction and composition;
no third-party artwork or video was copied into the website.
