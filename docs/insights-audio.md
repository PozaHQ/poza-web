# Insights audio narration

Insights audio is generated before publication and committed as a static MP3. The production site never receives a speech provider API key and playback does not create provider usage.

## Generate an essay

The default provider is ElevenLabs because its Flash v2.5 model accepts up to 40,000 characters in one request. Configure a voice and run:

```bash
export ELEVENLABS_API_KEY="..."
export ELEVENLABS_VOICE_ID="..."
npm run generate:article-audio -- agentic-payments-proving-permission
```

To use OpenAI instead, install `ffmpeg`, configure the API key, and select the provider:

```bash
export OPENAI_API_KEY="..."
npm run generate:article-audio -- agentic-payments-proving-permission openai
```

The OpenAI path uses `gpt-4o-mini-tts` with the `cedar` voice by default. It divides long articles into API-safe segments and joins the MP3 files locally.

Both providers can be configured without changing source:

| Variable | Default |
| --- | --- |
| `ARTICLE_AUDIO_PROVIDER` | `elevenlabs` |
| `ELEVENLABS_MODEL_ID` | `eleven_flash_v2_5` |
| `OPENAI_TTS_MODEL` | `gpt-4o-mini-tts` |
| `OPENAI_TTS_VOICE` | `cedar` |

## Publish the player

The generator writes the MP3 to `public/assets/audio/insights/<slug>.mp3` and prints the frontmatter block to add to the article. Add it only after listening to the complete file and confirming pronunciation, pacing, joins, and disclosure.

```yaml
audio:
  src: "/assets/audio/insights/agentic-payments-proving-permission.mp3"
  durationMinutes: 16
  mimeType: "audio/mpeg"
```

The article layout renders the player only when `audio` is present. The visible label identifies the narration as AI-generated.
