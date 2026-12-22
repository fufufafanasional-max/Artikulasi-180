import { CanvasElement, SlideAudio } from '../types/course';

export interface AudioTrackBadgeStyle {
  index: number;
  numberLabel: string;
  shortLabel: string;
  accentHex: string;
  badgeBgClass: string;
  badgeTextClass: string;
  rowBgClass: string;
  rowActiveBgClass: string;
  rowBorderClass: string;
  rowActiveBorderClass: string;
  barBgClass: string;
  barSelectedBgClass: string;
  barTextClass: string;
  waveClass: string;
  wavePlayedClass: string;
}

export const AUDIO_TRACK_PALETTE: Omit<AudioTrackBadgeStyle, 'index' | 'numberLabel' | 'shortLabel'>[] = [
  {
    // #1 Utama — Emerald
    accentHex: '#059669',
    badgeBgClass: 'bg-emerald-600',
    badgeTextClass: 'text-white',
    rowBgClass: 'bg-emerald-50/60',
    rowActiveBgClass: 'bg-emerald-100/80',
    rowBorderClass: 'border-emerald-200',
    rowActiveBorderClass: 'border-emerald-500',
    barBgClass: 'bg-emerald-950/90 border-emerald-700',
    barSelectedBgClass: 'bg-emerald-700 border-emerald-900',
    barTextClass: 'text-white',
    waveClass: 'bg-emerald-500/60',
    wavePlayedClass: 'bg-emerald-300',
  },
  {
    // #2 — Sky Blue
    accentHex: '#0284C7',
    badgeBgClass: 'bg-sky-600',
    badgeTextClass: 'text-white',
    rowBgClass: 'bg-sky-50/60',
    rowActiveBgClass: 'bg-sky-100/80',
    rowBorderClass: 'border-sky-200',
    rowActiveBorderClass: 'border-sky-500',
    barBgClass: 'bg-sky-900/90 border-sky-600',
    barSelectedBgClass: 'bg-sky-600 border-sky-800',
    barTextClass: 'text-white',
    waveClass: 'bg-sky-400/60',
    wavePlayedClass: 'bg-sky-200',
  },
  {
    // #3 — Violet
    accentHex: '#7C3AED',
    badgeBgClass: 'bg-violet-600',
    badgeTextClass: 'text-white',
    rowBgClass: 'bg-violet-50/60',
    rowActiveBgClass: 'bg-violet-100/80',
    rowBorderClass: 'border-violet-200',
    rowActiveBorderClass: 'border-violet-500',
    barBgClass: 'bg-violet-900/90 border-violet-600',
    barSelectedBgClass: 'bg-violet-600 border-violet-800',
    barTextClass: 'text-white',
    waveClass: 'bg-violet-400/60',
    wavePlayedClass: 'bg-violet-200',
  },
  {
    // #4 — Amber
    accentHex: '#D97706',
    badgeBgClass: 'bg-amber-600',
    badgeTextClass: 'text-white',
    rowBgClass: 'bg-amber-50/60',
    rowActiveBgClass: 'bg-amber-100/80',
    rowBorderClass: 'border-amber-200',
    rowActiveBorderClass: 'border-amber-500',
    barBgClass: 'bg-amber-900/90 border-amber-600',
    barSelectedBgClass: 'bg-amber-600 border-amber-800',
    barTextClass: 'text-white',
    waveClass: 'bg-amber-400/60',
    wavePlayedClass: 'bg-amber-200',
  },
  {
    // #5 — Rose
    accentHex: '#E11D48',
    badgeBgClass: 'bg-rose-600',
    badgeTextClass: 'text-white',
    rowBgClass: 'bg-rose-50/60',
    rowActiveBgClass: 'bg-rose-100/80',
    rowBorderClass: 'border-rose-200',
    rowActiveBorderClass: 'border-rose-500',
    barBgClass: 'bg-rose-900/90 border-rose-600',
    barSelectedBgClass: 'bg-rose-600 border-rose-800',
    barTextClass: 'text-white',
    waveClass: 'bg-rose-400/60',
    wavePlayedClass: 'bg-rose-200',
  },
  {
    // #6 — Teal
    accentHex: '#0D9488',
    badgeBgClass: 'bg-teal-600',
    badgeTextClass: 'text-white',
    rowBgClass: 'bg-teal-50/60',
    rowActiveBgClass: 'bg-teal-100/80',
    rowBorderClass: 'border-teal-200',
    rowActiveBorderClass: 'border-teal-500',
    barBgClass: 'bg-teal-900/90 border-teal-600',
    barSelectedBgClass: 'bg-teal-600 border-teal-800',
    barTextClass: 'text-white',
    waveClass: 'bg-teal-400/60',
    wavePlayedClass: 'bg-teal-200',
  },
];

/**
 * Returns deterministic numbered badge & color classes for Audio #1, #2, #3...
 * index is 0-based (0 => #1 Utama, 1 => #2, 2 => #3, ...).
 */
export function getAudioTrackBadge(index: number, isMain = false): AudioTrackBadgeStyle {
  const safeIdx = Math.max(0, Math.floor(index));
  const palette = AUDIO_TRACK_PALETTE[safeIdx % AUDIO_TRACK_PALETTE.length];
  const displayNum = safeIdx + 1;
  return {
    index: safeIdx,
    numberLabel: `#${displayNum}`,
    shortLabel: isMain ? `#${displayNum} Utama` : `#${displayNum}`,
    ...palette,
  };
}

export interface UnifiedAudioTrackItem {
  key: string; // '__main__' | element.id
  kind: 'main' | 'object';
  index: number;
  badge: AudioTrackBadgeStyle;
  name: string;
  sourceKind: 'AI' | 'File' | 'Rekam' | 'URL';
  startSec: number;
  durationSec: number;
  endSec: number;
  volume: number;
  muted: boolean;
  loop: boolean;
  autostart: boolean;
  elementId?: string;
}

function inferSourceKind(name: string, explicit?: string): 'AI' | 'File' | 'Rekam' | 'URL' {
  if (explicit === 'ai' || /AI Voice/i.test(name)) return 'AI';
  if (explicit === 'record' || /\.webm$/i.test(name) || /^Narasi Slide/i.test(name)) return 'Rekam';
  if (explicit === 'url') return 'URL';
  return 'File';
}

/**
 * Builds a single unified ordered list of ALL audio tracks on a slide/layer:
 * - Track #1 Utama (slide.audio / layer.audio) if present
 * - Track #2, #3, ... (`el.type === 'audio'` elements on the active layer)
 * so the Right Sidebar and Bottom Timeline display identical numbering & colors.
 */
export function buildUnifiedAudioTrackList(
  mainAudio: SlideAudio | undefined,
  audioObjects: CanvasElement[]
): UnifiedAudioTrackItem[] {
  const list: UnifiedAudioTrackItem[] = [];
  if (mainAudio?.src) {
    const rawDur = Math.max(0.5, mainAudio.durationSeconds ?? 5);
    const trimStart = Math.max(0, mainAudio.trimStart ?? 0);
    const trimEnd = Math.min(rawDur, Math.max(trimStart + 0.3, mainAudio.trimEnd ?? rawDur));
    const clipDur = Math.max(0.3, trimEnd - trimStart);
    const startSec = Math.max(0, mainAudio.startTime ?? 0);
    list.push({
      key: '__main__',
      kind: 'main',
      index: 0,
      badge: getAudioTrackBadge(0, true),
      name: mainAudio.name || 'Audio Utama',
      sourceKind: inferSourceKind(mainAudio.name || ''),
      startSec: Number(startSec.toFixed(1)),
      durationSec: Number(clipDur.toFixed(1)),
      endSec: Number((startSec + clipDur).toFixed(1)),
      volume: typeof mainAudio.volume === 'number' ? mainAudio.volume : 0.9,
      muted: Boolean(mainAudio.muted),
      loop: Boolean(mainAudio.loop),
      autostart: mainAudio.autostart !== false,
    });
  }

  const validObjects = audioObjects.filter((e) => e.type === 'audio' && Boolean(e.src));
  validObjects.forEach((obj) => {
    const idx = list.length;
    const rawDur = Math.max(0.5, obj.audioDurationSeconds ?? obj.duration ?? 5);
    const trimStart = Math.max(0, obj.audioTrimStart ?? 0);
    const trimEnd = Math.min(rawDur, Math.max(trimStart + 0.3, obj.audioTrimEnd ?? rawDur));
    const clipDur = Math.max(0.3, obj.duration > 0 ? Math.min(obj.duration, trimEnd - trimStart) : trimEnd - trimStart);
    const startSec = Math.max(0, obj.startTime || 0);
    list.push({
      key: obj.id,
      kind: 'object',
      index: idx,
      badge: getAudioTrackBadge(idx, false),
      name: obj.name || `Audio #${idx + 1}`,
      sourceKind: inferSourceKind(obj.name || '', obj.audioSourceType),
      startSec: Number(startSec.toFixed(1)),
      durationSec: Number(clipDur.toFixed(1)),
      endSec: Number((startSec + clipDur).toFixed(1)),
      volume: typeof obj.audioVolume === 'number' ? obj.audioVolume : 0.9,
      muted: Boolean(obj.audioMuted),
      loop: Boolean(obj.audioLoop),
      autostart: obj.audioAutostart !== false,
      elementId: obj.id,
    });
  });

  return list;
}

/**
 * Computes a smart non-destructive start time when adding a new multi-voice audio track:
 * - If an explicit startTime > 0 was chosen by the user, keep it.
 * - Else if the user scrubbed the playhead (> 0.2s), place the new audio at the playhead.
 * - Else if existing audio tracks exist, place right after the latest track finishes
 *   so Audio #2 flows naturally after Audio #1 (user can drag left in Timeline to overlap anytime).
 */
export function computeNextAudioStartTime(
  mainAudio: SlideAudio | undefined,
  existingAudioObjects: CanvasElement[],
  playheadTime: number,
  explicitStartTime?: number
): number {
  if (typeof explicitStartTime === 'number' && Number.isFinite(explicitStartTime) && explicitStartTime > 0) {
    return Number(explicitStartTime.toFixed(1));
  }
  if (Number.isFinite(playheadTime) && playheadTime > 0.2) {
    return Number(playheadTime.toFixed(1));
  }
  const existing = buildUnifiedAudioTrackList(mainAudio, existingAudioObjects);
  if (existing.length === 0) return 0;
  const maxEnd = existing.reduce((acc, item) => Math.max(acc, item.endSec), 0);
  return Number(Math.max(0, maxEnd).toFixed(1));
}
