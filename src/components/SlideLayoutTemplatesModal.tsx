import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  LayoutTemplate,
  Moon,
  Palette,
  Plus,
  Replace,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { Course, Slide } from '../types/course';
import {
  resolveActiveThemeTokens,
  SLIDE_LAYOUT_TEMPLATES,
  SlideLayoutCategory,
  SlideLayoutTemplate,
  SlideLayoutThemeTokens,
} from '../utils/slideLayoutTemplates';
import {
  getFontFamilyCss,
  getSlidePatternCss,
  getSlideThemeDecorDataUri,
} from '../data/designSystem';

interface SlideLayoutTemplatesModalProps {
  course: Course;
  activeSlide?: Slide;
  onClose: () => void;
  onInsertSlideFromTemplate: (layoutId: string) => void;
  onApplyTemplateToActiveSlide: (layoutId: string) => void;
}

type PreviewThemeMode = 'active' | 'light' | 'dark';

const CATEGORIES: ('Semua' | SlideLayoutCategory)[] = [
  'Semua',
  'Pembuka',
  'Konten',
  'Proses',
  'Penutup',
];

/**
 * Pixel-exact responsive 16:9 miniature renderer using ResizeObserver
 * so 960x540 layouts never clip or leave side margins at any card width,
 * complete with active background gradient, pattern, and architectural vector decor.
 */
const LayoutLiveStagePreview: React.FC<{
  template: SlideLayoutTemplate;
  theme: SlideLayoutThemeTokens;
  className?: string;
}> = React.memo(({ template, theme, className = '' }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.28);
  const previewElements = useMemo(() => template.buildElements(theme), [template, theme]);

  const patternStyle = useMemo(
    () => getSlidePatternCss(theme.backgroundPattern, Boolean(theme.isDark)),
    [theme.backgroundPattern, theme.isDark]
  );

  const decorUri = useMemo(
    () =>
      getSlideThemeDecorDataUri(
        theme.themeDecor,
        theme.primaryColor,
        theme.secondaryColor,
        Boolean(theme.isDark)
      ),
    [theme.themeDecor, theme.primaryColor, theme.secondaryColor, theme.isDark]
  );

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / 960);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={hostRef}
      className={`relative w-full aspect-video rounded-xl overflow-hidden border shadow-2xs select-none ${
        theme.isDark ? 'border-slate-700/80' : 'border-slate-200/90'
      } ${className}`}
      style={{ background: theme.backgroundGradient || theme.backgroundColor }}
    >
      {/* Background Pattern Layer */}
      {theme.backgroundPattern && theme.backgroundPattern !== 'none' && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={patternStyle}
        />
      )}

      {/* Architectural Vector Decor Layer */}
      {decorUri && (
        <img
          src={decorUri}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-85"
        />
      )}

      {/* Scaled 960x540 Element Stage */}
      <div
        className="relative z-10 origin-top-left pointer-events-none"
        style={{
          width: 960,
          height: 540,
          transform: `scale(${scale})`,
        }}
      >
        {previewElements.map((el) => {
          const isCircle = el.shapeVariant === 'circle';
          const isArrow = el.shapeVariant === 'arrow-right';
          return (
            <div
              key={el.id}
              style={{
                position: 'absolute',
                left: el.x,
                top: el.y,
                width: el.width,
                height: el.height,
                backgroundColor: isArrow ? 'transparent' : el.bgColor,
                color: el.textColor,
                opacity: el.opacity ?? 1,
                borderRadius: isCircle ? '9999px' : el.borderRadius ?? 0,
                border:
                  el.borderWidth && el.borderColor
                    ? `${el.borderWidth}px solid ${el.borderColor}`
                    : undefined,
                boxShadow:
                  el.shadow === 'lg'
                    ? '0 14px 32px rgba(15, 23, 42, 0.16)'
                    : el.shadow === 'md'
                    ? '0 8px 20px rgba(15, 23, 42, 0.10)'
                    : el.shadow === 'sm'
                    ? '0 2px 8px rgba(15, 23, 42, 0.06)'
                    : undefined,
                fontFamily: el.fontFamily ? getFontFamilyCss(el.fontFamily) : undefined,
                fontSize: el.fontSize,
                fontWeight: el.fontWeight,
                textAlign: el.textAlign,
                display: 'flex',
                alignItems: el.type === 'text' ? 'flex-start' : 'center',
                justifyContent:
                  el.textAlign === 'center'
                    ? 'center'
                    : el.textAlign === 'right'
                    ? 'flex-end'
                    : 'flex-start',
                padding:
                  el.padding !== undefined
                    ? `${el.padding}px`
                    : el.type === 'shape' && el.text
                    ? '10px 14px'
                    : el.type === 'button'
                    ? '0 14px'
                    : 0,
                lineHeight: 1.26,
                whiteSpace: 'pre-line',
                overflow: 'hidden',
              }}
            >
              {isArrow ? (
                <svg
                  viewBox="0 0 24 24"
                  className="w-full h-full"
                  fill={el.bgColor || theme.primaryColor}
                >
                  <path d="M5 11h10.17l-3.58-3.59L13 6l6 6-6 6-1.41-1.41L15.17 13H5v-2z" />
                </svg>
              ) : (
                el.text
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

LayoutLiveStagePreview.displayName = 'LayoutLiveStagePreview';

export const SlideLayoutTemplatesModal: React.FC<SlideLayoutTemplatesModalProps> = ({
  course,
  activeSlide,
  onClose,
  onInsertSlideFromTemplate,
  onApplyTemplateToActiveSlide,
}) => {
  const [category, setCategory] = useState<'Semua' | SlideLayoutCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewMode, setPreviewMode] = useState<PreviewThemeMode>('active');
  const [previewTemplate, setPreviewTemplate] = useState<SlideLayoutTemplate | null>(null);

  const previewTemplateRef = useRef<SlideLayoutTemplate | null>(null);
  previewTemplateRef.current = previewTemplate;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (previewTemplateRef.current) {
          setPreviewTemplate(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [onClose]);

  const activeThemeTokens = useMemo(
    () => resolveActiveThemeTokens(course, activeSlide),
    [course, activeSlide]
  );

  // Preview theme lets editors inspect every layout in Active Theme, Crisp Studio Light, or Obsidian Dark
  const displayThemeTokens = useMemo<SlideLayoutThemeTokens>(() => {
    if (previewMode === 'light') {
      return {
        ...activeThemeTokens,
        backgroundColor: '#FFFFFF',
        backgroundGradient: 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFC 62%, #EFF6FF 100%)',
        backgroundPattern: 'grid',
        themeDecor: 'none',
        headingColor: '#0F172A',
        bodyColor: '#475569',
        cardBgColor: '#FFFFFF',
        isDark: false,
      };
    }
    if (previewMode === 'dark') {
      return {
        ...activeThemeTokens,
        backgroundColor: '#090D16',
        backgroundGradient:
          'radial-gradient(circle at 86% 14%, rgba(56,189,248,0.22) 0%, transparent 45%), linear-gradient(145deg, #090D16 0%, #111827 55%, #0F172A 100%)',
        backgroundPattern: 'dots',
        themeDecor: 'none',
        headingColor: '#F8FAFC',
        bodyColor: '#CBD5E1',
        cardBgColor: '#131C2E',
        isDark: true,
      };
    }
    // Enhance plain white default active theme slightly in preview so cards feel editorial & dimensional
    if (
      !activeThemeTokens.backgroundGradient &&
      activeThemeTokens.backgroundColor.toLowerCase() === '#ffffff' &&
      (!activeThemeTokens.themeDecor || activeThemeTokens.themeDecor === 'none')
    ) {
      return {
        ...activeThemeTokens,
        backgroundGradient: 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFC 68%, #F1F5F9 100%)',
      };
    }
    return activeThemeTokens;
  }, [activeThemeTokens, previewMode]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: SLIDE_LAYOUT_TEMPLATES.length };
    for (const tpl of SLIDE_LAYOUT_TEMPLATES) {
      counts[tpl.category] = (counts[tpl.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SLIDE_LAYOUT_TEMPLATES.filter((t) => {
      const catOk = category === 'Semua' || t.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery]);

  const canApplyToActive = Boolean(activeSlide && !activeSlide.quiz);

  return (
    <div
      className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Galeri Template Tata Letak Slide"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[90vh] glass-modal-card rounded-2xl overflow-hidden flex flex-col text-slate-800 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Frosted Obsidian Studio Header */}
        <div className="px-6 py-4 glass-modal-header text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-md shadow-sky-500/25 shrink-0">
              <LayoutTemplate className="w-4.5 h-4.5 text-white" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base leading-tight truncate tracking-tight">
                Studio Template Tata Letak Slide
              </h2>
              <p className="text-[11.5px] text-slate-300 truncate mt-0.5">
                {SLIDE_LAYOUT_TEMPLATES.length} tata letak editorial, Bento modular & infografis KPI · Otomatis mengikuti warna & font tema aktif
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup galeri template slide"
            className="p-2 rounded-xl text-slate-300 hover:bg-white/15 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter, Preview Theme Mode & Search Toolbar */}
        <div className="px-6 py-3 border-b border-slate-200/75 bg-white/65 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900/[0.06] border border-white/85 overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  category === cat
                    ? 'bg-white text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <span>{cat}</span>
                <span className="text-[10px] font-mono tabular-nums text-slate-400">
                  {categoryCounts[cat] ?? 0}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap justify-end">
            {/* Preview Surface Switcher */}
            <div
              className="flex items-center gap-0.5 p-1 rounded-xl bg-slate-900/[0.06] border border-white/85"
              role="group"
              aria-label="Mode tampilan pratinjau"
            >
              <button
                type="button"
                onClick={() => setPreviewMode('active')}
                title="Pratinjau memakai warna tema slide aktif"
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-all whitespace-nowrap shrink-0 ${
                  previewMode === 'active'
                    ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Palette className="w-3 h-3 text-sky-600" />
                <span>Tema Aktif</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('light')}
                title="Pratinjau pada kanvas terang"
                className={`px-2 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-all whitespace-nowrap shrink-0 ${
                  previewMode === 'light'
                    ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sun className="w-3 h-3 text-amber-500" />
                <span>Terang</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('dark')}
                title="Pratinjau pada kanvas gelap"
                className={`px-2 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-all whitespace-nowrap shrink-0 ${
                  previewMode === 'dark'
                    ? 'bg-slate-900 text-white font-semibold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Moon className="w-3 h-3 text-sky-400" />
                <span>Gelap</span>
              </button>
            </div>

            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari Bento, KPI, SWOT..."
                aria-label="Cari template tata letak slide"
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/85 border border-slate-200/90 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-400 focus:bg-white transition-colors"
              />
            </div>
          </div>
        </div>

        {/* 3-Column Studio Templates Grid */}
        <div className="flex-1 overflow-y-auto p-5 bg-gradient-to-b from-slate-50/45 to-slate-100/55">
          {filtered.length === 0 ? (
            <div className="py-16 text-center space-y-2.5">
              <p className="text-sm font-semibold text-slate-700">
                Tidak ada tata letak yang cocok dengan "{searchQuery}"
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategory('Semua');
                }}
                className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-sky-700 hover:bg-sky-50"
              >
                Tampilkan Semua 24 Template
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((tpl) => (
                <div
                  key={tpl.id}
                  className="group rounded-2xl bg-white/88 backdrop-blur-md border border-white/95 shadow-xs hover:shadow-xl hover:shadow-sky-900/10 hover:-translate-y-0.5 hover:border-sky-300/80 transition-all duration-200 p-3.5 flex flex-col gap-3"
                >
                  <div className="relative">
                    <LayoutLiveStagePreview template={tpl} theme={displayThemeTokens} />
                    <button
                      type="button"
                      data-testid={`preview-layout-${tpl.id}`}
                      onClick={() => setPreviewTemplate(tpl)}
                      aria-label={`Pratinjau besar ${tpl.name}`}
                      className="absolute inset-0 rounded-xl bg-slate-950/0 group-hover:bg-slate-950/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                    >
                      <span className="px-3 py-1.5 rounded-xl bg-slate-900/90 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg backdrop-blur-md border border-white/15">
                        <Eye className="w-3.5 h-3.5 text-sky-300" />
                        <span>Pratinjau 16:9</span>
                      </span>
                    </button>
                  </div>

                  <div className="min-w-0 flex-1 px-0.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 font-medium">
                      <span>
                        {tpl.category} · {tpl.defaultDuration}d
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">16:9</span>
                    </div>
                    <h3 className="font-display font-bold text-[13.5px] text-slate-900 mt-0.5 leading-snug">
                      {tpl.name}
                    </h3>
                    <p className="text-[11.5px] text-slate-600 mt-1 leading-relaxed line-clamp-2">
                      {tpl.tagline}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      data-testid={`insert-layout-${tpl.id}`}
                      onClick={() => {
                        onInsertSlideFromTemplate(tpl.id);
                        onClose();
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#2563EB] hover:from-[#0369A1] hover:to-[#1D4ED8] text-white text-xs font-semibold shadow-xs transition-all whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Slide Baru</span>
                    </button>
                    {canApplyToActive && (
                      <button
                        type="button"
                        data-testid={`apply-layout-${tpl.id}`}
                        title="Ganti isi Base Layer slide aktif dengan tata letak ini (bisa di-Undo dengan Ctrl+Z)"
                        onClick={() => {
                          onApplyTemplateToActiveSlide(tpl.id);
                          onClose();
                        }}
                        className="px-3 py-2 rounded-xl bg-white hover:bg-sky-50 border border-slate-200/90 hover:border-sky-300 text-slate-700 hover:text-sky-800 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Replace className="w-3.5 h-3.5" />
                        <span>Terapkan</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Frosted Footer Note */}
        <div className="px-6 py-3 glass-modal-footer flex items-center justify-between gap-3 text-[11.5px] text-slate-600 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <span className="truncate">
              Menampilkan <strong>{filtered.length}</strong> dari <strong>{SLIDE_LAYOUT_TEMPLATES.length}</strong> tata letak · Klik kartu untuk pratinjau penuh, atau tekan <kbd className="font-mono px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px]">Ctrl+Z</kbd> untuk membatalkan.
            </span>
          </div>
          <span className="hidden sm:flex items-center gap-2 shrink-0 font-mono text-[10.5px] text-slate-500">
            <span className="flex items-center -space-x-1">
              <span
                className="w-3 h-3 rounded-full border border-white shadow-2xs"
                style={{ backgroundColor: activeThemeTokens.primaryColor }}
                title="Warna utama tema aktif"
              />
              <span
                className="w-3 h-3 rounded-full border border-white shadow-2xs"
                style={{ backgroundColor: activeThemeTokens.secondaryColor }}
                title="Warna sekunder tema aktif"
              />
            </span>
            <span>Selaras Tema Aktif</span>
          </span>
        </div>

        {/* Large Live Zoom Preview Overlay */}
        {previewTemplate && (
          <div
            className="absolute inset-0 z-20 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-5"
            onClick={() => setPreviewTemplate(null)}
          >
            <div
              data-testid="layout-large-preview"
              className="w-full max-w-4xl glass-modal-card rounded-2xl overflow-hidden flex flex-col shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-3.5 glass-modal-header text-white flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] text-sky-300 font-medium">
                    Pratinjau 16:9 Ukuran Penuh · {previewTemplate.category} · {previewTemplate.defaultDuration}d
                  </div>
                  <h3 className="font-display font-bold text-base truncate">
                    {previewTemplate.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  aria-label="Tutup pratinjau besar"
                  className="p-1.5 rounded-lg text-slate-300 hover:bg-white/15 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 bg-slate-100/75">
                <LayoutLiveStagePreview
                  template={previewTemplate}
                  theme={displayThemeTokens}
                  className="shadow-xl border-white"
                />
                <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                  {previewTemplate.tagline}
                </p>
              </div>
              <div className="px-6 py-3.5 glass-modal-footer flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap"
                >
                  Kembali ke Galeri
                </button>
                {canApplyToActive && (
                  <button
                    type="button"
                    onClick={() => {
                      onApplyTemplateToActiveSlide(previewTemplate.id);
                      onClose();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white border border-sky-300 hover:bg-sky-50 text-xs font-semibold text-sky-800 flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Replace className="w-3.5 h-3.5" />
                    <span>Terapkan ke Slide Aktif</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onInsertSlideFromTemplate(previewTemplate.id);
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#2563EB] hover:from-[#0369A1] hover:to-[#1D4ED8] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambahkan sebagai Slide Baru</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
