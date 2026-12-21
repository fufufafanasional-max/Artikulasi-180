import {
  AnimationEasing,
  AnimationType,
  CanvasElement,
  Course,
  EmphasisAnimationType,
  ExitAnimationType,
  Slide,
  SlideTransitionType,
} from '../types/course';
import {
  computeEffectiveMusicVolume,
  resolveActiveBackgroundMusic,
  sanitizeSafeAudioSrc,
  slideHasActiveUnmutedVideo,
} from './audioUtils';
import { evaluateMotionPathAtTime, hasActiveMotionPath } from './motionPaths';

export interface ParsedGradientStop {
  offset: number;
  color: string;
}

export interface ParsedLinearGradient {
  angleDeg: number;
  stops: ParsedGradientStop[];
}

export interface ElementVideoTransform {
  visible: boolean;
  opacity: number;
  translateX: number;
  translateY: number;
  scaleX: number;
  scaleY: number;
  rotationDeg: number;
  blurPx: number;
  clipInset?: { top: number; right: number; bottom: number; left: number };
}

export interface SlideTransitionFrameState {
  fromAlpha: number;
  fromDx: number;
  fromDy: number;
  fromScale: number;
  fromBlurPx: number;
  toAlpha: number;
  toDx: number;
  toDy: number;
  toScale: number;
  toBlurPx: number;
  clipMode: 'none' | 'wipe-left' | 'curtain-split';
  toClipProgress: number;
}

export interface VideoTimelineSlidePlan {
  slideId: string;
  slideIndex: number;
  numberLabel: string;
  title: string;
  startSec: number;
  durationSec: number;
  transition: SlideTransitionType;
  transitionDurationSec: number;
}

export interface VideoAudioTrackSegment {
  id: string;
  kind: 'narration' | 'object-audio' | 'music';
  src: string;
  startSec: number;
  endSec: number;
  trimStartSec: number;
  gain: number;
  loop: boolean;
  fadeInSec: number;
  fadeOutSec: number;
  slideIndex: number;
}

export function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

export function applyAnimationEasing(t: number, easing: AnimationEasing = 'smooth'): number {
  const x = clamp01(t);
  switch (easing) {
    case 'linear':
      return x;
    case 'snappy':
      return 1 - Math.pow(1 - x, 4);
    case 'ease-in-out':
      return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    case 'spring': {
      if (x === 0 || x === 1) return x;
      const c4 = (2 * Math.PI) / 3.4;
      return Math.pow(2, -9 * x) * Math.sin((x * 9 - 0.75) * c4) + 1;
    }
    case 'smooth':
    default:
      return 1 - Math.pow(1 - x, 3);
  }
}

/**
 * Splits a CSS comma-separated argument list while respecting nested parentheses (e.g. rgba(...)).
 */
function splitCssArgs(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      parts.push(input.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = input.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

/**
 * Parses standard CSS linear-gradient(...) expressions into angle + color stops
 * for accurate Canvas 2D gradient rendering.
 */
export function parseCssLinearGradient(css?: string | null): ParsedLinearGradient | null {
  if (!css || typeof css !== 'string') return null;
  const trimmed = css.trim();
  const match = trimmed.match(/linear-gradient\s*\(([\s\S]*)\)/i);
  if (!match) return null;

  const args = splitCssArgs(match[1]);
  if (args.length < 2) return null;

  let angleDeg = 180; // CSS default is "to bottom" (180deg)
  let stopStartIdx = 0;

  const first = args[0].toLowerCase().trim();
  const degMatch = first.match(/^(-?\d+(?:\.\d+)?)deg$/);
  if (degMatch) {
    angleDeg = Number(degMatch[1]);
    stopStartIdx = 1;
  } else if (first.startsWith('to ')) {
    const dir = first.replace(/\s+/g, ' ');
    const dirMap: Record<string, number> = {
      'to top': 0,
      'to top right': 45,
      'to right top': 45,
      'to right': 90,
      'to bottom right': 135,
      'to right bottom': 135,
      'to bottom': 180,
      'to bottom left': 225,
      'to left bottom': 225,
      'to left': 270,
      'to top left': 315,
      'to left top': 315,
    };
    if (dir in dirMap) {
      angleDeg = dirMap[dir];
      stopStartIdx = 1;
    }
  }

  const rawStops = args.slice(stopStartIdx);
  if (rawStops.length < 2) return null;

  const parsed: Array<{ color: string; offset: number | null }> = rawStops.map((token) => {
    const pctMatch = token.match(/\s+(-?\d+(?:\.\d+)?)%\s*$/);
    if (pctMatch) {
      const color = token.slice(0, pctMatch.index).trim();
      return { color, offset: clamp01(Number(pctMatch[1]) / 100) };
    }
    return { color: token.trim(), offset: null };
  });

  // Fill unspecified stop positions linearly
  if (parsed[0].offset === null) parsed[0].offset = 0;
  if (parsed[parsed.length - 1].offset === null) parsed[parsed.length - 1].offset = 1;

  for (let i = 1; i < parsed.length - 1; i++) {
    if (parsed[i].offset === null) {
      let nextKnown = i + 1;
      while (nextKnown < parsed.length && parsed[nextKnown].offset === null) nextKnown++;
      const prevOff = parsed[i - 1].offset ?? 0;
      const nextOff = parsed[nextKnown].offset ?? 1;
      const step = (nextOff - prevOff) / (nextKnown - (i - 1));
      parsed[i].offset = clamp01(prevOff + step);
    }
  }

  const stops: ParsedGradientStop[] = parsed
    .filter((s) => Boolean(s.color))
    .map((s) => ({ offset: s.offset ?? 0, color: s.color }));

  if (stops.length < 2) return null;
  return { angleDeg, stops };
}

function evaluateEntrance(
  type: AnimationType,
  rawP: number,
  easing: AnimationEasing,
  elWidth: number,
  elHeight: number
): Partial<ElementVideoTransform> {
  if (type === 'none' || rawP >= 1) return {};
  const t = clamp01(rawP);
  const p = applyAnimationEasing(t, easing);
  const inv = 1 - p;
  const springP = applyAnimationEasing(t, 'spring');
  // Smooth damped 2.5-cycle overshoot wave for tactile spring & bounce presets
  const dampedWave = Math.sin(t * Math.PI * 2.5) * Math.exp(-3.6 * t);
  // Bell curve velocity envelope (peaks mid-flight, zero at rest) for directional motion blur
  const speedBlur = Math.pow(1 - t, 1.55);

  switch (type) {
    case 'fade':
      return {
        opacity: clamp01(p * 1.15),
        translateY: 10 * inv,
        scaleX: 0.978 + 0.022 * springP,
        scaleY: 0.978 + 0.022 * springP,
        blurPx: speedBlur * 4.5,
      };
    case 'fly-left':
    case 'slide-blur-left':
    case 'lightspeed-in':
    case 'skew-slide': {
      const dist = Math.max(96, elWidth * (type === 'lightspeed-in' ? 0.92 : 0.72));
      const overshoot = type === 'lightspeed-in' || type === 'skew-slide' ? 1 - springP : inv - dampedWave * 0.08;
      return {
        opacity: clamp01(t * 2.1),
        translateX: -dist * overshoot,
        rotationDeg: (type === 'lightspeed-in' ? -4.5 : -2.2) * inv,
        scaleX: 1 + (type === 'lightspeed-in' ? 0.14 : 0.06) * speedBlur,
        scaleY: 1 - (type === 'lightspeed-in' ? 0.06 : 0.02) * speedBlur,
        blurPx: speedBlur * (type === 'slide-blur-left' ? 12 : type === 'lightspeed-in' ? 11 : 6.5),
      };
    }
    case 'fly-right':
    case 'slide-blur-right': {
      const dist = Math.max(96, elWidth * 0.72);
      return {
        opacity: clamp01(t * 2.1),
        translateX: dist * (inv - dampedWave * 0.08),
        rotationDeg: 2.2 * inv,
        scaleX: 1 + 0.06 * speedBlur,
        scaleY: 1 - 0.02 * speedBlur,
        blurPx: speedBlur * (type === 'slide-blur-right' ? 12 : 6.5),
      };
    }
    case 'fly-top':
    case 'float-down':
    case 'elastic-drop':
    case 'drop-scale': {
      const dist = Math.max(66, elHeight * (type === 'elastic-drop' ? 0.75 : 0.6));
      const prog = type === 'elastic-drop' || type === 'drop-scale' ? 1 - springP : inv;
      const squash = type === 'elastic-drop' ? dampedWave * 0.12 : 0;
      return {
        opacity: clamp01(t * 2.0),
        translateY: -dist * prog,
        scaleX: (type === 'drop-scale' ? 1 + 0.48 * inv : 1) + squash,
        scaleY: (type === 'drop-scale' ? 1 + 0.48 * inv : 1) - squash * 0.85,
        blurPx: speedBlur * (type === 'drop-scale' ? 9 : 5.5),
      };
    }
    case 'fly-bottom':
    case 'float':
    case 'parallax-rise':
    case 'slide-blur-up': {
      const dist = Math.max(54, elHeight * (type === 'parallax-rise' ? 0.65 : 0.52));
      return {
        opacity: clamp01(t * 1.85),
        translateY: dist * (inv - dampedWave * 0.06),
        scaleX: 0.93 + 0.07 * springP,
        scaleY: 0.93 + 0.07 * springP,
        blurPx: speedBlur * (type === 'slide-blur-up' ? 11 : 6),
      };
    }
    case 'glide-diagonal':
      return {
        opacity: clamp01(t * 1.9),
        translateX: -82 * (inv - dampedWave * 0.05),
        translateY: 56 * (inv - dampedWave * 0.05),
        rotationDeg: -7 * inv,
        scaleX: 0.9 + 0.1 * springP,
        scaleY: 0.9 + 0.1 * springP,
        blurPx: speedBlur * 7.5,
      };
    case 'zoom':
    case 'focus-expand':
      return {
        opacity: clamp01(t * 1.9),
        scaleX: 0.72 + 0.28 * springP,
        scaleY: 0.72 + 0.28 * springP,
        blurPx: speedBlur * (type === 'focus-expand' ? 11 : 6.5),
      };
    case 'zoom-out-in':
      return {
        opacity: clamp01(t * 1.9),
        scaleX: 1.44 - 0.44 * springP,
        scaleY: 1.44 - 0.44 * springP,
        blurPx: speedBlur * 9,
      };
    case 'pop-bounce':
    case 'rubber-pop':
    case 'spring-up':
    case 'boomerang-in': {
      const squash = type === 'rubber-pop' ? dampedWave * 0.22 : dampedWave * 0.08;
      return {
        opacity: clamp01(t * 2.4),
        scaleX: Math.max(0.2, 0.52 + 0.48 * springP + squash),
        scaleY: Math.max(0.2, 0.52 + 0.48 * springP - squash * 0.8),
        translateX: type === 'boomerang-in' ? -105 * (1 - springP) : 0,
        translateY: type === 'spring-up' ? 62 * (1 - springP) : 0,
        rotationDeg: type === 'boomerang-in' ? -9 * inv : 0,
        blurPx: speedBlur * (type === 'boomerang-in' ? 8.5 : 4.5),
      };
    }
    case 'bounce-left':
      return {
        opacity: clamp01(t * 2.2),
        translateX: -125 * (1 - springP),
        scaleX: 1 + dampedWave * 0.08,
        scaleY: 1 - dampedWave * 0.05,
        blurPx: speedBlur * 7,
      };
    case 'bounce-right':
      return {
        opacity: clamp01(t * 2.2),
        translateX: 125 * (1 - springP),
        scaleX: 1 + dampedWave * 0.08,
        scaleY: 1 - dampedWave * 0.05,
        blurPx: speedBlur * 7,
      };
    case 'bounce-up':
      return {
        opacity: clamp01(t * 2.2),
        translateY: 96 * (1 - springP),
        scaleX: 1 - dampedWave * 0.06,
        scaleY: 1 + dampedWave * 0.09,
        blurPx: speedBlur * 6,
      };
    case 'blur-reveal':
      return {
        opacity: clamp01(t * 1.65),
        blurPx: speedBlur * 18,
        scaleX: 1.09 - 0.09 * springP,
        scaleY: 1.09 - 0.09 * springP,
      };
    case 'spin-in':
    case 'spiral-in':
    case 'vortex-in':
    case 'newspaper-in': {
      const spinDeg =
        type === 'newspaper-in'
          ? -540
          : type === 'vortex-in'
          ? -380
          : type === 'spiral-in'
          ? -260
          : -200;
      return {
        opacity: clamp01(t * 2.0),
        scaleX: Math.max(0.15, 0.28 + 0.72 * springP),
        scaleY: Math.max(0.15, 0.28 + 0.72 * springP),
        translateX: type === 'spiral-in' ? -58 * inv : 0,
        translateY: type === 'spiral-in' ? -44 * inv : 0,
        rotationDeg: spinDeg * (1 - springP),
        blurPx: speedBlur * 8,
      };
    }
    case 'roll-in-left':
      return {
        opacity: clamp01(t * 2.0),
        translateX: -120 * (1 - springP),
        rotationDeg: -52 * (1 - springP),
        blurPx: speedBlur * 6.5,
      };
    case 'roll-in-right':
      return {
        opacity: clamp01(t * 2.0),
        translateX: 120 * (1 - springP),
        rotationDeg: 52 * (1 - springP),
        blurPx: speedBlur * 6.5,
      };
    case 'flip-up':
    case 'flip-down':
    case 'fold-open':
      return {
        opacity: clamp01(t * 2.0),
        scaleY: Math.max(0.06, springP),
        translateY: (type === 'flip-up' ? 30 : -28) * inv,
        blurPx: speedBlur * 5,
      };
    case 'flip-left':
    case 'flip-right':
    case 'swivel':
    case 'door-swing':
    case 'unfold-horizontal':
      return {
        opacity: clamp01(t * 2.0),
        scaleX: Math.max(0.06, springP),
        translateX: type === 'flip-left' ? -30 * inv : type === 'flip-right' ? 30 * inv : 0,
        blurPx: speedBlur * 5,
      };
    case 'wipe-right':
    case 'curtain-left':
      return {
        opacity: clamp01(t * 3.2),
        translateX: -16 * inv,
        clipInset: { top: 0, right: inv, bottom: 0, left: 0 },
        blurPx: speedBlur * 3.5,
      };
    case 'wipe-left':
    case 'curtain-right':
      return {
        opacity: clamp01(t * 3.2),
        translateX: 16 * inv,
        clipInset: { top: 0, right: 0, bottom: 0, left: inv },
        blurPx: speedBlur * 3.5,
      };
    case 'wipe-up':
      return {
        opacity: clamp01(t * 3.2),
        translateY: 16 * inv,
        clipInset: { top: inv, right: 0, bottom: 0, left: 0 },
        blurPx: speedBlur * 3.5,
      };
    case 'wipe-down':
      return {
        opacity: clamp01(t * 3.2),
        translateY: -16 * inv,
        clipInset: { top: 0, right: 0, bottom: inv, left: 0 },
        blurPx: speedBlur * 3.5,
      };
    case 'split-reveal':
    case 'diamond-reveal':
    case 'iris-circle':
      return {
        opacity: clamp01(t * 2.6),
        scaleX: 1.04 - 0.04 * p,
        scaleY: 1.04 - 0.04 * p,
        clipInset: { top: 0, right: inv * 0.5, bottom: 0, left: inv * 0.5 },
        blurPx: speedBlur * 4,
      };
    case 'split-vertical':
      return {
        opacity: clamp01(t * 2.6),
        scaleX: 1.03 - 0.03 * p,
        scaleY: 1.03 - 0.03 * p,
        clipInset: { top: inv * 0.5, right: 0, bottom: inv * 0.5, left: 0 },
        blurPx: speedBlur * 4,
      };
    case 'gravity-prism':
      return {
        opacity: clamp01(t * 2.1),
        translateY: 46 * (1 - springP),
        scaleX: 0.82 + 0.18 * springP,
        scaleY: 0.82 + 0.18 * springP,
        blurPx: speedBlur * 12,
      };
    case 'roulette': {
      // High-RPM casino wheel spin -> smooth friction deceleration -> mechanical ratchet settle
      const decel = 1 - Math.pow(1 - t, 3.2);
      const ratchet = t > 0.72 ? Math.sin(((t - 0.72) / 0.28) * Math.PI * 2.2) * (1 - t) * 24 : 0;
      const scale = 0.34 + 0.66 * Math.min(1.045, decel * 1.05) - (t > 0.65 ? (t - 0.65) * 0.12 : 0);
      return {
        opacity: clamp01(t * 3.8),
        scaleX: Math.max(0.25, scale),
        scaleY: Math.max(0.25, scale),
        rotationDeg: -720 * (1 - decel) + ratchet,
        blurPx: t < 0.55 ? (1 - t / 0.55) * 6 : 0,
      };
    }
    case 'mask-reveal-up':
      return {
        opacity: clamp01(t * 3.0),
        translateY: 32 * inv,
        clipInset: { top: 0, right: 0, bottom: inv, left: 0 },
        blurPx: speedBlur * 3.5,
      };
    case 'typewriter-cursor':
      return {
        opacity: 1,
        clipInset: { top: 0, right: Math.max(0, 1 - Math.floor(t * 16) / 16), bottom: 0, left: 0 },
      };
    case 'text-scramble':
      return {
        opacity: clamp01(t * 2.6),
        translateX: t < 0.7 ? Math.sin(t * 58) * (1 - t) * 6 : 0,
        blurPx: t < 0.7 ? (1 - t) * 6.5 : 0,
      };
    case 'word-pop':
      return {
        opacity: clamp01(t * 2.8),
        translateY: 22 * (1 - springP),
        scaleX: Math.max(0.45, 0.58 + 0.42 * springP),
        scaleY: Math.max(0.45, 0.58 + 0.42 * springP),
        blurPx: speedBlur * 4,
      };
    case 'highlighter-swipe':
      return {
        opacity: clamp01(t * 2.5),
        clipInset: { top: 0, right: inv, bottom: 0, left: 0 },
        scaleX: 0.98 + 0.02 * p,
        scaleY: 0.98 + 0.02 * p,
      };
    case 'ken-burns':
      return {
        opacity: clamp01(t * 1.9),
        scaleX: 1.18 - 0.18 * p,
        scaleY: 1.18 - 0.18 * p,
        translateX: -14 * inv,
        translateY: -8 * inv,
        blurPx: speedBlur * 3,
      };
    case 'polaroid-drop':
      return {
        opacity: clamp01(t * 2.2),
        translateY: -78 * (1 - springP),
        rotationDeg: -9 * (1 - springP),
        scaleX: 1.24 - 0.24 * springP,
        scaleY: 1.24 - 0.24 * springP,
        blurPx: speedBlur * 7,
      };
    case 'tilt-card-3d':
      return {
        opacity: clamp01(t * 2.1),
        translateY: 28 * (1 - springP),
        scaleX: Math.max(0.68, 0.8 + 0.2 * springP),
        scaleY: Math.max(0.75, 0.88 + 0.12 * springP),
        rotationDeg: -4 * inv,
        blurPx: speedBlur * 5,
      };
    case 'color-wash-shift':
      return {
        opacity: clamp01(t * 2.0),
        scaleX: 1.05 - 0.05 * p,
        scaleY: 1.05 - 0.05 * p,
        blurPx: speedBlur * 8,
      };
    case 'trim-paths':
      return {
        opacity: clamp01(t * 3.0),
        clipInset: { top: 0, right: inv, bottom: 0, left: 0 },
        scaleX: 0.97 + 0.03 * p,
        scaleY: 0.97 + 0.03 * p,
      };
    case 'liquid-blob':
      return {
        opacity: clamp01(t * 2.3),
        scaleX: Math.max(0.35, 0.48 + 0.52 * springP + dampedWave * 0.18),
        scaleY: Math.max(0.35, 0.56 + 0.44 * springP - dampedWave * 0.16),
        rotationDeg: -8 * inv,
        blurPx: speedBlur * 7,
      };
    case 'counter-rollup':
      return {
        opacity: clamp01(t * 2.5),
        translateY: 36 * (1 - springP),
        scaleY: 0.82 + 0.18 * springP,
        blurPx: speedBlur * 5,
      };
    case 'stagger-cascade':
      return {
        opacity: clamp01(t * 2.2),
        translateX: -24 * (1 - springP),
        translateY: 28 * (1 - springP),
        scaleX: 0.92 + 0.08 * springP,
        scaleY: 0.92 + 0.08 * springP,
        blurPx: speedBlur * 5,
      };
    case 'chart-grow':
      return {
        opacity: clamp01(t * 2.6),
        scaleY: Math.max(0.08, springP),
        translateY: elHeight * 0.5 * (1 - Math.max(0.08, springP)),
        blurPx: speedBlur * 3,
      };
    case 'radial-burst':
      return {
        opacity: clamp01(t * 2.4),
        scaleX: Math.max(0.2, 0.28 + 0.72 * springP),
        scaleY: Math.max(0.2, 0.28 + 0.72 * springP),
        rotationDeg: -16 * (1 - springP),
        blurPx: speedBlur * 8,
      };
    case 'pendulum-swing':
      return {
        opacity: clamp01(t * 2.3),
        rotationDeg: -34 * Math.cos(t * Math.PI * 2.2) * Math.exp(-3.2 * t),
        translateY: -10 * inv,
        blurPx: speedBlur * 4,
      };
    case 'magnetic-snap':
      return {
        opacity: clamp01(t * 2.4),
        translateX: -64 * (1 - springP),
        scaleX: 1 + 0.1 * speedBlur - dampedWave * 0.08,
        scaleY: 1 - 0.06 * speedBlur + dampedWave * 0.06,
        blurPx: speedBlur * 7,
      };
    case 'glitch-jitter': {
      const jitter = t < 0.75 ? Math.sin(t * 72) * (1 - t) * 14 : 0;
      return {
        opacity: t < 0.2 ? clamp01(t * 5) : t < 0.32 ? 0.55 : 1,
        translateX: jitter,
        translateY: t < 0.75 ? Math.cos(t * 55) * (1 - t) * 5 : 0,
        blurPx: t < 0.65 ? (1 - t) * 4 : 0,
      };
    }
    case 'stop-motion-boil': {
      const stepT = Math.floor(t * 6) / 6;
      return {
        opacity: clamp01(stepT * 1.5 + 0.2),
        translateY: 16 * (1 - stepT),
        rotationDeg: (Math.floor(t * 6) % 2 === 0 ? -2.2 : 2.2) * (1 - stepT),
        scaleX: 0.92 + 0.08 * stepT,
        scaleY: 0.92 + 0.08 * stepT,
      };
    }
    case 'neon-flicker': {
      const flick =
        t < 0.14 ? 0.1 : t < 0.26 ? 0.9 : t < 0.36 ? 0.2 : t < 0.5 ? 1 : t < 0.6 ? 0.45 : 1;
      return {
        opacity: flick,
        scaleX: 0.98 + 0.02 * p,
        scaleY: 0.98 + 0.02 * p,
        blurPx: t < 0.5 ? (1 - flick) * 5 : 0,
      };
    }
    case 'liquid-fill':
      return {
        opacity: clamp01(t * 2.8),
        clipInset: { top: inv, right: 0, bottom: 0, left: 0 },
        translateY: 14 * inv,
        scaleX: 1 + dampedWave * 0.05,
        scaleY: 1 - dampedWave * 0.04,
      };
    default:
      return { opacity: p };
  }
}

function evaluateEmphasis(
  type: EmphasisAnimationType | undefined,
  activeElapsedSec: number
): Partial<ElementVideoTransform> {
  if (!type || type === 'none' || activeElapsedSec < 0) return {};
  const w = activeElapsedSec * Math.PI * 2;

  switch (type) {
    case 'pulse':
    case 'breathe':
    case 'zoom-pulse':
    case 'focus-pop':
    case 'pop-beat': {
      const amp = type === 'breathe' ? 0.042 : type === 'focus-pop' ? 0.085 : 0.068;
      const freq = type === 'pop-beat' ? 0.95 : 0.48;
      const wave = Math.sin(w * freq) + 0.18 * Math.sin(w * freq * 2);
      const s = 1 + wave * amp;
      return { scaleX: s, scaleY: s, translateY: -Math.max(0, wave) * 2.5 };
    }
    case 'heartbeat': {
      const cycle = (activeElapsedSec * 0.68) % 1;
      const beat =
        cycle < 0.14
          ? Math.sin((cycle / 0.14) * Math.PI) * 0.11
          : cycle >= 0.22 && cycle < 0.36
          ? Math.sin(((cycle - 0.22) / 0.14) * Math.PI) * 0.08
          : 0;
      return { scaleX: 1 + beat, scaleY: 1 + beat };
    }
    case 'float-loop':
    case 'bob-soft':
    case 'levitate':
    case 'bounce-gentle':
    case 'bounce-3d': {
      const amp = type === 'bob-soft' ? 6.5 : type === 'levitate' ? 12 : 10;
      const lift = Math.sin(w * 0.44);
      const s = 1 + Math.max(0, lift) * 0.025;
      return { translateY: lift * -amp, scaleX: s, scaleY: s };
    }
    case 'orbit-float':
      return {
        translateX: Math.cos(w * 0.4) * 8,
        translateY: Math.sin(w * 0.4) * 7 - 3,
        scaleX: 1 + Math.sin(w * 0.4) * 0.02,
        scaleY: 1 + Math.sin(w * 0.4) * 0.02,
      };
    case 'teeter':
    case 'swing':
    case 'sway':
    case 'pendulum':
    case 'bell-ring':
    case 'swing-3d': {
      const amp = type === 'bell-ring' ? 9 : type === 'swing' ? 7 : 5;
      return {
        rotationDeg: Math.sin(w * 0.62) * amp,
        translateX: type === 'sway' ? Math.sin(w * 0.62) * 7 : 0,
      };
    }
    case 'wobble':
    case 'tilt-shake':
    case 'head-shake':
    case 'vibrate':
    case 'glitch-micro': {
      const burst = type === 'vibrate' || type === 'glitch-micro' ? (((activeElapsedSec % 2.4) > 1.85) ? 1 : 0) : 1;
      return {
        translateX: burst * Math.sin(w * 2.8) * (type === 'vibrate' || type === 'glitch-micro' ? 4 : 6.5),
        rotationDeg: burst * Math.sin(w * 2.8) * (type === 'wobble' ? 4.2 : 1.8),
      };
    }
    case 'jello':
    case 'rubber-loop':
    case 'squash-stretch':
    case 'jelly-bounce': {
      const sq = Math.sin(w * 0.8) * 0.095;
      return {
        scaleX: 1 + sq,
        scaleY: 1 - sq,
        translateY: type === 'jelly-bounce' || type === 'squash-stretch' ? -Math.max(0, -sq) * 75 : 0,
      };
    }
    case 'tada': {
      const s = 1 + Math.sin(w * 0.65) * 0.075;
      return { scaleX: s, scaleY: s, rotationDeg: Math.sin(w * 2.4) * 4.5 };
    }
    case 'spin-slow':
      return { rotationDeg: (activeElapsedSec * 42) % 360 };
    case 'roulette': {
      // Anticipation wind-up -> 3x spin -> mechanical ratchet overshoot settle
      const cycle = (activeElapsedSec % 3.6) / 3.6;
      if (cycle < 0.07) {
        const wUp = Math.sin((cycle / 0.07) * Math.PI);
        return { rotationDeg: -22 * wUp, scaleX: 1 - 0.04 * wUp, scaleY: 1 - 0.04 * wUp };
      }
      const spinPhase = clamp01((cycle - 0.07) / 0.83);
      const decel = 1 - Math.pow(1 - spinPhase, 3.2);
      const ratchet = spinPhase > 0.78 ? Math.sin(((spinPhase - 0.78) / 0.22) * Math.PI * 2.2) * (1 - spinPhase) * 28 : 0;
      const lift = Math.sin(spinPhase * Math.PI) * 0.05;
      return { rotationDeg: decel * 1080 + ratchet, scaleX: 1 + lift, scaleY: 1 + lift };
    }
    case 'aurora-pulse':
      return {
        translateY: Math.sin(w * 0.45) * -6,
        scaleX: 1 + Math.sin(w * 0.45) * 0.03,
        scaleY: 1 + Math.sin(w * 0.45) * 0.03,
      };
    case 'shimmer':
    case 'flash-soft':
    case 'twinkle':
    case 'neon-glow':
    case 'glow-gold':
    case 'glow-emerald':
    case 'glow-rose':
    case 'color-glow':
    case 'ripple-pulse':
    case 'sonar-ring': {
      const glowWave = 0.5 + 0.5 * Math.sin(w * 0.65);
      return {
        opacity: 0.86 + 0.14 * glowWave,
        scaleX: 1 + glowWave * 0.028,
        scaleY: 1 + glowWave * 0.028,
      };
    }
    case 'breathing-glow': {
      const breath = 0.5 + 0.5 * Math.sin(w * 0.36);
      return {
        opacity: 0.9 + 0.1 * breath,
        scaleX: 1 + breath * 0.032,
        scaleY: 1 + breath * 0.032,
      };
    }
    case 'hand-drawn-boil': {
      const frame = Math.floor(activeElapsedSec * 9) % 4;
      const dx = frame === 1 ? 1.4 : frame === 2 ? -1.4 : frame === 3 ? 0.8 : -0.6;
      const dy = frame === 1 ? -1.2 : frame === 2 ? 1.2 : frame === 3 ? 0.6 : -0.6;
      const rot = frame === 1 ? 0.9 : frame === 2 ? -1.1 : frame === 3 ? 0.6 : -0.5;
      return { translateX: dx, translateY: dy, rotationDeg: rot };
    }
    case 'aggressive-rumble': {
      const burst = (activeElapsedSec % 1.4) < 0.45 ? 1 : 0;
      return {
        translateX: burst * Math.sin(w * 9.5) * 6.5,
        translateY: burst * Math.cos(w * 11.2) * 3.2,
        rotationDeg: burst * Math.sin(w * 8.4) * 3.2,
      };
    }
    case 'flip-gentle':
    case 'flip-card-peek':
    case 'tilt-3d':
    case 'wave-skew':
      return {
        scaleX: 0.88 + 0.12 * Math.cos(w * 0.52),
        translateY: -Math.abs(Math.sin(w * 0.52)) * 3.5,
      };
    default:
      return {};
  }
}

function evaluateExit(
  type: ExitAnimationType | undefined,
  rawP: number,
  elWidth: number,
  elHeight: number
): Partial<ElementVideoTransform> {
  if (!type || type === 'none' || rawP <= 0) return {};
  const t = clamp01(rawP);
  // Anticipation curve: slight pull-back in first 22% before kinetic acceleration out
  const antic = t < 0.22 ? Math.sin((t / 0.22) * Math.PI) : 0;
  const moveT = t < 0.2 ? 0 : clamp01((t - 0.2) / 0.8);
  const p = applyAnimationEasing(moveT, 'ease-in-out');
  const rem = clamp01(1 - applyAnimationEasing(t, 'ease-in-out'));
  const exitBlur = Math.pow(moveT, 1.4);

  switch (type) {
    case 'fade-out':
      return { opacity: rem, translateY: -12 * p, scaleX: 1 - 0.04 * p, scaleY: 1 - 0.04 * p, blurPx: exitBlur * 6 };
    case 'fly-out-left':
    case 'skew-out-left':
      return {
        opacity: rem,
        translateX: 14 * antic - Math.max(105, elWidth * 0.72) * p,
        rotationDeg: -4 * p,
        blurPx: exitBlur * 10,
      };
    case 'fly-out-right':
    case 'skew-out-right':
    case 'lightspeed-out':
      return {
        opacity: rem,
        translateX: -14 * antic + Math.max(110, elWidth * (type === 'lightspeed-out' ? 0.95 : 0.72)) * p,
        rotationDeg: 4 * p,
        scaleX: 1 + (type === 'lightspeed-out' ? 0.18 : 0.06) * p,
        blurPx: exitBlur * (type === 'lightspeed-out' ? 14 : 10),
      };
    case 'fly-out-top':
    case 'float-out':
      return {
        opacity: rem,
        translateY: 10 * antic - Math.max(66, elHeight * 0.56) * p,
        scaleX: 1 - 0.06 * p,
        scaleY: 1 - 0.06 * p,
        blurPx: exitBlur * 8,
      };
    case 'fly-out-bottom':
    case 'float-out-down':
    case 'drop-out':
      return {
        opacity: rem,
        translateY: -14 * antic + Math.max(76, elHeight * 0.65) * p,
        rotationDeg: type === 'drop-out' ? -4 * antic + 18 * p : 0,
        blurPx: exitBlur * 8,
      };
    case 'glide-out-diagonal':
      return {
        opacity: rem,
        translateX: -10 * antic + 88 * p,
        translateY: -8 * antic + 62 * p,
        rotationDeg: 8 * p,
        scaleX: 1 - 0.14 * p,
        scaleY: 1 - 0.14 * p,
        blurPx: exitBlur * 9,
      };
    case 'zoom-out':
    case 'pop-out': {
      const s = 1 + (type === 'pop-out' ? 0.12 : 0.04) * antic - 0.44 * p;
      return { opacity: rem, scaleX: Math.max(0.1, s), scaleY: Math.max(0.1, s), blurPx: exitBlur * 8 };
    }
    case 'blur-out':
      return { opacity: rem, scaleX: 1 + 0.08 * p, scaleY: 1 + 0.08 * p, blurPx: exitBlur * 18 };
    case 'shrink-spin-out':
    case 'spiral-out':
      return {
        opacity: rem,
        scaleX: Math.max(0.1, 1 + 0.05 * antic - 0.85 * p),
        scaleY: Math.max(0.1, 1 + 0.05 * antic - 0.85 * p),
        translateX: type === 'spiral-out' ? 60 * p : 0,
        translateY: type === 'spiral-out' ? -42 * p : 0,
        rotationDeg: -14 * antic + (type === 'spiral-out' ? 320 : 220) * p,
        blurPx: exitBlur * 10,
      };
    case 'roll-out-right':
      return {
        opacity: rem,
        translateX: -12 * antic + 125 * p,
        rotationDeg: -8 * antic + 62 * p,
        blurPx: exitBlur * 8,
      };
    case 'flip-out-up':
    case 'flip-out-down':
      return {
        opacity: rem,
        scaleY: Math.max(0.05, 1 - 0.95 * p),
        translateY: (type === 'flip-out-up' ? -24 : 24) * p,
        blurPx: exitBlur * 6,
      };
    case 'swivel-out':
    case 'door-close':
      return {
        opacity: rem,
        scaleX: Math.max(0.05, 1 - 0.95 * p),
        blurPx: exitBlur * 6,
      };
    case 'wipe-out-left':
      return { opacity: rem > 0.05 ? 1 : 0, translateX: -12 * p, clipInset: { top: 0, right: p, bottom: 0, left: 0 }, blurPx: exitBlur * 4 };
    case 'wipe-out-right':
      return { opacity: rem > 0.05 ? 1 : 0, translateX: 12 * p, clipInset: { top: 0, right: 0, bottom: 0, left: p }, blurPx: exitBlur * 4 };
    case 'wipe-out-up':
      return { opacity: rem > 0.05 ? 1 : 0, translateY: -12 * p, clipInset: { top: 0, right: 0, bottom: p, left: 0 }, blurPx: exitBlur * 4 };
    case 'wipe-out-down':
      return { opacity: rem > 0.05 ? 1 : 0, translateY: 12 * p, clipInset: { top: p, right: 0, bottom: 0, left: 0 }, blurPx: exitBlur * 4 };
    case 'split-out-h':
    case 'iris-out':
      return { opacity: rem > 0.05 ? 1 : 0, scaleX: 1 - 0.08 * p, scaleY: 1 - 0.08 * p, clipInset: { top: 0, right: p * 0.5, bottom: 0, left: p * 0.5 } };
    case 'split-out-v':
      return { opacity: rem > 0.05 ? 1 : 0, scaleX: 1 - 0.08 * p, scaleY: 1 - 0.08 * p, clipInset: { top: p * 0.5, right: 0, bottom: p * 0.5, left: 0 } };
    case 'prism-dissolve':
      return {
        opacity: rem,
        translateY: -34 * p,
        scaleX: 1 + 0.05 * antic - 0.12 * p,
        scaleY: 1 + 0.05 * antic - 0.12 * p,
        blurPx: exitBlur * 15,
      };
    default:
      return { opacity: rem };
  }
}

/**
 * Evaluates full WYSIWYG transform & visibility of a CanvasElement at `slideTimeSec`,
 * combining Timeline window, Entrance, Emphasis, Exit, and Motion Path animations.
 */
export function evaluateElementVideoTransform(
  el: CanvasElement,
  slideTimeSec: number,
  slideDurationSec: number
): ElementVideoTransform {
  const baseOpacity = el.opacity ?? 1;
  if (el.hidden) {
    return {
      visible: false,
      opacity: 0,
      translateX: 0,
      translateY: 0,
      scaleX: 1,
      scaleY: 1,
      rotationDeg: 0,
      blurPx: 0,
    };
  }

  const startSec = Math.max(0, el.startTime ?? 0);
  const effectiveDur = Math.max(0.2, el.duration ?? slideDurationSec);
  const endSec = startSec + effectiveDur;

  // Before element appears on timeline
  const delaySec = Math.max(0, (el.animation?.delayMs ?? 0) / 1000);
  const appearSec = startSec + delaySec;
  if (slideTimeSec < appearSec - 0.0001) {
    return {
      visible: false,
      opacity: 0,
      translateX: 0,
      translateY: 0,
      scaleX: 1,
      scaleY: 1,
      rotationDeg: 0,
      blurPx: 0,
    };
  }

  // After element exits timeline (only if element explicitly ends before slide ends)
  const exitsBeforeSlideEnd = endSec < slideDurationSec - 0.05;
  if (exitsBeforeSlideEnd && slideTimeSec > endSec + 0.0001) {
    return {
      visible: false,
      opacity: 0,
      translateX: 0,
      translateY: 0,
      scaleX: 1,
      scaleY: 1,
      rotationDeg: 0,
      blurPx: 0,
    };
  }

  let opacity = baseOpacity;
  let translateX = 0;
  let translateY = 0;
  let scaleX = 1;
  let scaleY = 1;
  let rotationDeg = 0;
  let blurPx = 0;
  let clipInset: ElementVideoTransform['clipInset'];

  // 1. Entrance animation
  const entranceType = el.animation?.entrance ?? 'none';
  const entranceDurSec = Math.max(0.08, (el.animation?.durationMs ?? 500) / 1000);
  const sinceAppear = Math.max(0, slideTimeSec - appearSec);
  if (entranceType !== 'none' && sinceAppear < entranceDurSec) {
    const ent = evaluateEntrance(
      entranceType,
      sinceAppear / entranceDurSec,
      el.animation?.easing ?? 'smooth',
      el.width,
      el.height
    );
    if (ent.opacity !== undefined) opacity *= ent.opacity;
    if (ent.translateX) translateX += ent.translateX;
    if (ent.translateY) translateY += ent.translateY;
    if (ent.scaleX !== undefined) scaleX *= ent.scaleX;
    if (ent.scaleY !== undefined) scaleY *= ent.scaleY;
    if (ent.rotationDeg) rotationDeg += ent.rotationDeg;
    if (ent.blurPx) blurPx += ent.blurPx;
    if (ent.clipInset) clipInset = ent.clipInset;
  }

  // 2. Emphasis animation (once entrance finishes)
  const emphasisElapsed = sinceAppear - (entranceType !== 'none' ? entranceDurSec : 0);
  if (el.animation?.emphasis && el.animation.emphasis !== 'none' && emphasisElapsed > 0) {
    const emp = evaluateEmphasis(el.animation.emphasis, emphasisElapsed);
    if (emp.opacity !== undefined) opacity *= emp.opacity;
    if (emp.translateX) translateX += emp.translateX;
    if (emp.translateY) translateY += emp.translateY;
    if (emp.scaleX !== undefined) scaleX *= emp.scaleX;
    if (emp.scaleY !== undefined) scaleY *= emp.scaleY;
    if (emp.rotationDeg) rotationDeg += emp.rotationDeg;
  }

  // 3. Motion Path trajectory
  if (hasActiveMotionPath(el.motionPath)) {
    const offset = evaluateMotionPathAtTime(el.motionPath, slideTimeSec, startSec);
    translateX += offset.x;
    translateY += offset.y;
  }

  // 4. Exit animation near element's end time
  const exitType = el.animation?.exit;
  if (exitType && exitType !== 'none') {
    const exitDurSec = Math.max(0.1, (el.animation?.exitDurationMs ?? 420) / 1000);
    const actualEnd = Math.min(endSec, slideDurationSec);
    const exitStart = Math.max(appearSec, actualEnd - exitDurSec);
    if (slideTimeSec > exitStart) {
      const exitP = clamp01((slideTimeSec - exitStart) / exitDurSec);
      const ex = evaluateExit(exitType, exitP, el.width, el.height);
      if (ex.opacity !== undefined) opacity *= ex.opacity;
      if (ex.translateX) translateX += ex.translateX;
      if (ex.translateY) translateY += ex.translateY;
      if (ex.scaleX !== undefined) scaleX *= ex.scaleX;
      if (ex.scaleY !== undefined) scaleY *= ex.scaleY;
      if (ex.rotationDeg) rotationDeg += ex.rotationDeg;
      if (ex.blurPx) blurPx += ex.blurPx;
      if (ex.clipInset) clipInset = ex.clipInset;
    }
  }

  return {
    visible: opacity > 0.002,
    opacity: clamp01(opacity),
    translateX,
    translateY,
    scaleX,
    scaleY,
    rotationDeg,
    blurPx,
    clipInset,
  };
}

/**
 * Evaluates outgoing & incoming slide frame transforms during an automated transition.
 */
export function evaluateSlideTransitionState(
  transition: SlideTransitionType,
  rawProgress: number,
  stageW = 960,
  stageH = 540
): SlideTransitionFrameState {
  const t = clamp01(rawProgress);
  const p = applyAnimationEasing(t, 'ease-in-out');
  const inv = 1 - p;
  const midPeak = Math.sin(t * Math.PI);

  const base: SlideTransitionFrameState = {
    fromAlpha: 1,
    fromDx: 0,
    fromDy: 0,
    fromScale: 1,
    fromBlurPx: 0,
    toAlpha: 1,
    toDx: 0,
    toDy: 0,
    toScale: 1,
    toBlurPx: 0,
    clipMode: 'none',
    toClipProgress: 1,
  };

  switch (transition) {
    case 'none':
      return { ...base, fromAlpha: 0, toAlpha: 1 };
    case 'fade':
      return {
        ...base,
        fromAlpha: inv,
        fromScale: 1 - 0.02 * p,
        toAlpha: p,
        toScale: 1.022 - 0.022 * p,
        toBlurPx: inv * 4.5,
      };
    case 'morph':
      return {
        ...base,
        fromAlpha: inv,
        fromScale: 1 + 0.08 * p,
        fromBlurPx: midPeak * 12,
        toAlpha: clamp01(p * 1.15),
        toScale: 0.9 + 0.1 * p,
        toBlurPx: inv * 11,
      };
    case 'parallax-slide':
      return {
        ...base,
        fromAlpha: clamp01(1 - p * 0.8),
        fromDx: -stageW * 0.45 * p,
        fromScale: 1 - 0.07 * p,
        fromBlurPx: p * 6,
        toAlpha: clamp01(p * 1.25),
        toDx: stageW * inv,
        toScale: 0.94 + 0.06 * p,
        toBlurPx: inv * 7,
      };
    case 'directional-blur':
      return {
        ...base,
        fromAlpha: inv,
        fromDx: -stageW * 0.14 * p,
        fromBlurPx: midPeak * 18,
        toAlpha: p,
        toDx: stageW * 0.14 * inv,
        toBlurPx: inv * 18,
      };
    case 'match-cut':
      return {
        ...base,
        fromAlpha: p < 0.5 ? 1 - p * 1.2 : 0,
        fromScale: 1 + 0.12 * p,
        fromBlurPx: midPeak * 8,
        toAlpha: p >= 0.35 ? clamp01((p - 0.35) / 0.45) : 0,
        toScale: 1.12 - 0.12 * p,
        toBlurPx: inv * 8,
      };
    case 'match-action':
      return {
        ...base,
        fromDx: -stageW * p,
        fromBlurPx: midPeak * 9,
        toDx: stageW * inv,
        toBlurPx: midPeak * 9,
      };
    case 'j-cut':
    case 'l-cut':
      return {
        ...base,
        fromAlpha: inv,
        fromScale: 1 - 0.02 * p,
        toAlpha: p,
        toScale: 1.02 - 0.02 * p,
        toBlurPx: inv * 4,
      };
    case 'push-left':
    case 'whip-pan':
    case 'speed-ramp':
      return {
        ...base,
        fromDx: -stageW * p,
        fromScale: 1 - 0.05 * midPeak,
        fromBlurPx: midPeak * (transition === 'whip-pan' ? 18 : transition === 'speed-ramp' ? 15 : 6),
        toDx: stageW * inv,
        toScale: 1 - 0.05 * midPeak,
        toBlurPx: midPeak * (transition === 'whip-pan' ? 20 : transition === 'speed-ramp' ? 16 : 7),
      };
    case 'push-right':
      return {
        ...base,
        fromDx: stageW * p,
        fromScale: 1 - 0.04 * midPeak,
        fromBlurPx: midPeak * 6,
        toDx: -stageW * inv,
        toScale: 1 - 0.04 * midPeak,
        toBlurPx: midPeak * 7,
      };
    case 'uncover':
      return {
        ...base,
        fromDy: -stageH * p,
        fromBlurPx: p * 5,
        toAlpha: 1,
        toScale: 0.96 + 0.04 * p,
        toBlurPx: inv * 4,
      };
    case 'wipe-left':
    case 'wipe-diagonal':
    case 'blinds-sweep':
    case 'kinetic-type-wipe':
    case 'color-wash':
      return {
        ...base,
        fromAlpha: transition === 'color-wash' ? inv : 1,
        toScale: 1.04 - 0.04 * p,
        toBlurPx: inv * (transition === 'kinetic-type-wipe' ? 7 : 4),
        clipMode: 'wipe-left',
        toClipProgress: p,
      };
    case 'curtain-split':
    case 'cinema-iris':
    case 'doorway-open':
      return {
        ...base,
        fromAlpha: inv * 0.9 + 0.1,
        fromScale: 1 - 0.04 * p,
        toScale: (transition === 'doorway-open' ? 0.86 : 1.08) + (transition === 'doorway-open' ? 0.14 : -0.08) * p,
        toBlurPx: inv * 6,
        clipMode: 'curtain-split',
        toClipProgress: p,
      };
    case 'prism-fold':
      return {
        ...base,
        fromAlpha: inv,
        fromScale: 1 + 0.06 * p,
        fromBlurPx: p * 8,
        toAlpha: clamp01(p * 1.18),
        toScale: 1.1 - 0.1 * p,
        toBlurPx: inv * 10,
        clipMode: 'curtain-split',
        toClipProgress: p,
      };
    case 'zoom':
    case 'zoom-through':
    case 'canvas-zoom':
    case 'depth-push':
    case 'whip-zoom-bw':
    case 'spin-swirl':
    case 'vortex-portal':
      return {
        ...base,
        fromAlpha: transition === 'whip-zoom-bw' ? clamp01(1 - t * 2.2) : inv,
        fromScale: 1 + (transition === 'zoom-through' || transition === 'depth-push' ? 0.34 : 0.15) * p,
        fromBlurPx: p * (transition === 'whip-zoom-bw' ? 14 : 10),
        toAlpha: transition === 'whip-zoom-bw' ? clamp01((t - 0.4) * 1.9) : clamp01(p * 1.15),
        toScale:
          transition === 'zoom-through' || transition === 'depth-push'
            ? 1.42 - 0.42 * p
            : transition === 'canvas-zoom'
            ? 0.68 + 0.32 * p
            : 0.78 + 0.22 * p,
        toBlurPx: inv * 11,
      };
    case 'cube-spin':
    case 'card-flip':
    case 'origami-fold':
      return {
        ...base,
        fromAlpha: p < 0.5 ? 1 : 0,
        fromScale: Math.max(0.08, 1 - p * 1.9),
        fromBlurPx: p < 0.5 ? p * 8 : 0,
        toAlpha: p >= 0.5 ? 1 : 0,
        toScale: Math.max(0.08, (p - 0.5) * 2),
        toBlurPx: p >= 0.5 ? (1 - p) * 8 : 0,
      };
    case 'flip-vertical':
    case 'page-curl':
      return {
        ...base,
        fromAlpha: inv,
        fromDy: -stageH * 0.28 * p,
        fromScale: 1 - 0.06 * p,
        fromBlurPx: p * 5,
        toAlpha: p,
        toDy: stageH * 0.22 * inv,
        toScale: 0.94 + 0.06 * p,
        toBlurPx: inv * 6,
      };
    default:
      return { ...base, fromAlpha: 1, toAlpha: p };
  }
}

/**
 * Computes exact audio segments (narration + object audio + slide/scene/global background music
 * with ducking, muteGlobalMusic, smooth crossfade, and unmuted video auto-silence) across the video.
 */
export function computeVideoAudioMixPlan(
  course: Course,
  planSlides: VideoTimelineSlidePlan[],
  includeAudio: boolean
): VideoAudioTrackSegment[] {
  if (!includeAudio || planSlides.length === 0) return [];

  const segments: VideoAudioTrackSegment[] = [];

  for (let i = 0; i < planSlides.length; i++) {
    const ps = planSlides[i];
    const slide: Slide | undefined = course.slides[ps.slideIndex];
    if (!slide) continue;

    let hasActiveNarration = false;

    // 1. Slide Narration Audio (honors J-Cut audio pre-lead & L-Cut audio carryover)
    if (slide.audio?.src && !slide.audio.muted) {
      const safeSrc = sanitizeSafeAudioSrc(slide.audio.src);
      if (safeSrc) {
        hasActiveNarration = true;
        const offset = Math.max(0, slide.audio.startTime ?? 0);
        const jCutLead = ps.transition === 'j-cut' && i > 0 ? 0.35 : 0;
        const nextSlidePlan = planSlides[i + 1];
        const lCutCarry = nextSlidePlan?.transition === 'l-cut' ? 0.35 : 0;
        const startSec = Math.max(
          0,
          ps.startSec + Math.min(offset, Math.max(0, ps.durationSec - 0.1)) - jCutLead
        );
        const maxDur = slide.audio.durationSeconds
          ? Math.min(slide.audio.durationSeconds, ps.startSec + ps.durationSec + lCutCarry - startSec)
          : ps.startSec + ps.durationSec + lCutCarry - startSec;
        const endSec = Math.min(
          ps.startSec + ps.durationSec + lCutCarry,
          startSec + Math.max(0.1, maxDur)
        );
        segments.push({
          id: `narration-${slide.id}`,
          kind: 'narration',
          src: safeSrc,
          startSec,
          endSec,
          trimStartSec: Math.max(0, slide.audio.trimStart ?? 0),
          gain: Math.max(0, Math.min(1, slide.audio.volume ?? 0.9)),
          loop: Boolean(slide.audio.loop),
          fadeInSec: jCutLead > 0 ? 0.22 : 0.05,
          fadeOutSec: lCutCarry > 0 ? 0.24 : 0.12,
          slideIndex: i,
        });
      }
    }

    // 2. Base Layer Object Audio Elements
    const baseLayer = slide.layers.find((l) => l.kind === 'base') ?? slide.layers[0];
    for (const el of baseLayer?.elements ?? []) {
      if (el.hidden || el.type !== 'audio' || el.audioMuted || !el.src) continue;
      const safeSrc = sanitizeSafeAudioSrc(el.src);
      if (!safeSrc) continue;
      hasActiveNarration = true;
      const startSec = ps.startSec + Math.max(0, el.startTime ?? 0);
      if (startSec >= ps.startSec + ps.durationSec) continue;
      const elDur = Math.max(0.2, el.audioDurationSeconds || el.duration || ps.durationSec);
      const endSec = Math.min(ps.startSec + ps.durationSec, startSec + elDur);
      segments.push({
        id: `obj-audio-${el.id}`,
        kind: 'object-audio',
        src: safeSrc,
        startSec,
        endSec,
        trimStartSec: Math.max(0, el.audioTrimStart ?? 0),
        gain: Math.max(0, Math.min(1, el.audioVolume ?? 0.85)),
        loop: Boolean(el.audioLoop),
        fadeInSec: 0.05,
        fadeOutSec: 0.12,
        slideIndex: i,
      });
    }

    // 3. Background Music (Slide > Scene > Global, honoring muteGlobalMusic, narration ducking, and video auto-silence)
    const scene = course.scenes.find((sc) => sc.id === slide.sceneId);
    const resolvedMusic = resolveActiveBackgroundMusic(course, slide, scene);
    const hasUnmutedVideo = slideHasActiveUnmutedVideo(slide, baseLayer?.id);

    if (resolvedMusic.audio && resolvedMusic.src) {
      const effectiveGain = computeEffectiveMusicVolume(resolvedMusic.audio, {
        isNarrationSpeaking: hasActiveNarration,
        isVideoActive: hasUnmutedVideo,
        silenceOnVideo: true,
      });

      if (effectiveGain > 0.005) {
        // Merge contiguous slides sharing the same music source & gain seamlessly!
        const prevMusic = [...segments].reverse().find((s) => s.kind === 'music');
        const isContiguousSameTrack =
          prevMusic &&
          prevMusic.src === resolvedMusic.src &&
          Math.abs(prevMusic.endSec - ps.startSec) < 0.05 &&
          Math.abs(prevMusic.gain - effectiveGain) < 0.02;

        if (isContiguousSameTrack && prevMusic) {
          prevMusic.endSec = ps.startSec + ps.durationSec;
        } else {
          segments.push({
            id: `bgm-${slide.id}-${i}`,
            kind: 'music',
            src: resolvedMusic.src,
            startSec: ps.startSec,
            endSec: ps.startSec + ps.durationSec,
            trimStartSec: 0,
            gain: effectiveGain,
            loop: resolvedMusic.audio.loop !== false,
            fadeInSec: i === 0 ? 0.35 : 0.38,
            fadeOutSec: 0.38,
            slideIndex: i,
          });
        }
      }
    }
  }

  return segments;
}

/**
 * Word-wraps multi-paragraph text cleanly for Canvas 2D so lines never overflow or truncate arbitrarily.
 */
export function wrapCanvasTextLines(
  text: string,
  maxWidth: number,
  measureWidth: (s: string) => number
): string[] {
  const safeMaxW = Math.max(24, maxWidth);
  const paragraphs = String(text ?? '').split(/\r?\n/);
  const result: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      result.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (measureWidth(candidate) <= safeMaxW) {
        currentLine = candidate;
      } else {
        if (currentLine) result.push(currentLine);
        // Handle single very long word gracefully
        if (measureWidth(word) > safeMaxW && word.length > 4) {
          let chunk = '';
          for (const ch of word) {
            if (measureWidth(chunk + ch) > safeMaxW && chunk) {
              result.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          currentLine = chunk;
        } else {
          currentLine = word;
        }
      }
    }
    if (currentLine) result.push(currentLine);
  }

  return result;
}
