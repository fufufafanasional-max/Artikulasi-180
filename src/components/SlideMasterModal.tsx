import React, { useMemo, useRef, useState } from 'react';
import {
  ALargeSmall,
  AlertCircle,
  Check,
  FileUp,
  Image as ImageIcon,
  Layers,
  Loader2,
  Palette,
  Pipette,
  RotateCcw,
  Sparkles,
  Stamp,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { Course, ElementFontFamily, Slide, SlideMasterConfig } from '../types/course';
import {
  BRAND_MASTER_PRESETS,
  BrandMasterPreset,
  DEFAULT_SLIDE_MASTER,
  FONT_FAMILY_OPTIONS,
  THEME_FONT_PAIRINGS,
  getFontFamilyCss,
  getSlidePatternCss,
} from '../data/designSystem';
import { GlobalSlideMasterApplyOptions, sanitizeSafeImageSrc } from '../utils/courseLogic';
import { extractInheritedSlideDesign, getRelativeLuminance, parseCssColorToRgb } from '../utils/quizTheme';
import {
  extractSlideMasterFromPptxFile,
  ImportedPptxMasterResult,
} from '../utils/pptxImporter';
import {
  clampMasterLogoRect,
  computeMasterLogoSnapPosition,
  resolveSlideMasterLogoRect,
} from '../utils/canvasTransform';

interface SlideMasterModalProps {
  course: Course;
  activeSlide: Slide;
  onClose: () => void;
  onApplyGlobalMaster: (
    master: SlideMasterConfig,
    options: GlobalSlideMasterApplyOptions
  ) => void;
  onSaveMasterOverlayOnly: (master: SlideMasterConfig) => void;
}

const GRADIENT_BG_SHORTCUTS = [
  { label: 'Putih Bersih', value: '#FFFFFF' },
  { label: 'Abu Lembut', value: '#F8FAFC' },
  { label: 'Biru Awan', value: 'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 55%, #ECFEFF 100%)' },
  { label: 'Navy Eksekutif', value: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)' },
  { label: 'Teal Segar', value: 'linear-gradient(135deg, #F0FDFA 0%, #FFFFFF 60%, #ECFEFF 100%)' },
  { label: 'Indigo Modern', value: 'linear-gradient(135deg, #EEF2FF 0%, #FFFFFF 55%, #F5F3FF 100%)' },
  { label: 'Siber Gelap', value: 'linear-gradient(135deg, #020617 0%, #0F172A 60%, #164E63 100%)' },
];

export const SlideMasterModal: React.FC<SlideMasterModalProps> = ({
  course,
  activeSlide,
  onClose,
  onApplyGlobalMaster,
  onSaveMasterOverlayOnly,
}) => {
  const initialMaster: SlideMasterConfig = useMemo(
    () => ({
      ...DEFAULT_SLIDE_MASTER,
      ...(course.slideMaster ?? {}),
      enabled: course.slideMaster?.enabled ?? true,
    }),
    [course.slideMaster]
  );

  const [draft, setDraft] = useState<SlideMasterConfig>(initialMaster);
  const [sectionTab, setSectionTab] = useState<'theme' | 'typography' | 'branding'>('theme');
  const [previewMode, setPreviewMode] = useState<'content' | 'cover'>('content');
  const previewStageRef = useRef<HTMLDivElement | null>(null);
  const [logoDragMode, setLogoDragMode] = useState<'move' | 'nw' | 'ne' | 'sw' | 'se' | null>(null);
  const logoDragOriginRef = useRef<{
    clientX: number;
    clientY: number;
    x: number;
    y: number;
    width: number;
    height: number;
    stageW: number;
    stageH: number;
  } | null>(null);

  // 1-Click apply scope checkboxes
  const [applyColors, setApplyColors] = useState(true);
  const [applyBackground, setApplyBackground] = useState(true);
  const [applyFonts, setApplyFonts] = useState(true);
  const [syncQuizTheme, setSyncQuizTheme] = useState(true);
  const [preserveCoverBackground, setPreserveCoverBackground] = useState(false);

  // External PPTX/POTX Master import state
  const [isImportingPptxMaster, setIsImportingPptxMaster] = useState(false);
  const [pptxMasterResult, setPptxMasterResult] = useState<ImportedPptxMasterResult | null>(null);
  const [pptxMasterError, setPptxMasterError] = useState<string | null>(null);

  const handleImportPptxMaster = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsImportingPptxMaster(true);
    setPptxMasterError(null);
    try {
      const result = await extractSlideMasterFromPptxFile(file);
      setPptxMasterResult(result);
      setDraft((prev) => ({
        ...prev,
        ...result.master,
        enabled: true,
        // Keep existing logo if the external PPTX master didn't include one
        logoSrc: result.master.logoSrc || prev.logoSrc || '',
        logoPosition: result.master.logoSrc
          ? result.master.logoPosition
          : prev.logoPosition || result.master.logoPosition,
      }));
    } catch (err) {
      setPptxMasterError(
        err instanceof Error
          ? err.message
          : 'Gagal membaca Slide Master dari berkas PowerPoint.'
      );
    } finally {
      setIsImportingPptxMaster(false);
    }
  };

  const updateDraft = (patch: Partial<SlideMasterConfig>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectPreset = (preset: BrandMasterPreset) => {
    setDraft((prev) => ({
      ...prev,
      enabled: true,
      themePresetId: preset.id,
      primaryColor: preset.primaryColor,
      secondaryColor: preset.secondaryColor,
      backgroundColor: preset.backgroundColor,
      backgroundGradient: preset.backgroundColor.includes('gradient')
        ? preset.backgroundColor
        : undefined,
      backgroundPattern: preset.backgroundPattern ?? 'none',
      backgroundImage: '',
      headingColor: preset.headingColor,
      bodyColor: preset.bodyColor,
      cardBgColor: preset.cardBgColor,
      headingFont: preset.headingFont,
      bodyFont: preset.bodyFont,
      accentBarPosition: preset.accentBarPosition,
      accentBarColor: preset.primaryColor,
      textColor: preset.textColor,
    }));
  };

  const handleExtractFromActiveSlide = () => {
    const inherited = extractInheritedSlideDesign(course, activeSlide);
    const bg = inherited.backgroundGradient || inherited.backgroundColor || '#FFFFFF';
    const rgb = parseCssColorToRgb(bg);
    const isDark = rgb ? getRelativeLuminance(rgb) < 0.36 : false;
    setDraft((prev) => ({
      ...prev,
      enabled: true,
      themePresetId: 'custom',
      primaryColor: inherited.accentColor,
      secondaryColor: inherited.accentColor,
      accentBarColor: inherited.accentColor,
      backgroundColor: bg,
      backgroundGradient: bg.includes('gradient') ? bg : undefined,
      backgroundPattern: activeSlide.backgroundPattern ?? 'none',
      backgroundImage: activeSlide.backgroundImage || '',
      backgroundOverlayColor: activeSlide.backgroundOverlayColor || '#0F172A',
      backgroundOverlayOpacity: activeSlide.backgroundOverlayOpacity ?? 0.25,
      headingColor: isDark ? '#F8FAFC' : '#0F172A',
      bodyColor: isDark ? '#CBD5E1' : '#475569',
      cardBgColor: isDark ? '#1E293B' : '#F8FAFC',
      textColor: isDark ? '#CBD5E1' : '#64748B',
    }));
  };

  const handleUploadLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const src = reader.result;
      const probe = new Image();
      probe.onload = () => {
        const natW = probe.naturalWidth || 160;
        const natH = probe.naturalHeight || 56;
        const targetH = Math.max(36, Math.min(96, draft.logoHeight || 56));
        const targetW = Math.max(48, Math.min(280, Math.round((natW / Math.max(1, natH)) * targetH)));
        const snap = computeMasterLogoSnapPosition(
          draft.logoPosition || 'top-right',
          targetW,
          targetH
        );
        updateDraft({
          enabled: true,
          logoSrc: src,
          logoX: snap.x,
          logoY: snap.y,
          logoWidth: targetW,
          logoHeight: targetH,
        });
      };
      probe.onerror = () => {
        const snap = computeMasterLogoSnapPosition(draft.logoPosition || 'top-right', 140, 48);
        updateDraft({
          enabled: true,
          logoSrc: src,
          logoX: snap.x,
          logoY: snap.y,
          logoWidth: 140,
          logoHeight: 48,
        });
      };
      probe.src = src;
    };
    reader.readAsDataURL(file);
  };

  const resolvedLogoRect = useMemo(() => resolveSlideMasterLogoRect(draft), [draft]);

  const startLogoTransform = (
    e: React.PointerEvent,
    mode: 'move' | 'nw' | 'ne' | 'sw' | 'se'
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const stageEl = previewStageRef.current;
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const current = resolveSlideMasterLogoRect(draft);
    logoDragOriginRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      x: current.x,
      y: current.y,
      width: current.width,
      height: current.height,
      stageW: rect.width,
      stageH: rect.height,
    };
    setLogoDragMode(mode);

    const onMove = (ev: PointerEvent) => {
      const origin = logoDragOriginRef.current;
      if (!origin) return;
      const dx = ((ev.clientX - origin.clientX) / origin.stageW) * 960;
      const dy = ((ev.clientY - origin.clientY) / origin.stageH) * 540;

      if (mode === 'move') {
        const next = clampMasterLogoRect({
          x: origin.x + dx,
          y: origin.y + dy,
          width: origin.width,
          height: origin.height,
        });
        setDraft((prev) => ({
          ...prev,
          enabled: true,
          logoX: next.x,
          logoY: next.y,
          logoWidth: next.width,
          logoHeight: next.height,
        }));
        return;
      }

      const ratio = origin.width / Math.max(1, origin.height);
      const lockAspect = !ev.shiftKey;
      let nextX = origin.x;
      let nextY = origin.y;
      let nextW = origin.width;
      let nextH = origin.height;

      if (mode.includes('e')) nextW = Math.max(24, origin.width + dx);
      if (mode.includes('s')) nextH = Math.max(16, origin.height + dy);
      if (mode.includes('w')) {
        nextW = Math.max(24, origin.width - dx);
        nextX = origin.x + (origin.width - nextW);
      }
      if (mode.includes('n')) {
        nextH = Math.max(16, origin.height - dy);
        nextY = origin.y + (origin.height - nextH);
      }

      if (lockAspect) {
        if (Math.abs(dx) >= Math.abs(dy)) {
          const syncedH = Math.max(16, Math.round(nextW / ratio));
          if (mode.includes('n')) nextY = origin.y + (origin.height - syncedH);
          nextH = syncedH;
        } else {
          const syncedW = Math.max(24, Math.round(nextH * ratio));
          if (mode.includes('w')) nextX = origin.x + (origin.width - syncedW);
          nextW = syncedW;
        }
      }

      const clamped = clampMasterLogoRect({
        x: nextX,
        y: nextY,
        width: nextW,
        height: nextH,
      });
      setDraft((prev) => ({
        ...prev,
        enabled: true,
        logoX: clamped.x,
        logoY: clamped.y,
        logoWidth: clamped.width,
        logoHeight: clamped.height,
      }));
    };

    const onUp = () => {
      logoDragOriginRef.current = null;
      setLogoDragMode(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleUploadBackgroundImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const rawDataUrl = reader.result;
      // Optimize large photos proportionally to fit 16:9 stage cleanly without distortion
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 1600;
          let targetW = img.naturalWidth || 1280;
          let targetH = img.naturalHeight || 720;
          if (targetW > maxDim || targetH > maxDim) {
            const ratio = Math.min(maxDim / targetW, maxDim / targetH);
            targetW = Math.max(1, Math.round(targetW * ratio));
            targetH = Math.max(1, Math.round(targetH * ratio));
          }
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, targetW, targetH);
            const optimized = canvas.toDataURL('image/jpeg', 0.86);
            updateDraft({
              enabled: true,
              themePresetId: 'custom',
              backgroundImage: optimized.length < rawDataUrl.length ? optimized : rawDataUrl,
              backgroundOverlayColor: draft.backgroundOverlayColor || '#0F172A',
              backgroundOverlayOpacity:
                typeof draft.backgroundOverlayOpacity === 'number'
                  ? draft.backgroundOverlayOpacity
                  : 0.28,
            });
            return;
          }
        } catch {
          // fallback to original data URL
        }
        updateDraft({
          enabled: true,
          themePresetId: 'custom',
          backgroundImage: rawDataUrl,
          backgroundOverlayColor: draft.backgroundOverlayColor || '#0F172A',
          backgroundOverlayOpacity:
            typeof draft.backgroundOverlayOpacity === 'number'
              ? draft.backgroundOverlayOpacity
              : 0.28,
        });
      };
      img.onerror = () => {
        updateDraft({
          enabled: true,
          themePresetId: 'custom',
          backgroundImage: rawDataUrl,
          backgroundOverlayColor: draft.backgroundOverlayColor || '#0F172A',
          backgroundOverlayOpacity:
            typeof draft.backgroundOverlayOpacity === 'number'
              ? draft.backgroundOverlayOpacity
              : 0.28,
        });
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const bgPreview = draft.backgroundGradient || draft.backgroundColor || '#FFFFFF';
  const bgRgb = parseCssColorToRgb(bgPreview);
  const isDarkPreview = bgRgb ? getRelativeLuminance(bgRgb) < 0.36 : false;
  const headingCss = getFontFamilyCss(draft.headingFont);
  const bodyCss = getFontFamilyCss(draft.bodyFont);
  const primary = draft.primaryColor || draft.accentBarColor || '#0284C7';
  const secondary = draft.secondaryColor || primary;
  const headingCol = draft.headingColor || (isDarkPreview ? '#F8FAFC' : '#0F172A');
  const bodyCol = draft.bodyColor || (isDarkPreview ? '#CBD5E1' : '#475569');
  const cardBg = draft.cardBgColor || (isDarkPreview ? '#1E293B' : '#F8FAFC');
  const masterFg = draft.textColor || (isDarkPreview ? 'rgba(241,245,249,0.78)' : 'rgba(51,65,85,0.78)');
  const safeLogo = sanitizeSafeImageSrc(draft.logoSrc);
  const safeBgImage = sanitizeSafeImageSrc(draft.backgroundImage);
  const previewPatternStyle = getSlidePatternCss(draft.backgroundPattern, isDarkPreview);
  const showOverlayInPreview = draft.enabled && !(draft.hideOnFirstSlide && previewMode === 'cover');

  const projectLogos = useMemo(() => {
    const seen = new Set<string>();
    const items: { name: string; src: string }[] = [];
    for (const item of course.mediaLibrary ?? []) {
      if (item.kind === 'image' && item.src && !seen.has(item.src)) {
        seen.add(item.src);
        items.push({ name: item.name, src: item.src });
      }
    }
    return items.slice(0, 8);
  }, [course.mediaLibrary]);

  return (
    <div
      className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Slide Master & Tema Warna Global 1-Klik"
    >
      <div className="glass-modal-card rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0C4A6E] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <Stamp className="w-5 h-5 text-sky-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-display font-bold leading-tight truncate">
                Slide Master &amp; Tema Warna Global 1-Klik
              </h2>
              <p className="text-[11px] text-sky-100/85 truncate">
                Atur palet warna merek, font utama, logo header, dan footer sekali saja — otomatis seragam ke seluruh {course.slides.length} slide
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <label
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                isImportingPptxMaster
                  ? 'bg-amber-400/20 border-amber-300/40 text-amber-100 pointer-events-none'
                  : 'bg-amber-500/90 hover:bg-amber-400 border-amber-300/70 text-slate-950 shadow-xs'
              }`}
              title="Impor palet warna, font, latar, logo & footer langsung dari berkas PowerPoint (.pptx / .potx)"
            >
              {isImportingPptxMaster ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileUp className="w-3.5 h-3.5" />
              )}
              <span>{isImportingPptxMaster ? 'Membaca PPTX...' : 'Import Master PPTX'}</span>
              <input
                type="file"
                accept=".pptx,.potx"
                onChange={handleImportPptxMaster}
                className="hidden"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs font-semibold bg-white/10 hover:bg-white/15 px-2.5 py-1.5 rounded-lg border border-white/15 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.enabled}
                onChange={(e) => updateDraft({ enabled: e.target.checked })}
                className="w-3.5 h-3.5 accent-sky-400"
              />
              <span>Aktifkan Master</span>
            </label>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Slide Master"
              className="p-1.5 rounded-lg hover:bg-white/15 text-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body — 2 Columns */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left Column: Controls */}
          <div className="lg:col-span-7 flex flex-col min-h-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70">
            {/* Section Tabs */}
            <div className="px-4 pt-3 pb-2 bg-white border-b border-slate-200 flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setSectionTab('theme')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  sectionTab === 'theme'
                    ? 'bg-sky-50 text-[#0078B8] border border-sky-200 shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Palet Warna Merek</span>
              </button>
              <button
                type="button"
                onClick={() => setSectionTab('typography')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  sectionTab === 'typography'
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <ALargeSmall className="w-3.5 h-3.5" />
                <span>Huruf Utama</span>
              </button>
              <button
                type="button"
                onClick={() => setSectionTab('branding')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  sectionTab === 'branding'
                    ? 'bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Logo Header &amp; Footer</span>
              </button>
            </div>

            {/* Scrollable Tab Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* External PPTX Import Feedback Banner */}
              {pptxMasterError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="font-bold">Gagal Impor Slide Master PPTX</div>
                    <p className="text-[11px] mt-0.5">{pptxMasterError}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPptxMasterError(null)}
                    className="p-0.5 text-red-400 hover:text-red-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {pptxMasterResult && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold min-w-0">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">
                        Slide Master diimpor dari {pptxMasterResult.fileName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPptxMasterResult(null)}
                      aria-label="Tutup ringkasan impor"
                      className="p-0.5 text-emerald-600 hover:text-emerald-900"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-emerald-800">
                    <span>
                      Tema: <strong>{pptxMasterResult.themeName}</strong>
                    </span>
                    {pptxMasterResult.detectedMajorFont && (
                      <span>
                        Font: <strong>{pptxMasterResult.detectedMajorFont}</strong>
                        {pptxMasterResult.detectedMinorFont
                          ? ` / ${pptxMasterResult.detectedMinorFont}`
                          : ''}
                      </span>
                    )}
                    <span>
                      Logo: <strong>{pptxMasterResult.hasLogo ? 'Terdeteksi' : 'Tidak ada'}</strong>
                    </span>
                    {pptxMasterResult.hasFooter && (
                      <span>
                        Footer: <strong>Terdeteksi</strong>
                      </span>
                    )}
                  </div>
                  {pptxMasterResult.palettePreview.length > 0 && (
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <span className="text-[10.5px] text-emerald-700 font-medium">
                        Palet PPTX:
                      </span>
                      {pptxMasterResult.palettePreview.map((hex) => (
                        <span
                          key={hex}
                          title={hex}
                          className="w-4 h-4 rounded-xs border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <span className="text-[10.5px] text-emerald-700 ml-1">
                        — klik &ldquo;Terapkan ke Semua Slide&rdquo; di bawah untuk memasang ke semua slide.
                      </span>
                    </div>
                  )}
                </div>
              )}

              {sectionTab === 'theme' && (
                <>
                  {/* 1-Click Brand Presets */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div>
                        <h3 className="text-xs font-bold text-slate-800">
                          Paket Tema Merek Siap Pakai (1-Klik)
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Pilih preset, ambil dari slide aktif, atau impor langsung dari file PowerPoint (.pptx / .potx)
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <label
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 hover:bg-amber-100 text-[11px] font-semibold text-amber-900 transition-colors cursor-pointer"
                          title="Impor Slide Master dari berkas PowerPoint eksternal (.pptx atau .potx)"
                        >
                          <FileUp className="w-3.5 h-3.5 text-amber-700" />
                          <span>Impor PPTX</span>
                          <input
                            type="file"
                            accept=".pptx,.potx"
                            onChange={handleImportPptxMaster}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={handleExtractFromActiveSlide}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-sky-400 hover:bg-sky-50 text-[11px] font-semibold text-slate-700 transition-colors shrink-0"
                          title="Ambil warna utama & latar dari slide yang sedang dibuka"
                        >
                          <Pipette className="w-3.5 h-3.5 text-rose-600" />
                          <span>Ambil dari Slide Aktif</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {BRAND_MASTER_PRESETS.map((preset) => {
                        const isSelected = draft.themePresetId === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleSelectPreset(preset)}
                            className={`group rounded-xl border p-2 text-left transition-all bg-white ${
                              isSelected
                                ? 'border-[#0078B8] ring-2 ring-sky-200 shadow-sm'
                                : 'border-slate-200 hover:border-sky-300 hover:shadow-xs'
                            }`}
                          >
                            <div
                              className="h-11 rounded-lg border border-black/10 p-1.5 flex flex-col justify-between relative overflow-hidden"
                              style={{ background: preset.backgroundColor }}
                            >
                              <div
                                className="h-1 w-full rounded-full"
                                style={{ backgroundColor: preset.primaryColor }}
                              />
                              <div className="flex items-center justify-between">
                                <span
                                  className="text-[10px] font-bold leading-none"
                                  style={{
                                    color: preset.headingColor,
                                    fontFamily: getFontFamilyCss(preset.headingFont),
                                  }}
                                >
                                  Aa
                                </span>
                                <div className="flex items-center gap-0.5">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full border border-white/60"
                                    style={{ backgroundColor: preset.primaryColor }}
                                  />
                                  <span
                                    className="w-2.5 h-2.5 rounded-full border border-white/60"
                                    style={{ backgroundColor: preset.secondaryColor }}
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="mt-1.5 flex items-center justify-between gap-1">
                              <span className="text-[11px] font-bold text-slate-800 truncate">
                                {preset.name}
                              </span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-[#0078B8] shrink-0" />}
                            </div>
                            <p className="text-[9.5px] text-slate-500 line-clamp-1 mt-0.5">
                              {preset.tagline}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom Brand Colors */}
                  <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-3">
                    <h4 className="text-xs font-bold text-slate-800">
                      Kustomisasi Palet Warna Merek
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {[
                        {
                          label: 'Warna Utama (Tombol & Aksen)',
                          key: 'primaryColor' as const,
                          val: draft.primaryColor || '#0284C7',
                          syncAccent: true,
                        },
                        {
                          label: 'Warna Sekunder (Garis & Marker)',
                          key: 'secondaryColor' as const,
                          val: draft.secondaryColor || '#0EA5E9',
                        },
                        {
                          label: 'Warna Judul (Heading)',
                          key: 'headingColor' as const,
                          val: draft.headingColor || '#0F172A',
                        },
                        {
                          label: 'Warna Teks Isi (Body)',
                          key: 'bodyColor' as const,
                          val: draft.bodyColor || '#475569',
                        },
                        {
                          label: 'Warna Kartu / Callout',
                          key: 'cardBgColor' as const,
                          val: draft.cardBgColor || '#F8FAFC',
                        },
                        {
                          label: 'Warna Teks Header/Footer',
                          key: 'textColor' as const,
                          val: draft.textColor || '#64748B',
                        },
                      ].map((item) => (
                        <label
                          key={item.key}
                          className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:border-sky-300 bg-slate-50/70 cursor-pointer"
                        >
                          <input
                            type="color"
                            value={item.val.startsWith('#') ? item.val : '#0284C7'}
                            onChange={(e) =>
                              updateDraft({
                                themePresetId: 'custom',
                                [item.key]: e.target.value,
                                ...(item.syncAccent ? { accentBarColor: e.target.value } : {}),
                              })
                            }
                            className="w-7 h-7 rounded cursor-pointer border border-slate-300 bg-white p-0.5 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-[10.5px] font-semibold text-slate-700 leading-tight truncate">
                              {item.label}
                            </div>
                            <div className="text-[10px] font-mono text-slate-500 uppercase">
                              {item.val}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>

                    {/* Slide Background Picker + Gradients */}
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-700">
                          Latar Default Semua Slide (Solid / Gradien)
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 cursor-pointer">
                          <span>Solid:</span>
                          <input
                            type="color"
                            value={
                              (draft.backgroundColor || '#FFFFFF').startsWith('#')
                                ? draft.backgroundColor
                                : '#FFFFFF'
                            }
                            onChange={(e) =>
                              updateDraft({
                                themePresetId: 'custom',
                                backgroundColor: e.target.value,
                              })
                            }
                            className="w-6 h-6 rounded border border-slate-300 cursor-pointer"
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {GRADIENT_BG_SHORTCUTS.map((bg) => {
                          const active = !draft.backgroundImage && (draft.backgroundGradient || draft.backgroundColor) === bg.value;
                          return (
                            <button
                              key={bg.label}
                              type="button"
                              onClick={() => {
                                const rgb = parseCssColorToRgb(bg.value);
                                const dark = rgb ? getRelativeLuminance(rgb) < 0.36 : false;
                                updateDraft({
                                  themePresetId: 'custom',
                                  backgroundColor: bg.value,
                                  backgroundGradient: bg.value.includes('gradient') ? bg.value : undefined,
                                  backgroundImage: '',
                                  headingColor: dark ? '#F8FAFC' : '#0F172A',
                                  bodyColor: dark ? '#CBD5E1' : '#475569',
                                  cardBgColor: dark ? '#1E293B' : '#F8FAFC',
                                  textColor: dark ? '#CBD5E1' : '#64748B',
                                });
                              }}
                              className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[10.5px] font-medium transition-colors ${
                                active
                                  ? 'border-[#0078B8] bg-sky-50 text-[#0078B8] font-semibold'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-xs border border-slate-300 shrink-0"
                                style={{ background: bg.value }}
                              />
                              <span>{bg.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom Background Image Upload for Slide Master */}
                      <div className="pt-2.5 mt-1 border-t border-slate-100 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-bold text-slate-800 block">
                              Gambar Latar Kustom (Otomatis Fit 16:9)
                            </span>
                            <span className="text-[10px] text-slate-500">
                              Impor foto/desain latar — otomatis menyesuaikan rasio kanvas secara proporsional tanpa merusak konten.
                            </span>
                          </div>
                          {safeBgImage && (
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft({
                                  backgroundImage: '',
                                  backgroundOverlayOpacity: 0,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10.5px] font-semibold shrink-0"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Hapus Gambar</span>
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5">
                          <label
                            data-testid="slide-master-bg-upload"
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed border-sky-300 bg-sky-50/50 hover:bg-sky-50 hover:border-[#0078B8] cursor-pointer text-[11px] font-semibold text-[#0369A1] transition-colors"
                          >
                            <Upload className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {safeBgImage
                                ? 'Ganti Gambar Latar Slide Master...'
                                : 'Unggah / Impor Gambar Latar (JPG, PNG, WebP)'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleUploadBackgroundImage}
                              className="hidden"
                            />
                          </label>
                          {safeBgImage && (
                            <div className="w-20 aspect-video rounded-lg overflow-hidden border border-slate-300 bg-slate-100 relative shrink-0 shadow-2xs">
                              <img
                                src={safeBgImage}
                                alt="Preview latar kustom"
                                className="w-full h-full object-cover object-center"
                              />
                              {(draft.backgroundOverlayOpacity ?? 0) > 0 && (
                                <div
                                  className="absolute inset-0"
                                  style={{
                                    backgroundColor: draft.backgroundOverlayColor || '#0F172A',
                                    opacity: draft.backgroundOverlayOpacity ?? 0.25,
                                  }}
                                />
                              )}
                            </div>
                          )}
                        </div>

                        {safeBgImage && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 bg-slate-50 rounded-lg p-2.5 border border-slate-200">
                            <div>
                              <div className="flex items-center justify-between text-[10.5px] font-semibold text-slate-700 mb-1">
                                <span>Lapisan Keterbacaan (Overlay)</span>
                                <span className="font-mono text-[#0078B8]">
                                  {Math.round((draft.backgroundOverlayOpacity ?? 0.25) * 100)}%
                                </span>
                              </div>
                              <input
                                type="range"
                                min={0}
                                max={75}
                                step={5}
                                value={Math.round((draft.backgroundOverlayOpacity ?? 0.25) * 100)}
                                onChange={(e) =>
                                  updateDraft({
                                    backgroundOverlayOpacity: Number(e.target.value) / 100,
                                  })
                                }
                                className="w-full accent-[#0078B8] h-1.5 cursor-pointer"
                              />
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10.5px] font-semibold text-slate-700">
                                Nuansa Overlay:
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft({
                                      backgroundOverlayColor: '#0F172A',
                                      headingColor: '#F8FAFC',
                                      bodyColor: '#E2E8F0',
                                      textColor: '#E2E8F0',
                                    })
                                  }
                                  className={`px-2 py-1 rounded text-[10px] font-semibold border ${
                                    (draft.backgroundOverlayColor || '#0F172A') === '#0F172A'
                                      ? 'bg-slate-900 text-white border-slate-900'
                                      : 'bg-white text-slate-700 border-slate-300'
                                  }`}
                                >
                                  Gelap
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft({
                                      backgroundOverlayColor: '#FFFFFF',
                                      headingColor: '#0F172A',
                                      bodyColor: '#334155',
                                      textColor: '#475569',
                                    })
                                  }
                                  className={`px-2 py-1 rounded text-[10px] font-semibold border ${
                                    draft.backgroundOverlayColor === '#FFFFFF'
                                      ? 'bg-sky-100 text-sky-900 border-sky-400'
                                      : 'bg-white text-slate-700 border-slate-300'
                                  }`}
                                >
                                  Terang
                                </button>
                                <input
                                  type="color"
                                  value={draft.backgroundOverlayColor || '#0F172A'}
                                  onChange={(e) =>
                                    updateDraft({ backgroundOverlayColor: e.target.value })
                                  }
                                  title="Warna overlay kustom"
                                  className="w-6 h-6 rounded border border-slate-300 cursor-pointer bg-white"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {sectionTab === 'typography' && (
                <>
                  {/* Curated Font Pairings */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-slate-800">
                      Kombinasi Huruf Kurasi (1-Klik)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {THEME_FONT_PAIRINGS.map((pair) => {
                        const active =
                          draft.headingFont === pair.headingFont &&
                          draft.bodyFont === pair.bodyFont;
                        return (
                          <button
                            key={pair.id}
                            type="button"
                            onClick={() =>
                              updateDraft({
                                headingFont: pair.headingFont,
                                bodyFont: pair.bodyFont,
                              })
                            }
                            className={`p-3 rounded-xl border text-left bg-white transition-all ${
                              active
                                ? 'border-indigo-500 ring-2 ring-indigo-100 shadow-xs'
                                : 'border-slate-200 hover:border-indigo-300'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="text-sm font-bold text-slate-900"
                                style={{ fontFamily: getFontFamilyCss(pair.headingFont) }}
                              >
                                {pair.name}
                              </span>
                              {active && <Check className="w-4 h-4 text-indigo-600 shrink-0" />}
                            </div>
                            <p
                              className="text-[11px] text-slate-500 mt-0.5"
                              style={{ fontFamily: getFontFamilyCss(pair.bodyFont) }}
                            >
                              {pair.description}
                            </p>
                            <div className="mt-1.5 text-[10px] font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded inline-block">
                              {pair.headingLabel} + {pair.bodyLabel}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom Font Selectors */}
                  <div className="bg-white rounded-xl border border-slate-200 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Jenis Huruf Judul &amp; Tombol
                      </label>
                      <select
                        value={draft.headingFont || 'display'}
                        onChange={(e) =>
                          updateDraft({ headingFont: e.target.value as ElementFontFamily })
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white font-medium"
                      >
                        {FONT_FAMILY_OPTIONS.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Jenis Huruf Teks Isi &amp; Kartu
                      </label>
                      <select
                        value={draft.bodyFont || 'sans'}
                        onChange={(e) =>
                          updateDraft({ bodyFont: e.target.value as ElementFontFamily })
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white font-medium"
                      >
                        {FONT_FAMILY_OPTIONS.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {sectionTab === 'branding' && (
                <>
                  {/* Logo Header */}
                  <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-800">
                        Logo Perusahaan / Lembaga
                      </h3>
                      {draft.logoSrc && (
                        <button
                          type="button"
                          onClick={() => updateDraft({ logoSrc: '' })}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Hapus Logo</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <label className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-sky-50 hover:border-sky-400 cursor-pointer text-xs font-semibold text-slate-700 transition-colors">
                        <Upload className="w-4 h-4 text-[#0078B8]" />
                        <span>{draft.logoSrc ? 'Ganti Logo (PNG / SVG)' : 'Unggah Logo (PNG Transparan / SVG)'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleUploadLogo}
                        />
                      </label>
                      {safeLogo && (
                        <div className="h-11 px-2.5 rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0">
                          <img
                            src={safeLogo}
                            alt="Preview Logo"
                            className="max-h-9 max-w-[96px] object-contain"
                          />
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5 pt-1">
                      <div>
                        <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                          Snap Cepat ke Sudut (atau seret bebas di pratinjau kanan)
                        </label>
                        <div className="grid grid-cols-4 gap-1.5">
                          {(
                            [
                              { id: 'top-left', label: 'Kiri Atas' },
                              { id: 'top-right', label: 'Kanan Atas' },
                              { id: 'bottom-left', label: 'Kiri Bawah' },
                              { id: 'bottom-right', label: 'Kanan Bawah' },
                            ] as const
                          ).map((pos) => (
                            <button
                              key={pos.id}
                              type="button"
                              onClick={() => {
                                const snap = computeMasterLogoSnapPosition(
                                  pos.id,
                                  resolvedLogoRect.width,
                                  resolvedLogoRect.height
                                );
                                updateDraft({
                                  enabled: true,
                                  logoPosition: pos.id,
                                  logoX: snap.x,
                                  logoY: snap.y,
                                  logoWidth: resolvedLogoRect.width,
                                  logoHeight: resolvedLogoRect.height,
                                });
                              }}
                              className={`px-2 py-1.5 rounded-lg border text-[10.5px] font-semibold transition-colors ${
                                draft.logoPosition === pos.id
                                  ? 'border-[#0078B8] bg-sky-50 text-[#0078B8]'
                                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              {pos.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                            Posisi X
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={936}
                            value={resolvedLogoRect.x}
                            onChange={(e) => {
                              const next = clampMasterLogoRect({
                                ...resolvedLogoRect,
                                x: Number(e.target.value) || 0,
                              });
                              updateDraft({
                                enabled: true,
                                logoX: next.x,
                                logoY: next.y,
                                logoWidth: next.width,
                                logoHeight: next.height,
                              });
                            }}
                            className="w-full px-2 py-1 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                            Posisi Y
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={524}
                            value={resolvedLogoRect.y}
                            onChange={(e) => {
                              const next = clampMasterLogoRect({
                                ...resolvedLogoRect,
                                y: Number(e.target.value) || 0,
                              });
                              updateDraft({
                                enabled: true,
                                logoX: next.x,
                                logoY: next.y,
                                logoWidth: next.width,
                                logoHeight: next.height,
                              });
                            }}
                            className="w-full px-2 py-1 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                            Lebar (px)
                          </label>
                          <input
                            type="number"
                            min={24}
                            max={768}
                            value={resolvedLogoRect.width}
                            onChange={(e) => {
                              const next = clampMasterLogoRect({
                                ...resolvedLogoRect,
                                width: Number(e.target.value) || 24,
                              });
                              updateDraft({
                                enabled: true,
                                logoX: next.x,
                                logoY: next.y,
                                logoWidth: next.width,
                                logoHeight: next.height,
                              });
                            }}
                            className="w-full px-2 py-1 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                            Tinggi (px)
                          </label>
                          <input
                            type="number"
                            min={16}
                            max={378}
                            value={resolvedLogoRect.height}
                            onChange={(e) => {
                              const next = clampMasterLogoRect({
                                ...resolvedLogoRect,
                                height: Number(e.target.value) || 16,
                              });
                              updateDraft({
                                enabled: true,
                                logoX: next.x,
                                logoY: next.y,
                                logoWidth: next.width,
                                logoHeight: next.height,
                              });
                            }}
                            className="w-full px-2 py-1 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Header Brand Label & Header Bar */}
                  <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
                    <h3 className="text-xs font-bold text-slate-800">
                      Header &amp; Garis Aksen Merek
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                          Teks Header / Nama Modul (Opsional)
                        </label>
                        <input
                          type="text"
                          value={draft.brandName ?? ''}
                          onChange={(e) =>
                            updateDraft({ enabled: true, brandName: e.target.value })
                          }
                          placeholder="Contoh: Akademi K3 · Modul 01"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                          Garis Aksen (Accent Bar)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <select
                            value={draft.accentBarPosition}
                            onChange={(e) =>
                              updateDraft({
                                enabled: true,
                                accentBarPosition: e.target
                                  .value as SlideMasterConfig['accentBarPosition'],
                              })
                            }
                            className="flex-1 px-2 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                          >
                            <option value="top">Garis Atas</option>
                            <option value="bottom">Garis Bawah</option>
                            <option value="none">Tanpa Garis</option>
                          </select>
                          <input
                            type="color"
                            value={draft.accentBarColor || primary}
                            onChange={(e) =>
                              updateDraft({ enabled: true, accentBarColor: e.target.value })
                            }
                            title="Warna garis aksen"
                            className="w-8 h-8 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white shrink-0"
                          />
                        </div>
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-0.5">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.headerBarEnabled)}
                        onChange={(e) =>
                          updateDraft({ enabled: true, headerBarEnabled: e.target.checked })
                        }
                        className="accent-[#0078B8]"
                      />
                      <span>Tampilkan pita latar halus di area Header (atas slide)</span>
                    </label>
                  </div>

                  {/* Footer & Rules */}
                  <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
                    <h3 className="text-xs font-bold text-slate-800">
                      Footer &amp; Penomoran Slide
                    </h3>
                    <div>
                      <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                        Teks Footer (Departemen / Hak Cipta)
                      </label>
                      <input
                        type="text"
                        value={draft.footerText}
                        onChange={(e) =>
                          updateDraft({ enabled: true, footerText: e.target.value })
                        }
                        placeholder="Contoh: Divisi Learning & Development · Rahasia Internal"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.showSlideNumber}
                          onChange={(e) =>
                            updateDraft({ enabled: true, showSlideNumber: e.target.checked })
                          }
                          className="accent-[#0078B8]"
                        />
                        <span>Tampilkan Nomor Slide (1 / {course.slides.length})</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.hideOnFirstSlide)}
                          onChange={(e) => updateDraft({ hideOnFirstSlide: e.target.checked })}
                          className="accent-[#0078B8]"
                        />
                        <span>Sembunyikan Master di Cover (Slide 1)</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer sm:col-span-2">
                        <input
                          type="checkbox"
                          checked={draft.autoApplyToNewSlides !== false}
                          onChange={(e) =>
                            updateDraft({ autoApplyToNewSlides: e.target.checked })
                          }
                          className="accent-[#0078B8]"
                        />
                        <span>Otomatis ikuti tema warna &amp; font ini saat menambah slide baru</span>
                      </label>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Column: Live 16:9 Mini Preview + Scope Controls */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-slate-100/90 p-4 gap-3 overflow-y-auto">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#0078B8]" />
                  <span>Pratinjau Langsung (16:9)</span>
                </span>
                <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5 text-[10.5px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('content')}
                    className={`px-2 py-0.5 rounded-md transition-colors ${
                      previewMode === 'content'
                        ? 'bg-[#0078B8] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Slide Isi (2/{course.slides.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('cover')}
                    className={`px-2 py-0.5 rounded-md transition-colors ${
                      previewMode === 'cover'
                        ? 'bg-[#0078B8] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Slide Cover (1)
                  </button>
                </div>
              </div>

              {/* 16:9 Live Preview Stage */}
              <div
                ref={previewStageRef}
                data-testid="master-preview-stage"
                className="relative w-full aspect-video rounded-xl overflow-hidden shadow-md border border-slate-300 select-none"
                style={{ background: bgPreview }}
              >
                {/* Custom Slide Master Background Image (proportional 16:9 cover) */}
                {safeBgImage && (
                  <img
                    src={safeBgImage}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none z-0"
                  />
                )}

                {/* Readability overlay over custom image */}
                {safeBgImage && (draft.backgroundOverlayOpacity ?? 0) > 0 && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none z-0"
                    style={{
                      backgroundColor: draft.backgroundOverlayColor || '#0F172A',
                      opacity: Math.max(0, Math.min(0.85, draft.backgroundOverlayOpacity ?? 0.25)),
                    }}
                  />
                )}

                {/* Slide Master Pattern Preview */}
                {previewPatternStyle && !safeBgImage && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none z-0"
                    style={previewPatternStyle}
                  />
                )}

                {/* Header strip */}
                {showOverlayInPreview && draft.headerBarEnabled && (
                  <div
                    className="absolute top-0 left-0 right-0 h-9 border-b z-10 pointer-events-none"
                    style={{
                      backgroundColor: isDarkPreview
                        ? 'rgba(15,23,42,0.52)'
                        : 'rgba(255,255,255,0.78)',
                      borderColor: isDarkPreview
                        ? 'rgba(255,255,255,0.12)'
                        : 'rgba(15,23,42,0.08)',
                    }}
                  />
                )}

                {/* Accent Bar */}
                {showOverlayInPreview && draft.accentBarPosition !== 'none' && (
                  <div
                    className={`absolute left-0 right-0 h-1.5 z-10 pointer-events-none ${
                      draft.accentBarPosition === 'top' ? 'top-0' : 'bottom-0'
                    }`}
                    style={{ backgroundColor: draft.accentBarColor || primary }}
                  />
                )}

                {/* Header Brand Name */}
                {showOverlayInPreview && draft.brandName && (
                  <div
                    style={{ color: masterFg, fontFamily: headingCss }}
                    className={`absolute top-2.5 text-[9.5px] font-bold tracking-wide uppercase truncate max-w-[55%] z-10 pointer-events-none ${
                      draft.logoPosition === 'top-left' ? 'right-3.5 text-right' : 'left-3.5 text-left'
                    }`}
                  >
                    {draft.brandName}
                  </div>
                )}

                {/* Interactive Draggable & Resizable Master Logo (1:1 with 960x540 stage) */}
                {showOverlayInPreview && safeLogo && (
                  <div
                    data-testid="master-logo-draggable"
                    onPointerDown={(e) => startLogoTransform(e, 'move')}
                    title="Seret untuk memindah posisi logo · Tarik titik sudut untuk mengubah ukuran (tahan Shift untuk ubah bebas)"
                    style={{
                      left: `${(resolvedLogoRect.x / 960) * 100}%`,
                      top: `${(resolvedLogoRect.y / 540) * 100}%`,
                      width: `${(resolvedLogoRect.width / 960) * 100}%`,
                      height: `${(resolvedLogoRect.height / 540) * 100}%`,
                    }}
                    className={`absolute z-30 group rounded border-[1.5px] transition-shadow ${
                      logoDragMode
                        ? 'border-[#0284C7] ring-2 ring-sky-400/40 cursor-grabbing bg-sky-500/10'
                        : 'border-sky-500/80 hover:border-[#0284C7] hover:bg-sky-500/10 cursor-grab'
                    }`}
                  >
                    <img
                      src={safeLogo}
                      alt="Logo"
                      draggable={false}
                      className="w-full h-full object-contain pointer-events-none select-none"
                    />
                    <span className="pointer-events-none absolute -top-5 left-0 px-1.5 py-0.5 rounded bg-slate-900/90 text-white text-[9px] font-mono whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow">
                      {resolvedLogoRect.width}×{resolvedLogoRect.height}px
                    </span>
                    {(
                      [
                        { dir: 'nw', pos: '-top-1.5 -left-1.5 cursor-nwse-resize' },
                        { dir: 'ne', pos: '-top-1.5 -right-1.5 cursor-nesw-resize' },
                        { dir: 'sw', pos: '-bottom-1.5 -left-1.5 cursor-nesw-resize' },
                        { dir: 'se', pos: '-bottom-1.5 -right-1.5 cursor-nwse-resize' },
                      ] as const
                    ).map((h) => (
                      <div
                        key={h.dir}
                        data-testid={`master-logo-resize-${h.dir}`}
                        onPointerDown={(e) => startLogoTransform(e, h.dir)}
                        className={`absolute ${h.pos} w-3 h-3 rounded-full bg-white border-2 border-[#0284C7] shadow-sm hover:scale-125 transition-transform`}
                      />
                    ))}
                  </div>
                )}

                {/* Simulated Slide Content */}
                <div className="absolute inset-0 px-5 py-9 flex flex-col justify-center gap-2 z-10">
                  <span
                    className="text-[8.5px] font-bold uppercase tracking-wider"
                    style={{ color: primary, fontFamily: bodyCss }}
                  >
                    {previewMode === 'cover' ? 'MODUL PELATIHAN INTERAKTIF' : 'POIN MATERI UTAMA'}
                  </span>
                  <div
                    className="text-sm sm:text-base font-bold leading-snug max-w-[82%]"
                    style={{ color: headingCol, fontFamily: headingCss }}
                  >
                    {previewMode === 'cover'
                      ? course.title || 'Judul Kursus E-Learning'
                      : 'Konsistensi Brand di Seluruh Slide'}
                  </div>
                  <p
                    className="text-[10px] leading-relaxed max-w-[78%]"
                    style={{ color: bodyCol, fontFamily: bodyCss }}
                  >
                    Warna tombol, kartu informasi, tipografi, serta header dan footer otomatis selaras di setiap halaman.
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="px-2.5 py-1 rounded-md text-[9.5px] font-bold shadow-2xs"
                      style={{
                        backgroundColor: primary,
                        color: '#FFFFFF',
                        fontFamily: headingCss,
                      }}
                    >
                      Mulai Modul
                    </span>
                    <span
                      className="px-2.5 py-1 rounded-md text-[9px] font-medium border"
                      style={{
                        backgroundColor: cardBg,
                        borderColor: secondary,
                        color: headingCol,
                        fontFamily: bodyCss,
                      }}
                    >
                      Kartu Informasi
                    </span>
                  </div>
                </div>

                {/* Footer & Slide Number */}
                {showOverlayInPreview && (draft.footerText || draft.showSlideNumber) && (
                  <div
                    style={{ color: masterFg, fontFamily: bodyCss }}
                    className="absolute bottom-1.5 left-3.5 right-3.5 flex items-center justify-between text-[8.5px] font-medium z-10"
                  >
                    <span className="truncate max-w-[72%]">{draft.footerText}</span>
                    {draft.showSlideNumber && (
                      <span className="font-mono font-semibold">
                        {previewMode === 'cover' ? 1 : Math.min(2, course.slides.length)} /{' '}
                        {course.slides.length}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* 1-Click Apply Scope Checklist */}
              <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#0078B8]" />
                    <span>Cakupan Terapkan 1-Klik ({course.slides.length} Slide)</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setDraft({ ...DEFAULT_SLIDE_MASTER, enabled: true })}
                    title="Reset pengaturan ke bawaan"
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 hover:text-slate-800"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="space-y-1.5 text-[11px] text-slate-700">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={applyColors}
                      onChange={(e) => setApplyColors(e.target.checked)}
                      className="accent-[#0078B8]"
                    />
                    <span>Terapkan palet warna merek ke judul, teks, tombol, shape &amp; ikon</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={applyBackground}
                      onChange={(e) => setApplyBackground(e.target.checked)}
                      className="accent-[#0078B8]"
                    />
                    <span>Terapkan latar belakang default ke semua slide</span>
                  </label>
                  {applyBackground && (
                    <label className="flex items-center gap-2 cursor-pointer pl-5 text-[10.5px] text-slate-600">
                      <input
                        type="checkbox"
                        checked={preserveCoverBackground}
                        onChange={(e) => setPreserveCoverBackground(e.target.checked)}
                        className="accent-[#0078B8]"
                      />
                      <span>Pertahankan latar khusus Slide 1 (Cover)</span>
                    </label>
                  )}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={applyFonts}
                      onChange={(e) => setApplyFonts(e.target.checked)}
                      className="accent-[#0078B8]"
                    />
                    <span>Terapkan jenis huruf judul &amp; isi ke seluruh slide</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={syncQuizTheme}
                      onChange={(e) => setSyncQuizTheme(e.target.checked)}
                      className="accent-[#0078B8]"
                    />
                    <span>Selaraskan tampilan kartu &amp; tombol kuis otomatis</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                data-testid="apply-global-slide-master-btn"
                onClick={() => {
                  onApplyGlobalMaster(
                    { ...draft, enabled: draft.enabled },
                    {
                      applyColors,
                      applyBackground,
                      applyFonts,
                      syncQuizTheme,
                      preserveCoverBackground,
                    }
                  );
                  onClose();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0078B8] to-[#0284C7] hover:from-[#0369A1] hover:to-[#0078B8] text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Wand2 className="w-4 h-4" />
                <span>Terapkan ke Semua {course.slides.length} Slide (1-Klik)</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSaveMasterOverlayOnly(draft);
                    onClose();
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold text-[11px] transition-colors"
                >
                  Simpan Logo &amp; Footer Saja
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="py-2 px-3 rounded-xl bg-transparent hover:bg-slate-200/70 text-slate-600 font-semibold text-[11px] transition-colors"
                >
                  Batal
                </button>
              </div>
              <p className="text-[10px] text-slate-500 text-center">
                Semua perubahan bisa dibatalkan seketika dengan <strong>Ctrl+Z (Undo)</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
