import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Wand2,
  Layers,
  Play,
  Volume2,
  CheckCircle2,
  Loader2,
  Clapperboard,
  Zap,
} from 'lucide-react';
import { Slide } from '../types/course';
import {
  CHOREOGRAPHY_STYLES,
  ChoreographyStyleId,
  getEffectiveSlideAudioEndSec,
} from '../utils/autoChoreographer';

interface AutoChoreographModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSlide: Slide;
  activeSlideLabel: string;
  totalSlides: number;
  onApplyCurrentSlide: (options: {
    styleId: ChoreographyStyleId;
    syncWithAudio: boolean;
    applyTransition: boolean;
    autoPlayPreview: boolean;
  }) => void;
  onApplyAiDirectorCurrentSlide: (options: {
    styleId: ChoreographyStyleId;
    applyTransition: boolean;
    autoPlayPreview: boolean;
  }) => Promise<void>;
  onApplyAllSlides: (options: {
    styleId: ChoreographyStyleId;
    syncWithAudio: boolean;
    applyTransition: boolean;
    autoPlayPreview: boolean;
  }) => void;
}

export const AutoChoreographModal: React.FC<AutoChoreographModalProps> = ({
  isOpen,
  onClose,
  activeSlide,
  activeSlideLabel,
  totalSlides,
  onApplyCurrentSlide,
  onApplyAiDirectorCurrentSlide,
  onApplyAllSlides,
}) => {
  const [styleId, setStyleId] = useState<ChoreographyStyleId>('modern-corp');
  const [syncWithAudio, setSyncWithAudio] = useState(true);
  const [applyTransition, setApplyTransition] = useState(true);
  const [autoPlayPreview, setAutoPlayPreview] = useState(true);
  const [isRunningAi, setIsRunningAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  if (!isOpen) return null;

  const baseLayer = activeSlide.layers.find((l) => l.kind === 'base') ?? activeSlide.layers[0];
  const elementCount = baseLayer?.elements.length ?? 0;
  const imageCount = baseLayer?.elements.filter((el) => el.type === 'image' && !el.hidden).length ?? 0;
  const audioEndSec = getEffectiveSlideAudioEndSec(activeSlide);
  const captionCount = activeSlide.audio?.captions?.length ?? 0;
  const cueCount = activeSlide.cuePoints?.length ?? 0;

  const handleRunAiDirector = async () => {
    setAiError(null);
    setIsRunningAi(true);
    try {
      await onApplyAiDirectorCurrentSlide({
        styleId,
        applyTransition,
        autoPlayPreview,
      });
      onClose();
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Gagal menyusun koreografi AI. Coba mode Instan atau periksa koneksi.'
      );
    } finally {
      setIsRunningAi(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sutradara Animasi 1-Klik"
    >
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#0F172A] via-[#0C4A6E] to-[#0369A1] text-white flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <Clapperboard className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                <span>AI Sutradara Animasi 1-Klik</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-sky-400/25 border border-sky-300/40 text-sky-100">
                  Auto-Director
                </span>
              </h2>
              <p className="text-xs text-sky-100/90 mt-0.5 leading-relaxed">
                Menganalisis konteks visual setiap gambar, kartu, serta timestamp narasi audio untuk menyinkronkan animasi masuk (In), durasi tampil (Stay), dan animasi keluar (Out) secara presisi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Sutradara Animasi"
            className="p-1 rounded-md text-sky-100/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Active Slide Summary Bar */}
          <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <Layers className="w-4 h-4 text-[#0078B8]" />
              <span>
                Slide {activeSlideLabel}: <strong className="text-slate-900">{activeSlide.title}</strong>
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500">
              <span>{elementCount} objek</span>
              {imageCount > 0 && (
                <span className="text-sky-700 font-semibold">{imageCount} gambar</span>
              )}
              {audioEndSec > 0 && (
                <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                  <Volume2 className="w-3.5 h-3.5" />
                  Audio {audioEndSec.toFixed(1)}s
                </span>
              )}
              {captionCount > 0 && (
                <span className="text-indigo-700 font-semibold">
                  {captionCount} Segmen CC
                </span>
              )}
              {cueCount > 0 && (
                <span className="text-amber-700 font-semibold">
                  {cueCount} Cue Point
                </span>
              )}
            </div>
          </div>

          {/* 4 Choreography Style Cards */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">
              Pilih Gaya Penyutradaraan Animasi
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CHOREOGRAPHY_STYLES.map((st) => {
                const selected = styleId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStyleId(st.id)}
                    className={`text-left p-3 rounded-lg border transition-all ${
                      selected
                        ? 'border-[#0078B8] bg-sky-50/70 ring-1 ring-[#0078B8]/30 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{st.label}</span>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                          selected
                            ? 'bg-[#0078B8] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {st.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                      {st.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Smart Director Options */}
          <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2.5">
            <label className="flex items-center justify-between gap-3 cursor-pointer text-xs text-slate-700">
              <span className="flex items-center gap-2">
                <Volume2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  Sinkronkan ritme kemunculan dengan durasi audio &amp; Cue Points
                </span>
              </span>
              <input
                type="checkbox"
                checked={syncWithAudio}
                onChange={(e) => setSyncWithAudio(e.target.checked)}
                className="accent-[#0078B8] w-4 h-4"
              />
            </label>
            <label className="flex items-center justify-between gap-3 cursor-pointer text-xs text-slate-700">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0078B8] shrink-0" />
                <span>Serasikan transisi slide otomatis sesuai gaya terpilih</span>
              </span>
              <input
                type="checkbox"
                checked={applyTransition}
                onChange={(e) => setApplyTransition(e.target.checked)}
                className="accent-[#0078B8] w-4 h-4"
              />
            </label>
            <label className="flex items-center justify-between gap-3 cursor-pointer text-xs text-slate-700">
              <span className="flex items-center gap-2">
                <Play className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>Langsung putar hasil animasi di Timeline setelah diterapkan</span>
              </span>
              <input
                type="checkbox"
                checked={autoPlayPreview}
                onChange={(e) => setAutoPlayPreview(e.target.checked)}
                className="accent-[#0078B8] w-4 h-4"
              />
            </label>
          </div>

          {aiError && (
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {aiError}
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <button
            type="button"
            disabled={isRunningAi}
            onClick={() => {
              onApplyAllSlides({
                styleId,
                syncWithAudio,
                applyTransition,
                autoPlayPreview,
              });
              onClose();
            }}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Layers className="w-3.5 h-3.5 text-indigo-600" />
            <span>Terapkan ke Semua ({totalSlides} Slide)</span>
          </button>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <button
              type="button"
              disabled={isRunningAi || elementCount === 0}
              onClick={handleRunAiDirector}
              title="AI menganalisis visual gambar & timestamp narasi audio untuk menyusun timing Masuk, Tampil, dan Keluar secara presisi"
              className="px-3.5 py-2 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {isRunningAi ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Menganalisis Visual & Audio...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-3.5 h-3.5 text-indigo-600" />
                  <span>AI Sutradara (Visual + Audio Sync)</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isRunningAi || elementCount === 0}
              onClick={() => {
                onApplyCurrentSlide({
                  styleId,
                  syncWithAudio,
                  applyTransition,
                  autoPlayPreview,
                });
                onClose();
              }}
              className="px-4 py-2 rounded-lg bg-[#0078B8] hover:bg-[#0369A1] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Terapkan ke Slide Ini (Instan)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
