import {
  CanvasElement,
  Course,
  Slide,
  SlideBackgroundPattern,
  SlideTransitionType,
} from '../types/course';
import {
  getFontFamilyCss,
  getSlidePatternCss,
  getSlideThemeDecorDataUri,
} from '../data/designSystem';
import { getButtonPresetById } from '../data/buttonPresets';
import { buildShapeSvgDataUrl } from '../data/shapes';
import { buildCharacterSvgDataUrl } from '../data/characters';
import { applyColorOpacity, getStrokeDashArray, resolveShapeRenderParams } from './shapeEffects';
import { buildLucideIconSvgDataUrl } from './iconLibrary';
import { getQuizTypeMeta, getRelativeLuminance, parseCssColorToRgb, resolveQuizVisualTheme } from './quizTheme';
import {
  interpolateRichTextVariables,
  parseRichTextLines,
  RichTextRun,
  stripRichTextToPlain,
} from './richText';
import {
  generateCaptionCuesFromNotes,
  getActiveCaptionCue,
  normalizeVideoCrop,
  parseVideoSource,
} from './storylineFeatures';
import { computeKaraokeWordIndex } from './subtitleEngine';
import {
  clamp01,
  evaluateElementVideoTransform,
  evaluateSlideTransitionState,
  parseCssLinearGradient,
  wrapCanvasTextLines,
} from './videoAnimationMath';

export const VIDEO_STAGE_W = 960;
export const VIDEO_STAGE_H = 540;

export interface CourseVideoAssetCache {
  images: Map<string, HTMLImageElement>;
  videos: Map<string, HTMLVideoElement>;
  dispose: () => void;
}

function getElementPlainText(el: CanvasElement, variables: Course['variables']): string {
  const rawHtml = el.richHtml || el.richTextHtml;
  if (rawHtml) {
    const interpolated = interpolateRichTextVariables(rawHtml, variables);
    return stripRichTextToPlain(interpolated);
  }
  const raw = el.text || '';
  return raw.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) => {
    const val = variables?.[key];
    return val !== undefined ? String(val) : `{{${key}}}`;
  });
}

function resolveFontWeightNumber(w?: CanvasElement['fontWeight']): number {
  switch (w) {
    case 'extrabold':
      return 800;
    case 'bold':
      return 700;
    case 'semibold':
      return 600;
    case 'medium':
      return 500;
    default:
      return 400;
  }
}

function makeCanvasFont(
  el: Pick<CanvasElement, 'fontFamily' | 'fontWeight' | 'fontStyle' | 'fontSize'>,
  fallbackSize = 16
): string {
  const style = el.fontStyle === 'italic' ? 'italic' : 'normal';
  const weight = resolveFontWeightNumber(el.fontWeight);
  const size = Math.max(8, el.fontSize ?? fallbackSize);
  const family = getFontFamilyCss(el.fontFamily);
  return `${style} ${weight} ${size}px ${family}`;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
): void {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  ctx.beginPath();
  if (r <= 0.5) {
    ctx.rect(x, y, w, h);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createCanvasLinearGradient(
  ctx: CanvasRenderingContext2D,
  css: string,
  x: number,
  y: number,
  w: number,
  h: number
): CanvasGradient | null {
  const parsed = parseCssLinearGradient(css);
  if (!parsed) return null;
  // Convert CSS angle (0deg = up, 90deg = right, 180deg = down) into vector
  const rad = ((parsed.angleDeg - 90) * Math.PI) / 180;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const halfDiag = (Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad))) / 2;
  const dx = Math.cos(rad) * halfDiag;
  const dy = Math.sin(rad) * halfDiag;

  const grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
  for (const stop of parsed.stops) {
    try {
      grad.addColorStop(clamp01(stop.offset), stop.color);
    } catch {
      // skip invalid color stop safely
    }
  }
  return grad;
}

function applyShadowPreset(
  ctx: CanvasRenderingContext2D,
  shadow?: CanvasElement['shadow'],
  is3dButton = false
): void {
  if (is3dButton) {
    ctx.shadowColor = 'rgba(15, 23, 42, 0.24)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 6;
    return;
  }
  switch (shadow) {
    case 'sm':
    case 'soft':
      ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 3;
      break;
    case 'md':
    case 'medium':
      ctx.shadowColor = 'rgba(15, 23, 42, 0.18)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 6;
      break;
    case 'lg':
    case 'xl':
    case 'strong':
      ctx.shadowColor = 'rgba(15, 23, 42, 0.26)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 12;
      break;
    case 'glow':
      ctx.shadowColor = 'rgba(14, 165, 233, 0.45)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      break;
    default:
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      break;
  }
}

function clearShadow(ctx: CanvasRenderingContext2D): void {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

function loadImageSafe(src: string, timeoutMs = 4500): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    const isRemote = /^https?:\/\//i.test(src);
    if (isRemote) {
      img.crossOrigin = 'anonymous';
    }
    let settled = false;
    const finish = (result: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(result);
    };
    const timer = window.setTimeout(() => finish(null), timeoutMs);
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

function loadVideoSafe(src: string, timeoutMs = 4000): Promise<HTMLVideoElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    if (/^https?:\/\//i.test(src)) {
      video.crossOrigin = 'anonymous';
    }
    let settled = false;
    const finish = (res: HTMLVideoElement | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(res);
    };
    const timer = window.setTimeout(() => finish(null), timeoutMs);
    video.onloadeddata = () => finish(video);
    video.onerror = () => finish(null);
    video.src = src;
    try {
      video.load();
    } catch {
      finish(null);
    }
  });
}

function getShapeAssetKey(el: CanvasElement): string {
  if (el.iconName) {
    return `icon::${el.id}::${el.iconName}::${el.textColor || '#0284C7'}::${el.iconStrokeWidth ?? 2}`;
  }
  const variant = el.shapeVariant || 'rectangle';
  const fill = el.bgGradient || el.backgroundGradient || el.bgColor || '#0284C7';
  const op = el.bgOpacity ?? 1;
  const stroke = el.borderColor || 'transparent';
  const sw = el.borderWidth ?? 0;
  const dash = getStrokeDashArray(el.borderStyle, Math.max(1, sw));
  return `shape::${el.id}::${variant}::${fill}::${op}::${stroke}::${sw}::${dash || ''}::${el.width}x${el.height}`;
}

function getCharacterAssetKey(el: CanvasElement): string {
  return `char::${el.characterId || 'nadia'}::${el.characterExpression || 'happy'}::${el.characterPose || 'standing'}`;
}

function getPatternSvgDataUrl(pattern: SlideBackgroundPattern, isDark: boolean): string | null {
  const css = getSlidePatternCss(pattern, isDark);
  if (!css.backgroundImage) return null;
  const match = css.backgroundImage.match(/url\(["']?(data:image\/svg\+xml[^"')]+)["']?\)/i);
  return match ? match[1] : null;
}

function isSlideBackgroundDark(slide: Slide): boolean {
  const rgb = parseCssColorToRgb(slide.backgroundColor);
  if (rgb) return getRelativeLuminance(rgb) < 0.35;
  if (slide.backgroundGradient) {
    const parsed = parseCssLinearGradient(slide.backgroundGradient);
    if (parsed && parsed.stops.length > 0) {
      const firstRgb = parseCssColorToRgb(parsed.stops[0].color);
      if (firstRgb) return getRelativeLuminance(firstRgb) < 0.35;
    }
  }
  return false;
}

/**
 * Preloads all images, SVG shapes, SVG characters, SVG patterns, logos, and local videos
 * for a Course so Canvas 2D frame rendering is 100% synchronous, crisp, and flicker-free.
 */
export async function preloadCourseVideoAssets(course: Course): Promise<CourseVideoAssetCache> {
  const images = new Map<string, HTMLImageElement>();
  const videos = new Map<string, HTMLVideoElement>();
  const imageJobs = new Map<string, string>(); // key -> url
  const videoJobs = new Map<string, string>(); // key -> url

  // Wait for loaded webfonts (Google Fonts / Plus Jakarta Sans / etc.) before rendering text
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => window.setTimeout(r, 1200)),
      ]);
    } catch {
      // ignore font loading timeout
    }
  }

  // Slide Master assets
  const master = course.slideMaster;
  if (master?.enabled) {
    if (master.logoDataUrl || master.logoSrc) {
      const logoUrl = master.logoDataUrl || master.logoSrc!;
      imageJobs.set(`url::${logoUrl}`, logoUrl);
    }
    if (master.backgroundImage) {
      imageJobs.set(`url::${master.backgroundImage}`, master.backgroundImage);
    }
  }

  for (const slide of course.slides) {
    if (slide.backgroundImage) {
      imageJobs.set(`url::${slide.backgroundImage}`, slide.backgroundImage);
    }
    if (slide.backgroundPattern && slide.backgroundPattern !== 'none') {
      const dark = isSlideBackgroundDark(slide);
      const svgUrl = getPatternSvgDataUrl(slide.backgroundPattern, dark);
      if (svgUrl) {
        imageJobs.set(`pattern::${slide.backgroundPattern}::${dark ? 'd' : 'l'}`, svgUrl);
      }
    }
    if (slide.themeDecor && slide.themeDecor !== 'none') {
      const decorUri = getSlideThemeDecorDataUri(
        slide.themeDecor,
        slide.themeDecorPrimary,
        slide.themeDecorSecondary,
        slide.themeDecorDark
      );
      if (decorUri) {
        imageJobs.set(`decor::${slide.id}`, decorUri);
      }
    }

    const base = slide.layers.find((l) => l.kind === 'base') ?? slide.layers[0];
    for (const el of base?.elements ?? []) {
      if (el.hidden) continue;

      if (el.type === 'image' && el.src) {
        imageJobs.set(`url::${el.src}`, el.src);
      } else if (el.type === 'shape') {
        const key = getShapeAssetKey(el);
        if (!imageJobs.has(key)) {
          if (el.iconName) {
            const iconSvg = buildLucideIconSvgDataUrl(
              el.iconName,
              el.textColor || '#0284C7',
              el.iconStrokeWidth ?? 2
            );
            if (iconSvg) imageJobs.set(key, iconSvg);
          } else {
            const resolved = resolveShapeRenderParams({
              variant: el.shapeVariant || 'rectangle',
              fill: el.bgColor,
              fillOpacity: el.bgOpacity,
              stroke: el.borderColor,
              strokeWidth: el.borderWidth,
              borderStyle: el.borderStyle,
              shapeEffect: el.shapeEffect,
              shadow: el.shadow,
            });
            const svgDataUrl = buildShapeSvgDataUrl(
              el.shapeVariant || 'rectangle',
              resolved.resolvedFill,
              resolved.resolvedStroke,
              resolved.resolvedStrokeWidth,
              {
                strokeDashArray: resolved.dashArray,
                width: Math.max(20, el.width),
                height: Math.max(20, el.height),
                cornerRadius: el.borderRadius,
                lineStartArrow: el.lineStartArrow,
                lineEndArrow: el.lineEndArrow,
                lineSketched: el.lineSketched,
                backgroundGradient: el.bgGradient || el.backgroundGradient,
              }
            );
            imageJobs.set(key, svgDataUrl);
          }
        }
      } else if (el.type === 'character') {
        const key = getCharacterAssetKey(el);
        if (!imageJobs.has(key)) {
          const svgUrl = buildCharacterSvgDataUrl(
            el.characterId || 'nadia',
            el.characterExpression || 'happy',
            el.characterPose || 'standing'
          );
          imageJobs.set(key, svgUrl);
        }
      } else if (el.type === 'video' && el.src) {
        if (el.videoPoster) {
          imageJobs.set(`url::${el.videoPoster}`, el.videoPoster);
        }
        const parsed = parseVideoSource(el.src);
        if (parsed.provider === 'direct') {
          videoJobs.set(`vid::${el.id}`, el.src);
        } else if (parsed.provider === 'youtube' && parsed.videoId) {
          const ytThumb = `https://i.ytimg.com/vi/${parsed.videoId}/hqdefault.jpg`;
          imageJobs.set(`url::${ytThumb}`, ytThumb);
        }
      }
    }
  }

  // Load images & local videos in parallel batches
  await Promise.all([
    ...[...imageJobs.entries()].map(async ([key, url]) => {
      const img = await loadImageSafe(url);
      if (img) images.set(key, img);
    }),
    ...[...videoJobs.entries()].map(async ([key, url]) => {
      const vid = await loadVideoSafe(url);
      if (vid) videos.set(key, vid);
    }),
  ]);

  return {
    images,
    videos,
    dispose: () => {
      videos.forEach((v) => {
        try {
          v.pause();
          v.removeAttribute('src');
          v.load();
        } catch {
          // ignore
        }
      });
      videos.clear();
      images.clear();
    },
  };
}

/**
 * Seeks any local <video> elements on the active slide to match `slideTimeSec`.
 */
export async function syncLocalVideosForSlide(
  slide: Slide,
  slideTimeSec: number,
  assets: CourseVideoAssetCache
): Promise<void> {
  const base = slide.layers.find((l) => l.kind === 'base') ?? slide.layers[0];
  const tasks: Promise<void>[] = [];

  for (const el of base?.elements ?? []) {
    if (el.hidden || el.type !== 'video') continue;
    const vid = assets.videos.get(`vid::${el.id}`);
    if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) continue;
    const localT = Math.max(0, slideTimeSec - (el.startTime ?? 0));
    const trimStart = Math.max(0, Number(el.videoTrimStart ?? 0));
    const rawTrimEnd =
      el.videoTrimEnd != null && Number.isFinite(el.videoTrimEnd) && el.videoTrimEnd > trimStart
        ? Math.min(vid.duration, el.videoTrimEnd)
        : vid.duration;
    const clipLen = Math.max(0.1, rawTrimEnd - trimStart);
    const offsetInClip = el.videoLoop ? localT % clipLen : Math.min(clipLen - 0.05, localT);
    const targetT = Math.max(trimStart, Math.min(rawTrimEnd - 0.03, trimStart + offsetInClip));
    if (Math.abs(vid.currentTime - targetT) < 0.03) continue;

    tasks.push(
      new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          vid.onseeked = null;
          resolve();
        };
        const timer = window.setTimeout(finish, 140);
        vid.onseeked = () => {
          window.clearTimeout(timer);
          finish();
        };
        try {
          vid.currentTime = targetT;
        } catch {
          window.clearTimeout(timer);
          finish();
        }
      })
    );
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
}

function drawSlidePattern(
  ctx: CanvasRenderingContext2D,
  pattern: SlideBackgroundPattern | undefined,
  isDark: boolean,
  opacity: number,
  assets: CourseVideoAssetCache
): void {
  if (!pattern || pattern === 'none') return;
  ctx.save();
  ctx.globalAlpha = clamp01(opacity);

  const svgKey = `pattern::${pattern}::${isDark ? 'd' : 'l'}`;
  const patternImg = assets.images.get(svgKey);
  if (patternImg) {
    const pat = ctx.createPattern(patternImg, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, VIDEO_STAGE_W, VIDEO_STAGE_H);
      ctx.restore();
      return;
    }
  }

  const stroke = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)';
  const strokeStrong = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.12)';

  if (pattern === 'dots') {
    ctx.fillStyle = strokeStrong;
    for (let y = 10; y < VIDEO_STAGE_H; y += 20) {
      for (let x = 10; x < VIDEO_STAGE_W; x += 20) {
        ctx.beginPath();
        ctx.arc(x, y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'grid' || pattern === 'blueprint') {
    const step = pattern === 'blueprint' ? 16 : 24;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= VIDEO_STAGE_W; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, VIDEO_STAGE_H);
    }
    for (let y = 0; y <= VIDEO_STAGE_H; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(VIDEO_STAGE_W, y);
    }
    ctx.stroke();

    if (pattern === 'blueprint') {
      ctx.strokeStyle = strokeStrong;
      ctx.beginPath();
      for (let x = 0; x <= VIDEO_STAGE_W; x += 80) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, VIDEO_STAGE_H);
      }
      for (let y = 0; y <= VIDEO_STAGE_H; y += 80) {
        ctx.moveTo(0, y);
        ctx.lineTo(VIDEO_STAGE_W, y);
      }
      ctx.stroke();
    }
  } else if (pattern === 'diagonal' || pattern === 'crosshatch') {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let d = -VIDEO_STAGE_H; d < VIDEO_STAGE_W + VIDEO_STAGE_H; d += 14) {
      ctx.moveTo(d, 0);
      ctx.lineTo(d + VIDEO_STAGE_H, VIDEO_STAGE_H);
      if (pattern === 'crosshatch') {
        ctx.moveTo(d, VIDEO_STAGE_H);
        ctx.lineTo(d + VIDEO_STAGE_H, 0);
      }
    }
    ctx.stroke();
  } else if (pattern === 'mesh') {
    const orbs = [
      { x: VIDEO_STAGE_W * 0.15, y: VIDEO_STAGE_H * 0.2, r: 280, c: 'rgba(2,132,199,0.16)' },
      { x: VIDEO_STAGE_W * 0.85, y: VIDEO_STAGE_H * 0.8, r: 280, c: 'rgba(16,185,129,0.14)' },
      { x: VIDEO_STAGE_W * 0.75, y: VIDEO_STAGE_H * 0.15, r: 240, c: 'rgba(124,58,237,0.11)' },
    ];
    for (const o of orbs) {
      const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      g.addColorStop(0, o.c);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VIDEO_STAGE_W, VIDEO_STAGE_H);
    }
  } else if (pattern === 'notebook') {
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(2,132,199,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = 28; y < VIDEO_STAGE_H; y += 28) {
      ctx.moveTo(0, y);
      ctx.lineTo(VIDEO_STAGE_W, y);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(225,29,72,0.18)';
    ctx.fillRect(64, 0, 2, VIDEO_STAGE_H);
  }

  ctx.restore();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  media: HTMLImageElement | HTMLVideoElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  fit: 'cover' | 'contain' | 'fill' = 'cover',
  focalX = 50,
  focalY = 50,
  zoom = 1
): void {
  const sw = media instanceof HTMLVideoElement ? media.videoWidth : media.naturalWidth;
  const sh = media instanceof HTMLVideoElement ? media.videoHeight : media.naturalHeight;
  if (!sw || !sh || dw <= 0 || dh <= 0) return;

  if (fit === 'fill') {
    ctx.drawImage(media, 0, 0, sw, sh, dx, dy, dw, dh);
    return;
  }

  const mediaRatio = sw / sh;
  const boxRatio = dw / dh;

  if (fit === 'contain') {
    let rw = dw;
    let rh = dh;
    if (mediaRatio > boxRatio) {
      rh = dw / mediaRatio;
    } else {
      rw = dh * mediaRatio;
    }
    const rx = dx + (dw - rw) / 2;
    const ry = dy + (dh - rh) / 2;
    ctx.drawImage(media, 0, 0, sw, sh, rx, ry, rw, rh);
    return;
  }

  // Cover with focal point & zoom
  const safeZoom = Math.max(1, zoom || 1);
  let baseCropW = sw;
  let baseCropH = sh;
  if (mediaRatio > boxRatio) {
    baseCropW = sh * boxRatio;
  } else {
    baseCropH = sw / boxRatio;
  }

  const cropW = baseCropW / safeZoom;
  const cropH = baseCropH / safeZoom;
  const maxOffsetX = Math.max(0, sw - cropW);
  const maxOffsetY = Math.max(0, sh - cropH);
  const sx = maxOffsetX * clamp01(focalX / 100);
  const sy = maxOffsetY * clamp01(focalY / 100);

  ctx.drawImage(media, sx, sy, cropW, cropH, dx, dy, dw, dh);
}

function drawSlideBackground(
  ctx: CanvasRenderingContext2D,
  course: Course,
  slide: Slide,
  assets: CourseVideoAssetCache
): void {
  const master = course.slideMaster;
  const useMasterBg = Boolean(
    master?.enabled &&
      !slide.excludeFromMaster &&
      !slide.backgroundImage &&
      !slide.backgroundGradient &&
      (!slide.backgroundColor || slide.backgroundColor === '#FFFFFF')
  );

  // 1. Solid base
  ctx.fillStyle = (useMasterBg ? master?.backgroundColor : slide.backgroundColor) || '#FFFFFF';
  ctx.fillRect(0, 0, VIDEO_STAGE_W, VIDEO_STAGE_H);

  // 2. Gradient fill
  const gradientCss = slide.backgroundGradient || (useMasterBg ? master?.backgroundGradient : undefined);
  if (gradientCss) {
    const grad = createCanvasLinearGradient(ctx, gradientCss, 0, 0, VIDEO_STAGE_W, VIDEO_STAGE_H);
    if (grad) {
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VIDEO_STAGE_W, VIDEO_STAGE_H);
    }
  }

  // 3. Background image + overlay tint
  const bgImgUrl = slide.backgroundImage || (useMasterBg ? master?.backgroundImage : undefined);
  if (bgImgUrl) {
    const img = assets.images.get(`url::${bgImgUrl}`);
    if (img) {
      drawCoverImage(ctx, img, 0, 0, VIDEO_STAGE_W, VIDEO_STAGE_H, 'cover');
      const ovOpacity = slide.backgroundOverlayOpacity ?? master?.backgroundOverlayOpacity ?? 0;
      if (ovOpacity > 0.01) {
        ctx.save();
        ctx.globalAlpha = clamp01(ovOpacity);
        ctx.fillStyle = slide.backgroundOverlayColor || master?.backgroundOverlayColor || '#0F172A';
        ctx.fillRect(0, 0, VIDEO_STAGE_W, VIDEO_STAGE_H);
        ctx.restore();
      }
    }
  }

  // 4. Pattern overlay
  const pattern = slide.backgroundPattern || (useMasterBg ? master?.backgroundPattern : undefined);
  if (pattern && pattern !== 'none') {
    drawSlidePattern(
      ctx,
      pattern,
      isSlideBackgroundDark(slide),
      slide.backgroundPatternOpacity ?? 1,
      assets
    );
  }

  // 5. Executive Theme Graphic Decor overlay (Korporat Crimson, Onboarding Geometri, etc.)
  if (slide.themeDecor && slide.themeDecor !== 'none') {
    const decorImg = assets.images.get(`decor::${slide.id}`);
    if (decorImg) {
      ctx.save();
      ctx.drawImage(decorImg, 0, 0, VIDEO_STAGE_W, VIDEO_STAGE_H);
      ctx.restore();
    }
  }
}

function drawSlideMasterChrome(
  ctx: CanvasRenderingContext2D,
  course: Course,
  slide: Slide,
  slideIndex: number,
  assets: CourseVideoAssetCache
): void {
  const master = course.slideMaster;
  if (!master?.enabled || slide.excludeFromMaster) return;
  if (master.hideOnFirstSlide && slideIndex === 0) return;

  ctx.save();
  const accent = master.accentBarColor || master.accentColor || course.settings.themeColor || '#0284C7';

  // Top or Bottom Accent Bar
  if (master.accentBarPosition === 'top' || master.showProgressAccent) {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, VIDEO_STAGE_W, 4);
  } else if (master.accentBarPosition === 'bottom') {
    ctx.fillStyle = accent;
    ctx.fillRect(0, VIDEO_STAGE_H - 4, VIDEO_STAGE_W, 4);
  }

  // Header Bar
  if (master.showHeaderBar || master.headerBarEnabled) {
    ctx.fillStyle = master.headerBgColor || 'rgba(15, 23, 42, 0.04)';
    ctx.fillRect(0, 4, VIDEO_STAGE_W, 34);
    if (master.brandName) {
      ctx.fillStyle = master.headerTextColor || '#334155';
      ctx.font = `600 11px ${getFontFamilyCss(master.headingFont)}`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(master.brandName, 20, 21);
    }
  }

  // Logo
  const logoUrl = master.logoDataUrl || master.logoSrc;
  if (logoUrl) {
    const logoImg = assets.images.get(`url::${logoUrl}`);
    if (logoImg && logoImg.naturalHeight > 0) {
      const hasCustom =
        typeof master.logoX === 'number' &&
        typeof master.logoY === 'number' &&
        typeof master.logoWidth === 'number' &&
        typeof master.logoHeight === 'number';
      if (hasCustom) {
        const boxW = Math.max(24, Math.min(Math.round(VIDEO_STAGE_W * 0.8), master.logoWidth!));
        const boxH = Math.max(16, Math.min(Math.round(VIDEO_STAGE_H * 0.7), master.logoHeight!));
        const scale = Math.min(boxW / logoImg.naturalWidth, boxH / logoImg.naturalHeight);
        const drawW = logoImg.naturalWidth * scale;
        const drawH = logoImg.naturalHeight * scale;
        const dx = master.logoX! + (boxW - drawW) / 2;
        const dy = master.logoY! + (boxH - drawH) / 2;
        ctx.drawImage(logoImg, dx, dy, drawW, drawH);
      } else {
        const targetH = Math.max(16, Math.min(180, master.logoHeightPx ?? master.logoHeight ?? 28));
        const targetW = (logoImg.naturalWidth / logoImg.naturalHeight) * targetH;
        const pos = master.logoPosition || 'top-right';
        const lx = pos.includes('right') ? VIDEO_STAGE_W - targetW - 18 : 18;
        const ly = pos.includes('bottom') ? VIDEO_STAGE_H - targetH - 14 : 12;
        ctx.drawImage(logoImg, lx, ly, targetW, targetH);
      }
    }
  }

  // Footer Bar & Slide Number
  if (master.showFooterBar !== false && (master.footerText || master.showSlideNumber)) {
    const dark = isSlideBackgroundDark(slide);
    ctx.fillStyle = dark ? 'rgba(255,255,255,0.68)' : 'rgba(71,85,105,0.78)';
    ctx.font = `500 10px ${getFontFamilyCss(master.bodyFont)}`;
    ctx.textBaseline = 'bottom';
    if (master.footerText) {
      ctx.textAlign = 'left';
      ctx.fillText(master.footerText, 20, VIDEO_STAGE_H - 10);
    }
    if (master.showSlideNumber) {
      ctx.textAlign = 'right';
      ctx.fillText(`${slideIndex + 1} / ${course.slides.length}`, VIDEO_STAGE_W - 20, VIDEO_STAGE_H - 10);
    }
  }

  ctx.restore();
}

function drawWrappedTextBox(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
  el: CanvasElement,
  defaultAlign: CanvasTextAlign = 'left',
  defaultVAlign: 'top' | 'middle' | 'bottom' = 'top',
  variables?: Course['variables']
): void {
  if (!text.trim()) return;
  const pad = el.padding ?? (el.type === 'button' ? 8 : el.type === 'callout' ? 12 : 4);
  const innerW = Math.max(16, w - pad * 2);
  const fontSize = Math.max(9, el.fontSize ?? (el.type === 'heading' ? 28 : 15));
  const lineH = fontSize * (el.lineHeight ?? 1.32);
  const align = el.textAlign === 'justify' ? 'left' : el.textAlign || defaultAlign;
  const vAlign = el.verticalAlign || defaultVAlign;
  const family = getFontFamilyCss(el.fontFamily);
  const baseWeight = resolveFontWeightNumber(el.fontWeight);
  const baseBold = baseWeight >= 600;
  const baseItalic = el.fontStyle === 'italic';
  const baseColor = el.textColor || '#0F172A';

  ctx.save();
  ctx.textBaseline = 'top';

  if (el.textOverflowMode === 'clip') {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
  }

  // Rich inline text path (preserves per-word bold, italic, underline, strikethrough, and color)
  const rawHtml = el.richHtml || el.richTextHtml;
  if (rawHtml && /<[a-z]/i.test(rawHtml)) {
    const interpolated = variables ? interpolateRichTextVariables(rawHtml, variables) : rawHtml;
    const paragraphs = parseRichTextLines(interpolated, {
      bold: baseBold,
      italic: baseItalic,
      underline: el.textDecoration === 'underline',
      strikethrough: el.textDecoration === 'line-through',
      color: baseColor,
    });

    const fontForRun = (run: RichTextRun) => {
      const style = run.italic ? 'italic' : 'normal';
      const weight = run.bold ? Math.max(700, baseWeight) : baseBold ? 400 : baseWeight;
      return `${style} ${weight} ${fontSize}px ${family}`;
    };

    type WrappedRun = RichTextRun & { width: number };
    const wrappedLines: WrappedRun[][] = [];

    for (const para of paragraphs) {
      if (para.length === 0) {
        wrappedLines.push([]);
        continue;
      }
      let curLine: WrappedRun[] = [];
      let curWidth = 0;

      for (const run of para) {
        ctx.font = fontForRun(run);
        const tokens = run.text.split(/(\s+)/).filter((t) => t.length > 0);
        for (const tok of tokens) {
          const isSpace = /^\s+$/.test(tok);
          if (isSpace && curLine.length === 0) continue;
          const tw = ctx.measureText(tok).width;
          if (curLine.length > 0 && curWidth + tw > innerW) {
            wrappedLines.push(curLine);
            curLine = [];
            curWidth = 0;
            if (isSpace) continue;
          }
          curLine.push({ ...run, text: tok, width: tw });
          curWidth += tw;
        }
      }
      if (curLine.length > 0) wrappedLines.push(curLine);
    }

    const totalTextH = wrappedLines.length * lineH;
    let startY = y + pad;
    if (vAlign === 'middle') {
      startY = y + Math.max(pad, (h - totalTextH) / 2);
    } else if (vAlign === 'bottom') {
      startY = y + Math.max(pad, h - pad - totalTextH);
    }

    ctx.textAlign = 'left';
    for (let i = 0; i < wrappedLines.length; i++) {
      const lineRuns = wrappedLines[i];
      if (lineRuns.length === 0) continue;
      // Trim trailing whitespace width for crisp center/right alignment
      const trimmedRuns = [...lineRuns];
      while (trimmedRuns.length > 0 && /^\s+$/.test(trimmedRuns[trimmedRuns.length - 1].text)) {
        trimmedRuns.pop();
      }
      const lineWidth = trimmedRuns.reduce((sum, r) => sum + r.width, 0);
      let cursorX =
        align === 'center'
          ? x + (w - lineWidth) / 2
          : align === 'right'
          ? x + w - pad - lineWidth
          : x + pad;
      const ly = startY + i * lineH;

      for (const run of trimmedRuns) {
        ctx.font = fontForRun(run);
        ctx.fillStyle = run.color || baseColor;
        ctx.fillText(run.text, cursorX, ly);
        if (run.underline || run.strikethrough) {
          ctx.strokeStyle = run.color || baseColor;
          ctx.lineWidth = Math.max(1, fontSize / 16);
          if (run.underline) {
            ctx.beginPath();
            ctx.moveTo(cursorX, ly + fontSize + 1);
            ctx.lineTo(cursorX + run.width, ly + fontSize + 1);
            ctx.stroke();
          }
          if (run.strikethrough) {
            ctx.beginPath();
            ctx.moveTo(cursorX, ly + fontSize * 0.55);
            ctx.lineTo(cursorX + run.width, ly + fontSize * 0.55);
            ctx.stroke();
          }
        }
        cursorX += run.width;
      }
    }

    ctx.restore();
    return;
  }

  // Standard plain-text path
  ctx.font = makeCanvasFont(el, fontSize);
  ctx.fillStyle = baseColor;
  ctx.textAlign = align;

  const lines = wrapCanvasTextLines(text, innerW, (s) => ctx.measureText(s).width);
  const totalTextH = lines.length * lineH;

  let startY = y + pad;
  if (vAlign === 'middle') {
    startY = y + Math.max(pad, (h - totalTextH) / 2);
  } else if (vAlign === 'bottom') {
    startY = y + Math.max(pad, h - pad - totalTextH);
  }

  const drawX =
    align === 'center' ? x + w / 2 : align === 'right' ? x + w - pad : x + pad;

  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (!ln) continue;
    const ly = startY + i * lineH;
    ctx.fillText(ln, drawX, ly);
    if (el.textDecoration === 'underline' || el.textDecoration === 'line-through') {
      const tw = ctx.measureText(ln).width;
      const ux = align === 'center' ? drawX - tw / 2 : align === 'right' ? drawX - tw : drawX;
      const uy = el.textDecoration === 'underline' ? ly + fontSize + 1 : ly + fontSize * 0.55;
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = Math.max(1, fontSize / 16);
      ctx.beginPath();
      ctx.moveTo(ux, uy);
      ctx.lineTo(ux + tw, uy);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawElement(
  ctx: CanvasRenderingContext2D,
  el: CanvasElement,
  course: Course,
  slideTimeSec: number,
  slideDurationSec: number,
  assets: CourseVideoAssetCache
): void {
  if (el.hidden || el.type === 'audio') return;
  if (el.type === 'hotspot' && el.hotspotInvisible !== false) return;

  const anim = evaluateElementVideoTransform(el, slideTimeSec, slideDurationSec);
  if (!anim.visible) return;

  const cx = el.x + el.width / 2 + anim.translateX;
  const cy = el.y + el.height / 2 + anim.translateY;
  const totalRotRad = (((el.rotation ?? 0) + anim.rotationDeg) * Math.PI) / 180;
  const flipX = el.flipX ? -1 : 1;
  const flipY = el.flipY ? -1 : 1;

  ctx.save();
  ctx.globalAlpha *= anim.opacity;
  if (anim.blurPx > 0.25 && 'filter' in ctx) {
    ctx.filter = `blur(${anim.blurPx.toFixed(1)}px)`;
  }

  ctx.translate(cx, cy);
  if (totalRotRad !== 0) ctx.rotate(totalRotRad);
  ctx.scale(anim.scaleX * flipX, anim.scaleY * flipY);

  const lx = -el.width / 2;
  const ly = -el.height / 2;
  const w = el.width;
  const h = el.height;

  // Wipe / Split / Iris clip inset animation
  if (anim.clipInset) {
    const ci = anim.clipInset;
    const clipX = lx + w * ci.left;
    const clipY = ly + h * ci.top;
    const clipW = Math.max(0, w * (1 - ci.left - ci.right));
    const clipH = Math.max(0, h * (1 - ci.top - ci.bottom));
    ctx.beginPath();
    ctx.rect(clipX, clipY, clipW, clipH);
    ctx.clip();
  }

  const plainText = getElementPlainText(el, course.variables);

  // 1. IMAGE ELEMENT (with rounded mask & accurate crop)
  if (el.type === 'image') {
    const img = el.src ? assets.images.get(`url::${el.src}`) : null;
    const radius = el.imageMask === 'circle' || el.imageMask === 'oval'
      ? Math.min(w, h) / 2
      : el.borderRadius ?? 0;

    // Shadow behind image
    if (el.shadow && el.shadow !== 'none') {
      ctx.save();
      applyShadowPreset(ctx, el.shadow);
      drawRoundedRectPath(ctx, lx, ly, w, h, radius);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    if (el.imageMask === 'circle' || el.imageMask === 'oval') {
      ctx.beginPath();
      ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.clip();
    } else {
      drawRoundedRectPath(ctx, lx, ly, w, h, radius);
      ctx.clip();
    }

    if (img) {
      const crop = el.imageCrop;
      if (crop && (crop.top > 0 || crop.right > 0 || crop.bottom > 0 || crop.left > 0)) {
        const visFracX = Math.max(0.05, 1 - (crop.left + crop.right) / 100);
        const visFracY = Math.max(0.05, 1 - (crop.top + crop.bottom) / 100);
        const fullW = w / visFracX;
        const fullH = h / visFracY;
        const offX = lx - (crop.left / 100) * fullW;
        const offY = ly - (crop.top / 100) * fullH;
        drawCoverImage(
          ctx,
          img,
          offX,
          offY,
          fullW,
          fullH,
          el.imageFit || 'cover',
          el.imageCropX ?? 50,
          el.imageCropY ?? 50,
          el.imageCropZoom ?? 1
        );
      } else {
        drawCoverImage(
          ctx,
          img,
          lx,
          ly,
          w,
          h,
          el.imageFit || 'cover',
          el.imageCropX ?? 50,
          el.imageCropY ?? 50,
          el.imageCropZoom ?? 1
        );
      }
    } else {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(lx, ly, w, h);
    }
    ctx.restore();

    if (el.borderColor && (el.borderWidth ?? 0) > 0) {
      drawRoundedRectPath(ctx, lx, ly, w, h, radius);
      ctx.strokeStyle = el.borderColor;
      ctx.lineWidth = el.borderWidth ?? 1;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // 2. SHAPE / ICON ELEMENT (exact preloaded SVG vector!)
  if (el.type === 'shape') {
    const key = getShapeAssetKey(el);
    const shapeImg = assets.images.get(key);
    ctx.save();
    applyShadowPreset(ctx, el.shadow);
    if (el.iconName) {
      const hasBg = Boolean(el.iconBgShape && el.iconBgShape !== 'none');
      if (hasBg) {
        const rad =
          el.iconBgShape === 'circle'
            ? Math.min(w, h) / 2
            : el.iconBgShape === 'rounded'
            ? el.borderRadius ?? 14
            : 4;
        drawRoundedRectPath(ctx, lx, ly, w, h, rad);
        ctx.fillStyle = applyColorOpacity(el.bgColor || '#E0F2FE', el.bgOpacity) || 'transparent';
        ctx.fill();
        if (el.borderColor && (el.borderWidth ?? 0) > 0) {
          ctx.strokeStyle = el.borderColor;
          ctx.lineWidth = el.borderWidth ?? 1;
          ctx.stroke();
        }
      }
      clearShadow(ctx);
      if (shapeImg) {
        const padFrac = hasBg ? 0.21 : 0.06;
        const iw = w * (1 - padFrac * 2);
        const ih = h * (1 - padFrac * 2);
        drawCoverImage(ctx, shapeImg, lx + w * padFrac, ly + h * padFrac, iw, ih, 'contain');
      }
      ctx.restore();
      ctx.restore();
      return;
    }
    if (shapeImg) {
      const resolved = resolveShapeRenderParams({
        variant: el.shapeVariant || 'rectangle',
        fill: el.bgColor,
        fillOpacity: el.bgOpacity,
        stroke: el.borderColor,
        strokeWidth: el.borderWidth,
      });
      if (resolved.preserveAspect) {
        drawCoverImage(ctx, shapeImg, lx, ly, w, h, 'contain');
      } else {
        ctx.drawImage(shapeImg, lx, ly, w, h);
      }
    } else {
      drawRoundedRectPath(ctx, lx, ly, w, h, el.borderRadius ?? 8);
      ctx.fillStyle = applyColorOpacity(el.bgColor || '#0284C7', el.bgOpacity) || 'transparent';
      ctx.fill();
    }
    clearShadow(ctx);
    ctx.restore();

    if (plainText.trim()) {
      drawWrappedTextBox(ctx, plainText, lx, ly, w, h, el, 'center', 'middle', course.variables);
    }
    ctx.restore();
    return;
  }

  // 3. CHARACTER ELEMENT (exact preloaded SVG character!)
  if (el.type === 'character') {
    const key = getCharacterAssetKey(el);
    const chImg = assets.images.get(key);
    if (chImg) {
      drawCoverImage(ctx, chImg, lx, ly, w, h, 'contain');
    }
    ctx.restore();
    return;
  }

  // 4. VIDEO ELEMENT (real frame for local videos, thumbnail card for YouTube/TikTok/Drive)
  if (el.type === 'video') {
    const radius = el.borderRadius ?? 10;
    ctx.save();
    applyShadowPreset(ctx, el.shadow ?? 'soft');
    drawRoundedRectPath(ctx, lx, ly, w, h, radius);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    clearShadow(ctx);
    ctx.clip();

    const localVid = assets.videos.get(`vid::${el.id}`);
    const parsed = el.src ? parseVideoSource(el.src) : null;
    const ytThumbKey =
      parsed?.provider === 'youtube' && parsed.videoId
        ? `url::https://i.ytimg.com/vi/${parsed.videoId}/hqdefault.jpg`
        : null;
    const posterImg =
      (el.videoPoster && assets.images.get(`url::${el.videoPoster}`)) ||
      (ytThumbKey && assets.images.get(ytThumbKey)) ||
      null;

    const crop = normalizeVideoCrop({
      top: el.videoCropTop,
      right: el.videoCropRight,
      bottom: el.videoCropBottom,
      left: el.videoCropLeft,
    });
    const visFracX = Math.max(0.05, 1 - (crop.left + crop.right) / 100);
    const visFracY = Math.max(0.05, 1 - (crop.top + crop.bottom) / 100);
    const fullW = w / visFracX;
    const fullH = h / visFracY;
    const offX = lx - (crop.left / 100) * fullW;
    const offY = ly - (crop.top / 100) * fullH;

    if (localVid && localVid.readyState >= 2) {
      drawCoverImage(ctx, localVid, offX, offY, fullW, fullH, 'cover');
    } else if (posterImg) {
      drawCoverImage(ctx, posterImg, offX, offY, fullW, fullH, 'cover');
    } else {
      const grad = ctx.createLinearGradient(lx, ly, lx + w, ly + h);
      grad.addColorStop(0, '#0F172A');
      grad.addColorStop(1, '#1E293B');
      ctx.fillStyle = grad;
      ctx.fillRect(lx, ly, w, h);
      // Centered clean play indicator for remote embeds without CORS thumbnail
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(w, h) * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      const r = Math.min(w, h) * 0.065;
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r);
      ctx.lineTo(r * 1.1, 0);
      ctx.lineTo(-r * 0.5, r);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  // 5. MARKER ELEMENT
  if (el.type === 'marker') {
    const r = Math.min(w, h) / 2;
    const bg = el.bgColor || '#0284C7';
    // Subtle pulse halo
    const pulsePhase = (slideTimeSec * 0.9) % 1;
    ctx.save();
    ctx.globalAlpha *= (1 - pulsePhase) * 0.45;
    ctx.strokeStyle = bg;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * (1 + pulsePhase * 0.55), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    applyShadowPreset(ctx, 'soft');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    clearShadow(ctx);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const glyphMap: Record<string, string> = {
      info: 'i',
      question: '?',
      warning: '!',
      check: '✓',
      star: '★',
      lightbulb: '✦',
      play: '▶',
      pin: '●',
      plus: '+',
      number: '1',
    };
    const glyph = glyphMap[el.markerIcon || 'info'] || 'i';
    ctx.fillStyle = el.textColor || '#FFFFFF';
    ctx.font = `700 ${Math.round(r * 1.05)}px ${getFontFamilyCss('display')}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, 0, 1);
    ctx.restore();
    ctx.restore();
    return;
  }

  // 6. VISIBLE HOTSPOT ELEMENT
  if (el.type === 'hotspot') {
    ctx.save();
    const accent = el.borderColor || '#0EA5E9';
    ctx.fillStyle = 'rgba(14, 165, 233, 0.14)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    if (el.hotspotShape === 'oval') {
      ctx.beginPath();
      ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      drawRoundedRectPath(ctx, lx, ly, w, h, el.hotspotShape === 'rounded' ? 14 : 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  // 7. SLIDER & INPUT FIELD ELEMENTS
  if (el.type === 'slider') {
    drawRoundedRectPath(ctx, lx, ly, w, h, 10);
    ctx.fillStyle = el.bgColor || '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = el.borderColor || '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const accent = el.sliderTrackColor || '#0284C7';
    const trackY = ly + h * 0.62;
    drawRoundedRectPath(ctx, lx + 16, trackY - 3, w - 32, 6, 3);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
    drawRoundedRectPath(ctx, lx + 16, trackY - 3, (w - 32) * 0.5, 6, 3);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(lx + 16 + (w - 32) * 0.5, trackY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (plainText || el.name) {
      ctx.fillStyle = el.textColor || '#0F172A';
      ctx.font = `600 12px ${getFontFamilyCss(el.fontFamily)}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(plainText || el.name, lx + 16, ly + 10);
    }
    ctx.restore();
    return;
  }

  if (el.type === 'input-field') {
    drawRoundedRectPath(ctx, lx, ly, w, h, el.borderRadius ?? 8);
    ctx.fillStyle = el.bgColor || '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = el.borderColor || '#CBD5E1';
    ctx.lineWidth = el.borderWidth ?? 1.5;
    ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    ctx.font = `400 ${el.fontSize ?? 13}px ${getFontFamilyCss(el.fontFamily)}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(el.placeholder || el.inputLabel || 'Ketik jawaban di sini...', lx + 12, 0);
    ctx.restore();
    return;
  }

  // 8. BUTTON, HEADING, TEXT, CALLOUT ELEMENTS
  const isButton = el.type === 'button';
  const preset = isButton ? getButtonPresetById(el.buttonPresetId) : undefined;
  const radius =
    el.borderRadius ?? (isButton && el.buttonStyle === 'pill' ? h / 2 : isButton ? 10 : 8);
  const bgGradient = el.bgGradient || el.backgroundGradient;
  const hasFill =
    Boolean(bgGradient) ||
    Boolean(el.bgColor && el.bgColor !== 'transparent' && el.bgColor !== 'none');

  if (hasFill || (isButton && el.buttonStyle === '3d')) {
    ctx.save();
    const is3d = Boolean(isButton && (el.buttonStyle === '3d' || preset));
    applyShadowPreset(ctx, el.shadow, is3d);
    if (el.bgOpacity !== undefined && el.bgOpacity < 1) {
      ctx.globalAlpha *= clamp01(el.bgOpacity);
    }

    drawRoundedRectPath(ctx, lx, ly, w, h, radius);
    if (bgGradient) {
      const g = createCanvasLinearGradient(ctx, bgGradient, lx, ly, w, h);
      ctx.fillStyle = g || el.bgColor || '#0284C7';
    } else {
      ctx.fillStyle = el.bgColor || '#0284C7';
    }
    ctx.fill();
    clearShadow(ctx);

    // Subtle 3D bottom lip highlight for modern 3D buttons
    if (is3d) {
      ctx.save();
      drawRoundedRectPath(ctx, lx, ly, w, h, radius);
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(lx, ly, w, 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.fillRect(lx, ly + h - 4, w, 4);
      ctx.restore();
    }
    ctx.restore();
  }

  // Border
  if (el.borderColor && el.borderColor !== 'transparent' && (el.borderWidth ?? 0) > 0) {
    ctx.save();
    if (el.borderOpacity !== undefined && el.borderOpacity < 1) {
      ctx.globalAlpha *= clamp01(el.borderOpacity);
    }
    drawRoundedRectPath(ctx, lx, ly, w, h, radius);
    ctx.strokeStyle = el.borderColor;
    ctx.lineWidth = el.borderWidth ?? 1.5;
    if (el.borderStyle && el.borderStyle !== 'solid') {
      const dashStr = getStrokeDashArray(el.borderStyle, el.borderWidth ?? 1.5);
      if (dashStr) {
        ctx.setLineDash(
          dashStr
            .split(/[\s,]+/)
            .map(Number)
            .filter((n) => Number.isFinite(n) && n > 0)
        );
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  // Text content
  if (plainText.trim()) {
    drawWrappedTextBox(
      ctx,
      plainText,
      lx,
      ly,
      w,
      h,
      el,
      isButton ? 'center' : 'left',
      isButton || el.type === 'callout' ? 'middle' : 'top',
      course.variables
    );
  }

  ctx.restore();
}

function drawQuizOverlay(
  ctx: CanvasRenderingContext2D,
  course: Course,
  slide: Slide,
  slideTimeSec: number
): void {
  const quiz = slide.quiz;
  if (!quiz) return;

  const theme = resolveQuizVisualTheme(course, slide);
  const meta = getQuizTypeMeta(quiz.quizType);
  const accent = theme.accentColor || '#0284C7';
  const secondary = theme.secondaryColor || '#0EA5E9';

  // Smooth card entrance over first 0.45s
  const cardP = clamp01(slideTimeSec / 0.45);
  const easedP = 1 - Math.pow(1 - cardP, 3);

  ctx.save();
  ctx.globalAlpha *= easedP;
  ctx.translate(0, (1 - easedP) * 16);

  // Special Reference-Style Poll Results Card
  if (quiz.quizType === 'poll') {
    const x = 52;
    const y = 34;
    const w = VIDEO_STAGE_W - 104;
    const h = VIDEO_STAGE_H - 68;

    // White rounded card with top-left title tab
    ctx.save();
    applyShadowPreset(ctx, 'lg');
    drawRoundedRectPath(ctx, x, y + 32, w, h - 32, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    drawRoundedRectPath(ctx, x, y, Math.min(w * 0.62, 520), 46, 16);
    ctx.fill();
    clearShadow(ctx);
    ctx.restore();

    ctx.fillStyle = '#0F172A';
    ctx.font = `800 18px ${getFontFamilyCss(course.settings.fontHeading || 'display')}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText((quiz.question || 'HASIL POLLING').toUpperCase().slice(0, 48), x + 22, y + 22);

    const opts = quiz.options.slice(0, 8);
    const totalVotes = Math.max(
      1,
      opts.reduce((sum, o, idx) => sum + (o.votes ?? o.initialVotes ?? 20 + idx * 11), 0)
    );
    const rowTop = y + 58;
    const rowGap = Math.min(48, (h - 86) / Math.max(1, opts.length));

    opts.forEach((opt, idx) => {
      const votes = opt.votes ?? opt.initialVotes ?? 20 + idx * 11;
      const pct = Math.round((votes / totalVotes) * 100);
      const ry = rowTop + idx * rowGap;
      const barMaxW = w - 108;
      const barAnim = clamp01((slideTimeSec - 0.15 - idx * 0.08) / 0.55);
      const barW = Math.max(110, barMaxW * (0.28 + 0.72 * (pct / 100)) * (1 - Math.pow(1 - barAnim, 3)));

      // Left circular icon badge
      ctx.fillStyle = '#ECFDF5';
      ctx.beginPath();
      ctx.arc(x + 36, ry + 17, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#047857';
      ctx.font = `700 12px ${getFontFamilyCss('display')}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1), x + 36, ry + 17);

      // Horizontal gradient progress pill
      const barGrad = ctx.createLinearGradient(x + 64, ry, x + 64 + barW, ry);
      barGrad.addColorStop(0, '#BEF264');
      barGrad.addColorStop(0.55, '#4ADE80');
      barGrad.addColorStop(1, '#166534');
      drawRoundedRectPath(ctx, x + 64, ry + 2, barW, 30, 15);
      ctx.fillStyle = barGrad;
      ctx.fill();

      // Label inside left of bar
      ctx.fillStyle = '#052E16';
      ctx.font = `700 13px ${getFontFamilyCss(course.settings.fontBody)}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(opt.text.slice(0, 38), x + 78, ry + 17);

      // Value / percentage on right edge of bar
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 13px ${getFontFamilyCss('mono')}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${pct}%`, x + 64 + barW - 14, ry + 17);
    });

    ctx.restore();
    return;
  }

  // Standard Modern Graded Quiz Card (matching Preview & SCORM design!)
  const x = 36;
  const y = 26;
  const w = VIDEO_STAGE_W - 72;
  const h = VIDEO_STAGE_H - 52;

  ctx.save();
  applyShadowPreset(ctx, 'lg');
  drawRoundedRectPath(ctx, x, y, w, h, 18);
  ctx.fillStyle = '#F4F7FB';
  ctx.fill();
  clearShadow(ctx);
  ctx.strokeStyle = '#D8E2EE';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.clip();

  // Top 3px gradient bar
  const topBarGrad = ctx.createLinearGradient(x, y, x + w, y);
  topBarGrad.addColorStop(0, '#38BDF8');
  topBarGrad.addColorStop(0.5, accent);
  topBarGrad.addColorStop(1, '#0D9488');
  ctx.fillStyle = topBarGrad;
  ctx.fillRect(x, y, w, 4);

  // Header band
  const headH = 128;
  const headGrad = ctx.createLinearGradient(x, y + 4, x + w, y + headH);
  headGrad.addColorStop(0, '#0B2545');
  headGrad.addColorStop(0.6, accent);
  headGrad.addColorStop(1, secondary);
  ctx.fillStyle = headGrad;
  ctx.fillRect(x, y + 4, w, headH);

  // Quiz type badge & points badge
  drawRoundedRectPath(ctx, x + 24, y + 20, 148, 22, 11);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 10.5px ${getFontFamilyCss('display')}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(meta.label.toUpperCase(), x + 36, y + 31);

  drawRoundedRectPath(ctx, x + w - 92, y + 20, 68, 22, 11);
  ctx.fillStyle = 'rgba(15,23,42,0.28)';
  ctx.fill();
  ctx.fillStyle = '#E0F2FE';
  ctx.textAlign = 'center';
  ctx.fillText(`${quiz.points} poin`, x + w - 58, y + 31);

  // Question Title (wrapped cleanly)
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 19px ${getFontFamilyCss(course.settings.fontHeading || 'display')}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const qLines = wrapCanvasTextLines(quiz.question, w - 48, (s) => ctx.measureText(s).width);
  qLines.slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, x + 24, y + 52 + i * 25);
  });

  // Options Grid
  const bodyY = y + headH + 22;
  const opts = quiz.options.slice(0, 6);
  const tilePalette = ['#0284C7', '#0D9488', '#6366F1', '#D97706', '#E11D48', '#059669'];

  if (quiz.quizType === 'fill-blank') {
    drawRoundedRectPath(ctx, x + 28, bodyY + 24, w - 56, 56, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    ctx.font = `500 15px ${getFontFamilyCss(course.settings.fontBody)}`;
    ctx.textBaseline = 'middle';
    ctx.fillText('Ketik jawaban Anda di kolom isian ini...', x + 46, bodyY + 52);
  } else if (quiz.quizType === 'numeric-scale') {
    const min = quiz.scaleMin ?? 1;
    const max = quiz.scaleMax ?? 10;
    const steps = Math.min(10, Math.max(2, max - min + 1));
    const btnW = (w - 56 - (steps - 1) * 8) / steps;
    for (let i = 0; i < steps; i++) {
      const bx = x + 28 + i * (btnW + 8);
      drawRoundedRectPath(ctx, bx, bodyY + 34, btnW, 54, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.font = `700 16px ${getFontFamilyCss('mono')}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(min + i), bx + btnW / 2, bodyY + 61);
    }
  } else {
    const cols = opts.length <= 3 ? 1 : 2;
    const gap = 14;
    const colW = (w - 48 - (cols - 1) * gap) / cols;
    const cardH = cols === 1 ? 66 : 74;

    opts.forEach((opt, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const ox = x + 24 + col * (colW + gap);
      const oy = bodyY + row * (cardH + gap);

      // Subtle staggered appear animation for quiz options
      const optP = clamp01((slideTimeSec - 0.12 - idx * 0.08) / 0.35);
      const oe = 1 - Math.pow(1 - optP, 3);
      ctx.save();
      ctx.globalAlpha *= oe;
      ctx.translate(0, (1 - oe) * 10);

      drawRoundedRectPath(ctx, ox, oy, colW, cardH, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#DCE5F0';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Letter / number tile
      drawRoundedRectPath(ctx, ox + 12, oy + (cardH - 36) / 2, 36, 36, 10);
      ctx.fillStyle = tilePalette[idx % tilePalette.length];
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 13px ${getFontFamilyCss('display')}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String.fromCharCode(65 + idx), ox + 30, oy + cardH / 2);

      // Option label
      ctx.fillStyle = '#0F172A';
      ctx.font = `600 13.5px ${getFontFamilyCss(course.settings.fontBody)}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const optLines = wrapCanvasTextLines(opt.text, colW - 68, (s) => ctx.measureText(s).width);
      const lineStart = oy + Math.max(12, (cardH - Math.min(2, optLines.length) * 18) / 2);
      optLines.slice(0, 2).forEach((ln, li) => {
        ctx.fillText(ln, ox + 58, lineStart + li * 18);
      });

      ctx.restore();
    });
  }

  // Footer strip
  const footY = y + h - 46;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, footY, w, 46);
  ctx.strokeStyle = '#D8E2EE';
  ctx.beginPath();
  ctx.moveTo(x, footY);
  ctx.lineTo(x + w, footY);
  ctx.stroke();

  ctx.fillStyle = '#64748B';
  ctx.font = `500 11.5px ${getFontFamilyCss(course.settings.fontBody)}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(quiz.instruction || 'Pilih jawaban yang paling tepat', x + 24, footY + 23);

  drawRoundedRectPath(ctx, x + w - 146, footY + 9, 122, 28, 8);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 12px ${getFontFamilyCss('display')}`;
  ctx.textAlign = 'center';
  ctx.fillText('Kirim Jawaban', x + w - 85, footY + 23);

  ctx.restore();
  ctx.restore();
}

function drawSlideCaption(
  ctx: CanvasRenderingContext2D,
  course: Course,
  slide: Slide,
  slideTimeSec: number,
  slideDurationSec: number,
  includeCaptions: boolean
): void {
  if (!includeCaptions) return;
  const cues =
    slide.audio?.captions && slide.audio.captions.length > 0
      ? slide.audio.captions
      : slide.audio?.transcript || slide.notes
      ? generateCaptionCuesFromNotes(slide.audio?.transcript || slide.notes, slideDurationSec)
      : [];
  if (cues.length === 0) return;

  const activeCue = getActiveCaptionCue(cues, slideTimeSec);
  if (!activeCue || !activeCue.text.trim()) return;

  const style = slide.audio?.captionStyle || 'clean-dark';
  const isLight = style === 'light-card';
  const fontSizePx =
    course.settings?.captionFontSize === 'lg'
      ? 19
      : course.settings?.captionFontSize === 'sm'
      ? 13
      : 15;
  const lineH = Math.round(fontSizePx * 1.45);
  const bgOpacity = Math.max(
    0.2,
    Math.min(1, course.settings?.captionBgOpacity ?? (style === 'glass' ? 0.62 : 0.85))
  );
  const pos = course.settings?.captionPosition === 'top' ? 'top' : 'bottom';

  ctx.save();
  ctx.font = `600 ${fontSizePx}px ${getFontFamilyCss('body')}`;
  const maxTextW = VIDEO_STAGE_W - 140;
  const lines = wrapCanvasTextLines(activeCue.text, maxTextW, (s) => ctx.measureText(s).width).slice(0, 2);
  const widestLine = lines.reduce((m, ln) => Math.max(m, ctx.measureText(ln).width), 80);

  const padX = 20;
  const padY = 10;
  const boxW = Math.min(VIDEO_STAGE_W - 80, widestLine + padX * 2);
  const boxH = lines.length * lineH + padY * 2;
  const bx = (VIDEO_STAGE_W - boxW) / 2;
  const by = pos === 'top' ? 22 : VIDEO_STAGE_H - boxH - 22;

  if (style !== 'minimal-shadow') {
    drawRoundedRectPath(ctx, bx, by, boxW, boxH, style === 'broadcast-classic' ? 4 : 12);
    ctx.fillStyle = isLight
      ? `rgba(255, 255, 255, ${bgOpacity.toFixed(2)})`
      : style === 'broadcast-classic'
      ? `rgba(0, 0, 0, ${bgOpacity.toFixed(2)})`
      : `rgba(15, 23, 42, ${bgOpacity.toFixed(2)})`;
    ctx.fill();
    if (style === 'accent-strip') {
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(bx, by, 4, boxH);
    }
  } else {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
  }

  const activeWordIdx =
    slide.audio?.captionAnimation === 'karaoke-pop'
      ? computeKaraokeWordIndex(activeCue, slideTimeSec)
      : -1;

  ctx.textBaseline = 'middle';
  let globalWordIdx = 0;

  lines.forEach((ln, li) => {
    const cy = by + padY + li * lineH + lineH / 2;
    if (activeWordIdx >= 0) {
      const words = ln.split(/\s+/);
      const totalLineW = ctx.measureText(ln).width;
      let cursorX = VIDEO_STAGE_W / 2 - totalLineW / 2;
      ctx.textAlign = 'left';
      for (const word of words) {
        const isCurrent = globalWordIdx === activeWordIdx;
        ctx.fillStyle = isCurrent ? '#38BDF8' : isLight ? '#0F172A' : '#FFFFFF';
        ctx.fillText(word, cursorX, cy);
        cursorX += ctx.measureText(word + ' ').width;
        globalWordIdx++;
      }
    } else {
      ctx.fillStyle = isLight ? '#0F172A' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(ln, VIDEO_STAGE_W / 2, cy);
    }
  });

  ctx.restore();
}

/**
 * Renders one complete WYSIWYG frame of a Slide at `slideTimeSec` onto a 960x540-scaled canvas.
 */
export function renderSlideFrameToCanvas(
  ctx: CanvasRenderingContext2D,
  course: Course,
  slide: Slide,
  slideIndex: number,
  slideTimeSec: number,
  slideDurationSec: number,
  assets: CourseVideoAssetCache,
  options: { width: number; height: number; includeCaptions?: boolean }
): void {
  const { width, height, includeCaptions = true } = options;
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.scale(width / VIDEO_STAGE_W, height / VIDEO_STAGE_H);

  // 1. Background (solid, gradient, cover image + overlay, pattern)
  drawSlideBackground(ctx, course, slide, assets);

  // 2. Slide Master chrome (bars, brand logo, footer, slide number)
  drawSlideMasterChrome(ctx, course, slide, slideIndex, assets);

  // 3. Base layer elements in exact Z-order with animations & Motion Paths
  const baseLayer = slide.layers.find((l) => l.kind === 'base') ?? slide.layers[0];
  for (const el of baseLayer?.elements ?? []) {
    drawElement(ctx, el, course, slideTimeSec, slideDurationSec, assets);
  }

  // 4. Quiz / Poll visual card
  if (slide.quiz) {
    drawQuizOverlay(ctx, course, slide, slideTimeSec);
  }

  // 5. Closed Captions (CC)
  drawSlideCaption(ctx, course, slide, slideTimeSec, slideDurationSec, includeCaptions);

  ctx.restore();
}

/**
 * Composites two already-rendered slide canvases using the selected slide transition.
 */
export function compositeSlideTransition(
  ctx: CanvasRenderingContext2D,
  fromCanvas: HTMLCanvasElement,
  toCanvas: HTMLCanvasElement,
  transition: SlideTransitionType,
  progress: number,
  width: number,
  height: number
): void {
  const st = evaluateSlideTransitionState(transition, progress, width, height);
  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // Outgoing slide
  if (st.fromAlpha > 0.005) {
    ctx.save();
    ctx.globalAlpha = clamp01(st.fromAlpha);
    if (st.fromBlurPx > 0.25 && 'filter' in ctx) {
      ctx.filter = `blur(${st.fromBlurPx.toFixed(1)}px)`;
    }
    ctx.translate(width / 2 + st.fromDx, height / 2 + st.fromDy);
    ctx.scale(st.fromScale, st.fromScale);
    ctx.drawImage(fromCanvas, -width / 2, -height / 2, width, height);
    ctx.restore();
  }

  // Incoming slide
  if (st.toAlpha > 0.005) {
    ctx.save();
    ctx.globalAlpha = clamp01(st.toAlpha);
    if (st.toBlurPx > 0.25 && 'filter' in ctx) {
      ctx.filter = `blur(${st.toBlurPx.toFixed(1)}px)`;
    }
    if (st.clipMode === 'wipe-left') {
      const rw = width * st.toClipProgress;
      ctx.beginPath();
      ctx.rect(width - rw, 0, rw, height);
      ctx.clip();
    } else if (st.clipMode === 'curtain-split') {
      const rw = width * st.toClipProgress;
      ctx.beginPath();
      ctx.rect((width - rw) / 2, 0, rw, height);
      ctx.clip();
    }
    ctx.translate(width / 2 + st.toDx, height / 2 + st.toDy);
    ctx.scale(st.toScale, st.toScale);
    ctx.drawImage(toCanvas, -width / 2, -height / 2, width, height);
    ctx.restore();
  }

  ctx.restore();
}
