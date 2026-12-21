import { CanvasElement, ElementFontFamily, ElementShadowPreset } from '../types/course';
import { getFontFamilyCss } from '../data/designSystem';

export type ResizeHandleDir = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
export type StageAlignAction =
  | 'left'
  | 'center-h'
  | 'center-x'
  | 'right'
  | 'top'
  | 'center-v'
  | 'center-y'
  | 'bottom';
export type LayerArrangeAction = 'front' | 'forward' | 'backward' | 'back';

export interface SmartGuideLine {
  orientation: 'v' | 'h' | 'vertical' | 'horizontal';
  pos: number;
  position: number;
  start: number;
  end: number;
  kind?: 'stage' | 'element';
  isStageCenter?: boolean;
}

export interface EqualGapGuide {
  axis: 'horizontal' | 'vertical';
  orientation: 'h' | 'v' | 'horizontal' | 'vertical';
  gap: number;
  segments: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    from: number;
    to: number;
    crossPos: number;
  }[];
}

export interface SameSizeGuide {
  axis: 'w' | 'h' | 'width' | 'height';
  value: number;
  targetRect: { x: number; y: number; width: number; height: number };
  rects: Array<{ x: number; y: number; width: number; height: number }>;
}

export interface CopiedElementStyle {
  bgColor?: string;
  bgGradient?: string;
  backgroundGradient?: string;
  bgOpacity?: number;
  textColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: CanvasElement['borderStyle'];
  borderRadius?: number;
  shadow?: ElementShadowPreset;
  fontSize?: number;
  fontFamily?: ElementFontFamily;
  fontWeight?: CanvasElement['fontWeight'];
  fontStyle?: CanvasElement['fontStyle'];
  textAlign?: CanvasElement['textAlign'];
  opacity?: number;
  shapeEffect?: CanvasElement['shapeEffect'];
}

export interface MultiResizeItemOrigin {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const STAGE_W = 960;
const STAGE_H = 540;

export function buildElementTransformCss(el: Pick<CanvasElement, 'rotation' | 'flipX' | 'flipY'>): string {
  const parts: string[] = [];
  if (el.rotation && el.rotation !== 0) parts.push(`rotate(${el.rotation}deg)`);
  if (el.flipX || el.flipY) parts.push(`scale(${el.flipX ? -1 : 1}, ${el.flipY ? -1 : 1})`);
  return parts.length > 0 ? parts.join(' ') : 'none';
}

export function resolveElementShadowCss(
  shadow?: ElementShadowPreset,
  accentColor?: string
): string | undefined {
  switch (shadow) {
    case 'soft':
    case 'sm':
      return '0 2px 6px rgba(15,23,42,0.12)';
    case 'medium':
    case 'md':
      return '0 8px 18px rgba(15,23,42,0.18)';
    case 'strong':
    case 'lg':
      return '0 14px 30px rgba(15,23,42,0.26)';
    case 'xl':
      return '0 22px 44px rgba(15,23,42,0.32)';
    case 'glow':
      return accentColor
        ? `0 0 22px ${accentColor}66`
        : '0 0 22px rgba(2,132,199,0.42)';
    default:
      return undefined;
  }
}

export function resolveFontFamilyCss(family?: ElementFontFamily): string {
  return getFontFamilyCss(family);
}

export function cloneCanvasElement(source: CanvasElement, offsetPx = 20): CanvasElement {
  const cloned: CanvasElement = JSON.parse(JSON.stringify(source));
  cloned.id = `el-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  cloned.name = source.name.endsWith(' (Salinan)') ? source.name : `${source.name} (Salinan)`;
  cloned.x = Math.min(STAGE_W - 24, Math.round(source.x + offsetPx));
  cloned.y = Math.min(STAGE_H - 24, Math.round(source.y + offsetPx));
  return cloned;
}

export function extractElementStyle(el: CanvasElement): CopiedElementStyle {
  return {
    bgColor: el.bgColor,
    bgGradient: el.bgGradient,
    backgroundGradient: el.backgroundGradient,
    bgOpacity: el.bgOpacity,
    textColor: el.textColor,
    borderColor: el.borderColor,
    borderWidth: el.borderWidth,
    borderStyle: el.borderStyle,
    borderRadius: el.borderRadius,
    shadow: el.shadow,
    fontSize: el.fontSize,
    fontFamily: el.fontFamily,
    fontWeight: el.fontWeight,
    fontStyle: el.fontStyle,
    textAlign: el.textAlign,
    opacity: el.opacity,
    shapeEffect: el.shapeEffect ? { ...el.shapeEffect } : undefined,
  };
}

export function buildFormatPainterPatch(
  targetOrStyle: CanvasElement | CopiedElementStyle,
  maybeStyle?: CopiedElementStyle
): Partial<CanvasElement> {
  const hasTarget = maybeStyle !== undefined;
  const target = hasTarget ? (targetOrStyle as CanvasElement) : null;
  const style = (hasTarget ? maybeStyle : targetOrStyle) as CopiedElementStyle;

  const patch: Partial<CanvasElement> = {
    opacity: style.opacity,
    shadow: style.shadow,
    borderRadius: style.borderRadius,
    borderColor: style.borderColor,
    borderWidth: style.borderWidth,
    borderStyle: style.borderStyle,
  };
  if (!target || (target.type !== 'image' && target.type !== 'video' && target.type !== 'character')) {
    patch.bgColor = style.bgColor;
    patch.bgGradient = style.bgGradient;
    patch.backgroundGradient = style.backgroundGradient;
    patch.bgOpacity = style.bgOpacity;
    patch.textColor = style.textColor;
    patch.fontSize = style.fontSize;
    patch.fontFamily = style.fontFamily;
    patch.fontWeight = style.fontWeight;
    patch.fontStyle = style.fontStyle;
    patch.textAlign = style.textAlign;
  }
  if ((!target || target.type === 'shape') && style.shapeEffect) {
    patch.shapeEffect = { ...style.shapeEffect };
  }
  return patch;
}

export function reorderElementInLayer(
  elements: CanvasElement[],
  elementId: string,
  action: LayerArrangeAction
): CanvasElement[] {
  const idx = elements.findIndex((e) => e.id === elementId);
  if (idx < 0) return elements;
  const copy = [...elements];
  const [item] = copy.splice(idx, 1);

  if (action === 'front') copy.push(item);
  else if (action === 'back') copy.unshift(item);
  else if (action === 'forward') copy.splice(Math.min(copy.length, idx + 1), 0, item);
  else if (action === 'backward') copy.splice(Math.max(0, idx - 1), 0, item);
  return copy;
}

export function computeStageAlignment(
  el: Pick<CanvasElement, 'x' | 'y' | 'width' | 'height'>,
  action: StageAlignAction,
  stageW = STAGE_W,
  stageH = STAGE_H
): { x: number; y: number } {
  switch (action) {
    case 'left':
      return { x: 24, y: el.y };
    case 'center-h':
    case 'center-x':
      return { x: Math.round((stageW - el.width) / 2), y: el.y };
    case 'right':
      return { x: Math.round(stageW - el.width - 24), y: el.y };
    case 'top':
      return { x: el.x, y: 24 };
    case 'center-v':
    case 'center-y':
      return { x: el.x, y: Math.round((stageH - el.height) / 2) };
    case 'bottom':
      return { x: el.x, y: Math.round(stageH - el.height - 24) };
  }
}

export function isElementOutsideStage(
  el: Pick<CanvasElement, 'x' | 'y' | 'width' | 'height'>,
  stageW = STAGE_W,
  stageH = STAGE_H
): boolean {
  return (
    el.x + el.width < 12 ||
    el.y + el.height < 12 ||
    el.x > stageW - 12 ||
    el.y > stageH - 12
  );
}

export function computeFitInsideStage(
  el: Pick<CanvasElement, 'x' | 'y' | 'width' | 'height'>,
  stageW = STAGE_W,
  stageH = STAGE_H,
  margin = 16
): { x: number; y: number; width: number; height: number } {
  const maxW = stageW - margin * 2;
  const maxH = stageH - margin * 2;
  let width = el.width;
  let height = el.height;
  if (width > maxW || height > maxH) {
    const scale = Math.min(maxW / Math.max(1, width), maxH / Math.max(1, height));
    width = Math.max(24, Math.round(width * scale));
    height = Math.max(24, Math.round(height * scale));
  }
  const x = Math.max(margin, Math.min(stageW - width - margin, Math.round(el.x)));
  const y = Math.max(margin, Math.min(stageH - height - margin, Math.round(el.y)));
  return { x, y, width, height };
}

export function computeAspectLockedSize(
  originW: number,
  originH: number,
  nextValueOrTargetW: number,
  axisOrTargetH: 'w' | 'h' | 'width' | 'height' | number = 'width',
  minSizeOrAxis: number | 'w' | 'h' = 20
): { width: number; height: number } {
  const ratio = Math.max(0.05, originW / Math.max(1, originH));
  if (typeof axisOrTargetH === 'string') {
    const minVal = typeof minSizeOrAxis === 'number' ? minSizeOrAxis : 20;
    if (axisOrTargetH === 'w' || axisOrTargetH === 'width') {
      const w = Math.max(minVal, Math.round(nextValueOrTargetW));
      return { width: w, height: Math.max(minVal, Math.round(w / ratio)) };
    }
    const h = Math.max(minVal, Math.round(nextValueOrTargetW));
    return { width: Math.max(minVal, Math.round(h * ratio)), height: h };
  }
  const anchor = typeof minSizeOrAxis === 'string' ? minSizeOrAxis : 'w';
  if (anchor === 'w') {
    const w = Math.max(20, Math.round(nextValueOrTargetW));
    return { width: w, height: Math.max(20, Math.round(w / ratio)) };
  }
  const h = Math.max(20, Math.round(axisOrTargetH));
  return { width: Math.max(20, Math.round(h * ratio)), height: h };
}

export function computeResizeFromHandle(
  handle: ResizeHandleDir,
  origin: { x: number; y: number; width: number; height: number },
  dx: number,
  dy: number,
  lockAspect = false,
  minW = 24,
  minH = 24
): { x: number; y: number; width: number; height: number } {
  let { x, y, width, height } = origin;

  if (handle.includes('e')) width = Math.max(minW, origin.width + dx);
  if (handle.includes('s')) height = Math.max(minH, origin.height + dy);
  if (handle.includes('w')) {
    const nextW = Math.max(minW, origin.width - dx);
    x = origin.x + (origin.width - nextW);
    width = nextW;
  }
  if (handle.includes('n')) {
    const nextH = Math.max(minH, origin.height - dy);
    y = origin.y + (origin.height - nextH);
    height = nextH;
  }

  if (lockAspect && handle.length === 2) {
    const ratio = origin.width / Math.max(1, origin.height);
    if (Math.abs(dx) >= Math.abs(dy)) {
      const nextH = Math.max(minH, Math.round(width / ratio));
      if (handle.includes('n')) y = origin.y + (origin.height - nextH);
      height = nextH;
    } else {
      const nextW = Math.max(minW, Math.round(height * ratio));
      if (handle.includes('w')) x = origin.x + (origin.width - nextW);
      width = nextW;
    }
  }

  return {
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(width),
    height: Math.round(height),
  };
}

export function computeSmartGuides(
  moving: { id?: string; x: number; y: number; width: number; height: number },
  others: Array<{ id: string; x: number; y: number; width: number; height: number; hidden?: boolean }>,
  threshold = 6,
  excludeIds?: Set<string>,
  stageW = STAGE_W,
  stageH = STAGE_H
): {
  x: number;
  y: number;
  snappedX: number;
  snappedY: number;
  guides: SmartGuideLine[];
  equalGaps: EqualGapGuide[];
  equalGapGuides: EqualGapGuide[];
} {
  let snappedX = moving.x;
  let snappedY = moving.y;
  const guides: SmartGuideLine[] = [];

  const filteredOthers = others.filter(
    (o) => !o.hidden && o.id !== moving.id && (!excludeIds || !excludeIds.has(o.id))
  );

  const vTargets: Array<{ pos: number; kind: 'stage' | 'element'; start: number; end: number; isStageCenter?: boolean }> = [
    { pos: stageW / 2, kind: 'stage', start: 0, end: stageH, isStageCenter: true },
    { pos: 24, kind: 'stage', start: 0, end: stageH },
    { pos: stageW - 24, kind: 'stage', start: 0, end: stageH },
  ];
  const hTargets: Array<{ pos: number; kind: 'stage' | 'element'; start: number; end: number; isStageCenter?: boolean }> = [
    { pos: stageH / 2, kind: 'stage', start: 0, end: stageW, isStageCenter: true },
    { pos: 24, kind: 'stage', start: 0, end: stageW },
    { pos: stageH - 24, kind: 'stage', start: 0, end: stageW },
  ];

  for (const o of filteredOthers) {
    vTargets.push(
      { pos: o.x, kind: 'element', start: Math.min(moving.y, o.y), end: Math.max(moving.y + moving.height, o.y + o.height) },
      { pos: o.x + o.width / 2, kind: 'element', start: Math.min(moving.y, o.y), end: Math.max(moving.y + moving.height, o.y + o.height) },
      { pos: o.x + o.width, kind: 'element', start: Math.min(moving.y, o.y), end: Math.max(moving.y + moving.height, o.y + o.height) }
    );
    hTargets.push(
      { pos: o.y, kind: 'element', start: Math.min(moving.x, o.x), end: Math.max(moving.x + moving.width, o.x + o.width) },
      { pos: o.y + o.height / 2, kind: 'element', start: Math.min(moving.x, o.x), end: Math.max(moving.x + moving.width, o.x + o.width) },
      { pos: o.y + o.height, kind: 'element', start: Math.min(moving.x, o.x), end: Math.max(moving.x + moving.width, o.x + o.width) }
    );
  }

  let bestDx = threshold + 1;
  let bestVGuide: SmartGuideLine | null = null;
  const xAnchors = [
    { val: moving.x, offset: 0 },
    { val: moving.x + moving.width / 2, offset: moving.width / 2 },
    { val: moving.x + moving.width, offset: moving.width },
  ];
  for (const a of xAnchors) {
    for (const t of vTargets) {
      const diff = Math.abs(a.val - t.pos);
      if (diff < bestDx) {
        bestDx = diff;
        snappedX = Math.round(t.pos - a.offset);
        bestVGuide = {
          orientation: 'vertical',
          pos: t.pos,
          position: t.pos,
          start: t.start,
          end: t.end,
          kind: t.kind,
          isStageCenter: t.isStageCenter,
        };
      }
    }
  }
  if (bestVGuide) guides.push(bestVGuide);

  let bestDy = threshold + 1;
  let bestHGuide: SmartGuideLine | null = null;
  const yAnchors = [
    { val: moving.y, offset: 0 },
    { val: moving.y + moving.height / 2, offset: moving.height / 2 },
    { val: moving.y + moving.height, offset: moving.height },
  ];
  for (const a of yAnchors) {
    for (const t of hTargets) {
      const diff = Math.abs(a.val - t.pos);
      if (diff < bestDy) {
        bestDy = diff;
        snappedY = Math.round(t.pos - a.offset);
        bestHGuide = {
          orientation: 'horizontal',
          pos: t.pos,
          position: t.pos,
          start: t.start,
          end: t.end,
          kind: t.kind,
          isStageCenter: t.isStageCenter,
        };
      }
    }
  }
  if (bestHGuide) guides.push(bestHGuide);

  return {
    x: snappedX,
    y: snappedY,
    snappedX,
    snappedY,
    guides,
    equalGaps: [],
    equalGapGuides: [],
  };
}

export function computeSmartResizeSnap(
  handle: ResizeHandleDir,
  rect: { x: number; y: number; width: number; height: number },
  _origBox: { x: number; y: number; width: number; height: number },
  others: Array<{ id: string; x: number; y: number; width: number; height: number; hidden?: boolean }>,
  _lockRatio = false,
  threshold = 5,
  excludeIds?: Set<string>,
  minW = 24,
  minH = 24
): {
  box: { x: number; y: number; width: number; height: number };
  x: number;
  y: number;
  width: number;
  height: number;
  guides: SmartGuideLine[];
  sameSizeGuides: SameSizeGuide[];
} {
  let { x, y, width, height } = rect;
  const guides: SmartGuideLine[] = [];
  const sameSizeGuides: SameSizeGuide[] = [];
  const filtered = others.filter((o) => !o.hidden && (!excludeIds || !excludeIds.has(o.id)));

  for (const o of filtered) {
    if ((handle.includes('e') || handle.includes('w')) && Math.abs(width - o.width) <= threshold) {
      const nextW = Math.max(minW, o.width);
      if (handle.includes('w')) x -= nextW - width;
      width = nextW;
      const curBox = { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) };
      sameSizeGuides.push({ axis: 'width', value: nextW, targetRect: o, rects: [curBox, o] });
      break;
    }
  }
  for (const o of filtered) {
    if ((handle.includes('n') || handle.includes('s')) && Math.abs(height - o.height) <= threshold) {
      const nextH = Math.max(minH, o.height);
      if (handle.includes('n')) y -= nextH - height;
      height = nextH;
      const curBox = { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) };
      sameSizeGuides.push({ axis: 'height', value: nextH, targetRect: o, rects: [curBox, o] });
      break;
    }
  }

  const box = {
    x: Math.round(x),
    y: Math.round(y),
    width: Math.max(minW, Math.round(width)),
    height: Math.max(minH, Math.round(height)),
  };
  return { box, ...box, guides, sameSizeGuides };
}

export function computeCtrlClickSelection(
  elements: CanvasElement[],
  currentIds: string[],
  clickedId: string,
  ignoreGroup = false
): { nextSelectedIds: string[]; wasAlreadySelected: boolean } {
  const clickedEl = elements.find((e) => e.id === clickedId);
  const groupIds =
    !ignoreGroup && clickedEl?.groupId
      ? elements.filter((e) => e.groupId === clickedEl.groupId).map((e) => e.id)
      : [clickedId];

  const wasAlreadySelected = groupIds.every((id) => currentIds.includes(id));
  if (wasAlreadySelected) {
    return {
      nextSelectedIds: currentIds.filter((id) => !groupIds.includes(id)),
      wasAlreadySelected: true,
    };
  }
  const merged = Array.from(new Set([...currentIds, ...groupIds]));
  return { nextSelectedIds: merged, wasAlreadySelected: false };
}

export function normalizeMarqueeBox(box: {
  x: number;
  y: number;
  width: number;
  height: number;
}): { x: number; y: number; width: number; height: number } {
  const x = box.width < 0 ? box.x + box.width : box.x;
  const y = box.height < 0 ? box.y + box.height : box.y;
  return {
    x,
    y,
    width: Math.abs(box.width),
    height: Math.abs(box.height),
  };
}

export function shouldActivateDrag(
  startClientX: number,
  startClientY: number,
  currClientX: number,
  currClientY: number,
  thresholdPx = 3
): boolean {
  return Math.hypot(currClientX - startClientX, currClientY - startClientY) >= thresholdPx;
}

export function isValidMarqueeDrag(
  startX: number,
  startY: number,
  currX: number,
  currY: number,
  minDistanceStagePx = 14
): boolean {
  return Math.hypot(currX - startX, currY - startY) >= minDistanceStagePx;
}

export function computeHandleHitScale(zoomScale: number): number {
  const safeScale = Math.max(0.35, Math.min(2.5, zoomScale || 1));
  return Number(Math.max(0.75, Math.min(2.1, 1 / safeScale)).toFixed(3));
}

export function computeMarqueeIntersectingIds(
  elements: CanvasElement[],
  box: { x: number; y: number; width: number; height: number }
): string[] {
  const norm = normalizeMarqueeBox(box);
  const bx2 = norm.x + norm.width;
  const by2 = norm.y + norm.height;
  return elements
    .filter((el) => {
      if (el.hidden || el.locked) return false;
      const ex2 = el.x + el.width;
      const ey2 = el.y + el.height;
      return !(ex2 < norm.x || el.x > bx2 || ey2 < norm.y || el.y > by2);
    })
    .map((el) => el.id);
}

export function computeSelectionBounds(
  elements: Array<{ x: number; y: number; width: number; height: number }>
): { x: number; y: number; width: number; height: number } | null {
  if (elements.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const el of elements) {
    minX = Math.min(minX, el.x);
    minY = Math.min(minY, el.y);
    maxX = Math.max(maxX, el.x + el.width);
    maxY = Math.max(maxY, el.y + el.height);
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

export function computeMultiAlign(
  elements: CanvasElement[],
  action: StageAlignAction
): Record<string, Partial<CanvasElement>> {
  const bounds = computeSelectionBounds(elements);
  if (!bounds) return {};
  const patches: Record<string, Partial<CanvasElement>> = {};
  for (const el of elements) {
    if (action === 'left') patches[el.id] = { x: Math.round(bounds.x) };
    else if (action === 'right') patches[el.id] = { x: Math.round(bounds.x + bounds.width - el.width) };
    else if (action === 'center-h' || action === 'center-x') patches[el.id] = { x: Math.round(bounds.x + (bounds.width - el.width) / 2) };
    else if (action === 'top') patches[el.id] = { y: Math.round(bounds.y) };
    else if (action === 'bottom') patches[el.id] = { y: Math.round(bounds.y + bounds.height - el.height) };
    else if (action === 'center-v' || action === 'center-y') patches[el.id] = { y: Math.round(bounds.y + (bounds.height - el.height) / 2) };
  }
  return patches;
}

export function computeMultiDistribute(
  elements: CanvasElement[],
  axis: 'horizontal' | 'vertical'
): Record<string, Partial<CanvasElement>> {
  if (elements.length < 3) return {};
  const sorted = [...elements].sort((a, b) => (axis === 'horizontal' ? a.x - b.x : a.y - b.y));
  const patches: Record<string, Partial<CanvasElement>> = {};
  if (axis === 'horizontal') {
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const totalW = sorted.reduce((s, e) => s + e.width, 0);
    const span = last.x + last.width - first.x;
    const gap = (span - totalW) / (sorted.length - 1);
    let cursor = first.x;
    for (const el of sorted) {
      patches[el.id] = { x: Math.round(cursor) };
      cursor += el.width + gap;
    }
  } else {
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const totalH = sorted.reduce((s, e) => s + e.height, 0);
    const span = last.y + last.height - first.y;
    const gap = (span - totalH) / (sorted.length - 1);
    let cursor = first.y;
    for (const el of sorted) {
      patches[el.id] = { y: Math.round(cursor) };
      cursor += el.height + gap;
    }
  }
  return patches;
}

export type MatchSizeMode = 'width' | 'height' | 'both';

export function computeMultiMatchSize(
  elements: CanvasElement[],
  mode: MatchSizeMode
): Record<string, Partial<CanvasElement>> {
  if (elements.length < 2) return {};
  const anchor = elements[0];
  const targetW = Math.max(24, Math.round(anchor.width));
  const targetH = Math.max(24, Math.round(anchor.height));
  const patches: Record<string, Partial<CanvasElement>> = {};
  for (let i = 1; i < elements.length; i++) {
    const el = elements[i];
    if (mode === 'width') patches[el.id] = { width: targetW };
    else if (mode === 'height') patches[el.id] = { height: targetH };
    else patches[el.id] = { width: targetW, height: targetH };
  }
  return patches;
}

export function computeMultiResizePatches(
  handle: ResizeHandleDir,
  originBounds: { x: number; y: number; width: number; height: number },
  items: MultiResizeItemOrigin[],
  dx: number,
  dy: number,
  lockRatio = true,
  allElements: CanvasElement[] = [],
  threshold = 6,
  minSize = 40
): {
  patches: Record<string, Partial<CanvasElement>>;
  guides: SmartGuideLine[];
  sameSizeGuides: SameSizeGuide[];
} {
  const rawNext = computeResizeFromHandle(handle, originBounds, dx, dy, lockRatio, minSize, minSize);
  const exclude = new Set(items.map((it) => it.id));
  const snapped =
    threshold > 0
      ? computeSmartResizeSnap(handle, rawNext, originBounds, allElements, lockRatio, threshold, exclude, minSize, minSize)
      : { box: rawNext, guides: [], sameSizeGuides: [] };

  const nextBounds = snapped.box;
  const sx = nextBounds.width / Math.max(1, originBounds.width);
  const sy = nextBounds.height / Math.max(1, originBounds.height);
  const patches: Record<string, Partial<CanvasElement>> = {};
  for (const it of items) {
    patches[it.id] = {
      x: Math.round(nextBounds.x + (it.x - originBounds.x) * sx),
      y: Math.round(nextBounds.y + (it.y - originBounds.y) * sy),
      width: Math.max(20, Math.round(it.width * sx)),
      height: Math.max(20, Math.round(it.height * sy)),
    };
  }
  return {
    patches,
    guides: snapped.guides,
    sameSizeGuides: snapped.sameSizeGuides,
  };
}

export interface MasterLogoRect {
  x: number;
  y: number;
  width: number;
  height: number;
  isCustom: boolean;
}

export function clampMasterLogoRect(
  rect: { x: number; y: number; width: number; height: number },
  stageW = STAGE_W,
  stageH = STAGE_H
): { x: number; y: number; width: number; height: number } {
  const width = Math.max(24, Math.min(Math.round(stageW * 0.8), Math.round(rect.width)));
  const height = Math.max(16, Math.min(Math.round(stageH * 0.7), Math.round(rect.height)));
  const x = Math.max(0, Math.min(stageW - width, Math.round(rect.x)));
  const y = Math.max(0, Math.min(stageH - height, Math.round(rect.y)));
  return { x, y, width, height };
}

export function computeMasterLogoSnapPosition(
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' = 'top-right',
  width: number,
  height: number,
  stageW = STAGE_W,
  stageH = STAGE_H
): { x: number; y: number } {
  const marginX = 20;
  const marginTop = 16;
  const marginBottom = 22;
  const clamped = clampMasterLogoRect({ x: 0, y: 0, width, height }, stageW, stageH);
  if (position === 'top-left') return { x: marginX, y: marginTop };
  if (position === 'bottom-left') return { x: marginX, y: Math.max(0, stageH - clamped.height - marginBottom) };
  if (position === 'bottom-right') {
    return {
      x: Math.max(0, stageW - clamped.width - marginX),
      y: Math.max(0, stageH - clamped.height - marginBottom),
    };
  }
  return { x: Math.max(0, stageW - clamped.width - marginX), y: marginTop };
}

export function resolveSlideMasterLogoRect(
  master: {
    logoPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    logoX?: number;
    logoY?: number;
    logoWidth?: number;
    logoHeight?: number;
    logoHeightPx?: number;
  },
  stageW = STAGE_W,
  stageH = STAGE_H
): MasterLogoRect {
  const hasCustom =
    typeof master.logoX === 'number' &&
    Number.isFinite(master.logoX) &&
    typeof master.logoY === 'number' &&
    Number.isFinite(master.logoY) &&
    typeof master.logoWidth === 'number' &&
    Number.isFinite(master.logoWidth) &&
    typeof master.logoHeight === 'number' &&
    Number.isFinite(master.logoHeight);

  if (hasCustom) {
    const clamped = clampMasterLogoRect(
      {
        x: master.logoX!,
        y: master.logoY!,
        width: master.logoWidth!,
        height: master.logoHeight!,
      },
      stageW,
      stageH
    );
    return { ...clamped, isCustom: true };
  }

  const h = Math.max(20, Math.min(180, Math.round(master.logoHeight ?? master.logoHeightPx ?? 36)));
  const w = Math.max(40, Math.min(260, Math.round(master.logoWidth ?? h * 3)));
  const snap = computeMasterLogoSnapPosition(master.logoPosition || 'top-right', w, h, stageW, stageH);
  return { x: snap.x, y: snap.y, width: w, height: h, isCustom: false };
}

