# Historical globe comparison

Status: source comparison completed; browser comparison blocked. Do not treat this document as visual acceptance.

## Exact sources inspected

- [August 1, fe242129](https://github.com/PozaHQ/poza-web/tree/fe24212992a345404c98acc5a1da3ce7eff01066): `src/components/Hero.astro`, `src/scripts/hero-globe.ts`, `src/styles/global.css`.
- [August 13, 8dd559fa](https://github.com/PozaHQ/poza-web/tree/8dd559fa8a4ab31a66db587b766b46f45f14d076): the same three source files.
- September v2 as preserved in the pre-correction main revision `a6798fd062551a2d5f5b9da368059858527cf14c`: `src/components/concepts/ConceptGlobe.astro`, `src/scripts/concept-globe.ts` and concept styles. No v2 file was changed.

| Quality | August 1 | August 13 | September v2 | Proposed lab correction |
| --- | --- | --- | --- | --- |
| Body | Translucent shell and warm Fresnel rim | Retained | Opaque pale standard material | August shell shaders adapted directly |
| Atmosphere | Layered noise-driven atmospheric shield and currents | Retained | No atmospheric current shaders | August shield/current shader blocks restored |
| Geographic structure | Country boundaries plus land points; Africa emphasized | Retained | Land points and graticule | Land points and country boundaries, equal coverage treatment |
| Setting | Landscape hero; globe lower quarter fades into horizon haze | Same direction, ready-state fade added | Pale isolated globe | Charcoal atmospheric study adjacent to business payment view |
| Orbit content | Simulated currency, stock and crypto price ticker | Raster ticker icons and adjusted instruments | Two unlabelled geographic arcs | No prices, asset badges, city nodes or destination arcs |
| Motion | Globe rotates roughly every 15 seconds | Similar source behavior | Slow rotation | 90-second rotation, pause control and offscreen/hidden pause |
| Mobile and reduced motion | Historical scene behavior | Historical scene behavior | Canvas fallback | Deterministic 2D atmosphere and geography, no Three.js load |

The August 13 change is not a wholly different globe. Its source retains the atmospheric treatment while revising ticker symbols/icon rendering and readiness behavior. The September implementation does not preserve that treatment, so it was not used as the sole visual reference.

## Implementation provenance

`src/scripts/hero-lab-atmosphere.ts` adapts the shell, atmospheric shield and current shader blocks from the August 13 source. Changes: lower mesh tessellation, consistent world-space normals, an exported update callback, and lifecycle ownership in the lab renderer. `hero-lab-globe.ts` retains the lab's lazy-loading, pause, fallback and cleanup infrastructure. Country boundary coordinates come from the already-installed `world-atlas/countries-110m.json` through `topojson-client.mesh`, rounded to three decimals. `hero-lab-globe-still.ts` is a static approximation, not an image or screenshot of either historical website. The caption explicitly says this is not a product-availability map.

## Rendering blocker and acceptance gate

On November 26 the local build succeeded, but Playwright's required Chromium executable was absent. Installing Chromium and WebKit failed because the browser download endpoint returned HTTP 403. The system Chromium wrapper pointed to a missing binary. The available managed browser could not reach the local preview and rejected local-file navigation under its URL policy. No policy workaround or deployment was attempted.

Consequently neither historical full website was visually rendered during this correction, and the revised WebGL shaders have not been visually approved. The new globe direction is provisional. Historical versus revised screenshots remain outstanding. `scripts/capture-historical-globes.mjs` provides an exact-commit checkout/build/capture procedure for a browser-enabled clone. It captures the full old homepage, not a reconstructed standalone globe. Review those renders alongside `/v2/globe/` and the new `/hero-lab/globe/` before approval.
