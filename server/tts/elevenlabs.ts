// ElevenLabs TTS service - uses Replit connector for secure API key management
import { Readable } from "stream";

const ATLAS_VOICE_ID = "21m00Tcm4TlvDq8ikWAM";
const CLIENT_VOICE_ID = "29vD33N1CtxCmqQRPOHJ";
const CLEVEL_CEO_VOICE_ID = "uyVNoMrnUku1dZyVEXwD";
const CLEVEL_ATLAS_VOICE_ID = "ZJCNdZEjYwkOElxugmW2";
const ANALYST_VOICE_ID = "Xb7hH8MSUJpSbSDYk0k2";
const CONFERENCE_ATLAS_VOICE_ID = "ZJCNdZEjYwkOElxugmW2";
const CONFERENCE_CLIENT_VOICE_ID = "XB0fDUnXU5powFXDhCwa";
const SAMSUNG_IR_VOICE_ID = "XB0fDUnXU5powFXDhCwa";
// 깨끗한나라: Jini (따뜻하고 지적인 한국어 여성, 전문적) / Han (자연스러운 한국어 여성, 대화형)
const KLEANNARA_ATLAS_VOICE_ID = "0oqpliV6dVSr9XomngOW";
const KLEANNARA_CLIENT_VOICE_ID = "8jHHF8rMqMlg8if2mOUe";
const MODEL_ID = "eleven_multilingual_v2";

export function getVoiceIdForRole(role?: string): string {
  if (role === "client") return CLIENT_VOICE_ID;
  if (role === "clevel-ceo") return CLEVEL_CEO_VOICE_ID;
  if (role === "clevel-atlas") return CLEVEL_ATLAS_VOICE_ID;
  if (role === "analyst") return ANALYST_VOICE_ID;
  if (role === "conference-atlas") return CONFERENCE_ATLAS_VOICE_ID;
  if (role === "conference-client") return CONFERENCE_CLIENT_VOICE_ID;
  if (role === "samsung-ir-atlas") return SAMSUNG_IR_VOICE_ID;
  if (role === "kleannara-atlas") return KLEANNARA_ATLAS_VOICE_ID;
  if (role === "kleannara-client") return KLEANNARA_CLIENT_VOICE_ID;
  return ATLAS_VOICE_ID;
}

let cachedApiKey: string | null = null;
let cacheExpiry = 0;

async function getApiKey(): Promise<string> {
  if (cachedApiKey && Date.now() < cacheExpiry) return cachedApiKey;

  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? "repl " + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
      ? "depl " + process.env.WEB_REPL_RENEWAL
      : null;

  if (!xReplitToken) {
    throw new Error("X-Replit-Token not found");
  }

  const res = await fetch(
    "https://" + hostname + "/api/v2/connection?include_secrets=true&connector_names=elevenlabs",
    {
      headers: {
        Accept: "application/json",
        "X-Replit-Token": xReplitToken,
      },
    }
  );

  const data = await res.json();
  const settings = data.items?.[0];

  if (!settings || !settings.settings?.api_key) {
    throw new Error("ElevenLabs not connected");
  }

  cachedApiKey = settings.settings.api_key;
  cacheExpiry = Date.now() + 5 * 60 * 1000;
  return cachedApiKey!;
}

function getVoiceSettings(voiceId: string) {
  if (voiceId === CLEVEL_CEO_VOICE_ID) {
    return { stability: 0.6, similarity_boost: 0.85, style: 0.1, use_speaker_boost: true };
  }
  return { stability: 0.5, similarity_boost: 0.75, style: 0.0, use_speaker_boost: true };
}

export async function synthesizeSpeech(
  text: string,
  voiceId?: string
): Promise<Buffer> {
  const apiKey = await getApiKey();
  const voice = voiceId || ATLAS_VOICE_ID;

  console.log(`[TTS] Requesting synthesis: voice=${voice}, model=${MODEL_ID}, text_length=${text.length}`);
  const startTime = Date.now();

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voice}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: MODEL_ID,
        voice_settings: getVoiceSettings(voice),
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => "unknown");
    console.error(`[TTS] ElevenLabs error ${response.status}: ${errText}`);
    throw new Error(`ElevenLabs TTS failed: ${response.status}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  console.log(`[TTS] Synthesis complete: ${buffer.length} bytes in ${Date.now() - startTime}ms`);
  return buffer;
}

export async function synthesizeSpeechStream(
  text: string,
  voiceId?: string
): Promise<{ body: ReadableStream<Uint8Array> | NodeJS.ReadableStream | null; contentType: string }> {
  const apiKey = await getApiKey();
  const voice = voiceId || ATLAS_VOICE_ID;

  console.log(`[TTS-Stream] Requesting streaming synthesis: voice=${voice}, model=${MODEL_ID}, text_length=${text.length}`);

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voice}/stream`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: MODEL_ID,
        voice_settings: getVoiceSettings(voice),
        optimize_streaming_latency: 2,
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => "unknown");
    console.error(`[TTS-Stream] ElevenLabs error ${response.status}: ${errText}`);
    throw new Error(`ElevenLabs TTS streaming failed: ${response.status}`);
  }

  return {
    body: response.body,
    contentType: response.headers.get("content-type") || "audio/mpeg",
  };
}
