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
  const p = applyAnimationEasing(rawP, easing);
  const inv = 1 - p;
  const springP = applyAnimationEasing(rawP, 'spring');
  const bounceOvershoot = Math.sin(clamp01(rawP) * Math.PI) * 0.14;

  switch (type) {
    case 'fade':
      return { opacity: p };
    case 'fly-left':
    case 'slide-blur-left':
    case 'lightspeed-in':
    case 'skew-slide':
      return {
        opacity: clamp01(rawP * 1.4),
        translateX: -Math.max(90, elWidth * 0.65) * inv,
        blurPx: type === 'slide-blur-left' ? inv * 8 : 0,
      };
    case 'fly-right':
    case 'slide-blur-right':
      return {
        opacity: clamp01(rawP * 1.4),
        translateX: Math.max(90, elWidth * 0.65) * inv,
        blurPx: type === 'slide-blur-right' ? inv * 8 : 0,
      };
    case 'fly-top':
    case 'float-down':
    case 'elastic-drop':
    case 'drop-scale':
      return {
        opacity: clamp01(rawP * 1.4),
        translateY: -Math.max(55, elHeight * 0.55) * (type === 'elastic-drop' ? 1 - springP : inv),
        scaleX: type === 'drop-scale' ? 1 + 0.18 * inv : 1,
        scaleY: type === 'drop-scale' ? 1 + 0.18 * inv : 1,
      };
    case 'fly-bottom':
    case 'float':
    case 'parallax-rise':
    case 'slide-blur-up':
      return {
        opacity: clamp01(rawP * 1.35),
        translateY: Math.max(42, elHeight * 0.45) * inv,
        blurPx: type === 'slide-blur-up' ? inv * 7 : 0,
      };
    case 'glide-diagonal':
      return {
        opacity: clamp01(rawP * 1.35),
        translateX: -64 * inv,
        translateY: 42 * inv,
      };
    case 'zoom':
    case 'focus-expand':
      return {
        opacity: p,
        scaleX: 0.72 + 0.28 * p,
        scaleY: 0.72 + 0.28 * p,
      };
    case 'zoom-out-in':
      return {
        opacity: p,
        scaleX: 1.28 - 0.28 * p,
        scaleY: 1.28 - 0.28 * p,
      };
    case 'pop-bounce':
    case 'rubber-pop':
    case 'spring-up':
    case 'boomerang-in':
      return {
        opacity: clamp01(rawP * 1.8),
        scaleX: Math.max(0.2, 0.55 + 0.45 * springP + (type === 'rubber-pop' ? bounceOvershoot : 0)),
        scaleY: Math.max(0.2, 0.55 + 0.45 * springP - (type === 'rubber-pop' ? bounceOvershoot * 0.5 : 0)),
        translateY: type === 'spring-up' ? 38 * (1 - springP) : 0,
      };
    case 'bounce-left':
      return {
        opacity: clamp01(rawP * 1.8),
        translateX: -110 * (1 - springP),
      };
    case 'bounce-right':
      return {
        opacity: clamp01(rawP * 1.8),
        translateX: 110 * (1 - springP),
      };
    case 'bounce-up':
      return {
        opacity: clamp01(rawP * 1.8),
        translateY: 85 * (1 - springP),
      };
    case 'blur-reveal':
      return {
        opacity: p,
        blurPx: inv * 12,
        scaleX: 0.96 + 0.04 * p,
        scaleY: 0.96 + 0.04 * p,
      };
    case 'spin-in':
    case 'spiral-in':
    case 'vortex-in':
    case 'newspaper-in':
      return {
        opacity: p,
        scaleX: 0.35 + 0.65 * p,
        scaleY: 0.35 + 0.65 * p,
        rotationDeg: (type === 'vortex-in' || type === 'newspaper-in' ? -360 : -140) * inv,
      };
    case 'roll-in-left':
      return {
        opacity: p,
        translateX: -100 * inv,
        rotationDeg: -75 * inv,
      };
    case 'roll-in-right':
      return {
        opacity: p,
        translateX: 100 * inv,
        rotationDeg: 75 * inv,
      };
    case 'flip-up':
    case 'flip-down':
    case 'fold-open':
      return {
        opacity: clamp01(rawP * 1.5),
        scaleY: Math.max(0.05, p),
      };
    case 'flip-left':
    case 'flip-right':
    case 'swivel':
    case 'door-swing':
    case 'unfold-horizontal':
      return {
        opacity: clamp01(rawP * 1.5),
        scaleX: Math.max(0.05, p),
      };
    case 'wipe-right':
    case 'curtain-left':
      return {
        opacity: clamp01(rawP * 3),
        clipInset: { top: 0, right: inv, bottom: 0, left: 0 },
      };
    case 'wipe-left':
    case 'curtain-right':
      return {
        opacity: clamp01(rawP * 3),
        clipInset: { top: 0, right: 0, bottom: 0, left: inv },
      };
    case 'wipe-up':
      return {
        opacity: clamp01(rawP * 3),
        clipInset: { top: inv, right: 0, bottom: 0, left: 0 },
      };
    case 'wipe-down':
      return {
        opacity: clamp01(rawP * 3),
        clipInset: { top: 0, right: 0, bottom: inv, left: 0 },
      };
    case 'split-reveal':
    case 'diamond-reveal':
    case 'iris-circle':
      return {
        opacity: clamp01(rawP * 2.2),
        clipInset: { top: 0, right: inv * 0.5, bottom: 0, left: inv * 0.5 },
      };
    case 'split-vertical':
      return {
        opacity: clamp01(rawP * 2.2),
        clipInset: { top: inv * 0.5, right: 0, bottom: inv * 0.5, left: 0 },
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
      const amp = type === 'breathe' ? 0.035 : 0.06;
      const freq = type === 'pop-beat' ? 1.1 : 0.55;
      const s = 1 + Math.sin(w * freq) * amp;
      return { scaleX: s, scaleY: s };
    }
    case 'heartbeat': {
      const cycle = (activeElapsedSec * 0.85) % 1;
      const beat =
        cycle < 0.14
          ? Math.sin((cycle / 0.14) * Math.PI) * 0.09
          : cycle >= 0.22 && cycle < 0.36
          ? Math.sin(((cycle - 0.22) / 0.14) * Math.PI) * 0.065
          : 0;
      return { scaleX: 1 + beat, scaleY: 1 + beat };
    }
    case 'float-loop':
    case 'bob-soft':
    case 'levitate':
    case 'bounce-gentle':
    case 'bounce-3d': {
      const amp = type === 'bob-soft' ? 5 : 8;
      return { translateY: Math.sin(w * 0.5) * -amp };
    }
    case 'orbit-float':
      return {
        translateX: Math.cos(w * 0.45) * 6,
        translateY: Math.sin(w * 0.45) * 5,
      };
    case 'teeter':
    case 'swing':
    case 'sway':
    case 'pendulum':
    case 'bell-ring':
    case 'swing-3d':
      return { rotationDeg: Math.sin(w * 0.65) * 5 };
    case 'wobble':
    case 'tilt-shake':
    case 'head-shake':
    case 'vibrate':
    case 'glitch-micro':
      return {
        translateX: Math.sin(w * 2.2) * (type === 'vibrate' || type === 'glitch-micro' ? 2.5 : 4.5),
        rotationDeg: Math.sin(w * 2.2) * (type === 'wobble' ? 3 : 1),
      };
    case 'jello':
    case 'rubber-loop':
    case 'squash-stretch':
    case 'jelly-bounce': {
      const sq = Math.sin(w * 0.85) * 0.055;
      return { scaleX: 1 + sq, scaleY: 1 - sq };
    }
    case 'tada': {
      const s = 1 + Math.sin(w * 0.75) * 0.05;
      return { scaleX: s, scaleY: s, rotationDeg: Math.sin(w * 2.25) * 3.5 };
    }
    case 'spin-slow':
      return { rotationDeg: (activeElapsedSec * 36) % 360 };
    case 'shimmer':
    case 'flash-soft':
    case 'twinkle':
    case 'neon-glow':
    case 'glow-gold':
    case 'glow-emerald':
    case 'glow-rose':
    case 'color-glow':
    case 'ripple-pulse':
    case 'sonar-ring':
      return { opacity: 0.84 + 0.16 * (0.5 + 0.5 * Math.sin(w * 0.75)) };
    case 'flip-gentle':
    case 'flip-card-peek':
    case 'tilt-3d':
    case 'wave-skew':
      return { scaleX: 0.92 + 0.08 * Math.cos(w * 0.55) };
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
  const p = applyAnimationEasing(rawP, 'ease-in-out');
  const rem = 1 - p;

  switch (type) {
    case 'fade-out':
      return { opacity: rem };
    case 'fly-out-left':
    case 'skew-out-left':
      return { opacity: rem, translateX: -Math.max(90, elWidth * 0.6) * p };
    case 'fly-out-right':
    case 'skew-out-right':
    case 'lightspeed-out':
      return { opacity: rem, translateX: Math.max(90, elWidth * 0.6) * p };
    case 'fly-out-top':
    case 'float-out':
      return { opacity: rem, translateY: -Math.max(55, elHeight * 0.5) * p };
    case 'fly-out-bottom':
    case 'float-out-down':
    case 'drop-out':
      return { opacity: rem, translateY: Math.max(55, elHeight * 0.5) * p };
    case 'glide-out-diagonal':
      return { opacity: rem, translateX: 70 * p, translateY: -45 * p };
    case 'zoom-out':
    case 'pop-out':
      return { opacity: rem, scaleX: 1 - 0.35 * p, scaleY: 1 - 0.35 * p };
    case 'blur-out':
      return { opacity: rem, blurPx: p * 12 };
    case 'shrink-spin-out':
    case 'spiral-out':
      return { opacity: rem, scaleX: Math.max(0.1, rem), scaleY: Math.max(0.1, rem), rotationDeg: 180 * p };
    case 'roll-out-right':
      return { opacity: rem, translateX: 110 * p, rotationDeg: 90 * p };
    case 'flip-out-up':
    case 'flip-out-down':
      return { opacity: rem, scaleY: Math.max(0.05, rem) };
    case 'swivel-out':
    case 'door-close':
      return { opacity: rem, scaleX: Math.max(0.05, rem) };
    case 'wipe-out-left':
      return { opacity: rem > 0.05 ? 1 : 0, clipInset: { top: 0, right: p, bottom: 0, left: 0 } };
    case 'wipe-out-right':
      return { opacity: rem > 0.05 ? 1 : 0, clipInset: { top: 0, right: 0, bottom: 0, left: p } };
    case 'wipe-out-up':
      return { opacity: rem > 0.05 ? 1 : 0, clipInset: { top: 0, right: 0, bottom: p, left: 0 } };
    case 'wipe-out-down':
      return { opacity: rem > 0.05 ? 1 : 0, clipInset: { top: p, right: 0, bottom: 0, left: 0 } };
    case 'split-out-h':
    case 'iris-out':
      return { opacity: rem > 0.05 ? 1 : 0, clipInset: { top: 0, right: p * 0.5, bottom: 0, left: p * 0.5 } };
    case 'split-out-v':
      return { opacity: rem > 0.05 ? 1 : 0, clipInset: { top: p * 0.5, right: 0, bottom: p * 0.5, left: 0 } };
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
  const p = applyAnimationEasing(clamp01(rawProgress), 'ease-in-out');
  const inv = 1 - p;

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
    case 'cross-glow':
    case 'film-flash':
      return { ...base, fromAlpha: 1, toAlpha: p };
    case 'soft-drift':
    case 'horizon-mist':
      return {
        ...base,
        fromAlpha: inv,
        fromDx: -stageW * 0.08 * p,
        toAlpha: p,
        toDx: stageW * 0.08 * inv,
        toBlurPx: inv * 5,
      };
    case 'push-left':
    case 'whip-pan':
      return {
        ...base,
        fromDx: -stageW * p,
        toDx: stageW * inv,
        toBlurPx: transition === 'whip-pan' ? Math.sin(p * Math.PI) * 10 : 0,
      };
    case 'push-right':
      return { ...base, fromDx: stageW * p, toDx: -stageW * inv };
    case 'push-up':
      return { ...base, fromDy: -stageH * p, toDy: stageH * inv };
    case 'push-down':
      return { ...base, fromDy: stageH * p, toDy: -stageH * inv };
    case 'uncover':
      return { ...base, fromDy: -stageH * p, toAlpha: 1 };
    case 'wipe-left':
    case 'wipe-diagonal':
    case 'blinds-sweep':
      return { ...base, clipMode: 'wipe-left', toClipProgress: p };
    case 'curtain-split':
    case 'cinema-iris':
    case 'diamond-bloom':
    case 'doorway-open':
      return { ...base, clipMode: 'curtain-split', toClipProgress: p };
    case 'prism-fold':
      return {
        ...base,
        fromAlpha: inv,
        fromScale: 1 + 0.05 * p,
        fromBlurPx: p * 6,
        toAlpha: Math.min(1, p * 1.15),
        toScale: 1.08 - 0.08 * p,
        toBlurPx: inv * 8,
        clipMode: 'curtain-split',
        toClipProgress: p,
      };
    case 'zoom':
    case 'zoom-through':
    case 'rotate-zoom':
    case 'vortex-portal':
      return {
        ...base,
        fromAlpha: inv,
        fromScale: 1 + (transition === 'zoom-through' ? 0.22 : 0.08) * p,
        toAlpha: p,
        toScale: (transition === 'zoom-through' ? 0.78 : 0.9) + (transition === 'zoom-through' ? 0.22 : 0.1) * p,
      };
    case 'blur-morph':
    case 'depth-focus':
      return {
        ...base,
        fromAlpha: inv,
        fromBlurPx: p * 10,
        fromScale: 1.03 * p + 1 * inv,
        toAlpha: p,
        toBlurPx: inv * 10,
        toScale: 0.97 + 0.03 * p,
      };
    case 'cube-spin':
    case 'card-flip':
    case 'origami-fold':
      return {
        ...base,
        fromAlpha: p < 0.5 ? 1 : 0,
        fromScale: Math.max(0.05, 1 - p * 2),
        toAlpha: p >= 0.5 ? 1 : 0,
        toScale: Math.max(0.05, (p - 0.5) * 2),
      };
    case 'flip-vertical':
    case 'page-curl':
      return {
        ...base,
        fromAlpha: inv,
        fromDy: -stageH * 0.25 * p,
        toAlpha: p,
        toDy: stageH * 0.18 * inv,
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

    // 1. Slide Narration Audio
    if (slide.audio?.src && !slide.audio.muted) {
      const safeSrc = sanitizeSafeAudioSrc(slide.audio.src);
      if (safeSrc) {
        hasActiveNarration = true;
        const offset = Math.max(0, slide.audio.startTime ?? 0);
        const startSec = ps.startSec + Math.min(offset, Math.max(0, ps.durationSec - 0.1));
        const maxDur = slide.audio.durationSeconds
          ? Math.min(slide.audio.durationSeconds, ps.startSec + ps.durationSec - startSec)
          : ps.startSec + ps.durationSec - startSec;
        const endSec = Math.min(ps.startSec + ps.durationSec, startSec + Math.max(0.1, maxDur));
        segments.push({
          id: `narration-${slide.id}`,
          kind: 'narration',
          src: safeSrc,
          startSec,
          endSec,
          trimStartSec: Math.max(0, slide.audio.trimStart ?? 0),
          gain: Math.max(0, Math.min(1, slide.audio.volume ?? 0.9)),
          loop: Boolean(slide.audio.loop),
          fadeInSec: 0.05,
          fadeOutSec: 0.12,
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
