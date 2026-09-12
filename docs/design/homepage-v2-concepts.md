# Homepage V2 studies

Comparison page: `/v2/`. These pages are experiments and do not replace `/`.
They share the current homepage copy, product demonstrations and access rules.

| Route | Direction | Reference |
| --- | --- | --- |
| `/v2/savannah/` | Savannah in the hero, a smaller globe and a partial product screen | Earlier Poza marketing hero and the web app onboarding |
| `/v2/globe/` | Cream, a geographic globe and stationary currency rows | The onboarding globe and ticker, with fewer elements |
| `/v2/signals/` | Static ink and vermilion dots and dashes | Professional skincare packaging in the supplied PDF |
| `/v2/rhythm/` | Petrol with cream and vermilion bands | Switch packaging's repetition and confident colour blocking |

The geographic dots come from Natural Earth through the existing `world-atlas`
dependency. Regenerate the small coordinate file with
`node scripts/generate-concept-globe.mjs`. No market prices or country coverage
claims are encoded in the decorative globe, rows or signal artwork.

The globe turns once in approximately 90 seconds. Reduced motion starts it
paused; the visible control can pause or explicitly start it. Rotation stops
off screen and in hidden tabs. WebGL failure falls back to a static geographic
Canvas rendering. The signal fields are static at every viewport size.

The partial hero image links to a complete product tour. On narrow screens the
preview crops to the wallet content, while the full tour remains horizontally
scrollable. All captions and meaningful copy are HTML.

The comparison and concept pages have `noindex, follow` and are excluded from
the sitemap. `concepts.css` is imported only by these routes and its inherited
style overrides are scoped to `body[data-page='v2']`.

Run `npm run verify` for the full build, layout, scrolling, contrast and
interaction checks at all configured desktop and mobile sizes. Review the
resulting screenshots before selecting a direction. A choice of concept should
be a separate change to the homepage, not an automatic outcome of this study.
