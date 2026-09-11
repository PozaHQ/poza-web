#!/usr/bin/env node
// Imports real product screenshots captured from poza-webapp
// (`npm run screenshots` there → ../artifacts/webapp-screenshots/) into
// public/assets/webapp/ as optimised png + webp + avif.
//
// Usage: node scripts/import-webapp-shots.mjs [source-dir]
// Edit SHOTS below to choose which captures the marketing site uses.

import { mkdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = resolve(
  process.argv[2] ?? resolve(root, "../artifacts/webapp-screenshots"),
);
const outDir = resolve(root, "public/assets/webapp");
mkdirSync(outDir, { recursive: true });

/** @type {{ src: string; out: string; width: number; from?: string }[]} */
const SHOTS = [
  // Home / account
  { src: "10-home-dashboard-desktop.png", out: "home-dashboard-desktop", width: 1600 },
  { src: "10-home-dashboard-mobile.png", out: "home-dashboard-mobile", width: 780 },
  // Cards
  { src: "20-cards-list-desktop.png", out: "cards-list-desktop", width: 1600 },
  { src: "21-cards-details-desktop.png", out: "cards-details-desktop", width: 1600 },
  { src: "23-cards-controls-mobile.png", out: "cards-controls-mobile", width: 780 },
  // Invest
  { src: "31-invest-overview-desktop.png", out: "invest-overview-desktop", width: 1600 },
  { src: "33-invest-asset-detail-AAPL-desktop.png", out: "invest-asset-detail-desktop", width: 1600 },
  { src: "33-invest-asset-detail-AAPL-mobile.png", out: "invest-asset-detail-mobile", width: 780 },
  // Wallet
  { src: "40-wallet-overview-desktop.png", out: "wallet-overview-desktop", width: 1600 },
  { src: "47-wallet-convert-desktop.png", out: "wallet-convert-desktop", width: 1600 },
  { src: "44-wallet-send-review-mobile.png", out: "wallet-send-review-mobile", width: 780 },
  // Ask Poza concept renders (AI-generated to match the app theme; not real screens)
  {
    src: "ask-poza-agentic-concept.png",
    out: "ask-poza-concept-desktop",
    width: 1600,
    from: resolve(root, "public/assets/generated"),
  },
  {
    src: "ask-poza-agentic-concept-mobile.png",
    out: "ask-poza-concept-mobile",
    width: 780,
    from: resolve(root, "public/assets/generated"),
  },
];

let ok = 0;
for (const shot of SHOTS) {
  const input = resolve(shot.from ?? sourceDir, shot.src);
  if (!existsSync(input)) {
    console.warn(`skip (missing): ${shot.src}`);
    continue;
  }
  const base = sharp(input).resize({ width: shot.width, withoutEnlargement: true });
  const meta = await base.clone().png().toBuffer({ resolveWithObject: true });
  await base.clone().png({ compressionLevel: 9, palette: false }).toFile(resolve(outDir, `${shot.out}.png`));
  await base.clone().webp({ quality: 82 }).toFile(resolve(outDir, `${shot.out}.webp`));
  await base.clone().avif({ quality: 55 }).toFile(resolve(outDir, `${shot.out}.avif`));
  console.log(`${shot.out}: ${meta.info.width}x${meta.info.height}`);
  ok += 1;
}
console.log(`Imported ${ok}/${SHOTS.length} screenshots into ${outDir}`);
