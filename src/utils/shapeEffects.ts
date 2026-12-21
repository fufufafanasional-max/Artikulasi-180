import React from 'react';
import {
  ElementShadowPreset,
  LineArrowHead,
  LineDashStyle,
  LineSketchedStyle,
  ShapeEffectConfig,
} from '../types/course';
import { getShapeDefinition } from '../data/shapes';

export const LINE_DASH_OPTIONS: {
  id: LineDashStyle;
  label: string;
  dashArray?: string;
  previewDash?: string;
}[] = [
  { id: 'solid', label: 'Garis Penuh', previewDash: '' },
  { id: 'round-dot', label: 'Titik Bulat', dashArray: '2 6', previewDash: '2 5' },
  { id: 'dotted', label: 'Titik Persegi', dashArray: '4 5', previewDash: '3 4' },
  { id: 'dashed', label: 'Garis Putus', dashArray: '10 6', previewDash: '8 4' },
  { id: 'dash-dot', label: 'Garis Titik', dashArray: '12 5 3 5', previewDash: '8 3 2 3' },
  { id: 'long-dash', label: 'Putus Panjang', dashArray: '18 7', previewDash: '12 4' },
  { id: 'long-dash-dot', label: 'Panjang Titik', dashArray: '18 5 3 5', previewDash: '11 3 2 3' },
];

export const LINE_ARROW_OPTIONS: { id: LineArrowHead; label: string }[] = [
  { id: 'none', label: 'Tanpa Panah' },
  { id: 'triangle', label: 'Segitiga' },
  { id: 'stealth', label: 'Stealth Tajam' },
  { id: 'open', label: 'Panah Terbuka' },
  { id: 'circle', label: 'Titik Bulat' },
  { id: 'diamond', label: 'Belah Ketupat' },
];

export const LINE_SKETCHED_OPTIONS: {
  id: LineSketchedStyle;
  label: string;
  description: string;
}[] = [
  { id: 'none', label: 'Normal', description: 'Garis vektor halus & presisi' },
  { id: 'curved', label: 'Lengkung Sketsa', description: 'Goresan organik lembut' },
  { id: 'freehand', label: 'Freehand', description: 'Gaya gambar tangan bebas' },
  { id: 'scribble', label: 'Scribble', description: 'Coretan ekspresif tebal' },
];

export const SHAPE_SHADOW_OPTIONS = [
  { id: 'none', label: 'Tanpa Bayangan' },
  { id: 'outer-sm', label: 'Halus' },
  { id: 'outer-md', label: 'Sedang' },
  { id: 'outer-lg', label: 'Tebal' },
  { id: 'perspective', label: 'Perspektif' },
] as const;

export const SHAPE_GLOW_OPTIONS = [
  { id: 'none', label: 'Tanpa Glow' },
  { id: 'soft', label: 'Lembut' },
  { id: 'medium', label: 'Sedang' },
  { id: 'intense', label: 'Kuat' },
  { id: 'neon', label: 'Neon' },
] as const;

export const SHAPE_BEVEL_OPTIONS = [
  { id: 'none', label: 'Datar' },
  { id: 'soft', label: 'Bevel Halus' },
  { id: 'hard', label: 'Bevel Tegas' },
  { id: 'pillow', label: 'Pillow' },
] as const;

export const SHAPE_REFLECTION_OPTIONS = [
  { id: 'none', label: 'Tanpa Refleksi' },
  { id: 'subtle', label: 'Refleksi Halus' },
  { id: 'medium', label: 'Refleksi Sedang' },
] as const;

export const SHAPE_3D_OPTIONS = [
  { id: 'none', label: '2D Standar' },
  { id: 'tilt-left', label: 'Miring Kiri 3D' },
  { id: 'tilt-right', label: 'Miring Kanan 3D' },
  { id: 'float-up', label: 'Melayang 3D' },
] as const;

export const SHAPE_EFFECT_PRESETS: { id: string; label: string; config: ShapeEffectConfig }[] = [
  { id: 'clean', label: 'Flat Modern', config: { shadow: 'none', glow: 'none', bevel: 'none', preset3d: 'none' } },
  { id: 'elevated', label: 'Kartu Elevasi', config: { shadow: 'outer-md', glow: 'none', bevel: 'soft', preset3d: 'none' } },
  { id: 'neon', label: 'Sorotan Neon', config: { shadow: 'outer-sm', glow: 'neon', glowColor: '#38BDF8', preset3d: 'none' } },
  { id: '3d-tilt', label: '3D Perspektif', config: { shadow: 'outer-lg', bevel: 'soft', preset3d: 'tilt-left' } },
];

export function getStrokeDashArray(style?: LineDashStyle, strokeWidth = 2): string | undefined {
  const base = LINE_DASH_OPTIONS.find((o) => o.id === style)?.dashArray;
  if (!base) return undefined;
  const scale = Math.max(1, strokeWidth / 2);
  return base
    .split(' ')
    .map((n) => Math.max(1, Math.round(Number(n) * scale)))
    .join(' ');
}

export function getCssBorderStyle(style?: LineDashStyle): 'solid' | 'dashed' | 'dotted' {
  if (style === 'dotted' || style === 'round-dot') return 'dotted';
  if (
    style === 'dashed' ||
    style === 'dash-dot' ||
    style === 'long-dash' ||
    style === 'long-dash-dot'
  ) {
    return 'dashed';
  }
  return 'solid';
}

export function getShapeShadowDropFilter(shadow?: ElementShadowPreset): string | undefined {
  if (!shadow || shadow === 'none') return undefined;
  if (shadow === 'sm' || shadow === 'soft') {
    return 'drop-shadow(0 3px 6px rgba(15,23,42,0.18))';
  }
  if (shadow === 'md' || shadow === 'medium') {
    return 'drop-shadow(0 8px 14px rgba(15,23,42,0.24))';
  }
  if (shadow === 'lg' || shadow === 'strong') {
    return 'drop-shadow(0 14px 24px rgba(15,23,42,0.34))';
  }
  return undefined;
}

export function getElementBoxShadowCss(shadow?: ElementShadowPreset): string | undefined {
  if (!shadow || shadow === 'none') return undefined;
  if (shadow === 'sm' || shadow === 'soft') {
    return '0 4px 12px rgba(15,23,42,0.14)';
  }
  if (shadow === 'md' || shadow === 'medium') {
    return '0 10px 24px rgba(15,23,42,0.20)';
  }
  if (shadow === 'lg' || shadow === 'strong') {
    return '0 18px 36px rgba(15,23,42,0.30)';
  }
  return undefined;
}

export function applyColorOpacity(color?: string, opacity = 1): string {
  if (!color || color === 'transparent' || color === 'none') return 'transparent';
  const trimmed = color.trim();
  if (!trimmed || trimmed === 'transparent' || trimmed === 'none') return 'transparent';
  const clamped = Math.max(0, Math.min(1, Number.isFinite(opacity) ? opacity : 1));
  if (clamped <= 0.005) return 'transparent';
  if (clamped >= 0.999) return trimmed;
  const hex = trimmed.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/);
  if (hex) {
    let h = hex[1];
    let existingAlpha = 1;
    if (h.length === 3) {
      h = h.split('').map((c) => c + c).join('');
    } else if (h.length === 8) {
      existingAlpha = parseInt(h.slice(6, 8), 16) / 255;
      h = h.slice(0, 6);
    }
    const num = parseInt(h, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    const finalAlpha = Math.max(0, Math.min(1, existingAlpha * clamped));
    return `rgba(${r}, ${g}, ${b}, ${finalAlpha.toFixed(2)})`;
  }
  const rgbaMatch = trimmed.match(
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d*(?:\.\d+)?))?\s*\)$/i
  );
  if (rgbaMatch) {
    const r = Math.round(Number(rgbaMatch[1]));
    const g = Math.round(Number(rgbaMatch[2]));
    const b = Math.round(Number(rgbaMatch[3]));
    const existingAlpha = rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1;
    const finalAlpha = Math.max(0, Math.min(1, existingAlpha * clamped));
    return `rgba(${r}, ${g}, ${b}, ${finalAlpha.toFixed(2)})`;
  }
  return trimmed;
}

export interface ShapeRenderParamInput {
  variant?: string;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  borderStyle?: LineDashStyle;
  shapeEffect?: ShapeEffectConfig;
  shadow?: ElementShadowPreset;
}

export interface ResolvedShapeRenderParams {
  defId: string;
  isLine: boolean;
  isCursor: boolean;
  preserveAspect: boolean;
  isBoxOrOvalShape: boolean;
  resolvedFill: string;
  resolvedStroke: string;
  resolvedStrokeWidth: number;
  dashArray?: string;
  combinedFilter?: string;
  fx: ResolvedShapeEffectStyles;
}

/**
 * Single source of truth for vector shape fill, opacity, outline, dash, and filter resolution
 * shared across SlideCanvas (Editor), PreviewPlayerModal (Preview), scormExporter, and MP4 renderer.
 */
export function resolveShapeRenderParams(input: ShapeRenderParamInput): ResolvedShapeRenderParams {
  const def = getShapeDefinition(input.variant);
  const baseFill = def.isLine ? 'none' : input.fill === undefined ? '#0284C7' : input.fill;
  const effectiveFillOpacity =
    input.fillOpacity !== undefined ? input.fillOpacity : input.shapeEffect?.fillOpacity ?? 1;
  const resolvedFill = def.isLine ? 'none' : applyColorOpacity(baseFill, effectiveFillOpacity);

  let resolvedStroke: string;
  let resolvedStrokeWidth: number;
  if (def.isLine) {
    const rawStroke =
      !input.stroke || input.stroke === 'transparent' || input.stroke === 'none'
        ? '#0284C7'
        : input.stroke;
    resolvedStroke = applyColorOpacity(rawStroke, input.shapeEffect?.strokeOpacity ?? 1);
    resolvedStrokeWidth = Math.max(1, input.strokeWidth ?? 3.5);
  } else {
    const explicitlyNoStroke =
      input.stroke === '' ||
      input.stroke === 'transparent' ||
      input.stroke === 'none' ||
      input.strokeWidth === 0;
    if (explicitlyNoStroke) {
      resolvedStroke = 'none';
      resolvedStrokeWidth = 0;
    } else {
      const rawStroke = input.stroke ?? (def.isCursor ? '#0F172A' : '#0369A1');
      resolvedStroke = applyColorOpacity(rawStroke, input.shapeEffect?.strokeOpacity ?? 1);
      resolvedStrokeWidth = input.strokeWidth !== undefined ? input.strokeWidth : def.isCursor ? 3 : 2;
    }
  }

  const dashArray = getStrokeDashArray(input.borderStyle, resolvedStrokeWidth || 2);
  const fx = resolveShapeEffectStyles(input.shapeEffect);
  const quickShadowFilter = getShapeShadowDropFilter(input.shadow);
  const combinedFilter = [fx.filterCss, quickShadowFilter].filter(Boolean).join(' ') || undefined;

  const isBoxOrOvalShape =
    def.id === 'rectangle' ||
    def.id === 'rounded-rectangle' ||
    def.id === 'rounded-rect' ||
    def.id === 'oval' ||
    def.id === 'pill' ||
    def.id === 'flowchart-process';

  return {
    defId: def.id,
    isLine: Boolean(def.isLine),
    isCursor: Boolean(def.isCursor),
    preserveAspect: Boolean(def.preserveAspect),
    isBoxOrOvalShape,
    resolvedFill,
    resolvedStroke,
    resolvedStrokeWidth,
    dashArray,
    combinedFilter,
    fx,
  };
}

export interface ShapeReflectionStyle {
  offsetPx: number;
  opacity: number;
  blurPx: number;
  maskStopPct: number;
}

export interface ResolvedShapeEffectStyles {
  filter?: string;
  filterCss?: string;
  transform?: string;
  transform3dCss?: string;
  boxShadow?: string;
  boxShadowCss?: string;
  bevelBoxShadow?: string;
  bevelHighlightGradient?: string;
  reflectionStyle?: ShapeReflectionStyle;
}

export function resolveShapeEffectStyles(effect?: ShapeEffectConfig): ResolvedShapeEffectStyles {
  if (!effect) return {};
  const filters: string[] = [];
  let boxShadow: string | undefined;

  if (effect.shadow === 'outer-sm') {
    filters.push('drop-shadow(0 2px 4px rgba(15,23,42,0.18))');
    boxShadow = '0 3px 8px rgba(15,23,42,0.16)';
  } else if (effect.shadow === 'outer-md') {
    filters.push('drop-shadow(0 6px 12px rgba(15,23,42,0.24))');
    boxShadow = '0 8px 20px rgba(15,23,42,0.22)';
  } else if (effect.shadow === 'outer-lg' || effect.shadow === 'perspective') {
    filters.push('drop-shadow(0 12px 20px rgba(15,23,42,0.3))');
    boxShadow = '0 16px 32px rgba(15,23,42,0.28)';
  }
  if (effect.glow && effect.glow !== 'none') {
    const c = effect.glowColor || '#0EA5E9';
    const r = effect.glow === 'soft' ? 6 : effect.glow === 'medium' ? 12 : 18;
    filters.push(`drop-shadow(0 0 ${r}px ${c})`);
  }
  const softEdgeVal = effect.softEdges ?? effect.softEdge ?? 0;
  if (softEdgeVal > 0) {
    filters.push(`blur(${Math.min(12, softEdgeVal)}px)`);
  }

  let transform: string | undefined;
  const r3d = effect.rotation3d;
  if (typeof r3d === 'object' && r3d && (r3d.x || r3d.y || r3d.z)) {
    const persp = r3d.perspective ?? 700;
    transform = `perspective(${persp}px) rotateX(${r3d.x ?? 0}deg) rotateY(${r3d.y ?? 0}deg) rotateZ(${r3d.z ?? 0}deg)`;
  } else {
    const p3d = typeof r3d === 'string' ? r3d : effect.preset3d;
    if (p3d === 'tilt-left') {
      transform = 'perspective(650px) rotateY(14deg) rotateX(4deg)';
    } else if (p3d === 'tilt-right') {
      transform = 'perspective(650px) rotateY(-14deg) rotateX(4deg)';
    } else if (p3d === 'float-up') {
      transform = 'perspective(650px) rotateX(10deg) translateY(-3px)';
    } else if (p3d === 'isometric') {
      transform = 'perspective(700px) rotateX(22deg) rotateZ(-14deg)';
    }
  }

  let bevelBoxShadow: string | undefined;
  let bevelHighlightGradient: string | undefined;
  if (effect.bevel && effect.bevel !== 'none') {
    bevelBoxShadow =
      effect.bevel === 'hard'
        ? 'inset 2px 2px 0 rgba(255,255,255,0.45), inset -2px -2px 0 rgba(15,23,42,0.28)'
        : 'inset 0 2px 4px rgba(255,255,255,0.45), inset 0 -2px 5px rgba(15,23,42,0.2)';
    bevelHighlightGradient =
      'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 48%, rgba(15,23,42,0.12) 100%)';
  }

  let reflectionStyle: ShapeReflectionStyle | undefined;
  if (effect.reflection && effect.reflection !== 'none') {
    reflectionStyle = {
      offsetPx: effect.reflection === 'strong' ? 4 : 2,
      opacity: effect.reflection === 'strong' ? 0.36 : effect.reflection === 'medium' ? 0.24 : 0.14,
      blurPx: effect.reflection === 'strong' ? 2 : 1,
      maskStopPct: effect.reflection === 'strong' ? 65 : effect.reflection === 'medium' ? 50 : 38,
    };
  }

  const filterStr = filters.length > 0 ? filters.join(' ') : undefined;

  return {
    filter: filterStr,
    filterCss: filterStr,
    transform,
    transform3dCss: transform,
    boxShadow,
    boxShadowCss: boxShadow,
    bevelBoxShadow,
    bevelHighlightGradient,
    reflectionStyle,
  };
}

export const ShapeGraphic: React.FC<{
  variantId?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  dashStyle?: LineDashStyle;
  effect?: ShapeEffectConfig;
  shadow?: ElementShadowPreset;
  className?: string;
}> = ({
  variantId = 'rectangle',
  fill = '#0284C7',
  stroke = '#0369A1',
  strokeWidth = 2,
  dashStyle = 'solid',
  effect,
  shadow,
  className = 'w-full h-full',
}) => {
  const def = getShapeDefinition(variantId);
  const resolvedFill = def.isLine ? 'none' : applyColorOpacity(fill, effect?.fillOpacity ?? 1);
  const resolvedStroke = applyColorOpacity(stroke, effect?.strokeOpacity ?? 1);
  const dash = getStrokeDashArray(dashStyle, strokeWidth);
  const effStyles = resolveShapeEffectStyles(effect);
  const quickShadow = getShapeShadowDropFilter(shadow);
  const combinedFilter = [effStyles.filter, quickShadow].filter(Boolean).join(' ') || undefined;
  const inner = def.renderSvg(resolvedFill, resolvedStroke, strokeWidth, false, dash);

  return React.createElement('svg', {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 0 100 100',
    preserveAspectRatio: 'none',
    className,
    style: { filter: combinedFilter, transform: effStyles.transform },
    dangerouslySetInnerHTML: { __html: inner },
  });
};
