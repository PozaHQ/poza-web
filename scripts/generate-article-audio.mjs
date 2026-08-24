import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";

const rawArgs = process.argv.slice(2);
const publish = rawArgs.includes("--publish");
const [slug, requestedProvider] = rawArgs.filter((argument) => argument !== "--publish");
const provider = requestedProvider ?? process.env.ARTICLE_AUDIO_PROVIDER ?? "elevenlabs";

if (!slug) {
  console.error("Usage: npm run generate:article-audio -- <article-slug> [elevenlabs|openai] [--publish]");
  process.exit(1);
}

if (!["elevenlabs", "openai"].includes(provider)) {
  console.error('Provider must be "elevenlabs" or "openai".');
  process.exit(1);
}

const sourcePath = resolve(`src/content/insights/${slug}.md`);
const outputPath = resolve(`public/assets/audio/insights/${slug}.mp3`);

if (!existsSync(sourcePath)) {
  console.error(`Article not found: ${sourcePath}`);
  process.exit(1);
}

const markdown = readFileSync(sourcePath, "utf8");
const narration = markdownToNarration(markdown);

if (!narration) {
  console.error("The article did not contain narratable text.");
  process.exit(1);
}

mkdirSync(dirname(outputPath), { recursive: true });

if (provider === "elevenlabs") {
  await generateWithElevenLabs(narration, outputPath);
} else {
  await generateWithOpenAI(narration, outputPath);
}

const estimatedMinutes = Math.max(1, Math.ceil(narration.split(/\s+/).length / 150));
const audioFrontmatter = `audio:\n  src: "/assets/audio/insights/${basename(outputPath)}"\n  durationMinutes: ${estimatedMinutes}\n  mimeType: "audio/mpeg"`;

console.log(`Generated ${outputPath}`);

if (publish) {
  publishAudioMetadata(sourcePath, audioFrontmatter);
  console.log(`Enabled audio in ${sourcePath}`);
} else {
  console.log("Add this frontmatter to the article:");
  console.log(audioFrontmatter);
}

function publishAudioMetadata(path, audioFrontmatter) {
  const source = readFileSync(path, "utf8");
  const frontmatterEnd = source.indexOf("\n---", 4);

  if (frontmatterEnd === -1) {
    throw new Error(`Could not find frontmatter in ${path}`);
  }

  const frontmatter = source.slice(0, frontmatterEnd);
  if (/^audio:\s*$/m.test(frontmatter)) return;

  const updatedFrontmatter = frontmatter.replace(
    /^readingTime:\s*\d+\s*$/m,
    (line) => `${line}\n${audioFrontmatter}`,
  );

  if (updatedFrontmatter === frontmatter) {
    throw new Error(`Could not find readingTime in ${path}`);
  }

  writeFileSync(path, updatedFrontmatter + source.slice(frontmatterEnd));
}

function markdownToNarration(value) {
  const body = value.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
  return body
    .replace(/<figure[\s\S]*?<\/figure>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+(.+)$/gm, "$1.")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/[\`*_>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function generateWithElevenLabs(text, destination) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  const modelId = process.env.ELEVENLABS_MODEL_ID ?? "eleven_flash_v2_5";

  if (!apiKey || !voiceId) {
    throw new Error("ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID are required.");
  }

  if (text.length > 40_000) {
    throw new Error("This narration exceeds the 40,000-character limit for the configured ElevenLabs model.");
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "xi-api-key": apiKey,
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: {
          stability: 0.62,
          similarity_boost: 0.76,
          style: 0.18,
          use_speaker_boost: true,
        },
      }),
    },
  );

  await writeAudioResponse(response, destination, "ElevenLabs");
}

async function generateWithOpenAI(text, destination) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_TTS_MODEL ?? "gpt-4o-mini-tts";
  const voice = process.env.OPENAI_TTS_VOICE ?? "cedar";

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is required.");
  }

  const chunks = splitForOpenAI(text, 3_900);
  const workingDirectory = mkdtempSync(join(tmpdir(), "poza-article-audio-"));

  try {
    const partPaths = [];

    for (const [index, input] of chunks.entries()) {
      const partPath = join(workingDirectory, `part-${String(index + 1).padStart(3, "0")}.mp3`);
      const response = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: {
          authorization: `Bearer ${apiKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model,
          voice,
          input,
          instructions: "Narrate as a calm, precise editorial essay. Use a measured pace, clear phrasing, and restrained emphasis.",
          response_format: "mp3",
        }),
      });

      await writeAudioResponse(response, partPath, "OpenAI");
      partPaths.push(partPath);
      console.log(`Generated OpenAI segment ${index + 1} of ${chunks.length}`);
    }

    const concatPath = join(workingDirectory, "concat.txt");
    writeFileSync(
      concatPath,
      partPaths.map((path) => `file '${path.replaceAll("'", "'\\''")}'`).join("\n"),
    );

    const result = spawnSync(
      "ffmpeg",
      ["-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", concatPath, "-c", "copy", "-y", destination],
      { stdio: "inherit" },
    );

    if (result.error?.code === "ENOENT") {
      throw new Error("ffmpeg is required to join OpenAI narration segments.");
    }

    if (result.status !== 0) {
      throw new Error("ffmpeg could not join the OpenAI narration segments.");
    }
  } finally {
    rmSync(workingDirectory, { recursive: true, force: true });
  }
}

function splitForOpenAI(text, limit) {
  const sentences = text.match(/[^.!?]+[.!?]+(?:["”’']+)?|[^.!?]+$/g) ?? [text];
  const chunks = [];
  let current = "";

  for (const rawSentence of sentences) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;

    if (sentence.length > limit) {
      throw new Error(`A narration sentence exceeds OpenAI's ${limit}-character chunk limit.`);
    }

    const candidate = current ? `${current} ${sentence}` : sentence;
    if (candidate.length > limit) {
      chunks.push(current);
      current = sentence;
    } else {
      current = candidate;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

async function writeAudioResponse(response, destination, providerName) {
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`${providerName} audio generation failed (${response.status}): ${detail}`);
  }

  writeFileSync(destination, Buffer.from(await response.arrayBuffer()));
}
