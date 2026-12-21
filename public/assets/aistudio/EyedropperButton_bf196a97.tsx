import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pipette, X } from 'lucide-react';
import { Slide } from '../types/course';
import { sanitizeSafeImageSrc } from '../utils/courseLogic';

interface EyedropperButtonProps {
  slide?: Slide;
  logoSrc?: string;
  onPickColor: (hex: string) => void;
  title?: string;
  ariaLabel?: string;
  compact?: boolean;
}

interface NativeEyeDropperCtor {
  new (): { open: () => Promise<{ sRGBHex: string }> };
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export const EyedropperButton: React.FC<EyedropperButtonProps> = ({
  slide,
  logoSrc,
  onPickColor,
  title = 'Pipet ambil warna dari kanvas atau gambar materi',
  ariaLabel = 'Pipet ambil warna (Eyedropper)',
  compact = false,
}) => {
  const [showSamplerModal, setShowSamplerModal] = useState(false);
  const [selectedSourceIdx, setSelectedSourceIdx] = useState(0);
  const [hoverHex, setHoverHex] = useState<string | null>(null);
  const [extractedSwatches, setExtractedSwatches] = useState<string[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Collect all images available on this slide (element images, slide bg image, logo)
  const imageSources = useMemo(() => {
    const list: { label: string; src: string }[] = [];
    const seen = new Set<string>();
    const add = (label: string, raw?: string) => {
      const safe = sanitizeSafeImageSrc(raw);
      if (!safe || seen.has(safe)) return;
      seen.add(safe);
      list.push({ label, src: safe });
    };
    if (slide) {
      for (const layer of slide.layers) {
        for (const el of layer.elements) {
          if (el.type === 'image' && el.src) {
            add(el.name || 'Gambar Kanvas', el.src);
          }
        }
      }
      if (slide.backgroundImage) {
        add(`Latar Slide ${slide.numberLabel}`, slide.backgroundImage);
      }
    }
    if (logoSrc) add('Logo Slide Master', logoSrc);
    return list;
  }, [slide, logoSrc]);

  // Also collect existing solid colors from elements/slide so user can pick even on slides without photos
  const slidePaletteColors = useMemo(() => {
    if (!slide) return [];
    const colors = new Set<string>();
    const hexRe = /^#[0-9a-fA-F]{6}$/;
    if (hexRe.test(slide.backgroundColor || '')) {
      colors.add(slide.backgroundColor.toUpperCase());
    }
    for (const layer of slide.layers) {
      for (const el of layer.elements) {
        for (const c of [el.bgColor, el.textColor, el.borderColor]) {
          if (c && hexRe.test(c)) colors.add(c.toUpperCase());
        }
      }
    }
    return Array.from(colors).slice(0, 14);
  }, [slide]);

  const activeImg = imageSources[selectedSourceIdx] ?? imageSources[0] ?? null;

  useEffect(() => {
    if (!showSamplerModal || !activeImg) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    setLoadError(null);
    setExtractedSwatches([]);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxW = 460;
      const maxH = 260;
      const ratio = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1);
      const w = Math.max(80, Math.round(img.naturalWidth * ratio));
      const h = Math.max(60, Math.round(img.naturalHeight * ratio));
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      // Extract 10 dominant representative colors automatically for quick clicks
      try {
        const data = ctx.getImageData(0, 0, w, h).data;
        const buckets = new Map<string, number>();
        const step = Math.max(4, Math.floor((w * h) / 900));
        for (let i = 0; i < data.length; i += step * 4) {
          const a = data[i + 3];
          if (a < 180) continue;
          const r = Math.round(data[i] / 24) * 24;
          const g = Math.round(data[i + 1] / 24) * 24;
          const b = Math.round(data[i + 2] / 24) * 24;
          const hex = rgbToHex(r, g, b);
          buckets.set(hex, (buckets.get(hex) ?? 0) + 1);
        }
        const top = Array.from(buckets.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([hex]) => hex);
        setExtractedSwatches(top);
      } catch {
        setLoadError('Gambar eksternal membatasi pembacaan piksel lintas domain (CORS).');
      }
    };
    img.onerror = () => {
      setLoadError('Gagal memuat gambar untuk pengambilan sampel warna.');
    };
    img.src = activeImg.src;
  }, [showSamplerModal, activeImg]);

  const sampleCanvasAtEvent = (e: React.MouseEvent<HTMLCanvasElement>): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(canvas.width - 1, Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width)));
    const y = Math.max(0, Math.min(canvas.height - 1, Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height)));
    try {
      const px = ctx.getImageData(x, y, 1, 1).data;
      return rgbToHex(px[0], px[1], px[2]);
    } catch {
      return null;
    }
  };

  const handleClickTrigger = async () => {
    const NativeEyeDropper = (
      window as unknown as { EyeDropper?: NativeEyeDropperCtor }
    ).EyeDropper;

    // Prefer native browser EyeDropper when available (Chrome/Edge desktop outside blocked iframes)
    if (NativeEyeDropper) {
      try {
        const dropper = new NativeEyeDropper();
        const result = await dropper.open();
        if (result?.sRGBHex) {
          onPickColor(result.sRGBHex.toUpperCase());
          return;
        }
      } catch (err) {
        // If user pressed Esc (AbortError), stop; otherwise fall back to Canvas Sampler Modal (e.g. iframe policy)
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    // Fallback: open built-in Pixel & Slide Color Sampler modal
    setSelectedSourceIdx(0);
    setHoverHex(null);
    setShowSamplerModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClickTrigger}
        title={title}
        aria-label={ariaLabel}
        className={`inline-flex items-center justify-center rounded-md border border-slate-200 bg-white hover:bg-sky-50 hover:border-[#0078B8] hover:text-[#0078B8] text-slate-600 transition-colors shrink-0 ${
          compact ? 'w-6 h-6' : 'w-8 h-8'
        }`}
      >
        <Pipette className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      </button>

      {showSamplerModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pipet Ambil Warna dari Kanvas & Gambar"
          onClick={() => setShowSamplerModal(false)}
          className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl border border-slate-300 shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="px-4 py-3 bg-[#1E242B] text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Pipette className="w-4 h-4 text-sky-400" />
                <span>Pipet Ambil Warna (Eyedropper)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowSamplerModal(false)}
                aria-label="Tutup pipet warna"
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3.5">
              {imageSources.length > 0 ? (
                <>
                  {imageSources.length > 1 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                      {imageSources.map((src, idx) => (
                        <button
                          key={src.src + idx}
                          type="button"
                          onClick={() => setSelectedSourceIdx(idx)}
                          className={`px-2.5 py-1 rounded-md border text-[11px] font-medium whitespace-nowrap shrink-0 ${
                            selectedSourceIdx === idx
                              ? 'bg-sky-50 border-[#0078B8] text-[#0078B8]'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {src.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="relative rounded-lg border border-slate-200 bg-slate-100 p-2 flex flex-col items-center justify-center">
                    <canvas
                      ref={canvasRef}
                      onMouseMove={(e) => {
                        const hex = sampleCanvasAtEvent(e);
                        if (hex) setHoverHex(hex);
                      }}
                      onClick={(e) => {
                        const hex = sampleCanvasAtEvent(e);
                        if (hex) {
                          onPickColor(hex);
                          setShowSamplerModal(false);
                        }
                      }}
                      className="max-w-full max-h-[260px] rounded cursor-crosshair shadow-xs"
                    />
                    <div className="w-full flex items-center justify-between mt-2 text-[11px] text-slate-600">
                      <span>Klik titik mana pun pada gambar untuk mengambil warna persisnya.</span>
                      {hoverHex && (
                        <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                          <span
                            className="w-3.5 h-3.5 rounded-xs border border-slate-300"
                            style={{ backgroundColor: hoverHex }}
                          />
                          {hoverHex}
                        </span>
                      )}
                    </div>
                    {loadError && (
                      <div className="mt-2 text-[11px] text-amber-700">{loadError}</div>
                    )}
                  </div>

                  {extractedSwatches.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-medium text-slate-500">
                        Warna Dominan Terdeteksi dari Gambar
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {extractedSwatches.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => {
                              onPickColor(hex);
                              setShowSamplerModal(false);
                            }}
                            title={`Pilih warna ${hex}`}
                            className="flex items-center gap-1.5 px-2 py-1 rounded border border-slate-200 hover:border-[#0078B8] bg-white text-[11px] font-mono text-slate-700"
                          >
                            <span
                              className="w-4 h-4 rounded-xs border border-slate-300"
                              style={{ backgroundColor: hex }}
                            />
                            <span>{hex}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 text-center">
                  Belum ada gambar/logo di slide ini untuk disampel pikselnya. Pilih dari warna yang dipakai di slide di bawah ini.
                </div>
              )}

              {slidePaletteColors.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-200">
                  <span className="text-[11px] font-medium text-slate-500">
                    Warna yang Dipakai pada Slide Ini
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {slidePaletteColors.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => {
                          onPickColor(hex);
                          setShowSamplerModal(false);
                        }}
                        title={`Pakai warna ${hex}`}
                        className="w-7 h-7 rounded-md border border-slate-300 hover:scale-110 transition-transform"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
