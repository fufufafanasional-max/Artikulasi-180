import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI } from '@google/genai';
import {
  isOriginAllowed,
  isRetryableGeminiKeyError,
  parseAllowedOrigins,
  parseGeminiApiKeys,
} from './src/utils/serverKeyHelpers.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Server-side Gemini client pool with automatic multi-key failover (reads process.env only)
const geminiClientCache = new Map<string, GoogleGenAI>();
let geminiRoundRobinOffset = 0;

function getConfiguredGeminiKeys(): string[] {
  return parseGeminiApiKeys({
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GEMINI_API_KEYS: process.env.GEMINI_API_KEYS,
  });
}

function hasConfiguredGeminiKeys(): boolean {
  return getConfiguredGeminiKeys().length > 0;
}

function getGeminiClientForKey(apiKey: string, variant: 'default' | 'v1beta'): GoogleGenAI {
  const cacheKey = `${variant}:${apiKey}`;
  const existing = geminiClientCache.get(cacheKey);
  if (existing) return existing;
  const client = new GoogleGenAI({
    apiKey,
    ...(variant === 'v1beta' ? { apiVersion: 'v1beta' } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  geminiClientCache.set(cacheKey, client);
  return client;
}

async function runWithGeminiFailover<T>(
  variant: 'default' | 'v1beta',
  operation: (client: GoogleGenAI) => Promise<T>
): Promise<T> {
  const keys = getConfiguredGeminiKeys();
  if (keys.length === 0) {
    throw new Error('GEMINI_API_KEY belum tersedia di server.');
  }
  const startIdx = geminiRoundRobinOffset % keys.length;
  let lastError: unknown;
  for (let attempt = 0; attempt < keys.length; attempt++) {
    const idx = (startIdx + attempt) % keys.length;
    const client = getGeminiClientForKey(keys[idx], variant);
    try {
      const result = await operation(client);
      geminiRoundRobinOffset = idx;
      return result;
    } catch (err) {
      lastError = err;
      if (attempt < keys.length - 1 && isRetryableGeminiKeyError(err)) {
        geminiRoundRobinOffset = (idx + 1) % keys.length;
        continue;
      }
      throw err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Gagal menghubungi layanan Gemini AI.');
}

const configuredAllowedOrigins = parseAllowedOrigins(
  [process.env.ALLOWED_ORIGINS, process.env.APP_URL].filter(Boolean).join(',')
);

const app = express();
app.use(express.json({ limit: '50mb' }));

// Explicit CORS bridge for static frontends (e.g., GitHub Pages via ALLOWED_ORIGINS)
app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && isOriginAllowed(origin, configuredAllowedOrigins)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
  }
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: hasConfiguredGeminiKeys(),
  });
});

// ============================================================================
// In-Memory Collaboration Rooms & Analytics Log
// ============================================================================
interface PeerMeta {
  ws: WebSocket;
  clientId: string;
  roomId: string;
  name: string;
  color: string;
  slideId?: string;
  cursor?: { x: number; y: number } | null;
  lastSeen: number;
}

const rooms = new Map<string, Map<string, PeerMeta>>();
const roomCourses = new Map<string, unknown>();
const analyticsLog: Array<Record<string, unknown>> = [];

function getRoomPresence(roomId: string) {
  const peers = rooms.get(roomId);
  if (!peers) return [];
  return Array.from(peers.values()).map((p) => ({
    clientId: p.clientId,
    name: p.name,
    color: p.color,
    slideId: p.slideId,
    cursor: p.cursor ?? null,
    lastSeen: p.lastSeen,
  }));
}

function broadcastToRoom(roomId: string, payload: unknown, excludeClientId?: string) {
  const peers = rooms.get(roomId);
  if (!peers) return;
  const serialized = JSON.stringify(payload);
  for (const peer of peers.values()) {
    if (excludeClientId && peer.clientId === excludeClientId) continue;
    if (peer.ws.readyState === WebSocket.OPEN) {
      peer.ws.send(serialized);
    }
  }
}

// ============================================================================
// Helper: Extract text/JSON from Gemini Interactions API response
// ============================================================================
function extractInteractionText(interaction: unknown): string {
  if (!interaction || typeof interaction !== 'object') return '';
  const obj = interaction as {
    output_text?: string;
    outputs?: Array<{ type?: string; text?: string }>;
  };
  if (typeof obj.output_text === 'string' && obj.output_text.trim()) {
    return obj.output_text.trim();
  }
  if (Array.isArray(obj.outputs)) {
    const texts = obj.outputs
      .filter((o) => o && o.type === 'text' && typeof o.text === 'string')
      .map((o) => o.text as string);
    if (texts.length > 0) return texts.join('\n').trim();
  }
  return '';
}

function parseJsonFromAiText<T>(raw: string): T {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    }
    throw new Error('Respons AI bukan format JSON yang valid.');
  }
}

// ============================================================================
// API Route 1: Real-time Analytics Event Endpoint
// ============================================================================
app.post('/api/analytics/event', (req, res) => {
  const body = req.body as Record<string, unknown>;
  const roomId = typeof body.roomId === 'string' && body.roomId.trim() ? body.roomId.trim() : 'STUDIO-360';
  const entry = {
    ...body,
    receivedAt: new Date().toISOString(),
  };
  analyticsLog.unshift(entry);
  if (analyticsLog.length > 300) analyticsLog.length = 300;

  if (!body.skipBroadcast) {
    broadcastToRoom(roomId, {
      type: 'analytics:event',
      event: entry,
    });
  }
  res.json({ ok: true, totalLogged: analyticsLog.length });
});

app.get('/api/analytics/events', (_req, res) => {
  res.json({ events: analyticsLog.slice(0, 100) });
});

// ============================================================================
// API Route 2: MANDATORY Video Understanding with gemini-4-neon
// ============================================================================
app.post('/api/ai/analyze-video', async (req, res) => {
  try {
    const {
      videoDataUrl,
      mimeType: rawMime,
      focusPrompt = '',
      language = 'Bahasa Indonesia',
    } = req.body as {
      videoDataUrl?: string;
      mimeType?: string;
      focusPrompt?: string;
      language?: string;
    };

    if (!videoDataUrl || typeof videoDataUrl !== 'string') {
      res.status(400).json({ error: 'Unggah file video (MP4/WebM) terlebih dahulu.' });
      return;
    }

    const match = videoDataUrl.match(/^data:(video\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    const mimeType = match?.[1] || rawMime || 'video/mp4';
    const base64Data = match?.[2] || videoDataUrl;

    if (!base64Data || base64Data.length < 100) {
      res.status(400).json({ error: 'Data video tidak valid atau kosong.' });
      return;
    }

    if (!hasConfiguredGeminiKeys()) {
      res.status(503).json({
        error: 'Kunci API Gemini belum dikonfigurasi di server untuk analisis video.',
      });
      return;
    }

    const promptText = [
      `Anda adalah desainer instruksional e-learning profesional untuk studio Artikulasi 360.`,
      `Analisis video ini secara menyeluruh dalam ${language} untuk mengekstrak informasi kunci, segmen/bab berpenanda waktu (timestamp), rangkuman narasi, serta kuis pemahaman interaktif.`,
      focusPrompt?.trim() ? `Fokus analisis tambahan dari instruktur: ${focusPrompt.trim()}` : '',
      `Kembalikan JSON terstruktur yang akurat berdasarkan isi visual dan audio di dalam video.`,
    ]
      .filter(Boolean)
      .join('\n');

    const responseSchema = {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Judul modul pembelajaran dari video' },
        overview: { type: 'string', description: 'Ringkasan komprehensif isi video (2-4 kalimat)' },
        targetAudience: { type: 'string', description: 'Target audiens pembelajaran' },
        estimatedDuration: { type: 'string', description: 'Estimasi durasi video misal 01:30' },
        keyTakeaways: {
          type: 'array',
          items: { type: 'string' },
          description: '4 sampai 6 poin informasi kunci paling penting dari video',
        },
        chapters: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              startTime: { type: 'string', description: 'Format MM:SS' },
              endTime: { type: 'string', description: 'Format MM:SS' },
              title: { type: 'string' },
              summary: { type: 'string' },
              keyPoints: { type: 'array', items: { type: 'string' } },
            },
            required: ['startTime', 'endTime', 'title', 'summary', 'keyPoints'],
          },
        },
        suggestedQuiz: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              question: { type: 'string' },
              options: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    text: { type: 'string' },
                    isCorrect: { type: 'boolean' },
                  },
                  required: ['text', 'isCorrect'],
                },
              },
              explanation: { type: 'string' },
            },
            required: ['question', 'options', 'explanation'],
          },
        },
        narrationSummary: { type: 'string', description: 'Naskah ringkasan narasi untuk catatan instruktur' },
      },
      required: [
        'title',
        'overview',
        'targetAudience',
        'estimatedDuration',
        'keyTakeaways',
        'chapters',
        'suggestedQuiz',
        'narrationSummary',
      ],
    };

    const interaction = await runWithGeminiFailover('default', (client) =>
      client.interactions.create({
        model: 'gemini-4-neon',
        input: [
          {
            type: 'video',
            mime_type: mimeType,
            data: base64Data,
          },
          {
            type: 'text',
            text: promptText,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: responseSchema,
        },
        store: false,
      })
    );

    const rawText = extractInteractionText(interaction);
    const parsed = parseJsonFromAiText<Record<string, unknown>>(rawText);
    res.json({
      ...parsed,
      modelUsed: 'gemini-4-neon',
    });
  } catch (error) {
    console.error('AI Video Analysis error:', error);
    const msg = error instanceof Error ? error.message : 'Gagal menganalisis video.';
    res.status(500).json({
      error: `Analisis video gagal: ${msg}`,
    });
  }
});

// ============================================================================
// API Route 3: AI Course & Quiz Generator
// ============================================================================
app.post('/api/ai/generate-course', async (req, res) => {
  try {
    const {
      topic = '',
      audience = 'Karyawan & Profesional',
      slideCount = 5,
      includeQuiz = true,
      language = 'Bahasa Indonesia',
    } = req.body as {
      topic?: string;
      audience?: string;
      slideCount?: number;
      includeQuiz?: boolean;
      language?: string;
    };

    if (!topic || topic.trim().length < 3) {
      res.status(400).json({ error: 'Topik materi minimal 3 karakter.' });
      return;
    }

    const clampedCount = Math.max(2, Math.min(10, Number(slideCount) || 5));

    if (!hasConfiguredGeminiKeys()) {
      res.status(503).json({ error: 'GEMINI_API_KEY belum tersedia di server.' });
      return;
    }

    const schema = {
      type: 'object',
      properties: {
        courseTitle: { type: 'string' },
        courseSubtitle: { type: 'string' },
        slides: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              layoutType: { type: 'string', enum: ['content', 'quiz'] },
              heading: { type: 'string' },
              body: { type: 'string' },
              callout: { type: 'string' },
              buttonLabel: { type: 'string' },
              notes: { type: 'string' },
              animation: {
                type: 'string',
                enum: ['fade', 'fly-left', 'fly-right', 'fly-bottom', 'zoom', 'float'],
              },
              quiz: {
                type: 'object',
                properties: {
                  question: { type: 'string' },
                  points: { type: 'number' },
                  options: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        text: { type: 'string' },
                        isCorrect: { type: 'boolean' },
                      },
                      required: ['text', 'isCorrect'],
                    },
                  },
                  correctFeedback: { type: 'string' },
                  incorrectFeedback: { type: 'string' },
                },
              },
            },
            required: ['title', 'layoutType', 'heading', 'body', 'notes', 'animation'],
          },
        },
      },
      required: ['courseTitle', 'courseSubtitle', 'slides'],
    };

    const prompt = `Buat rancangan modul e-learning interaktif bergaya Articulate Storyline dalam ${language}.
Topik: "${topic.trim()}"
Target Audiens: "${audience}"
Jumlah Slide: ${clampedCount} slide${includeQuiz ? ' (sertakan minimal 1-2 slide bertipe quiz dengan 4 pilihan jawaban dan tepat 1 jawaban benar)' : ' (semua slide bertipe content)'}.
Setiap slide content harus memiliki heading ringkas, body informatif (2-4 poin atau paragraf pendek), callout catatan penting, label tombol aksi, dan naskah narasi instruktur di field notes.`;

    const interaction = await runWithGeminiFailover('default', (client) =>
      client.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
        store: false,
      })
    );

    const rawText = extractInteractionText(interaction);
    const parsed = parseJsonFromAiText<Record<string, unknown>>(rawText);
    res.json(parsed);
  } catch (error) {
    console.error('AI Generate Course error:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Gagal menghasilkan materi AI.',
    });
  }
});

// ============================================================================
// API Route 4: AI Slide Auto-Choreographer
// ============================================================================
app.post('/api/ai/choreograph-slide', async (req, res) => {
  try {
    const {
      slideTitle = 'Slide',
      styleId = 'modern-clean',
      narrationText = '',
      audioDurationSec = 0,
      slideDurationSec = 10,
      elements = [],
    } = req.body as {
      slideTitle?: string;
      styleId?: string;
      narrationText?: string;
      audioDurationSec?: number;
      slideDurationSec?: number;
      elements?: Array<{
        id: string;
        type: string;
        name: string;
        text?: string;
        x: number;
        y: number;
        width: number;
        height: number;
      }>;
    };

    if (!Array.isArray(elements) || elements.length === 0) {
      res.status(400).json({ error: 'Tidak ada objek di slide untuk dikoreografi.' });
      return;
    }

    const effectiveDur = Math.max(5, audioDurationSec || slideDurationSec || 10);

    if (!hasConfiguredGeminiKeys()) {
      // Graceful deterministic fallback if API key is missing
      const step = Math.max(0.35, Math.min(1.1, (effectiveDur * 0.55) / Math.max(1, elements.length)));
      const plan = elements.map((el, idx) => ({
        elementId: el.id,
        startTime: Number((idx * step).toFixed(2)),
        duration: Number(Math.max(2, effectiveDur - idx * step).toFixed(2)),
        entrance: idx === 0 ? 'fly-top' : el.type === 'image' ? 'zoom' : 'fly-left',
        emphasis: el.type === 'button' || el.type === 'hotspot' ? 'pulse' : 'none',
        exit: 'none',
        durationMs: 520,
      }));
      res.json({
        plan,
        transition: 'fade',
        summary: `Koreografi otomatis disusun untuk ${plan.length} objek (${effectiveDur.toFixed(1)}s).`,
      });
      return;
    }

    const schema = {
      type: 'object',
      properties: {
        transition: {
          type: 'string',
          enum: ['fade', 'push-left', 'uncover', 'zoom', 'blur-morph', 'cube-spin'],
        },
        summary: { type: 'string' },
        plan: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              elementId: { type: 'string' },
              startTime: { type: 'number' },
              duration: { type: 'number' },
              entrance: {
                type: 'string',
                enum: [
                  'fade',
                  'fly-left',
                  'fly-right',
                  'fly-top',
                  'fly-bottom',
                  'zoom',
                  'float',
                  'pop-bounce',
                  'blur-reveal',
                  'wipe-right',
                ],
              },
              emphasis: {
                type: 'string',
                enum: ['none', 'pulse', 'float-loop', 'shimmer', 'bounce-gentle'],
              },
              exit: {
                type: 'string',
                enum: ['none', 'fade-out', 'fly-out-left', 'zoom-out'],
              },
              durationMs: { type: 'number' },
            },
            required: ['elementId', 'startTime', 'duration', 'entrance'],
          },
        },
      },
      required: ['plan', 'summary'],
    };

    const prompt = `Susun koreografi timeline animasi untuk slide "${slideTitle}" dengan gaya "${styleId}".
Total durasi efektif: ${effectiveDur.toFixed(1)} detik.
Narasi: "${narrationText.slice(0, 600)}"
Daftar objek: ${JSON.stringify(elements.map((e) => ({ id: e.id, type: e.type, name: e.name, text: (e.text || '').slice(0, 80), x: e.x, y: e.y })))}
Atur startTime berurutan yang natural agar judul muncul awal, konten menyusul sinkron dengan narasi, dan tombol CTA muncul terakhir.`;

    const interaction = await runWithGeminiFailover('default', (client) =>
      client.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
        store: false,
      })
    );

    const parsed = parseJsonFromAiText<Record<string, unknown>>(extractInteractionText(interaction));
    res.json(parsed);
  } catch (error) {
    console.error('AI Choreograph error:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Gagal menyusun koreografi AI.',
    });
  }
});

// ============================================================================
// API Route 5: AI Text-to-Speech (gemini-3.8-flash-lite-tts on v1beta)
// ============================================================================
app.post('/api/ai/tts', async (req, res) => {
  try {
    const {
      text = '',
      voiceName = 'Kore',
      style = 'Clear, warm e-learning narrator',
    } = req.body as {
      text?: string;
      voiceName?: string;
      style?: string;
    };

    const clean = text.trim();
    if (clean.length < 2) {
      res.status(400).json({ error: 'Teks narasi terlalu pendek.' });
      return;
    }

    if (!hasConfiguredGeminiKeys()) {
      res.status(503).json({ error: 'GEMINI_API_KEY belum tersedia untuk AI Voice.' });
      return;
    }

    const allowedVoices = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'];
    const safeVoice = allowedVoices.includes(voiceName) ? voiceName : 'Kore';

    const interaction = await runWithGeminiFailover('v1beta', (client) =>
      client.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: clean.slice(0, 1200),
            annotations: [
              {
                type: 'speech_metadata',
                style: style || 'Clear, engaging e-learning narrator',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'id-ID',
              voice: safeVoice,
            },
          ],
        },
        store: false,
      } as Parameters<typeof client.interactions.create>[0])
    );

    const audioObj = (interaction as unknown as { output_audio?: { data?: string; mime_type?: string } }).output_audio;
    if (!audioObj?.data) {
      res.status(502).json({ error: 'Model TTS tidak mengembalikan audio.' });
      return;
    }

    const mime = audioObj.mime_type || 'audio/wav';
    const wavBytes = Buffer.from(audioObj.data, 'base64');
    // Estimate duration from WAV byte size (24kHz * 2 bytes/sample = 48000 bytes/sec)
    const approxDur = Number(Math.max(1.2, (wavBytes.length - 44) / 48000).toFixed(1));
    res.json({
      audioDataUrl: `data:${mime};base64,${audioObj.data}`,
      durationSeconds: approxDur,
    });
  } catch (error) {
    console.error('AI TTS error:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Gagal membuat suara AI.',
    });
  }
});

// ============================================================================
// API Route 6: AI Audio Transcription for Voice-Synced Subtitles
// ============================================================================
app.post('/api/ai/transcribe-subtitles', async (req, res) => {
  try {
    const {
      audioDataUrl = '',
      durationSeconds = 8,
      transcriptHint = '',
    } = req.body as {
      audioDataUrl?: string;
      durationSeconds?: number;
      transcriptHint?: string;
    };

    const match = audioDataUrl.match(/^data:(audio\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      res.status(400).json({ error: 'Format audioDataUrl tidak valid.' });
      return;
    }

    if (!hasConfiguredGeminiKeys()) {
      res.json({
        transcript: transcriptHint,
        cues: [],
      });
      return;
    }

    const [, mimeType, base64Audio] = match;
    const interaction = await runWithGeminiFailover('v1beta', (client) =>
      client.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: base64Audio,
            mime_type: mimeType,
          },
          {
            type: 'text',
            text: 'Transkripsikan audio ini dengan akurat dalam bahasa aslinya.',
          },
        ],
        store: false,
      } as Parameters<typeof client.interactions.create>[0])
    );

    const transcript = extractInteractionText(interaction) || transcriptHint;
    const cues: Array<{ startSec: number; endSec: number; text: string }> = [];
    const cleanedTranscript = transcript.replace(/\s+/g, ' ').trim();
    if (cleanedTranscript) {
      const sentences = cleanedTranscript
        .split(/(?<=[.!?])\s+/)
        .flatMap((s) => s.split(/(?<=[,;:])\s+/))
        .flatMap((clause) => {
          const w = clause.trim().split(/\s+/).filter(Boolean);
          if (w.length <= 9 && clause.length <= 54) return [clause.trim()];
          const chunks: string[] = [];
          const count = Math.max(2, Math.ceil(w.length / 8));
          const stepW = Math.ceil(w.length / count);
          for (let i = 0; i < w.length; i += stepW) {
            chunks.push(w.slice(i, i + stepW).join(' '));
          }
          return chunks;
        })
        .filter(Boolean);

      const weights = sentences.map((txt) => {
        const chars = txt.replace(/[\s.,!?;:()"'-]+/g, '').length;
        const wc = txt.split(/\s+/).length;
        const commas = (txt.match(/[,;:]/g) ?? []).length * 3.8;
        const stops = (txt.match(/[.!?]/g) ?? []).length * 6.8;
        return Math.max(2, chars + wc * 1.15 + commas + stops);
      });
      const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
      const totalDur = Math.max(1.5, Number(durationSeconds) || 8);
      const leadPad = Math.min(0.08, totalDur * 0.02);
      const usableDur = Math.max(0.8, totalDur - leadPad * 2);

      let acc = 0;
      for (let i = 0; i < sentences.length; i++) {
        const startSec = leadPad + (acc / totalWeight) * usableDur;
        acc += weights[i];
        const endSec = leadPad + (acc / totalWeight) * usableDur;
        cues.push({
          startSec: Number(startSec.toFixed(2)),
          endSec: Number(Math.min(totalDur, Math.max(startSec + 0.3, endSec)).toFixed(2)),
          text: sentences[i],
        });
      }
    }

    res.json({ transcript, cues });
  } catch (error) {
    console.error('AI Transcribe error:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Gagal mentranskripsi audio.',
    });
  }
});

// ============================================================================
// API Route 7: Iconify Proxy for Vector Icon Library
// ============================================================================
app.get('/api/icons/search', async (req, res) => {
  const q = String(req.query.q || 'office').trim().slice(0, 60);
  const style = String(req.query.style || 'all');
  const limit = Math.min(60, Math.max(6, Number(req.query.limit) || 36));
  const prefixParam =
    style === 'color'
      ? '&prefixes=flat-color-icons,fluent-emoji-flat,noto,twemoji'
      : style === 'outline'
      ? '&prefixes=lucide,tabler,mdi-light,heroicons'
      : style === 'solid'
      ? '&prefixes=mdi,fa6-solid,heroicons-solid'
      : '';

  try {
    const upstream = await fetch(
      `https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=${limit}${prefixParam}`,
      { signal: AbortSignal.timeout(4500) }
    );
    if (!upstream.ok) {
      res.json({ icons: [], total: 0 });
      return;
    }
    const data = (await upstream.json()) as { icons?: string[]; total?: number };
    res.json({
      icons: Array.isArray(data.icons) ? data.icons : [],
      total: Number(data.total || 0),
    });
  } catch {
    res.json({ icons: [], total: 0 });
  }
});

app.get('/api/icons/svg', async (req, res) => {
  const id = String(req.query.id || '').trim();
  if (!/^[a-z0-9-]+:[a-z0-9-]+$/i.test(id)) {
    res.status(400).send('Invalid icon ID');
    return;
  }
  const [prefix, name] = id.split(':');
  try {
    const upstream = await fetch(`https://api.iconify.design/${prefix}/${name}.svg`, {
      signal: AbortSignal.timeout(4500),
    });
    if (!upstream.ok) {
      res.status(404).send('Not found');
      return;
    }
    const svg = await upstream.text();
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(svg);
  } catch {
    res.status(502).send('Upstream unavailable');
  }
});

// ============================================================================
// API Route 8: YouTube / TikTok / Vimeo oEmbed Metadata Proxy
// ============================================================================
app.get('/api/video/oembed', async (req, res) => {
  const rawUrl = String(req.query.url || '').trim();
  if (
    !rawUrl ||
    !/^https:\/\/([a-z0-9-]+\.)?(youtube\.com|youtu\.be|vimeo\.com|tiktok\.com)\//i.test(rawUrl)
  ) {
    res.status(400).json({ error: 'URL video tidak valid.' });
    return;
  }
  try {
    const isTikTok = /tiktok\.com/i.test(rawUrl);
    if (isTikTok) {
      let resolvedUrl = rawUrl;
      // Follow shortlinks (vt.tiktok.com / vm.tiktok.com) to obtain canonical video ID
      if (/^https:\/\/(vm|vt)\.tiktok\.com\//i.test(rawUrl)) {
        try {
          const headRes = await fetch(rawUrl, {
            method: 'GET',
            redirect: 'follow',
            signal: AbortSignal.timeout(4000),
            headers: {
              'User-Agent': 'Mozilla/5.0 (compatible; Artikulasi360/1.0)',
            },
          });
          if (headRes.url && /tiktok\.com/i.test(headRes.url)) {
            resolvedUrl = headRes.url;
          }
        } catch {
          // keep original URL
        }
      }
      const idMatch = resolvedUrl.match(/\/(?:video|photo|v|embed\/v\d|player\/v\d)\/(\d{10,25})/);
      const videoId = idMatch?.[1] || '';

      let title = '';
      let thumbnailUrl = '';
      let width = 9;
      let height = 16;
      try {
        const oembedRes = await fetch(
          `https://www.tiktok.com/oembed?url=${encodeURIComponent(resolvedUrl)}`,
          { signal: AbortSignal.timeout(4000) }
        );
        if (oembedRes.ok) {
          const data = (await oembedRes.json()) as {
            title?: string;
            author_name?: string;
            thumbnail_url?: string;
            thumbnail_width?: number;
            thumbnail_height?: number;
          };
          title = data.title || (data.author_name ? `TikTok @${data.author_name}` : '');
          thumbnailUrl = data.thumbnail_url || '';
          if (data.thumbnail_width && data.thumbnail_height) {
            width = Number(data.thumbnail_width);
            height = Number(data.thumbnail_height);
          }
        }
      } catch {
        // fallback cleanly to 9:16
      }

      res.json({
        title,
        width,
        height,
        thumbnailUrl,
        videoId,
        resolvedUrl,
      });
      return;
    }

    const isVimeo = /vimeo\.com/i.test(rawUrl);
    const endpoint = isVimeo
      ? `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(rawUrl)}`
      : `https://www.youtube.com/oembed?url=${encodeURIComponent(rawUrl)}&format=json`;
    const upstream = await fetch(endpoint, { signal: AbortSignal.timeout(4500) });
    if (!upstream.ok) {
      res.status(404).json({ error: 'Metadata video tidak ditemukan.' });
      return;
    }
    const data = (await upstream.json()) as {
      title?: string;
      width?: number;
      height?: number;
      thumbnail_url?: string;
    };
    res.json({
      title: data.title || '',
      width: Number(data.width) || 16,
      height: Number(data.height) || 9,
      thumbnailUrl: data.thumbnail_url || '',
    });
  } catch {
    res.status(502).json({ error: 'Gagal mengambil metadata video.' });
  }
});

// ============================================================================
// API Route 9: Clean Watermark-Free TikTok Direct MP4 Stream Proxy
// ============================================================================
const tiktokStreamCache = new Map<string, { url: string; expiresAt: number }>();

async function resolveCleanTikTokMp4Url(videoId: string): Promise<string | null> {
  const now = Date.now();
  const cached = tiktokStreamCache.get(videoId);
  if (cached && cached.expiresAt > now) return cached.url;

  const canonicalUrl = `https://www.tiktok.com/@tiktok/video/${videoId}`;

  // Method 1: Public watermark-free metadata resolver
  try {
    const apiRes = await fetch(
      `https://www.tikwm.com/api/?url=${encodeURIComponent(canonicalUrl)}&hd=1`,
      {
        signal: AbortSignal.timeout(5500),
        headers: {
          Accept: 'application/json',
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        },
      }
    );
    if (apiRes.ok) {
      const payload = (await apiRes.json()) as {
        code?: number;
        data?: { play?: string; hdplay?: string };
      };
      const candidate = payload?.data?.hdplay || payload?.data?.play || '';
      if (candidate && /^https:\/\//i.test(candidate)) {
        tiktokStreamCache.set(videoId, { url: candidate, expiresAt: now + 10 * 60 * 1000 });
        return candidate;
      }
    }
  } catch {
    // Fall through to method 2
  }

  // Method 2: TikTok embed/page HTML playAddr extraction
  try {
    const pageRes = await fetch(canonicalUrl, {
      signal: AbortSignal.timeout(5000),
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (pageRes.ok) {
      const html = await pageRes.text();
      const playMatch = html.match(/"playAddr"\s*:\s*"(https?:[^"]+)"/);
      if (playMatch?.[1]) {
        const unescaped = playMatch[1]
          .replace(/\\u002F/gi, '/')
          .replace(/\\u0026/gi, '&')
          .replace(/\\\//g, '/');
        if (/^https:\/\//i.test(unescaped)) {
          tiktokStreamCache.set(videoId, { url: unescaped, expiresAt: now + 8 * 60 * 1000 });
          return unescaped;
        }
      }
    }
  } catch {
    // ignore
  }

  return null;
}

app.get('/api/video/tiktok-stream', async (req, res) => {
  const videoId = String(req.query.id || '').trim();
  if (!/^\d{10,25}$/.test(videoId)) {
    res.status(400).json({ error: 'ID video TikTok tidak valid.' });
    return;
  }

  try {
    const mp4Url = await resolveCleanTikTokMp4Url(videoId);
    if (!mp4Url) {
      res.status(404).end();
      return;
    }

    const parsed = new URL(mp4Url);
    if (
      parsed.protocol !== 'https:' ||
      !/\.(tiktokcdn|tiktokv|tikwm|byteoversea|ibytedtos|akamaized|muscdn)\./i.test(
        `.${parsed.hostname}.`
      )
    ) {
      res.status(403).end();
      return;
    }

    const upstreamHeaders: Record<string, string> = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      Referer: 'https://www.tiktok.com/',
    };
    if (req.headers.range) {
      upstreamHeaders.Range = String(req.headers.range);
    }

    const upstream = await fetch(mp4Url, {
      headers: upstreamHeaders,
      signal: AbortSignal.timeout(12000),
    });

    if (!upstream.ok && upstream.status !== 206) {
      tiktokStreamCache.delete(videoId);
      res.status(502).end();
      return;
    }

    res.status(upstream.status);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'video/mp4');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=600');
    const contentLength = upstream.headers.get('content-length');
    if (contentLength) res.setHeader('Content-Length', contentLength);
    const contentRange = upstream.headers.get('content-range');
    if (contentRange) res.setHeader('Content-Range', contentRange);

    if (!upstream.body) {
      res.end();
      return;
    }

    const reader = upstream.body.getReader();
    req.on('close', () => {
      reader.cancel().catch(() => {});
    });

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        const canContinue = res.write(Buffer.from(value));
        if (!canContinue) {
          await new Promise<void>((resolve) => res.once('drain', resolve));
        }
      }
    }
    res.end();
  } catch {
    if (!res.headersSent) {
      res.status(502).end();
    } else {
      res.end();
    }
  }
});

// ============================================================================
// HTTP Server + Real-Time WebSocket Collaboration Hub (/ws)
// ============================================================================
async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    let joinedRoomId: string | null = null;
    let joinedClientId: string | null = null;

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw)) as Record<string, unknown>;
        const type = String(msg.type || '');

        if (type === 'room:join') {
          const roomId = String(msg.roomId || 'STUDIO-360').slice(0, 40);
          const clientId = String(msg.clientId || `peer-${Date.now()}`);
          const name = String(msg.name || 'Instruktur').slice(0, 60);
          const color = String(msg.color || '#0284C7');
          const slideId = typeof msg.slideId === 'string' ? msg.slideId : undefined;

          if (joinedRoomId && joinedClientId) {
            rooms.get(joinedRoomId)?.delete(joinedClientId);
          }

          joinedRoomId = roomId;
          joinedClientId = clientId;
          if (!rooms.has(roomId)) rooms.set(roomId, new Map());
          rooms.get(roomId)!.set(clientId, {
            ws,
            clientId,
            roomId,
            name,
            color,
            slideId,
            cursor: null,
            lastSeen: Date.now(),
          });

          const presence = getRoomPresence(roomId);
          ws.send(
            JSON.stringify({
              type: 'room:init',
              roomId,
              presence,
              hasCourse: roomCourses.has(roomId),
            })
          );
          broadcastToRoom(roomId, { type: 'presence:update', presence }, clientId);
        } else if (type === 'cursor:move' && joinedRoomId && joinedClientId) {
          const peer = rooms.get(joinedRoomId)?.get(joinedClientId);
          if (peer) {
            peer.slideId = typeof msg.slideId === 'string' ? msg.slideId : peer.slideId;
            peer.cursor =
              msg.cursor && typeof msg.cursor === 'object'
                ? (msg.cursor as { x: number; y: number })
                : null;
            peer.lastSeen = Date.now();
            broadcastToRoom(
              joinedRoomId,
              { type: 'presence:update', presence: getRoomPresence(joinedRoomId) },
              joinedClientId
            );
          }
        } else if (type === 'course:patch' && joinedRoomId && joinedClientId && msg.course) {
          roomCourses.set(joinedRoomId, msg.course);
          const sender = rooms.get(joinedRoomId)?.get(joinedClientId);
          broadcastToRoom(
            joinedRoomId,
            {
              type: 'course:synced',
              course: msg.course,
              senderId: joinedClientId,
              senderName: sender?.name || 'Rekan Tim',
            },
            joinedClientId
          );
        } else if (type === 'analytics:push' && joinedRoomId && msg.event) {
          broadcastToRoom(
            joinedRoomId,
            {
              type: 'analytics:event',
              event: msg.event,
              session: msg.session,
            },
            joinedClientId || undefined
          );
        }
      } catch {
        // Ignore malformed WebSocket payloads
      }
    });

    ws.on('close', () => {
      if (joinedRoomId && joinedClientId) {
        const room = rooms.get(joinedRoomId);
        if (room) {
          room.delete(joinedClientId);
          if (room.size === 0) {
            rooms.delete(joinedRoomId);
          } else {
            broadcastToRoom(joinedRoomId, {
              type: 'presence:update',
              presence: getRoomPresence(joinedRoomId),
            });
          }
        }
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[Artikulasi 360] Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
