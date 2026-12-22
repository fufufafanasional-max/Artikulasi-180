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
  Route,
  FolderKanban,
  Copy,
  FolderPlus,
  Paintbrush,
  Search,
  Eye,
  X,
  Check,
  Sun,
  Moon,
  Shuffle,
  AudioLines,
  Clock,
} from 'lucide-react';
import {
  AnimationEasing,
  AnimationType,
  ElementAnimation,
  ElementFontFamily,
  MotionPathConfig,
  ElementType,
  EmphasisAnimationType,
  ExitAnimationType,
  HotspotShape,
  MotionPathType,
  NavigationMode,
  QuizType,
  SlideBackgroundPattern,
  SlideMasterConfig,
  SlideThemeDecorId,
  SlideTransitionType,
  SoundEffectTrigger,
} from '../types/course';
import {
  getSoundEffectMeta,
  SOUND_EFFECT_CATALOG,
  SOUND_EFFECT_CATEGORIES,
  SoundEffectCategory,
  playSoundEffect,
} from '../utils/soundEffects';
import { QUIZ_TYPE_CATALOG } from '../utils/quizTheme';
import {
  ANIMATION_EASINGS,
  BgSwatch,
  DEFAULT_SLIDE_MASTER,
  EMPHASIS_ANIMATION_GROUPS,
  EMPHASIS_ANIMATIONS,
  ENTRANCE_ANIMATION_GROUPS,
  ENTRANCE_ANIMATIONS,
  EXIT_ANIMATION_GROUPS,
  EXIT_ANIMATIONS,
  FONT_FAMILY_OPTIONS,
  getFontFamilyCss,
  getSlidePatternCss,
  getSlideThemeDecorDataUri,
  SLIDE_BG_PATTERNS,
  SLIDE_BG_SWATCHES,
  SLIDE_THEMES,
  SLIDE_TRANSITION_GROUPS,
  SLIDE_TRANSITIONS,
  SlideThemeCategory,
  SlideThemeHue,
  SlideThemePreset,
  THEME_COLOR_PALETTES,
  THEME_FONT_PAIRINGS,
} from '../data/designSystem';
import { buildShapeSvgDataUrl, DEFAULT_RECENT_SHAPE_IDS } from '../data/shapes';
import {
  COLORFUL_CLICK_CURSORS,
  ColorfulClickCursorPreset,
  MODERN_3D_BUTTON_PRESETS,
  ModernButtonPreset,
} from '../data/buttonPresets';
import { LinesGalleryPopover, ShapeGalleryPopover } from './ShapeGalleryPopover';
import { MOTION_PATH_PRESETS } from '../utils/motionPaths';
import {
  createEmptyMotionPreferences,
  getRecommendedMotionItems,
  isMotionFavorite,
  MotionKind,
  MotionPreferencesState,
} from '../utils/motionPreferences';

export type RibbonTab =
  | 'home'
  | 'insert'
  | 'slides'
  | 'design'
  | 'transitions'
  | 'animations'
  | 'quiz';

export type WorkspaceMode = 'slide' | 'story' | 'quiz-form';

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
  onAddHotspot?: (shape: HotspotShape) => void;
  onAddShape: (shapeVariant: string) => void;
  onAdd3dButton?: () => void;
  onAddPulsingArrow?: () => void;
  onAddButtonPreset?: (preset: ModernButtonPreset) => void;
  onAddClickCursor?: (cursor: ColorfulClickCursorPreset) => void;
  onOpenVideoInsertModal?: () => void;
  onNewProject?: () => void;
  onAddBlankSlide: () => void;
  onDuplicateActiveSlide?: () => void;
  onAddScene?: () => void;
  onAddQuizSlide: () => void;
  onAddDragDropQuizSlide: () => void;
  onAddQuizOfType?: (quizType: QuizType) => void;
  onDeleteQuiz: () => void;
  onAddLayer: () => void;
  onOpenQuestionBank: () => void;
  onOpenPlayerProperties: () => void;
  navigationMode: NavigationMode;
  onOpenPptxImport: () => void;
  onOpenAiGenerator: () => void;
  onOpenAutoChoreograph?: () => void;
  onOpenPreview: () => void;
  onOpenPublish: () => void;
  onOpenExportMp4: () => void;
  onOpenExportStoryboard?: () => void;
  onOpenAudioPanel: () => void;
  onOpenIconLibrary?: () => void;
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
  currentSlideThemeDecor?: SlideThemeDecorId;
  currentSlideTransition: SlideTransitionType;
  motionPrefs?: MotionPreferencesState;
  onToggleMotionFavorite?: (kind: MotionKind, id: string) => void;
  onChangeSlideTransition: (transition: SlideTransitionType) => void;
  onApplyTransitionToAllSlides?: (transition: SlideTransitionType) => void;
  onApplyAnimation: (anim: AnimationType) => void;
  onApplyExitAnimation?: (exit: ExitAnimationType) => void;
  onApplyEmphasis: (emphasis: EmphasisAnimationType) => void;
  activeMotionPath?: MotionPathType;
  selectedElementMotionPath?: MotionPathConfig | null;
  onApplyMotionPath?: (type: MotionPathType) => void;
  onUpdateMotionPath?: (patch: Partial<MotionPathConfig>) => void;
  onTestMotionPath?: () => void;
  onHoverPreviewAnimation?: (
    preview: {
      entrance?: AnimationType;
      emphasis?: EmphasisAnimationType;
      exit?: ExitAnimationType;
    } | null
  ) => void;
  onUpdateAnimationTiming: (patch: Partial<ElementAnimation>) => void;
  selectedElementDuration?: number;
  onUpdateElementDuration?: (durationSec: number) => void;
  onCopyAnimation?: () => void;
  isAnimationPainterActive?: boolean;
  selectedElementAnim: ElementAnimation | null;
  selectedElementStartTime?: number;
  activeSlideDuration?: number;
  hasSelectedElement: boolean;
  onFitZoom: () => void;
  onReplayAnimations: () => void;
  onReplayExitAnimation?: () => void;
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
  onOpenProjectDashboard?: () => void;
  onOpenReviewMode?: () => void;
  openReviewPinCount?: number;
  onOpenSlideLayouts?: () => void;
  onToggleFormatPainter?: () => void;
  isFormatPainterActive?: boolean;
  onAddTimelineSfx?: (sfxId: string) => void;
  onApplyObjectSfx?: (sfxId: string, trigger: SoundEffectTrigger) => void;
  selectedElementSfx?: { sfxId: string; trigger: SoundEffectTrigger; volume?: number } | null;
  onUpdateObjectSfxVolume?: (volume: number) => void;
  onRemoveObjectSfx?: () => void;
  onOpenTriggerWizardWithSfx?: (sfxId: string) => void;
  selectedElementName?: string | null;
  playheadTime?: number;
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
  onAddHotspot,
  onAddShape,
  onAdd3dButton,
  onAddPulsingArrow,
  onAddButtonPreset,
  onAddClickCursor,
  onOpenVideoInsertModal,
  onNewProject,
  onAddBlankSlide,
  onDuplicateActiveSlide,
  onAddScene,
  onAddQuizSlide,
  onAddDragDropQuizSlide,
  onAddQuizOfType,
  onDeleteQuiz,
  onAddLayer,
  onOpenQuestionBank,
  onOpenPlayerProperties,
  navigationMode,
  onOpenPptxImport,
  onOpenAiGenerator,
  onOpenAutoChoreograph,
  onOpenPreview,
  onOpenPublish,
  onOpenExportMp4,
  onOpenExportStoryboard,
  onOpenAudioPanel,
  onOpenIconLibrary,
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
  currentSlideThemeDecor = 'none',
  currentSlideTransition,
  motionPrefs,
  onToggleMotionFavorite,
  onChangeSlideTransition,
  onApplyTransitionToAllSlides,
  onApplyAnimation,
  onApplyExitAnimation,
  onApplyEmphasis,
  activeMotionPath = 'none',
  selectedElementMotionPath = null,
  onApplyMotionPath,
  onUpdateMotionPath,
  onTestMotionPath,
  onHoverPreviewAnimation,
  onUpdateAnimationTiming,
  selectedElementDuration = 5,
  onUpdateElementDuration,
  onCopyAnimation,
  isAnimationPainterActive,
  selectedElementAnim,
  selectedElementStartTime = 0,
  activeSlideDuration = 10,
  hasSelectedElement,
  onFitZoom,
  onReplayAnimations,
  onReplayExitAnimation,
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
  onOpenProjectDashboard,
  onOpenReviewMode,
  openReviewPinCount = 0,
  onOpenSlideLayouts,
  onToggleFormatPainter,
  isFormatPainterActive = false,
  onAddTimelineSfx,
  onApplyObjectSfx,
  selectedElementSfx = null,
  onUpdateObjectSfxVolume,
  onRemoveObjectSfx,
  onOpenTriggerWizardWithSfx,
  selectedElementName = null,
  playheadTime = 0,
}) => {
  const [openMenu, setOpenMenu] = useState<
    | null
    | 'file'
    | 'shapes'
    | 'lines'
    | 'hotspot'
    | 'colors'
    | 'palettes'
    | 'all-themes'
    | 'fonts'
    | 'bg-media'
    | 'slide-master'
    | 'all-anims'
    | 'exit-anims'
    | 'emphasis'
    | 'all-transitions'
    | 'motion-path'
    | 'quiz-gallery'
    | 'buttons-3d'
    | 'click-arrows'
    | 'sound-effects'
  >(null);
  const [sfxFilterCategory, setSfxFilterCategory] = useState<'Semua' | SoundEffectCategory>('Semua');
  const [sfxObjectTriggerMode, setSfxObjectTriggerMode] = useState<SoundEffectTrigger>('on-appear');
  const [recentInsertedSfxId, setRecentInsertedSfxId] = useState<string | null>(null);
  const [ribbonMinimized, setRibbonMinimized] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('artikulasi_ribbon_minimized') === '1';
    } catch {
      return false;
    }
  });
  const toggleRibbonMinimized = (nextVal?: boolean) => {
    setRibbonMinimized((prev) => {
      const next = nextVal !== undefined ? nextVal : !prev;
      try {
        window.localStorage.setItem('artikulasi_ribbon_minimized', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      if (next) setOpenMenu(null);
      return next;
    });
  };
  const [recentShapeIds, setRecentShapeIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('artikulasi_recent_shapes');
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
  const [themeCategoryFilter, setThemeCategoryFilter] = useState<'Semua' | SlideThemeCategory>('Semua');
  const [themeToneFilter, setThemeToneFilter] = useState<'all' | 'light' | 'dark'>('all');
  const [themeHueFilter, setThemeHueFilter] = useState<'all' | SlideThemeHue>('all');
  const [themeFavoritesOnly, setThemeFavoritesOnly] = useState(false);
  const [favoriteThemeIds, setFavoriteThemeIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('artikulasi360_fav_themes_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore storage errors
    }
    return ['pinterest-cobalt-wave', 'pinterest-voda-lime', 'pinterest-noir-ivory'];
  });
  const toggleFavoriteTheme = (themeId: string) => {
    setFavoriteThemeIds((prev) => {
      const next = prev.includes(themeId)
        ? prev.filter((id) => id !== themeId)
        : [...prev, themeId];
      try {
        window.localStorage.setItem('artikulasi360_fav_themes_v1', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };
  const [themeSearchQuery, setThemeSearchQuery] = useState('');
  const [previewThemeModal, setPreviewThemeModal] = useState<SlideThemePreset | null>(null);
  const [selectedThemeId, setSelectedThemeId] = useState<string>('korporat-crimson-banner');
  const [customGradColor1, setCustomGradColor1] = useState('#0F172A');
  const [customGradColor2, setCustomGradColor2] = useState('#0284C7');
  const [customGradAngle, setCustomGradAngle] = useState(135);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const previewThemeModalRef = useRef<SlideThemePreset | null>(null);
  previewThemeModalRef.current = previewThemeModal;
  const activeMaster: SlideMasterConfig = { ...DEFAULT_SLIDE_MASTER, ...(slideMaster ?? {}) };
  const customGradientCss = `linear-gradient(${customGradAngle}deg, ${customGradColor1} 0%, ${customGradColor2} 100%)`;

  const handlePickShape = (shapeId: string) => {
    onAddShape(shapeId);
    setRecentShapeIds((prev) => {
      const next = [shapeId, ...prev.filter((id) => id !== shapeId)].slice(0, 21);
      try {
        window.localStorage.setItem('artikulasi_recent_shapes', JSON.stringify(next));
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
      if (openMenu === 'all-themes') return;
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openMenu === 'all-themes') {
        e.preventDefault();
        e.stopPropagation();
        if (previewThemeModalRef.current) {
          setPreviewThemeModal(null);
        } else {
          setOpenMenu(null);
        }
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey, true);
    };
  }, [openMenu]);

  const tabs: { id: RibbonTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'insert', label: 'Insert' },
    { id: 'slides', label: 'Slides' },
    { id: 'design', label: 'Design' },
    { id: 'transitions', label: 'Transitions' },
    { id: 'animations', label: 'Animations' },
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
      className="bg-transparent text-slate-100 select-none shrink-0 relative z-40"
    >
      {/* 1. Articulate Storyline 360 Quick Access & Title Bar — Smoked Frosted Obsidian Glass */}
      <div className="h-9 px-3 flex items-center justify-between gap-2 glass-dark-bar border-b border-white/10">
        {/* Left: Brand Icon + Quick Access Toolbar */}
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-5 h-5 rounded-md bg-gradient-to-br from-sky-400 via-[#0284C7] to-blue-600 text-white font-display font-bold text-[11px] flex items-center justify-center shadow-[0_2px_10px_rgba(14,165,233,0.45)] ring-1 ring-white/25">
              A
            </span>
            <span className="font-display font-bold text-[12px] tracking-tight text-white whitespace-nowrap shrink-0">
              Artikulasi 360
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-0.5 ml-2 pl-2.5 border-l border-white/15">
            {onNewProject && (
              <button
                type="button"
                data-testid="quick-new-project-btn"
                onClick={onNewProject}
                title="Proyek Baru (Kosong) — Buat modul dari awal"
                aria-label="Buat proyek baru"
                className="p-1.5 rounded-md text-slate-300 hover:bg-white/12 hover:text-white transition-colors"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onOpenProjectFile}
              title="Buka Proyek dari File Explorer (.story / .json) — Ctrl+O"
              aria-label="Buka proyek dari komputer"
              className="p-1.5 rounded-md text-slate-300 hover:bg-white/12 hover:text-white transition-colors"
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
              className="p-1.5 rounded-md text-slate-300 hover:bg-white/12 hover:text-white transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
            </button>
            {onOpenVersionHistory && (
              <button
                type="button"
                onClick={onOpenVersionHistory}
                title="Riwayat Versi & Cadangan Lokal (IndexedDB)"
                aria-label="Buka Riwayat Versi"
                className="p-1.5 rounded-md text-slate-300 hover:bg-white/12 hover:text-white transition-colors"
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
              className="p-1.5 rounded-md text-slate-300 hover:bg-white/12 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo perubahan"
              title="Redo (Ctrl+Y)"
              className="p-1.5 rounded-md text-slate-300 hover:bg-white/12 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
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
            className="w-full min-w-[90px] text-center bg-white/[0.05] hover:bg-white/[0.11] focus:bg-white/[0.15] text-xs font-medium text-white px-2.5 py-0.5 rounded-md border border-white/10 focus:border-sky-400/70 focus:outline-none truncate transition-colors"
          />
          <span className="hidden xl:inline text-[11px] text-slate-400 font-mono shrink-0">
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

        {/* Right: Proyek, Review, Preview & Publish */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenProjectDashboard && (
            <button
              type="button"
              data-testid="open-project-dashboard-btn"
              onClick={onOpenProjectDashboard}
              title="Dashboard Multi-Proyek & Sinkronisasi Cloud"
              className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-white/[0.08] hover:bg-white/[0.16] text-slate-100 border border-white/14 whitespace-nowrap shrink-0 transition-colors"
            >
              <FolderKanban className="w-3 h-3 text-sky-300" />
              <span>Proyek</span>
            </button>
          )}

          {onOpenReviewMode && (
            <button
              type="button"
              data-testid="open-review-mode-btn"
              onClick={onOpenReviewMode}
              title="Review Link Klien & Komentar Pin di Kanvas"
              className="hidden lg:flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-white/[0.08] hover:bg-white/[0.16] text-slate-100 border border-white/14 whitespace-nowrap shrink-0 transition-colors"
            >
              <MessageSquare className="w-3 h-3 text-amber-300" />
              <span>Review</span>
              {openReviewPinCount > 0 && (
                <span className="px-1 py-0.2 rounded-full bg-amber-400 text-slate-950 font-mono text-[9.5px] font-bold leading-tight">
                  {openReviewPinCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenPreview}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white/[0.14] hover:bg-white/[0.22] text-white border border-white/20 whitespace-nowrap shrink-0 transition-colors"
          >
            <Play className="w-3 h-3 fill-current text-sky-300" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={onOpenPublish}
            className="flex items-center gap-1 px-3 py-1 rounded-md text-[11px] font-semibold bg-gradient-to-r from-[#0284C7] to-[#2563EB] hover:from-[#0369A1] hover:to-[#1D4ED8] text-white border border-sky-300/35 shadow-[0_2px_12px_rgba(2,132,199,0.45)] whitespace-nowrap shrink-0 transition-all"
          >
            <Upload className="w-3 h-3" />
            <span>Publish</span>
          </button>
        </div>
      </div>

      {/* 2. Frosted Glass Ribbon Menu Bar (Luminous Blue File Tab + Frosted White Active Tab) */}
      <>
          <div className="h-7 px-2.5 glass-dark-tabs flex items-center justify-between gap-1.5 border-b border-white/10 overflow-hidden">
            <div className="flex items-end gap-0.5 overflow-x-auto no-scrollbar min-w-0 h-full pt-1">
              {/* Luminous Storyline Blue File Button */}
              <div className="relative shrink-0 h-full flex items-end">
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === 'file' ? null : 'file')}
                  aria-expanded={openMenu === 'file'}
                  className="px-3 h-[23px] text-[10.5px] font-semibold rounded-t-md bg-gradient-to-r from-[#0284C7] to-[#2563EB] hover:from-[#0369A1] hover:to-[#1D4ED8] text-white transition-all whitespace-nowrap shrink-0 mr-1 shadow-xs"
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
                      className={`px-2.5 h-[23px] text-[10.5px] rounded-t-md transition-all whitespace-nowrap shrink-0 ${
                        isActive && !ribbonMinimized
                          ? 'bg-white/90 text-slate-900 font-semibold shadow-2xs'
                          : isActive && ribbonMinimized
                          ? 'bg-white/20 text-white font-semibold'
                          : 'text-slate-200/90 hover:text-white hover:bg-white/10 font-medium'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] shrink-0">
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
                className={`flex items-center gap-1 px-2 h-[21px] rounded-md text-[10.5px] font-semibold transition-colors shrink-0 border ${
                  ribbonMinimized
                    ? 'bg-sky-500/25 border-sky-400/50 text-sky-200 hover:bg-sky-500/35 hover:text-white'
                    : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/18 hover:text-white'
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
            <div className="absolute left-2.5 top-[68px] w-76 glass-popover text-slate-800 rounded-xl py-1.5 z-50 text-xs">
              <div className="px-3 py-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <span>File Proyek (.story)</span>
                {projectSizeLabel && (
                  <span className="font-mono text-slate-500 normal-case">{projectSizeLabel}</span>
                )}
              </div>
              {onOpenProjectDashboard && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenProjectDashboard();
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-sky-50 flex items-center justify-between gap-2 font-semibold text-slate-900"
                >
                  <span className="flex items-center gap-2.5">
                    <FolderKanban className="w-4 h-4 text-[#0078B8]" />
                    <span>Dashboard Semua Proyek</span>
                  </span>
                  <span className="text-[10px] text-sky-600 font-mono">Multi</span>
                </button>
              )}
              {onNewProject && (
                <button
                  type="button"
                  data-testid="file-menu-new-project-btn"
                  onClick={() => {
                    setOpenMenu(null);
                    onNewProject();
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-sky-50 flex items-center justify-between gap-2 font-semibold text-slate-900"
                >
                  <span className="flex items-center gap-2.5">
                    <FilePlus2 className="w-4 h-4 text-[#0078B8]" />
                    <span>Proyek Baru (Kosong)</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Baru</span>
                </button>
              )}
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
                  onOpenExportMp4();
                }}
                className="w-full px-3 py-2 text-left hover:bg-emerald-50 font-semibold text-emerald-800 flex items-center gap-2.5"
              >
                <Clapperboard className="w-4 h-4 text-emerald-600" />
                <span>Ekspor Video Presentasi MP4 (.mp4)</span>
              </button>
              {onOpenExportStoryboard && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenExportStoryboard();
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-indigo-50 font-semibold text-indigo-800 flex items-center gap-2.5"
                >
                  <FileText className="w-4 h-4 text-indigo-600" />
                  <span>Ekspor Storyboard / Handout PDF</span>
                </button>
              )}
              {onOpenShortcutsHelp && (
                <>
                  <div className="my-1 border-t border-slate-200/80" />
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onOpenShortcutsHelp();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-sky-50 flex items-center justify-between gap-2 text-slate-700"
                  >
                    <span className="flex items-center gap-2.5">
                      <Keyboard className="w-4 h-4 text-slate-500" />
                      <span>Pintasan Keyboard Editor</span>
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">?</span>
                  </button>
                </>
              )}
            </div>
          )}

          {/* 3. Frosted Glass Grouped Contextual Ribbon (Collapsible, Zero Scroll!) */}
          {!ribbonMinimized && (
          <div className="min-h-[58px] px-2 py-1 glass-ribbon text-slate-800 border-b border-white/75 flex items-stretch gap-1 overflow-visible relative">
            {/* HOME TAB — Konten Utama, Logika & Layer, Player & Ekspor (Zero Duplikat dengan Insert) */}
            {activeTab === 'home' && (
              <>
                <StorylineGroup label="Konten Utama">
                  <LargeRibbonBtn
                    icon={<FileText className="w-4 h-4 text-slate-700" />}
                    label="Text Box"
                    onClick={() => onAddElement('text')}
                  />
                  <LargeRibbonBtn
                    icon={<Type className="w-4 h-4 text-slate-800" />}
                    label="Heading"
                    onClick={() => onAddElement('heading')}
                  />
                  <LargeRibbonBtn
                    icon={<ImageIcon className="w-4 h-4 text-sky-600" />}
                    label="Picture"
                    onClick={() => onAddElement('image')}
                  />
                  <LargeRibbonBtn
                    icon={<Video className="w-4 h-4 text-violet-600" />}
                    label="Video"
                    onClick={() =>
                      onOpenVideoInsertModal ? onOpenVideoInsertModal() : onAddElement('video')
                    }
                  />
                </StorylineGroup>

                <StorylineGroup label="Desain Cepat">
                  {onOpenSlideLayouts && (
                    <LargeRibbonBtn
                      icon={<LayoutTemplate className="w-4 h-4 text-[#0284C7]" />}
                      label="Template"
                      onClick={onOpenSlideLayouts}
                    />
                  )}
                  <LargeRibbonBtn
                    icon={<Palette className="w-4 h-4 text-indigo-600" />}
                    label="100 Tema"
                    active={openMenu === 'all-themes'}
                    onClick={() => setOpenMenu(openMenu === 'all-themes' ? null : 'all-themes')}
                  />
                </StorylineGroup>

                <StorylineGroup label="Logika & Layer">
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
                    icon={<Layers className="w-4 h-4 text-slate-700" />}
                    label="New Layer"
                    onClick={onAddLayer}
                  />
                  {onToggleFormatPainter && (
                    <LargeRibbonBtn
                      icon={<Paintbrush className="w-4 h-4 text-amber-600" />}
                      label={isFormatPainterActive ? 'Aktif...' : 'Salin Gaya'}
                      active={isFormatPainterActive}
                      disabled={!hasSelectedElement && !isFormatPainterActive}
                      onClick={onToggleFormatPainter}
                    />
                  )}
                </StorylineGroup>

                <StorylineGroup label="Player & Ekspor" last>
                  <LargeRibbonBtn
                    icon={
                      navigationMode === 'free' ? (
                        <ShieldCheck className="w-4 h-4 text-slate-700" />
                      ) : (
                        <Lock
                          className={`w-4 h-4 ${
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
                  <LargeRibbonBtn
                    icon={<Clapperboard className="w-4 h-4 text-sky-700" />}
                    label="Ekspor MP4"
                    onClick={onOpenExportMp4}
                  />
                  {onOpenExportStoryboard && (
                    <LargeRibbonBtn
                      icon={<FileText className="w-4 h-4 text-emerald-700" />}
                      label="Storyboard PDF"
                      onClick={onOpenExportStoryboard}
                    />
                  )}
                </StorylineGroup>
              </>
            )}

            {/* INSERT TAB — Khusus Grafis, Audio & Objek Interaktif (Zero Duplikat dengan Home) */}
            {activeTab === 'insert' && (
              <>
                <StorylineGroup label="Grafis & Audio">
                  <LargeRibbonBtn
                    icon={<Square className="w-4 h-4 text-indigo-600" />}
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
                  {onOpenIconLibrary && (
                    <LargeRibbonBtn
                      icon={<Star className="w-4 h-4 text-indigo-600" />}
                      label="Ikon Vektor"
                      onClick={onOpenIconLibrary}
                    />
                  )}
                  <LargeRibbonBtn
                    icon={<MessageSquare className="w-4 h-4 text-amber-600" />}
                    label="Caption"
                    onClick={() => onAddElement('callout')}
                  />
                  <LargeRibbonBtn
                    icon={<Volume2 className="w-4 h-4 text-emerald-600" />}
                    label="Audio / CC"
                    onClick={onOpenAudioPanel}
                  />
                  <LargeRibbonBtn
                    icon={<AudioLines className="w-4 h-4 text-violet-600" />}
                    label="Sound Effect ▾"
                    active={openMenu === 'sound-effects'}
                    onClick={() =>
                      setOpenMenu(openMenu === 'sound-effects' ? null : 'sound-effects')
                    }
                  />
                </StorylineGroup>

                <StorylineGroup label="Objek Interaktif" last>
                  <LargeRibbonBtn
                    icon={<MousePointerClick className="w-4 h-4 text-[#0078B8]" />}
                    label="Button ▾"
                    active={openMenu === 'buttons-3d' || openMenu === 'click-arrows'}
                    onClick={() =>
                      setOpenMenu(
                        openMenu === 'buttons-3d' || openMenu === 'click-arrows'
                          ? null
                          : 'buttons-3d'
                      )
                    }
                  />
                  <LargeRibbonBtn
                    icon={<MapPin className="w-4 h-4 text-emerald-600" />}
                    label="Hotspot ▾"
                    active={openMenu === 'hotspot'}
                    onClick={() => setOpenMenu(openMenu === 'hotspot' ? null : 'hotspot')}
                  />
                  <LargeRibbonBtn
                    icon={<Info className="w-4 h-4 text-sky-600" />}
                    label="Marker"
                    onClick={() => onAddElement('marker')}
                  />
                  <LargeRibbonBtn
                    icon={<Sliders className="w-4 h-4 text-emerald-600" />}
                    label="Slider"
                    onClick={() => onAddElement('slider')}
                  />
                  <LargeRibbonBtn
                    icon={<TextCursorInput className="w-4 h-4 text-indigo-600" />}
                    label="Text Entry"
                    onClick={() => onAddElement('input-field')}
                  />
                </StorylineGroup>
              </>
            )}

            {/* SLIDES TAB — Khusus Manajemen Slide, Scene, Kuis, Impor PPTX & AI Course */}
            {activeTab === 'slides' && (
              <>
                <StorylineGroup label="Struktur Slide & Scene">
                  <LargeRibbonBtn
                    icon={<Plus className="w-4 h-4 text-[#0078B8]" />}
                    label="Slide Baru"
                    onClick={onAddBlankSlide}
                  />
                  {onOpenSlideLayouts && (
                    <LargeRibbonBtn
                      icon={<LayoutTemplate className="w-4 h-4 text-indigo-600" />}
                      label="Template Slide"
                      onClick={onOpenSlideLayouts}
                    />
                  )}
                  {onDuplicateActiveSlide && (
                    <LargeRibbonBtn
                      icon={<Copy className="w-4 h-4 text-slate-700" />}
                      label="Duplikat"
                      onClick={onDuplicateActiveSlide}
                    />
                  )}
                  {onAddScene && (
                    <LargeRibbonBtn
                      icon={<FolderPlus className="w-4 h-4 text-teal-700" />}
                      label="Scene Baru"
                      onClick={onAddScene}
                    />
                  )}
                  <LargeRibbonBtn
                    icon={<GitBranch className="w-4 h-4 text-indigo-600" />}
                    label="Story View"
                    active={workspaceMode === 'story'}
                    onClick={() =>
                      onChangeWorkspaceMode(workspaceMode === 'story' ? 'slide' : 'story')
                    }
                  />
                </StorylineGroup>

                <StorylineGroup label="Slide Kuis & Penilaian">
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
                </StorylineGroup>

                <StorylineGroup label="Impor & Generator AI" last>
                  <LargeRibbonBtn
                    icon={<FileUp className="w-4 h-4 text-amber-600" />}
                    label="Import PPTX"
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
                <StorylineGroup label={`Galeri Tema (${SLIDE_THEMES.length} Tema)`}>
                  <div className="flex items-center gap-1.5">
                    {[
                      SLIDE_THEMES.find((t) => t.id === 'pinterest-cobalt-wave') ?? SLIDE_THEMES[0],
                      SLIDE_THEMES.find((t) => t.id === 'pinterest-voda-lime') ?? SLIDE_THEMES[1],
                      SLIDE_THEMES.find((t) => t.id === 'pinterest-noir-ivory') ?? SLIDE_THEMES[2],
                      SLIDE_THEMES.find((t) => t.id === 'korporat-crimson-banner') ?? SLIDE_THEMES[3],
                    ]
                      .filter(Boolean)
                      .map((theme) => {
                      const isSelected =
                        currentSlideBg === theme.background &&
                        (theme.backgroundPattern ?? 'none') === currentSlidePattern &&
                        (theme.themeDecor ?? 'none') === currentSlideThemeDecor;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => {
                            setSelectedThemeId(theme.id);
                            onApplyTheme(theme, false);
                          }}
                          title={`Tema ${theme.name} — ${theme.tagline}`}
                          aria-label={`Terapkan tema ${theme.name}`}
                          className={`group relative overflow-hidden w-[78px] h-[42px] rounded-lg border transition-all shrink-0 text-left ${
                            isSelected
                              ? 'ring-2 ring-[#0078B8] border-white shadow-sm'
                              : 'border-slate-300/90 hover:border-sky-500 hover:shadow-xs'
                          }`}
                        >
                          <ThemeSlideMiniature theme={theme} compact />
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      data-testid="open-all-themes-btn"
                      onClick={() => setOpenMenu(openMenu === 'all-themes' ? null : 'all-themes')}
                      aria-expanded={openMenu === 'all-themes'}
                      title={`Lihat semua ${SLIDE_THEMES.length} Tema Desain`}
                      className={`h-[42px] px-2.5 rounded-lg border text-[10px] font-semibold flex flex-col items-center justify-center gap-0.5 transition-all shrink-0 ${
                        openMenu === 'all-themes'
                          ? 'bg-sky-100 border-sky-400 text-sky-900 shadow-2xs'
                          : 'bg-white/90 border-slate-300/90 text-slate-700 hover:bg-sky-50 hover:border-sky-400'
                      }`}
                    >
                      <span>Galeri</span>
                      <span className="flex items-center gap-0.5 text-[9px] text-[#0078B8] font-bold">
                        +{SLIDE_THEMES.length - 4}
                        <ChevronDown className="w-2.5 h-2.5" />
                      </span>
                    </button>
                  </div>
                </StorylineGroup>

                <StorylineGroup label="Warna, Font & Gradien">
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === 'colors' ? null : 'colors')}
                    aria-expanded={openMenu === 'colors'}
                    className={`flex flex-col items-center justify-center px-2 h-[42px] rounded-lg border text-[10px] font-medium transition-all shrink-0 ${
                      openMenu === 'colors'
                        ? 'bg-sky-50/95 border-sky-400/80 text-sky-950 shadow-2xs'
                        : 'border-transparent hover:bg-white/85 hover:border-white/95 hover:shadow-2xs text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-0.5">
                      <Palette className="w-4 h-4 text-[#0078B8]" />
                      <ChevronDown className="w-3 h-3 text-slate-400" />
                    </div>
                    <span className="mt-0.5 whitespace-nowrap leading-none">Warna</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === 'palettes' ? null : 'palettes')}
                    aria-expanded={openMenu === 'palettes'}
                    className={`flex flex-col items-center justify-center px-2 h-[42px] rounded-lg border text-[10px] font-medium transition-all shrink-0 ${
                      openMenu === 'palettes'
                        ? 'bg-sky-50/95 border-sky-400/80 text-sky-950 shadow-2xs'
                        : 'border-transparent hover:bg-white/85 hover:border-white/95 hover:shadow-2xs text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-0.5">
                      <span className="flex items-center gap-0.5">
                        <span className="w-2 h-3.5 rounded-xs bg-[#0284C7]" />
                        <span className="w-2 h-3.5 rounded-xs bg-[#0D9488]" />
                        <span className="w-2 h-3.5 rounded-xs bg-[#F59E0B]" />
                      </span>
                      <ChevronDown className="w-3 h-3 text-slate-400 ml-0.5" />
                    </div>
                    <span className="mt-0.5 whitespace-nowrap leading-none">Palet</span>
                  </button>

                  {onApplyFontPairing && (
                    <button
                      type="button"
                      onClick={() => setOpenMenu(openMenu === 'fonts' ? null : 'fonts')}
                      aria-expanded={openMenu === 'fonts'}
                      className={`flex flex-col items-center justify-center px-2 h-[42px] rounded-lg border text-[10px] font-medium transition-all shrink-0 ${
                        openMenu === 'fonts'
                          ? 'bg-indigo-50/95 border-indigo-400/80 text-indigo-950 shadow-2xs'
                          : 'border-transparent hover:bg-white/85 hover:border-white/95 hover:shadow-2xs text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-0.5">
                        <ALargeSmall className="w-4 h-4 text-indigo-600" />
                        <ChevronDown className="w-3 h-3 text-slate-400" />
                      </div>
                      <span className="mt-0.5 whitespace-nowrap leading-none">Font</span>
                    </button>
                  )}
                </StorylineGroup>

                <StorylineGroup label="Latar & Slide Master">
                  {onUpdateSlideBackgroundDesign && (
                    <button
                      type="button"
                      onClick={() => setOpenMenu(openMenu === 'bg-media' ? null : 'bg-media')}
                      aria-expanded={openMenu === 'bg-media'}
                      className={`flex flex-col items-center justify-center px-2 h-[42px] rounded-lg border text-[10px] font-medium transition-all shrink-0 ${
                        openMenu === 'bg-media' || currentSlideBgImage || (currentSlidePattern && currentSlidePattern !== 'none')
                          ? 'bg-sky-50/95 border-sky-400/80 text-sky-950 shadow-2xs'
                          : 'border-transparent hover:bg-white/85 hover:border-white/95 hover:shadow-2xs text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-0.5">
                        <ImageIcon className="w-4 h-4 text-teal-600" />
                        <ChevronDown className="w-3 h-3 text-slate-400" />
                      </div>
                      <span className="mt-0.5 whitespace-nowrap leading-none">Gambar & Pola</span>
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
                      className={`flex flex-col items-center justify-center px-2.5 h-[42px] rounded-lg border text-[10px] font-semibold transition-all shrink-0 ${
                        openMenu === 'slide-master' || activeMaster.enabled
                          ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs'
                          : 'bg-amber-50/80 border-amber-300/80 hover:bg-amber-100 text-amber-950'
                      }`}
                    >
                      <Stamp className="w-4 h-4 text-amber-600" />
                      <span className="mt-0.5 whitespace-nowrap leading-none">
                        Slide Master{activeMaster.enabled ? ' ✓' : ''}
                      </span>
                    </button>
                  )}

                  <label
                    className="flex flex-col items-center justify-center px-1.5 h-[42px] rounded-lg hover:bg-white/80 cursor-pointer transition-colors"
                    title="Pilih warna latar kustom (Color Picker)"
                  >
                    <input
                      type="color"
                      aria-label="Pilih warna latar slide kustom"
                      value={currentSlideBg.startsWith('#') ? currentSlideBg : '#0F172A'}
                      onChange={(e) => onChangeSlideBg(e.target.value)}
                      className="w-5 h-5 rounded cursor-pointer border border-slate-300 bg-white p-0.5"
                    />
                    <span className="text-[9.5px] text-slate-600 leading-none mt-1">
                      Latar
                    </span>
                  </label>
                </StorylineGroup>

                <StorylineGroup label="Terapkan & Brand Kit" last={!onOpenFindReplace}>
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

                {onOpenFindReplace && (
                  <StorylineGroup label="Alat Teks" last>
                    <LargeRibbonBtn
                      icon={<Replace className="w-4 h-4 text-[#0078B8]" />}
                      label="Cari & Ganti"
                      onClick={onOpenFindReplace}
                    />
                  </StorylineGroup>
                )}
              </>
            )}

            {/* TRANSITIONS TAB — Original Signature + Top Recommended/Favorites + Curated Modern Transitions */}
            {activeTab === 'transitions' && (() => {
              const effectivePrefs = motionPrefs ?? createEmptyMotionPreferences();
              const originalTr = SLIDE_TRANSITIONS.find((t) => t.isOriginal);
              const noneTr = SLIDE_TRANSITIONS.find((t) => t.id === 'none');
              const rankedQuickTransitions = getRecommendedMotionItems(
                SLIDE_TRANSITIONS,
                effectivePrefs,
                'transition',
                7
              );
              const quickTransitions = [
                ...(noneTr ? [noneTr] : []),
                ...rankedQuickTransitions.map((r) => r.item),
              ];
              const quickIds = quickTransitions.map((t) => t.id);
              const activeTrObj = SLIDE_TRANSITIONS.find((t) => t.id === currentSlideTransition);
              const totalActiveTransitions = SLIDE_TRANSITIONS.filter((t) => t.id !== 'none').length;

              return (
                <>
                  {originalTr && (
                    <StorylineGroup label="★ Karya Original">
                      <button
                        type="button"
                        data-testid="transition-original-prism-fold"
                        onClick={() => {
                          onChangeSlideTransition(originalTr.id);
                          onReplayAnimations();
                        }}
                        title={originalTr.description || originalTr.label}
                        className={`px-3 h-[44px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-all shrink-0 ${
                          currentSlideTransition === originalTr.id
                            ? 'bg-gradient-to-br from-sky-500 via-indigo-600 to-violet-600 border-indigo-400 text-white shadow-md shadow-indigo-500/25'
                            : 'bg-gradient-to-br from-sky-50 via-indigo-50 to-violet-50 border-indigo-200 text-indigo-950 hover:border-indigo-400 hover:shadow-xs'
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          <Sparkles
                            className={`w-3.5 h-3.5 ${
                              currentSlideTransition === originalTr.id
                                ? 'text-sky-200'
                                : 'text-indigo-600'
                            }`}
                          />
                          <span className="whitespace-nowrap">{originalTr.label}</span>
                        </div>
                        <span
                          className={`text-[8.5px] font-semibold tracking-wide uppercase ${
                            currentSlideTransition === originalTr.id
                              ? 'text-sky-100'
                              : 'text-indigo-600/90'
                          }`}
                        >
                          Original
                        </span>
                      </button>
                    </StorylineGroup>
                  )}

                  <StorylineGroup
                    label={`★ Rekomendasi & Favorit (${totalActiveTransitions} Efek) · Aktif: ${
                      activeTrObj?.label ?? 'Fade Halus'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <div className="grid grid-cols-4 grid-rows-2 gap-1">
                        {quickTransitions.map((tr) => {
                          const isActive = currentSlideTransition === tr.id;
                          const is3D = tr.category === '3D & Kamera';
                          const isFav = isMotionFavorite(effectivePrefs, 'transition', tr.id);
                          return (
                            <button
                              key={tr.id}
                              type="button"
                              onClick={() => {
                                onChangeSlideTransition(tr.id);
                                onReplayAnimations();
                              }}
                              title={`${tr.label} (${tr.category})`}
                              className={`relative px-2.5 h-[21px] rounded-md border text-[10px] font-medium flex items-center gap-1 transition-all whitespace-nowrap ${
                                isActive
                                  ? 'bg-sky-100 border-[#0078B8] text-sky-950 font-semibold shadow-2xs'
                                  : isFav
                                  ? 'bg-amber-50/85 border-amber-300/90 text-amber-950 hover:bg-amber-100/80'
                                  : is3D
                                  ? 'bg-indigo-50/75 border-indigo-200/90 text-indigo-950 hover:bg-indigo-100/80'
                                  : 'bg-white/90 border-slate-300/80 text-slate-700 hover:bg-white hover:border-sky-300'
                              }`}
                            >
                              {isFav ? (
                                <Star className="w-3 h-3 shrink-0 text-amber-500 fill-amber-400" />
                              ) : (
                                <Film
                                  className={`w-3 h-3 shrink-0 ${
                                    is3D ? 'text-indigo-600' : 'text-[#0078B8]'
                                  }`}
                                />
                              )}
                              <span className="truncate">{tr.shortLabel}</span>
                              {is3D && (
                                <span className="text-[8px] font-extrabold text-indigo-600 leading-none shrink-0">
                                  3D
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        data-testid="transitions-gallery-btn"
                        onClick={() =>
                          setOpenMenu(openMenu === 'all-transitions' ? null : 'all-transitions')
                        }
                        aria-expanded={openMenu === 'all-transitions'}
                        title={`Buka Galeri Lengkap ${totalActiveTransitions} Transisi Slide`}
                        className={`px-3 h-[44px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold shrink-0 transition-all ${
                          openMenu === 'all-transitions' ||
                          (!quickIds.includes(currentSlideTransition) &&
                            currentSlideTransition !== 'prism-fold')
                            ? 'bg-sky-100 border-[#0078B8] text-sky-950 shadow-2xs'
                            : 'bg-white/85 border-slate-300/80 text-[#0078B8] hover:bg-white hover:border-sky-400'
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          <ChevronDown className="w-3 h-3" />
                        </div>
                        <span className="whitespace-nowrap">Galeri ({totalActiveTransitions})</span>
                      </button>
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
              );
            })()}

            {/* ANIMATIONS TAB — Auto-Director + Recommended/Favorite Entrance + Emphasis + Timing */}
            {activeTab === 'animations' && (() => {
              const effectivePrefs = motionPrefs ?? createEmptyMotionPreferences();
              const noneAnim = ENTRANCE_ANIMATIONS.find((a) => a.id === 'none');
              const topEntrances = getRecommendedMotionItems(
                ENTRANCE_ANIMATIONS,
                effectivePrefs,
                'entrance',
                3
              );
              const quickEntrances = [
                ...(noneAnim ? [noneAnim] : []),
                ...topEntrances.map((r) => r.item),
              ];
              return (
              <>
                {onOpenAutoChoreograph && (
                  <StorylineGroup label="Sutradara">
                    <button
                      type="button"
                      onClick={onOpenAutoChoreograph}
                      title="Otomatis buat animasi, emphasis, transisi & timing untuk seluruh objek slide dalam 1 klik"
                      className="px-2.5 h-[42px] rounded-lg border border-sky-400 bg-gradient-to-b from-sky-500 to-[#0078B8] hover:from-sky-600 hover:to-[#0369A1] text-white flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold shadow-xs shrink-0 transition-all"
                    >
                      <Wand2 className="w-4 h-4 text-sky-100" />
                      <span>Auto Animasi</span>
                    </button>
                  </StorylineGroup>
                )}
                <StorylineGroup label={`★ Rekomendasi Entrance (${ENTRANCE_ANIMATIONS.length - 1})`}>
                  <div className="flex items-center gap-1">
                    {quickEntrances.map((anim) => {
                      const isActive = activeEntrance === anim.id;
                      const isOriginal = Boolean(anim.isOriginal);
                      const isFav = isMotionFavorite(effectivePrefs, 'entrance', anim.id);
                      return (
                        <button
                          key={anim.id}
                          type="button"
                          disabled={!hasSelectedElement}
                          onMouseEnter={() => {
                            if (hasSelectedElement && anim.id !== 'none') {
                              onHoverPreviewAnimation?.({ entrance: anim.id });
                            }
                          }}
                          onMouseLeave={() => onHoverPreviewAnimation?.(null)}
                          onClick={() => {
                            onHoverPreviewAnimation?.(null);
                            onApplyAnimation(anim.id);
                          }}
                          title={`${anim.label} (arahkan kursor untuk pratinjau)`}
                          className={`w-[58px] h-[42px] rounded-lg border flex flex-col items-center justify-center gap-0.5 text-[9.5px] font-medium transition-all shrink-0 disabled:opacity-40 ${
                            isActive
                              ? isOriginal
                                ? 'bg-gradient-to-br from-sky-500 to-indigo-600 border-indigo-400 text-white font-bold shadow-xs'
                                : 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold shadow-2xs'
                              : isFav
                              ? 'bg-amber-50/90 border-amber-300 text-amber-950 font-semibold hover:border-amber-400'
                              : isOriginal
                              ? 'bg-gradient-to-br from-sky-50 to-indigo-50 border-indigo-300 text-indigo-950 font-semibold hover:border-indigo-400'
                              : 'bg-white/80 border-slate-300/80 text-slate-700 hover:bg-white'
                          }`}
                        >
                          {isFav ? (
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                          ) : isOriginal ? (
                            <Sparkles
                              className={`w-3.5 h-3.5 ${
                                isActive ? 'text-sky-100' : 'text-indigo-600'
                              }`}
                            />
                          ) : (
                            <Star
                              className={`w-3.5 h-3.5 ${
                                anim.id === 'none'
                                  ? 'text-slate-400'
                                  : 'text-emerald-600 fill-emerald-500/20'
                              }`}
                            />
                          )}
                          <span className="truncate max-w-[52px]">{anim.shortLabel}</span>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      data-testid="entrance-gallery-btn"
                      disabled={!hasSelectedElement}
                      onClick={() =>
                        setOpenMenu(openMenu === 'all-anims' ? null : 'all-anims')
                      }
                      aria-expanded={openMenu === 'all-anims'}
                      title={`Buka Galeri Lengkap ${ENTRANCE_ANIMATIONS.length - 1} Animasi Masuk`}
                      className={`px-2 h-[42px] rounded-lg border flex flex-col items-center justify-center gap-0.5 text-[9.5px] font-semibold shrink-0 disabled:opacity-40 transition-all ${
                        openMenu === 'all-anims' ||
                        !quickEntrances.some((a) => a.id === activeEntrance)
                          ? 'bg-sky-100 border-[#0078B8] text-sky-950 shadow-2xs'
                          : 'bg-white/80 border-slate-300/80 text-[#0078B8] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-0.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <ChevronDown className="w-3 h-3" />
                      </div>
                      <span>Semua ({ENTRANCE_ANIMATIONS.length - 1})</span>
                    </button>
                  </div>
                </StorylineGroup>

                {onApplyExitAnimation && (
                  <StorylineGroup label={`Exit (${EXIT_ANIMATIONS.length})`}>
                    <div className="flex items-center gap-1">
                      {(['none', 'fade-out'] as ExitAnimationType[]).map((exitId) => {
                        const preset = EXIT_ANIMATIONS.find((x) => x.id === exitId)!;
                        const isActive = activeExit === exitId;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            disabled={!hasSelectedElement}
                            onMouseEnter={() => {
                              if (hasSelectedElement && preset.id !== 'none') {
                                onHoverPreviewAnimation?.({ exit: preset.id });
                              }
                            }}
                            onMouseLeave={() => onHoverPreviewAnimation?.(null)}
                            onClick={() => {
                              onHoverPreviewAnimation?.(null);
                              onApplyExitAnimation(preset.id);
                            }}
                            title={`${preset.label} (arahkan kursor untuk pratinjau)`}
                            className={`w-[48px] h-[42px] rounded-lg border flex flex-col items-center justify-center gap-0.5 text-[9.5px] font-medium transition-all shrink-0 disabled:opacity-40 ${
                              isActive
                                ? 'bg-rose-50 border-rose-500 text-rose-950 font-semibold shadow-2xs'
                                : 'bg-white/80 border-slate-300/80 text-slate-700 hover:bg-white'
                            }`}
                          >
                            <LogOut
                              className={`w-3.5 h-3.5 ${
                                preset.id === 'none' ? 'text-slate-400' : 'text-rose-600'
                              }`}
                            />
                            <span className="truncate max-w-[44px]">{preset.shortLabel}</span>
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
                        className={`px-2 h-[42px] rounded-lg border flex flex-col items-center justify-center gap-0.5 text-[9.5px] font-semibold shrink-0 disabled:opacity-40 transition-all ${
                          openMenu === 'exit-anims' ||
                          !['none', 'fade-out', 'zoom-out'].includes(activeExit)
                            ? 'bg-rose-50 border-rose-500 text-rose-950 shadow-2xs'
                            : 'bg-white/80 border-slate-300/80 text-rose-700 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-0.5">
                          <LogOut className="w-3.5 h-3.5" />
                          <ChevronDown className="w-3 h-3" />
                        </div>
                        <span className="max-w-[60px] truncate">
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

                <StorylineGroup label={`Emphasis (${EMPHASIS_ANIMATIONS.length - 1} Efek)`}>
                  <button
                    type="button"
                    disabled={!hasSelectedElement}
                    onClick={() =>
                      setOpenMenu(openMenu === 'emphasis' ? null : 'emphasis')
                    }
                    aria-expanded={openMenu === 'emphasis'}
                    className={`px-2 h-[42px] rounded-lg border flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold shrink-0 disabled:opacity-40 transition-all ${
                      activeEmphasis !== 'none'
                        ? 'bg-amber-50 border-amber-500 text-amber-950'
                        : 'bg-white/80 border-slate-300/80 text-slate-700 hover:bg-white'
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

                {onApplyMotionPath && (
                  <StorylineGroup label="Motion Path">
                    <button
                      type="button"
                      data-testid="ribbon-motion-path-btn"
                      disabled={!hasSelectedElement}
                      onClick={() =>
                        setOpenMenu(openMenu === 'motion-path' ? null : 'motion-path')
                      }
                      aria-expanded={openMenu === 'motion-path'}
                      title="Tambahkan animasi jalur gerak (garis, lengkung, gelombang, melingkar) yang dapat ditarik di kanvas"
                      className={`px-2.5 h-[42px] rounded-lg border flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold shrink-0 disabled:opacity-40 transition-all ${
                        activeMotionPath !== 'none' || openMenu === 'motion-path'
                          ? 'bg-sky-50 border-[#0078B8] text-sky-950 shadow-2xs'
                          : 'bg-white/80 border-slate-300/80 text-slate-700 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-0.5">
                        <Route className="w-3.5 h-3.5 text-[#0078B8]" />
                        <ChevronDown className="w-3 h-3 text-slate-500" />
                      </div>
                      <span className="whitespace-nowrap max-w-[74px] truncate">
                        {activeMotionPath !== 'none'
                          ? MOTION_PATH_PRESETS.find((p) => p.id === activeMotionPath)?.label ??
                            'Jalur Gerak'
                          : 'Jalur Gerak'}
                      </span>
                    </button>
                  </StorylineGroup>
                )}

                <StorylineGroup label="Timing & Easing">
                  <div className="flex items-center gap-1 text-[9.5px]">
                    <label className="flex flex-col gap-0.5">
                      <span className="text-slate-500 whitespace-nowrap">Masuk (s)</span>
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
                        className="w-[46px] px-1 py-0.5 rounded border border-slate-300 bg-white font-mono text-[10.5px] disabled:opacity-40"
                      />
                    </label>
                    <label className="flex flex-col gap-0.5">
                      <span className="text-slate-500 whitespace-nowrap">Keluar (s)</span>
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
                        className="w-[46px] px-1 py-0.5 rounded border border-slate-300 bg-white font-mono text-[10.5px] disabled:opacity-40"
                      />
                    </label>
                    <label className="flex flex-col gap-0.5">
                      <span className="text-slate-500 whitespace-nowrap">Muncul (s)</span>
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
                        className="w-[46px] px-1 py-0.5 rounded border border-slate-300 bg-white font-mono text-[10.5px] disabled:opacity-40"
                      />
                    </label>
                    <label className="flex flex-col gap-0.5">
                      <span className="text-slate-500 whitespace-nowrap">Tampil (s)</span>
                      <input
                        type="number"
                        step="0.2"
                        min={0.5}
                        max={Math.max(120, Math.round(activeSlideDuration))}
                        disabled={!hasSelectedElement || !onUpdateElementDuration}
                        value={Number((selectedElementDuration || 5).toFixed(1))}
                        onChange={(e) => {
                          const dur = Math.max(0.5, Math.min(120, Number(e.target.value) || 0.5));
                          onUpdateElementDuration?.(Number(dur.toFixed(1)));
                        }}
                        className="w-[46px] px-1 py-0.5 rounded border border-slate-300 bg-white font-mono text-[10.5px] disabled:opacity-40"
                      />
                    </label>
                    <label className="flex flex-col gap-0.5">
                      <span className="text-slate-500 whitespace-nowrap">Easing</span>
                      <select
                        disabled={!hasSelectedElement}
                        value={activeEasing}
                        onChange={(e) =>
                          onUpdateAnimationTiming({
                            easing: e.target.value as AnimationEasing,
                          })
                        }
                        className="w-[78px] px-1 py-0.5 rounded border border-slate-300 bg-white text-[10.5px] disabled:opacity-40"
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
                </StorylineGroup>
              </>
              );
            })()}



            {/* QUIZ TAB */}
            {activeTab === 'quiz' && (
              <>
                <StorylineGroup label={activeSlideIsQuiz ? 'Mode Kuis · Aktif' : 'Mode Kuis'}>
                  <LargeRibbonBtn
                    icon={<SlidersHorizontal className="w-4 h-4 text-[#0078B8]" />}
                    label="Form View"
                    active={workspaceMode === 'quiz-form'}
                    disabled={!activeSlideIsQuiz}
                    onClick={() => onChangeWorkspaceMode('quiz-form')}
                  />
                  <LargeRibbonBtn
                    icon={<CheckSquare className="w-4 h-4 text-slate-700" />}
                    label="Slide View"
                    active={workspaceMode === 'slide'}
                    onClick={() => onChangeWorkspaceMode('slide')}
                  />
                  {activeSlideIsQuiz ? (
                    <LargeRibbonBtn
                      icon={<Trash2 className="w-4 h-4 text-red-600" />}
                      label="Hapus Kuis"
                      onClick={onDeleteQuiz}
                    />
                  ) : (
                    <div className="ml-1 px-2.5 py-1 rounded-lg bg-slate-100/85 border border-slate-200/90 text-[10px] text-slate-600 leading-tight max-w-[155px]">
                      Pilih slide kuis atau tambah soal di sebelah kanan
                    </div>
                  )}
                </StorylineGroup>
                <StorylineGroup label="Buat Kuis (8 Jenis) & Polling" last>
                  <LargeRibbonBtn
                    icon={<Plus className="w-4 h-4 text-emerald-700" />}
                    label="Pilih 8 Kuis ▾"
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
                </StorylineGroup>
              </>
            )}
          </div>
          )}

          {/* POPOVER: 8 Graded Quiz Types + Interactive Polling Gallery */}
          {openMenu === 'quiz-gallery' && (
            <div className="absolute left-3 sm:left-32 top-[132px] w-[560px] max-w-[94vw] max-h-[70vh] overflow-y-auto glass-popover text-slate-800 rounded-2xl p-4 z-50 space-y-3">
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
            <div className="absolute left-3 sm:left-48 top-[132px] w-[364px] max-w-[calc(100vw-24px)] glass-popover text-slate-800 rounded-2xl p-3.5 z-50">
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

          {/* MODAL: Curated 100-Theme Pinterest & Studio Design Gallery */}
          {openMenu === 'all-themes' && (() => {
            const normalizedQ = themeSearchQuery.trim().toLowerCase();
            const filteredThemes = SLIDE_THEMES.filter((t) => {
              if (themeCategoryFilter !== 'Semua' && t.category !== themeCategoryFilter) return false;
              if (themeToneFilter === 'dark' && !t.isDark) return false;
              if (themeToneFilter === 'light' && t.isDark) return false;
              if (themeHueFilter !== 'all' && t.hue !== themeHueFilter) return false;
              if (themeFavoritesOnly && !favoriteThemeIds.includes(t.id)) return false;
              if (!normalizedQ) return true;
              const fontLabel =
                FONT_FAMILY_OPTIONS.find((f) => f.id === t.headingFont)?.label ?? t.headingFont;
              return (
                t.name.toLowerCase().includes(normalizedQ) ||
                t.tagline.toLowerCase().includes(normalizedQ) ||
                t.category.toLowerCase().includes(normalizedQ) ||
                t.hue.toLowerCase().includes(normalizedQ) ||
                fontLabel.toLowerCase().includes(normalizedQ)
              );
            });

            const HUE_SWATCHES: { id: 'all' | SlideThemeHue; label: string; color: string }[] = [
              { id: 'all', label: 'Semua Warna', color: 'conic-gradient(#0284C7, #E11D48, #F59E0B, #10B981, #7C3AED, #0284C7)' },
              { id: 'biru', label: 'Biru & Cyan', color: '#2563EB' },
              { id: 'merah', label: 'Merah & Coral', color: '#E11D48' },
              { id: 'hijau', label: 'Hijau & Sage', color: '#059669' },
              { id: 'ungu', label: 'Ungu & Aurora', color: '#7C3AED' },
              { id: 'emas', label: 'Emas & Solar', color: '#D97706' },
              { id: 'monokrom', label: 'Noir & Monokrom', color: '#18181B' },
            ];

            return (
              <div
                className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-3 sm:p-4"
                role="dialog"
                aria-modal="true"
                aria-label="Galeri Tema Desain Presentasi"
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setPreviewThemeModal(null);
                    setOpenMenu(null);
                  }
                }}
              >
                <div
                  data-testid="themes-gallery-popover"
                  className="glass-modal-shell w-full max-w-7xl max-h-[90vh] flex flex-col overflow-hidden text-slate-800"
                >
                  {/* Dark Smoked Frosted Glass Header */}
                  <div className="bg-slate-900/90 backdrop-blur-xl text-white px-5 py-3.5 flex items-center justify-between gap-4 border-b border-white/10 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400/30 to-indigo-500/35 border border-sky-400/40 flex items-center justify-center shrink-0">
                        <Palette className="w-4.5 h-4.5 text-sky-300" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm sm:text-[15px] font-display font-bold tracking-tight truncate">
                          Studio Tema Presentasi ({SLIDE_THEMES.length} Tema Kurasi 2026)
                        </h2>
                        <p className="text-[11px] text-slate-300 truncate">
                          Pinterest editorial, liquid wave, Bento modular, kaca aurora, Keynote &amp; batik nusantara — siap pakai 1 klik
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        data-testid="shuffle-theme-btn"
                        onClick={() => {
                          const pool = filteredThemes.length > 0 ? filteredThemes : SLIDE_THEMES;
                          const pick = pool[Math.floor(Math.random() * pool.length)];
                          if (pick) setPreviewThemeModal(pick);
                        }}
                        title="Lihat inspirasi tema acak dalam pratinjau penuh"
                        className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-sky-500/30 border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Shuffle className="w-3.5 h-3.5 text-sky-300" />
                        <span className="hidden sm:inline">Acak Tema</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewThemeModal(null);
                          setOpenMenu(null);
                        }}
                        aria-label="Tutup galeri tema"
                        className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                      >
                        <X className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>

                  {/* Filter Bar: 5 Categories + Light/Dark + Hue Dots + Favorites + Live Search */}
                  <div className="px-5 py-2.5 bg-white/80 backdrop-blur-md border-b border-slate-200/70 flex flex-col gap-2 shrink-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/65 rounded-xl">
                        {(
                          [
                            'Semua',
                            'Pinterest Editorial',
                            'Korporat',
                            'Edukasi & Kreatif',
                            'Gelap',
                            'Bercorak',
                          ] as const
                        ).map((cat) => {
                          const count =
                            cat === 'Semua'
                              ? SLIDE_THEMES.length
                              : SLIDE_THEMES.filter((t) => t.category === cat).length;
                          const active = themeCategoryFilter === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setThemeCategoryFilter(cat)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                active
                                  ? 'bg-white text-slate-900 shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {cat}{' '}
                              <span className="text-slate-400 font-normal tabular-nums">
                                {count}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="relative w-full sm:w-60">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={themeSearchQuery}
                          onChange={(e) => setThemeSearchQuery(e.target.value)}
                          placeholder="Cari tema (Wave, Noir, Lime, Batik...)"
                          aria-label="Cari tema desain"
                          className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-white/95 border border-slate-200/90 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                        />
                        {themeSearchQuery && (
                          <button
                            type="button"
                            onClick={() => setThemeSearchQuery('')}
                            aria-label="Hapus pencarian tema"
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Light/Dark Tone Switch */}
                        <div className="flex items-center gap-0.5 p-0.5 bg-slate-200/65 rounded-lg">
                          {(
                            [
                              { id: 'all', label: 'Semua', icon: null },
                              { id: 'light', label: 'Terang', icon: <Sun className="w-3 h-3" /> },
                              { id: 'dark', label: 'Gelap', icon: <Moon className="w-3 h-3" /> },
                            ] as const
                          ).map((tone) => (
                            <button
                              key={tone.id}
                              type="button"
                              onClick={() => setThemeToneFilter(tone.id)}
                              className={`px-2 py-1 rounded-md text-[10.5px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
                                themeToneFilter === tone.id
                                  ? 'bg-white text-slate-900 shadow-2xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {tone.icon}
                              <span>{tone.label}</span>
                            </button>
                          ))}
                        </div>

                        {/* Favorites Filter Toggle */}
                        <button
                          type="button"
                          onClick={() => setThemeFavoritesOnly((v) => !v)}
                          aria-pressed={themeFavoritesOnly}
                          className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold flex items-center gap-1 border transition-colors whitespace-nowrap ${
                            themeFavoritesOnly
                              ? 'bg-amber-50 border-amber-300 text-amber-800 shadow-2xs'
                              : 'bg-white/80 border-slate-200 text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Star
                            className={`w-3 h-3 ${
                              themeFavoritesOnly ? 'fill-amber-400 text-amber-500' : 'text-slate-400'
                            }`}
                          />
                          <span>Favorit</span>
                          <span className="font-mono text-[10px] opacity-75 tabular-nums">
                            {favoriteThemeIds.length}
                          </span>
                        </button>

                        {/* Brand Color Hue Swatch Dots */}
                        <div
                          className="flex items-center gap-1.5 pl-2 border-l border-slate-200"
                          role="group"
                          aria-label="Filter warna dominan tema"
                        >
                          <span className="text-[10.5px] font-medium text-slate-500 hidden md:inline">
                            Warna:
                          </span>
                          {HUE_SWATCHES.map((sw) => {
                            const active = themeHueFilter === sw.id;
                            return (
                              <button
                                key={sw.id}
                                type="button"
                                data-testid={`hue-filter-${sw.id}`}
                                onClick={() => setThemeHueFilter(sw.id)}
                                title={sw.label}
                                aria-label={`Filter warna ${sw.label}`}
                                aria-pressed={active}
                                className={`w-5 h-5 rounded-full transition-transform flex items-center justify-center ${
                                  active
                                    ? 'ring-2 ring-sky-600 ring-offset-1 scale-110'
                                    : 'hover:scale-110 border border-black/15'
                                }`}
                                style={{ background: sw.color }}
                              />
                            );
                          })}
                        </div>
                      </div>

                      <span className="text-[11px] font-medium text-slate-500 tabular-nums whitespace-nowrap">
                        {filteredThemes.length} / {SLIDE_THEMES.length} tema
                      </span>
                    </div>
                  </div>

                  {/* Theme Cards Grid (4 Columns on XL Desktop, Crisp & Browsable) */}
                  <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-gradient-to-b from-slate-50/60 to-slate-100/70">
                    {filteredThemes.length === 0 ? (
                      <div className="py-16 text-center space-y-2.5">
                        <p className="text-sm font-semibold text-slate-700">
                          Tidak ada tema yang cocok dengan filter saat ini
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setThemeSearchQuery('');
                            setThemeCategoryFilter('Semua');
                            setThemeToneFilter('all');
                            setThemeHueFilter('all');
                            setThemeFavoritesOnly(false);
                          }}
                          className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors"
                        >
                          Tampilkan Semua {SLIDE_THEMES.length} Tema
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                        {filteredThemes.map((theme) => {
                          const isSelected =
                            currentSlideBg === theme.background &&
                            (theme.backgroundPattern ?? 'none') === currentSlidePattern &&
                            (theme.themeDecor ?? 'none') === currentSlideThemeDecor;
                          const isFav = favoriteThemeIds.includes(theme.id);
                          const headingFontLabel =
                            FONT_FAMILY_OPTIONS.find((f) => f.id === theme.headingFont)?.label.split(
                              ' ('
                            )[0] ?? theme.headingFont;

                          return (
                            <div
                              key={theme.id}
                              data-testid={`theme-card-${theme.id}`}
                              className={`group rounded-xl border overflow-hidden transition-all duration-200 bg-white/95 flex flex-col ${
                                isSelected
                                  ? 'ring-2 ring-sky-600 border-sky-500 shadow-md'
                                  : 'border-slate-200/90 hover:border-sky-400/90 hover:shadow-lg hover:-translate-y-0.5'
                              }`}
                            >
                              <div className="relative overflow-hidden w-full aspect-video bg-slate-100">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedThemeId(theme.id);
                                    onApplyTheme(theme, false);
                                    setPreviewThemeModal(null);
                                    setOpenMenu(null);
                                  }}
                                  title={`Terapkan tema ${theme.name} ke slide aktif`}
                                  className="w-full h-full block text-left cursor-pointer"
                                >
                                  <ThemeSlideMiniature theme={theme} />
                                </button>

                                {isSelected && (
                                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-sky-600 text-white text-[10px] font-semibold flex items-center gap-1 shadow-xs pointer-events-none">
                                    <Check className="w-3 h-3" />
                                    <span>Aktif</span>
                                  </div>
                                )}

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleFavoriteTheme(theme.id);
                                  }}
                                  aria-label={isFav ? `Hapus ${theme.name} dari favorit` : `Simpan ${theme.name} ke favorit`}
                                  title={isFav ? 'Hapus dari Favorit' : 'Simpan ke Favorit'}
                                  className={`absolute top-2 right-2 w-7 h-7 rounded-lg backdrop-blur-md flex items-center justify-center border transition-all ${
                                    isFav
                                      ? 'bg-slate-900/75 border-amber-300/60 opacity-100'
                                      : 'bg-slate-900/55 border-white/20 opacity-0 group-hover:opacity-100 hover:bg-slate-900/80'
                                  }`}
                                >
                                  <Star
                                    className={`w-3.5 h-3.5 ${
                                      isFav ? 'fill-amber-400 text-amber-400' : 'text-white'
                                    }`}
                                  />
                                </button>
                              </div>

                              <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <div
                                    className="text-[12px] font-display font-bold text-slate-900 truncate"
                                    title={theme.tagline}
                                  >
                                    {theme.name}
                                  </div>
                                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-0.5 truncate">
                                    <span className="truncate">{headingFontLabel}</span>
                                    <span aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-0.5 shrink-0">
                                      <span
                                        className="w-2.5 h-2.5 rounded-full border border-black/15"
                                        style={{ backgroundColor: theme.primaryColor }}
                                      />
                                      <span
                                        className="w-2.5 h-2.5 rounded-full border border-black/15"
                                        style={{ backgroundColor: theme.secondaryColor }}
                                      />
                                      <span
                                        className="w-2.5 h-2.5 rounded-full border border-black/15"
                                        style={{ backgroundColor: theme.cardBgColor }}
                                      />
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    data-testid={`preview-theme-${theme.id}`}
                                    onClick={() => setPreviewThemeModal(theme)}
                                    title={`Pratinjau besar 16:9 tema ${theme.name}`}
                                    aria-label={`Pratinjau besar tema ${theme.name}`}
                                    className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-900 hover:border-slate-900 hover:text-white text-slate-600 transition-colors cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedThemeId(theme.id);
                                      onApplyTheme(theme, true);
                                      setPreviewThemeModal(null);
                                      setOpenMenu(null);
                                    }}
                                    title={`Terapkan tema ${theme.name} ke semua slide`}
                                    className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:bg-sky-600 hover:border-sky-600 hover:text-white text-slate-700 text-[10px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    Semua
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Frosted Glass Footer */}
                  <div className="glass-modal-footer px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 shrink-0">
                    <span>
                      Menampilkan <strong className="text-slate-900 tabular-nums">{filteredThemes.length}</strong> dari{' '}
                      <strong className="text-slate-900 tabular-nums">{SLIDE_THEMES.length}</strong> tema · Klik kartu untuk slide aktif, atau tekan{' '}
                      <strong className="text-slate-800">Ctrl+Z</strong> untuk membatalkan
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewThemeModal(null);
                        setOpenMenu(null);
                      }}
                      className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold transition-colors whitespace-nowrap"
                    >
                      Tutup (Esc)
                    </button>
                  </div>
                </div>

                {/* Full-Size Live 16:9 Theme Zoom Preview Overlay */}
                {previewThemeModal && (() => {
                  const pTheme = previewThemeModal;
                  const hFont =
                    FONT_FAMILY_OPTIONS.find((f) => f.id === pTheme.headingFont)?.label ??
                    pTheme.headingFont;
                  const bFont =
                    FONT_FAMILY_OPTIONS.find((f) => f.id === pTheme.bodyFont)?.label ??
                    pTheme.bodyFont;
                  return (
                    <div
                      data-testid="theme-large-preview"
                      className="fixed inset-0 z-[60] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
                      onClick={(e) => {
                        if (e.target === e.currentTarget) setPreviewThemeModal(null);
                      }}
                    >
                      <div className="glass-modal-shell w-full max-w-4xl overflow-hidden flex flex-col shadow-2xl">
                        <div className="bg-slate-900/92 text-white px-5 py-3 flex items-center justify-between gap-3 border-b border-white/10">
                          <div className="min-w-0">
                            <h3 className="text-sm font-display font-bold truncate">
                              Pratinjau Tema: {pTheme.name}
                            </h3>
                            <p className="text-[11px] text-slate-300 truncate">
                              {pTheme.tagline}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPreviewThemeModal(null)}
                            aria-label="Tutup pratinjau tema"
                            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="p-5 bg-slate-100/85 space-y-4">
                          <div className="w-full aspect-video rounded-xl overflow-hidden shadow-xl border border-slate-300/80">
                            <ThemeSlideMiniature theme={pTheme} large />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-[11.5px] text-slate-600">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-slate-800">{pTheme.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>Judul: {hFont.split(' (')[0]}</span>
                              <span aria-hidden="true">·</span>
                              <span>Isi: {bFont.split(' (')[0]}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              {[
                                { label: 'Utama', color: pTheme.primaryColor },
                                { label: 'Sekunder', color: pTheme.secondaryColor },
                                { label: 'Kartu', color: pTheme.cardBgColor },
                                { label: 'Teks', color: pTheme.headingColor },
                              ].map((sw) => (
                                <span
                                  key={sw.label}
                                  className="inline-flex items-center gap-1 text-[10.5px] text-slate-600"
                                >
                                  <span
                                    className="w-3.5 h-3.5 rounded-full border border-black/15"
                                    style={{ backgroundColor: sw.color }}
                                  />
                                  <span>{sw.label}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="glass-modal-footer px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setPreviewThemeModal(null)}
                            className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
                          >
                            Kembali ke Galeri
                          </button>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedThemeId(pTheme.id);
                                onApplyTheme(pTheme, false);
                                setPreviewThemeModal(null);
                                setOpenMenu(null);
                              }}
                              className="px-4 py-1.5 rounded-lg bg-white border border-sky-300 hover:bg-sky-50 text-sky-800 text-xs font-semibold transition-colors whitespace-nowrap"
                            >
                              Terapkan ke Slide Aktif
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedThemeId(pTheme.id);
                                onApplyTheme(pTheme, true);
                                setPreviewThemeModal(null);
                                setOpenMenu(null);
                              }}
                              className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-sm transition-colors whitespace-nowrap"
                            >
                              Terapkan ke Semua Slide
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            );
          })()}

          {/* POPOVER: 8 Storyline Theme Color Palettes (with Apply All) */}
          {openMenu === 'palettes' && (
            <div className="absolute left-3 sm:left-72 top-[132px] w-96 max-w-[calc(100vw-24px)] glass-popover text-slate-800 rounded-2xl p-3.5 z-50">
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
            <div className="absolute left-3 sm:left-80 top-[132px] w-[424px] max-w-[94vw] max-h-[68vh] overflow-y-auto glass-popover text-slate-800 rounded-2xl p-3.5 z-50 space-y-2">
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
            <div className="absolute left-3 sm:left-96 top-[132px] w-[396px] max-w-[94vw] max-h-[70vh] overflow-y-auto glass-popover text-slate-800 rounded-2xl p-3.5 z-50 space-y-3">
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
                <div className="grid grid-cols-2 gap-1.5 max-h-[260px] overflow-y-auto pr-0.5">
                  {SLIDE_BG_PATTERNS.map((pat) => {
                    const patCss = getSlidePatternCss(pat.id, false);
                    return (
                      <button
                        key={pat.id}
                        type="button"
                        onClick={() =>
                          onUpdateSlideBackgroundDesign({ backgroundPattern: pat.id })
                        }
                        className={`p-1.5 rounded border text-left transition-colors flex items-center gap-2 ${
                          currentSlidePattern === pat.id
                            ? 'bg-sky-50 border-[#0078B8] ring-1 ring-[#0078B8]'
                            : 'bg-white border-slate-200 hover:border-sky-300'
                        }`}
                      >
                        <span
                          className="w-9 h-9 rounded border border-slate-200 bg-slate-50 shrink-0"
                          style={{
                            backgroundImage: patCss.backgroundImage,
                            backgroundSize: patCss.backgroundSize,
                          }}
                        />
                        <span className="min-w-0">
                          <span className="block text-[11px] font-semibold text-slate-800 truncate">
                            {pat.label}
                          </span>
                          <span className="block text-[9px] text-slate-500 truncate">
                            {pat.description}
                          </span>
                        </span>
                      </button>
                    );
                  })}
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
                          logoX: undefined,
                          logoY: undefined,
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
                      max={180}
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
                    placeholder="Contoh: Industrial Relation · PT Artikulasi"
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

          {/* POPOVER: All Curated Slide Transitions Gallery + Top Recommended/Favorites */}
          {openMenu === 'all-transitions' && (() => {
            const effectivePrefs = motionPrefs ?? createEmptyMotionPreferences();
            const topRecs = getRecommendedMotionItems(
              SLIDE_TRANSITIONS,
              effectivePrefs,
              'transition',
              8
            );
            return (
            <div
              data-testid="transitions-gallery-popover"
              className="absolute left-3 sm:left-16 top-[132px] w-[700px] max-w-[95vw] max-h-[72vh] overflow-y-auto glass-popover text-slate-800 rounded-2xl p-4 z-50 space-y-3.5"
            >
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
                <div>
                  <span className="text-xs font-display font-bold text-slate-900">
                    Galeri Transisi Slide ({SLIDE_TRANSITIONS.filter((t) => t.id !== 'none').length} Efek Sinematik & 3D)
                  </span>
                  <div className="text-[10.5px] text-slate-500 mt-0.5">
                    Klik transisi untuk pratinjau · klik ikon bintang (★) untuk pin ke paling atas
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onChangeSlideTransition('none');
                    setOpenMenu(null);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                    currentSlideTransition === 'none'
                      ? 'bg-slate-800 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  Tanpa Transisi
                </button>
              </div>

              {/* PINNED AT VERY TOP: Favorites & Most-Used / Recommended */}
              <div
                data-testid="transitions-recommended-section"
                className="rounded-xl border border-amber-200/90 bg-gradient-to-br from-amber-50/80 via-white to-sky-50/60 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-amber-800">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                    <span>Rekomendasi & Favorit (Sering Dipilih)</span>
                  </div>
                  <span className="text-[10px] text-slate-500">Otomatis naik saat sering dipakai</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {topRecs.map(({ item: tr, isFavorite, usageCount, reason }) => {
                    const isActive = currentSlideTransition === tr.id;
                    const is3D = tr.category === '3D & Kamera';
                    return (
                      <div
                        key={`rec-tr-${tr.id}`}
                        data-testid={`transition-rec-${tr.id}`}
                        className={`rounded-lg border flex items-center justify-between gap-1 transition-all ${
                          isActive
                            ? 'bg-sky-100/90 border-[#0078B8] text-sky-950 font-semibold shadow-2xs'
                            : isFavorite
                            ? 'bg-amber-50/90 border-amber-300/90 hover:border-amber-400 text-amber-950'
                            : 'bg-white border-slate-200/90 hover:border-sky-400 text-slate-800'
                        }`}
                      >
                        <button
                          type="button"
                          title={`${tr.label} — ${tr.description || tr.category}`}
                          onClick={() => {
                            onChangeSlideTransition(tr.id);
                            onReplayAnimations();
                            setOpenMenu(null);
                          }}
                          className="flex-1 min-w-0 px-2 py-1.5 text-left flex flex-col gap-0.5"
                        >
                          <span className="flex items-center gap-1 text-[11px] font-semibold truncate">
                            <Film
                              className={`w-3 h-3 shrink-0 ${
                                is3D ? 'text-indigo-600' : 'text-[#0078B8]'
                              }`}
                            />
                            <span className="truncate">{tr.shortLabel}</span>
                          </span>
                          <span className="text-[9px] text-slate-500 truncate">
                            {reason === 'favorite'
                              ? '★ Favorit'
                              : reason === 'frequent'
                              ? `Sering · ${usageCount}×`
                              : 'Rekomendasi'}
                          </span>
                        </button>
                        {onToggleMotionFavorite && (
                          <button
                            type="button"
                            data-testid={`fav-rec-transition-${tr.id}`}
                            aria-label={
                              isFavorite
                                ? `Hapus ${tr.label} dari favorit`
                                : `Favoritkan ${tr.label}`
                            }
                            onClick={() => onToggleMotionFavorite('transition', tr.id)}
                            className="p-1.5 mr-0.5 rounded-md hover:bg-amber-100/80 transition-colors shrink-0"
                            title={isFavorite ? 'Hapus dari Favorit' : 'Pin ke Favorit'}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                isFavorite
                                  ? 'text-amber-500 fill-amber-400'
                                  : 'text-slate-300 hover:text-amber-500'
                              }`}
                            />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {SLIDE_TRANSITION_GROUPS.map((groupName) => {
                const items = SLIDE_TRANSITIONS.filter(
                  (t) => t.category === groupName && t.id !== 'none'
                );
                if (items.length === 0) return null;

                if (groupName === 'Original') {
                  const orig = items[0];
                  const isActive = currentSlideTransition === orig.id;
                  const isFav = isMotionFavorite(effectivePrefs, 'transition', orig.id);
                  return (
                    <div key={groupName}>
                      <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-indigo-600 mb-1.5">
                        ★ Karya Original Signature
                      </div>
                      <div
                        className={`w-full rounded-xl border flex items-center justify-between gap-2 transition-all ${
                          isActive
                            ? 'bg-gradient-to-r from-sky-500 via-indigo-600 to-violet-600 border-indigo-400 text-white shadow-lg shadow-indigo-500/20'
                            : 'bg-gradient-to-r from-sky-50/90 via-indigo-50/90 to-violet-50/90 border-indigo-200/90 hover:border-indigo-400 text-slate-900'
                        }`}
                      >
                        <button
                          type="button"
                          data-testid={`transition-preset-${orig.id}`}
                          onClick={() => {
                            onChangeSlideTransition(orig.id);
                            onReplayAnimations();
                            setOpenMenu(null);
                          }}
                          className="flex-1 min-w-0 p-3 text-left flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                isActive
                                  ? 'bg-white/20 text-white'
                                  : 'bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-xs'
                              }`}
                            >
                              <Sparkles className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="font-display font-bold text-[13px] flex items-center gap-2">
                                <span>{orig.label}</span>
                                <span
                                  className={`text-[9.5px] font-bold uppercase tracking-wider ${
                                    isActive ? 'text-sky-100' : 'text-indigo-600'
                                  }`}
                                >
                                  · Original
                                </span>
                              </div>
                              <p
                                className={`text-[11px] leading-snug mt-0.5 ${
                                  isActive ? 'text-sky-100/95' : 'text-slate-600'
                                }`}
                              >
                                {orig.description}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`text-[11px] font-bold shrink-0 ${
                              isActive ? 'text-white' : 'text-indigo-700'
                            }`}
                          >
                            {isActive ? '✓ Aktif' : 'Coba →'}
                          </span>
                        </button>
                        {onToggleMotionFavorite && (
                          <button
                            type="button"
                            data-testid={`fav-transition-${orig.id}`}
                            aria-label={isFav ? `Hapus ${orig.label} dari favorit` : `Favoritkan ${orig.label}`}
                            onClick={() => onToggleMotionFavorite('transition', orig.id)}
                            className={`p-2 mr-2 rounded-lg transition-colors shrink-0 ${
                              isActive ? 'hover:bg-white/15' : 'hover:bg-indigo-100/80'
                            }`}
                            title={isFav ? 'Hapus dari Favorit' : 'Pin ke Favorit'}
                          >
                            <Star
                              className={`w-4 h-4 ${
                                isFav
                                  ? 'text-amber-400 fill-amber-400'
                                  : isActive
                                  ? 'text-white/70 hover:text-amber-300'
                                  : 'text-indigo-300 hover:text-amber-500'
                              }`}
                            />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={groupName}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      {groupName} ({items.length})
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {items.map((tr) => {
                        const isActive = currentSlideTransition === tr.id;
                        const is3D = tr.category === '3D & Kamera';
                        const isFav = isMotionFavorite(effectivePrefs, 'transition', tr.id);
                        return (
                          <div
                            key={tr.id}
                            className={`rounded-lg border text-[11px] font-medium flex items-center justify-between gap-0.5 transition-all ${
                              isActive
                                ? 'bg-sky-50 border-[#0078B8] text-sky-950 font-semibold shadow-2xs'
                                : is3D
                                ? 'bg-indigo-50/45 border-indigo-200/80 hover:border-indigo-400 text-slate-800'
                                : 'bg-slate-50/80 border-slate-200/90 hover:border-sky-400 text-slate-700'
                            }`}
                          >
                            <button
                              type="button"
                              data-testid={`transition-preset-${tr.id}`}
                              title={tr.description ? `${tr.label} — ${tr.description}` : `${tr.label} (${tr.category})`}
                              onClick={() => {
                                onChangeSlideTransition(tr.id);
                                onReplayAnimations();
                                setOpenMenu(null);
                              }}
                              className="flex-1 min-w-0 px-2 py-2 text-left flex items-center gap-1.5"
                            >
                              <Film
                                className={`w-3 h-3 shrink-0 ${
                                  is3D ? 'text-indigo-600' : 'text-[#0078B8]'
                                }`}
                              />
                              <span className="truncate">{tr.label}</span>
                            </button>
                            {onToggleMotionFavorite && (
                              <button
                                type="button"
                                data-testid={`fav-transition-${tr.id}`}
                                aria-label={isFav ? `Hapus ${tr.label} dari favorit` : `Favoritkan ${tr.label}`}
                                onClick={() => onToggleMotionFavorite('transition', tr.id)}
                                className="p-1.5 mr-0.5 rounded hover:bg-amber-100/70 shrink-0"
                                title={isFav ? 'Hapus dari Favorit' : 'Pin ke Favorit'}
                              >
                                <Star
                                  className={`w-3 h-3 ${
                                    isFav
                                      ? 'text-amber-500 fill-amber-400'
                                      : 'text-slate-300 hover:text-amber-500'
                                  }`}
                                />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            );
          })()}

          {/* POPOVER: All Entrance Animations Gallery + Top Recommended/Favorites */}
          {openMenu === 'all-anims' && (() => {
            const effectivePrefs = motionPrefs ?? createEmptyMotionPreferences();
            const topRecs = getRecommendedMotionItems(
              ENTRANCE_ANIMATIONS,
              effectivePrefs,
              'entrance',
              8
            );
            return (
            <div
              data-testid="entrance-animations-popover"
              onMouseLeave={() => onHoverPreviewAnimation?.(null)}
              className="absolute left-3 sm:left-24 top-[132px] w-[640px] max-w-[94vw] max-h-[70vh] overflow-y-auto glass-popover text-slate-800 rounded-2xl p-3.5 z-50 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 gap-2">
                <div>
                  <span className="text-xs font-display font-bold text-slate-900">
                    Galeri Animasi Masuk ({ENTRANCE_ANIMATIONS.length - 1} Efek)
                  </span>
                  <div className="text-[10.5px] text-emerald-700 font-medium">
                    Hover untuk pratinjau · klik bintang (★) untuk pin favorit di paling atas
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onHoverPreviewAnimation?.(null);
                    onApplyAnimation('none');
                    setOpenMenu(null);
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors shrink-0 ${
                    activeEntrance === 'none'
                      ? 'bg-slate-800 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  Tanpa Animasi
                </button>
              </div>

              {/* PINNED AT VERY TOP: Favorites & Most-Used / Recommended */}
              <div
                data-testid="entrances-recommended-section"
                className="rounded-xl border border-amber-200/90 bg-gradient-to-br from-amber-50/80 via-white to-emerald-50/50 p-2.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-amber-800">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                    <span>Rekomendasi & Favorit (Sering Dipilih)</span>
                  </div>
                  <span className="text-[10px] text-slate-500">Top {topRecs.length}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {topRecs.map(({ item: anim, isFavorite, usageCount, reason }) => {
                    const isActive = activeEntrance === anim.id;
                    return (
                      <div
                        key={`rec-ent-${anim.id}`}
                        data-testid={`entrance-rec-${anim.id}`}
                        className={`rounded-lg border flex items-center justify-between gap-0.5 transition-all ${
                          isActive
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold shadow-2xs'
                            : isFavorite
                            ? 'bg-amber-50/90 border-amber-300/90 hover:border-amber-400 text-amber-950'
                            : 'bg-white border-slate-200/90 hover:border-emerald-400 text-slate-800'
                        }`}
                      >
                        <button
                          type="button"
                          title={anim.description || anim.label}
                          onMouseEnter={() => onHoverPreviewAnimation?.({ entrance: anim.id })}
                          onMouseLeave={() => onHoverPreviewAnimation?.(null)}
                          onClick={() => {
                            onHoverPreviewAnimation?.(null);
                            onApplyAnimation(anim.id);
                            setOpenMenu(null);
                          }}
                          className="flex-1 min-w-0 px-2 py-1.5 text-left flex flex-col gap-0.5"
                        >
                          <span className="text-[11px] font-semibold truncate">{anim.shortLabel}</span>
                          <span className="text-[9px] text-slate-500 truncate">
                            {reason === 'favorite'
                              ? '★ Favorit'
                              : reason === 'frequent'
                              ? `Sering · ${usageCount}×`
                              : 'Rekomendasi'}
                          </span>
                        </button>
                        {onToggleMotionFavorite && (
                          <button
                            type="button"
                            data-testid={`fav-rec-entrance-${anim.id}`}
                            aria-label={isFavorite ? `Hapus ${anim.label} dari favorit` : `Favoritkan ${anim.label}`}
                            onClick={() => onToggleMotionFavorite('entrance', anim.id)}
                            className="p-1.5 mr-0.5 rounded hover:bg-amber-100/80 shrink-0"
                            title={isFavorite ? 'Hapus dari Favorit' : 'Pin ke Favorit'}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                isFavorite
                                  ? 'text-amber-500 fill-amber-400'
                                  : 'text-slate-300 hover:text-amber-500'
                              }`}
                            />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {ENTRANCE_ANIMATION_GROUPS.map((grp) => {
                const items = ENTRANCE_ANIMATIONS.filter((a) => a.group === grp && a.id !== 'none');
                if (items.length === 0) return null;
                return (
                  <div key={grp}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      {grp} ({items.length})
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {items.map((anim) => {
                        const isFav = isMotionFavorite(effectivePrefs, 'entrance', anim.id);
                        return (
                          <div
                            key={anim.id}
                            className={`rounded-lg border text-[11px] font-medium flex items-center justify-between gap-0.5 transition-colors ${
                              activeEntrance === anim.id
                                ? anim.isOriginal
                                  ? 'bg-gradient-to-r from-sky-500 to-indigo-600 border-indigo-400 text-white font-bold shadow-xs'
                                  : 'bg-emerald-50 border-emerald-600 text-emerald-900 font-semibold shadow-2xs'
                                : anim.isOriginal
                                ? 'bg-gradient-to-r from-sky-50 to-indigo-50 border-indigo-300 text-indigo-950 font-semibold hover:border-indigo-500'
                                : 'bg-slate-50 border-slate-200 hover:border-sky-400 text-slate-700'
                            }`}
                          >
                            <button
                              type="button"
                              data-testid={`entrance-preset-${anim.id}`}
                              title={anim.description || anim.label}
                              onMouseEnter={() => onHoverPreviewAnimation?.({ entrance: anim.id })}
                              onMouseLeave={() => onHoverPreviewAnimation?.(null)}
                              onClick={() => {
                                onHoverPreviewAnimation?.(null);
                                onApplyAnimation(anim.id);
                                setOpenMenu(null);
                              }}
                              className="flex-1 min-w-0 px-2 py-2 text-left flex items-center gap-1.5"
                            >
                              {anim.isOriginal ? (
                                <Sparkles
                                  className={`w-3 h-3 shrink-0 ${
                                    activeEntrance === anim.id ? 'text-sky-100' : 'text-indigo-600'
                                  }`}
                                />
                              ) : (
                                <Sparkle className="w-3 h-3 shrink-0 text-emerald-600" />
                              )}
                              <span className="truncate">{anim.shortLabel}</span>
                            </button>
                            {onToggleMotionFavorite && (
                              <button
                                type="button"
                                data-testid={`fav-entrance-${anim.id}`}
                                aria-label={isFav ? `Hapus ${anim.label} dari favorit` : `Favoritkan ${anim.label}`}
                                onClick={() => onToggleMotionFavorite('entrance', anim.id)}
                                className="p-1.5 mr-0.5 rounded hover:bg-amber-100/70 shrink-0"
                                title={isFav ? 'Hapus dari Favorit' : 'Pin ke Favorit'}
                              >
                                <Star
                                  className={`w-3 h-3 ${
                                    isFav
                                      ? 'text-amber-500 fill-amber-400'
                                      : activeEntrance === anim.id && anim.isOriginal
                                      ? 'text-white/70 hover:text-amber-300'
                                      : 'text-slate-300 hover:text-amber-500'
                                  }`}
                                />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            );
          })()}

          {/* POPOVER: Exit Animations Gallery (30 Presets across 4 Categories) */}
          {openMenu === 'exit-anims' && onApplyExitAnimation && (
            <div
              data-testid="exit-animations-popover"
              onMouseLeave={() => onHoverPreviewAnimation?.(null)}
              className="absolute left-3 sm:left-[300px] top-[132px] w-[540px] max-w-[94vw] max-h-[68vh] overflow-y-auto glass-popover text-slate-800 rounded-2xl p-3.5 z-50 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-display font-bold text-slate-900">
                  Galeri Animasi Keluar ({EXIT_ANIMATIONS.length} Efek)
                </span>
                <span className="text-[11px] text-rose-700 font-medium">
                  Arahkan kursor untuk pratinjau · klik untuk terapkan
                </span>
              </div>
              {EXIT_ANIMATION_GROUPS.map((grp) => {
                const items = EXIT_ANIMATIONS.filter((a) => a.group === grp);
                if (items.length === 0) return null;
                return (
                  <div key={grp}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      {grp} ({items.length})
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {items.map((anim) => (
                        <button
                          key={anim.id}
                          type="button"
                          data-testid={`exit-preset-${anim.id}`}
                          title={anim.label}
                          onMouseEnter={() => {
                            if (anim.id !== 'none') {
                              onHoverPreviewAnimation?.({ exit: anim.id });
                            } else {
                              onHoverPreviewAnimation?.(null);
                            }
                          }}
                          onMouseLeave={() => onHoverPreviewAnimation?.(null)}
                          onClick={() => {
                            onHoverPreviewAnimation?.(null);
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

          {/* POPOVER: Modern Emphasis Animations + Top Recommended/Favorites */}
          {openMenu === 'emphasis' && (() => {
            const effectivePrefs = motionPrefs ?? createEmptyMotionPreferences();
            const topRecs = getRecommendedMotionItems(
              EMPHASIS_ANIMATIONS,
              effectivePrefs,
              'emphasis',
              6
            );
            return (
            <div
              data-testid="emphasis-animations-popover"
              onMouseLeave={() => onHoverPreviewAnimation?.(null)}
              className="absolute left-3 sm:left-[380px] top-[132px] w-[580px] max-w-[94vw] max-h-[70vh] overflow-y-auto glass-popover text-slate-800 rounded-2xl p-3.5 z-50 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div>
                  <div className="text-xs font-display font-bold text-slate-900">
                    Efek Emphasis Kekinian ({EMPHASIS_ANIMATIONS.length - 1} Efek)
                  </div>
                  <div className="text-[10.5px] text-amber-700">
                    Hover untuk pratinjau · klik bintang (★) untuk pin favorit di paling atas
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onHoverPreviewAnimation?.(null);
                    onApplyEmphasis('none');
                    setOpenMenu(null);
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors shrink-0 ${
                    activeEmphasis === 'none'
                      ? 'bg-slate-800 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  Tanpa Emphasis
                </button>
              </div>

              {/* PINNED AT VERY TOP: Favorites & Most-Used / Recommended */}
              <div
                data-testid="emphases-recommended-section"
                className="rounded-xl border border-amber-200/90 bg-gradient-to-br from-amber-50/85 via-white to-orange-50/50 p-2.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-amber-800">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                    <span>Rekomendasi & Favorit (Sering Dipilih)</span>
                  </div>
                  <span className="text-[10px] text-slate-500">Top {topRecs.length}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {topRecs.map(({ item: emp, isFavorite, usageCount, reason }) => {
                    const isActive = activeEmphasis === emp.id;
                    return (
                      <div
                        key={`rec-emp-${emp.id}`}
                        data-testid={`emphasis-rec-${emp.id}`}
                        className={`rounded-lg border flex items-center justify-between gap-0.5 transition-colors ${
                          isActive
                            ? 'bg-amber-100/90 text-amber-950 font-semibold border-amber-400'
                            : isFavorite
                            ? 'bg-amber-50/90 text-amber-950 border-amber-300'
                            : 'bg-white hover:bg-amber-50/50 text-slate-800 border-slate-200/90'
                        }`}
                      >
                        <button
                          type="button"
                          onMouseEnter={() => onHoverPreviewAnimation?.({ emphasis: emp.id })}
                          onMouseLeave={() => onHoverPreviewAnimation?.(null)}
                          onClick={() => {
                            onHoverPreviewAnimation?.(null);
                            onApplyEmphasis(emp.id);
                            setOpenMenu(null);
                          }}
                          className="flex-1 min-w-0 px-2 py-1.5 text-left flex flex-col gap-0.5"
                        >
                          <span className="text-[11px] font-semibold truncate">{emp.label}</span>
                          <span className="text-[9px] text-slate-500 truncate">
                            {reason === 'favorite'
                              ? '★ Favorit'
                              : reason === 'frequent'
                              ? `Sering · ${usageCount}×`
                              : 'Rekomendasi'}
                          </span>
                        </button>
                        {onToggleMotionFavorite && (
                          <button
                            type="button"
                            data-testid={`fav-rec-emphasis-${emp.id}`}
                            aria-label={isFavorite ? `Hapus ${emp.label} dari favorit` : `Favoritkan ${emp.label}`}
                            onClick={() => onToggleMotionFavorite('emphasis', emp.id)}
                            className="p-1.5 mr-0.5 rounded hover:bg-amber-100/80 shrink-0"
                            title={isFavorite ? 'Hapus dari Favorit' : 'Pin ke Favorit'}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                isFavorite
                                  ? 'text-amber-500 fill-amber-400'
                                  : 'text-slate-300 hover:text-amber-500'
                              }`}
                            />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                {EMPHASIS_ANIMATION_GROUPS.map((groupName) => {
                  const items = EMPHASIS_ANIMATIONS.filter(
                    (e) => e.group === groupName && e.id !== 'none'
                  );
                  if (items.length === 0) return null;
                  return (
                    <div key={groupName}>
                      <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5">
                        {groupName} ({items.length})
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                        {items.map((emp) => {
                          const isFav = isMotionFavorite(effectivePrefs, 'emphasis', emp.id);
                          return (
                            <div
                              key={emp.id}
                              className={`rounded text-[11px] flex items-center justify-between gap-0.5 transition-colors border ${
                                activeEmphasis === emp.id
                                  ? 'bg-amber-50 text-amber-950 font-semibold border-amber-300'
                                  : 'bg-slate-50/70 hover:bg-amber-50/50 text-slate-700 border-slate-200/80'
                              }`}
                            >
                              <button
                                type="button"
                                data-testid={`emphasis-preset-${emp.id}`}
                                onMouseEnter={() => onHoverPreviewAnimation?.({ emphasis: emp.id })}
                                onMouseLeave={() => onHoverPreviewAnimation?.(null)}
                                onClick={() => {
                                  onHoverPreviewAnimation?.(null);
                                  onApplyEmphasis(emp.id);
                                  setOpenMenu(null);
                                }}
                                className="flex-1 min-w-0 px-2 py-1.5 text-left flex items-center gap-1.5"
                              >
                                <Sparkle className="w-3 h-3 text-amber-500 shrink-0" />
                                <span className="truncate">{emp.label}</span>
                              </button>
                              {onToggleMotionFavorite && (
                                <button
                                  type="button"
                                  data-testid={`fav-emphasis-${emp.id}`}
                                  aria-label={isFav ? `Hapus ${emp.label} dari favorit` : `Favoritkan ${emp.label}`}
                                  onClick={() => onToggleMotionFavorite('emphasis', emp.id)}
                                  className="p-1.5 mr-0.5 rounded hover:bg-amber-100/70 shrink-0"
                                  title={isFav ? 'Hapus dari Favorit' : 'Pin ke Favorit'}
                                >
                                  <Star
                                    className={`w-3 h-3 ${
                                      isFav
                                        ? 'text-amber-500 fill-amber-400'
                                        : 'text-slate-300 hover:text-amber-500'
                                    }`}
                                  />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            );
          })()}

          {/* POPOVER: Insert > Sound Effect (11 Studio SFX & Micro-Audio) */}
          {openMenu === 'sound-effects' && (
            <div
              data-testid="insert-sfx-popover"
              className="absolute left-3 sm:left-40 top-[132px] w-[720px] max-w-[96vw] max-h-[74vh] overflow-hidden flex flex-col glass-popover text-slate-800 rounded-2xl z-50"
            >
              {/* Header */}
              <div className="px-4 py-3 border-b border-slate-200/80 flex items-center justify-between gap-3 bg-white/80 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
                    <AudioLines className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-display font-bold text-slate-900 flex items-center gap-2">
                      <span>Sound Effects &amp; Micro-Audio (11 SFX)</span>
                      <span className="px-1.5 py-0.5 rounded bg-violet-50 border border-violet-200 text-[9.5px] font-semibold text-violet-700">
                        Siap Pakai &amp; Offline
                      </span>
                    </div>
                    <div className="text-[10.5px] text-slate-500 truncate">
                      Pasang langsung ke Timeline ({playheadTime.toFixed(1)}s), Objek terpilih
                      {selectedElementName ? ` ("${selectedElementName}")` : ''}, atau Trigger aksi.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenMenu(null)}
                  aria-label="Tutup galeri Sound Effect"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Filter Bar & Object Trigger Mode */}
              <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/75 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSfxFilterCategory('Semua')}
                    className={`px-2 py-1 rounded-md text-[10.5px] font-semibold transition-colors ${
                      sfxFilterCategory === 'Semua'
                        ? 'bg-violet-600 text-white shadow-2xs'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                    }`}
                  >
                    Semua ({SOUND_EFFECT_CATALOG.length})
                  </button>
                  {SOUND_EFFECT_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSfxFilterCategory(cat)}
                      className={`px-2 py-1 rounded-md text-[10.5px] font-semibold transition-colors ${
                        sfxFilterCategory === cat
                          ? 'bg-violet-600 text-white shadow-2xs'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {hasSelectedElement && (
                  <div className="flex items-center gap-1 text-[10px] bg-white border border-slate-200 rounded-md p-0.5">
                    <span className="px-1.5 text-slate-500 font-medium">Mode Objek:</span>
                    {(
                      [
                        ['on-appear', 'Muncul'],
                        ['on-click', 'Klik'],
                        ['both', 'Keduanya'],
                      ] as [SoundEffectTrigger, string][]
                    ).map(([mode, lbl]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setSfxObjectTriggerMode(mode)}
                        className={`px-1.5 py-0.5 rounded font-semibold transition-colors ${
                          sfxObjectTriggerMode === mode
                            ? 'bg-sky-600 text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Active Object SFX Strip (Volume & Remove in one place on Navbar) */}
              {hasSelectedElement && selectedElementSfx?.sfxId && (() => {
                const attachedMeta = getSoundEffectMeta(selectedElementSfx.sfxId);
                return (
                  <div className="px-4 py-2 border-b border-sky-200/80 bg-sky-50/80 flex flex-wrap items-center justify-between gap-2 shrink-0 text-[11px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-sky-600 text-white text-[9.5px] font-bold">
                        Terpasang
                      </span>
                      <span className="font-semibold text-slate-900 truncate">
                        {attachedMeta?.name ?? selectedElementSfx.sfxId}
                      </span>
                      <span className="text-slate-500 text-[10px]">
                        ({selectedElementSfx.trigger === 'on-click'
                          ? 'Saat Klik'
                          : selectedElementSfx.trigger === 'both'
                          ? 'Muncul & Klik'
                          : 'Saat Muncul'})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {onUpdateObjectSfxVolume && (
                        <label className="flex items-center gap-1.5 text-[10px] text-slate-600">
                          <span>Vol</span>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            step={5}
                            aria-label="Volume Efek Suara Objek"
                            value={Math.round((selectedElementSfx.volume ?? 0.75) * 100)}
                            onChange={(e) => onUpdateObjectSfxVolume(Number(e.target.value) / 100)}
                            className="w-20 accent-[#0078B8] cursor-pointer"
                          />
                          <span className="font-mono w-7 text-right">
                            {Math.round((selectedElementSfx.volume ?? 0.75) * 100)}%
                          </span>
                        </label>
                      )}
                      {onRemoveObjectSfx && (
                        <button
                          type="button"
                          onClick={onRemoveObjectSfx}
                          className="px-2 py-0.5 rounded border border-red-200 bg-white hover:bg-red-50 text-red-600 text-[10px] font-semibold transition-colors"
                        >
                          Hapus SFX
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* 11 SFX Grid */}
              <div className="p-3 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SOUND_EFFECT_CATALOG.filter(
                  (sfx) => sfxFilterCategory === 'Semua' || sfx.category === sfxFilterCategory
                ).map((sfx) => {
                  const isJustAdded = recentInsertedSfxId === sfx.id;
                  const isAttachedToObj = selectedElementSfx?.sfxId === sfx.id;
                  return (
                    <div
                      key={sfx.id}
                      data-testid={`insert-sfx-card-${sfx.id}`}
                      className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 transition-all ${
                        isJustAdded || isAttachedToObj
                          ? 'bg-violet-50/90 border-violet-400 shadow-xs'
                          : 'bg-white/95 border-slate-200 hover:border-violet-300 hover:shadow-2xs'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <span
                            className="w-6 h-6 rounded-lg text-[10px] font-mono font-bold text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs"
                            style={{ backgroundColor: sfx.accentColor }}
                          >
                            {String(sfx.order).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[11.5px] font-bold text-slate-900 leading-tight truncate">
                              {sfx.name}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                              <span className="font-medium text-violet-700">{sfx.category}</span>
                              <span>·</span>
                              <span className="font-mono text-slate-600">
                                {sfx.durationRangeLabel}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-500 leading-snug mt-1 line-clamp-2">
                              {sfx.description}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          data-testid={`preview-sfx-btn-${sfx.id}`}
                          onClick={() => playSoundEffect(sfx.id, 0.85)}
                          title={`Putar pratinjau ${sfx.name}`}
                          aria-label={`Putar pratinjau ${sfx.name}`}
                          className="w-7 h-7 rounded-full bg-violet-600 hover:bg-violet-700 text-white flex items-center justify-center shrink-0 shadow-xs transition-transform active:scale-95"
                        >
                          <Play className="w-3 h-3 fill-current ml-0.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1 pt-1.5 border-t border-slate-100">
                        {onAddTimelineSfx && (
                          <button
                            type="button"
                            data-testid={`insert-sfx-timeline-${sfx.id}`}
                            onClick={() => {
                              playSoundEffect(sfx.id, 0.8);
                              onAddTimelineSfx(sfx.id);
                              setRecentInsertedSfxId(sfx.id);
                              window.setTimeout(() => setRecentInsertedSfxId(null), 1400);
                            }}
                            title={`Sisipkan ${sfx.label} ke Timeline di detik ${playheadTime.toFixed(1)}s`}
                            className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md bg-violet-50 hover:bg-violet-100 border border-violet-200 text-[10px] font-semibold text-violet-800 transition-colors"
                          >
                            <Clock className="w-2.5 h-2.5" />
                            <span>+ Timeline</span>
                          </button>
                        )}
                        {onApplyObjectSfx && (
                          <button
                            type="button"
                            data-testid={`insert-sfx-object-${sfx.id}`}
                            disabled={!hasSelectedElement}
                            onClick={() => {
                              playSoundEffect(sfx.id, 0.8);
                              onApplyObjectSfx(sfx.id, sfxObjectTriggerMode);
                              setRecentInsertedSfxId(sfx.id);
                              window.setTimeout(() => setRecentInsertedSfxId(null), 1400);
                            }}
                            title={
                              hasSelectedElement
                                ? `Pasang ${sfx.label} ke objek "${selectedElementName || 'terpilih'}"`
                                : 'Pilih objek di kanvas terlebih dahulu'
                            }
                            className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[10px] font-semibold text-sky-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          >
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>Ke Objek</span>
                          </button>
                        )}
                        {onOpenTriggerWizardWithSfx && (
                          <button
                            type="button"
                            data-testid={`insert-sfx-trigger-${sfx.id}`}
                            onClick={() => {
                              playSoundEffect(sfx.id, 0.8);
                              setOpenMenu(null);
                              onOpenTriggerWizardWithSfx(sfx.id);
                            }}
                            title={`Buat Trigger aksi Putar ${sfx.label}`}
                            className="inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[10px] font-semibold text-amber-800 transition-colors"
                          >
                            <Zap className="w-2.5 h-2.5" />
                            <span>Trigger</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* POPOVER: Motion Path Presets (Jalur Gerak Interaktif) */}
          {openMenu === 'motion-path' && onApplyMotionPath && (
            <div
              data-testid="motion-path-popover"
              className="absolute left-3 sm:left-[470px] top-[132px] w-[364px] max-w-[94vw] glass-popover text-slate-800 rounded-2xl p-3.5 z-50 space-y-2.5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <div className="text-xs font-display font-bold text-slate-900">
                    Jalur Gerak (Motion Path)
                  </div>
                  <div className="text-[10.5px] text-slate-500">
                    Pilih lintasan lalu tarik titik merah di kanvas
                  </div>
                </div>
                <Route className="w-4 h-4 text-[#0078B8]" />
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {MOTION_PATH_PRESETS.map((preset) => {
                  const isActive = activeMotionPath === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`motion-path-option-${preset.id}`}
                      onClick={() => {
                        onApplyMotionPath(preset.id);
                        setOpenMenu(null);
                      }}
                      className={`px-2.5 py-2 rounded-md border text-left flex items-center justify-between gap-2 transition-colors ${
                        isActive
                          ? 'bg-sky-50 border-[#0078B8] text-sky-950 shadow-2xs'
                          : 'bg-slate-50/70 border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[11.5px] font-semibold flex items-center gap-1.5">
                          <Route
                            className={`w-3.5 h-3.5 shrink-0 ${
                              preset.id === 'none' ? 'text-slate-400' : 'text-[#0078B8]'
                            }`}
                          />
                          <span>{preset.label}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 truncate mt-0.5">
                          {preset.description}
                        </div>
                      </div>
                      {isActive && (
                        <span className="text-[10px] font-bold text-[#0078B8] shrink-0">Aktif ✓</span>
                      )}
                    </button>
                  );
                })}
              </div>
              {activeMotionPath !== 'none' &&
                selectedElementMotionPath &&
                onUpdateMotionPath && (
                  <div className="pt-2.5 border-t border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-bold text-slate-800">
                        Pengaturan Jalur Aktif
                      </span>
                      {onTestMotionPath && (
                        <button
                          type="button"
                          data-testid="ribbon-test-motion-path"
                          onClick={onTestMotionPath}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-600 hover:bg-sky-700 text-white text-[10px] font-semibold transition-colors"
                        >
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>Tes Jalur</span>
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 font-mono">
                      <label className="block">
                        <span className="block font-sans text-[10px] text-slate-500 mb-0.5">
                          Jarak X (px)
                        </span>
                        <input
                          type="number"
                          step="10"
                          value={Math.round(selectedElementMotionPath.dx)}
                          onChange={(e) =>
                            onUpdateMotionPath({ dx: Number(e.target.value) || 0 })
                          }
                          className="w-full px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] tabular-nums"
                        />
                      </label>
                      <label className="block">
                        <span className="block font-sans text-[10px] text-slate-500 mb-0.5">
                          Jarak Y (px)
                        </span>
                        <input
                          type="number"
                          step="10"
                          value={Math.round(selectedElementMotionPath.dy)}
                          onChange={(e) =>
                            onUpdateMotionPath({ dy: Number(e.target.value) || 0 })
                          }
                          className="w-full px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] tabular-nums"
                        />
                      </label>
                      <label className="block">
                        <span className="block font-sans text-[10px] text-slate-500 mb-0.5">
                          Durasi (ms)
                        </span>
                        <input
                          type="number"
                          step="100"
                          min={300}
                          max={12000}
                          value={selectedElementMotionPath.durationMs}
                          onChange={(e) =>
                            onUpdateMotionPath({
                              durationMs: Math.max(300, Number(e.target.value) || 1600),
                            })
                          }
                          className="w-full px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] tabular-nums"
                        />
                      </label>
                    </div>
                    <div className="flex items-center justify-between text-[10.5px] text-slate-700">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(selectedElementMotionPath.repeat)}
                          onChange={(e) => onUpdateMotionPath({ repeat: e.target.checked })}
                          className="rounded border-slate-300 text-sky-600"
                        />
                        Ulangi (Loop)
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(selectedElementMotionPath.autoReverse)}
                          onChange={(e) =>
                            onUpdateMotionPath({ autoReverse: e.target.checked })
                          }
                          className="rounded border-slate-300 text-sky-600"
                        />
                        Bolak-Balik
                      </label>
                    </div>
                  </div>
                )}
            </div>
          )}
          {/* Modern Storyline 360 Hotspot Picker Popover (zero arsir — sleek glowing radar zones) */}
          {openMenu === 'hotspot' && (
            <div
              role="menu"
              aria-label="Pilih Bentuk Hotspot Interaktif"
              className="absolute left-52 top-[132px] w-72 glass-popover text-slate-800 rounded-2xl p-3 z-50 space-y-2"
            >
              <div className="px-1 pt-0.5 pb-1.5 border-b border-slate-100">
                <div className="text-[11.5px] font-bold text-slate-900">
                  Sisipkan Hotspot Interaktif
                </div>
                <div className="text-[10px] text-slate-500">
                  Zona klik modern bergaya radar glow — bisa bening atau bercahaya saat diputar
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (onAddHotspot) onAddHotspot('rect');
                    else onAddElement('hotspot');
                    setOpenMenu(null);
                  }}
                  className="group flex flex-col items-center gap-1.5 p-2 rounded-lg border border-slate-200 hover:border-cyan-500 hover:bg-cyan-50/60 transition-all"
                >
                  <span
                    className="w-10 h-7 rounded-md flex items-center justify-center relative overflow-hidden"
                    style={{
                      background:
                        'radial-gradient(circle at center, rgba(6,182,212,0.28) 0%, rgba(14,165,233,0.08) 100%)',
                      border: '1.5px solid #06B6D4',
                      boxShadow: '0 0 10px rgba(6,182,212,0.32)',
                    }}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 ring-4 ring-cyan-400/35" />
                  </span>
                  <span className="text-[10px] font-bold text-slate-800">Zona Kotak</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onAddHotspot) onAddHotspot('oval');
                    else onAddElement('hotspot');
                    setOpenMenu(null);
                  }}
                  className="group flex flex-col items-center gap-1.5 p-2 rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/60 transition-all"
                >
                  <span
                    className="w-8 h-7 rounded-full flex items-center justify-center relative"
                    style={{
                      background:
                        'radial-gradient(circle at center, rgba(16,185,129,0.3) 0%, rgba(16,185,129,0.06) 100%)',
                      border: '1.5px solid #10B981',
                      boxShadow: '0 0 10px rgba(16,185,129,0.32)',
                    }}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-400/35" />
                  </span>
                  <span className="text-[10px] font-bold text-slate-800">Zona Oval</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onAddHotspot) onAddHotspot('pin');
                    else onAddElement('hotspot');
                    setOpenMenu(null);
                  }}
                  className="group flex flex-col items-center gap-1.5 p-2 rounded-lg border border-slate-200 hover:border-violet-500 hover:bg-violet-50/60 transition-all"
                >
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center relative"
                    style={{
                      background: 'linear-gradient(135deg, #06B6D4 0%, #2563EB 100%)',
                      boxShadow: '0 0 0 3px rgba(6,182,212,0.25), 0 4px 10px rgba(37,99,235,0.35)',
                    }}
                  >
                    <span className="w-2 h-2 rounded-full bg-white" />
                  </span>
                  <span className="text-[10px] font-bold text-slate-800">Titik Radar</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAddElement('marker');
                  setOpenMenu(null);
                }}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-[10.5px] font-semibold text-white flex items-center justify-between transition-colors"
              >
                <span>Atau sisipkan Marker Ikon Berdenyut</span>
                <span className="text-cyan-400">→</span>
              </button>
            </div>
          )}

          {/* Unified Interactive Button Gallery Popover (Tombol 3D & Kursor Klik Berwarna) */}
          {(openMenu === 'buttons-3d' || openMenu === 'click-arrows') && (
            <div
              role="menu"
              data-testid="unified-button-gallery-popover"
              aria-label="Galeri Button Interaktif"
              className="absolute left-48 top-[132px] w-[446px] max-w-[92vw] glass-popover text-slate-800 rounded-2xl p-3.5 z-50 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900">Galeri Button Interaktif</div>
                  <div className="text-[10px] text-slate-500">
                    Pilih tombol standar, tombol 3D, atau ikon kursor &amp; tangan klik penuh warna
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="button-insert-standard"
                  onClick={() => {
                    onAddElement('button');
                    setOpenMenu(null);
                  }}
                  className="px-2.5 py-1 rounded-md bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[10.5px] font-bold text-[#0284C7] whitespace-nowrap shrink-0 transition-colors"
                >
                  + Button Standar
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setOpenMenu('buttons-3d')}
                  className={`py-1.5 rounded-md text-[11px] font-bold transition-colors ${
                    openMenu === 'buttons-3d'
                      ? 'bg-[#0284C7] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-white/70'
                  }`}
                >
                  Tombol 3D ({MODERN_3D_BUTTON_PRESETS.length})
                </button>
                <button
                  type="button"
                  data-testid="button-gallery-tab-cursors"
                  onClick={() => setOpenMenu('click-arrows')}
                  className={`py-1.5 rounded-md text-[11px] font-bold transition-colors ${
                    openMenu === 'click-arrows'
                      ? 'bg-[#0284C7] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-white/70'
                  }`}
                >
                  Kursor &amp; Klik ({COLORFUL_CLICK_CURSORS.length})
                </button>
              </div>
              {openMenu === 'buttons-3d' ? (
                <div className="grid grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pr-0.5">
                  {MODERN_3D_BUTTON_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`button-preset-${preset.id}`}
                      onClick={() => {
                        if (onAddButtonPreset) onAddButtonPreset(preset);
                        else if (onAdd3dButton) onAdd3dButton();
                        setOpenMenu(null);
                      }}
                      className="group p-2 rounded-lg border border-slate-200 hover:border-[#0284C7] hover:bg-sky-50/50 transition-all text-left space-y-1.5"
                    >
                      <div
                        className="w-full h-9 flex items-center justify-center text-[11px] font-bold px-2.5 truncate transition-transform group-hover:-translate-y-0.5"
                        style={{
                          background: preset.backgroundGradient || preset.bgColor,
                          color: preset.textColor,
                          borderRadius: preset.borderRadius,
                          border:
                            preset.borderWidth && preset.borderWidth > 0
                              ? `${preset.borderWidth}px solid ${preset.borderColor || 'transparent'}`
                              : undefined,
                          boxShadow: preset.boxShadow,
                        }}
                      >
                        {preset.defaultText}
                      </div>
                      <div className="flex items-center justify-between text-[10px] px-0.5">
                        <span className="font-semibold text-slate-800 truncate">{preset.label}</span>
                        <span className="text-slate-400 truncate ml-1">{preset.shortLabel}</span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2 max-h-[360px] overflow-y-auto pr-0.5">
                  {COLORFUL_CLICK_CURSORS.map((cursor) => {
                    const previewUrl = buildShapeSvgDataUrl(
                      cursor.shapeId,
                      cursor.fill,
                      cursor.stroke,
                      3.2
                    );
                    return (
                      <button
                        key={cursor.id}
                        type="button"
                        data-testid={`cursor-preset-${cursor.id}`}
                        onClick={() => {
                          if (onAddClickCursor) onAddClickCursor(cursor);
                          else onAddShape(cursor.shapeId);
                          setOpenMenu(null);
                        }}
                        title={`${cursor.label} (${cursor.colorTag})`}
                        className="group p-2 rounded-xl border border-slate-200 hover:border-[#0284C7] hover:shadow-md transition-all flex flex-col items-center gap-1.5 bg-white"
                      >
                        <div
                          className="w-full h-14 rounded-lg flex items-center justify-center transition-transform group-hover:scale-105"
                          style={{ background: cursor.badgeBg }}
                        >
                          <img
                            src={previewUrl}
                            alt={cursor.label}
                            draggable={false}
                            className="w-10 h-10 object-contain drop-shadow-xs pointer-events-none"
                          />
                        </div>
                        <div className="w-full text-center leading-tight">
                          <div className="text-[10px] font-bold text-slate-800 truncate">
                            {cursor.label}
                          </div>
                          <div className="text-[9px] font-semibold" style={{ color: cursor.stroke }}>
                            {cursor.colorTag}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>

      {/* 4. Frosted Glass Document Workspace Tabs Bar */}
      <nav
        aria-label="Mode Ruang Kerja"
        className="h-7 px-2.5 bg-white/38 backdrop-blur-md border-b border-white/65 flex items-end gap-1.5 overflow-hidden"
      >
        <button
          type="button"
          onClick={() => onChangeWorkspaceMode('story')}
          className={`px-3 h-[24px] text-[10.5px] rounded-t-lg border border-b-0 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
            workspaceMode === 'story'
              ? 'bg-white/92 border-white/95 text-slate-900 font-semibold shadow-2xs'
              : 'bg-white/45 border-white/55 text-slate-700 hover:bg-white/75 hover:text-slate-900'
          }`}
        >
          <GitBranch className="w-3 h-3 text-[#0284C7]" />
          <span>Story View</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeWorkspaceMode('slide')}
          className={`px-3 h-[24px] text-[10.5px] rounded-t-lg border border-b-0 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all max-w-[260px] ${
            workspaceMode === 'slide'
              ? 'bg-white/92 border-white/95 text-slate-900 font-semibold shadow-2xs'
              : 'bg-white/45 border-white/55 text-slate-700 hover:bg-white/75 hover:text-slate-900'
          }`}
        >
          <span className="font-mono text-[10px] text-[#0284C7] font-bold">
            {activeSlideLabel}
          </span>
          <span className="truncate">{activeSlideTitle}</span>
        </button>

        {activeSlideIsQuiz && (
          <button
            type="button"
            onClick={() => onChangeWorkspaceMode('quiz-form')}
            className={`px-3 h-[24px] text-[10.5px] rounded-t-lg border border-b-0 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
              workspaceMode === 'quiz-form'
                ? 'bg-white/92 border-white/95 text-slate-900 font-semibold shadow-2xs'
                : 'bg-white/45 border-white/55 text-slate-700 hover:bg-white/75 hover:text-slate-900'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3 text-emerald-700" />
            <span>Quiz Form View</span>
          </button>
        )}
      </nav>
    </header>
  );
};

/**
 * Renders a crisp, art-directed 16:9 slide preview with real vector theme decor,
 * subtle background textures, and aesthetic-aware typography & layout simulation
 * (Bento KPI tiles, Apple Keynote spotlight, Editorial Swiss chapter, Luminous Glass, Pitch Deck).
 */
const ThemeSlideMiniature: React.FC<{
  theme: SlideThemePreset;
  compact?: boolean;
  large?: boolean;
}> = React.memo(({ theme, compact = false, large = false }) => {
  const patCss = getSlidePatternCss(theme.backgroundPattern, Boolean(theme.isDark));
  const decorUri = getSlideThemeDecorDataUri(
    theme.themeDecor,
    theme.primaryColor,
    theme.secondaryColor,
    Boolean(theme.isDark)
  );
  const decor = theme.themeDecor ?? 'none';
  const headingCss = getFontFamilyCss(theme.headingFont);
  const bodyCss = getFontFamilyCss(theme.bodyFont);
  const glassCardBg = theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.72)';
  const glassCardBorder = theme.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.08)';

  const renderContent = () => {
    // Pinterest Noir 50/50 Split — high-contrast editorial monochrome (Left Ivory / Right Noir)
    if (decor === 'pinterest-noir-split') {
      const leftHeading = theme.isDark ? '#F8FAFC' : theme.headingColor;
      const leftBody = theme.isDark ? '#CBD5E1' : theme.bodyColor;
      return (
        <div className="relative z-10 w-full h-full flex items-center">
          <div
            className={`w-[61%] h-full flex flex-col justify-center ${
              compact ? 'px-1.5' : large ? 'px-10 gap-2.5' : 'px-3.5 gap-1'
            }`}
          >
            {!compact && (
              <span
                className={`uppercase tracking-[0.2em] font-bold opacity-75 ${
                  large ? 'text-[11px]' : 'text-[5.5px]'
                }`}
                style={{ color: theme.primaryColor, fontFamily: bodyCss }}
              >
                BAB 01 · EDISI STUDIO
              </span>
            )}
            <div
              className={`font-black leading-[1.08] tracking-tight ${
                compact ? 'text-[6px] truncate' : large ? 'text-[34px]' : 'text-[11.5px]'
              }`}
              style={{ color: leftHeading, fontFamily: headingCss }}
            >
              {compact ? 'Noir' : 'Strategi & Standar'}
            </div>
            {!compact && (
              <p
                className={`leading-snug opacity-80 ${
                  large ? 'text-[13px]' : 'text-[6.2px] line-clamp-2'
                }`}
                style={{ color: leftBody, fontFamily: bodyCss }}
              >
                Kontras editorial tajam membantu peserta fokus pada pesan inti.
              </p>
            )}
          </div>
          <div
            className={`w-[39%] h-full flex flex-col justify-center ${
              compact ? 'px-1.5' : large ? 'px-8 gap-2.5' : 'px-3 gap-1'
            }`}
          >
            {!compact && (
              <span
                className={`uppercase tracking-[0.2em] font-semibold text-white/65 ${
                  large ? 'text-[10.5px]' : 'text-[5.2px]'
                }`}
                style={{ fontFamily: bodyCss }}
              >
                POIN KUNCI
              </span>
            )}
            <div
              className={`font-bold leading-[1.15] text-white ${
                compact ? 'text-[5.5px] truncate' : large ? 'text-[24px]' : 'text-[9px]'
              }`}
              style={{ fontFamily: headingCss }}
            >
              {compact ? 'Split' : 'Fokus & Kejelasan Visual'}
            </div>
            {!compact && (
              <p
                className={`leading-snug text-white/80 ${
                  large ? 'text-[13px]' : 'text-[6.2px] line-clamp-2'
                }`}
                style={{ fontFamily: bodyCss }}
              >
                Komposisi dua panel seimbang untuk perbandingan dan sorotan konsep.
              </p>
            )}
          </div>
        </div>
      );
    }

    // Pinterest Agency Bold (Voda Electric Lime / Solar Yellow KPI Rings)
    if (decor === 'pinterest-agency-bold') {
      return (
        <div
          className={`relative z-10 w-full h-full flex items-stretch justify-between ${
            compact ? 'px-1.5' : large ? 'px-12 py-10 gap-6' : 'px-4 py-3 gap-2'
          }`}
        >
          <div className="w-[58%] min-w-0 flex flex-col justify-center">
            {!compact && (
              <span
                className={`font-bold uppercase tracking-[0.18em] ${
                  large ? 'text-[11px] mb-2' : 'text-[5.5px] mb-0.5'
                }`}
                style={{ color: theme.primaryColor, fontFamily: bodyCss }}
              >
                DATA TERKINI · 2026
              </span>
            )}
            <div
              className={`font-black leading-[1.06] tracking-tight ${
                compact ? 'text-[6px] truncate' : large ? 'text-[34px]' : 'text-[11.5px]'
              }`}
              style={{ color: theme.headingColor, fontFamily: headingCss }}
            >
              {compact ? 'Agency' : 'Capaian & Dampak'}
            </div>
            {!compact && (
              <p
                className={`opacity-80 leading-snug ${
                  large ? 'text-[13px] mt-2.5 max-w-sm' : 'text-[6.2px] mt-1 line-clamp-2'
                }`}
                style={{ color: theme.bodyColor, fontFamily: bodyCss }}
              >
                Sorotan angka performa dengan energi visual kontras tinggi.
              </p>
            )}
          </div>
          {!compact && (
            <div
              className={`w-[32%] flex flex-col items-center justify-end ${
                large ? 'pb-12 pr-2' : 'pb-4 pr-0.5'
              }`}
            >
              <div
                className={`font-black tabular-nums leading-none ${
                  large ? 'text-[38px]' : 'text-[12.5px]'
                }`}
                style={{ color: theme.headingColor, fontFamily: headingCss }}
              >
                94%
              </div>
              <div
                className={`font-semibold uppercase tracking-wider mt-0.5 ${
                  large ? 'text-[10px]' : 'text-[4.8px]'
                }`}
                style={{ color: theme.bodyColor, fontFamily: bodyCss }}
              >
                Kelulusan
              </div>
            </div>
          )}
        </div>
      );
    }

    // Pinterest Liquid Wave / Cloud Scallop / Envelope Fold (Bold Top/Bottom Organic Shape)
    if (
      decor === 'pinterest-liquid-wave' ||
      decor === 'pinterest-cloud-scallop' ||
      decor === 'pinterest-envelope-fold'
    ) {
      return (
        <div
          className={`relative z-10 w-full h-full flex flex-col justify-center ${
            compact ? 'px-1.5' : large ? 'px-12 pt-10 pb-14' : 'px-4 pt-3 pb-4'
          }`}
        >
          <div className={decor === 'pinterest-liquid-wave' ? 'max-w-[66%]' : 'max-w-[78%]'}>
            {!compact && (
              <span
                className={`font-bold uppercase tracking-[0.16em] ${
                  large ? 'text-[11px]' : 'text-[5.5px]'
                }`}
                style={{ color: theme.primaryColor, fontFamily: bodyCss }}
              >
                MODUL INTERAKTIF
              </span>
            )}
            <div
              className={`font-extrabold leading-[1.1] tracking-tight ${
                compact ? 'text-[6px] truncate' : large ? 'text-[34px] mt-1.5' : 'text-[11.5px] mt-0.5'
              }`}
              style={{ color: theme.headingColor, fontFamily: headingCss }}
            >
              {compact ? theme.name.split(' ')[0] : theme.name}
            </div>
            {!compact && (
              <p
                className={`opacity-80 leading-snug ${
                  large ? 'text-[13.5px] mt-2.5 max-w-md' : 'text-[6.2px] mt-1 line-clamp-2'
                }`}
                style={{ color: theme.bodyColor, fontFamily: bodyCss }}
              >
                {theme.tagline}
              </p>
            )}
          </div>
        </div>
      );
    }

    // Pinterest Donut Infographic / Pill Cutout / Diagonal Slash / Magazine Frame / Bauhaus / Mesh / Ribbon
    if (
      decor === 'pinterest-donut-infographic' ||
      decor === 'pinterest-pill-cutout' ||
      decor === 'pinterest-diagonal-slash' ||
      decor === 'pinterest-magazine-frame' ||
      decor === 'pinterest-bauhaus-arc' ||
      decor === 'pinterest-mesh-halo' ||
      decor === 'pinterest-ribbon-diagonal'
    ) {
      return (
        <div
          className={`relative z-10 w-full h-full flex items-center ${
            compact ? 'px-1.5' : large ? 'px-12 py-10' : 'px-4 py-3'
          }`}
        >
          <div className="max-w-[64%] flex flex-col justify-center">
            {!compact && (
              <div className="flex items-center gap-1.5 mb-1">
                <span
                  className={`inline-block rounded-full ${large ? 'w-6 h-1.5' : 'w-3 h-0.5'}`}
                  style={{ backgroundColor: theme.primaryColor }}
                />
                <span
                  className={`font-semibold uppercase tracking-[0.15em] ${
                    large ? 'text-[10.5px]' : 'text-[5.2px]'
                  }`}
                  style={{ color: theme.primaryColor, fontFamily: bodyCss }}
                >
                  {theme.category}
                </span>
              </div>
            )}
            <div
              className={`font-extrabold leading-[1.1] tracking-tight ${
                compact ? 'text-[6px] truncate' : large ? 'text-[33px]' : 'text-[11.5px]'
              }`}
              style={{ color: theme.headingColor, fontFamily: headingCss }}
            >
              {compact ? theme.name.split(' ')[0] : theme.name}
            </div>
            {!compact && (
              <p
                className={`opacity-75 leading-snug ${
                  large ? 'text-[13px] mt-2.5' : 'text-[6.2px] mt-1 line-clamp-2'
                }`}
                style={{ color: theme.bodyColor, fontFamily: bodyCss }}
              >
                {theme.tagline}
              </p>
            )}
          </div>
        </div>
      );
    }

    if (decor === 'crimson-banner-footer') {
      return (
        <div className="relative z-10 w-full h-full flex flex-col justify-between">
          <div
            className={
              compact
                ? 'pt-[4px] pl-[9px] pr-2'
                : large
                ? 'pt-[19px] pl-[46px] pr-8'
                : 'pt-[6px] pl-[22px] pr-4'
            }
          >
            <div
              className={`font-bold text-white leading-[1.1] truncate ${
                compact ? 'text-[5.5px]' : large ? 'text-[22px]' : 'text-[9.5px]'
              }`}
              style={{ fontFamily: headingCss }}
            >
              {compact ? 'Korporat' : 'Laporan Evaluasi Pelatihan'}
            </div>
            {!compact && (
              <div
                className={`text-white/85 truncate leading-[1.15] ${
                  large ? 'text-[12px] mt-0.5' : 'text-[5.5px] mt-[1px]'
                }`}
                style={{ fontFamily: bodyCss }}
              >
                Ringkasan pencapaian kompetensi &amp; gap per divisi
              </div>
            )}
          </div>
          {!compact && (
            <div className={large ? 'mx-8 my-auto space-y-2' : 'mx-4 my-auto space-y-1'}>
              <div className={`grid grid-cols-4 ${large ? 'gap-1.5' : 'gap-0.5'}`}>
                {['Divisi', 'Skor', 'Target', 'Status'].map((col) => (
                  <span
                    key={col}
                    className={`rounded-[2px] flex items-center justify-center font-semibold ${
                      large ? 'h-7 text-[11px]' : 'h-2.5 text-[5.5px]'
                    }`}
                    style={{
                      backgroundColor: `${theme.primaryColor}20`,
                      color: theme.headingColor,
                    }}
                  >
                    {large ? col : ''}
                  </span>
                ))}
              </div>
              {[0, 1, 2].map((row) => (
                <div key={row} className={`grid grid-cols-4 ${large ? 'gap-1.5' : 'gap-0.5'}`}>
                  <span className={`${large ? 'h-6' : 'h-2'} rounded-[2px] bg-slate-200/80`} />
                  <span
                    className={`${large ? 'h-6' : 'h-2'} rounded-[2px]`}
                    style={{ backgroundColor: row === 1 ? '#FEE2E2' : '#E2E8F0' }}
                  />
                  <span className={`${large ? 'h-6' : 'h-2'} rounded-[2px] bg-slate-200/80`} />
                  <span
                    className={`${large ? 'h-6' : 'h-2'} rounded-[2px]`}
                    style={{ backgroundColor: row === 0 ? '#D1FAE5' : '#FEF3C7' }}
                  />
                </div>
              ))}
            </div>
          )}
          <div className={compact ? 'h-2' : large ? 'h-12' : 'h-5'} />
        </div>
      );
    }

    if (decor === 'geometric-split-diamond') {
      return (
        <div
          className={`relative z-10 w-[60%] h-full flex flex-col justify-center ${
            compact ? 'pl-1.5 pr-1' : large ? 'pl-10 pr-4 gap-3' : 'pl-4 pr-2 gap-1'
          }`}
        >
          <div
            className={`font-extrabold leading-[1.06] tracking-tight ${
              compact ? 'text-[6.5px]' : large ? 'text-[34px]' : 'text-[13.5px]'
            }`}
            style={{ color: theme.headingColor, fontFamily: headingCss }}
          >
            {compact ? 'Onboarding' : 'Onboarding Program'}
          </div>
          {!compact && (
            <>
              <div
                className={`font-medium opacity-80 truncate ${
                  large ? 'text-[14px]' : 'text-[7.5px]'
                }`}
                style={{ color: theme.bodyColor, fontFamily: bodyCss }}
              >
                Training &amp; Development · 2026
              </div>
              <span
                className={`inline-block rounded-full ${large ? 'mt-2 w-20 h-1.5' : 'mt-1 w-9 h-1'}`}
                style={{ backgroundColor: theme.primaryColor }}
              />
            </>
          )}
        </div>
      );
    }

    if (decor === 'bento-modular-grid') {
      return (
        <div
          className={`relative z-10 w-full h-full flex items-center ${
            compact ? 'px-1.5' : large ? 'px-11 py-10 gap-8' : 'px-5 py-4 gap-3'
          }`}
        >
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            {!compact && (
              <div
                className={`font-semibold tracking-wider uppercase opacity-75 ${
                  large ? 'text-[11px] mb-2' : 'text-[6px] mb-0.5'
                }`}
                style={{ color: theme.primaryColor, fontFamily: bodyCss }}
              >
                Modul Interaktif · 01
              </div>
            )}
            <div
              className={`font-extrabold leading-[1.12] tracking-tight ${
                compact ? 'text-[6.5px] truncate' : large ? 'text-[30px]' : 'text-[12px]'
              }`}
              style={{ color: theme.headingColor, fontFamily: headingCss }}
            >
              {compact ? 'Bento' : 'Ringkasan Kinerja & Strategi'}
            </div>
            {!compact && (
              <p
                className={`opacity-75 leading-snug ${
                  large ? 'text-[13px] mt-3 max-w-md' : 'text-[7px] mt-1 line-clamp-2'
                }`}
                style={{ color: theme.bodyColor, fontFamily: bodyCss }}
              >
                Tata letak Bento modular menyusun data, poin kunci, dan evaluasi secara terstruktur.
              </p>
            )}
          </div>
          {!compact && (
            <div className={`w-[28%] h-full flex flex-col justify-between ${large ? 'py-2' : 'py-0.5'}`}>
              <div className={large ? 'pt-3 px-4' : 'pt-1 px-1.5'}>
                <div
                  className={`font-extrabold tabular-nums leading-none ${
                    large ? 'text-[32px]' : 'text-[12px]'
                  }`}
                  style={{ color: theme.primaryColor, fontFamily: headingCss }}
                >
                  98%
                </div>
                <div
                  className={`opacity-70 ${large ? 'text-[11px] mt-1' : 'text-[5.5px] mt-0.5'}`}
                  style={{ color: theme.bodyColor }}
                >
                  Tingkat Lulus
                </div>
              </div>
              <div className={`grid grid-cols-2 ${large ? 'gap-3 px-2' : 'gap-1 px-0.5'}`}>
                <div className="text-center">
                  <div
                    className={`font-bold tabular-nums ${large ? 'text-[18px]' : 'text-[8px]'}`}
                    style={{ color: theme.headingColor }}
                  >
                    12
                  </div>
                  <div
                    className={`opacity-65 ${large ? 'text-[9px]' : 'text-[4.5px]'}`}
                    style={{ color: theme.bodyColor }}
                  >
                    Modul
                  </div>
                </div>
                <div className="text-center">
                  <div
                    className={`font-bold tabular-nums ${large ? 'text-[18px]' : 'text-[8px]'}`}
                    style={{ color: theme.secondaryColor }}
                  >
                    4.9
                  </div>
                  <div
                    className={`opacity-65 ${large ? 'text-[9px]' : 'text-[4.5px]'}`}
                    style={{ color: theme.bodyColor }}
                  >
                    Rating
                  </div>
                </div>
              </div>
              <div className={large ? 'pb-2 px-4' : 'pb-0.5 px-1.5'}>
                <div
                  className={`rounded-full ${large ? 'h-2 w-full' : 'h-1 w-full'}`}
                  style={{ backgroundColor: `${theme.primaryColor}28` }}
                >
                  <div
                    className="h-full w-3/4 rounded-full"
                    style={{ backgroundColor: theme.primaryColor }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (decor === 'keynote-spotlight-glow') {
      return (
        <div
          className={`relative z-10 w-full h-full flex flex-col items-center justify-center text-center ${
            compact ? 'px-1.5' : large ? 'px-16 gap-3' : 'px-6 gap-1.5'
          }`}
        >
          {!compact && (
            <div
              className={`font-semibold tracking-[0.14em] uppercase ${
                large ? 'text-[11px]' : 'text-[5.5px]'
              }`}
              style={{ color: theme.primaryColor, fontFamily: bodyCss }}
            >
              KEYNOTE EDITION · 2026
            </div>
          )}
          <div
            className={`font-extrabold leading-[1.08] tracking-tight ${
              compact ? 'text-[7px] truncate max-w-full' : large ? 'text-[38px]' : 'text-[14px]'
            }`}
            style={{ color: theme.headingColor, fontFamily: headingCss }}
          >
            {compact ? theme.name.split(' ')[0] : 'Masa Depan Pembelajaran'}
          </div>
          {!compact && (
            <p
              className={`opacity-75 max-w-[78%] leading-snug ${
                large ? 'text-[15px]' : 'text-[7px]'
              }`}
              style={{ color: theme.bodyColor, fontFamily: bodyCss }}
            >
              Presentasi fokus tinggi dengan kontras jernih dan sorotan visual sinematik.
            </p>
          )}
        </div>
      );
    }

    if (decor === 'swiss-editorial-serif' || decor === 'atelier-luxury-border') {
      return (
        <div
          className={`relative z-10 w-full h-full flex items-center ${
            compact ? 'px-2' : large ? 'px-12 py-12 gap-8' : 'px-5 py-4 gap-3'
          }`}
        >
          <div className="flex-1 min-w-0">
            {!compact && (
              <div
                className={`font-semibold tracking-widest ${
                  large ? 'text-[12px] mb-2' : 'text-[6px] mb-1'
                }`}
                style={{ color: theme.secondaryColor, fontFamily: bodyCss }}
              >
                01 · BAB PENGANTAR
              </div>
            )}
            <div
              className={`font-bold leading-[1.12] tracking-tight ${
                compact ? 'text-[7px] truncate' : large ? 'text-[32px]' : 'text-[12.5px]'
              }`}
              style={{ color: theme.headingColor, fontFamily: headingCss }}
            >
              {compact ? theme.name.split(' ')[0] : 'Strategi & Standar Editorial'}
            </div>
            {!compact && (
              <p
                className={`opacity-75 leading-relaxed ${
                  large ? 'text-[13.5px] mt-3 max-w-md' : 'text-[6.8px] mt-1 line-clamp-2'
                }`}
                style={{ color: theme.bodyColor, fontFamily: bodyCss }}
              >
                Tipografi jernih dengan ruang bernapas luas untuk studi kasus dan modul eksekutif.
              </p>
            )}
          </div>
          {!compact && (
            <div
              className={`w-[26%] shrink-0 text-right font-light tabular-nums leading-none opacity-20 ${
                large ? 'text-[78px]' : 'text-[28px]'
              }`}
              style={{ color: theme.primaryColor, fontFamily: headingCss }}
            >
              01
            </div>
          )}
        </div>
      );
    }

    if (decor === 'luminous-aurora-glass' || decor === 'isometric-glass-cards') {
      return (
        <div
          className={`relative z-10 w-full h-full flex items-center ${
            compact ? 'px-2' : large ? 'px-12 py-10' : 'px-4.5 py-4'
          }`}
        >
          <div
            className={`rounded-xl border ${
              compact
                ? 'max-w-[80%] border-transparent p-0'
                : large
                ? 'w-[68%] p-7 backdrop-blur-md'
                : 'w-[68%] p-3 backdrop-blur-xs'
            }`}
            style={
              compact
                ? undefined
                : {
                    backgroundColor: glassCardBg,
                    borderColor: glassCardBorder,
                  }
            }
          >
            {!compact && (
              <div
                className={`font-semibold tracking-wider uppercase ${
                  large ? 'text-[11px] mb-1.5' : 'text-[5.5px] mb-0.5'
                }`}
                style={{ color: theme.primaryColor, fontFamily: bodyCss }}
              >
                {theme.name}
              </div>
            )}
            <div
              className={`font-extrabold leading-[1.12] tracking-tight ${
                compact ? 'text-[7px] truncate' : large ? 'text-[28px]' : 'text-[12px]'
              }`}
              style={{ color: theme.headingColor, fontFamily: headingCss }}
            >
              {compact ? theme.name.split(' ')[0] : 'Transformasi Digital & AI'}
            </div>
            {!compact && (
              <>
                <p
                  className={`opacity-75 leading-snug ${
                    large ? 'text-[13.5px] mt-2' : 'text-[6.5px] mt-1 line-clamp-2'
                  }`}
                  style={{ color: theme.bodyColor, fontFamily: bodyCss }}
                >
                  {theme.tagline}
                </p>
                <div className={large ? 'mt-4 flex items-center gap-2' : 'mt-1.5 flex items-center gap-1'}>
                  <span
                    className={`inline-block rounded-full ${large ? 'h-2.5 w-16' : 'h-1.5 w-8'}`}
                    style={{ backgroundColor: theme.primaryColor }}
                  />
                  <span
                    className={`inline-block rounded-full opacity-60 ${large ? 'h-2.5 w-8' : 'h-1.5 w-4'}`}
                    style={{ backgroundColor: theme.secondaryColor }}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      );
    }

    if (decor === 'neo-brutal-studio') {
      return (
        <div
          className={`relative z-10 w-full h-full flex flex-col justify-center ${
            compact ? 'px-2 pt-1' : large ? 'px-12 pt-14 pb-8 gap-3' : 'px-5 pt-6 pb-3 gap-1'
          }`}
        >
          <div
            className={`font-extrabold leading-[1.08] tracking-tight max-w-[82%] ${
              compact ? 'text-[7px] truncate' : large ? 'text-[34px]' : 'text-[13px]'
            }`}
            style={{ color: theme.headingColor, fontFamily: headingCss }}
          >
            {compact ? 'Studio' : 'Creative Design System'}
          </div>
          {!compact && (
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center justify-center font-bold text-white rounded-xs ${
                  large ? 'px-3.5 py-1 text-[11px]' : 'px-1.5 py-0.5 text-[5.5px]'
                }`}
                style={{ backgroundColor: theme.secondaryColor }}
              >
                Mulai Sesi →
              </span>
              <span
                className={`opacity-70 ${large ? 'text-[12px]' : 'text-[6.5px]'}`}
                style={{ color: theme.bodyColor, fontFamily: bodyCss }}
              >
                Workshop Interaktif
              </span>
            </div>
          )}
        </div>
      );
    }

    // Default tailored executive composition (horizon, pitch glass, organic arch, kinetic, blueprint HUD, ribbon, curve)
    const padClass =
      decor === 'executive-ribbon-left'
        ? compact
          ? 'pl-2.5 pr-1.5'
          : large
          ? 'pl-14 pr-10'
          : 'pl-6 pr-4'
        : decor === 'emerald-curve-header'
        ? compact
          ? 'px-1.5 pt-2'
          : large
          ? 'px-12 pt-12'
          : 'px-4 pt-5'
        : compact
        ? 'px-2'
        : large
        ? 'px-12 py-10'
        : 'px-4.5 py-4';

    return (
      <div className={`relative z-10 h-full flex flex-col justify-center ${padClass}`}>
        {!compact && (
          <div
            className={`font-semibold tracking-wider uppercase opacity-80 ${
              large ? 'text-[11px] mb-1.5' : 'text-[5.5px] mb-0.5'
            }`}
            style={{ color: theme.primaryColor, fontFamily: bodyCss }}
          >
            {theme.category}
          </div>
        )}
        <div
          className={`font-extrabold leading-[1.12] tracking-tight max-w-[72%] ${
            compact ? 'text-[7px] truncate' : large ? 'text-[32px]' : 'text-[12.5px]'
          }`}
          style={{ color: theme.headingColor, fontFamily: headingCss }}
        >
          {compact ? theme.name.split(' ')[0] : theme.name}
        </div>
        {!compact && (
          <>
            <p
              className={`opacity-75 max-w-[66%] leading-snug ${
                large ? 'text-[14px] mt-2.5' : 'text-[6.8px] mt-1 line-clamp-2'
              }`}
              style={{ color: theme.bodyColor, fontFamily: bodyCss }}
            >
              {theme.tagline}
            </p>
            <div className={large ? 'mt-4 flex items-center gap-2' : 'mt-1.5 flex items-center gap-1'}>
              <span
                className={`rounded-full ${large ? 'h-2.5 w-16' : 'h-1.5 w-8'}`}
                style={{ backgroundColor: theme.primaryColor }}
              />
              <span
                className={`rounded-full opacity-65 ${large ? 'h-2.5 w-8' : 'h-1.5 w-4'}`}
                style={{ backgroundColor: theme.secondaryColor }}
              />
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none"
      style={{ background: theme.background }}
    >
      {patCss.backgroundImage && (
        <span
          className="absolute inset-0 pointer-events-none opacity-85"
          style={{
            backgroundImage: patCss.backgroundImage,
            backgroundSize: compact ? '14px 14px' : patCss.backgroundSize,
          }}
        />
      )}
      {decorUri && (
        <img
          src={decorUri}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-fill pointer-events-none"
        />
      )}
      {renderContent()}
    </div>
  );
});
ThemeSlideMiniature.displayName = 'ThemeSlideMiniature';

const StorylineGroup: React.FC<{
  label: string;
  children: React.ReactNode;
  last?: boolean;
}> = ({ label, children, last }) => (
  <div
    className={`flex flex-col justify-between px-1.5 py-0.5 shrink-0 ${
      last ? '' : 'border-r border-slate-300/60'
    }`}
  >
    <div className="flex items-center gap-0.5 flex-1">{children}</div>
    <div className="text-[8.5px] font-medium text-slate-500 text-center leading-none pt-0.5 whitespace-nowrap">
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
    className={`flex flex-col items-center justify-center px-2 h-[40px] rounded-lg text-[9.5px] font-medium whitespace-nowrap shrink-0 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
      active
        ? 'bg-sky-50/95 text-sky-950 border border-sky-400/80 shadow-2xs'
        : 'text-slate-700 hover:bg-white/80 hover:border-white/95 hover:shadow-2xs border border-transparent'
    }`}
  >
    {icon}
    <span className="mt-0.5 leading-none">{label}</span>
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
    className={`flex items-center gap-1 px-1.5 h-[20px] rounded-md text-[9.5px] font-medium leading-none whitespace-nowrap shrink-0 transition-all ${
      active
        ? 'bg-sky-50/95 text-sky-950 border border-sky-400/80 shadow-2xs'
        : 'text-slate-700 hover:bg-white/80 hover:border-white/95 hover:shadow-2xs border border-transparent'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);
