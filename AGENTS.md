# AGENTS.md

## Project Overview

`poza-web` is Poza's public marketing website. It presents Poza as global money
tools for Africans and the diaspora: move, hold, invest, and spend across
borders with clarity and trust.

## Source Of Truth

Start with the curated local context pack in `docs/context/` before reading the
larger company docs. The mobile app remains the source of truth for the current
logo, mark, palette, and product visual language until a web-specific brand
system is approved.

## Repository

- **Canonical GitHub repo:** [github.com/PozaHQ/poza-web](https://github.com/PozaHQ/poza-web)
- **`origin`** should point at `PozaHQ/poza-web`. Push to `main` there; the
  `Deploy ECS Express` workflow deploys production to `https://poza.co`.
- A personal fork may exist as remote `fork`; do not treat it as the deploy
  source of truth.

## Development Setup

```bash
npm install
npm run dev
npm run build
```

## Key Conventions

- Keep public copy consumer-first: product, trust, access, clarity, and Poza's
  long-term portable-trust thesis.
- Do not use operational email-provider or infrastructure-approval language in
  public website pages.
- Prefer generated bitmap assets and real mobile product assets for hero and
  marketing visuals. Do not create custom SVG hero illustrations.
- Keep all important text in HTML/CSS, not baked into generated images.
- Use the Poza palette from `docs/context/brand-brief.md`.

## Testing

Run before publishing (install the test browsers once with
`npx playwright install --with-deps chromium webkit`):

```bash
npm run verify
```

Also search public pages for banned operational terms before wrapping work.

The quality workflow builds and tests every route at 320, 390, 768, 1024 and
1440 pixels, plus mobile WebKit. It checks text clipping, overlap, obscured
copy, contrast, images and interactive states. Review the captured screenshots
when changing visual composition. Passing geometric checks is not a guarantee
that image text or artwork is visually effective. Deployment depends on this
workflow succeeding.
