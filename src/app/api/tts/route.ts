import { NextRequest, NextResponse } from "next/server";
import { createGeminiClient, resolveGeminiApiKey } from "@/lib/gemini";

const MAX_CACHE_ENTRIES = 300;
const MAX_CHUNK_CHARS = 180;
const MAX_TOTAL_CHARS = 1500;
const UPSTREAM_TIMEOUT_MS = 7500;

const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

interface CachedAudioEntry {
  bytes: Uint8Array;
  contentType: string;
  provider: string;
}

// Module-level in-memory LRU cache (persists across requests in server process)
const ttsLruCache = new Map<string, CachedAudioEntry>();
const inflightRequests = new Map<string, Promise<CachedAudioEntry>>();

function getFromLru(key: string): CachedAudioEntry | undefined {
  const hit = ttsLruCache.get(key);
  if (!hit) return undefined;
  // Refresh recency order
  ttsLruCache.delete(key);
  ttsLruCache.set(key, hit);
  return hit;
}

function setInLru(key: string, entry: CachedAudioEntry): void {
  if (ttsLruCache.has(key)) {
    ttsLruCache.delete(key);
  } else if (ttsLruCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsLruCache.keys().next().value;
    if (oldestKey !== undefined) {
      ttsLruCache.delete(oldestKey);
    }
  }
  ttsLruCache.set(key, entry);
}

function isValidAudioBuffer(bytes: Uint8Array, contentType: string): boolean {
  if (bytes.byteLength < 256) return false;
  const lowerType = contentType.toLowerCase();
  if (lowerType.includes("json") || lowerType.includes("html") || lowerType.includes("text/plain")) {
    return false;
  }
  // Check ID3v2 ("ID3"), RIFF ("RIFF"), or MPEG frame sync (0xFF followed by 0xE0..0xFF)
  const isId3 = bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33;
  const isRiff = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
  const isMpegSync = bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
  return lowerType.includes("audio") || isId3 || isRiff || isMpegSync;
}

function stripLeadingId3v2(bytes: Uint8Array): Uint8Array {
  if (
    bytes.byteLength > 10 &&
    bytes[0] === 0x49 &&
    bytes[1] === 0x44 &&
    bytes[2] === 0x33
  ) {
    // Synchsafe 28-bit integer size in bytes 6..9
    const tagSize =
      ((bytes[6] & 0x7f) << 21) |
      ((bytes[7] & 0x7f) << 14) |
      ((bytes[8] & 0x7f) << 7) |
      (bytes[9] & 0x7f);
    const offset = 10 + tagSize;
    if (offset < bytes.byteLength) {
      return bytes.subarray(offset);
    }
  }
  return bytes;
}

export function chunkMandarinText(input: string, maxLen = MAX_CHUNK_CHARS): string[] {
  const normalized = input.replace(/\s+/g, " ").trim();
  if (!normalized) return [];
  if (Array.from(normalized).length <= maxLen) return [normalized];

  // Split while preserving punctuation delimiters
  const clauses = normalized
    .split(/(?<=[。！？；.!?;，、,\n])\s*/)
    .map((part) => part.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = "";

  for (const clause of clauses) {
    const clauseChars = Array.from(clause);
    if (clauseChars.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      for (let i = 0; i < clauseChars.length; i += maxLen) {
        chunks.push(clauseChars.slice(i, i + maxLen).join(""));
      }
      continue;
    }

    const combined = current ? `${current} ${clause}` : clause;
    if (Array.from(combined).length <= maxLen) {
      current = combined;
    } else {
      if (current) chunks.push(current);
      current = clause;
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
}

async function fetchGoogleTranslateChunk(chunk: string): Promise<Uint8Array | null> {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=zh-CN&client=tw-ob&q=${encodeURIComponent(chunk)}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": BROWSER_USER_AGENT,
      Referer: "https://translate.google.com/",
      Accept: "audio/mpeg,audio/*;q=0.9,*/*;q=0.5",
    },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!res.ok) return null;
  const contentType = res.headers.get("content-type") ?? "";
  const bytes = new Uint8Array(await res.arrayBuffer());
  return isValidAudioBuffer(bytes, contentType) ? bytes : null;
}

async function fetchYoudaoChunk(chunk: string): Promise<Uint8Array | null> {
  // Youdao rejects fullwidth colons/symbols on some dialogue strings unless normalized
  const cleaned = chunk
    .replace(/[：:]/g, "，")
    .replace(/[“”"«»]/g, "")
    .trim();
  if (!cleaned) return null;

  const urls = [
    `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(cleaned)}&le=zh&type=2`,
    `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(cleaned)}&le=zh`,
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": BROWSER_USER_AGENT,
          Referer: "https://dict.youdao.com/",
          Accept: "audio/mpeg,audio/*;q=0.9,*/*;q=0.5",
        },
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      });
      if (!res.ok) continue;
      const contentType = res.headers.get("content-type") ?? "";
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (isValidAudioBuffer(bytes, contentType)) {
        return bytes;
      }
    } catch {
      // Try next Youdao variant
    }
  }

  // Secondary resilient Mandarin mirror if Youdao throttles long phrases
  try {
    const baiduUrl = `https://fanyi.baidu.com/gettts?lan=zh&text=${encodeURIComponent(cleaned)}&spd=5&source=web`;
    const res = await fetch(baiduUrl, {
      headers: {
        "User-Agent": BROWSER_USER_AGENT,
        Accept: "audio/mpeg,audio/*;q=0.9,*/*;q=0.5",
      },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (res.ok) {
      const contentType = res.headers.get("content-type") ?? "";
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (isValidAudioBuffer(bytes, contentType)) {
        return bytes;
      }
    }
  } catch {
    // Ignore and allow Gemini fallback
  }

  return null;
}

function wrapPcm16AsWav(pcmBytes: Uint8Array, sampleRate = 24000): Uint8Array {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = new ArrayBuffer(44);
  const view = new DataView(header);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, "RIFF");
  view.setUint32(4, 36 + pcmBytes.byteLength, true);
  writeAscii(8, "WAVE");
  writeAscii(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeAscii(36, "data");
  view.setUint32(40, pcmBytes.byteLength, true);

  const wav = new Uint8Array(44 + pcmBytes.byteLength);
  wav.set(new Uint8Array(header), 0);
  wav.set(pcmBytes, 44);
  return wav;
}

async function fetchGeminiTtsFallback(
  text: string,
  apiKey: string,
): Promise<CachedAudioEntry | null> {
  try {
    const ai = createGeminiClient(apiKey);
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `请用标准清晰的中国普通话朗读以下内容：${text}`,
            },
          ],
        },
      ],
      config: {
        responseModalities: ["AUDIO"],
      },
    });

    const inlineData = response.candidates?.[0]?.content?.parts?.find(
      (p) => p.inlineData?.data,
    )?.inlineData;
    if (!inlineData?.data) return null;

    const rawBytes = Uint8Array.from(Buffer.from(inlineData.data, "base64"));
    const mime = (inlineData.mimeType ?? "audio/L16").toLowerCase();
    if (mime.includes("mpeg") || mime.includes("mp3")) {
      return { bytes: rawBytes, contentType: "audio/mpeg", provider: "gemini-tts" };
    }
    if (mime.includes("wav")) {
      return { bytes: rawBytes, contentType: "audio/wav", provider: "gemini-tts" };
    }
    return {
      bytes: wrapPcm16AsWav(rawBytes, 24000),
      contentType: "audio/wav",
      provider: "gemini-tts",
    };
  } catch {
    return null;
  }
}

async function synthesizeMandarinMp3(
  text: string,
  apiKey: string | null,
): Promise<CachedAudioEntry | null> {
  const chunks = chunkMandarinText(text, MAX_CHUNK_CHARS);
  if (chunks.length === 0) return null;

  const buffers: Uint8Array[] = [];
  let providerUsed = "google-tts";

  for (let idx = 0; idx < chunks.length; idx++) {
    const chunk = chunks[idx];
    let chunkBytes: Uint8Array | null = null;

    try {
      chunkBytes = await fetchGoogleTranslateChunk(chunk);
    } catch {
      chunkBytes = null;
    }

    if (!chunkBytes) {
      chunkBytes = await fetchYoudaoChunk(chunk);
      if (chunkBytes) {
        providerUsed = "youdao-tts";
      }
    }

    if (!chunkBytes) {
      if (apiKey) {
        const geminiAudio = await fetchGeminiTtsFallback(text, apiKey);
        if (geminiAudio) return geminiAudio;
      }
      return null;
    }

    buffers.push(idx === 0 ? chunkBytes : stripLeadingId3v2(chunkBytes));
  }

  const totalLen = buffers.reduce((sum, b) => sum + b.byteLength, 0);
  const combined = new Uint8Array(totalLen);
  let offset = 0;
  for (const b of buffers) {
    combined.set(b, offset);
    offset += b.byteLength;
  }

  return {
    bytes: combined,
    contentType: "audio/mpeg",
    provider: providerUsed,
  };
}

export async function GET(request: NextRequest) {
  const rawText = request.nextUrl.searchParams.get("text") ?? "";
  const speedParam = request.nextUrl.searchParams.get("speed") ?? "1";
  const normalizedText = rawText.replace(/\s+/g, " ").trim().slice(0, MAX_TOTAL_CHARS);

  if (!normalizedText) {
    return NextResponse.json(
      { error: "Thiếu nội dung tiếng Trung cần phát âm (text)." },
      { status: 400 },
    );
  }

  const normalizedSpeed = speedParam === "0.7" ? "0.7" : "1";
  // Keyed by normalized text (client HTMLAudioElement applies exact pitch-preserved playbackRate 1.0 or 0.72)
  const cacheKey = `zh-CN:${normalizedText}`;

  const cached = getFromLru(cacheKey);
  if (cached) {
    return new Response(Buffer.from(cached.bytes), {
      status: 200,
      headers: {
        "Content-Type": cached.contentType,
        "Content-Length": String(cached.bytes.byteLength),
        "Cache-Control": "public, max-age=86400",
        "Accept-Ranges": "bytes",
        "X-TTS-Cache": "HIT",
        "X-TTS-Provider": cached.provider,
        "X-TTS-Speed": normalizedSpeed,
      },
    });
  }

  const apiKey = resolveGeminiApiKey(request);

  let pending = inflightRequests.get(cacheKey);
  if (!pending) {
    pending = synthesizeMandarinMp3(normalizedText, apiKey).then((res) => {
      inflightRequests.delete(cacheKey);
      if (!res) {
        throw new Error("TTS upstream synthesis unavailable");
      }
      setInLru(cacheKey, res);
      return res;
    }).catch((err) => {
      inflightRequests.delete(cacheKey);
      throw err;
    });
    inflightRequests.set(cacheKey, pending);
  }

  try {
    const audioEntry = await pending;
    return new Response(Buffer.from(audioEntry.bytes), {
      status: 200,
      headers: {
        "Content-Type": audioEntry.contentType,
        "Content-Length": String(audioEntry.bytes.byteLength),
        "Cache-Control": "public, max-age=86400",
        "Accept-Ranges": "bytes",
        "X-TTS-Cache": "MISS",
        "X-TTS-Provider": audioEntry.provider,
        "X-TTS-Speed": normalizedSpeed,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Không thể tải giọng đọc tiếng Trung lúc này." },
      { status: 502 },
    );
  }
}
