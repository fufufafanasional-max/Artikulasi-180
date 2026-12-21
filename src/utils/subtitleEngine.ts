import { CaptionAnimationStyle, CaptionCue, CaptionVisualStyle } from '../types/course';

export const DEFAULT_CAPTION_VISUAL_STYLE: CaptionVisualStyle = 'clean-dark';

export const CAPTION_ANIMATION_OPTIONS: {
  id: CaptionAnimationStyle;
  label: string;
  description: string;
}[] = [
  { id: 'karaoke-pop', label: 'Karaoke Sorot Kata', description: 'Menyorot setiap kata sinkron dengan tempo suara' },
  { id: 'slide-up', label: 'Slide Up Halus', description: 'Muncul naik lembut saat kalimat berganti' },
  { id: 'blur-reveal', label: 'Blur Reveal', description: 'Transisi fokus sinematik' },
  { id: 'pop-scale', label: 'Pop Scale', description: 'Skala memantul ringan' },
  { id: 'typewriter', label: 'Typewriter Wipe', description: 'Muncul dari kiri ke kanan' },
  { id: 'kinetic-wave', label: 'Kinetic Wave', description: 'Gelombang animasi per kata' },
  { id: 'glass-shimmer', label: 'Glass Shimmer', description: 'Kilau cahaya melintasi subtitle' },
];

export const CAPTION_VISUAL_STYLE_OPTIONS: {
  id: CaptionVisualStyle;
  label: string;
  description: string;
  cssClass: string;
  previewBg: string;
  previewText: string;
  previewBorder: string;
}[] = [
  {
    id: 'clean-dark',
    label: 'Sinematik Gelap',
    description: 'Kaca gelap kontras tinggi dengan bayangan halus',
    cssClass: 'cc-theme-clean-dark',
    previewBg: 'rgba(15, 23, 42, 0.88)',
    previewText: '#F8FAFC',
    previewBorder: 'rgba(148, 163, 184, 0.28)',
  },
  {
    id: 'glass',
    label: 'Kaca Modern',
    description: 'Efek kaca buram elegan (backdrop blur)',
    cssClass: 'cc-theme-glass',
    previewBg: 'rgba(15, 23, 42, 0.65)',
    previewText: '#FFFFFF',
    previewBorder: 'rgba(255, 255, 255, 0.25)',
  },
  {
    id: 'light-card',
    label: 'Kartu Terang',
    description: 'Kartu putih modern cocok untuk slide bernuansa terang',
    cssClass: 'cc-theme-light-card',
    previewBg: 'rgba(255, 255, 255, 0.96)',
    previewText: '#0F172A',
    previewBorder: '#CBD5E1',
  },
  {
    id: 'accent-strip',
    label: 'Korporat Biru',
    description: 'Nuansa korporat profesional dengan garis tepi biru',
    cssClass: 'cc-theme-accent-strip',
    previewBg: 'rgba(15, 23, 42, 0.92)',
    previewText: '#E0F2FE',
    previewBorder: '#0284C7',
  },
  {
    id: 'broadcast-classic',
    label: 'Broadcast Kuning',
    description: 'Gaya siaran klasik dengan sorotan kuning cerah',
    cssClass: 'cc-theme-broadcast-classic',
    previewBg: 'rgba(9, 9, 11, 0.9)',
    previewText: '#FDE047',
    previewBorder: 'rgba(250, 204, 21, 0.35)',
  },
  {
    id: 'minimal-shadow',
    label: 'Teks Bayangan',
    description: 'Teks bersih tanpa kotak latar dengan drop shadow tajam',
    cssClass: 'cc-theme-minimal-shadow',
    previewBg: 'transparent',
    previewText: '#FFFFFF',
    previewBorder: 'transparent',
  },
];

export function resolveCaptionVisualStyleClass(style?: CaptionVisualStyle): string {
  return (
    CAPTION_VISUAL_STYLE_OPTIONS.find((s) => s.id === style)?.cssClass ??
    'cc-theme-clean-dark'
  );
}

/**
 * Estimates spoken duration weight of a word or phrase based on vowel/character count
 * plus natural punctuation breathing pauses (commas, periods, question/exclamation marks).
 */
export function computeSpokenWeight(text: string): number {
  const clean = text.trim();
  if (!clean) return 0;
  // Spoken characters (letters & digits carry primary articulation duration)
  const coreChars = clean.replace(/[\s.,!?;:()"'—–-]+/g, '').length;
  const wordCount = clean.split(/\s+/).filter(Boolean).length;
  const commaPauses = (clean.match(/[,;:—–]/g) ?? []).length * 3.8;
  const sentencePauses = (clean.match(/[.!?]/g) ?? []).length * 6.8;
  return Math.max(2, coreChars + wordCount * 1.15 + commaPauses + sentencePauses);
}

/**
 * Splits a transcript into natural subtitle phrases respecting punctuation boundaries
 * and optimal readable length (maxChars / maxWords).
 */
export function splitTranscriptIntoNaturalPhrases(
  transcript: string,
  maxChars = 54,
  maxWords = 9
): string[] {
  const normalized = transcript
    .replace(/\[jeda(?:\s+\d+(?:\.\d+)?\s*dtk)?\]/gi, ' . ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return [];

  // 1. Split primarily on sentence boundaries, then softly on clause pauses if long
  const rawSentences = normalized
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s && s !== '.');

  const phrases: string[] = [];
  for (const sentence of rawSentences) {
    const words = sentence.split(/\s+/).filter(Boolean);
    if (words.length <= maxWords && sentence.length <= maxChars) {
      phrases.push(sentence);
      continue;
    }

    // Try splitting on comma/semicolon/colon clauses first
    const clauses = sentence
      .split(/(?<=[,;:])\s+/)
      .map((c) => c.trim())
      .filter(Boolean);

    for (const clause of clauses) {
      const cWords = clause.split(/\s+/).filter(Boolean);
      if (cWords.length <= maxWords && clause.length <= maxChars) {
        phrases.push(clause);
        continue;
      }
      // Split long clause into balanced chunks so we never leave a 1-word orphan
      const chunkCount = Math.max(
        2,
        Math.ceil(Math.max(cWords.length / maxWords, clause.length / maxChars))
      );
      const targetWords = Math.ceil(cWords.length / chunkCount);
      for (let i = 0; i < cWords.length; i += targetWords) {
        const piece = cWords.slice(i, i + targetWords).join(' ').trim();
        if (piece) phrases.push(piece);
      }
    }
  }

  return phrases;
}

export function normalizeAndBalanceCaptionCues(
  rawCues: Array<{ startSec: number; endSec: number; text: string }>,
  totalDurationSec: number,
  startOffsetSec = 0
): CaptionCue[] {
  const cleaned = rawCues
    .filter((c) => c.text && c.text.trim().length > 0)
    .sort((a, b) => a.startSec - b.startSec);
  if (cleaned.length === 0) return [];

  const totalDur = Math.max(0.6, totalDurationSec);
  const result: CaptionCue[] = [];

  for (let idx = 0; idx < cleaned.length; idx++) {
    const c = cleaned[idx];
    const prevEnd = idx > 0 ? result[idx - 1].endSec - startOffsetSec : 0;
    const rawStart = Math.max(prevEnd, Math.min(totalDur - 0.25, c.startSec));
    const nextStart =
      idx < cleaned.length - 1
        ? Math.max(rawStart + 0.3, Math.min(totalDur, cleaned[idx + 1].startSec))
        : totalDur;
    const rawEnd = Math.max(rawStart + 0.28, Math.min(nextStart, c.endSec));

    result.push({
      id: `cap-${Date.now().toString(36)}-${idx}`,
      startSec: Number((startOffsetSec + rawStart).toFixed(2)),
      endSec: Number((startOffsetSec + rawEnd).toFixed(2)),
      text: c.text.trim(),
    });
  }

  return result;
}

/**
 * Analyzes real audio energy (RMS Voice Activity Detection) via Web Audio API
 * to find actual speech onset, speech-active intervals, and natural pauses.
 * Falls back gracefully to a tight trimmed speech span when running outside a browser.
 */
export async function detectSpeechSegmentsFromAudioSrc(
  src: string,
  durationSec: number
): Promise<Array<{ startSec: number; endSec: number }>> {
  const fallbackDur = Math.max(1, durationSec || 6);
  const fallbackSpan = [{ startSec: 0.04, endSec: Math.max(0.5, fallbackDur - 0.04) }];

  if (typeof window === 'undefined' || !src) {
    return fallbackSpan;
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return fallbackSpan;

  let ctx: AudioContext | null = null;
  try {
    let arrayBuffer: ArrayBuffer;
    if (src.startsWith('data:audio/')) {
      const commaIdx = src.indexOf(',');
      if (commaIdx < 0) return fallbackSpan;
      const b64 = src.slice(commaIdx + 1);
      const binStr = atob(b64);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) {
        bytes[i] = binStr.charCodeAt(i);
      }
      arrayBuffer = bytes.buffer;
    } else {
      const resp = await fetch(src);
      if (!resp.ok) return fallbackSpan;
      arrayBuffer = await resp.arrayBuffer();
    }

    ctx = new AudioCtx();
    const audioBuf = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const channelData = audioBuf.getChannelData(0);
    const sampleRate = audioBuf.sampleRate;
    const realDur = audioBuf.duration || fallbackDur;

    // 40ms RMS energy windows
    const frameSize = Math.max(256, Math.floor(sampleRate * 0.04));
    const frameCount = Math.floor(channelData.length / frameSize);
    if (frameCount < 3) {
      return [{ startSec: 0.03, endSec: Math.max(0.5, realDur - 0.03) }];
    }

    const rmsList: number[] = new Array(frameCount);
    let maxRms = 0;
    for (let f = 0; f < frameCount; f++) {
      let sumSq = 0;
      const offset = f * frameSize;
      for (let j = 0; j < frameSize; j++) {
        const s = channelData[offset + j];
        sumSq += s * s;
      }
      const rms = Math.sqrt(sumSq / frameSize);
      rmsList[f] = rms;
      if (rms > maxRms) maxRms = rms;
    }

    if (maxRms < 0.002) {
      return [{ startSec: 0.04, endSec: Math.max(0.5, realDur - 0.04) }];
    }

    // Dynamic threshold relative to peak speech energy (ignores background noise floor)
    const threshold = Math.max(0.008, maxRms * 0.075);
    const frameSec = frameSize / sampleRate;
    const minPauseFrames = Math.max(5, Math.round(0.24 / frameSec)); // >= 240ms pause separates speech islands

    // Find raw active speech regions
    const rawRegions: Array<{ startF: number; endF: number }> = [];
    let inSpeech = false;
    let regionStart = 0;
    let silentRun = 0;

    for (let f = 0; f < frameCount; f++) {
      const active = rmsList[f] >= threshold;
      if (active) {
        if (!inSpeech) {
          inSpeech = true;
          regionStart = f;
        }
        silentRun = 0;
      } else if (inSpeech) {
        silentRun++;
        if (silentRun >= minPauseFrames) {
          const regionEnd = f - silentRun + 1;
          if (regionEnd > regionStart) {
            rawRegions.push({ startF: regionStart, endF: regionEnd });
          }
          inSpeech = false;
          silentRun = 0;
        }
      }
    }
    if (inSpeech) {
      const regionEnd = Math.max(regionStart + 1, frameCount - silentRun);
      rawRegions.push({ startF: regionStart, endF: regionEnd });
    }

    const segments = rawRegions
      .map((r) => ({
        startSec: Number(Math.max(0, r.startF * frameSec - 0.03).toFixed(2)),
        endSec: Number(Math.min(realDur, r.endF * frameSec + 0.05).toFixed(2)),
      }))
      .filter((s) => s.endSec - s.startSec >= 0.18);

    return segments.length > 0
      ? segments
      : [{ startSec: 0.04, endSec: Math.max(0.5, realDur - 0.04) }];
  } catch {
    return fallbackSpan;
  } finally {
    if (ctx) {
      ctx.close().catch(() => {});
    }
  }
}

/**
 * Maps a transcript onto actual speech-active audio intervals (skipping silence gaps!)
 * using spoken character + punctuation pause weights so subtitle tempo matches the AI voice.
 */
export function alignTranscriptToSpeechSegments(
  transcript: string,
  durationSec: number,
  segments: Array<{ startSec: number; endSec: number }>,
  startOffsetSec = 0
): CaptionCue[] {
  const phrases = splitTranscriptIntoNaturalPhrases(transcript, 54, 9);
  if (phrases.length === 0) return [];

  const totalDur = Math.max(1, durationSec);
  const validSegs = (segments.length > 0
    ? segments
    : [{ startSec: 0.04, endSec: Math.max(0.5, totalDur - 0.04) }]
  )
    .map((s) => ({
      startSec: Math.max(0, Math.min(totalDur, s.startSec)),
      endSec: Math.max(0, Math.min(totalDur, s.endSec)),
    }))
    .filter((s) => s.endSec - s.startSec >= 0.12)
    .sort((a, b) => a.startSec - b.startSec);

  const segs =
    validSegs.length > 0
      ? validSegs
      : [{ startSec: 0.04, endSec: Math.max(0.5, totalDur - 0.04) }];

  // Build cumulative active-speech timeline so silence gaps are skipped automatically
  const totalSpeechSec = segs.reduce((sum, s) => sum + (s.endSec - s.startSec), 0);
  const mapSpeechOffsetToAudioSec = (speechOffset: number): number => {
    const clamped = Math.max(0, Math.min(totalSpeechSec, speechOffset));
    let acc = 0;
    for (let i = 0; i < segs.length; i++) {
      const segDur = segs[i].endSec - segs[i].startSec;
      if (clamped <= acc + segDur + 0.0001 || i === segs.length - 1) {
        return segs[i].startSec + Math.min(segDur, Math.max(0, clamped - acc));
      }
      acc += segDur;
    }
    return segs[segs.length - 1].endSec;
  };

  const weights = phrases.map((p) => computeSpokenWeight(p));
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;

  let cursorWeight = 0;
  const rawCues: Array<{ startSec: number; endSec: number; text: string }> = [];

  for (let i = 0; i < phrases.length; i++) {
    const w = weights[i];
    const startSpeech = (cursorWeight / totalWeight) * totalSpeechSec;
    cursorWeight += w;
    const endSpeech = (cursorWeight / totalWeight) * totalSpeechSec;

    const startAudio = mapSpeechOffsetToAudioSec(startSpeech);
    const endAudio = mapSpeechOffsetToAudioSec(endSpeech);
    rawCues.push({
      startSec: startAudio,
      endSec: Math.max(startAudio + 0.35, endAudio),
      text: phrases[i],
    });
  }

  return normalizeAndBalanceCaptionCues(rawCues, totalDur, startOffsetSec);
}

/**
 * Computes active karaoke word index weighted by each word's spoken length & punctuation pause
 * so the highlight glides in sync with natural speech rhythm rather than jumping evenly.
 */
export function computeKaraokeWordIndex(cue: CaptionCue, currentTimeSec: number): number {
  const words = cue.text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return 0;

  const span = Math.max(0.2, cue.endSec - cue.startSec);
  const progress = Math.max(0, Math.min(0.999, (currentTimeSec - cue.startSec) / span));

  const wordWeights = words.map((w) => computeSpokenWeight(w));
  const totalW = wordWeights.reduce((a, b) => a + b, 0) || words.length;
  const targetW = progress * totalW;

  let acc = 0;
  for (let i = 0; i < words.length; i++) {
    acc += wordWeights[i];
    if (targetW < acc) return i;
  }
  return words.length - 1;
}

export function getSingleLineCaptionWindow(
  cue: CaptionCue,
  currentTimeSec: number,
  maxChars = 54,
  maxWords = 9
): CaptionCue {
  const words = cue.text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords && cue.text.length <= maxChars) {
    return cue;
  }

  // Split cue into balanced readable chunks weighted by spoken duration
  const chunks: string[] = [];
  let buf: string[] = [];
  for (const w of words) {
    const candidate = [...buf, w].join(' ');
    if (buf.length > 0 && (buf.length >= maxWords || candidate.length > maxChars)) {
      chunks.push(buf.join(' '));
      buf = [w];
    } else {
      buf.push(w);
    }
  }
  if (buf.length > 0) chunks.push(buf.join(' '));

  const span = Math.max(0.2, cue.endSec - cue.startSec);
  const chunkWeights = chunks.map((ch) => computeSpokenWeight(ch));
  const totalW = chunkWeights.reduce((a, b) => a + b, 0) || chunks.length;

  const elapsed = Math.max(0, Math.min(span - 0.001, currentTimeSec - cue.startSec));
  let accTime = 0;
  for (let i = 0; i < chunks.length; i++) {
    const chDur = (chunkWeights[i] / totalW) * span;
    if (elapsed < accTime + chDur || i === chunks.length - 1) {
      return {
        id: `${cue.id}-chunk-${i}`,
        startSec: Number((cue.startSec + accTime).toFixed(2)),
        endSec: Number((cue.startSec + accTime + chDur).toFixed(2)),
        text: chunks[i],
      };
    }
    accTime += chDur;
  }

  return cue;
}

export function shiftCaptionCuesByOffset(
  cues: CaptionCue[],
  deltaSec: number,
  maxDurationSec?: number
): CaptionCue[] {
  return cues.map((c) => {
    const span = Math.max(0.3, c.endSec - c.startSec);
    const nextStart = Math.max(0, Number((c.startSec + deltaSec).toFixed(2)));
    const rawEnd = Number((nextStart + span).toFixed(2));
    const nextEnd =
      typeof maxDurationSec === 'number' && maxDurationSec > 0
        ? Math.min(maxDurationSec, Math.max(nextStart + 0.25, rawEnd))
        : rawEnd;
    return { ...c, startSec: nextStart, endSec: nextEnd };
  });
}
