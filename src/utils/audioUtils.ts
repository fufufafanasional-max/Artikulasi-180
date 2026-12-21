import type { Course, Scene, Slide, SlideAudio } from '../types/course';

export function clampVolume(v?: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 0.85;
  return Math.max(0, Math.min(1, Number(v.toFixed(2))));
}

export function formatAudioDuration(seconds?: number): string {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function sanitizeSafeAudioSrc(src?: string | null): string {
  if (!src || typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('data:audio/') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return '';
}

export type ResolvedMusicScope = 'muted' | 'slide' | 'scene' | 'course' | 'none';

export interface ResolvedBackgroundMusic {
  audio: SlideAudio | null;
  src: string;
  scope: ResolvedMusicScope;
}

/**
 * Single source of truth for background music precedence:
 * 1. Slide explicit mute (`slide.muteGlobalMusic === true`) -> silence all background music
 * 2. Slide-specific music (`slide.backgroundMusic`)
 * 3. Scene-wide music (`scene.audio`)
 * 4. Course-wide global music (`course.backgroundMusic`)
 */
export function resolveActiveBackgroundMusic(
  course: Pick<Course, 'backgroundMusic'> | undefined,
  slide: Pick<Slide, 'backgroundMusic' | 'muteGlobalMusic'> | undefined,
  scene?: Pick<Scene, 'audio'> | undefined
): ResolvedBackgroundMusic {
  if (slide?.muteGlobalMusic) {
    return { audio: null, src: '', scope: 'muted' };
  }
  const slideSrc = sanitizeSafeAudioSrc(slide?.backgroundMusic?.src);
  if (slide?.backgroundMusic && slideSrc) {
    return { audio: slide.backgroundMusic, src: slideSrc, scope: 'slide' };
  }
  const sceneSrc = sanitizeSafeAudioSrc(scene?.audio?.src);
  if (scene?.audio && sceneSrc) {
    return { audio: scene.audio, src: sceneSrc, scope: 'scene' };
  }
  const courseSrc = sanitizeSafeAudioSrc(course?.backgroundMusic?.src);
  if (course?.backgroundMusic && courseSrc) {
    return { audio: course.backgroundMusic, src: courseSrc, scope: 'course' };
  }
  return { audio: null, src: '', scope: 'none' };
}

/**
 * Detects whether the active slide (or open overlay layer) currently displays
 * a visible, non-muted video that needs background music to yield/duck automatically.
 */
export function slideHasActiveUnmutedVideo(
  slide: Slide | undefined,
  activeLayerId?: string | null,
  currentTimeSec?: number
): boolean {
  if (!slide) return false;
  const visibleLayers = slide.layers.filter(
    (l) => l.kind === 'base' || (activeLayerId && l.id === activeLayerId)
  );
  for (const layer of visibleLayers) {
    for (const el of layer.elements) {
      if (el.type !== 'video' || el.hidden || !el.src) continue;
      if (el.videoMuted) continue;
      if (typeof currentTimeSec === 'number') {
        const start = el.startTime ?? 0;
        const end = start + Math.max(0.2, el.duration ?? slide.duration ?? 10);
        if (currentTimeSec < start || currentTimeSec > end) continue;
      }
      return true;
    }
  }
  return false;
}

/**
 * Computes effective background music volume accounting for mute, master volume,
 * narration ducking (30%), and active unmuted video auto-ducking/silencing (0% or 10%).
 */
export function computeEffectiveMusicVolume(
  audio: SlideAudio | null | undefined,
  options: {
    masterVolume?: number;
    masterMuted?: boolean;
    isNarrationSpeaking?: boolean;
    isVideoActive?: boolean;
    silenceOnVideo?: boolean;
  } = {}
): number {
  if (!audio || options.masterMuted || audio.muted) return 0;
  const master = typeof options.masterVolume === 'number' ? options.masterVolume : 1;
  const base = clampVolume((audio.volume ?? 0.25) * master);
  if (options.isVideoActive) {
    return options.silenceOnVideo !== false ? 0 : clampVolume(base * 0.12);
  }
  if (options.isNarrationSpeaking && audio.duckOnNarration !== false) {
    return clampVolume(base * 0.3);
  }
  return base;
}

const activeFadeTokens = new WeakMap<HTMLAudioElement, number>();

/**
 * Smoothly interpolates an HTMLAudioElement's volume over `durationMs` (default 380ms)
 * for seamless crossfades between slides, video ducking, and muting.
 */
export function smoothFadeAudioVolume(
  el: HTMLAudioElement | null | undefined,
  targetVolume: number,
  durationMs = 380,
  onComplete?: () => void
): void {
  if (!el) return;
  const clampedTarget = Math.max(0, Math.min(1, Number.isFinite(targetVolume) ? targetVolume : 0));
  const nextToken = (activeFadeTokens.get(el) ?? 0) + 1;
  activeFadeTokens.set(el, nextToken);

  if (typeof window === 'undefined' || durationMs <= 16) {
    el.volume = clampedTarget;
    onComplete?.();
    return;
  }

  const startVol = Number.isFinite(el.volume) ? el.volume : 0;
  if (Math.abs(startVol - clampedTarget) < 0.008) {
    el.volume = clampedTarget;
    onComplete?.();
    return;
  }

  const startTime = performance.now();
  const step = (now: number) => {
    if (activeFadeTokens.get(el) !== nextToken) return;
    const t = Math.min(1, (now - startTime) / durationMs);
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    el.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * eased));
    if (t < 1) {
      window.requestAnimationFrame(step);
    } else {
      el.volume = clampedTarget;
      onComplete?.();
    }
  };
  window.requestAnimationFrame(step);
}
