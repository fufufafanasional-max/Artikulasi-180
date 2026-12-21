import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pipette, X } from 'lucide-react';

export interface ColorOpacityPickerProps {
  color: string;
  /** Separate alpha channel 0..1 (used for element bgOpacity). */
  opacity?: number;
  /** Whether to show the alpha/transparency slider inside the color picker. Defaults to true. */
  showOpacity?: boolean;
  /**
   * When true, emits (hex, opacity01) so caller stores hex + numeric opacity separately.
   * When false, encodes alpha < 1 directly into an rgba() CSS string.
   */
  separateOpacity?: boolean;
  onChange: (color: string, opacity: number) => void;
  onTransparentClick?: () => void;
  displayLabel?: string;
  ariaLabel?: string;
  compactSwatchOnly?: boolean;
  quickSwatches?: string[];
}

interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

interface Hsv {
  h: number;
  s: number;
  v: number;
}

const DEFAULT_SWATCHES = [
  '#0F172A',
  '#FFFFFF',
  '#0284C7',
  '#0D9488',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#6366F1',
  '#8B5CF6',
  '#EC4899',
];

const CHECKERBOARD_BG =
  'repeating-conic-gradient(#CBD5E1 0% 25%, #FFFFFF 0% 50%) 50% / 10px 10px';

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function parseColorWithAlpha(raw: string, explicitOpacity?: number): Rgba {
  const trimmed = (raw || '').trim().toLowerCase();
  const fallbackAlpha =
    typeof explicitOpacity === 'number' && Number.isFinite(explicitOpacity)
      ? clamp(explicitOpacity, 0, 1)
      : 1;

  if (!trimmed || trimmed === 'transparent' || trimmed === 'none') {
    return { r: 2, g: 132, b: 199, a: 0 };
  }

  // #RGB or #RRGGBB or #RRGGBBAA
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(trimmed);
  if (hexMatch) {
    const h = hexMatch[1];
    if (h.length === 3) {
      return {
        r: parseInt(h[0] + h[0], 16),
        g: parseInt(h[1] + h[1], 16),
        b: parseInt(h[2] + h[2], 16),
        a: fallbackAlpha,
      };
    }
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    const a =
      h.length === 8
        ? parseInt(h.slice(6, 8), 16) / 255
        : fallbackAlpha;
    return { r, g, b, a: clamp(a, 0, 1) };
  }

  // rgb(...) or rgba(...)
  const rgbaMatch =
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(trimmed);
  if (rgbaMatch) {
    const r = clamp(Math.round(Number(rgbaMatch[1])), 0, 255);
    const g = clamp(Math.round(Number(rgbaMatch[2])), 0, 255);
    const b = clamp(Math.round(Number(rgbaMatch[3])), 0, 255);
    const parsedA =
      rgbaMatch[4] !== undefined
        ? clamp(Number(rgbaMatch[4]), 0, 1)
        : fallbackAlpha;
    return { r, g, b, a: parsedA };
  }

  return { r: 2, g: 132, b: 199, a: fallbackAlpha };
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function rgbToHsv(r: number, g: number, b: number): Hsv {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return { h, s, v };
}

function hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
  const sn = clamp(s, 0, 100) / 100;
  const vn = clamp(v, 0, 100) / 100;
  const c = vn * sn;
  const hh = ((h % 360) + 360) % 360;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = vn - c;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hh < 60) {
    r1 = c;
    g1 = x;
  } else if (hh < 120) {
    r1 = x;
    g1 = c;
  } else if (hh < 180) {
    g1 = c;
    b1 = x;
  } else if (hh < 240) {
    g1 = x;
    b1 = c;
  } else if (hh < 300) {
    r1 = x;
    b1 = c;
  } else {
    r1 = c;
    b1 = x;
  }

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

export const ColorOpacityPicker: React.FC<ColorOpacityPickerProps> = ({
  color,
  opacity,
  showOpacity = true,
  separateOpacity = false,
  onChange,
  onTransparentClick,
  displayLabel,
  ariaLabel = 'Pilih warna dan transparansi',
  compactSwatchOnly = false,
  quickSwatches,
}) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const svBoxRef = useRef<HTMLDivElement>(null);
  const hueBarRef = useRef<HTMLDivElement>(null);
  const alphaBarRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const parsed = parseColorWithAlpha(color, opacity);
  const initialHsv = rgbToHsv(parsed.r, parsed.g, parsed.b);

  const [hsv, setHsv] = useState<Hsv>(initialHsv);
  const [alpha, setAlpha] = useState<number>(parsed.a);
  const [hexDraft, setHexDraft] = useState<string>(rgbToHex(parsed.r, parsed.g, parsed.b));

  // Keep local picker state synced when props change externally (e.g. clicking swatch or another element)
  const isDraggingRef = useRef(false);
  useEffect(() => {
    if (isDraggingRef.current) return;
    const next = parseColorWithAlpha(color, opacity);
    const nextHsv = rgbToHsv(next.r, next.g, next.b);
    setHsv((prev) => ({
      h: nextHsv.s === 0 && nextHsv.v === 0 ? prev.h : nextHsv.h,
      s: nextHsv.s,
      v: nextHsv.v,
    }));
    setAlpha(next.a);
    setHexDraft(rgbToHex(next.r, next.g, next.b));
  }, [color, opacity]);

  const emitChange = useCallback(
    (nextHsv: Hsv, nextAlpha: number) => {
      const rgb = hsvToRgb(nextHsv.h, nextHsv.s, nextHsv.v);
      const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
      const cleanAlpha = Math.round(clamp(nextAlpha, 0, 1) * 100) / 100;
      setHexDraft(hex);

      if (separateOpacity) {
        onChange(hex, cleanAlpha);
      } else if (!showOpacity || cleanAlpha >= 0.995) {
        onChange(hex, 1);
      } else if (cleanAlpha <= 0.005) {
        onChange('transparent', 0);
      } else {
        onChange(`rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${cleanAlpha})`, cleanAlpha);
      }
    },
    [onChange, separateOpacity, showOpacity]
  );

  // Position popover cleanly inside viewport bounds
  const updatePosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const popWidth = 264;
    const popHeight = showOpacity ? 368 : 316;
    const margin = 10;

    let left = rect.right - popWidth;
    if (left < margin) left = margin;
    if (left + popWidth > window.innerWidth - margin) {
      left = window.innerWidth - popWidth - margin;
    }

    let top = rect.bottom + 6;
    if (top + popHeight > window.innerHeight - margin) {
      top = Math.max(margin, rect.top - popHeight - 6);
    }

    setCoords({ top, left });
  }, [showOpacity]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const handleScrollOrResize = () => updatePosition();
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen, updatePosition]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  // Pointer handlers for 2D SV canvas
  const updateSvFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const el = svBoxRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const s = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
      const v = clamp((1 - (clientY - rect.top) / rect.height) * 100, 0, 100);
      const nextAlpha = alpha <= 0.005 ? 1 : alpha;
      const nextHsv = { h: hsv.h, s, v };
      setHsv(nextHsv);
      if (nextAlpha !== alpha) setAlpha(nextAlpha);
      emitChange(nextHsv, nextAlpha);
    },
    [hsv.h, alpha, emitChange]
  );

  // Pointer handlers for Hue bar
  const updateHueFromClient = useCallback(
    (clientX: number) => {
      const el = hueBarRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const h = clamp(((clientX - rect.left) / rect.width) * 360, 0, 360);
      const nextAlpha = alpha <= 0.005 ? 1 : alpha;
      const nextHsv = { ...hsv, h };
      setHsv(nextHsv);
      if (nextAlpha !== alpha) setAlpha(nextAlpha);
      emitChange(nextHsv, nextAlpha);
    },
    [hsv, alpha, emitChange]
  );

  // Pointer handlers for Alpha / Transparency bar
  const updateAlphaFromClient = useCallback(
    (clientX: number) => {
      const el = alphaBarRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nextA = clamp((clientX - rect.left) / rect.width, 0, 1);
      setAlpha(nextA);
      emitChange(hsv, nextA);
    },
    [hsv, emitChange]
  );

  const curRgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
  const curHex = rgbToHex(curRgb.r, curRgb.g, curRgb.b);
  const alphaPct = Math.round(alpha * 100);
  const isTransparent = alphaPct === 0 || color === 'transparent' || color === 'none';

  const triggerText =
    displayLabel ||
    (isTransparent
      ? 'Transparan'
      : showOpacity && alphaPct < 100
      ? `${curHex} · ${alphaPct}%`
      : curHex);

  const swatches = quickSwatches && quickSwatches.length > 0 ? quickSwatches : DEFAULT_SWATCHES;

  const handleNativeEyeDropper = async () => {
    const EyeDropperCtor = (
      window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }
    ).EyeDropper;
    if (!EyeDropperCtor) return;
    try {
      const dropper = new EyeDropperCtor();
      const res = await dropper.open();
      if (res?.sRGBHex) {
        const picked = parseColorWithAlpha(res.sRGBHex, alpha <= 0.005 ? 1 : alpha);
        const nextHsv = rgbToHsv(picked.r, picked.g, picked.b);
        setHsv(nextHsv);
        setAlpha(picked.a);
        emitChange(nextHsv, picked.a);
      }
    } catch {
      // User cancelled eyedropper
    }
  };

  const hasNativeEyeDropper =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as { EyeDropper?: unknown }).EyeDropper);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((v) => !v)}
        className={
          compactSwatchOnly
            ? `w-7 h-7 rounded border cursor-pointer shrink-0 p-0.5 flex items-center justify-center transition-colors ${
                isOpen
                  ? 'border-[#0078B8] ring-2 ring-sky-200 bg-white'
                  : 'border-slate-300 bg-white hover:border-sky-400'
              }`
            : `flex-1 min-w-0 flex items-center gap-1.5 px-2 py-1 rounded-md border cursor-pointer transition-colors text-left ${
                isOpen
                  ? 'border-[#0078B8] ring-1 ring-sky-200 bg-white'
                  : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
              }`
        }
      >
        <span
          className={`${
            compactSwatchOnly ? 'w-5 h-5' : 'w-4 h-4'
          } rounded-xs border border-slate-300/90 shrink-0 relative overflow-hidden`}
          style={{ background: CHECKERBOARD_BG }}
        >
          <span
            className="absolute inset-0"
            style={{
              backgroundColor: isTransparent
                ? 'transparent'
                : `rgba(${curRgb.r}, ${curRgb.g}, ${curRgb.b}, ${alpha})`,
            }}
          />
          {isTransparent && (
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(135deg,transparent_45%,#EF4444_46%,#EF4444_54%,transparent_55%)]"
            />
          )}
        </span>
        {!compactSwatchOnly && (
          <span className="font-mono text-[10.5px] text-slate-700 truncate">
            {triggerText}
          </span>
        )}
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={ariaLabel}
            style={{ top: coords.top, left: coords.left }}
            className="fixed z-[120] w-[264px] bg-white rounded-xl shadow-2xl border border-slate-200 p-2.5 select-none space-y-2.5"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-700">
                Warna {showOpacity ? '& Transparansi' : ''}
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup pemilih warna"
                className="p-0.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 2D Saturation / Brightness Box */}
            <div
              ref={svBoxRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                isDraggingRef.current = true;
                updateSvFromClient(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!isDraggingRef.current) return;
                updateSvFromClient(e.clientX, e.clientY);
              }}
              onPointerUp={(e) => {
                isDraggingRef.current = false;
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              className="relative w-full h-[132px] rounded-lg overflow-hidden cursor-crosshair border border-slate-200 touch-none"
              style={{
                backgroundColor: `hsl(${hsv.h}, 100%, 50%)`,
                backgroundImage:
                  'linear-gradient(to top, #000000, transparent), linear-gradient(to right, #FFFFFF, transparent)',
              }}
            >
              <div
                className="w-3.5 h-3.5 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(15,23,42,0.8)] -translate-x-1/2 -translate-y-1/2 pointer-events-none absolute"
                style={{
                  left: `${hsv.s}%`,
                  top: `${100 - hsv.v}%`,
                  backgroundColor: curHex,
                }}
              />
            </div>

            {/* Preview Swatch + Hue & Transparency Sliders */}
            <div className="flex items-center gap-2.5">
              {/* Live Preview Circle on Checkerboard */}
              <div className="flex items-center gap-1.5 shrink-0">
                {hasNativeEyeDropper && (
                  <button
                    type="button"
                    onClick={handleNativeEyeDropper}
                    title="Pipet ambil warna layar"
                    className="w-7 h-7 rounded-md border border-slate-200 hover:border-sky-400 hover:bg-sky-50 flex items-center justify-center text-slate-600"
                  >
                    <Pipette className="w-3.5 h-3.5" />
                  </button>
                )}
                <div
                  className="w-9 h-9 rounded-full border border-slate-300 shadow-inner relative overflow-hidden shrink-0"
                  style={{ background: CHECKERBOARD_BG }}
                >
                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundColor: `rgba(${curRgb.r}, ${curRgb.g}, ${curRgb.b}, ${alpha})`,
                    }}
                  />
                </div>
              </div>

              {/* Hue + Transparency Sliders */}
              <div className="flex-1 space-y-2">
                {/* Hue Rainbow Slider */}
                <div
                  ref={hueBarRef}
                  role="slider"
                  aria-label="Hue warna"
                  aria-valuemin={0}
                  aria-valuemax={360}
                  aria-valuenow={Math.round(hsv.h)}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    isDraggingRef.current = true;
                    updateHueFromClient(e.clientX);
                  }}
                  onPointerMove={(e) => {
                    if (!isDraggingRef.current) return;
                    updateHueFromClient(e.clientX);
                  }}
                  onPointerUp={(e) => {
                    isDraggingRef.current = false;
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }
                  }}
                  className="relative h-3 rounded-full cursor-ew-resize border border-slate-300/80 touch-none"
                  style={{
                    background:
                      'linear-gradient(to right, #FF0000 0%, #FFFF00 17%, #00FF00 33%, #00FFFF 50%, #0000FF 67%, #FF00FF 83%, #FF0000 100%)',
                  }}
                >
                  <div
                    className="w-4 h-4 rounded-full border-2 border-white shadow-[0_1px_3px_rgba(15,23,42,0.55)] -translate-x-1/2 -translate-y-1/2 top-1/2 absolute pointer-events-none"
                    style={{
                      left: `${(hsv.h / 360) * 100}%`,
                      backgroundColor: `hsl(${hsv.h}, 100%, 50%)`,
                    }}
                  />
                </div>

                {/* Transparency / Alpha Checkerboard Slider */}
                {showOpacity && (
                  <div className="space-y-0.5">
                    <div
                      ref={alphaBarRef}
                      role="slider"
                      aria-label="Transparansi warna"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={alphaPct}
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        isDraggingRef.current = true;
                        updateAlphaFromClient(e.clientX);
                      }}
                      onPointerMove={(e) => {
                        if (!isDraggingRef.current) return;
                        updateAlphaFromClient(e.clientX);
                      }}
                      onPointerUp={(e) => {
                        isDraggingRef.current = false;
                        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                          e.currentTarget.releasePointerCapture(e.pointerId);
                        }
                      }}
                      className="relative h-3 rounded-full cursor-ew-resize border border-slate-300/80 touch-none"
                      style={{ background: CHECKERBOARD_BG }}
                    >
                      <div
                        className="absolute inset-0 rounded-full"
                        style={{
                          background: `linear-gradient(to right, rgba(${curRgb.r}, ${curRgb.g}, ${curRgb.b}, 0), rgb(${curRgb.r}, ${curRgb.g}, ${curRgb.b}))`,
                        }}
                      />
                      <div
                        className="w-4 h-4 rounded-full border-2 border-white shadow-[0_1px_3px_rgba(15,23,42,0.55)] -translate-x-1/2 -translate-y-1/2 top-1/2 absolute pointer-events-none"
                        style={{
                          left: `${alpha * 100}%`,
                          backgroundColor: `rgba(${curRgb.r}, ${curRgb.g}, ${curRgb.b}, ${alpha})`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* R / G / B / A (%) Numeric Inputs */}
            <div className={`grid gap-1 ${showOpacity ? 'grid-cols-4' : 'grid-cols-3'}`}>
              {(
                [
                  ['R', curRgb.r],
                  ['G', curRgb.g],
                  ['B', curRgb.b],
                ] as const
              ).map(([channel, val]) => (
                <label key={channel} className="flex flex-col items-center gap-0.5">
                  <input
                    type="number"
                    min={0}
                    max={255}
                    value={val}
                    onChange={(e) => {
                      const n = clamp(Number(e.target.value) || 0, 0, 255);
                      const nextRgb = {
                        r: channel === 'R' ? n : curRgb.r,
                        g: channel === 'G' ? n : curRgb.g,
                        b: channel === 'B' ? n : curRgb.b,
                      };
                      const nextHsv = rgbToHsv(nextRgb.r, nextRgb.g, nextRgb.b);
                      setHsv(nextHsv);
                      emitChange(nextHsv, alpha <= 0.005 ? 1 : alpha);
                    }}
                    className="w-full px-1 py-1 rounded border border-slate-300 text-center font-mono text-[11px] text-slate-800 focus:outline-none focus:border-[#0078B8]"
                  />
                  <span className="text-[9.5px] font-semibold text-slate-500">{channel}</span>
                </label>
              ))}

              {showOpacity && (
                <label className="flex flex-col items-center gap-0.5">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={alphaPct}
                    onChange={(e) => {
                      const pct = clamp(Number(e.target.value) || 0, 0, 100);
                      const nextA = pct / 100;
                      setAlpha(nextA);
                      emitChange(hsv, nextA);
                    }}
                    className="w-full px-1 py-1 rounded border border-sky-300 bg-sky-50/40 text-center font-mono text-[11px] font-semibold text-[#0078B8] focus:outline-none focus:border-[#0078B8]"
                  />
                  <span className="text-[9.5px] font-semibold text-[#0078B8]">Alpha %</span>
                </label>
              )}
            </div>

            {/* HEX + Quick Transparency Actions */}
            <div className="flex items-center gap-1.5">
              <div className="flex items-center flex-1 rounded border border-slate-300 bg-slate-50/70 px-1.5 py-0.5 focus-within:border-[#0078B8] focus-within:bg-white">
                <span className="text-[10px] font-semibold text-slate-400 mr-1">HEX</span>
                <input
                  type="text"
                  value={hexDraft}
                  onChange={(e) => {
                    const v = e.target.value.toUpperCase();
                    setHexDraft(v);
                    if (/^#[0-9A-F]{6}$/.test(v)) {
                      const next = parseColorWithAlpha(v, alpha <= 0.005 ? 1 : alpha);
                      const nextHsv = rgbToHsv(next.r, next.g, next.b);
                      setHsv(nextHsv);
                      setAlpha(next.a);
                      emitChange(nextHsv, next.a);
                    }
                  }}
                  className="w-full bg-transparent font-mono text-[11px] text-slate-800 focus:outline-none"
                />
              </div>

              {showOpacity && (
                <button
                  type="button"
                  onClick={() => {
                    setAlpha(0);
                    if (onTransparentClick) {
                      onTransparentClick();
                    } else {
                      emitChange(hsv, 0);
                    }
                  }}
                  className="px-2 py-1 rounded border border-slate-200 hover:border-red-300 hover:bg-red-50 text-[10px] font-semibold text-slate-600 hover:text-red-700 whitespace-nowrap transition-colors"
                >
                  0% Bening
                </button>
              )}
            </div>

            {/* Quick Swatches */}
            <div className="grid grid-cols-10 gap-1 pt-1 border-t border-slate-100">
              {swatches.slice(0, 10).map((sw) => (
                <button
                  key={sw}
                  type="button"
                  title={sw}
                  onClick={() => {
                    const next = parseColorWithAlpha(sw, alpha <= 0.005 ? 1 : alpha);
                    const nextHsv = rgbToHsv(next.r, next.g, next.b);
                    setHsv(nextHsv);
                    setAlpha(next.a);
                    emitChange(nextHsv, next.a);
                  }}
                  className="w-5 h-5 rounded-xs border border-slate-300 hover:scale-110 transition-transform"
                  style={{ backgroundColor: sw }}
                />
              ))}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
