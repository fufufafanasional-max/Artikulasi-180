import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  FlipHorizontal2,
  FlipVertical2,
  Globe,
  Loader2,
  Palette,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import {
  FLATICON_CATEGORIES,
  FlaticonCategoryId,
  searchFlaticonStudioIcons,
} from '../data/flaticonStudioIcons';
import {
  applySvgEdits,
  extractSvgColors,
  IconBadgeShape,
  IconStyleMode,
  sanitizeIconSvg,
  svgToDataUrl,
} from '../utils/svgIconEditor';

export interface SelectedStudioIconPayload {
  svgDataUrl: string;
  label: string;
  sizePx: number;
}

interface IconLibraryModalProps {
  courseColorSwatches: string[];
  initialEditIcon?: { id: string; label: string; rawSvg: string } | null;
  onClose: () => void;
  onSelectIcon: (payload: SelectedStudioIconPayload) => void;
}

type OnlineStyleFilter = 'color' | 'flat' | 'outline' | 'filled';
type EditorTab = 'colors' | 'stroke' | 'display';

interface EditingIconItem {
  id: string;
  label: string;
  rawSvg: string;
  source: 'studio' | 'online';
}

const STYLE_FILTER_OPTIONS: {
  id: OnlineStyleFilter;
  label: string;
  studioMode: IconStyleMode;
}[] = [
  { id: 'color', label: 'Lineal Color', studioMode: 'original' },
  { id: 'flat', label: 'Flat Warna', studioMode: 'flat' },
  { id: 'outline', label: 'Garis (Outline)', studioMode: 'outline' },
  { id: 'filled', label: 'Solid / Hitam', studioMode: 'filled' },
];

const QUICK_SEARCH_CHIPS = [
  'Kantor',
  'Gedung',
  'Safety K3',
  'Hukum',
  'Dokumen',
  'Keamanan',
  'Dokter',
  'Grafik',
  'Tim',
  'Roket',
];

const EXTRA_PALETTE_COLORS = [
  '#0284C7',
  '#38BDF8',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
  '#1E293B',
  '#64748B',
  '#FFFFFF',
];

function formatOnlineIconLabel(iconId: string): string {
  const parts = iconId.split(':');
  const raw = parts[1] || iconId;
  return raw
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export const IconLibraryModal: React.FC<IconLibraryModalProps> = ({
  courseColorSwatches,
  initialEditIcon = null,
  onClose,
  onSelectIcon,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FlaticonCategoryId>('all');
  const [styleFilter, setStyleFilter] = useState<OnlineStyleFilter>('color');

  // Online Iconify catalog state (Flaticon-grade open-source multi-color & outline sets)
  const [onlineIcons, setOnlineIcons] = useState<string[]>([]);
  const [onlineTotal, setOnlineTotal] = useState(0);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const svgCacheRef = useRef<Map<string, string>>(new Map());
  const [loadingOnlineId, setLoadingOnlineId] = useState<string | null>(null);

  // Flaticon-style inline Icon Editor state
  const [editingIcon, setEditingIcon] = useState<EditingIconItem | null>(() =>
    initialEditIcon
      ? {
          id: initialEditIcon.id,
          label: initialEditIcon.label,
          rawSvg: initialEditIcon.rawSvg,
          source: 'studio',
        }
      : null
  );
  const [editorTab, setEditorTab] = useState<EditorTab>('colors');
  const [editorStyleMode, setEditorStyleMode] = useState<IconStyleMode>('original');
  const [colorMap, setColorMap] = useState<Record<string, string>>({});
  const [selectedOrigColor, setSelectedOrigColor] = useState<string | null>(() =>
    initialEditIcon ? extractSvgColors(initialEditIcon.rawSvg)[0] ?? null : null
  );
  const [strokeWidth, setStrokeWidth] = useState<number | null>(null);
  const [monoColor, setMonoColor] = useState('#1E293B');
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [bgShape, setBgShape] = useState<IconBadgeShape>('none');
  const [bgColor, setBgColor] = useState('#E0F2FE');
  const [insertSizePx, setInsertSizePx] = useState<number>(112);

  const activeStudioMode =
    STYLE_FILTER_OPTIONS.find((s) => s.id === styleFilter)?.studioMode ?? 'original';

  // Local curated Flaticon-style icons filtered instantly
  const studioMatches = useMemo(
    () => searchFlaticonStudioIcons(query, category),
    [query, category]
  );

  // Debounced online catalog search for 100,000+ open multi-color icons
  useEffect(() => {
    const effectiveQuery =
      query.trim() ||
      (category === 'office'
        ? 'office'
        : category === 'safety'
        ? 'safety'
        : category === 'law'
        ? 'document'
        : category === 'tech'
        ? 'security'
        : category === 'health'
        ? 'medical'
        : category === 'education'
        ? 'education'
        : category === 'finance'
        ? 'chart'
        : 'office');

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearchingOnline(true);
      setOnlineError(null);
      try {
        const res = await fetch(
          `/api/icons/search?q=${encodeURIComponent(effectiveQuery)}&style=${encodeURIComponent(
            styleFilter
          )}&limit=42`,
          { signal: controller.signal }
        );
        const data = (await res.json()) as {
          icons?: string[];
          total?: number;
          error?: string;
        };
        if (!res.ok) {
          setOnlineIcons([]);
          setOnlineTotal(0);
          setOnlineError(data.error || 'Katalog daring tidak tersedia.');
        } else {
          setOnlineIcons(Array.isArray(data.icons) ? data.icons : []);
          setOnlineTotal(Number(data.total) || (data.icons?.length ?? 0));
        }
      } catch (err) {
        if ((err as { name?: string })?.name !== 'AbortError') {
          setOnlineIcons([]);
          setOnlineError('Offline — menampilkan pustaka ilustrasi bawaan.');
        }
      } finally {
        setIsSearchingOnline(false);
      }
    }, 260);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, category, styleFilter]);

  const paletteSwatches = useMemo(() => {
    const merged = [...courseColorSwatches, ...EXTRA_PALETTE_COLORS].map((c) =>
      c.toUpperCase()
    );
    return Array.from(new Set(merged)).slice(0, 14);
  }, [courseColorSwatches]);

  const fetchOnlineSvg = async (iconId: string): Promise<string | null> => {
    const cached = svgCacheRef.current.get(iconId);
    if (cached) return cached;
    try {
      const res = await fetch(`/api/icons/svg?id=${encodeURIComponent(iconId)}`);
      if (!res.ok) return null;
      const text = await res.text();
      const clean = sanitizeIconSvg(text);
      if (!clean) return null;
      svgCacheRef.current.set(iconId, clean);
      return clean;
    } catch {
      return null;
    }
  };

  const openIconInEditor = (item: EditingIconItem, initialMode: IconStyleMode = 'original') => {
    const colors = extractSvgColors(item.rawSvg);
    setEditingIcon(item);
    setEditorTab('colors');
    setEditorStyleMode(initialMode);
    setColorMap({});
    setSelectedOrigColor(colors[0] ?? null);
    setStrokeWidth(null);
    setMonoColor('#1E293B');
    setFlipX(false);
    setFlipY(false);
    setBgShape('none');
    setBgColor('#E0F2FE');
  };

  const handleOpenOnlineInEditor = async (iconId: string) => {
    setLoadingOnlineId(iconId);
    const svg = await fetchOnlineSvg(iconId);
    setLoadingOnlineId(null);
    if (!svg) return;
    openIconInEditor(
      {
        id: iconId,
        label: formatOnlineIconLabel(iconId),
        rawSvg: svg,
        source: 'online',
      },
      'original'
    );
  };

  const handleQuickInsertStudio = (id: string, label: string, rawSvg: string) => {
    const styled = applySvgEdits(rawSvg, {
      styleMode: activeStudioMode,
      monoColor: '#1E293B',
    });
    const url = svgToDataUrl(styled);
    if (!url) return;
    onSelectIcon({
      svgDataUrl: url,
      label,
      sizePx: 112,
    });
  };

  const handleQuickInsertOnline = async (iconId: string) => {
    setLoadingOnlineId(iconId);
    const svg = await fetchOnlineSvg(iconId);
    setLoadingOnlineId(null);
    if (!svg) return;
    const styled = applySvgEdits(svg, { styleMode: 'original' });
    const url = svgToDataUrl(styled);
    if (!url) return;
    onSelectIcon({
      svgDataUrl: url,
      label: formatOnlineIconLabel(iconId),
      sizePx: 112,
    });
  };

  // Extracted editable colors from the active icon inside Editor
  const extractedColors = useMemo(() => {
    if (!editingIcon) return [];
    const baseForColors = applySvgEdits(editingIcon.rawSvg, {
      styleMode: editorStyleMode,
      monoColor,
    });
    return extractSvgColors(baseForColors);
  }, [editingIcon, editorStyleMode, monoColor]);

  // Live rendered SVG inside the Flaticon Editor
  const editedSvgDataUrl = useMemo(() => {
    if (!editingIcon) return '';
    const finalSvg = applySvgEdits(editingIcon.rawSvg, {
      styleMode: editorStyleMode,
      monoColor,
      colorMap,
      strokeWidthOverride: strokeWidth,
      flipX,
      flipY,
      bgShape,
      bgColor,
    });
    return svgToDataUrl(finalSvg);
  }, [
    editingIcon,
    editorStyleMode,
    monoColor,
    colorMap,
    strokeWidth,
    flipX,
    flipY,
    bgShape,
    bgColor,
  ]);

  const handleConfirmInsertEdited = () => {
    if (!editingIcon || !editedSvgDataUrl) return;
    onSelectIcon({
      svgDataUrl: editedSvgDataUrl,
      label: editingIcon.label,
      sizePx: insertSizePx,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Ikon Vektor Warna (Gaya Flaticon)"
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[86vh] bg-white rounded-xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-5 py-3.5 bg-[#0F172A] text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {editingIcon ? (
              <button
                type="button"
                onClick={() => setEditingIcon(null)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Galeri</span>
              </button>
            ) : (
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-emerald-300" />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-display font-bold text-sm truncate">
                {editingIcon
                  ? `Editor Ikon · ${editingIcon.label}`
                  : 'Studio Ikon Ilustrasi Multi-Warna (Langsung Sisipkan)'}
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                {editingIcon
                  ? 'Ubah warna tiap bagian & ketebalan garis secara langsung lalu klik Sisipkan ke Slide — tanpa unduh.'
                  : 'Ikon ilustrasi warna ala Flaticon (Lineal Color, Flat, Outline). Klik ikon untuk ubah warna atau sisipkan langsung.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Studio Ikon"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ============================================================
            MODE A: INLINE FLATICON-STYLE ICON EDITOR (Colors / Stroke / Display)
           ============================================================ */}
        {editingIcon ? (
          <div className="flex-1 flex min-h-0 overflow-hidden bg-slate-50">
            {/* Left Vertical Tool Tabs + Inspector (matches Flaticon Editor) */}
            <div className="w-80 border-r border-slate-200 bg-white flex shrink-0 overflow-hidden">
              {/* Narrow Icon Tab Rail */}
              <div className="w-16 border-r border-slate-200 bg-slate-50/80 py-3 flex flex-col items-center gap-2 shrink-0">
                {(
                  [
                    ['colors', 'Warna', Palette],
                    ['stroke', 'Garis', SlidersHorizontal],
                    ['display', 'Tampilan', Square],
                  ] as const
                ).map(([tabId, label, TabIcon]) => (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => setEditorTab(tabId)}
                    className={`w-12 py-2 rounded-lg flex flex-col items-center gap-1 text-[10px] font-semibold transition-colors ${
                      editorTab === tabId
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <TabIcon className="w-4 h-4" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* Active Editor Controls Panel */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {editorTab === 'colors' && (
                  <>
                    <div>
                      <div className="text-xs font-bold text-slate-800 mb-1">
                        Pilih warna pada ikon
                      </div>
                      <p className="text-[11px] text-slate-500 mb-2.5">
                        Klik salah satu warna di bawah untuk mengganti warna bagian ikon tersebut.
                      </p>
                      {extractedColors.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {extractedColors.map((origHex) => {
                            const currentHex = colorMap[origHex] ?? origHex;
                            const isPicked = selectedOrigColor === origHex;
                            return (
                              <button
                                key={origHex}
                                type="button"
                                onClick={() => setSelectedOrigColor(origHex)}
                                title={`Warna ${origHex} → ${currentHex}`}
                                className={`w-8 h-8 rounded-full border-2 transition-transform ${
                                  isPicked
                                    ? 'border-slate-900 scale-110 ring-2 ring-emerald-400/50'
                                    : 'border-slate-300 hover:scale-105'
                                }`}
                                style={{ backgroundColor: currentHex }}
                              />
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400 italic">
                          Ikon ini memakai warna monokrom — ubah lewat pemilih di bawah.
                        </p>
                      )}
                    </div>

                    {selectedOrigColor && (
                      <div className="pt-3 border-t border-slate-100 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-slate-700">
                            Ganti Warna Terpilih
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {colorMap[selectedOrigColor] ?? selectedOrigColor}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            aria-label="Pilih warna kustom"
                            value={colorMap[selectedOrigColor] ?? selectedOrigColor}
                            onChange={(e) => {
                              const nextVal = e.target.value.toUpperCase();
                              setColorMap((prev) => ({
                                ...prev,
                                [selectedOrigColor]: nextVal,
                              }));
                            }}
                            className="w-10 h-8 rounded border border-slate-300 cursor-pointer shrink-0"
                          />
                          <input
                            type="text"
                            value={colorMap[selectedOrigColor] ?? selectedOrigColor}
                            onChange={(e) => {
                              const val = e.target.value.trim().toUpperCase();
                              if (/^#[0-9A-F]{6}$/.test(val)) {
                                setColorMap((prev) => ({
                                  ...prev,
                                  [selectedOrigColor]: val,
                                }));
                              }
                            }}
                            className="flex-1 h-8 px-2 text-xs font-mono border border-slate-300 rounded text-slate-800"
                          />
                        </div>

                        <div>
                          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                            Palet Tema Kursus & Cepat
                          </div>
                          <div className="grid grid-cols-7 gap-1.5">
                            {paletteSwatches.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() =>
                                  setColorMap((prev) => ({
                                    ...prev,
                                    [selectedOrigColor]: hex,
                                  }))
                                }
                                title={hex}
                                className="w-6 h-6 rounded-full border border-slate-300 hover:scale-110 transition-transform"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {editorTab === 'stroke' && (
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold text-slate-800">
                          Ketebalan Garis (Stroke)
                        </span>
                        <span className="text-[11px] font-mono font-semibold text-emerald-700 tabular-nums">
                          {strokeWidth === null ? 'Asli' : `${strokeWidth.toFixed(1)} px`}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={4}
                        step={0.2}
                        value={strokeWidth ?? 2.2}
                        onChange={(e) => setStrokeWidth(Number(e.target.value))}
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                        <span>0 (Flat)</span>
                        <span>2px</span>
                        <span>4px (Tebal)</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100">
                      <div className="text-xs font-bold text-slate-800 mb-2">
                        Gaya Visual Ikon
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            ['original', 'Lineal Color'],
                            ['flat', 'Flat Warna'],
                            ['outline', 'Garis Outline'],
                            ['filled', 'Solid Penuh'],
                          ] as const
                        ).map(([modeId, modeLabel]) => (
                          <button
                            key={modeId}
                            type="button"
                            onClick={() => {
                              setEditorStyleMode(modeId);
                              setColorMap({});
                            }}
                            className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                              editorStyleMode === modeId
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {modeLabel}
                          </button>
                        ))}
                      </div>
                    </div>

                    {(editorStyleMode === 'outline' || editorStyleMode === 'filled') && (
                      <div className="pt-2">
                        <label className="text-[11px] font-semibold text-slate-700 block mb-1.5">
                          Warna Utama Monokrom
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={monoColor}
                            onChange={(e) => setMonoColor(e.target.value.toUpperCase())}
                            className="w-9 h-7 rounded border border-slate-300 cursor-pointer"
                          />
                          <div className="flex items-center gap-1">
                            {['#1E293B', '#0284C7', '#10B981', '#F59E0B', '#EF4444'].map((c) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => setMonoColor(c)}
                                className="w-5 h-5 rounded-full border border-slate-300"
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {editorTab === 'display' && (
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-slate-800 mb-2">Orientasi</div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setFlipX((v) => !v)}
                          className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                            flipX
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <FlipHorizontal2 className="w-3.5 h-3.5" />
                          <span>Balik H</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFlipY((v) => !v)}
                          className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                            flipY
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <FlipVertical2 className="w-3.5 h-3.5" />
                          <span>Balik V</span>
                        </button>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100">
                      <div className="text-xs font-bold text-slate-800 mb-1">
                        Bingkai Latar (Opsional)
                      </div>
                      <p className="text-[11px] text-slate-500 mb-2">
                        Default: <strong>Polos Transparan</strong> tanpa kotak latar.
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            ['none', 'Polos Transparan'],
                            ['circle', 'Lingkaran'],
                            ['rounded', 'Lencana'],
                            ['square', 'Kotak'],
                          ] as const
                        ).map(([sId, sLabel]) => (
                          <button
                            key={sId}
                            type="button"
                            onClick={() => setBgShape(sId)}
                            className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                              bgShape === sId
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {sLabel}
                          </button>
                        ))}
                      </div>
                      {bgShape !== 'none' && (
                        <div className="mt-2.5 flex items-center gap-2">
                          <span className="text-[11px] text-slate-600">Warna Latar:</span>
                          <input
                            type="color"
                            value={bgColor}
                            onChange={(e) => setBgColor(e.target.value.toUpperCase())}
                            className="w-7 h-6 rounded border border-slate-300 cursor-pointer"
                          />
                          {['#E0F2FE', '#ECFDF5', '#FEF3C7', '#FEE2E2', '#F1F5F9'].map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setBgColor(c)}
                              className="w-5 h-5 rounded-full border border-slate-300"
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100">
                      <div className="text-xs font-bold text-slate-800 mb-2">
                        Ukuran Awal di Kanvas
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[84, 112, 160].map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setInsertSizePx(sz)}
                            className={`py-1.5 rounded-lg text-[11px] font-mono font-semibold border ${
                              insertSizePx === sz
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            {sz}px
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Live Transparent Checkerboard Preview Canvas (matches Flaticon Editor) */}
            <div className="flex-1 flex flex-col min-w-0">
              <div className="px-5 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setColorMap({});
                    setStrokeWidth(null);
                    setEditorStyleMode('original');
                    setFlipX(false);
                    setFlipY(false);
                    setBgShape('none');
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Asli</span>
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-slate-500">
                    SVG Vektor Transparan · {insertSizePx}×{insertSizePx}px
                  </span>
                  <button
                    type="button"
                    onClick={handleConfirmInsertEdited}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    <span>Sisipkan ke Slide</span>
                  </button>
                </div>
              </div>

              <div
                className="flex-1 flex items-center justify-center p-8"
                style={{
                  backgroundImage:
                    'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
                  backgroundSize: '20px 20px',
                  backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                  backgroundColor: '#f8fafc',
                }}
              >
                <div className="w-60 h-60 flex items-center justify-center">
                  {editedSvgDataUrl && (
                    <img
                      src={editedSvgDataUrl}
                      alt={editingIcon.label}
                      className="w-full h-full object-contain select-none"
                      draggable={false}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ============================================================
             MODE B: FLATICON-STYLE MULTI-COLOR GALLERY + LIVE SEARCH
             ============================================================ */
          <>
            {/* Search & Quick Keyword Bar */}
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-3 shrink-0">
              <div className="relative flex-1 min-w-[260px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari 100.000+ ikon warna (misal: kantor, gedung, safety, hukum, dokter, grafik...)"
                  className="w-full pl-9 pr-8 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600 text-slate-800"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 overflow-x-auto max-w-full">
                {QUICK_SEARCH_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setQuery(chip.toLowerCase())}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors border ${
                      query.toLowerCase() === chip.toLowerCase()
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Body: Left Filter Sidebar + Right Multi-Color Icon Grid */}
            <div className="flex-1 flex min-h-0 overflow-hidden">
              {/* Left Sidebar (Flaticon Filters) */}
              <aside className="w-56 border-r border-slate-200 bg-slate-50/70 p-3.5 overflow-y-auto shrink-0 space-y-5">
                {/* Style / Color Filter */}
                <div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Gaya & Warna
                  </div>
                  <div className="space-y-1">
                    {STYLE_FILTER_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setStyleFilter(opt.id)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                          styleFilter === opt.id
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                            : 'text-slate-600 hover:bg-slate-200/70'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {opt.id === 'color' && (
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white shadow-xs"
                            style={{
                              background:
                                'conic-gradient(#EF4444, #F59E0B, #10B981, #38BDF8, #8B5CF6, #EF4444)',
                            }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Kategori E-Learning
                  </div>
                  <div className="space-y-1">
                    {FLATICON_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          category === cat.id
                            ? 'bg-sky-50 text-[#0078B8] font-semibold border border-sky-200'
                            : 'text-slate-600 hover:bg-slate-200/70'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
              </aside>

              {/* Main Scrollable Gallery */}
              <div className="flex-1 p-5 overflow-y-auto space-y-6 bg-white">
                {/* Section 1: Handcrafted Curated Multi-Color Studio Pack */}
                {studioMatches.length > 0 && (
                  <section>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Pilihan Studio E-Learning ({studioMatches.length})</span>
                      </h3>
                      <span className="text-[11px] text-slate-500">
                        Klik ikon untuk edit warna & garis · atau klik <strong>Sisipkan</strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                      {studioMatches.map((icon) => {
                        const previewUrl = svgToDataUrl(
                          applySvgEdits(icon.svg, {
                            styleMode: activeStudioMode,
                            monoColor: '#1E293B',
                          })
                        );
                        return (
                          <div
                            key={icon.id}
                            className="group relative flex flex-col items-center p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-md bg-white transition-all"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                openIconInEditor(
                                  {
                                    id: icon.id,
                                    label: icon.label,
                                    rawSvg: icon.svg,
                                    source: 'studio',
                                  },
                                  activeStudioMode
                                )
                              }
                              className="w-16 h-16 flex items-center justify-center mb-2 focus:outline-none"
                              title={`Edit warna & sisipkan ${icon.label}`}
                            >
                              <img
                                src={previewUrl}
                                alt={icon.label}
                                className="w-14 h-14 object-contain group-hover:scale-105 transition-transform"
                                draggable={false}
                              />
                            </button>
                            <span className="text-[11px] font-medium text-slate-700 text-center truncate w-full">
                              {icon.label}
                            </span>

                            {/* Hover Quick Actions: Sisipkan langsung OR Edit Warna */}
                            <div className="mt-2 w-full flex items-center gap-1 opacity-85 group-hover:opacity-100">
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuickInsertStudio(icon.id, icon.label, icon.svg)
                                }
                                className="flex-1 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold transition-colors"
                              >
                                Sisipkan
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  openIconInEditor(
                                    {
                                      id: icon.id,
                                      label: icon.label,
                                      rawSvg: icon.svg,
                                      source: 'studio',
                                    },
                                    activeStudioMode
                                  )
                                }
                                title="Edit warna & ketebalan garis"
                                className="p-1 rounded-md border border-slate-200 hover:border-emerald-500 text-slate-600 hover:text-emerald-700 bg-slate-50"
                              >
                                <Palette className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Section 2: Live Flaticon-Grade Online Vector Catalog (100,000+ Open Icons) */}
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[#0078B8]" />
                      <span>
                        Katalog Ikon Online{' '}
                        {onlineTotal > 0 ? `(${onlineTotal.toLocaleString('id-ID')} hasil)` : ''}
                      </span>
                    </h3>
                    {isSearchingOnline && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                        <span>Mencari ikon...</span>
                      </span>
                    )}
                  </div>

                  {onlineError && onlineIcons.length === 0 ? (
                    <div className="py-6 px-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                      {onlineError}
                    </div>
                  ) : onlineIcons.length > 0 ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                      {onlineIcons.map((iconId) => {
                        const label = formatOnlineIconLabel(iconId);
                        const isLoadingThis = loadingOnlineId === iconId;
                        return (
                          <div
                            key={iconId}
                            className="group relative flex flex-col items-center p-3 rounded-xl border border-slate-200 hover:border-sky-500 hover:shadow-md bg-white transition-all"
                          >
                            <button
                              type="button"
                              onClick={() => void handleOpenOnlineInEditor(iconId)}
                              className="w-16 h-16 flex items-center justify-center mb-2 focus:outline-none"
                              title={`Edit warna & sisipkan ${label}`}
                            >
                              {isLoadingThis ? (
                                <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
                              ) : (
                                <img
                                  src={`/api/icons/svg?id=${encodeURIComponent(iconId)}`}
                                  alt={label}
                                  loading="lazy"
                                  className="w-13 h-13 object-contain group-hover:scale-105 transition-transform"
                                  draggable={false}
                                />
                              )}
                            </button>
                            <span className="text-[11px] font-medium text-slate-700 text-center truncate w-full">
                              {label}
                            </span>

                            <div className="mt-2 w-full flex items-center gap-1 opacity-85 group-hover:opacity-100">
                              <button
                                type="button"
                                disabled={isLoadingThis}
                                onClick={() => void handleQuickInsertOnline(iconId)}
                                className="flex-1 py-1 rounded-md bg-[#0078B8] hover:bg-[#0284C7] disabled:opacity-50 text-white text-[10px] font-bold transition-colors"
                              >
                                Sisipkan
                              </button>
                              <button
                                type="button"
                                disabled={isLoadingThis}
                                onClick={() => void handleOpenOnlineInEditor(iconId)}
                                title="Edit warna & ketebalan garis"
                                className="p-1 rounded-md border border-slate-200 hover:border-sky-500 text-slate-600 hover:text-sky-700 bg-slate-50"
                              >
                                <Palette className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : !isSearchingOnline && studioMatches.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                      Tidak ditemukan ikon untuk kata kunci &ldquo;{query}&rdquo;. Coba kata umum
                      seperti <strong>kantor</strong>, <strong>safety</strong>, atau{' '}
                      <strong>dokumen</strong>.
                    </div>
                  ) : null}
                </section>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
