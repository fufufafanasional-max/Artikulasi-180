import React from 'react';
import { CanvasElement, CaptionCue, Course, SlideCuePoint } from '../types/course';
import { ResizeHandleDir } from './canvasTransform';

export interface ImageCropInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ProjectMediaAsset {
  id: string;
  kind: 'image' | 'audio' | 'video' | 'icon';
  name: string;
  src: string;
  usageCount: number;
  usedOnSlides: string[];
  sizeBytes?: number;
  durationSeconds?: number;
}

export interface QcAuditIssue {
  id: string;
  severity: 'error' | 'warning' | 'info';
  slideId: string;
  slideLabel?: string;
  elementId?: string;
  triggerId?: string;
  autoFixKind?: 'remove-broken-trigger' | 'fit-outside-element' | 'clamp-to-stage' | 'auto-cc' | 'add-default-quiz-key';
  title: string;
  detail: string;
}

export interface QcAuditReport {
  issues: QcAuditIssue[];
  errorsCount: number;
  warningsCount: number;
  infosCount: number;
  checkedSlidesCount: number;
  score: number;
}

export const IMAGE_MASK_PRESETS: { id: string; label: string; clipPath: string }[] = [
  { id: 'none', label: 'Normal', clipPath: 'none' },
  { id: 'rounded', label: 'Sudut Halus', clipPath: 'inset(0 round 16px)' },
  { id: 'circle', label: 'Lingkaran', clipPath: 'circle(48% at 50% 50%)' },
  { id: 'hexagon', label: 'Heksagon', clipPath: 'polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)' },
  { id: 'diamond', label: 'Diamond', clipPath: 'polygon(50% 2%, 98% 50%, 50% 98%, 2% 50%)' },
  { id: 'arch', label: 'Lengkungan Arch', clipPath: 'inset(0 round 999px 999px 12px 12px)' },
];

export function normalizeImageCropInsets(insets?: Partial<ImageCropInsets>): ImageCropInsets {
  let top = Math.max(0, Math.min(75, Number(insets?.top) || 0));
  let bottom = Math.max(0, Math.min(75, Number(insets?.bottom) || 0));
  let left = Math.max(0, Math.min(75, Number(insets?.left) || 0));
  let right = Math.max(0, Math.min(75, Number(insets?.right) || 0));
  if (top + bottom > 85) {
    const scale = 85 / (top + bottom);
    top = Number((top * scale).toFixed(1));
    bottom = Number((bottom * scale).toFixed(1));
  }
  if (left + right > 85) {
    const scale = 85 / (left + right);
    left = Number((left * scale).toFixed(1));
    right = Number((right * scale).toFixed(1));
  }
  return {
    top: Number(top.toFixed(1)),
    right: Number(right.toFixed(1)),
    bottom: Number(bottom.toFixed(1)),
    left: Number(left.toFixed(1)),
  };
}

export function getImageEdgeCropInsets(el: CanvasElement): ImageCropInsets {
  return normalizeImageCropInsets(el.imageCrop);
}

export function getFullUncroppedImageRect(
  box: { x: number; y: number; width: number; height: number },
  insets?: Partial<ImageCropInsets>
): { x: number; y: number; width: number; height: number } {
  const c = normalizeImageCropInsets(insets);
  const visW = Math.max(0.15, (100 - c.left - c.right) / 100);
  const visH = Math.max(0.15, (100 - c.top - c.bottom) / 100);
  const fullW = box.width / visW;
  const fullH = box.height / visH;
  const fullX = box.x - (c.left / 100) * fullW;
  const fullY = box.y - (c.top / 100) * fullH;
  return { x: fullX, y: fullY, width: fullW, height: fullH };
}

export function getImageCropImgStyle(el: CanvasElement): React.CSSProperties {
  const c = getImageEdgeCropInsets(el);
  const zoom = el.imageCropZoom ?? 1;
  const panX = el.imageCropX ?? 50;
  const panY = el.imageCropY ?? 50;
  const hasCrop = c.top > 0 || c.right > 0 || c.bottom > 0 || c.left > 0;
  const fit: React.CSSProperties['objectFit'] =
    el.imageFit === 'contain' ? 'contain' : el.imageFit === 'fill' ? 'fill' : 'cover';

  if (!hasCrop) {
    return {
      width: '100%',
      height: '100%',
      objectFit: fit,
      objectPosition: `${panX}% ${panY}%`,
      transform: zoom > 1.01 ? `scale(${zoom})` : undefined,
    };
  }

  const visW = Math.max(0.15, (100 - c.left - c.right) / 100);
  const visH = Math.max(0.15, (100 - c.top - c.bottom) / 100);
  return {
    position: 'absolute',
    top: `${(-(c.top / visH)).toFixed(3)}%`,
    left: `${(-(c.left / visW)).toFixed(3)}%`,
    width: `${(100 / visW).toFixed(3)}%`,
    height: `${(100 / visH).toFixed(3)}%`,
    maxWidth: 'none',
    maxHeight: 'none',
    objectFit: fit,
    objectPosition: `${panX}% ${panY}%`,
    transform: zoom > 1.01 ? `scale(${zoom})` : undefined,
  };
}

export function getImageMaskContainerStyle(
  elOrMaskId?: CanvasElement | string,
  shadowCss?: string
): React.CSSProperties {
  const maskId = typeof elOrMaskId === 'string' ? elOrMaskId : elOrMaskId?.imageMask;
  const radius = typeof elOrMaskId === 'object' && elOrMaskId ? elOrMaskId.borderRadius ?? 0 : 0;
  const found = IMAGE_MASK_PRESETS.find((m) => m.id === maskId);
  const style: React.CSSProperties = {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: radius > 0 ? radius : undefined,
  };
  if (found && found.clipPath !== 'none') {
    style.clipPath = found.clipPath;
  }
  if (shadowCss) {
    style.filter = `drop-shadow(0 8px 16px rgba(15,23,42,0.18))`;
  }
  return style;
}

export function computeEdgeCropDrag(
  handleDir: ResizeHandleDir,
  origBox: { x: number; y: number; width: number; height: number },
  originInsets: ImageCropInsets,
  dx: number,
  dy: number,
  minW = 28,
  minH = 28,
  lockAspectRatio = false
): Partial<CanvasElement> {
  const base = normalizeImageCropInsets(originInsets);
  const full = getFullUncroppedImageRect(origBox, base);
  const next = { ...base };
  const fullW = Math.max(minW, full.width);
  const fullH = Math.max(minH, full.height);
  const minPctW = Math.min(80, (minW / fullW) * 100);
  const minPctH = Math.min(80, (minH / fullH) * 100);

  let adjDx = dx;
  let adjDy = dy;
  if (lockAspectRatio && handleDir.length === 2 && origBox.height > 0 && origBox.width > 0) {
    const targetRatio = origBox.width / origBox.height;
    const signX = handleDir.includes('w') ? 1 : -1;
    const signY = handleDir.includes('n') ? 1 : -1;
    const trimX = signX * dx;
    const trimY = signY * dy;
    if (Math.abs(trimX) >= Math.abs(trimY * targetRatio)) {
      const nextW = Math.max(minW, origBox.width - trimX);
      const nextH = nextW / targetRatio;
      adjDy = signY * (origBox.height - nextH);
    } else {
      const nextH = Math.max(minH, origBox.height - trimY);
      const nextW = nextH * targetRatio;
      adjDx = signX * (origBox.width - nextW);
    }
  }

  if (handleDir.includes('n')) {
    const maxTop = Math.max(0, Math.min(75, 100 - minPctH - next.bottom));
    next.top = Math.max(0, Math.min(maxTop, base.top + (adjDy / fullH) * 100));
  }
  if (handleDir.includes('s')) {
    const maxBottom = Math.max(0, Math.min(75, 100 - minPctH - next.top));
    next.bottom = Math.max(0, Math.min(maxBottom, base.bottom - (adjDy / fullH) * 100));
  }
  if (handleDir.includes('w')) {
    const maxLeft = Math.max(0, Math.min(75, 100 - minPctW - next.right));
    next.left = Math.max(0, Math.min(maxLeft, base.left + (adjDx / fullW) * 100));
  }
  if (handleDir.includes('e')) {
    const maxRight = Math.max(0, Math.min(75, 100 - minPctW - next.left));
    next.right = Math.max(0, Math.min(maxRight, base.right - (adjDx / fullW) * 100));
  }

  const normalized = normalizeImageCropInsets(next);
  const visW = Math.max(0.15, (100 - normalized.left - normalized.right) / 100);
  const visH = Math.max(0.15, (100 - normalized.top - normalized.bottom) / 100);

  return {
    x: Math.round(full.x + (normalized.left / 100) * full.width),
    y: Math.round(full.y + (normalized.top / 100) * full.height),
    width: Math.max(minW, Math.round(full.width * visW)),
    height: Math.max(minH, Math.round(full.height * visH)),
    imageCrop: normalized,
  };
}

export function computeResetEdgeCrop(el?: CanvasElement): Partial<CanvasElement> {
  if (!el) {
    return {
      imageCrop: { top: 0, right: 0, bottom: 0, left: 0 },
      imageCropX: 50,
      imageCropY: 50,
      imageCropZoom: 1,
    };
  }
  const c = getImageEdgeCropInsets(el);
  const hasCrop = c.top > 0 || c.right > 0 || c.bottom > 0 || c.left > 0;
  if (!hasCrop) {
    return {
      imageCrop: { top: 0, right: 0, bottom: 0, left: 0 },
      imageCropX: 50,
      imageCropY: 50,
      imageCropZoom: 1,
    };
  }
  const full = getFullUncroppedImageRect(el, c);
  return {
    x: Math.round(full.x),
    y: Math.round(full.y),
    width: Math.max(28, Math.round(full.width)),
    height: Math.max(28, Math.round(full.height)),
    imageCrop: { top: 0, right: 0, bottom: 0, left: 0 },
    imageCropX: 50,
    imageCropY: 50,
    imageCropZoom: 1,
  };
}

export function getUncroppedGhostFrame(el: CanvasElement) {
  const c = getImageEdgeCropInsets(el);
  const full = getFullUncroppedImageRect(el, c);
  return {
    x: full.x,
    y: full.y,
    left: full.x - el.x,
    top: full.y - el.y,
    width: full.width,
    height: full.height,
  };
}

export function computePointerAngleDeg(
  centerX: number,
  centerY: number,
  pointerX: number,
  pointerY: number,
  snap15 = false
): number {
  let deg = (Math.atan2(pointerY - centerY, pointerX - centerX) * 180) / Math.PI + 90;
  if (deg < 0) deg += 360;
  deg = deg % 360;
  if (snap15) deg = Math.round(deg / 15) * 15;
  return Math.round(deg);
}

/**
 * Glitch-free relative rotation calculation: tracks angular delta from the
 * initial pointer-down vector and adds it to origRotationDeg, eliminating
 * 180° flips/jumps regardless of whether the rotate knob is above or below.
 */
export function computeDeltaRotationDeg(
  centerX: number,
  centerY: number,
  startPointerX: number,
  startPointerY: number,
  currPointerX: number,
  currPointerY: number,
  origRotationDeg = 0,
  snap15 = false,
  cardinalSnapThresholdDeg = 2
): number {
  const startAngle =
    (Math.atan2(startPointerY - centerY, startPointerX - centerX) * 180) / Math.PI;
  const currAngle =
    (Math.atan2(currPointerY - centerY, currPointerX - centerX) * 180) / Math.PI;
  let delta = currAngle - startAngle;
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;

  let deg = (origRotationDeg + delta) % 360;
  if (deg < 0) deg += 360;

  if (snap15) {
    deg = Math.round(deg / 15) * 15;
  } else if (cardinalSnapThresholdDeg > 0) {
    for (const c of [0, 90, 180, 270, 360]) {
      if (Math.abs(deg - c) <= cardinalSnapThresholdDeg) {
        deg = c;
        break;
      }
    }
  }

  deg = Math.round(deg) % 360;
  if (deg < 0) deg += 360;
  return deg;
}

export function createGroupPatches(
  elements: CanvasElement[],
  selectedIds: string[]
): { groupId: string; patches: Record<string, Partial<CanvasElement>> } | null {
  const valid = elements.filter((e) => selectedIds.includes(e.id));
  if (valid.length < 2) return null;
  const groupId = `grp-${Date.now().toString(36)}`;
  const patches: Record<string, Partial<CanvasElement>> = {};
  for (const el of valid) patches[el.id] = { groupId };
  return { groupId, patches };
}

export function createUngroupPatches(
  elements: CanvasElement[],
  selectedIds: string[]
): Record<string, Partial<CanvasElement>> | null {
  const groupIds = new Set(
    elements.filter((e) => selectedIds.includes(e.id) && e.groupId).map((e) => e.groupId!)
  );
  if (groupIds.size === 0) return null;
  const patches: Record<string, Partial<CanvasElement>> = {};
  for (const el of elements) {
    if (el.groupId && groupIds.has(el.groupId)) {
      patches[el.id] = { groupId: undefined };
    }
  }
  return patches;
}

export function getGroupMemberIds(elements: CanvasElement[], groupId?: string): string[] {
  if (!groupId) return [];
  return elements.filter((e) => e.groupId === groupId).map((e) => e.id);
}

export function expandSelectionWithGroups(
  elements: CanvasElement[],
  ids: string[]
): string[] {
  const out = new Set(ids);
  for (const id of ids) {
    const el = elements.find((e) => e.id === id);
    if (el?.groupId) {
      for (const memberId of getGroupMemberIds(elements, el.groupId)) {
        out.add(memberId);
      }
    }
  }
  return Array.from(out);
}

export function getSelectionGroupId(
  elements: CanvasElement[],
  ids: string[]
): string | null {
  const selected = elements.filter((e) => ids.includes(e.id));
  if (selected.length === 0) return null;
  const g = selected[0].groupId;
  if (!g) return null;
  return selected.every((e) => e.groupId === g) ? g : null;
}

export function sortCuePoints(cuePoints: SlideCuePoint[]): SlideCuePoint[] {
  return [...cuePoints].sort((a, b) => a.timeSec - b.timeSec);
}

export function findNearestCuePointSec(
  timeSec: number,
  cuePoints: SlideCuePoint[] | undefined,
  thresholdSec = 0.25
): { snappedSec: number; cuePoint: SlideCuePoint | null } {
  if (!cuePoints || cuePoints.length === 0) {
    return { snappedSec: timeSec, cuePoint: null };
  }
  let best: SlideCuePoint | null = null;
  let bestDist = thresholdSec;
  for (const cp of cuePoints) {
    const d = Math.abs(cp.timeSec - timeSec);
    if (d <= bestDist) {
      bestDist = d;
      best = cp;
    }
  }
  return {
    snappedSec: best ? best.timeSec : timeSec,
    cuePoint: best,
  };
}

export function generateDeterministicFallbackPeaks(seed: string, barCount = 48): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const peaks: number[] = [];
  for (let i = 0; i < barCount; i++) {
    h = Math.imul(h ^ (i + 1), 16777619);
    const val = (Math.abs(h) % 100) / 100;
    peaks.push(Number((0.2 + val * 0.78).toFixed(2)));
  }
  return peaks;
}

export async function extractWaveformPeaksFromAudioSrc(
  src: string,
  barCount = 48
): Promise<number[]> {
  return generateDeterministicFallbackPeaks(src.slice(0, 64), barCount);
}

export function extractCourseMediaLibrary(course: Course): ProjectMediaAsset[] {
  const bySrc = new Map<string, ProjectMediaAsset>();
  const register = (
    kind: ProjectMediaAsset['kind'],
    name: string,
    src: string,
    slideLabel?: string,
    durationSeconds?: number
  ) => {
    const clean = src?.trim();
    if (!clean) return;
    const existing = bySrc.get(clean);
    if (existing) {
      if (slideLabel && !existing.usedOnSlides.includes(slideLabel)) {
        existing.usedOnSlides.push(slideLabel);
      }
      if (slideLabel) existing.usageCount++;
    } else {
      bySrc.set(clean, {
        id: `asset-${bySrc.size + 1}`,
        kind,
        name: name || 'Media',
        src: clean,
        usageCount: slideLabel ? 1 : 0,
        usedOnSlides: slideLabel ? [slideLabel] : [],
        sizeBytes: clean.startsWith('data:') ? Math.round((clean.length * 3) / 4) : undefined,
        durationSeconds,
      });
    }
  };

  for (const item of course.mediaLibrary ?? []) {
    register(item.kind, item.name, item.src, undefined, item.durationSeconds);
  }
  for (const s of course.slides) {
    if (s.backgroundImage) register('image', `Background ${s.numberLabel}`, s.backgroundImage, s.numberLabel);
    if (s.audio?.src) register('audio', s.audio.name, s.audio.src, s.numberLabel, s.audio.durationSeconds);
    for (const l of s.layers) {
      if (l.audio?.src) register('audio', l.audio.name, l.audio.src, s.numberLabel, l.audio.durationSeconds);
      for (const el of l.elements) {
        if ((el.type === 'image' || el.type === 'video' || el.type === 'audio') && el.src) {
          register(
            el.type === 'video' ? 'video' : el.type === 'audio' ? 'audio' : 'image',
            el.name,
            el.src,
            s.numberLabel,
            el.type === 'audio' ? el.audioDurationSeconds ?? el.duration : undefined
          );
        }
      }
    }
  }
  return Array.from(bySrc.values());
}

export function runCourseQcAudit(course: Course): QcAuditReport {
  const issues: QcAuditIssue[] = [];
  const firstSlideId = course.slides[0]?.id ?? '';
  if (!course.title.trim()) {
    issues.push({
      id: 'qc-no-title',
      severity: 'error',
      slideId: firstSlideId,
      slideLabel: course.slides[0]?.numberLabel ?? 'Kursus',
      title: 'Judul kursus kosong',
      detail: 'Isi judul kursus agar manifest SCORM 1.2, SCORM 2004, dan xAPI valid di LMS.',
    });
  }
  const hasQuiz = course.slides.some((s) => Boolean(s.quiz));
  if (!hasQuiz) {
    issues.push({
      id: 'qc-no-quiz',
      severity: 'info',
      slideId: firstSlideId,
      slideLabel: course.slides[0]?.numberLabel ?? 'Kursus',
      title: 'Belum ada slide kuis evaluasi',
      detail: 'Tambahkan minimal satu slide kuis agar LMS dapat mencatat skor kelulusan.',
    });
  }

  const allSlideIds = new Set(course.slides.map((s) => s.id));
  const STAGE_W = 960;
  const STAGE_H = 540;

  for (const s of course.slides) {
    const base = s.layers.find((l) => l.kind === 'base') ?? s.layers[0];
    const layerIds = new Set(s.layers.map((l) => l.id));
    const allElementsOnSlide = s.layers.flatMap((l) => l.elements);
    const elementIdsOnSlide = new Set(allElementsOnSlide.map((e) => e.id));

    // 1. Empty slide check
    if (!s.quiz && (!base || base.elements.length === 0)) {
      issues.push({
        id: `qc-empty-${s.id}`,
        severity: 'warning',
        slideId: s.id,
        slideLabel: s.numberLabel,
        title: `Slide ${s.numberLabel} masih kosong`,
        detail: `Tambahkan teks, gambar, atau gunakan Template Slide pada "${s.title}".`,
      });
    }

    // 2. Comprehensive Quiz Readiness Checks (all graded quiz types)
    if (s.quiz) {
      if (!s.quiz.question || !s.quiz.question.trim()) {
        issues.push({
          id: `qc-quiz-prompt-${s.id}`,
          severity: 'error',
          slideId: s.id,
          slideLabel: s.numberLabel,
          title: `Pertanyaan kuis ${s.numberLabel} masih kosong`,
          detail: 'Tulis teks pertanyaan kuis di Quiz Form View agar peserta dapat menjawab.',
        });
      }
      const qType = s.quiz.quizType;
      if (
        qType === 'multiple-choice' ||
        qType === 'true-false' ||
        qType === 'multi-select'
      ) {
        const hasCorrect = s.quiz.options.some((o) => o.isCorrect);
        if (!hasCorrect) {
          issues.push({
            id: `qc-quiz-key-${s.id}`,
            severity: 'error',
            slideId: s.id,
            slideLabel: s.numberLabel,
            autoFixKind: 'add-default-quiz-key',
            title: `Kuis ${s.numberLabel} belum memiliki kunci jawaban`,
            detail: 'Tandai minimal satu pilihan jawaban benar di Quiz Form View atau klik Perbaiki.',
          });
        }
      } else if (qType === 'fill-blank') {
        const hasAccepted =
          Boolean(s.quiz.acceptedAnswer?.trim()) ||
          (s.quiz.acceptedAnswers ?? []).some((a) => a.trim().length > 0);
        if (!hasAccepted) {
          issues.push({
            id: `qc-quiz-fill-${s.id}`,
            severity: 'error',
            slideId: s.id,
            slideLabel: s.numberLabel,
            title: `Kuis Isian ${s.numberLabel} belum punya jawaban benar`,
            detail: 'Masukkan minimal satu kunci jawaban yang diterima di Quiz Form View.',
          });
        }
      } else if (qType === 'drag-drop' || qType === 'matching') {
        const hasTargets = s.quiz.options.some(
          (o) => Boolean(o.dropZone?.trim() || o.matchTarget?.trim())
        );
        if (!hasTargets || s.quiz.options.length < 2) {
          issues.push({
            id: `qc-quiz-match-${s.id}`,
            severity: 'error',
            slideId: s.id,
            slideLabel: s.numberLabel,
            title: `Kuis ${s.numberLabel} belum memiliki pasangan/zona target`,
            detail: 'Lengkapi minimal 2 item beserta zona tujuan atau pasangan benarnya.',
          });
        }
      } else if (qType === 'sequence') {
        if (s.quiz.options.length < 2) {
          issues.push({
            id: `qc-quiz-seq-${s.id}`,
            severity: 'error',
            slideId: s.id,
            slideLabel: s.numberLabel,
            title: `Kuis Urutan ${s.numberLabel} minimal perlu 2 langkah`,
            detail: 'Tambahkan minimal 2 item urutan agar peserta dapat menyusunnya.',
          });
        }
      }
    }

    // 3. Broken Triggers (Deleted slide, deleted layer, or deleted target element)
    for (const trg of s.triggers) {
      if (trg.action === 'jump-slide' && trg.targetId && !allSlideIds.has(trg.targetId)) {
        issues.push({
          id: `qc-trg-slide-${trg.id}`,
          severity: 'error',
          slideId: s.id,
          slideLabel: s.numberLabel,
          triggerId: trg.id,
          autoFixKind: 'remove-broken-trigger',
          title: `Trigger tujuan slide rusak (${s.numberLabel})`,
          detail: 'Target slide pada trigger "Lompat ke Slide" telah dihapus.',
        });
      }
      if (
        (trg.action === 'show-layer' || trg.action === 'hide-layer') &&
        trg.targetId &&
        !layerIds.has(trg.targetId)
      ) {
        issues.push({
          id: `qc-trg-layer-${trg.id}`,
          severity: 'error',
          slideId: s.id,
          slideLabel: s.numberLabel,
          triggerId: trg.id,
          autoFixKind: 'remove-broken-trigger',
          title: `Trigger target layer tidak ditemukan (${s.numberLabel})`,
          detail: 'Layer yang dituju oleh trigger ini sudah tidak ada pada slide.',
        });
      }
      if (
        trg.action === 'change-state' &&
        trg.targetId &&
        !elementIdsOnSlide.has(trg.targetId)
      ) {
        issues.push({
          id: `qc-trg-state-${trg.id}`,
          severity: 'warning',
          slideId: s.id,
          slideLabel: s.numberLabel,
          triggerId: trg.id,
          autoFixKind: 'remove-broken-trigger',
          title: `Trigger ubah state mengarah ke objek terhapus (${s.numberLabel})`,
          detail: 'Objek target untuk aksi Change State sudah dihapus dari kanvas.',
        });
      }
    }

    // 4. Off-canvas elements & empty/oversized media checks
    for (const el of allElementsOnSlide) {
      if (el.hidden) continue;
      const outside =
        el.x < -12 ||
        el.y < -12 ||
        el.x + el.width > STAGE_W + 12 ||
        el.y + el.height > STAGE_H + 12;
      if (outside) {
        issues.push({
          id: `qc-offcanvas-${s.id}-${el.id}`,
          severity: 'warning',
          slideId: s.id,
          slideLabel: s.numberLabel,
          elementId: el.id,
          autoFixKind: 'clamp-to-stage',
          title: `Objek "${el.name}" keluar dari batas kanvas`,
          detail: 'Sebagian objek terpotong di luar area 960×540. Klik Perbaiki agar pas di dalam kanvas.',
        });
      }
      if ((el.type === 'image' || el.type === 'video') && (!el.src || !el.src.trim())) {
        issues.push({
          id: `qc-media-empty-${s.id}-${el.id}`,
          severity: 'warning',
          slideId: s.id,
          slideLabel: s.numberLabel,
          elementId: el.id,
          title: `Sumber ${el.type === 'video' ? 'video' : 'gambar'} "${el.name}" kosong`,
          detail: 'Unggah file atau masukkan URL media agar tidak tampil kosong di LMS.',
        });
      }
      if (el.type === 'image' && el.src?.startsWith('data:image/') && el.src.length > 2_000_000) {
        issues.push({
          id: `qc-heavy-img-${s.id}-${el.id}`,
          severity: 'info',
          slideId: s.id,
          slideLabel: s.numberLabel,
          elementId: el.id,
          title: `Ukuran foto "${el.name}" cukup besar (>1.5 MB)`,
          detail: 'Gunakan tombol "Kompres Foto" di bawah agar paket SCORM/HTML5 lebih cepat dimuat.',
        });
      }
    }

    // 5. Narration audio without Closed Captions
    if (s.audio?.src && !s.audio.muted && (!s.audio.captions || s.audio.captions.length === 0)) {
      issues.push({
        id: `qc-nocc-${s.id}`,
        severity: 'info',
        slideId: s.id,
        slideLabel: s.numberLabel,
        autoFixKind: 'auto-cc',
        title: `Audio slide ${s.numberLabel} belum memiliki subtitle (CC)`,
        detail: 'Tambahkan Closed Captions otomatis untuk aksesibilitas peserta yang lebih baik.',
      });
    }
  }

  const errorsCount = issues.filter((i) => i.severity === 'error').length;
  const warningsCount = issues.filter((i) => i.severity === 'warning').length;
  const infosCount = issues.filter((i) => i.severity === 'info').length;
  const penalty = errorsCount * 20 + warningsCount * 8 + infosCount * 2;
  const score = Math.max(20, Math.min(100, 100 - penalty));
  return {
    issues,
    errorsCount,
    warningsCount,
    infosCount,
    checkedSlidesCount: course.slides.length,
    score,
  };
}

/**
 * Pure 1-click batch auto-fixer for all auto-fixable QC Audit issues.
 * Resolves broken triggers, off-canvas elements, missing quiz keys, and missing captions in one pass.
 */
export function applyAllQcAutoFixes(
  course: Course,
  issues: QcAuditIssue[],
  buildCaptions?: (text: string, durationSec: number) => CaptionCue[]
): { course: Course; fixedCount: number } {
  const fixable = issues.filter((i) => Boolean(i.autoFixKind && i.slideId));
  if (fixable.length === 0) return { course, fixedCount: 0 };

  const removeTriggersBySlide = new Map<string, Set<string>>();
  const clampElementsBySlide = new Map<string, Set<string>>();
  const autoCcSlides = new Set<string>();
  const defaultQuizKeySlides = new Set<string>();

  for (const issue of fixable) {
    if (!issue.slideId) continue;
    if (issue.autoFixKind === 'remove-broken-trigger' && issue.triggerId) {
      const set = removeTriggersBySlide.get(issue.slideId) ?? new Set<string>();
      set.add(issue.triggerId);
      removeTriggersBySlide.set(issue.slideId, set);
    } else if (issue.autoFixKind === 'clamp-to-stage' && issue.elementId) {
      const set = clampElementsBySlide.get(issue.slideId) ?? new Set<string>();
      set.add(issue.elementId);
      clampElementsBySlide.set(issue.slideId, set);
    } else if (issue.autoFixKind === 'auto-cc') {
      autoCcSlides.add(issue.slideId);
    } else if (issue.autoFixKind === 'add-default-quiz-key') {
      defaultQuizKeySlides.add(issue.slideId);
    }
  }

  let fixedCount = 0;
  const nextSlides = course.slides.map((s) => {
    let next = s;
    const trgIds = removeTriggersBySlide.get(s.id);
    if (trgIds && trgIds.size > 0) {
      const before = next.triggers.length;
      const filtered = next.triggers.filter((t) => !trgIds.has(t.id));
      if (filtered.length !== before) {
        fixedCount += before - filtered.length;
        next = { ...next, triggers: filtered };
      }
    }

    const clampIds = clampElementsBySlide.get(s.id);
    if (clampIds && clampIds.size > 0) {
      next = {
        ...next,
        layers: next.layers.map((l) => ({
          ...l,
          elements: l.elements.map((el) => {
            if (!clampIds.has(el.id)) return el;
            fixedCount += 1;
            const w = Math.min(940, Math.max(20, el.width));
            const h = Math.min(520, Math.max(20, el.height));
            const x = Math.max(8, Math.min(960 - w - 8, el.x));
            const y = Math.max(8, Math.min(540 - h - 8, el.y));
            return {
              ...el,
              x: Math.round(x),
              y: Math.round(y),
              width: Math.round(w),
              height: Math.round(h),
            };
          }),
        })),
      };
    }

    if (defaultQuizKeySlides.has(s.id) && next.quiz && next.quiz.options.length > 0) {
      if (!next.quiz.options.some((o) => o.isCorrect)) {
        fixedCount += 1;
        next = {
          ...next,
          quiz: {
            ...next.quiz,
            options: next.quiz.options.map((opt, idx) =>
              idx === 0 ? { ...opt, isCorrect: true } : opt
            ),
          },
        };
      }
    }

    if (
      autoCcSlides.has(s.id) &&
      next.audio?.src &&
      (!next.audio.captions || next.audio.captions.length === 0)
    ) {
      const fallbackText =
        next.audio.transcript?.trim() ||
        next.notes?.trim() ||
        next.layers
          .flatMap((l) => l.elements)
          .map((e) => e.text || e.markerTitle || '')
          .filter(Boolean)
          .join('. ') ||
        next.title;
      const dur = next.audio.durationSeconds ?? next.duration ?? 6;
      const cues: CaptionCue[] = buildCaptions
        ? buildCaptions(fallbackText, dur)
        : [
            {
              id: `cc-${s.id}-1`,
              startSec: 0,
              endSec: Math.max(1, dur),
              text: fallbackText.slice(0, 140),
            },
          ];
      fixedCount += 1;
      next = {
        ...next,
        audio: {
          ...next.audio,
          captionAnimation: next.audio.captionAnimation ?? 'karaoke-pop',
          captionStyle: next.audio.captionStyle ?? 'clean-dark',
          captions: cues,
        },
      };
    }

    return next;
  });

  return {
    course: { ...course, slides: nextSlides, updatedAt: new Date().toISOString() },
    fixedCount,
  };
}

