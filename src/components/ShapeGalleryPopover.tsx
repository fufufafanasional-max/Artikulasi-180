import React from 'react';
import {
  buildShapeSvgDataUrl,
  getShapeDefinition,
  SHAPE_CATALOG,
  SHAPE_CATEGORIES,
  ShapeDefinition,
} from '../data/shapes';
import {
  ElementShadowPreset,
  LineArrowHead,
  LineDashStyle,
  LineSketchedStyle,
  ShapeEffectConfig,
} from '../types/course';
import {
  applyColorOpacity,
  getShapeShadowDropFilter,
  getStrokeDashArray,
  resolveShapeEffectStyles,
} from '../utils/shapeEffects';

interface ShapeGalleryPopoverProps {
  recentShapeIds: string[];
  onSelectShape: (shapeId: string) => void;
  onSelectTextBox: () => void;
}

const ShapeIconButton: React.FC<{
  shape: ShapeDefinition;
  onClick: () => void;
}> = ({ shape, onClick }) => {
  const iconDataUrl = React.useMemo(() => {
    const inner = shape.renderSvg('none', '#334155', 5.2, true);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }, [shape]);

  return (
    <button
      type="button"
      onClick={onClick}
      title={shape.label}
      aria-label={`Sisipkan bentuk ${shape.label}`}
      className="w-7 h-7 flex items-center justify-center rounded-xs border border-transparent hover:border-[#0078B8] hover:bg-sky-50 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0078B8]"
    >
      <img
        src={iconDataUrl}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="w-5 h-5 object-contain pointer-events-none"
      />
    </button>
  );
};

const TextBoxShapeButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title="Text Box"
    aria-label="Sisipkan Text Box"
    className="w-7 h-7 flex items-center justify-center rounded-xs border border-sky-400 bg-sky-50/70 hover:bg-sky-100 text-[11px] font-bold text-[#0078B8] transition-colors"
  >
    A
  </button>
);

export const ShapeGalleryPopover: React.FC<ShapeGalleryPopoverProps> = ({
  recentShapeIds,
  onSelectShape,
  onSelectTextBox,
}) => {
  const recentDefs = recentShapeIds
    .map((id) => getShapeDefinition(id))
    .filter((def, idx, arr) => arr.findIndex((d) => d.id === def.id) === idx);

  return (
    <div
      role="dialog"
      aria-label="Galeri Shapes Storyline 360"
      className="absolute left-3 sm:left-44 top-[132px] w-[396px] max-w-[calc(100vw-24px)] max-h-[480px] overflow-y-auto glass-popover text-slate-800 rounded-2xl z-50"
    >
      {/* Recently Used Shapes */}
      <div className="px-3 py-2.5 border-b border-slate-200">
        <div className="text-xs font-bold text-slate-800 mb-2">
          Recently Used Shapes
        </div>
        <div className="grid grid-cols-12 gap-0.5">
          <TextBoxShapeButton onClick={onSelectTextBox} />
          {recentDefs.slice(0, 23).map((shape) => (
            <ShapeIconButton
              key={`recent-${shape.id}`}
              shape={shape}
              onClick={() => onSelectShape(shape.id)}
            />
          ))}
        </div>
      </div>

      {/* Categorized Storyline 360 Shapes */}
      {SHAPE_CATEGORIES.map((category) => {
        const items = SHAPE_CATALOG.filter((s) => s.category === category);
        if (items.length === 0) return null;
        return (
          <div
            key={category}
            className="px-3 py-2.5 border-b border-slate-200 last:border-b-0"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-800">{category}</span>
              <span className="text-[10px] text-slate-400">{items.length}</span>
            </div>
            <div className="grid grid-cols-12 gap-0.5">
              {category === 'Basic Shapes' && (
                <TextBoxShapeButton onClick={onSelectTextBox} />
              )}
              {items.map((shape) => (
                <ShapeIconButton
                  key={shape.id}
                  shape={shape}
                  onClick={() => onSelectShape(shape.id)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const LinesGalleryPopover: React.FC<{
  onSelectLine: (shapeId: string) => void;
}> = ({ onSelectLine }) => {
  const lineShapes = React.useMemo(
    () => SHAPE_CATALOG.filter((s) => s.isLine || s.category === 'Lines' || s.category === 'Lines & Arrows'),
    []
  );
  return (
    <div
      role="dialog"
      aria-label="Galeri Garis & Flow Connector"
      className="absolute left-3 sm:left-56 top-[132px] w-[396px] max-w-[calc(100vw-24px)] glass-popover text-slate-800 rounded-2xl z-50 p-3.5 space-y-2.5"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
        <div>
          <div className="text-xs font-bold text-slate-800">Lines &amp; Flow Connectors</div>
          <div className="text-[10px] text-slate-500">
            Pilih garis lurus, siku, lengkung, sketsa &amp; kurung — atur warna, bobot, sketched, dashes &amp; panah di panel kanan
          </div>
        </div>
        <span className="text-[10px] font-mono text-slate-400">{lineShapes.length}</span>
      </div>
      <div className="grid grid-cols-12 gap-0.5">
        {lineShapes.map((shape) => (
          <ShapeIconButton
            key={shape.id}
            shape={shape}
            onClick={() => onSelectLine(shape.id)}
          />
        ))}
      </div>
    </div>
  );
};

/**
 * Renders any Storyline vector shape, symbol, colorful click cursor, or flow line cleanly
 * on SlideCanvas or PreviewPlayerModal, including fill transparency, outline dashes,
 * sketched strokes, custom arrowheads, quick shadow, and PowerPoint-grade Shape Effects.
 */
export const ShapeGraphic: React.FC<{
  variant?: string;
  width?: number;
  height?: number;
  fill?: string;
  backgroundGradient?: string;
  fillOpacity?: number;
  borderRadius?: number;
  stroke?: string;
  strokeWidth?: number;
  borderStyle?: LineDashStyle;
  lineStartArrow?: LineArrowHead;
  lineEndArrow?: LineArrowHead;
  lineSketched?: LineSketchedStyle;
  shapeEffect?: ShapeEffectConfig;
  shadow?: ElementShadowPreset;
  text?: string;
  textColor?: string;
  fontSize?: number;
  fontWeight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';
  fontFamily?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
}> = ({
  variant,
  width,
  height,
  fill,
  backgroundGradient,
  fillOpacity,
  borderRadius,
  stroke,
  strokeWidth,
  borderStyle,
  lineStartArrow,
  lineEndArrow,
  lineSketched,
  shapeEffect,
  shadow,
  text,
  textColor = '#0F172A',
  fontSize = 14,
  fontWeight = 'normal',
  fontFamily,
  textAlign = 'center',
}) => {
  const def = getShapeDefinition(variant);
  const baseFill =
    def.isLine
      ? 'none'
      : fill === undefined
      ? '#0284C7'
      : fill;
  const resolvedFill = def.isLine ? 'none' : applyColorOpacity(baseFill, fillOpacity);

  // Clean outline resolution so Sidebar 0px / No Outline ALWAYS stays synced with SVG
  let resolvedStroke: string;
  let resolvedStrokeWidth: number;
  if (def.isLine) {
    resolvedStroke =
      !stroke || stroke === 'transparent' || stroke === 'none'
        ? '#0284C7'
        : stroke;
    resolvedStrokeWidth = Math.max(1, strokeWidth ?? 3.5);
  } else {
    const explicitlyNoStroke =
      stroke === '' ||
      stroke === 'transparent' ||
      stroke === 'none' ||
      strokeWidth === 0;
    if (explicitlyNoStroke) {
      resolvedStroke = 'none';
      resolvedStrokeWidth = 0;
    } else {
      resolvedStroke = stroke ?? (def.isCursor ? '#0F172A' : '#0369A1');
      resolvedStrokeWidth = strokeWidth !== undefined ? strokeWidth : def.isCursor ? 3 : 2;
    }
  }

  const dashArray = getStrokeDashArray(borderStyle, resolvedStrokeWidth || 2);

  const svgUrl = React.useMemo(
    () =>
      buildShapeSvgDataUrl(def.id, resolvedFill, resolvedStroke, resolvedStrokeWidth, {
        strokeDashArray: dashArray,
        lineStartArrow,
        lineEndArrow,
        lineSketched,
        cornerRadius: borderRadius,
        backgroundGradient,
        width,
        height,
      }),
    [
      def.id,
      resolvedFill,
      resolvedStroke,
      resolvedStrokeWidth,
      dashArray,
      lineStartArrow,
      lineEndArrow,
      lineSketched,
      borderRadius,
      backgroundGradient,
      width,
      height,
    ]
  );

  const fx = React.useMemo(() => resolveShapeEffectStyles(shapeEffect), [shapeEffect]);
  const quickShadowFilter = getShapeShadowDropFilter(shadow);
  const combinedFilter = [fx.filterCss, quickShadowFilter].filter(Boolean).join(' ') || undefined;

  const isBoxOrOvalShape =
    def.id === 'rectangle' ||
    def.id === 'rounded-rectangle' ||
    def.id === 'rounded-rect' ||
    def.id === 'oval' ||
    def.id === 'pill' ||
    def.id === 'flowchart-process';

  return (
    <div
      className="relative w-full h-full flex items-center justify-center"
      style={{
        transform: fx.transform3dCss,
        transformStyle: fx.transform3dCss ? 'preserve-3d' : undefined,
        filter: combinedFilter,
      }}
    >
      <img
        src={svgUrl}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`absolute inset-0 w-full h-full ${def.preserveAspect ? 'object-contain' : 'object-fill'} pointer-events-none select-none`}
      />
      {/* Bevel lighting sheen overlay only for rectangle / oval / pill shapes so polygons/arrows stay crisp */}
      {!def.isLine &&
        !def.isCursor &&
        isBoxOrOvalShape &&
        (fx.bevelBoxShadow || fx.bevelHighlightGradient) && (
          <div
            aria-hidden="true"
            className="absolute inset-[2px] pointer-events-none"
            style={{
              boxShadow: fx.bevelBoxShadow || undefined,
              background: fx.bevelHighlightGradient,
              borderRadius:
                def.id === 'oval' || def.id === 'pill'
                  ? '9999px'
                  : borderRadius !== undefined
                  ? `${Math.max(0, borderRadius)}px`
                  : def.id === 'rounded-rectangle' || def.id === 'rounded-rect'
                  ? '16px'
                  : '2px',
            }}
          />
        )}
      {text && !def.isLine && !def.isCursor && (
        <div
          className="relative z-10 px-3 py-1 whitespace-pre-wrap leading-snug max-w-full overflow-hidden"
          style={{
            color: textColor,
            fontSize,
            fontWeight,
            fontFamily,
            textAlign,
          }}
        >
          {text}
        </div>
      )}
      {/* Optional PowerPoint Reflection underneath the shape/line */}
      {fx.reflectionStyle && (
        <img
          src={svgUrl}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`absolute left-0 w-full h-full ${def.preserveAspect ? 'object-contain' : 'object-fill'} pointer-events-none select-none`}
          style={{
            top: `calc(100% + ${fx.reflectionStyle.offsetPx}px)`,
            transform: 'scaleY(-1)',
            opacity: fx.reflectionStyle.opacity,
            filter: fx.reflectionStyle.blurPx ? `blur(${fx.reflectionStyle.blurPx}px)` : undefined,
            maskImage: `linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) ${fx.reflectionStyle.maskStopPct}%)`,
            WebkitMaskImage: `linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) ${fx.reflectionStyle.maskStopPct}%)`,
          }}
        />
      )}
    </div>
  );
};
