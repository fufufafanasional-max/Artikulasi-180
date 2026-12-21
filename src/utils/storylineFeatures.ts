import {
  CaptionCue,
  NavigationMode,
  QuestionBank,
  Slide,
} from '../types/course';
import { createDefaultQuizData } from './quizTheme';

export function sanitizeSafeVideoSrc(src?: string | null): string {
  if (!src || typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('data:video/') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return '';
}

export type ParsedVideoProvider = 'youtube' | 'tiktok' | 'google-drive' | 'vimeo' | 'direct';

export interface ParsedVideoSource {
  provider: ParsedVideoProvider;
  videoId?: string;
  embedUrl: string | null;
  isShort?: boolean;
  defaultAspectRatio: number;
}

export function extractYouTubeVideoId(src?: string | null): { id: string; isShort: boolean } | null {
  if (!src || typeof src !== 'string') return null;
  const trimmed = src.trim();
  if (!trimmed) return null;
  // Accept direct 11-char YouTube ID
  if (/^[\w-]{11}$/.test(trimmed)) {
    return { id: trimmed, isShort: false };
  }
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProto);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[\w-]{6,20}$/.test(vParam)) {
        return { id: vParam, isShort: false };
      }
      const shortsMatch = parsed.pathname.match(/^\/shorts\/([\w-]{6,20})/);
      if (shortsMatch?.[1]) {
        return { id: shortsMatch[1], isShort: true };
      }
      const embedMatch = parsed.pathname.match(/^\/(?:embed|live|v)\/([\w-]{6,20})/);
      if (embedMatch?.[1]) {
        return { id: embedMatch[1], isShort: false };
      }
    }
    if (host === 'youtu.be') {
      const idMatch = parsed.pathname.match(/^\/([\w-]{6,20})/);
      if (idMatch?.[1]) {
        return { id: idMatch[1], isShort: false };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function extractTikTokVideoId(src?: string | null): { id: string; isShortlink?: boolean } | null {
  if (!src || typeof src !== 'string') return null;
  const trimmed = src.trim();
  if (!trimmed) return null;
  // Accept direct numeric TikTok video ID (typically 18-20 digits)
  if (/^\d{15,22}$/.test(trimmed)) {
    return { id: trimmed };
  }
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProto);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'tiktok.com' || host === 'm.tiktok.com') {
      const vidMatch = parsed.pathname.match(/\/(?:video|photo|v)\/(\d{10,25})/);
      if (vidMatch?.[1]) return { id: vidMatch[1] };
      const embedMatch = parsed.pathname.match(/\/(?:embed\/v\d|player\/v\d)\/(\d{10,25})/);
      if (embedMatch?.[1]) return { id: embedMatch[1] };
    }
    if (host === 'vm.tiktok.com' || host === 'vt.tiktok.com') {
      const codeMatch = parsed.pathname.match(/^\/([A-Za-z0-9_-]{5,30})/);
      if (codeMatch?.[1]) return { id: codeMatch[1], isShortlink: true };
    }
  } catch {
    return null;
  }
  return null;
}

export function extractGoogleDriveFileId(src?: string | null): string | null {
  if (!src || typeof src !== 'string') return null;
  const trimmed = src.trim();
  if (!trimmed) return null;
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProto);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'drive.google.com' || host === 'docs.google.com') {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([\w-]{10,80})/);
      if (fileMatch?.[1]) return fileMatch[1];
      const idParam = parsed.searchParams.get('id');
      if (idParam && /^[\w-]{10,80}$/.test(idParam)) return idParam;
    }
  } catch {
    return null;
  }
  return null;
}

export function parseVideoSource(
  src?: string | null,
  options?: { autoplay?: boolean; muted?: boolean; loop?: boolean }
): ParsedVideoSource {
  const safe = sanitizeSafeVideoSrc(src);
  const autoplay = options?.autoplay ?? true;
  const muted = options?.muted ?? false;

  if (!safe || safe.startsWith('data:') || safe.startsWith('blob:') || safe.startsWith('/')) {
    return { provider: 'direct', embedUrl: null, defaultAspectRatio: 16 / 9 };
  }

  const yt = extractYouTubeVideoId(safe);
  if (yt) {
    const params = new URLSearchParams({
      rel: '0',
      modestbranding: '1',
      controls: '0',
      iv_load_policy: '3',
      playsinline: '1',
      enablejsapi: '1',
      fs: '0',
      disablekb: '1',
      autoplay: autoplay ? '1' : '0',
      mute: muted ? '1' : '0',
    });
    if (options?.loop) {
      params.set('loop', '1');
      params.set('playlist', yt.id);
    }
    return {
      provider: 'youtube',
      videoId: yt.id,
      isShort: yt.isShort,
      embedUrl: `https://www.youtube-nocookie.com/embed/${yt.id}?${params.toString()}`,
      defaultAspectRatio: yt.isShort ? 9 / 16 : 16 / 9,
    };
  }

  const tt = extractTikTokVideoId(safe);
  if (tt && !tt.isShortlink) {
    const params = new URLSearchParams({
      controls: '0',
      progress_bar: '0',
      play_button: '0',
      volume_control: '0',
      fullscreen_button: '0',
      timestamp: '0',
      music_info: '0',
      description: '0',
      rel: '0',
      native_context_menu: '0',
      closed_caption: '0',
      autoplay: autoplay ? '1' : '0',
      loop: options?.loop ? '1' : '0',
    });
    return {
      provider: 'tiktok',
      videoId: tt.id,
      isShort: true,
      embedUrl: `https://www.tiktok.com/player/v1/${tt.id}?${params.toString()}`,
      defaultAspectRatio: 9 / 16,
    };
  }

  const gdriveId = extractGoogleDriveFileId(safe);
  if (gdriveId) {
    const query = autoplay ? '?autoplay=1&rm=minimal' : '?rm=minimal';
    return {
      provider: 'google-drive',
      videoId: gdriveId,
      embedUrl: `https://drive.google.com/file/d/${gdriveId}/preview${query}`,
      defaultAspectRatio: 16 / 9,
    };
  }

  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const vimeoMatch = parsed.pathname.match(/\/(?:video\/)?(\d{5,15})/);
      if (vimeoMatch?.[1]) {
        const params = new URLSearchParams({
          autoplay: autoplay ? '1' : '0',
          muted: muted ? '1' : '0',
          loop: options?.loop ? '1' : '0',
          controls: '0',
          title: '0',
          byline: '0',
          portrait: '0',
        });
        return {
          provider: 'vimeo',
          videoId: vimeoMatch[1],
          embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?${params.toString()}`,
          defaultAspectRatio: 16 / 9,
        };
      }
    }
  } catch {
    // ignore
  }

  return { provider: 'direct', embedUrl: null, defaultAspectRatio: 16 / 9 };
}

export function getVideoEmbedUrl(
  src?: string | null,
  options?: { autoplay?: boolean; muted?: boolean; loop?: boolean }
): string | null {
  return parseVideoSource(src, options).embedUrl;
}

export function computeDynamicVideoCanvasBox(
  aspectRatio: number,
  maxWidth = 520,
  maxHeight = 360
): { width: number; height: number } {
  const ratio = Number.isFinite(aspectRatio) && aspectRatio > 0.2 && aspectRatio < 5 ? aspectRatio : 16 / 9;
  let width = maxWidth;
  let height = Math.round(width / ratio);
  if (height > maxHeight) {
    height = maxHeight;
    width = Math.round(height * ratio);
  }
  width = Math.max(160, Math.min(820, width));
  height = Math.max(140, Math.min(460, height));
  return { width, height };
}

export interface VideoCropInsets {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export function normalizeVideoCrop(crop?: VideoCropInsets): {
  top: number;
  right: number;
  bottom: number;
  left: number;
} {
  let top = Math.max(0, Math.min(75, Number(crop?.top) || 0));
  let bottom = Math.max(0, Math.min(75, Number(crop?.bottom) || 0));
  let left = Math.max(0, Math.min(75, Number(crop?.left) || 0));
  let right = Math.max(0, Math.min(75, Number(crop?.right) || 0));

  if (top + bottom > 85) {
    const scale = 85 / (top + bottom);
    top = Math.round(top * scale);
    bottom = Math.round(bottom * scale);
  }
  if (left + right > 85) {
    const scale = 85 / (left + right);
    left = Math.round(left * scale);
    right = Math.round(right * scale);
  }
  return { top, right, bottom, left };
}

export function hasVideoCrop(crop?: VideoCropInsets): boolean {
  const c = normalizeVideoCrop(crop);
  return c.top > 0 || c.right > 0 || c.bottom > 0 || c.left > 0;
}

/**
 * Given the currently visible cropped frame (x, y, width, height) and its current crop insets,
 * computes the underlying full uncropped video box so trimming never stretches or shifts pixels.
 */
export function getFullUncroppedVideoRect(
  box: { x: number; y: number; width: number; height: number },
  crop?: VideoCropInsets
): { x: number; y: number; width: number; height: number } {
  const c = normalizeVideoCrop(crop);
  const visW = Math.max(0.15, (100 - c.left - c.right) / 100);
  const visH = Math.max(0.15, (100 - c.top - c.bottom) / 100);
  const fullW = box.width / visW;
  const fullH = box.height / visH;
  const fullX = box.x - (c.left / 100) * fullW;
  const fullY = box.y - (c.top / 100) * fullH;
  return { x: fullX, y: fullY, width: fullW, height: fullH };
}

/**
 * True non-stretching video/embed crop update: keeps the underlying uncropped video fixed in
 * canvas coordinates and trims/expands the visible bounding frame (x, y, width, height) cleanly.
 */
export function applyVideoCropUpdate(
  box: { x: number; y: number; width: number; height: number },
  prevCrop: VideoCropInsets | undefined,
  nextCrop: VideoCropInsets
): {
  x: number;
  y: number;
  width: number;
  height: number;
  videoCropTop: number;
  videoCropRight: number;
  videoCropBottom: number;
  videoCropLeft: number;
} {
  const full = getFullUncroppedVideoRect(box, prevCrop);
  const next = normalizeVideoCrop(nextCrop);
  const nextVisW = Math.max(0.15, (100 - next.left - next.right) / 100);
  const nextVisH = Math.max(0.15, (100 - next.top - next.bottom) / 100);

  return {
    x: Math.round(full.x + (next.left / 100) * full.width),
    y: Math.round(full.y + (next.top / 100) * full.height),
    width: Math.max(40, Math.round(full.width * nextVisW)),
    height: Math.max(40, Math.round(full.height * nextVisH)),
    videoCropTop: Math.round(next.top),
    videoCropRight: Math.round(next.right),
    videoCropBottom: Math.round(next.bottom),
    videoCropLeft: Math.round(next.left),
  };
}

/**
 * Computes live true-crop drag patch when dragging any of the 8 PowerPoint-style crop handles
 * (n, s, e, w, nw, ne, sw, se) on the canvas: trims the visible frame while keeping the video 1:1.
 */
export type VideoCropHandleDir = 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se';

export function computeVideoCropDrag(
  edge: VideoCropHandleDir,
  origBox: { x: number; y: number; width: number; height: number },
  origCrop: VideoCropInsets | undefined,
  dx: number,
  dy: number,
  lockAspectRatio = false
): {
  x: number;
  y: number;
  width: number;
  height: number;
  videoCropTop: number;
  videoCropRight: number;
  videoCropBottom: number;
  videoCropLeft: number;
} {
  const base = normalizeVideoCrop(origCrop);
  const full = getFullUncroppedVideoRect(origBox, base);
  const raw = { ...base };
  const isCorner = edge.length === 2;
  let adjDx = dx;
  let adjDy = dy;

  if (lockAspectRatio && isCorner && origBox.height > 0 && origBox.width > 0) {
    const targetRatio = origBox.width / origBox.height;
    const signX = edge.includes('w') ? 1 : -1;
    const signY = edge.includes('n') ? 1 : -1;
    const trimX = signX * dx;
    const trimY = signY * dy;
    // Choose dominant axis and lock the secondary axis to maintain exact aspect ratio
    if (Math.abs(trimX) >= Math.abs(trimY * targetRatio)) {
      const nextW = Math.max(40, origBox.width - trimX);
      const nextH = nextW / targetRatio;
      const lockedTrimY = origBox.height - nextH;
      adjDy = signY * lockedTrimY;
    } else {
      const nextH = Math.max(40, origBox.height - trimY);
      const nextW = nextH * targetRatio;
      const lockedTrimX = origBox.width - nextW;
      adjDx = signX * lockedTrimX;
    }
  }

  if (edge.includes('n')) {
    const deltaPct = (adjDy / Math.max(40, full.height)) * 100;
    raw.top = Math.max(0, Math.min(85 - raw.bottom, base.top + deltaPct));
  }
  if (edge.includes('s')) {
    const deltaPct = (-adjDy / Math.max(40, full.height)) * 100;
    raw.bottom = Math.max(0, Math.min(85 - raw.top, base.bottom + deltaPct));
  }
  if (edge.includes('w')) {
    const deltaPct = (adjDx / Math.max(40, full.width)) * 100;
    raw.left = Math.max(0, Math.min(85 - raw.right, base.left + deltaPct));
  }
  if (edge.includes('e')) {
    const deltaPct = (-adjDx / Math.max(40, full.width)) * 100;
    raw.right = Math.max(0, Math.min(85 - raw.left, base.right + deltaPct));
  }

  return applyVideoCropUpdate(origBox, base, raw);
}

/**
 * Computes inner media wrapper positioning so the cropped sub-region of ANY video
 * (local MP4/WebM, YouTube, TikTok, Google Drive) stays at exact 1:1 uncropped aspect ratio
 * inside the trimmed visible frame without stretching or distorting.
 */
export function computeVideoCropInnerStyle(crop?: VideoCropInsets): {
  position: 'absolute';
  top: string;
  left: string;
  width: string;
  height: string;
} {
  const { top, right, bottom, left } = normalizeVideoCrop(crop);
  const visW = Math.max(0.15, (100 - left - right) / 100);
  const visH = Math.max(0.15, (100 - top - bottom) / 100);
  return {
    position: 'absolute',
    top: `${(-(top / visH)).toFixed(3)}%`,
    left: `${(-(left / visW)).toFixed(3)}%`,
    width: `${(100 / visW).toFixed(3)}%`,
    height: `${(100 / visH).toFixed(3)}%`,
  };
}

export interface CanJumpToMenuSlideParams {
  mode: NavigationMode;
  currentIndex: number;
  targetIndex: number;
  slides: Slide[];
  visitedIds: Set<string>;
  completedIds?: Set<string>;
}

export function canJumpToMenuSlide(params: CanJumpToMenuSlideParams): boolean {
  const { mode, currentIndex, targetIndex, slides, visitedIds, completedIds } = params;
  if (mode === 'free') return true;
  if (mode === 'locked') return targetIndex === currentIndex;
  const target = slides[targetIndex];
  if (!target) return false;
  return (
    targetIndex <= currentIndex ||
    visitedIds.has(target.id) ||
    Boolean(completedIds?.has(target.id))
  );
}

export interface EvaluateSlideAdvanceLockParams {
  mode: NavigationMode;
  slide: Slide;
  elapsedSec: number;
  minViewSec?: number;
  quizSubmitted?: boolean;
  audioEnded?: boolean;
}

export function evaluateSlideAdvanceLock(params: EvaluateSlideAdvanceLockParams): {
  allowed: boolean;
  locked: boolean;
  remainingSec: number;
  reason?: string;
} {
  const { mode, slide, elapsedSec, minViewSec = 0, quizSubmitted = false } = params;
  if (mode === 'free' && !slide.lockNextUntilTimelineEnd && !slide.lockNextUntilInteractions) {
    return { allowed: true, locked: false, remainingSec: 0 };
  }
  if (slide.quiz && slide.quiz.quizType !== 'poll' && mode !== 'free' && !quizSubmitted) {
    return {
      allowed: false,
      locked: true,
      remainingSec: 0,
      reason: 'Kirim jawaban kuis pada slide ini terlebih dahulu',
    };
  }
  const requiredSec = slide.lockNextUntilTimelineEnd
    ? Math.max(minViewSec, slide.duration || 5)
    : mode !== 'free'
    ? minViewSec
    : 0;
  if (requiredSec > 0 && elapsedSec < requiredSec) {
    const remainingSec = Math.max(1, Math.ceil(requiredSec - elapsedSec));
    return {
      allowed: false,
      locked: true,
      remainingSec,
      reason: `Tunggu ${remainingSec} dtk sebelum melanjutkan`,
    };
  }
  return { allowed: true, locked: false, remainingSec: 0 };
}

export function generateCaptionCuesFromNotes(
  notes: string,
  totalDurationSec = 10,
  startOffsetSec = 0
): CaptionCue[] {
  const clean = (notes || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const phrases = clean
    .split(/(?<=[.!?])\s+/)
    .flatMap((s) => s.split(/(?<=[,;:])\s+/))
    .flatMap((clause) => {
      const words = clause.trim().split(/\s+/).filter(Boolean);
      if (words.length <= 9 && clause.length <= 54) return [clause.trim()];
      const parts: string[] = [];
      const count = Math.max(2, Math.ceil(words.length / 8));
      const per = Math.ceil(words.length / count);
      for (let i = 0; i < words.length; i += per) {
        parts.push(words.slice(i, i + per).join(' '));
      }
      return parts;
    })
    .filter(Boolean);

  const weights = phrases.map((txt) => {
    const chars = txt.replace(/[\s.,!?;:()"'-]+/g, '').length;
    const wc = txt.split(/\s+/).length;
    const commas = (txt.match(/[,;:]/g) ?? []).length * 3.8;
    const stops = (txt.match(/[.!?]/g) ?? []).length * 6.8;
    return Math.max(2, chars + wc * 1.15 + commas + stops);
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
  const dur = Math.max(1.5, totalDurationSec);
  let acc = 0;
  return phrases.map((text, idx) => {
    const startSec = startOffsetSec + (acc / totalWeight) * dur;
    acc += weights[idx];
    const endSec = startOffsetSec + (acc / totalWeight) * dur;
    return {
      id: `cue-${Date.now().toString(36)}-${idx}`,
      startSec: Number(startSec.toFixed(2)),
      endSec: Number(Math.max(startSec + 0.3, endSec).toFixed(2)),
      text,
    };
  });
}

export function getActiveCaptionCue(
  cues: CaptionCue[] | undefined,
  currentTimeSec: number
): CaptionCue | null {
  if (!cues || cues.length === 0) return null;
  return (
    cues.find((c) => currentTimeSec >= c.startSec && currentTimeSec <= c.endSec) ??
    null
  );
}

function parseVttTimestamp(raw: string): number {
  const parts = raw.trim().replace(',', '.').split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return Number(parts[0]) || 0;
}

export function parseVttCaptions(vttText: string): CaptionCue[] {
  const lines = vttText.replace(/\r/g, '').split('\n');
  const cues: CaptionCue[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (line.includes('-->')) {
      const [startRaw, endRaw] = line.split('-->').map((s) => s.trim().split(' ')[0]);
      const startSec = parseVttTimestamp(startRaw);
      const endSec = parseVttTimestamp(endRaw);
      i++;
      const textLines: string[] = [];
      while (i < lines.length && lines[i].trim() !== '') {
        textLines.push(lines[i].trim());
        i++;
      }
      const text = textLines.join(' ').trim();
      if (text && endSec > startSec) {
        cues.push({
          id: `vtt-${cues.length + 1}`,
          startSec: Number(startSec.toFixed(2)),
          endSec: Number(endSec.toFixed(2)),
          text,
        });
      }
    }
    i++;
  }
  return cues;
}

export function createDefaultQuestionBanks(): QuestionBank[] {
  return [
    {
      id: 'qbank-k3-default',
      name: 'Bank Soal K3 & Ergonomi Digital',
      description: 'Kumpulan soal evaluasi standar keselamatan kerja perkantoran dan kepatuhan digital.',
      drawCount: 2,
      randomize: true,
      shuffle: true,
      items: [
        {
          id: 'qbi-1',
          title: 'Aturan Istirahat Mata 20-20-20',
          category: 'Ergonomi',
          difficulty: 'mudah',
          quiz: {
            ...createDefaultQuizData('multiple-choice'),
            question: 'Apa makna dari aturan istirahat mata 20-20-20 saat bekerja di depan komputer?',
            points: 25,
            options: [
              { id: 'qb1-a', text: 'Setiap 20 menit, lihat objek sejauh 20 kaki (~6m) selama 20 detik', isCorrect: true },
              { id: 'qb1-b', text: 'Tidur 20 menit setiap 20 jam kerja', isCorrect: false },
              { id: 'qb1-c', text: 'Mengurangi kecerahan monitor 20% setiap hari', isCorrect: false },
              { id: 'qb1-d', text: 'Mengetik maksimal 20 kata per menit', isCorrect: false },
            ],
          },
        },
        {
          id: 'qbi-2',
          title: 'Posisi Kursi Ergonomis',
          category: 'Postur',
          difficulty: 'sedang',
          quiz: {
            ...createDefaultQuizData('true-false'),
            question: 'Telapak kaki harus menapak rata di lantai (atau footrest) dengan sudut lutut sekitar 90 derajat.',
            points: 25,
          },
        },
        {
          id: 'qbi-3',
          title: 'Langkah Keamanan Data Kerja',
          category: 'Keamanan Digital',
          difficulty: 'sedang',
          quiz: createDefaultQuizData('multi-select'),
        },
      ],
    },
  ];
}

export function buildSlidesFromQuestionBankDraw(
  bank: QuestionBank,
  sceneId: string,
  drawCountOverride?: number
): Slide[] {
  const pool = [...bank.items];
  if (bank.randomize || bank.shuffle) {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
  }
  const desired = drawCountOverride ?? bank.drawCount ?? 2;
  const picked = pool.slice(0, Math.max(1, Math.min(desired, pool.length)));
  const uid = Date.now().toString(36);

  return picked.map((item, idx) => ({
    id: `slide-qb-${uid}-${idx}`,
    sceneId,
    numberLabel: `QB.${idx + 1}`,
    title: item.title,
    layoutType: 'quiz',
    backgroundColor: '#F8FAFC',
    transition: 'fade',
    duration: 10,
    notes: `Soal diambil dari Bank Soal: ${bank.name}`,
    layers: [{ id: `lyr-qb-${uid}-${idx}`, name: 'Base Layer', kind: 'base', elements: [] }],
    triggers: [],
    quiz: JSON.parse(JSON.stringify(item.quiz)),
  }));
}
