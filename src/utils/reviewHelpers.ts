export interface StageScaleOptions {
  stageWidth?: number;
  stageHeight?: number;
  paddingX?: number;
  paddingY?: number;
  minScale?: number;
  maxScale?: number;
}

/**
 * Computes a mathematically centered, symmetrical scale factor so a 16:9 (960x540)
 * slide stage fits inside its measured container with equal margins on all sides.
 */
export function computeSymmetricStageScale(
  containerWidth: number,
  containerHeight: number,
  options: StageScaleOptions = {}
): number {
  const stageW = options.stageWidth ?? 960;
  const stageH = options.stageHeight ?? 540;
  const padX = options.paddingX ?? 32;
  const padY = options.paddingY ?? 24;
  const minScale = options.minScale ?? 0.2;
  const maxScale = options.maxScale ?? 2.2;

  const availW = Math.max(160, containerWidth - padX * 2);
  const availH = Math.max(90, containerHeight - padY * 2);
  const raw = Math.min(availW / stageW, availH / stageH);
  return Math.max(minScale, Math.min(maxScale, raw));
}

/**
 * Converts a pointer click inside a scaled 16:9 stage rect to clamped percentage coordinates.
 */
export function computeReviewPinPercent(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number }
): { xPercent: number; yPercent: number } | null {
  if (rect.width <= 0 || rect.height <= 0) return null;
  const rawX = ((clientX - rect.left) / rect.width) * 100;
  const rawY = ((clientY - rect.top) / rect.height) * 100;
  return {
    xPercent: Number(Math.max(2, Math.min(98, rawX)).toFixed(1)),
    yPercent: Number(Math.max(2, Math.min(98, rawY)).toFixed(1)),
  };
}

/**
 * Builds a clean shareable review link pointing directly to a course and slide.
 */
export function buildReviewShareUrl(
  currentHref: string,
  courseId: string,
  slideId: string
): string {
  const url = new URL(currentHref);
  url.searchParams.set('review', courseId);
  url.searchParams.set('slide', slideId);
  return url.toString();
}
