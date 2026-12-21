import { SlideAudio } from '../types/course';

/**
 * Downsamples raw PCM float samples into normalized visual waveform peaks [0.06 .. 1].
 */
export function computeWaveformPeaksFromSamples(
  samples: ArrayLike<number>,
  barCount = 64
): number[] {
  const count = Math.max(8, Math.min(256, Math.round(barCount)));
  if (!samples || samples.length === 0) {
    return Array.from({ length: count }, () => 0.15);
  }
  const blockSize = Math.max(1, Math.floor(samples.length / count));
  const rawPeaks: number[] = [];
  let maxPeak = 0.001;

  for (let i = 0; i < count; i++) {
    const start = i * blockSize;
    const end = Math.min(samples.length, start + blockSize);
    let peak = 0;
    const step = Math.max(1, Math.floor((end - start) / 64));
    for (let j = start; j < end; j += step) {
      const amp = Math.abs(samples[j] || 0);
      if (amp > peak) peak = amp;
    }
    rawPeaks.push(peak);
    if (peak > maxPeak) maxPeak = peak;
  }

  return rawPeaks.map((p) => {
    const norm = p / maxPeak;
    return Math.round(Math.max(0.08, Math.min(1, norm)) * 1000) / 1000;
  });
}

/**
 * Generates deterministic decorative waveform fallback when an external audio URL blocks CORS decoding.
 */
export function generateDeterministicFallbackPeaks(seedKey: string, barCount = 64): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seedKey.length; i++) {
    hash ^= seedKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const count = Math.max(8, Math.min(256, Math.round(barCount)));
  const peaks: number[] = [];
  for (let i = 0; i < count; i++) {
    hash = Math.imul(hash ^ (i * 37), 1664525) + 1013904223;
    const rnd = ((hash >>> 0) % 1000) / 1000;
    const envelope = Math.sin((i / Math.max(1, count - 1)) * Math.PI);
    const val = 0.18 + (0.25 + 0.57 * rnd) * (0.45 + 0.55 * envelope);
    peaks.push(Math.round(Math.min(1, Math.max(0.1, val)) * 1000) / 1000);
  }
  return peaks;
}

const waveformCache = new Map<string, { peaks: number[]; durationSec: number }>();

/**
 * Decodes an audio source URL/dataURI into normalized waveform peak bars + exact duration.
 */
export async function decodeAudioWaveformPeaks(
  src: string,
  barCount = 64
): Promise<{ peaks: number[]; durationSec: number }> {
  const cacheKey = `${src.slice(0, 120)}::${src.length}::${barCount}`;
  const cached = waveformCache.get(cacheKey);
  if (cached) return cached;

  try {
    const AudioCtx =
      typeof window !== 'undefined'
        ? window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        : undefined;
    if (!AudioCtx) {
      return { peaks: generateDeterministicFallbackPeaks(src, barCount), durationSec: 0 };
    }
    const resp = await fetch(src);
    if (!resp.ok) {
      return { peaks: generateDeterministicFallbackPeaks(src, barCount), durationSec: 0 };
    }
    const arrayBuffer = await resp.arrayBuffer();
    const ctx = new AudioCtx();
    try {
      const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      const ch0 = decoded.getChannelData(0);
      const peaks = computeWaveformPeaksFromSamples(ch0, barCount);
      const result = { peaks, durationSec: decoded.duration };
      waveformCache.set(cacheKey, result);
      return result;
    } finally {
      await ctx.close().catch(() => undefined);
    }
  } catch {
    return { peaks: generateDeterministicFallbackPeaks(src, barCount), durationSec: 0 };
  }
}

/**
 * Splits a timed audio clip cleanly at `splitPointSec` (in seconds relative to source start)
 * into two non-overlapping audio clips with preserved trim, volume, and fade settings.
 */
export function splitAudioTimingAtTime(
  audio: SlideAudio,
  splitPointSec: number
): { first: SlideAudio; second: SlideAudio } | null {
  const totalDur = Math.max(0.5, audio.durationSeconds || 10);
  const trimStart = Math.max(0, audio.trimStart ?? 0);
  const trimEnd = Math.min(totalDur, audio.trimEnd && audio.trimEnd > trimStart ? audio.trimEnd : totalDur);
  const safeSplit = Math.round(splitPointSec * 10) / 10;

  if (safeSplit <= trimStart + 0.25 || safeSplit >= trimEnd - 0.25) {
    return null;
  }

  const baseStart = Math.max(0, audio.startTime ?? 0);
  const firstPlayableDur = Math.round((safeSplit - trimStart) * 10) / 10;

  const first: SlideAudio = {
    ...audio,
    trimStart,
    trimEnd: safeSplit,
    fadeOutSec: Math.min(audio.fadeOutSec ?? 0, firstPlayableDur * 0.4),
  };

  const second: SlideAudio = {
    ...audio,
    id: `${audio.id}-part2-${Date.now().toString(36).slice(-4)}`,
    name: `${audio.name} (Bagian 2)`,
    startTime: Math.round((baseStart + firstPlayableDur + 0.1) * 10) / 10,
    trimStart: safeSplit,
    trimEnd,
    fadeInSec: Math.min(audio.fadeInSec ?? 0.1, (trimEnd - safeSplit) * 0.4),
  };

  return { first, second };
}
