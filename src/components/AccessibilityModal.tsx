import React, { useMemo, useState } from 'react';
import {
  X,
  Accessibility,
  CheckCircle2,
  AlertTriangle,
  Wand2,
  ArrowUp,
  ArrowDown,
  Subtitles,
  Image as ImageIcon,
  Keyboard,
} from 'lucide-react';
import { CanvasElement, Course, CourseSettings, Slide } from '../types/course';
import {
  resolveSlideFocusOrder,
  runSlideAccessibilityAudit,
} from '../utils/accessibilityAudit';

interface AccessibilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course;
  activeSlide: Slide;
  onUpdateElement: (elementId: string, patch: Partial<CanvasElement>) => void;
  onUpdateFocusOrder: (slideId: string, focusOrder: string[]) => void;
  onUpdateCourseSettings: (patch: Partial<CourseSettings>) => void;
}

export const AccessibilityModal: React.FC<AccessibilityModalProps> = ({
  isOpen,
  onClose,
  course,
  activeSlide,
  onUpdateElement,
  onUpdateFocusOrder,
  onUpdateCourseSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'contrast' | 'focus' | 'captions'>('contrast');

  const audit = useMemo(() => {
    const issues = runSlideAccessibilityAudit(activeSlide);
    const contrastIssues = issues.filter((i) => i.category === 'contrast');
    const missingAltElements = issues.filter((i) => i.category === 'alt-text');
    const base = activeSlide.layers.find((l) => l.kind === 'base') ?? activeSlide.layers[0];
    const totalChecked = Math.max(1, (base?.elements ?? []).filter((e) => !e.hidden).length);
    const penalty = contrastIssues.length * 15 + missingAltElements.length * 10;
    const scorePercent = Math.max(0, Math.min(100, Math.round(100 - (penalty / Math.max(1, totalChecked)) * 2)));
    return {
      issues,
      contrastIssues,
      missingAltElements,
      scorePercent,
    };
  }, [activeSlide]);
  const orderedElements = useMemo(
    () => resolveSlideFocusOrder(activeSlide),
    [activeSlide]
  );

  if (!isOpen) return null;

  const captionSize = course.settings.captionFontSize ?? 'md';
  const captionPos = course.settings.captionPosition ?? 'bottom';
  const captionOpacity = course.settings.captionBgOpacity ?? 0.85;

  const handleMoveFocus = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= orderedElements.length) return;
    const ids = orderedElements.map((e) => e.id);
    [ids[idx], ids[targetIdx]] = [ids[targetIdx], ids[idx]];
    onUpdateFocusOrder(activeSlide.id, ids);
  };

  const handleAutoFixAllContrast = () => {
    for (const issue of audit.contrastIssues) {
      if (issue.suggestedTextColor) {
        onUpdateElement(issue.elementId, { textColor: issue.suggestedTextColor });
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Aksesibilitas WCAG 2.1 dan Pengaturan Closed Captions"
    >
      <div className="glass-modal-card rounded-2xl w-full max-w-3xl max-h-[86vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 glass-modal-header text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
              <Accessibility className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h2 className="text-base font-bold">Aksesibilitas WCAG 2.1 &amp; Closed Captions</h2>
              <p className="text-xs text-slate-300">
                Audit kontras AA/AAA, Alt Text, Focus Order keyboard, dan tampilan subtitle CC —{' '}
                <strong className="text-white">{activeSlide.numberLabel}</strong>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                audit.scorePercent >= 90
                  ? 'bg-emerald-500/20 text-emerald-200'
                  : audit.scorePercent >= 70
                  ? 'bg-amber-500/20 text-amber-200'
                  : 'bg-rose-500/20 text-rose-200'
              }`}
            >
              Skor WCAG {audit.scorePercent}%
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel WCAG"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('contrast')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'contrast'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>
              Kontras &amp; Alt Text ({audit.contrastIssues.length + audit.missingAltElements.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('focus')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'focus'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>Focus Order ({orderedElements.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('captions')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'captions'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Subtitles className="w-3.5 h-3.5" />
            <span>Tampilan Closed Captions</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {activeTab === 'contrast' && (
            <>
              {/* Contrast Section */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Pemeriksa Kontras Warna (WCAG 2.1 AA)
                  </h3>
                  {audit.contrastIssues.length > 0 && (
                    <button
                      type="button"
                      onClick={handleAutoFixAllContrast}
                      className="px-3 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>Perbaiki Semua Otomatis</span>
                    </button>
                  )}
                </div>

                {audit.contrastIssues.length === 0 ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                    <span>Seluruh teks pada slide ini memenuhi standar kontras WCAG AA!</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {audit.contrastIssues.map((issue) => (
                      <div
                        key={issue.elementId}
                        className="p-3 rounded-xl border border-amber-200 bg-amber-50/50 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {issue.elementName}
                          </div>
                          <div className="text-[11px] text-slate-600 flex items-center gap-2 mt-0.5">
                            <span>
                              Rasio saat ini: <strong className="text-rose-600">{issue.ratio}:1</strong>{' '}
                              (min {issue.minRequired ?? 4.5}:1)
                            </span>
                            {issue.foreground && (
                              <span
                                className="inline-block w-3.5 h-3.5 rounded border border-slate-300"
                                style={{ backgroundColor: issue.foreground }}
                                title={`Teks: ${issue.foreground}`}
                              />
                            )}
                            <span>di atas</span>
                            {issue.background && (
                              <span
                                className="inline-block w-3.5 h-3.5 rounded border border-slate-300"
                                style={{ backgroundColor: issue.background }}
                                title={`Latar: ${issue.background}`}
                              />
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (issue.suggestedTextColor) {
                              onUpdateElement(issue.elementId, { textColor: issue.suggestedTextColor });
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold flex items-center gap-1 shrink-0"
                        >
                          <Wand2 className="w-3 h-3" />
                          <span>Auto-Fix</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Missing Alt Text Section */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Deskripsi Alt Text Media (Screen Reader)</span>
                </h3>
                {audit.missingAltElements.length === 0 ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                    <span>Semua gambar, karakter, dan video pada slide ini sudah memiliki Alt Text.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {audit.missingAltElements.map((item) => (
                      <div
                        key={item.elementId}
                        className="p-3 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center gap-2"
                      >
                        <span className="text-xs font-semibold text-slate-800 min-w-[140px] truncate">
                          {item.elementName}
                        </span>
                        <input
                          type="text"
                          placeholder="Ketik deskripsi Alt Text lalu tekan Enter..."
                          onBlur={(e) => {
                            const val = e.target.value.trim();
                            if (val) onUpdateElement(item.elementId, { alt: val });
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              const val = e.currentTarget.value.trim();
                              if (val) onUpdateElement(item.elementId, { alt: val });
                            }
                          }}
                          className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#0284C7]"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'focus' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600">
                Atur urutan navigasi tombol <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px]">Tab</kbd> untuk pembaca layar (screen reader) di Preview dan paket SCORM/HTML5.
              </p>
              <div className="space-y-1.5">
                {orderedElements.map((el, idx) => (
                  <div
                    key={el.id}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-md bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {el.name}
                        </div>
                        <div className="text-[10.5px] text-slate-500">
                          {el.type} {el.alt ? `· Alt: ${el.alt}` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveFocus(idx, -1)}
                        aria-label={`Naikkan urutan fokus ${el.name}`}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-35"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedElements.length - 1}
                        onClick={() => handleMoveFocus(idx, 1)}
                        aria-label={`Turunkan urutan fokus ${el.name}`}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-35"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'captions' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 block">
                    Ukuran Huruf CC
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100">
                    {(
                      [
                        ['sm', 'Kecil'],
                        ['md', 'Sedang'],
                        ['lg', 'Besar'],
                      ] as const
                    ).map(([sz, lbl]) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => onUpdateCourseSettings({ captionFontSize: sz })}
                        className={`py-1.5 rounded-md text-xs font-semibold ${
                          captionSize === sz
                            ? 'bg-[#0284C7] text-white'
                            : 'text-slate-600 hover:bg-white'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 block">
                    Posisi Subtitle
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100">
                    {(
                      [
                        ['bottom', 'Bawah'],
                        ['top', 'Atas'],
                      ] as const
                    ).map(([pos, lbl]) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => onUpdateCourseSettings({ captionPosition: pos })}
                        className={`py-1.5 rounded-md text-xs font-semibold ${
                          captionPos === pos
                            ? 'bg-[#0284C7] text-white'
                            : 'text-slate-600 hover:bg-white'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="space-y-1.5 block">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>Opasitas Latar CC</span>
                    <span className="font-mono text-[#0284C7]">
                      {Math.round(captionOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={100}
                    step={5}
                    value={Math.round(captionOpacity * 100)}
                    onChange={(e) =>
                      onUpdateCourseSettings({
                        captionBgOpacity: Number(e.target.value) / 100,
                      })
                    }
                    className="w-full accent-[#0284C7] cursor-pointer mt-2"
                  />
                </label>
              </div>

              {/* Live Closed Caption Preview Stage */}
              <div className="relative h-40 rounded-xl bg-gradient-to-br from-slate-800 to-sky-950 border border-slate-700 overflow-hidden flex items-center justify-center">
                <span className="text-[11px] uppercase tracking-widest text-slate-400 font-semibold">
                  Pratinjau Tampilan Closed Captions (Preview, MP4 &amp; SCORM)
                </span>
                <div
                  className={`absolute left-1/2 -translate-x-1/2 max-w-[88%] px-4 py-2 rounded-xl text-white font-semibold text-center transition-all ${
                    captionPos === 'top' ? 'top-3' : 'bottom-3'
                  } ${
                    captionSize === 'lg'
                      ? 'text-base'
                      : captionSize === 'sm'
                      ? 'text-xs'
                      : 'text-sm'
                  }`}
                  style={{
                    backgroundColor: `rgba(15, 23, 42, ${captionOpacity.toFixed(2)})`,
                  }}
                >
                  Selamat datang di modul pembelajaran interaktif Artikulasi 360.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
