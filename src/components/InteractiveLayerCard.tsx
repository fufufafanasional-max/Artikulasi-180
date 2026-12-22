import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { LayerCarouselConfig, LayerLightboxConfig } from '../types/course';
import { sanitizeSafeImageSrc } from '../utils/courseLogic';
import { getVideoEmbedUrl, sanitizeSafeVideoSrc } from '../utils/storylineFeatures';

interface CarouselLayerOverlayProps {
  config: LayerCarouselConfig;
  studioMode?: boolean;
  onClose?: () => void;
}

const StepFallbackIllustration: React.FC<{ stepIndex: number; accent: string }> = ({
  stepIndex,
  accent,
}) => {
  const variant = stepIndex % 4;
  return (
    <svg
      viewBox="0 0 180 156"
      fill="none"
      className="w-full h-full p-3"
      aria-hidden="true"
    >
      <rect x="8" y="8" width="164" height="140" rx="14" fill="#EFF6FF" />
      <circle cx="144" cy="36" r="22" fill="#DBEAFE" />
      <circle cx="38" cy="126" r="18" fill="#E0F2FE" />
      {variant === 0 && (
        <>
          {/* Puzzle + Lightbulb Mindset Illustration (matching Kartu Bertahap reference) */}
          <rect x="88" y="48" width="38" height="38" rx="6" fill="#FBBF24" stroke="#1E3A8A" strokeWidth="2.2" />
          <circle cx="126" cy="67" r="7" fill="#FBBF24" stroke="#1E3A8A" strokeWidth="2.2" />
          <rect x="88" y="86" width="38" height="34" rx="6" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2.2" />
          <circle cx="107" cy="86" r="7" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2.2" />
          <circle cx="56" cy="64" r="16" fill="#FDE68A" stroke="#1E3A8A" strokeWidth="2.2" />
          <path d="M40 120c0-17 10-28 24-28s24 11 24 28" fill={accent} stroke="#1E3A8A" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="142" cy="34" r="11" fill="#FEF08A" stroke="#D97706" strokeWidth="2" />
          <path d="M142 16v4M158 34h4M153 23l3-3M131 23l-3-3" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
          <circle cx="48" cy="34" r="7" stroke="#64748B" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="66" cy="28" r="5" stroke="#64748B" strokeWidth="1.8" />
        </>
      )}
      {variant === 1 && (
        <>
          {/* Perspective Shift / Compass */}
          <circle cx="90" cy="78" r="40" fill="#FFFFFF" stroke={accent} strokeWidth="3" />
          <circle cx="90" cy="78" r="30" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.8" strokeDasharray="4 4" />
          <polygon points="90,46 100,78 90,88 80,78" fill={accent} />
          <polygon points="90,110 80,78 90,68 100,78" fill="#F59E0B" />
          <circle cx="90" cy="78" r="5" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2" />
        </>
      )}
      {variant === 2 && (
        <>
          {/* Stepped Growth Milestones */}
          <rect x="34" y="98" width="28" height="28" rx="6" fill="#93C5FD" />
          <rect x="74" y="74" width="28" height="52" rx="6" fill="#60A5FA" />
          <rect x="114" y="46" width="28" height="80" rx="6" fill={accent} />
          <path d="M38 86 L86 58 L128 32" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="134,28 122,28 129,39" fill="#10B981" />
        </>
      )}
      {variant === 3 && (
        <>
          {/* Habit & Mastery Badge */}
          <circle cx="90" cy="76" r="36" fill="#FFFFFF" stroke="#10B981" strokeWidth="3.5" />
          <circle cx="90" cy="76" r="27" fill="#ECFDF5" />
          <path d="M76 76l10 10 20-22" stroke="#059669" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="44" cy="44" r="6" fill="#FBBF24" />
          <circle cx="138" cy="48" r="5" fill={accent} />
          <circle cx="136" cy="112" r="6" fill="#34D399" />
        </>
      )}
    </svg>
  );
};

export const CarouselLayerOverlay: React.FC<CarouselLayerOverlayProps> = ({
  config,
  studioMode = false,
  onClose,
}) => {
  const steps = config.steps && config.steps.length > 0
    ? config.steps
    : [
        {
          id: 'fallback-1',
          heading: 'Langkah 1',
          body: 'Tambahkan poin penjelasan Anda pada panel pengaturan Layer di sebelah kanan.',
        },
      ];
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (stepIdx >= steps.length) {
      setStepIdx(Math.max(0, steps.length - 1));
    }
  }, [steps.length, stepIdx]);

  const current = steps[Math.min(stepIdx, steps.length - 1)];
  const accent = config.accentColor || '#2563EB';
  const progressPct = Math.round(((stepIdx + 1) / steps.length) * 100);
  const safeStepImg = sanitizeSafeImageSrc(current.imageSrc);
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === steps.length - 1;

  return (
    <div
      data-testid="layer-carousel-card"
      onClick={(e) => e.stopPropagation()}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center p-6"
    >
      <div className="relative w-[620px] max-w-full">
        {studioMode && (
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#0284C7] text-white text-[10.5px] font-semibold shadow-sm">
              <span>Kartu Bertahap · {steps.length} Langkah</span>
            </span>
            <span className="text-[10.5px] text-white/90 bg-slate-900/65 backdrop-blur-xs px-2.5 py-0.5 rounded-md">
              Klik Berikutnya/Sebelumnya untuk uji · Edit isi di Panel Kanan →
            </span>
          </div>
        )}

        <div className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_24px_60px_rgba(15,23,42,0.34)] overflow-hidden text-slate-900">
          {/* Header */}
          <div className="px-6 pt-5 pb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0"
                style={{ backgroundColor: '#EFF6FF', color: accent }}
              >
                Langkah {stepIdx + 1} dari {steps.length}
              </span>
              <h3 className="text-[15.5px] font-bold text-slate-900 truncate">
                {config.title || 'Kartu Bertahap'}
              </h3>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup kartu bertahap"
                className="w-7 h-7 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Progress Bar */}
          <div className="px-6 pb-4">
            <div className="h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%`, backgroundColor: accent }}
              />
            </div>
          </div>

          {/* 2-Column Content Body */}
          <div className="px-6 pb-5 grid grid-cols-[192px_1fr] gap-5 items-center min-h-[205px]">
            <div className="h-[186px] rounded-xl bg-slate-50 border border-slate-200/80 overflow-hidden flex items-center justify-center">
              {safeStepImg ? (
                <img
                  src={safeStepImg}
                  alt={current.heading}
                  draggable={false}
                  className="w-full h-full object-cover"
                />
              ) : (
                <StepFallbackIllustration stepIndex={stepIdx} accent={accent} />
              )}
            </div>

            <div className="space-y-3 min-w-0">
              <h4
                data-testid="carousel-step-heading"
                className="text-[16px] font-bold text-slate-900 leading-snug"
              >
                {current.heading}
              </h4>
              <p className="text-[13px] text-slate-600 leading-relaxed whitespace-pre-line">
                {current.body}
              </p>
              {current.tip && current.tip.trim() && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[12px] text-slate-700 leading-snug">
                    <strong className="text-slate-900">Tips:</strong> {current.tip}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer Navigation & Dot Indicators */}
          <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3">
            <button
              type="button"
              data-testid="carousel-prev-btn"
              disabled={isFirst}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label="Indikator langkah">
              {steps.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === stepIdx}
                  aria-label={`Langkah ${idx + 1}: ${s.heading}`}
                  onClick={() => setStepIdx(idx)}
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: idx === stepIdx ? 18 : 8,
                    backgroundColor: idx === stepIdx ? accent : '#CBD5E1',
                  }}
                />
              ))}
            </div>

            <button
              type="button"
              data-testid="carousel-next-btn"
              onClick={() => {
                if (isLast) {
                  if (onClose && !studioMode) onClose();
                  else setStepIdx(0);
                } else {
                  setStepIdx((i) => Math.min(steps.length - 1, i + 1));
                }
              }}
              style={{ backgroundColor: accent }}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-lg text-white text-xs font-semibold shadow-sm hover:brightness-110 transition-all"
            >
              <span>{isLast ? (studioMode ? 'Ulangi ↺' : 'Selesai ✓') : 'Berikutnya'}</span>
              {!isLast && <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface LightboxMediaOverlayProps {
  config: LayerLightboxConfig;
  studioMode?: boolean;
  onClose?: () => void;
}

export const LightboxMediaOverlay: React.FC<LightboxMediaOverlayProps> = ({
  config,
  studioMode = false,
  onClose,
}) => {
  const [zoom, setZoom] = useState(1);
  const allowZoom = config.allowZoom !== false && config.mediaType !== 'video';
  const safeImage = sanitizeSafeImageSrc(config.src);
  const safeVideo = sanitizeSafeVideoSrc(config.src);
  const embedUrl = config.mediaType === 'video' && safeVideo ? getVideoEmbedUrl(safeVideo) : null;

  return (
    <div
      data-testid="layer-lightbox-media"
      onClick={(e) => e.stopPropagation()}
      className="pointer-events-auto absolute inset-0 flex flex-col items-center justify-center p-5 gap-3"
    >
      {/* Top Floating Glass Toolbar */}
      <div className="w-[740px] max-w-full flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold">
          <span>Lightbox Media</span>
          {studioMode && (
            <span className="text-sky-300 font-normal">· Ganti gambar/video di Panel Kanan</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {allowZoom && (
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/20 text-white">
              <button
                type="button"
                data-testid="lightbox-zoom-out"
                onClick={() => setZoom((z) => Number(Math.max(1, z - 0.25).toFixed(2)))}
                disabled={zoom <= 1}
                aria-label="Perkecil zoom"
                className="w-7 h-7 rounded-full hover:bg-white/15 disabled:opacity-35 flex items-center justify-center transition-colors"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span
                data-testid="lightbox-zoom-label"
                className="px-1.5 text-[11px] font-mono font-bold tabular-nums min-w-[44px] text-center"
              >
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                data-testid="lightbox-zoom-in"
                onClick={() => setZoom((z) => Number(Math.min(2.5, z + 0.25).toFixed(2)))}
                disabled={zoom >= 2.5}
                aria-label="Perbesar zoom"
                className="w-7 h-7 rounded-full hover:bg-white/15 disabled:opacity-35 flex items-center justify-center transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  aria-label="Reset zoom"
                  title="Reset Zoom 100%"
                  className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
          {onClose && (
            <button
              type="button"
              data-testid="lightbox-close-btn"
              onClick={onClose}
              aria-label="Tutup Lightbox Media"
              className="w-9 h-9 rounded-full bg-slate-900/85 hover:bg-slate-800 text-white border border-white/25 shadow-lg flex items-center justify-center transition-transform hover:scale-105"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Zoomable Media Stage */}
      <div className="w-[740px] max-w-full h-[368px] rounded-2xl bg-slate-950/85 border border-white/20 shadow-[0_28px_70px_rgba(0,0,0,0.55)] overflow-hidden flex items-center justify-center relative">
        {config.mediaType === 'video' ? (
          embedUrl ? (
            <iframe
              src={embedUrl}
              title={config.caption || 'Video Lightbox'}
              className="w-full h-full border-0"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          ) : safeVideo ? (
            <video
              src={safeVideo}
              controls
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="text-xs text-slate-300 px-6 text-center">
              Masukkan URL video atau unggah file video di Panel Layer kanan.
            </div>
          )
        ) : safeImage ? (
          <img
            src={safeImage}
            alt={config.caption || 'Lightbox Media'}
            draggable={false}
            onClick={() => {
              if (!allowZoom) return;
              setZoom((z) => (z > 1 ? 1 : 1.75));
            }}
            style={{
              transform: `scale(${zoom})`,
              transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`max-w-full max-h-full object-contain select-none ${
              allowZoom ? (zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in') : ''
            }`}
          />
        ) : (
          <div className="text-xs text-slate-300 px-6 text-center">
            Unggah gambar atau infografis di Panel Layer kanan.
          </div>
        )}
      </div>

      {/* Caption Bar */}
      {config.caption && config.caption.trim() && (
        <div className="max-w-[740px] px-4 py-2 rounded-xl bg-slate-900/75 backdrop-blur-md border border-white/15 text-[12px] text-slate-100 text-center leading-snug shadow-md">
          {config.caption}
        </div>
      )}
    </div>
  );
};
