#!/usr/bin/env node
// Generates brand assets via OpenAI Images API (gpt-image-1).
// Usage: node scripts/generate-image.mjs <prompt-file> <output-name> [--size 1536x1024] [--quality high] [--transparent] [--model gpt-image-1]
// Reads OPENAI_API_KEY from the environment or poza-web/.env (never commit the key).

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvKey() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
  const envPath = resolve(root, ".env");
  if (existsSync(envPath)) {
    const match = readFileSync(envPath, "utf8").match(/^OPENAI_API_KEY=(.+)$/m);
    if (match) return match[1].trim().replace(/^["']|["']$/g, "");
  }
  return undefined;
}

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith("--"));
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i !== -1 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};

const [promptFile, outputName] = positional;
if (!promptFile || !outputName) {
  console.error("Usage: node scripts/generate-image.mjs <prompt-file> <output-name> [--size 1536x1024] [--quality high] [--transparent]");
  process.exit(1);
}

const apiKey = loadEnvKey();
if (!apiKey) {
  console.error("Missing OPENAI_API_KEY. Export it or add it to poza-web/.env");
  process.exit(1);
}

const prompt = readFileSync(resolve(root, promptFile), "utf8").trim();
const body = {
  model: flag("model", "gpt-image-1"),
  prompt,
  n: 1,
  size: flag("size", "1536x1024"),
  quality: flag("quality", "high"),
};
if (args.includes("--transparent")) body.background = "transparent";

console.log(`Generating ${outputName} (${body.size}, ${body.quality}${body.background ? ", transparent" : ""})…`);

const response = await fetch("https://api.openai.com/v1/images/generations", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(body),
});

if (!response.ok) {
  const text = await response.text();
  console.error(`API error ${response.status}: ${text}`);
  process.exit(1);
}

const payload = await response.json();
const b64 = payload.data?.[0]?.b64_json;
if (!b64) {
  console.error("No image data in response:", JSON.stringify(payload).slice(0, 400));
  process.exit(1);
}

const outPath = resolve(root, "public/assets/generated", `${outputName}.png`);
writeFileSync(outPath, Buffer.from(b64, "base64"));
console.log(`Saved ${outPath} (${Math.round(Buffer.from(b64, "base64").length / 1024)} kB)`);
