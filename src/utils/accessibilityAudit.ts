import { CanvasElement, Slide } from '../types/course';
import { getRelativeLuminance, parseCssColorToRgb } from './quizTheme';

export interface AccessibilityIssue {
  id: string;
  slideId: string;
  elementId: string;
  elementName: string;
  category: 'contrast' | 'alt-text';
  severity: 'error' | 'warning';
  ratio?: number;
  minRequired?: number;
  foreground?: string;
  background?: string;
  message: string;
  suggestedTextColor?: string;
}

/**
 * Computes WCAG 2.1 contrast ratio between two CSS colors (range 1.0 .. 21.0).
 */
export function computeWcagContrastRatio(fgColor?: string, bgColor?: string): number | null {
  const fg = parseCssColorToRgb(fgColor);
  const bg = parseCssColorToRgb(bgColor);
  if (!fg || !bg) return null;
  const l1 = getRelativeLuminance(fg);
  const l2 = getRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

/**
 * Picks a WCAG AAA high-contrast text color (#0F172A or #FFFFFF) for a given background color.
 */
export function suggestAccessibleTextColor(bgColor?: string): string {
  const rgb = parseCssColorToRgb(bgColor);
  if (!rgb) return '#0F172A';
  const darkRatio = computeWcagContrastRatio('#0F172A', bgColor) ?? 1;
  const lightRatio = computeWcagContrastRatio('#FFFFFF', bgColor) ?? 1;
  return lightRatio >= darkRatio ? '#FFFFFF' : '#0F172A';
}

/**
 * Resolves the keyboard Tab Focus Order of interactive/readable elements on a slide.
 * Respects `slide.focusOrder` if customized, otherwise sorts top-to-bottom, left-to-right.
 */
export function resolveSlideFocusOrder(slide: Slide): CanvasElement[] {
  const base = slide.layers.find((l) => l.kind === 'base') ?? slide.layers[0];
  const visible = (base?.elements ?? []).filter((el) => !el.hidden && el.type !== 'audio');

  if (slide.focusOrder && slide.focusOrder.length > 0) {
    const orderIdx = new Map(slide.focusOrder.map((id, i) => [id, i]));
    return [...visible].sort((a, b) => {
      const ia = orderIdx.has(a.id) ? orderIdx.get(a.id)! : 9999;
      const ib = orderIdx.has(b.id) ? orderIdx.get(b.id)! : 9999;
      if (ia !== ib) return ia - ib;
      return a.y - b.y || a.x - b.x;
    });
  }

  return [...visible].sort((a, b) => {
    const rowDiff = Math.abs(a.y - b.y);
    if (rowDiff > 24) return a.y - b.y;
    return a.x - b.x;
  });
}

/**
 * Audits a Slide for WCAG 2.1 AA contrast ratios and missing Alt Text on visual media.
 */
export function runSlideAccessibilityAudit(slide: Slide): AccessibilityIssue[] {
  const issues: AccessibilityIssue[] = [];
  const base = slide.layers.find((l) => l.kind === 'base') ?? slide.layers[0];
  const slideBg = slide.backgroundColor || '#FFFFFF';

  for (const el of base?.elements ?? []) {
    if (el.hidden) continue;

    // 1. Alt text audit for images, characters, and videos
    if (el.type === 'image' || el.type === 'character' || el.type === 'video') {
      if (!el.alt || el.alt.trim().length < 3) {
        issues.push({
          id: `alt-${el.id}`,
          slideId: slide.id,
          elementId: el.id,
          elementName: el.name,
          category: 'alt-text',
          severity: 'warning',
          message: `Objek "${el.name}" belum memiliki deskripsi Alt Text untuk pembaca layar.`,
        });
      }
    }

    // 2. WCAG AA Contrast audit for elements with text
    const hasText = Boolean(el.text && el.text.trim().length > 0);
    if (hasText && (el.type === 'heading' || el.type === 'text' || el.type === 'button' || el.type === 'callout')) {
      const effectiveBg =
        el.bgColor && el.bgColor !== 'transparent' && el.bgColor !== 'none'
          ? el.bgColor
          : slideBg;
      const fg = el.textColor || '#0F172A';
      const ratio = computeWcagContrastRatio(fg, effectiveBg);
      const isLargeText = (el.fontSize ?? 16) >= 24 || ((el.fontSize ?? 16) >= 19 && (el.fontWeight === 'bold' || el.fontWeight === 'extrabold'));
      const minRequired = isLargeText ? 3.0 : 4.5;

      if (ratio !== null && ratio < minRequired) {
        issues.push({
          id: `contrast-${el.id}`,
          slideId: slide.id,
          elementId: el.id,
          elementName: el.name,
          category: 'contrast',
          severity: ratio < 3.0 ? 'error' : 'warning',
          ratio,
          minRequired,
          foreground: fg,
          background: effectiveBg,
          suggestedTextColor: suggestAccessibleTextColor(effectiveBg),
          message: `Kontras teks "${el.name}" terlalu rendah (${ratio}:1, minimal WCAG AA ${minRequired}:1).`,
        });
      }
    }
  }

  return issues;
}
