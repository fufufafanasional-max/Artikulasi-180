import React, { useState, useRef, useEffect } from 'react';
import {
  Undo2,
  Redo2,
  Play,
  Upload,
  Sparkles,
  FileUp,
  LayoutTemplate,
  Type,
  Square,
  MousePointerClick,
  MapPin,
  MessageSquare,
  Image as ImageIcon,
  HelpCircle,
  Plus,
  Layers,
  BarChart3,
  Users,
  Cloud,
  LogOut,
  Grid3X3,
  Film,
  CheckSquare,
  SlidersHorizontal,
  Palette,
  Star,
  Wand2,
  ChevronDown,
  ChevronUp,
  Waypoints,
  Ruler,
  Save,
  Maximize2,
  CopyCheck,
  GitBranch,
  FileText,
  Sparkle,
  Zap,
  Variable,
  Sliders,
  TextCursorInput,
  Info,
  Volume2,
  Clapperboard,
  UserRoundPlus,
  Video,
  Database,
  Lock,
  ShieldCheck,
  GripHorizontal,
  FolderOpen,
  HardDriveDownload,
  Trash2,
  Replace,
  Keyboard,
  ArrowBigRight,
  Box,
  History,
  CheckCircle2,
  FilePlus2,
  ALargeSmall,
  Stamp,
  RotateCcw,
  Pipette,
  Sparkles as SparklesIcon,
} from 'lucide-react';
import {
  AnimationEasing,
  AnimationType,
  ElementAnimation,
  ElementFontFamily,
  ElementType,
  EmphasisAnimationType,
  ExitAnimationType,
  NavigationMode,
  QuizType,
  SlideBackgroundPattern,
  SlideMasterConfig,
  SlideTransitionType,
} from '../types/course';
import { QUIZ_TYPE_CATALOG } from '../utils/quizTheme';
import {
  ANIMATION_EASINGS,
  BgSwatch,
  DEFAULT_SLIDE_MASTER,
  EMPHASIS_ANIMATIONS,
  ENTRANCE_ANIMATIONS,
  EXIT_ANIMATIONS,
  getFontFamilyCss,
  SLIDE_BG_PATTERNS,
  SLIDE_BG_SWATCHES,
  SLIDE_THEMES,
  SLIDE_TRANSITIONS,
  SlideThemePreset,
  THEME_COLOR_PALETTES,
  THEME_FONT_PAIRINGS,
} from '../data/designSystem';
import { DEFAULT_RECENT_SHAPE_IDS } from '../data/shapes';
import { LinesGalleryPopover, ShapeGalleryPopover } from './ShapeGalleryPopover';

export type RibbonTab =
  | 'home'
  | 'insert'
  | 'slides'
  | 'design'
  | 'transitions'
  | 'animations'
  | 'view'
  | 'quiz';

export type WorkspaceMode = 'slide' | 'story' | 'quiz-form' | 'analytics';

interface RibbonHeaderProps {
  courseTitle: string;
  onChangeCourseTitle: (title: string) => void;
  activeSlideLabel: string;
  activeSlideTitle: string;
  activeSlideIsQuiz: boolean;
  activeTab: RibbonTab;
  onSelectTab: (tab: RibbonTab) => void;
  workspaceMode: WorkspaceMode;
  onChangeWorkspaceMode: (mode: WorkspaceMode) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onAddElement: (type: ElementType) => void;
  onAddShape: (shapeVariant: string) => void;
  onAdd3dButton?: () => void;
  onAddPulsingArrow?: () => void;
  onAddBlankSlide: () => void;
  onAddQuizSlide: () => void;
  onAddDragDropQuizSlide: () => void;
  onAddQuizOfType?: (quizType: QuizType) => void;
  onDeleteQuiz: () => void;
  onAddLayer: () => void;
  onOpenCharacterLibrary: () => void;
  onOpenQuestionBank: () => void;
  onOpenPlayerProperties: () => void;
  navigationMode: NavigationMode;
  onOpenTemplates: () => void;
  onOpenPptxImport: () => void;
  onOpenAiGenerator: () => void;
  onOpenAutoChoreograph?: () => void;
  onOpenPreview: () => void;
  onOpenPreviewThisSlide?: () => void;
  onOpenPublish: () => void;
  onOpenExportMp4: () => void;
  onOpenAudioPanel: () => void;
  onOpenMediaLibrary?: () => void;
  onOpenIconLibrary?: () => void;
  onOpenCollaboration: () => void;
  onOpenTriggerWizard: () => void;
  onOpenVariables: () => void;
  onChangeSlideBg: (color: string) => void;
  onApplyBgToAllSlides: (color: string) => void;
  onApplyTheme: (theme: SlideThemePreset, allSlides: boolean) => void;
  onApplyPalette: (colors: readonly string[], allSlides?: boolean) => void;
  onApplyFontPairing?: (headingFont: ElementFontFamily, bodyFont: ElementFontFamily, allSlides: boolean) => void;
  onUpdateSlideBackgroundDesign?: (patch: {
    backgroundImage?: string;
    backgroundOverlayColor?: string;
    backgroundOverlayOpacity?: number;
    backgroundPattern?: SlideBackgroundPattern;
  }, allSlides?: boolean) => void;
  onUpdateSlideMaster?: (patch: Partial<SlideMasterConfig>) => void;
  onOpenSlideMasterModal?: () => void;
  onExtractBrandKitToAll?: () => void;
  onResetSlideDesign?: () => void;
  slideMaster?: SlideMasterConfig;
  currentSlideBg: string;
  currentSlideBgImage?: string;
  currentSlideOverlayColor?: string;
  currentSlideOverlayOpacity?: number;
  currentSlidePattern?: SlideBackgroundPattern;
  currentSlideTransition: SlideTransitionType;
  onChangeSlideTransition: (transition: SlideTransitionType) => void;
  onApplyTransitionToAllSlides?: (transition: SlideTransitionType) => void;
  onApplyAnimation: (anim: AnimationType) => void;
  onApplyExitAnimation?: (exit: ExitAnimationType) => void;
  onApplyEmphasis: (emphasis: EmphasisAnimationType) => void;
  onUpdateAnimationTiming: (patch: Partial<ElementAnimation>) => void;
  onCopyAnimation?: () => void;
  isAnimationPainterActive?: boolean;
  selectedElementAnim: ElementAnimation | null;
  selectedElementStartTime?: number;
  activeSlideDuration?: number;
  hasSelectedElement: boolean;
  showGrid: boolean;
  onToggleGrid: () => void;
  showRulers: boolean;
  onToggleRulers: () => void;
  onFitZoom: () => void;
  onReplayAnimations: () => void;
  onReplayExitAnimation?: () => void;
  collaboratorCount: number;
  wsConnected: boolean;
  userDisplayName: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onSaveCloud: () => void;
  isSavingCloud: boolean;
  onSaveProjectFile: () => void;
  onSaveProjectFileAs?: () => void;
  onOpenProjectFile: () => void;
  onOpenVersionHistory?: () => void;
  snapshotCount?: number;
  activeLinkedFilename?: string | null;
  projectSizeLabel?: string;
  autoSaveStatus?: 'idle' | 'saving' | 'saved' | 'error';
  lastAutoSavedAt?: string | null;
  hasUnsavedChanges?: boolean;
  onOpenFindReplace?: () => void;
  onOpenShortcutsHelp?: () => void;
}

export const RibbonHeader: React.FC<RibbonHeaderProps> = ({
  courseTitle,
  onChangeCourseTitle,
  activeSlideLabel,
  activeSlideTitle,
  activeSlideIsQuiz,
  activeTab,
  onSelectTab,
  workspaceMode,
  onChangeWorkspaceMode,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onAddElement,
  onAddShape,
  onAdd3dButton,
  onAddPulsingArrow,
  onAddBlankSlide,
  onAddQuizSlide,
  onAddDragDropQuizSlide,
  onAddQuizOfType,
  onDeleteQuiz,
  onAddLayer,
  onOpenCharacterLibrary,
  onOpenQuestionBank,
  onOpenPlayerProperties,
  navigationMode,
  onOpenTemplates,
  onOpenPptxImport,
  onOpenAiGenerator,
  onOpenAutoChoreograph,
  onOpenPreview,
  onOpenPreviewThisSlide,
  onOpenPublish,
  onOpenExportMp4,
  onOpenAudioPanel,
  onOpenMediaLibrary,
  onOpenIconLibrary,
  onOpenCollaboration,
  onOpenTriggerWizard,
  onOpenVariables,
  onChangeSlideBg,
  onApplyBgToAllSlides,
  onApplyTheme,
  onApplyPalette,
  onApplyFontPairing,
  onUpdateSlideBackgroundDesign,
  onUpdateSlideMaster,
  onOpenSlideMasterModal,
  onExtractBrandKitToAll,
  onResetSlideDesign,
  slideMaster,
  currentSlideBg,
  currentSlideBgImage,
  currentSlideOverlayColor = '#0F172A',
  currentSlideOverlayOpacity = 0,
  currentSlidePattern = 'none',
  currentSlideTransition,
  onChangeSlideTransition,
  onApplyTransitionToAllSlides,
  onApplyAnimation,
  onApplyExitAnimation,
  onApplyEmphasis,
  onUpdateAnimationTiming,
  onCopyAnimation,
  isAnimationPainterActive,
  selectedElementAnim,
  selectedElementStartTime = 0,
  activeSlideDuration = 10,
  hasSelectedElement,
  showGrid,
  onToggleGrid,
  showRulers,
  onToggleRulers,
  onFitZoom,
  onReplayAnimations,
  onReplayExitAnimation,
  collaboratorCount,
  wsConnected,
  userDisplayName,
  onSignIn,
  onSignOut,
  onSaveCloud,
  isSavingCloud,
  onSaveProjectFile,
  onSaveProjectFileAs,
  onOpenProjectFile,
  onOpenVersionHistory,
  snapshotCount = 0,
  activeLinkedFilename,
  projectSizeLabel,
  autoSaveStatus = 'idle',
  lastAutoSavedAt,
  hasUnsavedChanges,
  onOpenFindReplace,
  onOpenShortcutsHelp,
}) => {
  const [openMenu, setOpenMenu] = useState<
    | null
    | 'file'
    | 'shapes'
    | 'lines'
    | 'colors'
    | 'palettes'
    | 'all-themes'
    | 'fonts'
    | 'bg-media'
    | 'slide-master'
    | 'all-anims'
    | 'exit-anims'
    | 'emphasis'
    | 'quiz-gallery'
  >(null);
  const [ribbonMinimized, setRibbonMinimized] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('karyaline_ribbon_minimized') === '1';
    } catch {
      return false;
    }
  });
  const toggleRibbonMinimized = (nextVal?: boolean) => {
    setRibbonMinimized((prev) => {
      const next = nextVal !== undefined ? nextVal : !prev;
      try {
        window.localStorage.setItem('karyaline_ribbon_minimized', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      if (next) setOpenMenu(null);
      return next;
    });
  };
  const [recentShapeIds, setRecentShapeIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('karyaline_recent_shapes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage failure
    }
    return DEFAULT_RECENT_SHAPE_IDS;
  });
  const [bgCategory, setBgCategory] = useState<BgSwatch['category']>('Gradien');
  const [selectedThemeId, setSelectedThemeId] = useState<string>('executive-navy');
  const [customGradColor1, setCustomGradColor1] = useState('#0F172A');
  const [customGradColor2, setCustomGradColor2] = useState('#0284C7');
  const [customGradAngle, setCustomGradAngle] = useState(135);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const activeMaster: SlideMasterConfig = { ...DEFAULT_SLIDE_MASTER, ...(slideMaster ?? {}) };
  const customGradientCss = `linear-gradient(${customGradAngle}deg, ${customGradColor1} 0%, ${customGradColor2} 100%)`;

  const handlePickShape = (shapeId: string) => {
    onAddShape(shapeId);
    setRecentShapeIds((prev) => {
      const next = [shapeId, ...prev.filter((id) => id !== shapeId)].slice(0, 21);
      try {
        window.localStorage.setItem('karyaline_recent_shapes', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
    setOpenMenu(null);
  };

  useEffect(() => {
    if (!openMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [openMenu]);

  const tabs: { id: RibbonTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'insert', label: 'Insert' },
    { id: 'slides', label: 'Slides' },
    { id: 'design', label: 'Design' },
    { id: 'transitions', label: 'Transitions' },
    { id: 'animations', label: 'Animations' },
    { id: 'view', label: 'View' },
    { id: 'quiz', label: 'Quiz' },
  ];

  const activeEntrance = selectedElementAnim?.entrance ?? 'none';
  const activeExit: ExitAnimationType = selectedElementAnim?.exit ?? 'none';
  const activeEmphasis = selectedElementAnim?.emphasis ?? 'none';
  const activeDurationSec = Number(((selectedElementAnim?.durationMs ?? 550) / 1000).toFixed(2));
  const activeExitDurationSec = Number(
    ((selectedElementAnim?.exitDurationMs ?? 420) / 1000).toFixed(2)
  );
  const activeDelaySec = Number(
    Math.max(selectedElementStartTime, (selectedElementAnim?.delayMs ?? 0) / 1000).toFixed(2)
  );
  const activeEasing: AnimationEasing = selectedElementAnim?.easing ?? 'smooth';

  const currentTheme =
    SLIDE_THEMES.find((t) => t.id === selectedThemeId) ?? SLIDE_THEMES[0];

  return (
    <header
      ref={menuContainerRef}
      className="bg-[#252A30] text-slate-100 select-none shrink-0 relative z-30"
    >
      {/* 1. Articulate Storyline 360 Quick Access & Title Bar */}
      <div className="h-9 px-2.5 sm:px-3 flex items-center justify-between gap-2 bg-[#1D2228] border-b border-black/40">
        {/* Left: Brand Icon + Quick Access Toolbar */}
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-5 h-5 rounded-xs bg-[#0094D4] text-white font-display font-bold text-[11px] flex items-center justify-center shadow-xs">
              K
            </span>
            <span className="font-display font-bold text-xs tracking-tight text-white whitespace-nowrap shrink-0">
              KaryaLine 360
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-0.5 ml-2 pl-2 border-l border-slate-700">
            <button
              type="button"
              onClick={onOpenProjectFile}
              title="Buka Proyek dari File Explorer (.story / .json) — Ctrl+O"
              aria-label="Buka proyek dari komputer"
              className="p-1 rounded text-slate-300 hover:bg-slate-700/80 hover:text-white"
            >
              <FolderOpen className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onSaveProjectFile}
              title={
                activeLinkedFilename
                  ? `Simpan langsung ke ${activeLinkedFilename} (Ctrl+S)`
                  : 'Simpan Proyek Terkompresi (.story) — Ctrl+S'
              }
              aria-label="Simpan proyek ke komputer"
              className="p-1 rounded text-slate-300 hover:bg-slate-700/80 hover:text-white"
            >
              <Save className="w-3.5 h-3.5" />
            </button>
            {onOpenVersionHistory && (
              <button
                type="button"
                onClick={onOpenVersionHistory}
                title="Riwayat Versi & Cadangan Lokal (IndexedDB)"
                aria-label="Buka Riwayat Versi"
                className="p-1 rounded text-slate-300 hover:bg-slate-700/80 hover:text-white"
              >
                <History className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo perubahan"
              title="Undo (Ctrl+Z)"
              className="p-1 rounded text-slate-300 hover:bg-slate-700/80 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo perubahan"
              title="Redo (Ctrl+Y)"
              className="p-1 rounded text-slate-300 hover:bg-slate-700/80 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
            {onOpenFindReplace && (
              <button
                type="button"
                onClick={onOpenFindReplace}
                aria-label="Cari dan Ganti Teks"
                title="Cari & Ganti Teks di Seluruh Slide (Ctrl+H)"
                className="p-1 rounded text-slate-300 hover:bg-slate-700/80 hover:text-white"
              >
                <Replace className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Center: Authentic Storyline ".story" Document Title + Save & Auto-Save Status */}
        <div className="hidden sm:flex items-center justify-center flex-1 max-w-md mx-1.5 min-w-0 gap-1.5">
          <label className="sr-only" htmlFor="course-title-input">
            Judul Kursus
          </label>
          <input
            id="course-title-input"
            type="text"
            value={courseTitle}
            onChange={(e) => onChangeCourseTitle(e.target.value)}
            className="w-full min-w-[90px] text-center bg-transparent hover:bg-slate-800/80 focus:bg-slate-800 text-xs font-medium text-slate-200 px-2 py-0.5 rounded border border-transparent focus:border-sky-500 focus:outline-none truncate"
          />
          <span className="hidden xl:inline text-[11px] text-slate-500 font-mono shrink-0">
            .story
          </span>
          {hasUnsavedChanges ? (
            <button
              type="button"
              onClick={onSaveProjectFile}
              title={
                lastAutoSavedAt
                  ? `Draft lokal tersimpan otomatis (${new Date(lastAutoSavedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}) — klik untuk simpan ke file .story (Ctrl+S)`
                  : 'Ada perubahan belum disimpan ke file .story — klik untuk simpan sekarang (Ctrl+S)'
              }
              className="hidden lg:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-medium hover:bg-amber-500/30 shrink-0 whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span>Belum disimpan</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenVersionHistory}
              title={
                autoSaveStatus === 'error'
                  ? 'Auto-save lokal gagal — klik untuk periksa penyimpanan'
                  : lastAutoSavedAt
                  ? `Draft lokal tersimpan otomatis pukul ${new Date(lastAutoSavedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} — klik untuk buka Riwayat Versi`
                  : 'Proyek tersimpan — klik untuk buka Riwayat Versi'
              }
              className={`hidden lg:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium shrink-0 whitespace-nowrap border ${
                autoSaveStatus === 'error'
                  ? 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                  : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/25'
              }`}
            >
              <CheckCircle2 className="w-2.5 h-2.5" />
              <span>
                {autoSaveStatus === 'saving'
                  ? 'Menyimpan...'
                  : autoSaveStatus === 'error'
                  ? 'Cek Draft'
                  : lastAutoSavedAt
                  ? `Draft ${new Date(lastAutoSavedAt).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}`
                  : 'Tersimpan'}
              </span>
            </button>
          )}
        </div>

        {/* Right: Collaboration, Cloud, Preview & Publish */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onOpenCollaboration}
            className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/90 whitespace-nowrap shrink-0"
          >
            <Users className="w-3 h-3 text-sky-400" />
            <span>Tim ({collaboratorCount})</span>
            {wsConnected && (
              <span className="hidden xl:inline text-[10px] text-emerald-400 font-mono">
                LIVE
              </span>
            )}
          </button>

          {userDisplayName ? (
            <div className="hidden xl:flex items-center gap-1">
              <button
                type="button"
                onClick={onSaveCloud}
                disabled={isSavingCloud}
                className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 whitespace-nowrap shrink-0"
              >
                <Cloud className="w-3 h-3 text-sky-400" />
                <span>{isSavingCloud ? 'Menyimpan...' : 'Cloud'}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Keluar akun Google"
                title={`Masuk sebagai ${userDisplayName} — Klik untuk keluar`}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700"
              >
                <LogOut className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="hidden xl:flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 whitespace-nowrap shrink-0"
            >
              <Cloud className="w-3 h-3 text-sky-400" />
              <span>Cloud</span>
            </button>
          )}

          {onOpenPreviewThisSlide && (
            <button
              type="button"
              onClick={onOpenPreviewThisSlide}
              title={`Preview cepat hanya Slide ${activeSlideLabel}`}
              className="hidden md:flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-sky-200 border border-slate-600 whitespace-nowrap shrink-0 transition-colors"
            >
              <Play className="w-3 h-3 text-emerald-400" />
              <span>Slide Ini</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenPreview}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold bg-slate-700 hover:bg-slate-600 text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Play className="w-3 h-3 fill-current text-sky-300" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={onOpenPublish}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold bg-[#0082C8] hover:bg-[#0369A1] text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Upload className="w-3 h-3" />
            <span>Publish</span>
          </button>
        </div>
      </div>

      {/* 2. Authentic Storyline 360 Ribbon Menu Bar (Blue File Tab + White Active Tab) */}
      {workspaceMode !== 'analytics' && (
        <>
          <div className="h-7 px-2 bg-[#2C333B] flex items-center justify-between gap-1.5 border-b border-slate-700/80 overflow-hidden">
            <div className="flex items-end gap-0.5 overflow-x-auto no-scrollbar min-w-0 h-full pt-0.5">
              {/* Classic Storyline Blue File Button */}
              <div className="relative shrink-0 h-full flex items-end">
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === 'file' ? null : 'file')}
                  aria-expanded={openMenu === 'file'}
                  className="px-3 h-[25px] text-[11px] font-semibold rounded-t-xs bg-[#0078B8] hover:bg-[#0088D1] text-white transition-colors whitespace-nowrap shrink-0 mr-1"
                >
                  File
                </button>
              </div>

              <div
                className="flex items-end gap-0.5 h-full"
                role="tablist"
                aria-label="Menu Ribbon Storyline"
              >
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        onSelectTab(tab.id);
                        if (ribbonMinimized) toggleRibbonMinimized(false);
                        setOpenMenu(null);
                      }}
                      onDoubleClick={() => toggleRibbonMinimized()}
                      title={
                        ribbonMinimized
                          ? `Klik untuk membuka tab ${tab.label}`
                          : `Tab ${tab.label} (Klik 2x untuk minimize Ribbon)`
                      }
                      className={`px-2 sm:px-2.5 h-[25px] text-[11px] rounded-t-xs transition-colors whitespace-nowrap shrink-0 ${
                        isActive && !ribbonMinimized
                          ? 'bg-[#F3F4F6] text-slate-900 font-semibold shadow-2xs'
                          : isActive && ribbonMinimized
                          ? 'bg-slate-600/80 text-white font-semibold'
                          : 'text-slate-200 hover:text-white hover:bg-slate-700/70 font-medium'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] shrink-0">
              <div className="hidden lg:flex items-center gap-1.5 shrink-0">
                {onOpenSlideMasterModal && (
                  <button
                    type="button"
                    data-testid="quick-open-slide-master-btn"
                    onClick={onOpenSlideMasterModal}
                    title="Slide Master & Tema Warna Global 1-Klik — atur warna merek, font, logo header & footer untuk semua slide"
                    className={`flex items-center gap-1 px-2 h-[22px] rounded border font-semibold whitespace-nowrap transition-colors ${
                      activeMaster.enabled
                        ? 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/45 text-amber-200 hover:text-white'
                        : 'bg-white/10 hover:bg-white/20 border-white/20 text-slate-200 hover:text-white'
                    }`}
                  >
                    <Stamp className="w-3 h-3 text-amber-300" />
                    <span>Slide Master{activeMaster.enabled ? ' ✓' : ''}</span>
                  </button>
                )}
                {onOpenAutoChoreograph && (
                  <button
                    type="button"
                    onClick={onOpenAutoChoreograph}
                    title="AI Sutradara Animasi 1-Klik — atur animasi, durasi & transisi otomatis"
                    className="flex items-center gap-1 px-2 h-[22px] rounded bg-gradient-to-r from-sky-500/25 to-indigo-500/25 hover:from-sky-500/35 hover:to-indigo-500/35 border border-sky-400/40 text-sky-200 hover:text-white font-semibold whitespace-nowrap transition-colors"
                  >
                    <Wand2 className="w-3 h-3 text-sky-300" />
                    <span>Auto Animasi</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenAiGenerator}
                  title="AI Course Builder — susun seluruh modul otomatis"
                  className="hidden xl:flex items-center gap-1 px-1.5 h-[22px] rounded text-sky-300 hover:text-sky-200 hover:bg-slate-700/60 font-medium whitespace-nowrap"
                >
                  <Sparkles className="w-3 h-3" />
                  <span className="hidden 2xl:inline">AI Course Builder</span>
                  <span className="2xl:hidden">AI Builder</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenPptxImport}
                  title="Import presentasi PowerPoint (.pptx)"
                  className="hidden xl:flex items-center gap-1 px-1.5 h-[22px] rounded text-slate-300 hover:text-white hover:bg-slate-700/60 font-medium whitespace-nowrap"
                >
                  <FileUp className="w-3 h-3" />
                  <span className="hidden 2xl:inline">Import PowerPoint</span>
                  <span className="2xl:hidden">Import PPT</span>
                </button>
              </div>

              {/* Always-visible Ribbon Minimize / Expand Toggle */}
              <button
                type="button"
                data-testid="toggle-ribbon-minimize-btn"
                onClick={() => toggleRibbonMinimized()}
                title={
                  ribbonMinimized
                    ? 'Perluas Ribbon Menu agar semua tombol terlihat'
                    : 'Minimize Ribbon Menu agar area kanvas lebih luas'
                }
                aria-label={ribbonMinimized ? 'Perluas Ribbon Menu' : 'Minimize Ribbon Menu'}
                className={`flex items-center gap-1 px-2 h-[22px] rounded text-[10.5px] font-semibold transition-colors shrink-0 border ${
                  ribbonMinimized
                    ? 'bg-sky-500/25 border-sky-400/50 text-sky-200 hover:bg-sky-500/35 hover:text-white'
                    : 'bg-slate-700/70 border-slate-600 text-slate-200 hover:bg-slate-600 hover:text-white'
                }`}
              >
                {ribbonMinimized ? (
                  <>
                    <ChevronDown className="w-3 h-3" />
                    <span className="hidden sm:inline">Perluas</span>
                  </>
                ) : (
                  <>
                    <ChevronUp className="w-3 h-3" />
                    <span className="hidden sm:inline">Minimize</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* File Dropdown Menu */}
          {openMenu === 'file' && (
            <div className="absolute left-2 top-[64px] w-76 bg-white text-slate-800 rounded-md shadow-xl border border-slate-300 py-1.5 z-50 text-xs">
              <div className="px-3 py-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <span>File Proyek (.story)</span>
                {projectSizeLabel && (
                  <span className="font-mono text-slate-500 normal-case">{projectSizeLabel}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onOpenProjectFile();
                }}
                className="w-full px-3 py-2 text-left hover:bg-sky-50 flex items-center justify-between gap-2 font-medium"
              >
                <span className="flex items-center gap-2.5">
                  <FolderOpen className="w-4 h-4 text-sky-600" />
                  <span>Buka Proyek (.story)</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Ctrl+O</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onSaveProjectFile();
                }}
                className="w-full px-3 py-2 text-left hover:bg-sky-50 flex items-center justify-between gap-2 font-medium"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Save className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="truncate">
                    {activeLinkedFilename
                      ? `Simpan (${activeLinkedFilename})`
                      : 'Simpan Proyek (.story)'}
                  </span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono shrink-0">Ctrl+S</span>
              </button>
              {onSaveProjectFileAs && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onSaveProjectFileAs();
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-sky-50 flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2.5">
                    <FilePlus2 className="w-4 h-4 text-teal-600" />
                    <span>Simpan Sebagai (Save As .story)</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Ctrl+Shift+S</span>
                </button>
              )}
              {onOpenVersionHistory && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenVersionHistory();
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-sky-50 flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2.5">
                    <History className="w-4 h-4 text-indigo-600" />
                    <span>Riwayat Versi & Cadangan Lokal</span>
                  </span>
                  <span className="text-[10px] font-mono font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                    {snapshotCount}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onSaveCloud();
                }}
                className="w-full px-3 py-2 text-left hover:bg-sky-50 flex items-center gap-2.5"
              >
                <Cloud className="w-4 h-4 text-sky-600" />
                <span>Simpan ke Firebase Cloud</span>
              </button>
              <div className="my-1 border-t border-slate-200" />
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onOpenPptxImport();
                }}
                className="w-full px-3 py-2 text-left hover:bg-sky-50 flex items-center gap-2.5"
              >
                <FileUp className="w-4 h-4 text-amber-600" />
                <span>Import dari PowerPoint (.pptx)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onOpenTemplates();
                }}
                className="w-full px-3 py-2 text-left hover:bg-sky-50 flex items-center gap-2.5"
              >
                <LayoutTemplate className="w-4 h-4 text-teal-600" />
                <span>Galeri Template Interaktif</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onOpenAiGenerator();
                }}
                className="w-full px-3 py-2 text-left hover:bg-sky-50 flex items-center gap-2.5"
              >
                <Sparkles className="w-4 h-4 text-sky-600" />
                <span>Generate Materi dengan AI</span>
              </button>
              <div className="my-1 border-t border-slate-200" />
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onOpenPublish();
                }}
                className="w-full px-3 py-2 text-left hover:bg-sky-50 font-semibold text-sky-800 flex items-center gap-2.5"
              >
                <Upload className="w-4 h-4 text-sky-600" />
                <span>Publish SCORM 1.2 / xAPI / HTML5</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onOpenExportMp4();
                }}
                className="w-full px-3 py-2 text-left hover:bg-emerald-50 font-semibold text-emerald-800 flex items-center gap-2.5"
              >
                <Clapperboard className="w-4 h-4 text-emerald-600" />
                <span>Ekspor Video Presentasi MP4 (.mp4)</span>
              </button>
            </div>
          )}

          {/* 3. Authentic Storyline 360 Tall Grouped Contextual Ribbon (Collapsible, Zero Scroll!) */}
          {!ribbonMinimized && (
          <div className="min-h-[72px] px-2 py-0.5 bg-[#F3F4F6] text-slate-800 border-b border-slate-300 flex items-stretch gap-0.5 overflow-visible relative">
            {/* HOME TAB */}
            {activeTab === 'home' && (
              <>
                <StorylineGroup label="Slides">
                  <LargeRibbonBtn
                    icon={<Plus className="w-4 h-4 text-[#0078B8]" />}
                    label="New Slide"
                    onClick={onAddBlankSlide}
                  />
                  <LargeRibbonBtn
                    icon={<LayoutTemplate className="w-4 h-4 text-teal-600" />}
                    label="Templates"
                    onClick={onOpenTemplates}
                  />
                  <LargeRibbonBtn
                    icon={<FileUp className="w-4 h-4 text-amber-600" />}
                    label="Import PPTX"
                    onClick={onOpenPptxImport}
                  />
                </StorylineGroup>

                <StorylineGroup label="Insert">
                  <div className="grid grid-cols-4 grid-rows-2 gap-x-0.5 gap-y-0.5">
                    <CompactRibbonBtn
                      icon={<Type className="w-3.5 h-3.5 text-slate-700" />}
                      label="Text Box"
                      onClick={() => onAddElement('text')}
                    />
                    <CompactRibbonBtn
                      icon={<ImageIcon className="w-3.5 h-3.5 text-sky-600" />}
                      label="Picture"
                      onClick={() => onAddElement('image')}
                    />
                    <CompactRibbonBtn
                      icon={<MousePointerClick className="w-3.5 h-3.5 text-[#0078B8]" />}
                      label="Button"
                      onClick={() => onAddElement('button')}
                    />
                    <CompactRibbonBtn
                      icon={<Video className="w-3.5 h-3.5 text-violet-600" />}
                      label="Video"
                      onClick={() => onAddElement('video')}
                    />
                    <CompactRibbonBtn
                      icon={<Square className="w-3.5 h-3.5 text-indigo-600" />}
                      label="Shape ▾"
                      onClick={() => setOpenMenu(openMenu === 'shapes' ? null : 'shapes')}
                    />
                    <CompactRibbonBtn
                      icon={<Waypoints className="w-3.5 h-3.5 text-teal-600" />}
                      label="Garis Flow ▾"
                      onClick={() => setOpenMenu(openMenu === 'lines' ? null : 'lines')}
                    />
                    <CompactRibbonBtn
                      icon={<MapPin className="w-3.5 h-3.5 text-teal-600" />}
                      label="Hotspot"
                      onClick={() => onAddElement('hotspot')}
                    />
                    <CompactRibbonBtn
                      icon={<UserRoundPlus className="w-3.5 h-3.5 text-[#0078B8]" />}
                      label="Characters"
                      onClick={onOpenCharacterLibrary}
                    />
                  </div>
                  <LargeRibbonBtn
                    icon={<Volume2 className="w-4 h-4 text-emerald-600" />}
                    label="Audio / CC"
                    onClick={onOpenAudioPanel}
                  />
                </StorylineGroup>

                <StorylineGroup label="Interactive & Logic">
                  <LargeRibbonBtn
                    icon={<HelpCircle className="w-4 h-4 text-emerald-600" />}
                    label="8 Jenis Kuis ▾"
                    active={openMenu === 'quiz-gallery'}
                    onClick={() =>
                      setOpenMenu(openMenu === 'quiz-gallery' ? null : 'quiz-gallery')
                    }
                  />
                  <LargeRibbonBtn
                    icon={<Zap className="w-4 h-4 text-amber-600" />}
                    label="Trigger"
                    onClick={onOpenTriggerWizard}
                  />
                  <div className="grid grid-cols-2 grid-rows-2 gap-x-0.5 gap-y-0.5">
                    <CompactRibbonBtn
                      icon={<BarChart3 className="w-3.5 h-3.5 text-amber-600" />}
                      label="Polling"
                      onClick={() => (onAddQuizOfType ? onAddQuizOfType('poll') : onAddQuizSlide())}
                    />
                    <CompactRibbonBtn
                      icon={<Variable className="w-3.5 h-3.5 text-[#0078B8]" />}
                      label="Variables"
                      onClick={onOpenVariables}
                    />
                    <CompactRibbonBtn
                      icon={<Database className="w-3.5 h-3.5 text-teal-700" />}
                      label="Bank Soal"
                      onClick={onOpenQuestionBank}
                    />
                    <CompactRibbonBtn
                      icon={<Layers className="w-3.5 h-3.5 text-slate-700" />}
                      label="New Layer"
                      onClick={onAddLayer}
                    />
                  </div>
                </StorylineGroup>

                <StorylineGroup label="Publish & Preview" last>
                  <LargeRibbonBtn
                    icon={<Play className="w-4 h-4 text-[#0078B8]" />}
                    label="Preview"
                    onClick={onOpenPreview}
                  />
                  <LargeRibbonBtn
                    icon={<Upload className="w-4 h-4 text-emerald-700" />}
                    label="Publish"
                    onClick={onOpenPublish}
                  />
                  <div className="grid grid-cols-2 grid-rows-2 gap-x-0.5 gap-y-0.5">
                    <CompactRibbonBtn
                      icon={
                        navigationMode === 'free' ? (
                          <ShieldCheck className="w-3.5 h-3.5 text-slate-700" />
                        ) : (
                          <Lock
                            className={`w-3.5 h-3.5 ${
                              navigationMode === 'locked' ? 'text-red-600' : 'text-amber-600'
                            }`}
                          />
                        )
                      }
                      label={
                        navigationMode === 'locked'
                          ? 'Player (Lock)'
                          : navigationMode === 'restricted'
                          ? 'Player (Restr)'
                          : 'Player'
                      }
                      active={navigationMode !== 'free'}
                      onClick={onOpenPlayerProperties}
                    />
                    {onOpenPreviewThisSlide ? (
                      <CompactRibbonBtn
                        icon={<Play className="w-3.5 h-3.5 text-emerald-600" />}
                        label="Slide Ini"
                        onClick={onOpenPreviewThisSlide}
                      />
                    ) : (
                      <div />
                    )}
                    <CompactRibbonBtn
                      icon={<Clapperboard className="w-3.5 h-3.5 text-sky-700" />}
                      label="Ekspor MP4"
                      onClick={onOpenExportMp4}
                    />
                    <CompactRibbonBtn
                      icon={<BarChart3 className="w-3.5 h-3.5 text-indigo-600" />}
                      label="Analytics"
                      onClick={() => onChangeWorkspaceMode('analytics')}
                    />
                  </div>
                </StorylineGroup>
              </>
            )}

            {/* INSERT TAB */}
            {activeTab === 'insert' && (
              <>
                <StorylineGroup label="Teks & Media">
                  <LargeRibbonBtn
                    icon={<ImageIcon className="w-4 h-4 text-sky-600" />}
                    label="Picture"
                    onClick={() => onAddElement('image')}
                  />
                  <LargeRibbonBtn
                    icon={<Volume2 className="w-4 h-4 text-emerald-600" />}
                    label="Audio / CC"
                    onClick={onOpenAudioPanel}
                  />
                  <div className="grid grid-cols-3 grid-rows-2 gap-x-0.5 gap-y-0.5">
                    <CompactRibbonBtn
                      icon={<Type className="w-3.5 h-3.5 text-slate-800" />}
                      label="Heading"
                      onClick={() => onAddElement('heading')}
                    />
                    <CompactRibbonBtn
                      icon={<UserRoundPlus className="w-3.5 h-3.5 text-[#0078B8]" />}
                      label="Characters"
                      onClick={onOpenCharacterLibrary}
                    />
                    {onOpenMediaLibrary ? (
                      <CompactRibbonBtn
                        icon={<FolderOpen className="w-3.5 h-3.5 text-amber-600" />}
                        label="Pustaka"
                        onClick={onOpenMediaLibrary}
                      />
                    ) : (
                      <div />
                    )}
                    <CompactRibbonBtn
                      icon={<FileText className="w-3.5 h-3.5 text-slate-600" />}
                      label="Text Box"
                      onClick={() => onAddElement('text')}
                    />
                    <CompactRibbonBtn
                      icon={<Video className="w-3.5 h-3.5 text-violet-600" />}
                      label="Video"
                      onClick={() => onAddElement('video')}
                    />
                    {onOpenIconLibrary ? (
                      <CompactRibbonBtn
                        icon={<Star className="w-3.5 h-3.5 text-indigo-600" />}
                        label="Ikon Vektor"
                        onClick={onOpenIconLibrary}
                      />
                    ) : (
                      <div />
                    )}
                  </div>
                </StorylineGroup>

                <StorylineGroup label="Bentuk & Garis">
                  <LargeRibbonBtn
                    icon={<Square className="w-4 h-4 text-slate-700" />}
                    label="Shapes ▾"
                    active={openMenu === 'shapes'}
                    onClick={() => setOpenMenu(openMenu === 'shapes' ? null : 'shapes')}
                  />
                  <LargeRibbonBtn
                    icon={<Waypoints className="w-4 h-4 text-teal-600" />}
                    label="Garis Flow ▾"
                    active={openMenu === 'lines'}
                    onClick={() => setOpenMenu(openMenu === 'lines' ? null : 'lines')}
                  />
                  <LargeRibbonBtn
                    icon={<MessageSquare className="w-4 h-4 text-amber-600" />}
                    label="Caption"
                    onClick={() => onAddElement('callout')}
                  />
                </StorylineGroup>

                <StorylineGroup label="Objek Interaktif">
                  <LargeRibbonBtn
                    icon={<MousePointerClick className="w-4 h-4 text-[#0078B8]" />}
                    label="Button"
                    onClick={() => onAddElement('button')}
                  />
                  {onAdd3dButton && (
                    <LargeRibbonBtn
                      icon={<Box className="w-4 h-4 text-sky-600" />}
                      label="Tombol 3D"
                      onClick={onAdd3dButton}
                    />
                  )}
                  <div className="grid grid-cols-3 grid-rows-2 gap-x-0.5 gap-y-0.5">
                    {onAddPulsingArrow ? (
                      <CompactRibbonBtn
                        icon={<ArrowBigRight className="w-3.5 h-3.5 text-amber-500" />}
                        label="Panah Klik"
                        onClick={onAddPulsingArrow}
                      />
                    ) : (
                      <div />
                    )}
                    <CompactRibbonBtn
                      icon={<Info className="w-3.5 h-3.5 text-sky-600" />}
                      label="Marker"
                      onClick={() => onAddElement('marker')}
                    />
                    <CompactRibbonBtn
                      icon={<Sliders className="w-3.5 h-3.5 text-emerald-600" />}
                      label="Slider"
                      onClick={() => onAddElement('slider')}
                    />
                    <CompactRibbonBtn
                      icon={<TextCursorInput className="w-3.5 h-3.5 text-indigo-600" />}
                      label="Text Entry"
                      onClick={() => onAddElement('input-field')}
                    />
                    <CompactRibbonBtn
                      icon={<MapPin className="w-3.5 h-3.5 text-teal-600" />}
                      label="Hotspot"
                      onClick={() => onAddElement('hotspot')}
                    />
                  </div>
                </StorylineGroup>

                <StorylineGroup label="Triggers & Layers" last>
                  <LargeRibbonBtn
                    icon={<Zap className="w-4 h-4 text-amber-600" />}
                    label="Trigger"
                    onClick={onOpenTriggerWizard}
                  />
                  <LargeRibbonBtn
                    icon={<Variable className="w-4 h-4 text-[#0078B8]" />}
                    label="Variables"
                    onClick={onOpenVariables}
                  />
                  <LargeRibbonBtn
                    icon={<Layers className="w-4 h-4 text-sky-700" />}
                    label="Slide Layer"
                    onClick={onAddLayer}
                  />
                </StorylineGroup>
              </>
            )}

            {/* SLIDES TAB */}
            {activeTab === 'slides' && (
              <>
                <StorylineGroup label="New Slide">
                  <LargeRibbonBtn
                    icon={<Plus className="w-4 h-4 text-[#0078B8]" />}
                    label="Basic Layout"
                    onClick={onAddBlankSlide}
                  />
                  <LargeRibbonBtn
                    icon={<HelpCircle className="w-4 h-4 text-emerald-600" />}
                    label="8 Jenis Kuis ▾"
                    active={openMenu === 'quiz-gallery'}
                    onClick={() =>
                      setOpenMenu(openMenu === 'quiz-gallery' ? null : 'quiz-gallery')
                    }
                  />
                  <LargeRibbonBtn
                    icon={<BarChart3 className="w-4 h-4 text-amber-600" />}
                    label="Polling"
                    onClick={() => (onAddQuizOfType ? onAddQuizOfType('poll') : onAddQuizSlide())}
                  />
                  <LargeRibbonBtn
                    icon={<GripHorizontal className="w-4 h-4 text-violet-600" />}
                    label="Drag & Drop"
                    onClick={onAddDragDropQuizSlide}
                  />
                  <LargeRibbonBtn
                    icon={<Database className="w-4 h-4 text-teal-700" />}
                    label="Bank Soal"
                    onClick={onOpenQuestionBank}
                  />
                  <LargeRibbonBtn
                    icon={<LayoutTemplate className="w-4 h-4 text-sky-600" />}
                    label="Content Library"
                    onClick={onOpenTemplates}
                  />
                </StorylineGroup>
                <StorylineGroup label="Import & AI" last>
                  <LargeRibbonBtn
                    icon={<FileUp className="w-4 h-4 text-amber-600" />}
                    label="PowerPoint"
                    onClick={onOpenPptxImport}
                  />
                  <LargeRibbonBtn
                    icon={<Sparkles className="w-4 h-4 text-sky-600" />}
                    label="AI Course"
                    onClick={onOpenAiGenerator}
                  />
                </StorylineGroup>
              </>
            )}

            {/* DESIGN TAB — Full Storyline 360 Pro Design Studio */}
            {activeTab === 'design' && (
              <>
                <StorylineGroup label={`Themes (${SLIDE_THEMES.length} Tema)`}>
                  <div className="flex items-center gap-1">
                    {SLIDE_THEMES.slice(0, 4).map((theme) => {
                      const isSelected = currentSlideBg === theme.background;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => {
                            setSelectedThemeId(theme.id);
                            onApplyTheme(theme, false);
                          }}
                          title={`Tema ${theme.name} — klik untuk terapkan ke slide aktif`}
                          aria-label={`Terapkan tema ${theme.name}`}
                          className={`group w-[56px] h-[46px] rounded border p-1 flex flex-col justify-between text-left transition-all shrink-0 ${
                            isSelected
                              ? 'ring-2 ring-[#0078B8] border-white shadow-sm'
                              : 'border-slate-300 hover:border-sky-500'
                          }`}
                          style={{ background: theme.background }}
                        >
                          <span
                            className="block text-[9px] font-bold leading-none truncate"
                            style={{ color: theme.headingColor }}
                          >
                            Aa
                          </span>
                          <div className="flex items-center gap-0.5">
                            <span
                              className="w-2.5 h-1.5 rounded-xs"
                              style={{ backgroundColor: theme.accentColor }}
                            />
                            <span
                              className="w-2.5 h-1.5 rounded-xs opacity-70"
                              style={{ backgroundColor: theme.bodyColor }}
                            />
                          </div>
                          <span
                            className="block text-[8px] font-medium leading-none truncate opacity-90"
                            style={{ color: theme.headingColor }}
                          >
                            {theme.name.split(' ')[0]}
                          </span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setOpenMenu(openMenu === 'all-themes' ? null : 'all-themes')}
                      aria-expanded={openMenu === 'all-themes'}
                      title={`Lihat semua ${SLIDE_THEMES.length} Tema Desain`}
                      className={`h-[46px] px-1.5 rounded border text-[10px] font-semibold flex flex-col items-center justify-center gap-0.5 transition-colors shrink-0 ${
                        openMenu === 'all-themes'
                          ? 'bg-sky-100 border-sky-400 text-sky-900'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-sky-50 hover:border-sky-400'
                      }`}
                    >
                      <span>+{SLIDE_THEMES.length - 4}</span>
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                </StorylineGroup>

                <StorylineGroup label="Warna, Font & Gradien">
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === 'colors' ? null : 'colors')}
                    aria-expanded={openMenu === 'colors'}
                    className={`flex flex-col items-center justify-center px-1.5 h-[48px] rounded border text-[10.5px] font-medium transition-colors shrink-0 ${
                      openMenu === 'colors'
                        ? 'bg-sky-100 border-sky-400 text-sky-900'
                        : 'border-transparent hover:bg-slate-200/80 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-0.5">
                      <Palette className="w-4 h-4 text-[#0078B8]" />
                      <ChevronDown className="w-3 h-3 text-slate-500" />
                    </div>
                    <span className="mt-1 whitespace-nowrap">Warna</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === 'palettes' ? null : 'palettes')}
                    aria-expanded={openMenu === 'palettes'}
                    className={`flex flex-col items-center justify-center px-1.5 h-[48px] rounded border text-[10.5px] font-medium transition-colors shrink-0 ${
                      openMenu === 'palettes'
                        ? 'bg-sky-100 border-sky-400 text-sky-900'
                        : 'border-transparent hover:bg-slate-200/80 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-0.5">
                      <span className="flex items-center gap-0.5">
                        <span className="w-2 h-3.5 rounded-xs bg-[#0284C7]" />
                        <span className="w-2 h-3.5 rounded-xs bg-[#0D9488]" />
                        <span className="w-2 h-3.5 rounded-xs bg-[#F59E0B]" />
                      </span>
                      <ChevronDown className="w-3 h-3 text-slate-500 ml-0.5" />
                    </div>
                    <span className="mt-1 whitespace-nowrap">Palet</span>
                  </button>

                  {onApplyFontPairing && (
                    <button
                      type="button"
                      onClick={() => setOpenMenu(openMenu === 'fonts' ? null : 'fonts')}
                      aria-expanded={openMenu === 'fonts'}
                      className={`flex flex-col items-center justify-center px-1.5 h-[48px] rounded border text-[10.5px] font-medium transition-colors shrink-0 ${
                        openMenu === 'fonts'
                          ? 'bg-indigo-100 border-indigo-400 text-indigo-900'
                          : 'border-transparent hover:bg-slate-200/80 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-0.5">
                        <ALargeSmall className="w-4 h-4 text-indigo-600" />
                        <ChevronDown className="w-3 h-3 text-slate-500" />
                      </div>
                      <span className="mt-1 whitespace-nowrap">Font</span>
                    </button>
                  )}
                </StorylineGroup>

                <StorylineGroup label="Latar & Slide Master">
                  {onUpdateSlideBackgroundDesign && (
                    <button
                      type="button"
                      onClick={() => setOpenMenu(openMenu === 'bg-media' ? null : 'bg-media')}
                      aria-expanded={openMenu === 'bg-media'}
                      className={`flex flex-col items-center justify-center px-1.5 h-[48px] rounded border text-[10.5px] font-medium transition-colors shrink-0 ${
                        openMenu === 'bg-media' || currentSlideBgImage || (currentSlidePattern && currentSlidePattern !== 'none')
                          ? 'bg-sky-100 border-sky-400 text-sky-900'
                          : 'border-transparent hover:bg-slate-200/80 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-0.5">
                        <ImageIcon className="w-4 h-4 text-teal-600" />
                        <ChevronDown className="w-3 h-3 text-slate-500" />
                      </div>
                      <span className="mt-1 whitespace-nowrap">Gambar & Pola</span>
                    </button>
                  )}

                  {(onOpenSlideMasterModal || onUpdateSlideMaster) && (
                    <button
                      type="button"
                      data-testid="design-open-slide-master-btn"
                      onClick={() => {
                        if (onOpenSlideMasterModal) {
                          setOpenMenu(null);
                          onOpenSlideMasterModal();
                        } else {
                          setOpenMenu(openMenu === 'slide-master' ? null : 'slide-master');
                        }
                      }}
                      title="Buka Studio Slide Master & Tema Warna Global 1-Klik (Logo, Font, Palet Merek, Footer, Import PPTX)"
                      className={`flex flex-col items-center justify-center px-2 h-[48px] rounded border text-[10.5px] font-semibold transition-colors shrink-0 ${
                        openMenu === 'slide-master' || activeMaster.enabled
                          ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs'
                          : 'bg-amber-50/70 border-amber-300/80 hover:bg-amber-100 text-amber-950'
                      }`}
                    >
                      <Stamp className="w-4 h-4 text-amber-600" />
                      <span className="mt-1 whitespace-nowrap">
                        Slide Master{activeMaster.enabled ? ' ✓' : ''}
                      </span>
                    </button>
                  )}

                  <label
                    className="flex flex-col items-center justify-center px-1 cursor-pointer"
                    title="Pilih warna latar kustom (Color Picker)"
                  >
                    <input
                      type="color"
                      aria-label="Pilih warna latar slide kustom"
                      value={currentSlideBg.startsWith('#') ? currentSlideBg : '#0F172A'}
                      onChange={(e) => onChangeSlideBg(e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border border-slate-300 bg-white p-0.5"
                    />
                    <span className="text-[10px] text-slate-600 leading-none mt-1">
                      Latar
                    </span>
                  </label>
                </StorylineGroup>

                <StorylineGroup label="Terapkan & Brand Kit" last>
                  <div className="grid grid-cols-2 grid-rows-2 gap-x-0.5 gap-y-0.5">
                    {onExtractBrandKitToAll ? (
                      <CompactRibbonBtn
                        icon={<Pipette className="w-3.5 h-3.5 text-rose-600" />}
                        label="Ambil Tema PPT"
                        onClick={onExtractBrandKitToAll}
                      />
                    ) : (
                      <div />
                    )}
                    <CompactRibbonBtn
                      icon={<CopyCheck className="w-3.5 h-3.5 text-emerald-700" />}
                      label="Latar ke Semua"
                      onClick={() => onApplyBgToAllSlides(currentSlideBg)}
                    />
                    <CompactRibbonBtn
                      icon={<Wand2 className="w-3.5 h-3.5 text-indigo-600" />}
                      label="Tema ke Semua"
                      onClick={() => onApplyTheme(currentTheme, true)}
                    />
                    {onResetSlideDesign ? (
                      <CompactRibbonBtn
                        icon={<RotateCcw className="w-3.5 h-3.5 text-slate-600" />}
                        label="Reset Slide"
                        onClick={onResetSlideDesign}
                      />
                    ) : (
                      <div />
                    )}
                  </div>
                </StorylineGroup>
              </>
            )}

            {/* TRANSITIONS TAB — All 14 Dasar, Dinamis & 3D Transitions in 2 Clean Rows */}
            {activeTab === 'transitions' && (
              <>
                <StorylineGroup label="Transisi Slide (Dasar, Dinamis & 3D)">
                  <div className="grid grid-cols-7 grid-rows-2 gap-1">
                    {SLIDE_TRANSITIONS.map((tr) => {
                      const isActive = currentSlideTransition === tr.id;
                      const is3D = tr.category === '3D';
                      return (
                        <button
                          key={tr.id}
                          type="button"
                          onClick={() => {
                            onChangeSlideTransition(tr.id);
                            onReplayAnimations();
                          }}
                          title={`${tr.label} (${tr.category})`}
                          className={`relative px-2 h-[22px] rounded border text-[10px] font-medium flex items-center gap-1 transition-colors whitespace-nowrap ${
                            isActive
                              ? 'bg-sky-100 border-[#0078B8] text-sky-950 font-semibold shadow-2xs'
                              : is3D
                              ? 'bg-indigo-50/70 border-indigo-200 text-indigo-950 hover:bg-indigo-100/70'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Film
                            className={`w-3 h-3 shrink-0 ${
                              is3D ? 'text-indigo-600' : 'text-[#0078B8]'
                            }`}
                          />
                          <span className="truncate">{tr.label}</span>
                          {is3D && (
                            <span className="px-0.5 rounded bg-indigo-600 text-[7.5px] font-bold text-white leading-tight shrink-0">
                              3D
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </StorylineGroup>
                <StorylineGroup label="Pratinjau & Terapkan" last>
                  <LargeRibbonBtn
                    icon={<Play className="w-4 h-4 text-[#0078B8]" />}
                    label="Putar Transisi"
                    onClick={onReplayAnimations}
                  />
                  {onApplyTransitionToAllSlides && (
                    <LargeRibbonBtn
                      icon={<CopyCheck className="w-4 h-4 text-emerald-700" />}
                      label="Semua Slide"
                      onClick={() => onApplyTransitionToAllSlides(currentSlideTransition)}
                    />
                  )}
                </StorylineGroup>
              </>
            )}

            {/* ANIMATIONS TAB — Auto-Director + 36 Entrance + 30 Modern Emphasis + Timing & Easing */}
            {activeTab === 'animations' && (
              <>
                {onOpenAutoChoreograph && (
                  <StorylineGroup label="Sutradara 1-Klik">
                    <button
                      type="button"
                      onClick={onOpenAutoChoreograph}
                      title="Otomatis buat animasi, emphasis, transisi & timing untuk seluruh objek slide dalam 1 klik"
                      className="px-2.5 h-[48px] rounded border border-sky-400 bg-gradient-to-b from-sky-500 to-[#0078B8] hover:from-sky-600 hover:to-[#0369A1] text-white flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold shadow-xs shrink-0 transition-all"
                    >
                      <Wand2 className="w-4 h-4 text-sky-100" />
                      <span>Auto Animasi</span>
                    </button>
                  </StorylineGroup>
                )}
                <StorylineGroup label="Entrance Animation (36 Efek)">
                  <div className="flex items-center gap-1">
                    {ENTRANCE_ANIMATIONS.slice(0, 6).map((anim) => {
                      const isActive = activeEntrance === anim.id;
                      return (
                        <button
                          key={anim.id}
                          type="button"
                          disabled={!hasSelectedElement}
                          onClick={() => onApplyAnimation(anim.id)}
                          title={anim.label}
                          className={`w-[54px] h-[48px] rounded border flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors shrink-0 disabled:opacity-40 ${
                            isActive
                              ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold shadow-2xs'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              anim.id === 'none'
                                ? 'text-slate-400'
                                : 'text-emerald-600 fill-emerald-500/20'
                            }`}
                          />
                          <span className="truncate max-w-[48px]">{anim.shortLabel}</span>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      disabled={!hasSelectedElement}
                      onClick={() =>
                        setOpenMenu(openMenu === 'all-anims' ? null : 'all-anims')
                      }
                      aria-expanded={openMenu === 'all-anims'}
                      title="Buka Galeri Lengkap 36 Animasi Masuk"
                      className={`px-2 h-[48px] rounded border flex flex-col items-center justify-center gap-1 text-[10px] font-semibold shrink-0 disabled:opacity-40 ${
                        openMenu === 'all-anims' ||
                        !ENTRANCE_ANIMATIONS.slice(0, 6).some((a) => a.id === activeEntrance)
                          ? 'bg-sky-100 border-[#0078B8] text-sky-950 shadow-2xs'
                          : 'bg-white border-slate-300 text-[#0078B8] hover:bg-sky-50'
                      }`}
                    >
                      <div className="flex items-center gap-0.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <ChevronDown className="w-3 h-3" />
                      </div>
                      <span>Semua (36)</span>
                    </button>
                  </div>
                </StorylineGroup>

                {onApplyExitAnimation && (
                  <StorylineGroup label="Exit Animation (10 Efek)">
                    <div className="flex items-center gap-1">
                      {(['none', 'fade-out', 'zoom-out'] as ExitAnimationType[]).map((exitId) => {
                        const preset = EXIT_ANIMATIONS.find((x) => x.id === exitId)!;
                        const isActive = activeExit === exitId;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            disabled={!hasSelectedElement}
                            onClick={() => onApplyExitAnimation(preset.id)}
                            title={preset.label}
                            className={`w-[54px] h-[48px] rounded border flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors shrink-0 disabled:opacity-40 ${
                              isActive
                                ? 'bg-rose-50 border-rose-500 text-rose-950 font-semibold shadow-2xs'
                                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <LogOut
                              className={`w-3.5 h-3.5 ${
                                preset.id === 'none' ? 'text-slate-400' : 'text-rose-600'
                              }`}
                            />
                            <span className="truncate max-w-[48px]">{preset.shortLabel}</span>
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        disabled={!hasSelectedElement}
                        onClick={() =>
                          setOpenMenu(openMenu === 'exit-anims' ? null : 'exit-anims')
                        }
                        aria-expanded={openMenu === 'exit-anims'}
                        title="Buka Galeri Semua Efek Animasi Keluar"
                        className={`px-2 h-[48px] rounded border flex flex-col items-center justify-center gap-1 text-[10px] font-semibold shrink-0 disabled:opacity-40 ${
                          openMenu === 'exit-anims' ||
                          !['none', 'fade-out', 'zoom-out'].includes(activeExit)
                            ? 'bg-rose-50 border-rose-500 text-rose-950 shadow-2xs'
                            : 'bg-white border-slate-300 text-rose-700 hover:bg-rose-50'
                        }`}
                      >
                        <div className="flex items-center gap-0.5">
                          <LogOut className="w-3.5 h-3.5" />
                          <ChevronDown className="w-3 h-3" />
                        </div>
                        <span className="max-w-[66px] truncate">
                          {activeExit !== 'none' &&
                          !['fade-out', 'zoom-out'].includes(activeExit)
                            ? EXIT_ANIMATIONS.find((x) => x.id === activeExit)?.shortLabel ??
                              'Keluar'
                            : `Semua (${EXIT_ANIMATIONS.length})`}
                        </span>
                      </button>
                    </div>
                  </StorylineGroup>
                )}

                <StorylineGroup label="Emphasis">
                  <button
                    type="button"
                    disabled={!hasSelectedElement}
                    onClick={() =>
                      setOpenMenu(openMenu === 'emphasis' ? null : 'emphasis')
                    }
                    aria-expanded={openMenu === 'emphasis'}
                    className={`px-2 h-[48px] rounded border flex flex-col items-center justify-center gap-1 text-[10px] font-semibold shrink-0 disabled:opacity-40 ${
                      activeEmphasis !== 'none'
                        ? 'bg-amber-50 border-amber-500 text-amber-950'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-0.5">
                      <Sparkle className="w-3.5 h-3.5 text-amber-600" />
                      <ChevronDown className="w-3 h-3 text-slate-500" />
                    </div>
                    <span className="whitespace-nowrap max-w-[72px] truncate">
                      {EMPHASIS_ANIMATIONS.find((e) => e.id === activeEmphasis)?.label ??
                        'Emphasis'}
                    </span>
                  </button>
                </StorylineGroup>

                <StorylineGroup label="Timing & Easing">
                  <div className="grid grid-cols-4 gap-1 items-center text-[10px]">
                    <label className="flex flex-col gap-0.5">
                      <span className="text-slate-500">Masuk (s)</span>
                      <input
                        type="number"
                        step="0.1"
                        min={0.15}
                        max={2.5}
                        disabled={!hasSelectedElement}
                        value={activeDurationSec}
                        onChange={(e) =>
                          onUpdateAnimationTiming({
                            durationMs: Math.max(150, Math.round(Number(e.target.value) * 1000)),
                          })
                        }
                        className="w-12 px-1 py-0.5 rounded border border-slate-300 bg-white font-mono text-[11px] disabled:opacity-40"
                      />
                    </label>
                    <label className="flex flex-col gap-0.5">
                      <span className="text-slate-500">Keluar (s)</span>
                      <input
                        type="number"
                        step="0.1"
                        min={0.15}
                        max={2.5}
                        disabled={!hasSelectedElement || activeExit === 'none'}
                        value={activeExitDurationSec}
                        onChange={(e) =>
                          onUpdateAnimationTiming({
                            exitDurationMs: Math.max(
                              150,
                              Math.round((Number(e.target.value) || 0.42) * 1000)
                            ),
                          })
                        }
                        className="w-12 px-1 py-0.5 rounded border border-slate-300 bg-white font-mono text-[11px] disabled:opacity-40"
                      />
                    </label>
                    <label className="flex flex-col gap-0.5">
                      <span className="text-slate-500">Muncul (s)</span>
                      <input
                        type="number"
                        step="0.1"
                        min={0}
                        max={Math.max(60, Math.round(activeSlideDuration))}
                        disabled={!hasSelectedElement}
                        value={activeDelaySec}
                        onChange={(e) => {
                          const maxSec = Math.max(60, Math.round(activeSlideDuration));
                          const sec = Math.max(0, Math.min(maxSec, Number(e.target.value) || 0));
                          onUpdateAnimationTiming({
                            delayMs: Math.round(sec * 1000),
                          });
                        }}
                        className="w-12 px-1 py-0.5 rounded border border-slate-300 bg-white font-mono text-[11px] disabled:opacity-40"
                      />
                    </label>
                    <label className="flex flex-col gap-0.5">
                      <span className="text-slate-500">Easing</span>
                      <select
                        disabled={!hasSelectedElement}
                        value={activeEasing}
                        onChange={(e) =>
                          onUpdateAnimationTiming({
                            easing: e.target.value as AnimationEasing,
                          })
                        }
                        className="w-20 px-1 py-0.5 rounded border border-slate-300 bg-white text-[11px] disabled:opacity-40"
                      >
                        {ANIMATION_EASINGS.map((ease) => (
                          <option key={ease.id} value={ease.id}>
                            {ease.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </StorylineGroup>

                <StorylineGroup label="Painter & Preview" last>
                  {onCopyAnimation && (
                    <LargeRibbonBtn
                      icon={<Wand2 className="w-4 h-4 text-violet-600" />}
                      label="Salin"
                      active={Boolean(isAnimationPainterActive)}
                      disabled={!hasSelectedElement}
                      onClick={onCopyAnimation}
                    />
                  )}
                  <LargeRibbonBtn
                    icon={<Film className="w-4 h-4 text-[#0078B8]" />}
                    label="Putar Masuk"
                    onClick={onReplayAnimations}
                  />
                  {onReplayExitAnimation && (
                    <LargeRibbonBtn
                      icon={<LogOut className="w-4 h-4 text-rose-600" />}
                      label="Tes Keluar"
                      disabled={!hasSelectedElement || activeExit === 'none'}
                      onClick={onReplayExitAnimation}
                    />
                  )}
                  {onOpenPreviewThisSlide && (
                    <LargeRibbonBtn
                      icon={<Play className="w-4 h-4 text-emerald-600" />}
                      label="Slide Ini"
                      onClick={onOpenPreviewThisSlide}
                    />
                  )}
                </StorylineGroup>
              </>
            )}

            {/* VIEW TAB */}
            {activeTab === 'view' && (
              <>
                <StorylineGroup label="Views">
                  <LargeRibbonBtn
                    icon={<GitBranch className="w-5 h-5 text-[#0078B8]" />}
                    label="Story View"
                    active={workspaceMode === 'story'}
                    onClick={() => onChangeWorkspaceMode('story')}
                  />
                  <LargeRibbonBtn
                    icon={<LayoutTemplate className="w-5 h-5 text-slate-700" />}
                    label="Slide View"
                    active={workspaceMode === 'slide'}
                    onClick={() => onChangeWorkspaceMode('slide')}
                  />
                  <LargeRibbonBtn
                    icon={<BarChart3 className="w-5 h-5 text-indigo-600" />}
                    label="Analytics"
                    onClick={() => onChangeWorkspaceMode('analytics')}
                  />
                </StorylineGroup>
                <StorylineGroup label="Show / Guides">
                  <LargeRibbonBtn
                    icon={<Ruler className="w-5 h-5 text-slate-700" />}
                    label={showRulers ? 'Ruler Aktif' : 'Ruler Mati'}
                    active={showRulers}
                    onClick={onToggleRulers}
                  />
                  <LargeRibbonBtn
                    icon={<Grid3X3 className="w-5 h-5 text-sky-700" />}
                    label={showGrid ? 'Grid Aktif' : 'Grid Mati'}
                    active={showGrid}
                    onClick={onToggleGrid}
                  />
                </StorylineGroup>
                <StorylineGroup label="Zoom">
                  <LargeRibbonBtn
                    icon={<Maximize2 className="w-5 h-5 text-teal-700" />}
                    label="Fit to Window"
                    onClick={onFitZoom}
                  />
                </StorylineGroup>
                <StorylineGroup label="Player">
                  <LargeRibbonBtn
                    icon={<Lock className="w-5 h-5 text-amber-600" />}
                    label="Player Properties"
                    active={navigationMode !== 'free'}
                    onClick={onOpenPlayerProperties}
                  />
                </StorylineGroup>
                <StorylineGroup label="Alat & Bantuan" last>
                  {onOpenFindReplace && (
                    <LargeRibbonBtn
                      icon={<Replace className="w-5 h-5 text-[#0078B8]" />}
                      label="Cari & Ganti"
                      onClick={onOpenFindReplace}
                    />
                  )}
                  {onOpenShortcutsHelp && (
                    <LargeRibbonBtn
                      icon={<Keyboard className="w-5 h-5 text-slate-700" />}
                      label="Shortcut (?)"
                      onClick={onOpenShortcutsHelp}
                    />
                  )}
                </StorylineGroup>
              </>
            )}

            {/* QUIZ TAB */}
            {activeTab === 'quiz' && (
              <>
                <StorylineGroup label="Question View">
                  <LargeRibbonBtn
                    icon={<SlidersHorizontal className="w-5 h-5 text-[#0078B8]" />}
                    label="Form View"
                    active={workspaceMode === 'quiz-form'}
                    onClick={() => onChangeWorkspaceMode('quiz-form')}
                  />
                  <LargeRibbonBtn
                    icon={<CheckSquare className="w-5 h-5 text-slate-700" />}
                    label="Slide View"
                    active={workspaceMode === 'slide'}
                    onClick={() => onChangeWorkspaceMode('slide')}
                  />
                  {activeSlideIsQuiz && (
                    <LargeRibbonBtn
                      icon={<Trash2 className="w-5 h-5 text-red-600" />}
                      label="Hapus Kuis"
                      onClick={onDeleteQuiz}
                    />
                  )}
                </StorylineGroup>
                <StorylineGroup label="Create Quiz (8 Jenis) & Polling" last>
                  <LargeRibbonBtn
                    icon={<Plus className="w-5 h-5 text-emerald-700" />}
                    label="Pilih 8 Kuis ▾"
                    active={openMenu === 'quiz-gallery'}
                    onClick={() =>
                      setOpenMenu(openMenu === 'quiz-gallery' ? null : 'quiz-gallery')
                    }
                  />
                  <LargeRibbonBtn
                    icon={<BarChart3 className="w-5 h-5 text-amber-600" />}
                    label="Polling"
                    onClick={() => (onAddQuizOfType ? onAddQuizOfType('poll') : onAddQuizSlide())}
                  />
                  <LargeRibbonBtn
                    icon={<GripHorizontal className="w-5 h-5 text-violet-600" />}
                    label="Drag & Drop"
                    onClick={onAddDragDropQuizSlide}
                  />
                  <LargeRibbonBtn
                    icon={<Database className="w-5 h-5 text-teal-700" />}
                    label="Bank Soal"
                    onClick={onOpenQuestionBank}
                  />
                </StorylineGroup>
              </>
            )}
          </div>
          )}

          {/* POPOVER: 8 Graded Quiz Types + Interactive Polling Gallery */}
          {openMenu === 'quiz-gallery' && (
            <div className="absolute left-3 sm:left-32 top-[142px] w-[560px] max-w-[94vw] max-h-[70vh] overflow-y-auto bg-white text-slate-800 rounded-lg shadow-2xl border border-slate-300 p-4 z-50 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <div className="text-xs font-display font-bold text-slate-900">
                    Tambah Slide Kuis (8 Jenis) & Polling Interaktif
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Warna nuansa kuis otomatis menyesuaikan desain materi Anda
                  </div>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Auto-Theme
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {QUIZ_TYPE_CATALOG.map((qt) => (
                  <button
                    key={qt.id}
                    type="button"
                    onClick={() => {
                      if (onAddQuizOfType) onAddQuizOfType(qt.id);
                      else if (qt.id === 'drag-drop') onAddDragDropQuizSlide();
                      else onAddQuizSlide();
                      setOpenMenu(null);
                    }}
                    className={`text-left p-2.5 rounded-lg border transition-colors ${
                      qt.isPoll
                        ? 'sm:col-span-2 border-amber-300 bg-amber-50/70 hover:bg-amber-100/70'
                        : 'border-slate-200 bg-slate-50/70 hover:bg-sky-50 hover:border-sky-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        {qt.isPoll ? (
                          <BarChart3 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        ) : (
                          <HelpCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        <span>{qt.label}</span>
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                          qt.isPoll
                            ? 'bg-amber-200/80 text-amber-900'
                            : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        {qt.isPoll ? 'Polling' : 'Kuis'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                      {qt.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* POPOVER: Storyline 360 Full Shapes Gallery (75+ Shapes) */}
          {openMenu === 'shapes' && (
            <ShapeGalleryPopover
              recentShapeIds={recentShapeIds}
              onSelectShape={handlePickShape}
              onSelectTextBox={() => {
                onAddElement('text');
                setOpenMenu(null);
              }}
            />
          )}

          {/* POPOVER: Quick Lines & Flow Connectors Gallery */}
          {openMenu === 'lines' && (
            <LinesGalleryPopover onSelectLine={handlePickShape} />
          )}

          {/* POPOVER: 36 Background Colors & Gradients Gallery */}
          {openMenu === 'colors' && (
            <div className="absolute left-3 sm:left-48 top-[142px] w-[360px] max-w-[calc(100vw-24px)] bg-white text-slate-800 rounded-lg shadow-2xl border border-slate-300 p-3.5 z-50">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-display font-bold text-slate-900">
                  Pilih Warna & Gradien Latar Slide (36)
                </span>
                <button
                  type="button"
                  onClick={() => onApplyBgToAllSlides(currentSlideBg)}
                  className="text-[11px] font-semibold text-[#0078B8] hover:underline"
                >
                  Terapkan ke Semua
                </button>
              </div>

              <div className="flex items-center gap-1 mb-3 bg-slate-100 p-1 rounded">
                {(['Gradien', 'Terang', 'Pastel', 'Gelap'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setBgCategory(cat)}
                    className={`flex-1 py-1 text-[11px] font-medium rounded transition-colors ${
                      bgCategory === cat
                        ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-2">
                {SLIDE_BG_SWATCHES.filter((s) => s.category === bgCategory).map((swatch) => (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => {
                      onChangeSlideBg(swatch.value);
                      setOpenMenu(null);
                    }}
                    className={`group flex flex-col items-start p-1 rounded border transition-all ${
                      currentSlideBg === swatch.value
                        ? 'border-[#0078B8] ring-1 ring-[#0078B8] bg-sky-50'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <span
                      className="w-full h-9 rounded-xs border border-black/10 block"
                      style={{ background: swatch.value }}
                    />
                    <span className="text-[10px] text-slate-700 font-medium mt-1 truncate w-full text-left">
                      {swatch.label}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-700 font-semibold">
                    Warna Solid Kustom:
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label="Pemilih warna hex kustom"
                      value={currentSlideBg.startsWith('#') ? currentSlideBg : '#0284C7'}
                      onChange={(e) => onChangeSlideBg(e.target.value)}
                      className="w-7 h-7 rounded cursor-pointer border border-slate-300"
                    />
                    <span className="font-mono text-[11px] text-slate-600 max-w-[110px] truncate">
                      {currentSlideBg.startsWith('#') ? currentSlideBg : 'Gradien Aktif'}
                    </span>
                  </div>
                </div>

                {/* Custom Gradient Builder */}
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                      <SparklesIcon className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Pembuat Gradien Sendiri</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">{customGradAngle}°</span>
                  </div>
                  <div
                    className="w-full h-8 rounded border border-black/15 shadow-inner"
                    style={{ background: customGradientCss }}
                  />
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1 text-[10px] text-slate-600">
                      <input
                        type="color"
                        value={customGradColor1}
                        onChange={(e) => setCustomGradColor1(e.target.value)}
                        className="w-6 h-6 rounded border border-slate-300 cursor-pointer"
                      />
                      <span>Warna 1</span>
                    </label>
                    <label className="flex items-center gap-1 text-[10px] text-slate-600">
                      <input
                        type="color"
                        value={customGradColor2}
                        onChange={(e) => setCustomGradColor2(e.target.value)}
                        className="w-6 h-6 rounded border border-slate-300 cursor-pointer"
                      />
                      <span>Warna 2</span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={15}
                      value={customGradAngle}
                      onChange={(e) => setCustomGradAngle(Number(e.target.value))}
                      className="flex-1 accent-[#0078B8] h-1.5 cursor-pointer"
                      aria-label="Sudut Gradien"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onChangeSlideBg(customGradientCss);
                        setOpenMenu(null);
                      }}
                      className="flex-1 py-1 rounded bg-[#0078B8] hover:bg-[#00669E] text-white text-[11px] font-semibold"
                    >
                      Terapkan Slide Ini
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeSlideBg(customGradientCss);
                        onApplyBgToAllSlides(customGradientCss);
                        setOpenMenu(null);
                      }}
                      className="flex-1 py-1 rounded bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-semibold"
                    >
                      Ke Semua Slide
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* POPOVER: All 14 Slide Themes Gallery */}
          {openMenu === 'all-themes' && (
            <div className="absolute left-3 sm:left-16 top-[142px] w-[520px] max-w-[94vw] max-h-[68vh] overflow-y-auto bg-white text-slate-800 rounded-lg shadow-2xl border border-slate-300 p-3.5 z-50 space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <div className="text-xs font-display font-bold text-slate-900">
                    Galeri Tema Desain ({SLIDE_THEMES.length} Tema Siap Pakai)
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Klik kartu untuk slide ini, atau klik "Semua" untuk seluruh kursus
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {SLIDE_THEMES.map((theme) => {
                  const isSelected = currentSlideBg === theme.background;
                  return (
                    <div
                      key={theme.id}
                      className={`rounded-lg border overflow-hidden transition-all ${
                        isSelected
                          ? 'ring-2 ring-[#0078B8] border-[#0078B8]'
                          : 'border-slate-200 hover:border-sky-400'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedThemeId(theme.id);
                          onApplyTheme(theme, false);
                          setOpenMenu(null);
                        }}
                        className="w-full h-16 p-2 flex flex-col justify-between text-left"
                        style={{ background: theme.background }}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="text-xs font-bold leading-none"
                            style={{ color: theme.headingColor }}
                          >
                            Aa Judul
                          </span>
                          <span
                            className="w-4 h-2 rounded-xs"
                            style={{ backgroundColor: theme.accentColor }}
                          />
                        </div>
                        <span
                          className="text-[10px] font-medium truncate opacity-90"
                          style={{ color: theme.bodyColor }}
                        >
                          {theme.name}
                        </span>
                      </button>
                      <div className="px-2 py-1 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-1">
                        <span className="text-[10px] font-semibold text-slate-700 truncate">
                          {theme.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedThemeId(theme.id);
                            onApplyTheme(theme, true);
                            setOpenMenu(null);
                          }}
                          className="px-1.5 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[9px] font-bold shrink-0"
                        >
                          Semua
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* POPOVER: 8 Storyline Theme Color Palettes (with Apply All) */}
          {openMenu === 'palettes' && (
            <div className="absolute left-3 sm:left-72 top-[142px] w-96 max-w-[calc(100vw-24px)] bg-white text-slate-800 rounded-lg shadow-2xl border border-slate-300 p-3 z-50">
              <div className="text-xs font-display font-bold text-slate-900 mb-1">
                Palet Warna Tema ({THEME_COLOR_PALETTES.length} Palet)
              </div>
              <p className="text-[10px] text-slate-500 mb-2">
                Menyelaraskan warna judul, tombol, kartu, shape, hotspot, dan kuis otomatis.
              </p>
              <div className="space-y-1.5">
                {THEME_COLOR_PALETTES.map((pal) => (
                  <div
                    key={pal.id}
                    className="px-2.5 py-1.5 rounded border border-slate-200 hover:border-[#0078B8] hover:bg-sky-50/40 flex items-center justify-between gap-2 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onApplyPalette(pal.colors, false);
                        setOpenMenu(null);
                      }}
                      className="flex-1 flex items-center justify-between gap-2 text-left min-w-0"
                      title={`Terapkan palet ${pal.name} ke slide ini`}
                    >
                      <span className="text-xs font-medium text-slate-800 truncate">{pal.name}</span>
                      <span className="flex items-center gap-0.5 shrink-0">
                        {pal.colors.map((c, idx) => (
                          <span
                            key={`${pal.id}-${idx}`}
                            className="w-3.5 h-3.5 rounded-xs border border-black/15"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onApplyPalette(pal.colors, true);
                        setOpenMenu(null);
                      }}
                      className="px-2 py-0.5 rounded bg-sky-100 hover:bg-[#0078B8] hover:text-white text-[#0078B8] text-[10px] font-bold transition-colors shrink-0"
                    >
                      Semua
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* POPOVER: 8 Theme Font Pairings */}
          {openMenu === 'fonts' && onApplyFontPairing && (
            <div className="absolute left-3 sm:left-80 top-[142px] w-[420px] max-w-[94vw] max-h-[68vh] overflow-y-auto bg-white text-slate-800 rounded-lg shadow-2xl border border-slate-300 p-3 z-50 space-y-2">
              <div className="border-b border-slate-100 pb-2">
                <div className="text-xs font-display font-bold text-slate-900">
                  Kombinasi Font Tema ({THEME_FONT_PAIRINGS.length} Pasangan)
                </div>
                <div className="text-[10px] text-slate-500">
                  Ubah tipografi judul & teks isi secara serentak agar konsisten profesional
                </div>
              </div>
              <div className="space-y-1.5">
                {THEME_FONT_PAIRINGS.map((pair) => (
                  <div
                    key={pair.id}
                    className="p-2 rounded-lg border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onApplyFontPairing(pair.headingFont, pair.bodyFont, false);
                        setOpenMenu(null);
                      }}
                      className="flex-1 text-left min-w-0"
                    >
                      <div
                        className="text-sm font-bold text-slate-900 leading-tight truncate"
                        style={{ fontFamily: getFontFamilyCss(pair.headingFont) }}
                      >
                        {pair.name} — {pair.headingLabel}
                      </div>
                      <div
                        className="text-[11px] text-slate-600 truncate mt-0.5"
                        style={{ fontFamily: getFontFamilyCss(pair.bodyFont) }}
                      >
                        Isi: {pair.bodyLabel} · {pair.description}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onApplyFontPairing(pair.headingFont, pair.bodyFont, true);
                        setOpenMenu(null);
                      }}
                      className="px-2 py-1 rounded bg-indigo-100 hover:bg-indigo-600 hover:text-white text-indigo-800 text-[10px] font-bold shrink-0 transition-colors"
                    >
                      Semua
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* POPOVER: Background Image, Overlay & Subtle Patterns */}
          {openMenu === 'bg-media' && onUpdateSlideBackgroundDesign && (
            <div className="absolute left-3 sm:left-96 top-[142px] w-[390px] max-w-[94vw] max-h-[70vh] overflow-y-auto bg-white text-slate-800 rounded-lg shadow-2xl border border-slate-300 p-3.5 z-50 space-y-3">
              <div className="text-xs font-display font-bold text-slate-900 border-b border-slate-100 pb-1.5">
                Gambar Latar, Overlay & Pola Tekstur
              </div>

              {/* Background Image Upload / Clear */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-700">
                    Gambar Latar Slide
                  </span>
                  {currentSlideBgImage && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSlideBackgroundDesign({
                          backgroundImage: '',
                          backgroundOverlayOpacity: 0,
                        })
                      }
                      className="text-[10px] font-semibold text-red-600 hover:underline"
                    >
                      Hapus Gambar
                    </button>
                  )}
                </div>
                <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border-2 border-dashed border-sky-300 bg-sky-50/50 hover:bg-sky-50 cursor-pointer text-xs font-semibold text-[#0078B8]">
                  <Upload className="w-4 h-4" />
                  <span>{currentSlideBgImage ? 'Ganti Foto / Gambar Latar' : 'Unggah Gambar Latar (PNG/JPG)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          onUpdateSlideBackgroundDesign({
                            backgroundImage: reader.result,
                            backgroundOverlayOpacity: currentSlideOverlayOpacity || 0.25,
                            backgroundOverlayColor: currentSlideOverlayColor || '#0F172A',
                          });
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>

              {/* Overlay Tint & Opacity */}
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-700">
                    Lapisan Overlay (Agar Teks Jelas)
                  </span>
                  <span className="font-mono text-[10px] font-bold text-slate-700">
                    {Math.round(currentSlideOverlayOpacity * 100)}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Warna Overlay Latar"
                    value={currentSlideOverlayColor}
                    onChange={(e) =>
                      onUpdateSlideBackgroundDesign({
                        backgroundOverlayColor: e.target.value,
                        backgroundOverlayOpacity: Math.max(0.15, currentSlideOverlayOpacity),
                      })
                    }
                    className="w-7 h-7 rounded border border-slate-300 cursor-pointer shrink-0"
                  />
                  <input
                    type="range"
                    min={0}
                    max={85}
                    step={5}
                    value={Math.round(currentSlideOverlayOpacity * 100)}
                    onChange={(e) =>
                      onUpdateSlideBackgroundDesign({
                        backgroundOverlayOpacity: Number(e.target.value) / 100,
                      })
                    }
                    className="flex-1 accent-[#0078B8] h-1.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* 8 Subtle Background Patterns */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-700">
                    Pola Latar Modern ({SLIDE_BG_PATTERNS.length} Pola)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSlideBackgroundDesign({ backgroundPattern: currentSlidePattern }, true)
                    }
                    className="text-[10px] font-semibold text-[#0078B8] hover:underline"
                  >
                    Terapkan Pola ke Semua
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {SLIDE_BG_PATTERNS.map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() =>
                        onUpdateSlideBackgroundDesign({ backgroundPattern: pat.id })
                      }
                      className={`p-2 rounded border text-left transition-colors ${
                        currentSlidePattern === pat.id
                          ? 'bg-sky-50 border-[#0078B8] ring-1 ring-[#0078B8]'
                          : 'bg-white border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      <div className="text-[11px] font-semibold text-slate-800">{pat.label}</div>
                      <div className="text-[9px] text-slate-500 truncate">{pat.description}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* POPOVER: Slide Master (Logo, Footer, Slide Number, Accent Bar) */}
          {openMenu === 'slide-master' && onUpdateSlideMaster && (
            <div className="absolute right-3 sm:left-96 top-[142px] w-[380px] max-w-[94vw] max-h-[72vh] overflow-y-auto bg-white text-slate-800 rounded-lg shadow-2xl border border-slate-300 p-3.5 z-50 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <div className="text-xs font-display font-bold text-slate-900">
                    Slide Master Cepat (Branding Kursus)
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Logo, footer & nomor halaman otomatis di seluruh slide
                  </div>
                </div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeMaster.enabled}
                    onChange={(e) => onUpdateSlideMaster({ enabled: e.target.checked })}
                    className="w-4 h-4 accent-[#0078B8]"
                  />
                  <span>Aktif</span>
                </label>
              </div>

              {/* Company Logo */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-700">Logo Perusahaan</span>
                  {activeMaster.logoSrc && (
                    <button
                      type="button"
                      onClick={() => onUpdateSlideMaster({ logoSrc: '' })}
                      className="text-[10px] text-red-600 font-semibold hover:underline"
                    >
                      Hapus Logo
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded border border-dashed border-slate-300 bg-slate-50 hover:bg-sky-50 hover:border-sky-400 cursor-pointer text-[11px] font-semibold text-slate-700">
                    <Upload className="w-3.5 h-3.5 text-[#0078B8]" />
                    <span>{activeMaster.logoSrc ? 'Ganti Logo' : 'Unggah Logo (PNG/SVG)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            onUpdateSlideMaster({ enabled: true, logoSrc: reader.result });
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  {activeMaster.logoSrc && (
                    <img
                      src={activeMaster.logoSrc}
                      alt="Logo Master"
                      className="h-8 max-w-[72px] object-contain rounded border border-slate-200 p-0.5 bg-white"
                    />
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">Posisi Logo</label>
                    <select
                      value={activeMaster.logoPosition}
                      onChange={(e) =>
                        onUpdateSlideMaster({
                          enabled: true,
                          logoPosition: e.target.value as SlideMasterConfig['logoPosition'],
                        })
                      }
                      className="w-full px-2 py-1 rounded border border-slate-300 text-[11px] bg-white"
                    >
                      <option value="top-left">Pojok Kiri Atas</option>
                      <option value="top-right">Pojok Kanan Atas</option>
                      <option value="bottom-left">Pojok Kiri Bawah</option>
                      <option value="bottom-right">Pojok Kanan Bawah</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">
                      Tinggi Logo ({activeMaster.logoHeight}px)
                    </label>
                    <input
                      type="range"
                      min={20}
                      max={64}
                      step={2}
                      value={activeMaster.logoHeight}
                      onChange={(e) =>
                        onUpdateSlideMaster({ enabled: true, logoHeight: Number(e.target.value) })
                      }
                      className="w-full accent-[#0078B8] h-1.5 mt-1.5 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Footer & Slide Number */}
              <div className="space-y-2 pt-1 border-t border-slate-100">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                    Teks Footer (Departemen / Copyright)
                  </label>
                  <input
                    type="text"
                    value={activeMaster.footerText}
                    onChange={(e) =>
                      onUpdateSlideMaster({ enabled: true, footerText: e.target.value })
                    }
                    placeholder="Contoh: Industrial Relation · PT KaryaLine"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeMaster.showSlideNumber}
                      onChange={(e) =>
                        onUpdateSlideMaster({ enabled: true, showSlideNumber: e.target.checked })
                      }
                      className="accent-[#0078B8]"
                    />
                    <span>Nomor Slide (1/10)</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(activeMaster.hideOnFirstSlide)}
                      onChange={(e) =>
                        onUpdateSlideMaster({ hideOnFirstSlide: e.target.checked })
                      }
                      className="accent-[#0078B8]"
                    />
                    <span>Sembunyi di Cover</span>
                  </label>
                </div>
              </div>

              {/* Accent Bar */}
              <div className="pt-1 border-t border-slate-100 grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-0.5">Garis Aksen</label>
                  <select
                    value={activeMaster.accentBarPosition}
                    onChange={(e) =>
                      onUpdateSlideMaster({
                        enabled: true,
                        accentBarPosition: e.target.value as SlideMasterConfig['accentBarPosition'],
                      })
                    }
                    className="w-full px-2 py-1 rounded border border-slate-300 text-[11px] bg-white"
                  >
                    <option value="none">Tanpa Garis</option>
                    <option value="top">Garis Atas</option>
                    <option value="bottom">Garis Bawah</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-0.5">Warna Garis</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={activeMaster.accentBarColor || '#0078B8'}
                      onChange={(e) =>
                        onUpdateSlideMaster({ enabled: true, accentBarColor: e.target.value })
                      }
                      className="w-7 h-7 rounded border border-slate-300 cursor-pointer"
                    />
                    <span className="font-mono text-[10px] text-slate-600">
                      {activeMaster.accentBarColor}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* POPOVER: All 36 Entrance Animations Gallery */}
          {openMenu === 'all-anims' && (
            <div className="absolute left-3 sm:left-24 top-[142px] w-[560px] max-w-[94vw] max-h-[68vh] overflow-y-auto bg-white text-slate-800 rounded-lg shadow-2xl border border-slate-300 p-3.5 z-50 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-display font-bold text-slate-900">
                  Galeri Animasi Masuk ({ENTRANCE_ANIMATIONS.length} Efek)
                </span>
                <span className="text-[11px] text-slate-500">
                  Klik untuk pratinjau langsung
                </span>
              </div>
              {(['Dasar', 'Kekinian', 'Dinamis', 'Sinematik'] as const).map((grp) => {
                const items = ENTRANCE_ANIMATIONS.filter((a) => a.group === grp);
                const heading =
                  grp === 'Dasar'
                    ? `Dasar Storyline (${items.length})`
                    : grp === 'Kekinian'
                    ? `Animasi Kekinian (${items.length})`
                    : grp === 'Dinamis'
                    ? `Dinamis & 3D (${items.length})`
                    : `Sinematik & Ekspresif (${items.length})`;
                return (
                  <div key={grp}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      {heading}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {items.map((anim) => (
                        <button
                          key={anim.id}
                          type="button"
                          title={anim.label}
                          onClick={() => {
                            onApplyAnimation(anim.id);
                            setOpenMenu(null);
                          }}
                          className={`px-2 py-2 rounded border text-[11px] font-medium flex items-center gap-1.5 transition-colors ${
                            activeEntrance === anim.id
                              ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-semibold shadow-2xs'
                              : 'bg-slate-50 border-slate-200 hover:border-sky-400 text-slate-700'
                          }`}
                        >
                          <Star
                            className={`w-3 h-3 shrink-0 ${
                              anim.id === 'none' ? 'text-slate-400' : 'text-emerald-600'
                            }`}
                          />
                          <span className="truncate">{anim.shortLabel}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* POPOVER: Exit Animations Gallery */}
          {openMenu === 'exit-anims' && onApplyExitAnimation && (
            <div className="absolute left-3 sm:left-[340px] top-[142px] w-[420px] max-w-[94vw] max-h-[68vh] overflow-y-auto bg-white text-slate-800 rounded-lg shadow-2xl border border-slate-300 p-3.5 z-50 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-display font-bold text-slate-900">
                  Galeri Animasi Keluar ({EXIT_ANIMATIONS.length} Efek)
                </span>
                <span className="text-[11px] text-slate-500">
                  Klik untuk terapkan &amp; tes keluar
                </span>
              </div>
              {(['Dasar', 'Kekinian'] as const).map((grp) => {
                const items = EXIT_ANIMATIONS.filter((a) => a.group === grp);
                return (
                  <div key={grp}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      {grp === 'Dasar' ? `Dasar (${items.length})` : `Kekinian (${items.length})`}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {items.map((anim) => (
                        <button
                          key={anim.id}
                          type="button"
                          title={anim.label}
                          onClick={() => {
                            onApplyExitAnimation(anim.id);
                            setOpenMenu(null);
                          }}
                          className={`px-2 py-2 rounded border text-[11px] font-medium flex items-center gap-1.5 transition-colors ${
                            activeExit === anim.id
                              ? 'bg-rose-50 border-rose-500 text-rose-900 font-semibold shadow-2xs'
                              : 'bg-slate-50 border-slate-200 hover:border-rose-400 text-slate-700'
                          }`}
                        >
                          <LogOut
                            className={`w-3 h-3 shrink-0 ${
                              anim.id === 'none' ? 'text-slate-400' : 'text-rose-600'
                            }`}
                          />
                          <span className="truncate">{anim.shortLabel}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* POPOVER: Modern Emphasis Animations (30 Categorized Loops) */}
          {openMenu === 'emphasis' && (
            <div className="absolute left-3 sm:left-[420px] top-[142px] w-[440px] max-w-[94vw] max-h-[68vh] overflow-y-auto bg-white text-slate-800 rounded-lg shadow-2xl border border-slate-300 p-3 z-50">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="text-xs font-display font-bold text-slate-900">
                  Efek Emphasis Kekinian ({EMPHASIS_ANIMATIONS.length - 1} Efek)
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onApplyEmphasis('none');
                    setOpenMenu(null);
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                    activeEmphasis === 'none'
                      ? 'bg-slate-800 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  Tanpa Emphasis
                </button>
              </div>
              <div className="space-y-3">
                {(['Halus', 'Tarik Perhatian', 'Ritme', 'Cahaya & 3D'] as const).map((groupName) => {
                  const items = EMPHASIS_ANIMATIONS.filter((e) => e.group === groupName);
                  if (items.length === 0) return null;
                  return (
                    <div key={groupName}>
                      <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">
                        {groupName} ({items.length})
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {items.map((emp) => (
                          <button
                            key={emp.id}
                            type="button"
                            onClick={() => {
                              onApplyEmphasis(emp.id);
                              setOpenMenu(null);
                            }}
                            className={`px-2 py-1.5 rounded text-xs text-left flex items-center justify-between gap-1 transition-colors ${
                              activeEmphasis === emp.id
                                ? 'bg-amber-50 text-amber-950 font-semibold border border-amber-300'
                                : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                            }`}
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              <Sparkle className="w-3 h-3 text-amber-500 shrink-0" />
                              <span className="truncate">{emp.label}</span>
                            </span>
                            {activeEmphasis === emp.id && (
                              <span className="text-[9px] text-amber-700 shrink-0">✓</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* 4. Authentic Storyline 360 Document Workspace Tabs Bar */}
      <nav
        aria-label="Mode Ruang Kerja"
        className="h-8 px-2.5 bg-[#DCE1E7] border-b border-slate-300 flex items-end gap-1 overflow-hidden"
      >
        <button
          type="button"
          onClick={() => onChangeWorkspaceMode('story')}
          className={`px-3 h-[27px] text-xs rounded-t-xs border border-b-0 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
            workspaceMode === 'story'
              ? 'bg-white border-slate-300 text-slate-900 font-semibold'
              : 'bg-[#CFD6DE] border-slate-300/70 text-slate-700 hover:bg-[#E4E8EE]'
          }`}
        >
          <GitBranch className="w-3 h-3 text-[#0078B8]" />
          <span>Story View</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeWorkspaceMode('slide')}
          className={`px-3 h-[27px] text-xs rounded-t-xs border border-b-0 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors max-w-[260px] ${
            workspaceMode === 'slide'
              ? 'bg-white border-slate-300 text-slate-900 font-semibold'
              : 'bg-[#CFD6DE] border-slate-300/70 text-slate-700 hover:bg-[#E4E8EE]'
          }`}
        >
          <span className="font-mono text-[11px] text-[#0078B8] font-bold">
            {activeSlideLabel}
          </span>
          <span className="truncate">{activeSlideTitle}</span>
        </button>

        {activeSlideIsQuiz && (
          <button
            type="button"
            onClick={() => onChangeWorkspaceMode('quiz-form')}
            className={`px-3 h-[27px] text-xs rounded-t-xs border border-b-0 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              workspaceMode === 'quiz-form'
                ? 'bg-white border-slate-300 text-slate-900 font-semibold'
                : 'bg-[#CFD6DE] border-slate-300/70 text-slate-700 hover:bg-[#E4E8EE]'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3 text-emerald-700" />
            <span>Quiz Form View</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onChangeWorkspaceMode('analytics')}
          className={`px-3 h-[27px] text-xs rounded-t-xs border border-b-0 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ml-auto ${
            workspaceMode === 'analytics'
              ? 'bg-white border-slate-300 text-slate-900 font-semibold'
              : 'bg-[#CFD6DE] border-slate-300/70 text-slate-700 hover:bg-[#E4E8EE]'
          }`}
        >
          <BarChart3 className="w-3 h-3 text-indigo-600" />
          <span>Analitik Real-Time</span>
        </button>
      </nav>
    </header>
  );
};

const StorylineGroup: React.FC<{
  label: string;
  children: React.ReactNode;
  last?: boolean;
}> = ({ label, children, last }) => (
  <div
    className={`flex flex-col justify-between px-1.5 py-0.5 shrink-0 ${
      last ? '' : 'border-r border-slate-300'
    }`}
  >
    <div className="flex items-center gap-0.5 flex-1">{children}</div>
    <div className="text-[9.5px] text-slate-500 text-center leading-none pt-0.5 whitespace-nowrap">
      {label}
    </div>
  </div>
);

const LargeRibbonBtn: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
}> = ({ icon, label, onClick, active, disabled }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className={`flex flex-col items-center justify-center px-1.5 h-[48px] rounded-xs text-[10.5px] font-medium whitespace-nowrap shrink-0 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
      active
        ? 'bg-sky-100 text-sky-950 border border-sky-400'
        : 'text-slate-700 hover:bg-slate-200/80 border border-transparent'
    }`}
  >
    {icon}
    <span className="mt-1 leading-none">{label}</span>
  </button>
);

const CompactRibbonBtn: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}> = ({ icon, label, onClick, active }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex items-center gap-1 px-1.5 h-[22px] rounded-xs text-[10.5px] font-medium leading-none whitespace-nowrap shrink-0 transition-colors ${
      active
        ? 'bg-sky-100 text-sky-950 border border-sky-400'
        : 'text-slate-700 hover:bg-slate-200/80 border border-transparent'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);
