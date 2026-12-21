import React, { useEffect, useState } from 'react';
import {
  Zap,
  Layers,
  Sliders,
  Plus,
  Trash2,
  Eye,
  Check,
  Variable,
  Copy,
  FlipHorizontal2,
  RotateCw,
  Paintbrush,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Image as ImageIcon,
  X,
  Link2,
  Unlink2,
  RefreshCw,
  Sparkles,
  Volume2,
  Play,
  Search,
  ChevronDown,
  ChevronRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignCenterHorizontal,
  AlignEndHorizontal,
  Music,
  Group,
  Ungroup,
  FolderOpen,
  Upload,
  Pause,
  Pencil,
  Crosshair,
  ExternalLink,
  LogOut,
  AlertTriangle,
  Mic,
  Crop,
  VolumeX,
  Route,
} from 'lucide-react';
import { ColorOpacityPicker } from './ColorOpacityPicker';
import {
  AnimationType,
  CanvasElement,
  CharacterExpression,
  CharacterId,
  CharacterPose,
  ElementShadowPreset,
  EmphasisAnimationType,
  ExitAnimationType,
  HotspotShape,
  HotspotVisualStyle,
  LayerTemplateId,
  LineArrowHead,
  LineDashStyle,
  LineSketchedStyle,
  MarkerCardTheme,
  MarkerIconType,
  MarkerPulseStyle,
  MotionPathType,
  Scene,
  ShapeEffectConfig,
  Slide,
  SlideAudio,
  SlideLayer,
  SlideTransitionType,
  SlideTrigger,
  SoundEffectTrigger,
  TriggerAction,
  TriggerEvent,
} from '../types/course';
import {
  ELEMENT_QUICK_COLORS,
  EMPHASIS_ANIMATION_GROUPS,
  EMPHASIS_ANIMATIONS,
  ENTRANCE_ANIMATION_GROUPS,
  ENTRANCE_ANIMATIONS,
  EXIT_ANIMATION_GROUPS,
  EXIT_ANIMATIONS,
  FONT_FAMILY_OPTIONS,
  SLIDE_TRANSITION_GROUPS,
  SLIDE_TRANSITIONS,
} from '../data/designSystem';
import {
  createEmptyMotionPreferences,
  getRecommendedMotionItems,
  MotionPreferencesState,
} from '../utils/motionPreferences';
import { formatIconDisplayName } from '../utils/iconLibrary';
import {
  CHARACTER_EXPRESSIONS,
  CHARACTER_POSES,
  CHARACTER_PROFILES,
  getCharacterProfile,
} from '../data/characters';
import {
  applyVideoCropUpdate,
  getVideoEmbedUrl,
  hasVideoCrop,
  normalizeVideoCrop,
  parseVideoSource,
  sanitizeSafeVideoSrc,
} from '../utils/storylineFeatures';
import { CustomTikTokPlayer, CustomYouTubePlayer } from './CustomYouTubePlayer';
import {
  buildElementPatchFromButtonPreset,
  MODERN_3D_BUTTON_PRESETS,
} from '../data/buttonPresets';
import { clampVolume, sanitizeSafeAudioSrc } from '../utils/audioUtils';
import {
  buildShapeSvgMarkup,
  getShapeDefinition,
  MODERN_CLICK_POINTER_VARIANTS,
  SHAPE_CATALOG,
  SHAPE_CATEGORIES,
} from '../data/shapes';
import {
  LINE_ARROW_OPTIONS,
  LINE_DASH_OPTIONS,
  LINE_SKETCHED_OPTIONS,
  resolveShapeEffectStyles,
  SHAPE_3D_OPTIONS,
  SHAPE_BEVEL_OPTIONS,
  SHAPE_EFFECT_PRESETS,
  SHAPE_GLOW_OPTIONS,
  SHAPE_REFLECTION_OPTIONS,
  SHAPE_SHADOW_OPTIONS,
} from '../utils/shapeEffects';
import {
  getSoundEffectMeta,
  playSoundEffect,
  SOUND_EFFECT_CATALOG,
  SOUND_EFFECT_CATEGORIES,
  SoundEffectCategory,
} from '../utils/soundEffects';
import {
  computeAspectLockedSize,
  computeMultiAlign,
  computeMultiDistribute,
  computeStageAlignment,
  LayerArrangeAction,
  StageAlignAction,
} from '../utils/canvasTransform';
import {
  computeFittedAspectSize,
  ELEMENT_GRADIENT_PRESETS,
  probeVideoMetadata,
  SLIDE_GRADIENT_PRESETS,
} from '../utils/courseUtilities';
import {
  getSelectionGroupId,
  IMAGE_MASK_PRESETS,
} from '../utils/studioProTools';
import { SlideAudioPanel } from './SlideAudioPanel';
import { EyedropperButton } from './EyedropperButton';
import {
  getLinkedShowLayerId,
  HOTSPOT_SHAPE_OPTIONS,
  LAYER_TEMPLATE_OPTIONS,
  MARKER_ICON_OPTIONS,
  MARKER_PULSE_OPTIONS,
  MARKER_THEME_OPTIONS,
} from '../utils/interactiveOverlays';
import {
  createMotionPathFromPreset,
  hasActiveMotionPath,
  MOTION_PATH_PRESETS,
} from '../utils/motionPaths';

type InspectorTab = 'properties' | 'audio' | 'triggers' | 'layers';

interface RightInspectorProps {
  slide: Slide;
  allScenes: Scene[];
  allSlides: Slide[];
  variables: Record<string, string | number | boolean>;
  activeLayerId: string;
  onSelectLayer: (layerId: string) => void;
  onAddLayer: (templateId?: LayerTemplateId) => void;
  onDeleteLayer: (layerId: string) => void;
  onDuplicateLayer?: (layerId: string) => void;
  onRenameLayer?: (layerId: string, name: string) => void;
  onToggleDimLayer: (layerId: string) => void;
  onUpdateLayer?: (layerId: string, patch: Partial<SlideLayer>) => void;
  onLinkElementToLayer?: (elementId: string, targetLayerIdOrCreate: string) => void;
  selectedElement: CanvasElement | null;
  selectedElements?: CanvasElement[];
  onUpdateElement: (id: string, patch: Partial<CanvasElement>) => void;
  onUpdateElementsBatch?: (patches: Record<string, Partial<CanvasElement>>) => void;
  onDeleteElement: (id: string) => void;
  onDeleteElements?: (ids: string[]) => void;
  onDuplicateElement?: (id: string) => void;
  onDuplicateElements?: (ids: string[]) => void;
  onGroupSelected?: () => void;
  onUngroupSelected?: () => void;
  onInsertSmartCompanionText?: (
    name: string,
    text: string,
    anchor?: { x: number; y: number; width: number; height: number }
  ) => void;
  onOpenIconLibrary?: () => void;
  slideMasterLogoSrc?: string;
  onArrangeElement?: (id: string, action: LayerArrangeAction) => void;
  onCopyStyle?: (id: string) => void;
  onApplyCopiedStyle?: (id: string) => void;
  hasCopiedStyle?: boolean;
  isFormatPainterActive?: boolean;
  onCopyAnimation?: (elementId: string) => void;
  isAnimationPainterActive?: boolean;
  courseColorSwatches?: string[];
  onRecordRecentColor?: (hex: string) => void;
  onRenameSlide?: (title: string) => void;
  onUpdateSlideDuration?: (nextSeconds: number) => void;
  onUpdateSlideBackground?: (patch: {
    backgroundColor?: string;
    backgroundGradient?: string;
    backgroundImage?: string;
    themeDecor?: Slide['themeDecor'];
    themeDecorPrimary?: string;
    themeDecorSecondary?: string;
    themeDecorDark?: boolean;
    applyDecorToAllSlides?: boolean;
  }) => void;
  onAddTrigger: (trigger: Omit<SlideTrigger, 'id'>) => void;
  onEditTrigger?: (trigger: SlideTrigger) => void;
  onDuplicateTrigger?: (trigger: SlideTrigger) => void;
  onFocusTriggerElement?: (sourceElementId: string) => void;
  onDeleteTrigger: (triggerId: string) => void;
  onOpenTriggerWizard: () => void;
  onOpenVariables: () => void;
  courseBackgroundMusic?: SlideAudio;
  onUpdateCourseBackgroundMusic?: (audio: SlideAudio | undefined) => void;
  onUpdateSlideBackgroundMusic?: (audio: SlideAudio | undefined) => void;
  onToggleMuteGlobalMusic?: (muted: boolean) => void;
  onUpdateSlideAudio: (audio: SlideAudio | undefined) => void;
  onUpdateLayerAudio?: (layerId: string, audio: SlideAudio | undefined) => void;
  onAddAudioObject?: (
    audio: SlideAudio,
    meta?: { sourceType?: 'ai' | 'upload' | 'record' | 'url'; voiceName?: string }
  ) => void;
  onSelectElement?: (elementId: string | null) => void;
  activeScene?: Scene;
  onUpdateSceneAudio?: (sceneId: string, audio: SlideAudio | undefined) => void;
  onReplayExitAnimation?: (elementId: string) => void;
  onTestMotionPath?: (elementId: string) => void;
  audioFocusNonce?: number;
  audioAddObjectNonce?: number;
  audioFocusScope?: {
    nonce: number;
    scope?: 'course' | 'scene' | 'slide-music' | 'slide' | 'layer';
    layerId?: string;
  };
  onDeleteQuiz?: () => void;
  motionPrefs?: MotionPreferencesState;
}

const ELEMENT_TYPE_LABELS: Record<CanvasElement['type'], string> = {
  heading: 'Judul',
  text: 'Teks',
  shape: 'Bentuk',
  button: 'Tombol',
  image: 'Gambar',
  hotspot: 'Hotspot',
  callout: 'Callout',
  marker: 'Marker',
  slider: 'Slider',
  'input-field': 'Input Teks',
  character: 'Karakter',
  video: 'Video',
  audio: 'Objek Audio',
};

interface SectionProps {
  title: string;
  subtitle?: string;
  open: boolean;
  onToggle: () => void;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

const InspectorSection: React.FC<SectionProps> = ({
  title,
  subtitle,
  open,
  onToggle,
  rightSlot,
  children,
}) => (
  <section className="border-b border-slate-200 bg-white">
    <div className="flex items-center justify-between px-4 py-2.5 select-none">
      <button
        type="button"
        onClick={onToggle}
        className="flex items-center gap-1.5 text-left min-w-0 flex-1 group"
      >
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 shrink-0" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 shrink-0" />
        )}
        <span className="text-xs font-semibold text-slate-800 group-hover:text-slate-950 truncate">
          {title}
        </span>
        {!open && subtitle && (
          <span className="text-[11px] text-slate-400 truncate ml-1">{subtitle}</span>
        )}
      </button>
      {rightSlot && <div className="shrink-0 ml-2">{rightSlot}</div>}
    </div>
    {open && <div className="px-4 pb-3.5 pt-0.5 space-y-3">{children}</div>}
  </section>
);

export const RightInspector: React.FC<RightInspectorProps> = ({
  slide,
  allScenes,
  allSlides,
  variables,
  activeLayerId,
  onSelectLayer,
  onAddLayer,
  onDeleteLayer,
  onDuplicateLayer,
  onRenameLayer,
  onToggleDimLayer,
  onUpdateLayer,
  onLinkElementToLayer,
  selectedElement,
  selectedElements = [],
  onUpdateElement,
  onUpdateElementsBatch,
  onDeleteElement,
  onDeleteElements,
  onDuplicateElement,
  onDuplicateElements,
  onGroupSelected,
  onUngroupSelected,
  onInsertSmartCompanionText,
  onOpenIconLibrary,
  slideMasterLogoSrc,
  onArrangeElement,
  onCopyStyle,
  onApplyCopiedStyle,
  hasCopiedStyle,
  isFormatPainterActive,
  onCopyAnimation,
  isAnimationPainterActive,
  courseColorSwatches = [],
  onRecordRecentColor,
  onRenameSlide,
  onUpdateSlideDuration,
  onUpdateSlideBackground,
  onAddTrigger,
  onEditTrigger,
  onDuplicateTrigger,
  onFocusTriggerElement,
  onDeleteTrigger,
  onOpenTriggerWizard,
  onOpenVariables,
  courseBackgroundMusic,
  onUpdateCourseBackgroundMusic,
  onUpdateSlideBackgroundMusic,
  onToggleMuteGlobalMusic,
  onUpdateSlideAudio,
  onUpdateLayerAudio,
  onAddAudioObject,
  onSelectElement,
  activeScene,
  onUpdateSceneAudio,
  onReplayExitAnimation,
  onTestMotionPath,
  audioFocusNonce,
  audioAddObjectNonce,
  audioFocusScope,
  onDeleteQuiz,
  motionPrefs,
}) => {
  const effectiveMotionPrefs = motionPrefs ?? createEmptyMotionPreferences();
  const [activeTab, setActiveTab] = useState<InspectorTab>('properties');
  const [audioTargetKey, setAudioTargetKey] = useState<string>(activeLayerId);
  const [triggerFilter, setTriggerFilter] = useState<'all' | 'selected'>('all');
  const [layerAudioPlayingId, setLayerAudioPlayingId] = useState<string | null>(null);
  const layerAudioPreviewRef = React.useRef<HTMLAudioElement | null>(null);
  const layerAudioInputRef = React.useRef<HTMLInputElement | null>(null);
  const markerMediaInputRef = React.useRef<HTMLInputElement | null>(null);
  const markerAudioInputRef = React.useRef<HTMLInputElement | null>(null);
  const [renamingLayerId, setRenamingLayerId] = useState<string | null>(null);
  const [renamingLayerDraft, setRenamingLayerDraft] = useState<string>('');
  const [layerAudioError, setLayerAudioError] = useState<string | null>(null);

  useEffect(() => {
    setAudioTargetKey((prev) =>
      prev === '__scene__' || prev === '__course__' || prev === '__slide_music__'
        ? prev
        : activeLayerId
    );
  }, [activeLayerId]);

  useEffect(() => {
    setAudioTargetKey((prev) =>
      prev === '__course__' || prev === '__slide_music__' ? prev : activeLayerId
    );
    setLayerAudioError(null);
  }, [slide.id]);

  useEffect(() => {
    return () => {
      if (layerAudioPreviewRef.current) {
        layerAudioPreviewRef.current.pause();
        layerAudioPreviewRef.current = null;
      }
    };
  }, [activeLayerId, slide.id]);

  const [openSections, setOpenSections] = useState({
    content: true,
    layout: true,
    style: true,
    animation: false,
    sfx: false,
    slideBg: true,
    shortcuts: false,
  });

  const [showMoreColors, setShowMoreColors] = useState(false);
  const [shapeEffectTab, setShapeEffectTab] = useState<
    'preset' | 'shadow' | 'reflection' | 'glow' | 'soft-edges' | 'bevel' | '3d'
  >('preset');
  const [showTriggerForm, setShowTriggerForm] = useState(false);
  const [newAction, setNewAction] = useState<TriggerAction>('jump-scene');
  const [newEvent, setNewEvent] = useState<TriggerEvent>('click');
  const [newSourceId, setNewSourceId] = useState<string>('');
  const [newTargetId, setNewTargetId] = useState<string>('');
  const [sfxBrowserOpen, setSfxBrowserOpen] = useState(false);
  const [sfxSearch, setSfxSearch] = useState('');
  const [sfxCategory, setSfxCategory] = useState<'Semua' | SoundEffectCategory>('Semua');

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Switch straight to Audio tab when user clicks Audio/CC in the Ribbon, ScenesPanel, or TimelineDock
  useEffect(() => {
    if (audioFocusNonce && audioFocusNonce > 0) {
      setActiveTab('audio');
    }
  }, [audioFocusNonce]);

  useEffect(() => {
    if (!audioFocusScope || audioFocusScope.nonce <= 0) return;
    setActiveTab('audio');
    if (audioFocusScope.scope === 'course') {
      setAudioTargetKey('__course__');
    } else if (audioFocusScope.scope === 'scene') {
      setAudioTargetKey('__scene__');
    } else if (audioFocusScope.scope === 'slide-music') {
      setAudioTargetKey('__slide_music__');
    } else if (audioFocusScope.scope === 'layer' && audioFocusScope.layerId) {
      setAudioTargetKey(audioFocusScope.layerId);
    } else if (audioFocusScope.scope === 'slide') {
      const base = slide.layers.find((l) => l.kind === 'base') ?? slide.layers[0];
      if (base) setAudioTargetKey(base.id);
    }
  }, [audioFocusScope, slide.layers]);

  // Switch to Properties tab when user selects an object from the canvas
  // (keep Audio tab open if user is actively stacking multiple audio objects inside the Audio tab)
  useEffect(() => {
    if (selectedElement?.id) {
      setActiveTab((prev) =>
        prev === 'audio' && selectedElement.type === 'audio' ? 'audio' : 'properties'
      );
    }
  }, [selectedElement?.id, selectedElement?.type]);

  const allSlideElements = slide.layers.flatMap((l) => l.elements);
  const variableNames = Object.keys(variables);

  const handleCreateTrigger = (e: React.FormEvent) => {
    e.preventDefault();
    const sourceId = newSourceId || selectedElement?.id || allSlideElements[0]?.id || 'slide';
    const sourceName = allSlideElements.find((el) => el.id === sourceId)?.name || 'Slide';

    let targetId = newTargetId;
    let targetLabel = '';
    if (newAction === 'jump-slide') {
      const targetSlide = allSlides.find((s) => s.id === targetId) || allSlides[0];
      targetId = targetSlide?.id;
      targetLabel = targetSlide ? `${targetSlide.numberLabel} ${targetSlide.title}` : 'Slide';
    } else if (newAction === 'jump-scene') {
      const targetScene =
        allScenes.find((sc) => sc.id === targetId) ||
        allScenes.find((sc) => sc.id !== slide.sceneId) ||
        allScenes[0];
      targetId = targetScene?.id;
      targetLabel = targetScene?.title || 'Scene';
    } else if (newAction === 'show-layer' || newAction === 'hide-layer') {
      const targetLayer =
        slide.layers.find((l) => l.id === targetId) ||
        slide.layers.find((l) => l.kind !== 'base') ||
        slide.layers[0];
      targetId = targetLayer?.id;
      targetLabel = targetLayer?.name || 'Layer';
    }

    const actionLabels: Record<TriggerAction, string> = {
      'jump-slide': `Jump to slide ${targetLabel}`,
      'jump-scene': `Jump to scene ${targetLabel}`,
      'next-slide': 'Jump to Next Slide',
      'prev-slide': 'Jump to Previous Slide',
      'show-layer': `Show layer ${targetLabel}`,
      'hide-layer': `Hide layer ${targetLabel}`,
      'change-state': 'Change state of object',
      'set-variable': 'Adjust variable',
      'play-sfx': 'Play Sound Effect (SFX)',
      'complete-course': 'Complete course (SCORM/xAPI)',
    };

    onAddTrigger({
      sourceElementId: sourceId,
      event: newEvent,
      action: newAction,
      targetId,
      description: `${actionLabels[newAction]} when ${newEvent} on ${sourceName}`,
    });
    setShowTriggerForm(false);
  };

  const showTextControls =
    selectedElement &&
    selectedElement.type !== 'image' &&
    selectedElement.type !== 'character' &&
    selectedElement.type !== 'video';

  const showBgColorControl =
    selectedElement && selectedElement.type !== 'character' && selectedElement.type !== 'video';

  const showTextColorControl =
    selectedElement &&
    selectedElement.type !== 'image' &&
    selectedElement.type !== 'character' &&
    selectedElement.type !== 'video' &&
    selectedElement.type !== 'audio';

  const activeSfxMeta = selectedElement?.soundEffect?.sfxId
    ? getSoundEffectMeta(selectedElement.soundEffect.sfxId)
    : undefined;

  const activeEntranceLabel = selectedElement
    ? ENTRANCE_ANIMATIONS.find((a) => a.id === selectedElement.animation.entrance)?.label ?? 'Tanpa'
    : '';
  const activeExitLabel =
    selectedElement?.animation.exit && selectedElement.animation.exit !== 'none'
      ? EXIT_ANIMATIONS.find((x) => x.id === selectedElement.animation.exit)?.shortLabel ?? 'Keluar'
      : '';
  const activeLayerAudioObjects = slide.layers
    .find((l) => l.id === activeLayerId)
    ?.elements.filter((e) => e.type === 'audio') ?? [];
  const totalAudioCount =
    (courseBackgroundMusic?.src ? 1 : 0) +
    (activeScene?.audio?.src ? 1 : 0) +
    (slide.backgroundMusic?.src ? 1 : 0) +
    (slide.audio?.src ? 1 : 0) +
    slide.layers.filter((l) => l.kind !== 'base' && Boolean(l.audio?.src)).length +
    slide.layers.reduce(
      (sum, l) => sum + l.elements.filter((e) => e.type === 'audio' && Boolean(e.src)).length,
      0
    );

  return (
    <aside
      aria-label="Panel Properti, Audio, Interaksi, dan Layer"
      data-testid="right-inspector-panel"
      className="w-[252px] lg:w-[268px] xl:w-[280px] glass-panel rounded-xl flex flex-col shrink-0 min-h-0 overflow-hidden"
    >
      {/* Crisp Compact 4-Tab Navigation Header (Zero Clipping) */}
      <div className="px-2.5 pt-2.5 pb-2 border-b border-slate-200/60 bg-white/45 shrink-0">
        <div
          role="tablist"
          aria-label="Navigasi Panel Kanan"
          className="grid grid-cols-4 gap-0.5 p-1 rounded-xl bg-slate-900/[0.06] border border-white/60"
        >
          {(
            [
              { id: 'properties', label: 'Properti', icon: Sliders, count: null },
              {
                id: 'audio',
                label: 'Audio',
                icon: Volume2,
                count: totalAudioCount > 0 ? totalAudioCount : null,
              },
              {
                id: 'triggers',
                label: 'Aksi',
                icon: Zap,
                count: slide.triggers.length > 0 ? slide.triggers.length : null,
              },
              {
                id: 'layers',
                label: 'Layer',
                icon: Layers,
                count: slide.layers.length > 1 ? slide.layers.length : null,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-0.5 rounded-lg text-[10px] font-semibold leading-none transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-[0_2px_8px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <div className="flex items-center justify-center gap-0.5">
                  <Icon
                    className={`w-3 h-3 shrink-0 ${
                      isActive ? 'text-[#0284C7]' : 'text-slate-400'
                    }`}
                  />
                  {tab.count !== null && (
                    <span
                      className={`text-[9px] font-mono font-bold tabular-nums leading-none ${
                        isActive ? 'text-[#0284C7]' : 'text-slate-500'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </div>
                <span className="tracking-[-0.01em]">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body for Active Tab */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {/* ==================== TAB 1: PROPERTI ==================== */}
        {activeTab === 'properties' && (
          <>
            {selectedElements.length > 1 ? (
              /* MULTI-SELECTION VIEW */
              <div className="divide-y divide-slate-200">
                <div className="px-4 py-3 flex items-center justify-between gap-2 bg-slate-50/50">
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      {selectedElements.length} Objek Dipilih
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Atur perataan atau kelola sekaligus
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {onDuplicateElements && (
                      <button
                        type="button"
                        onClick={() => onDuplicateElements(selectedElements.map((e) => e.id))}
                        title="Duplikat Semua (Ctrl+D)"
                        aria-label="Duplikat semua objek terpilih"
                        className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:text-sky-700 hover:border-sky-300 transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onDeleteElements && (
                      <button
                        type="button"
                        onClick={() => onDeleteElements(selectedElements.map((e) => e.id))}
                        title="Hapus Semua (Delete)"
                        aria-label="Hapus semua objek terpilih"
                        className="p-1.5 rounded-md border border-slate-200 bg-white text-red-600 hover:bg-red-50 hover:border-red-300 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="px-4 py-3.5 space-y-3">
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                      Ratakan Antar-Objek
                    </div>
                    <div className="grid grid-cols-6 gap-1">
                      {(
                        [
                          ['left', AlignStartVertical, 'Rata Kiri'],
                          ['center-x', AlignCenterVertical, 'Tengah Horizontal'],
                          ['right', AlignEndVertical, 'Rata Kanan'],
                          ['top', AlignStartHorizontal, 'Rata Atas'],
                          ['center-y', AlignCenterHorizontal, 'Tengah Vertikal'],
                          ['bottom', AlignEndHorizontal, 'Rata Bawah'],
                        ] as [StageAlignAction, React.ElementType, string][]
                      ).map(([mode, IconComp, titleLbl]) => (
                        <button
                          key={mode}
                          type="button"
                          title={titleLbl}
                          aria-label={titleLbl}
                          onClick={() => {
                            if (!onUpdateElementsBatch) return;
                            onUpdateElementsBatch(computeMultiAlign(selectedElements, mode));
                          }}
                          className="h-8 rounded-md border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors"
                        >
                          <IconComp className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                      Grup Objek
                    </div>
                    {(() => {
                      const activeLayerObj =
                        slide.layers.find((l) => l.id === activeLayerId) ?? slide.layers[0];
                      const selectedIds = selectedElements.map((e) => e.id);
                      const sharedGroup = getSelectionGroupId(
                        activeLayerObj?.elements ?? [],
                        selectedIds
                      );
                      const anyGrouped = selectedElements.some((e) => Boolean(e.groupId));
                      return (
                        <div className="grid grid-cols-2 gap-1.5">
                          {onGroupSelected && (
                            <button
                              type="button"
                              disabled={Boolean(sharedGroup)}
                              onClick={onGroupSelected}
                              className="h-8 px-2.5 rounded-md bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <Group className="w-3.5 h-3.5" />
                              <span>Gabung Grup</span>
                            </button>
                          )}
                          {onUngroupSelected && (
                            <button
                              type="button"
                              disabled={!anyGrouped}
                              onClick={onUngroupSelected}
                              className="h-8 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <Ungroup className="w-3.5 h-3.5" />
                              <span>Pisahkan</span>
                            </button>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {onUpdateElementsBatch && (
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                        Animasi Masuk Serentak
                      </div>
                      <select
                        aria-label="Terapkan animasi ke semua objek terpilih"
                        defaultValue=""
                        onChange={(e) => {
                          const entrance = e.target.value as AnimationType;
                          if (!entrance) return;
                          const patches: Record<string, Partial<CanvasElement>> = {};
                          for (const item of selectedElements) {
                            patches[item.id] = {
                              animation: {
                                ...item.animation,
                                entrance,
                              },
                            };
                          }
                          onUpdateElementsBatch(patches);
                          e.target.value = '';
                        }}
                        className="w-full h-8 px-2 rounded-md border border-slate-200 bg-white text-xs text-slate-800"
                      >
                        <option value="">Terapkan animasi ke semua ({selectedElements.length})...</option>
                        {ENTRANCE_ANIMATIONS.map((anim) => (
                          <option key={anim.id} value={anim.id}>
                            {anim.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                      Distribusi Jarak
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        disabled={selectedElements.length < 3}
                        onClick={() => {
                          if (!onUpdateElementsBatch) return;
                          onUpdateElementsBatch(
                            computeMultiDistribute(selectedElements, 'horizontal')
                          );
                        }}
                        className="py-1.5 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 disabled:opacity-40 transition-colors"
                      >
                        Sejajar Horizontal
                      </button>
                      <button
                        type="button"
                        disabled={selectedElements.length < 3}
                        onClick={() => {
                          if (!onUpdateElementsBatch) return;
                          onUpdateElementsBatch(
                            computeMultiDistribute(selectedElements, 'vertical')
                          );
                        }}
                        className="py-1.5 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 disabled:opacity-40 transition-colors"
                      >
                        Sejajar Vertikal
                      </button>
                    </div>
                    {selectedElements.length < 3 && (
                      <p className="text-[11px] text-slate-400 mt-1.5">
                        Pilih minimal 3 objek untuk merapikan jarak spasi otomatis.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : selectedElement ? (
              /* SINGLE OBJECT INSPECTOR */
              <div>
                {/* Compact Object Identity Bar */}
                <div className="px-4 py-3 border-b border-slate-200 space-y-2 bg-slate-50/40">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0 text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-800">
                        {ELEMENT_TYPE_LABELS[selectedElement.type]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums truncate">
                        {Math.round(selectedElement.width)}×{Math.round(selectedElement.height)}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {onCopyStyle && (
                        <button
                          type="button"
                          onClick={() => onCopyStyle(selectedElement.id)}
                          title="Salin Gaya (Format Painter)"
                          aria-label={`Salin gaya ${selectedElement.name}`}
                          className={`p-1.5 rounded-md transition-colors ${
                            isFormatPainterActive
                              ? 'bg-amber-100 text-amber-800'
                              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                          }`}
                        >
                          <Paintbrush className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onCopyAnimation && (
                        <button
                          type="button"
                          onClick={() => onCopyAnimation(selectedElement.id)}
                          title="Salin Animasi (Animation Painter)"
                          aria-label={`Salin animasi ${selectedElement.name}`}
                          className={`p-1.5 rounded-md transition-colors ${
                            isAnimationPainterActive
                              ? 'bg-violet-100 text-violet-800'
                              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onDuplicateElement && (
                        <button
                          type="button"
                          onClick={() => onDuplicateElement(selectedElement.id)}
                          title="Duplikat (Ctrl+D)"
                          aria-label={`Duplikat ${selectedElement.name}`}
                          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteElement(selectedElement.id)}
                        title="Hapus Objek (Delete)"
                        aria-label={`Hapus ${selectedElement.name}`}
                        className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      aria-label="Nama Objek"
                      value={selectedElement.name}
                      onChange={(e) =>
                        onUpdateElement(selectedElement.id, { name: e.target.value })
                      }
                      placeholder="Nama objek..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-[#0078B8] transition-colors"
                    />
                    {onApplyCopiedStyle && hasCopiedStyle && !isFormatPainterActive && (
                      <button
                        type="button"
                        onClick={() => onApplyCopiedStyle(selectedElement.id)}
                        className="px-2 py-1.5 rounded-md bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-semibold shrink-0 transition-colors"
                      >
                        Tempel Gaya
                      </button>
                    )}
                  </div>
                </div>

                {/* SECTION A: KONTEN & PENGATURAN KHUSUS TIPE OBJEK */}
                <InspectorSection
                  title={
                    selectedElement.type === 'image'
                      ? 'Gambar'
                      : selectedElement.type === 'shape'
                      ? 'Bentuk & Teks'
                      : selectedElement.type === 'button'
                      ? 'Tombol & Teks'
                      : selectedElement.type === 'character'
                      ? 'Karakter'
                      : selectedElement.type === 'video'
                      ? 'Video'
                      : selectedElement.type === 'audio'
                      ? 'Objek Audio'
                      : selectedElement.type === 'marker'
                      ? 'Pop-up Marker'
                      : selectedElement.type === 'slider'
                      ? 'Pengaturan Slider'
                      : selectedElement.type === 'input-field'
                      ? 'Pengaturan Input'
                      : 'Teks & Tipografi'
                  }
                  open={openSections.content}
                  onToggle={() => toggleSection('content')}
                >
                  {/* IMAGE CONTROLS */}
                  {selectedElement.type === 'image' && (
                    <div className="space-y-3">
                      {selectedElement.src?.startsWith('data:image/svg+xml') && onOpenIconLibrary && (
                        <div className="rounded-lg border border-sky-200 bg-sky-50/60 p-2.5 space-y-2">
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-[#0078B8]">
                            Ikon Vektor Warna (Studio Flaticon)
                          </div>
                          <button
                            type="button"
                            onClick={onOpenIconLibrary}
                            className="w-full py-2 px-3 rounded-md bg-gradient-to-r from-[#0078B8] to-sky-600 hover:from-[#0369A1] hover:to-sky-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Edit Warna / Ganti Ikon</span>
                          </button>
                        </div>
                      )}
                      <div className="grid grid-cols-1 gap-1.5">
                        <label className="w-full py-2 px-3 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Ganti Foto (Posisi Utuh)</span>
                          <input
                            type="file"
                            accept="image/*"
                            aria-label="Ganti gambar objek ini"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                if (typeof reader.result === 'string') {
                                  onUpdateElement(selectedElement.id, {
                                    src: reader.result,
                                    alt: file.name,
                                  });
                                }
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                      </div>

                      {/* Deskripsi Alt Text (WCAG 2.1) */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-600 block">
                          Teks Alternatif / Alt Text (Aksesibilitas WCAG)
                        </label>
                        <input
                          type="text"
                          aria-label="Deskripsi Alt Text gambar"
                          value={selectedElement.alt ?? ''}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, { alt: e.target.value })
                          }
                          placeholder="Jelaskan isi gambar untuk pembaca layar..."
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
                        />
                      </div>

                      <div>
                        <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                          Mode Tampilan
                        </div>
                        <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-slate-100">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateElement(selectedElement.id, {
                                imageFit: 'contain',
                                imageMask: 'none',
                                imageCropZoom: 1,
                              })
                            }
                            className={`py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                              (selectedElement.imageFit ?? 'contain') === 'contain' &&
                              (selectedElement.imageMask ?? 'none') === 'none'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Fit Utuh
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateElement(selectedElement.id, { imageFit: 'cover' })
                            }
                            className={`py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                              selectedElement.imageFit === 'cover' ||
                              (selectedElement.imageMask ?? 'none') !== 'none'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Penuhi (Crop)
                          </button>
                        </div>
                      </div>

                      {/* Image Masking / Frame Shape */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-medium text-slate-500">
                            Bingkai / Masking Foto
                          </span>
                          {(selectedElement.imageMask && selectedElement.imageMask !== 'none') ||
                          (selectedElement.imageCropZoom ?? 1) > 1 ? (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateElement(selectedElement.id, {
                                  imageMask: 'none',
                                  imageCropX: 50,
                                  imageCropY: 50,
                                  imageCropZoom: 1,
                                })
                              }
                              className="text-[10px] font-medium text-[#0078B8] hover:underline"
                            >
                              Reset
                            </button>
                          ) : null}
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          {IMAGE_MASK_PRESETS.map((preset) => {
                            const active = (selectedElement.imageMask ?? 'none') === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() =>
                                  onUpdateElement(selectedElement.id, {
                                    imageMask: preset.id,
                                    ...(preset.id !== 'none' ? { imageFit: 'cover' } : {}),
                                  })
                                }
                                className={`py-1 px-1.5 rounded-md border text-[11px] font-medium truncate transition-colors ${
                                  active
                                    ? 'bg-sky-50 border-[#0078B8] text-[#0078B8] font-semibold'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                              >
                                {preset.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Crop Zoom */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-500 font-medium">Zoom Crop</span>
                          <span className="font-mono text-slate-700 tabular-nums">
                            {(selectedElement.imageCropZoom ?? 1).toFixed(2)}x
                          </span>
                        </div>
                        <input
                          type="range"
                          aria-label="Zoom crop foto"
                          min={1}
                          max={2.5}
                          step={0.05}
                          value={selectedElement.imageCropZoom ?? 1}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, {
                              imageCropZoom: Number(e.target.value),
                              imageFit: 'cover',
                            })
                          }
                          className="w-full accent-[#0078B8] h-1.5 cursor-pointer"
                        />
                        <p className="text-[10px] text-slate-400">
                          Klik 2× foto di kanvas untuk geser fokus crop langsung.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* BUTTON STYLE CONTROLS */}
                  {selectedElement.type === 'button' && (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-slate-100">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateElement(selectedElement.id, { buttonStyle: 'flat' })
                          }
                          className={`py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                            (selectedElement.buttonStyle ?? 'flat') === 'flat'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Datar (Flat)
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateElement(selectedElement.id, {
                              buttonStyle: '3d',
                              borderRadius: Math.max(8, selectedElement.borderRadius ?? 10),
                            })
                          }
                          className={`py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                            selectedElement.buttonStyle === '3d'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          3D Timbul
                        </button>
                      </div>
                      <label className="flex items-center justify-between gap-2 text-xs text-slate-700 cursor-pointer">
                        <span>Efek berdenyut (ajak klik)</span>
                        <input
                          type="checkbox"
                          checked={selectedElement.animation.emphasis === 'pulse'}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, {
                              animation: {
                                ...selectedElement.animation,
                                emphasis: e.target.checked ? 'pulse' : 'none',
                              },
                            })
                          }
                          className="accent-[#0078B8] w-4 h-4"
                        />
                      </label>

                      {/* 10 Tombol 3D Kekinian */}
                      <div className="space-y-1.5 pt-1 border-t border-slate-100">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          10 Gaya Tombol 3D Modern
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {MODERN_3D_BUTTON_PRESETS.map((preset) => {
                            const active = selectedElement.buttonPresetId === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() =>
                                  onUpdateElement(
                                    selectedElement.id,
                                    buildElementPatchFromButtonPreset(
                                      preset,
                                      Boolean(selectedElement.text?.trim())
                                    )
                                  )
                                }
                                title={preset.label}
                                className={`h-7 px-2 text-[10px] font-bold truncate transition-all ${
                                  active ? 'ring-2 ring-[#0284C7] ring-offset-1' : 'hover:opacity-95'
                                }`}
                                style={{
                                  background: preset.backgroundGradient || preset.bgColor,
                                  color: preset.textColor,
                                  borderRadius: Math.min(12, preset.borderRadius),
                                  border:
                                    preset.borderWidth && preset.borderWidth > 0
                                      ? `${preset.borderWidth}px solid ${preset.borderColor || 'transparent'}`
                                      : undefined,
                                  boxShadow: preset.boxShadow,
                                }}
                              >
                                {preset.shortLabel}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-1 border-t border-slate-100 text-[10.5px] text-slate-500 leading-snug">
                        Tip: Untuk ikon kursor tangan &amp; panah klik warna-warni, buka <strong className="text-slate-700">Button → Kursor &amp; Klik (16)</strong> di Ribbon atas.
                      </div>
                    </div>
                  )}

                  {/* VECTOR ICON CONTROLS (1,600+ Built-in SVG Icons) */}
                  {selectedElement.type === 'shape' && selectedElement.iconName && (
                    <div className="space-y-2.5 rounded-lg border border-indigo-200 bg-indigo-50/40 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
                            Ikon Vektor Bawaan
                          </div>
                          <div className="text-xs font-semibold text-slate-900 truncate">
                            {formatIconDisplayName(selectedElement.iconName)}
                          </div>
                        </div>
                        {onOpenIconLibrary && (
                          <button
                            type="button"
                            onClick={onOpenIconLibrary}
                            className="px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold shrink-0 transition-colors"
                          >
                            Ganti Ikon
                          </button>
                        )}
                      </div>

                      <div>
                        <div className="text-[11px] font-medium text-slate-600 mb-1">
                          Bingkai Lencana Ikon
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {(
                            [
                              { id: 'none', label: 'Polos' },
                              { id: 'circle', label: 'Bulat' },
                              { id: 'rounded', label: 'Lencana' },
                              { id: 'square', label: 'Kotak' },
                            ] as const
                          ).map((shape) => {
                            const active = (selectedElement.iconBgShape ?? 'none') === shape.id;
                            return (
                              <button
                                key={shape.id}
                                type="button"
                                onClick={() =>
                                  onUpdateElement(selectedElement.id, {
                                    iconBgShape: shape.id,
                                    bgColor:
                                      shape.id === 'none'
                                        ? 'transparent'
                                        : selectedElement.bgColor &&
                                          selectedElement.bgColor !== 'transparent'
                                        ? selectedElement.bgColor
                                        : '#E0F2FE',
                                  })
                                }
                                className={`py-1 rounded border text-[10px] font-semibold transition-colors ${
                                  active
                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {shape.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] font-medium text-slate-600 mb-1">
                          Ketebalan Garis Ikon
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {[1.5, 2, 2.5, 3].map((sw) => (
                            <button
                              key={sw}
                              type="button"
                              onClick={() =>
                                onUpdateElement(selectedElement.id, { iconStrokeWidth: sw })
                              }
                              className={`py-1 rounded border text-[10px] font-mono font-semibold transition-colors ${
                                (selectedElement.iconStrokeWidth ?? 2) === sw
                                  ? 'bg-slate-800 border-slate-800 text-white'
                                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {sw}px
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SHAPE CONTROLS (Visual Quick Shapes + Clear 3-Mode Fill/Outline + Click Pointer) */}
                  {selectedElement.type === 'shape' && !selectedElement.iconName && (() => {
                    const curDef = getShapeDefinition(selectedElement.shapeVariant);
                    const hasFill =
                      !curDef.isLine &&
                      (selectedElement.bgOpacity ?? 1) > 0.02 &&
                      Boolean(
                        selectedElement.backgroundGradient ||
                          (selectedElement.bgColor &&
                            selectedElement.bgColor !== 'transparent' &&
                            selectedElement.bgColor !== 'none')
                      );
                    const hasStroke =
                      Boolean(selectedElement.borderColor) &&
                      selectedElement.borderColor !== 'transparent' &&
                      (selectedElement.borderWidth ?? (curDef.isLine ? 4 : 2)) > 0;
                    const shapeMode: 'both' | 'fill-only' | 'outline-only' = !hasFill
                      ? 'outline-only'
                      : hasStroke
                      ? 'both'
                      : 'fill-only';
                    const quickShapeIds = [
                      'rectangle',
                      'rounded-rect',
                      'oval',
                      'triangle',
                      'diamond',
                      'arrow-right',
                      'star-5',
                      'callout-speech',
                    ];

                    return (
                      <div className="space-y-2.5">
                        {!curDef.isLine && (
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[11px] font-medium text-slate-500">
                                Gaya Isi & Garis Tepi
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {curDef.label}
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-100">
                              <button
                                type="button"
                                onClick={() => {
                                  const fallbackFill =
                                    selectedElement.bgColor &&
                                    selectedElement.bgColor !== 'transparent' &&
                                    selectedElement.bgColor !== 'none'
                                      ? selectedElement.bgColor
                                      : selectedElement.borderColor || '#0284C7';
                                  onUpdateElement(selectedElement.id, {
                                    bgColor: fallbackFill,
                                    bgOpacity:
                                      (selectedElement.bgOpacity ?? 1) <= 0.05
                                        ? 1
                                        : selectedElement.bgOpacity,
                                    borderColor: selectedElement.borderColor || '#0369A1',
                                    borderWidth: Math.max(2, selectedElement.borderWidth ?? 2),
                                  });
                                }}
                                className={`py-1.5 rounded-md text-[10.5px] font-semibold transition-all ${
                                  shapeMode === 'both'
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                Isi + Garis
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const fallbackFill =
                                    selectedElement.bgColor &&
                                    selectedElement.bgColor !== 'transparent' &&
                                    selectedElement.bgColor !== 'none'
                                      ? selectedElement.bgColor
                                      : selectedElement.borderColor || '#0284C7';
                                  onUpdateElement(selectedElement.id, {
                                    bgColor: fallbackFill,
                                    bgOpacity:
                                      (selectedElement.bgOpacity ?? 1) <= 0.05
                                        ? 1
                                        : selectedElement.bgOpacity,
                                    borderColor: '',
                                    borderWidth: 0,
                                  });
                                }}
                                className={`py-1.5 rounded-md text-[10.5px] font-semibold transition-all ${
                                  shapeMode === 'fill-only'
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                Isi Saja
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateElement(selectedElement.id, {
                                    bgColor: 'transparent',
                                    backgroundGradient: '',
                                    borderColor: selectedElement.borderColor || '#0284C7',
                                    borderWidth: Math.max(2, selectedElement.borderWidth ?? 3),
                                  })
                                }
                                className={`py-1.5 rounded-md text-[10.5px] font-semibold transition-all ${
                                  shapeMode === 'outline-only'
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                Garis Saja
                              </button>
                            </div>
                          </div>
                        )}

                        {!selectedElement.shapeVariant?.startsWith('click-pointer-') && (
                          <div>
                            <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                              Bentuk Populer (1 Klik)
                            </div>
                            <div className="grid grid-cols-4 gap-1">
                              {quickShapeIds.map((qId) => {
                                const def = getShapeDefinition(qId);
                                const active = (selectedElement.shapeVariant ?? 'rectangle') === def.id;
                                const svgInner = buildShapeSvgMarkup(
                                  def.id,
                                  active ? '#BAE6FD' : '#E2E8F0',
                                  active ? '#0284C7' : '#475569',
                                  4,
                                  true
                                );
                                return (
                                  <button
                                    key={def.id}
                                    type="button"
                                    title={def.label}
                                    onClick={() =>
                                      onUpdateElement(selectedElement.id, {
                                        shapeVariant: def.id,
                                        name: def.label,
                                      })
                                    }
                                    className={`h-8 rounded-md border flex items-center justify-center transition-colors ${
                                      active
                                        ? 'bg-sky-50 border-[#0078B8] ring-1 ring-[#0078B8]/30'
                                        : 'bg-white border-slate-200 hover:bg-slate-50'
                                    }`}
                                  >
                                    <svg
                                      viewBox="0 0 100 100"
                                      className="w-4.5 h-4.5"
                                      dangerouslySetInnerHTML={{ __html: svgInner }}
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {selectedElement.shapeVariant?.startsWith('click-pointer-') && (
                          <div className="space-y-2 pt-1 border-t border-slate-100">
                            <div className="text-[11px] font-medium text-slate-500">
                              Model & Arah Panah Klik
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                              {MODERN_CLICK_POINTER_VARIANTS.map((v) => (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() =>
                                    onUpdateElement(selectedElement.id, {
                                      shapeVariant: v.id,
                                      width: v.id === 'click-pointer-cursor' ? 84 : 116,
                                      height: v.id === 'click-pointer-cursor' ? 84 : 56,
                                    })
                                  }
                                  className={`py-1.5 px-2 rounded-md border text-[11px] font-medium transition-colors ${
                                    selectedElement.shapeVariant === v.id
                                      ? 'bg-sky-50 border-[#0078B8] text-[#0078B8] font-semibold'
                                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  {v.label}
                                </button>
                              ))}
                            </div>
                            <div className="grid grid-cols-4 gap-1">
                              {(
                                [
                                  [0, '→'],
                                  [90, '↓'],
                                  [180, '←'],
                                  [270, '↑'],
                                ] as const
                              ).map(([deg, lbl]) => (
                                <button
                                  key={deg}
                                  type="button"
                                  onClick={() =>
                                    onUpdateElement(selectedElement.id, { rotation: deg })
                                  }
                                  className={`py-1 rounded-md border text-xs font-semibold transition-colors ${
                                    (selectedElement.rotation ?? 0) === deg
                                      ? 'bg-[#0078B8] border-[#0078B8] text-white'
                                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  {lbl}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Semua Jenis Bentuk
                          </label>
                          <select
                            value={selectedElement.shapeVariant ?? 'rectangle'}
                            onChange={(e) => {
                              const nextVariant = e.target.value;
                              const def = SHAPE_CATALOG.find((s) => s.id === nextVariant);
                              onUpdateElement(selectedElement.id, {
                                shapeVariant: nextVariant,
                                name: def ? def.label : selectedElement.name,
                                ...(def?.isLine ? { bgColor: 'transparent', backgroundGradient: '', borderWidth: Math.max(3, selectedElement.borderWidth ?? 4) } : {}),
                              });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
                          >
                            {SHAPE_CATEGORIES.map((cat) => (
                              <optgroup key={cat} label={cat}>
                                {SHAPE_CATALOG.filter((s) => s.category === cat).map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.label}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </div>

                        <label className="flex items-center justify-between gap-2 text-xs text-slate-700 cursor-pointer">
                          <span>Efek berdenyut (petunjuk klik)</span>
                          <input
                            type="checkbox"
                            checked={
                              selectedElement.animation.emphasis === 'pulse' ||
                              selectedElement.animation.emphasis === 'bounce-gentle'
                            }
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, {
                                animation: {
                                  ...selectedElement.animation,
                                  emphasis: e.target.checked ? 'bounce-gentle' : 'none',
                                },
                              })
                            }
                            className="accent-[#0078B8] w-4 h-4"
                          />
                        </label>
                      </div>
                    );
                  })()}

                  {/* CHARACTER CONTROLS */}
                  {selectedElement.type === 'character' && (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">
                          Karakter
                        </label>
                        <select
                          value={getCharacterProfile(selectedElement.characterId).id}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, {
                              characterId: e.target.value as CharacterId,
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800"
                        >
                          {CHARACTER_PROFILES.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({c.role})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Ekspresi
                          </label>
                          <select
                            value={selectedElement.characterExpression ?? 'happy'}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, {
                                characterExpression: e.target.value as CharacterExpression,
                              })
                            }
                            className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800"
                          >
                            {CHARACTER_EXPRESSIONS.map((exp) => (
                              <option key={exp.id} value={exp.id}>
                                {exp.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Pose
                          </label>
                          <select
                            value={selectedElement.characterPose ?? 'greeting'}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, {
                                characterPose: e.target.value as CharacterPose,
                              })
                            }
                            className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800"
                          >
                            {CHARACTER_POSES.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* VIDEO CONTROLS */}
                  {selectedElement.type === 'video' && (() => {
                    const safeVideoPreviewSrc = sanitizeSafeVideoSrc(selectedElement.src);
                    const parsedVid = parseVideoSource(safeVideoPreviewSrc, { autoplay: false });
                    const embedPreviewUrl = getVideoEmbedUrl(safeVideoPreviewSrc, { autoplay: false });
                    const isBlobVideo = Boolean(selectedElement.src?.startsWith('blob:'));
                    return (
                      <div className="space-y-2.5">
                        {safeVideoPreviewSrc && (
                          <div className="space-y-1">
                            <span className="block text-[11px] font-medium text-slate-500">
                              Pratinjau Sumber Video
                            </span>
                            {parsedVid.provider === 'youtube' && parsedVid.videoId ? (
                              <div className="w-full h-32 rounded-md overflow-hidden border border-slate-200">
                                <CustomYouTubePlayer
                                  videoId={parsedVid.videoId}
                                  title={selectedElement.name}
                                  autoplay={selectedElement.videoAutoplay !== false}
                                  borderRadius={6}
                                  interactive={false}
                                  cropTop={selectedElement.videoCropTop}
                                  cropRight={selectedElement.videoCropRight}
                                  cropBottom={selectedElement.videoCropBottom}
                                  cropLeft={selectedElement.videoCropLeft}
                                />
                              </div>
                            ) : parsedVid.provider === 'tiktok' && parsedVid.videoId ? (
                              <div className="w-full h-32 rounded-md overflow-hidden border border-slate-200">
                                <CustomTikTokPlayer
                                  videoId={parsedVid.videoId}
                                  title={selectedElement.name}
                                  autoplay={selectedElement.videoAutoplay !== false}
                                  borderRadius={6}
                                  interactive={false}
                                  cropTop={selectedElement.videoCropTop}
                                  cropRight={selectedElement.videoCropRight}
                                  cropBottom={selectedElement.videoCropBottom}
                                  cropLeft={selectedElement.videoCropLeft}
                                />
                              </div>
                            ) : parsedVid.provider === 'google-drive' ? (
                              <div className="w-full h-24 rounded-md bg-gradient-to-br from-slate-900 to-emerald-950 border border-slate-200 flex flex-col items-center justify-center text-white px-3 text-center">
                                <span className="text-[11px] font-bold truncate max-w-full">
                                  {selectedElement.name}
                                </span>
                                <span className="text-[10px] text-emerald-300 mt-0.5">
                                  Google Drive · Autoplay aktif di Preview &amp; LMS
                                </span>
                              </div>
                            ) : embedPreviewUrl ? (
                              <iframe
                                src={embedPreviewUrl}
                                title={selectedElement.name}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="w-full h-32 rounded-md bg-slate-950 border border-slate-200"
                              />
                            ) : (
                              <video
                                key={`${selectedElement.id}-${safeVideoPreviewSrc}`}
                                src={safeVideoPreviewSrc}
                                controls
                                playsInline
                                muted={Boolean(selectedElement.videoMuted)}
                                className="w-full h-32 rounded-md bg-slate-950 object-contain border border-slate-200"
                              />
                            )}
                          </div>
                        )}
                        {isBlobVideo && (
                          <div className="flex items-start gap-1.5 px-2.5 py-2 rounded-md bg-amber-50 border border-amber-200 text-[10.5px] text-amber-900 leading-snug">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <span>
                              Video di atas 6 MB memakai tautan lokal sementara (tidak ikut tersimpan setelah muat ulang atau ekspor SCORM). Kompres ke MP4 H.264/AAC ≤ 6 MB atau pakai URL video HTTPS.
                            </span>
                          </div>
                        )}
                        <label className="block">
                          <span className="block text-[11px] font-medium text-slate-500 mb-1">
                            Unggah File Video (MP4 H.264/AAC · WebM)
                          </span>
                          <input
                            type="file"
                            accept="video/mp4,video/webm,video/ogg"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              const elId = selectedElement.id;
                              const curCenterX = selectedElement.x + selectedElement.width / 2;
                              const curCenterY = selectedElement.y + selectedElement.height / 2;
                              const applySrcAndFit = (nextSrc: string) => {
                                onUpdateElement(elId, {
                                  src: nextSrc,
                                  name: file.name,
                                  lockAspectRatio: true,
                                });
                                void probeVideoMetadata(nextSrc).then(({ width: natW, height: natH }) => {
                                  if (!natW || !natH) return;
                                  const fitted = computeFittedAspectSize(natW, natH, 540, 380);
                                  const nextX = Math.max(
                                    0,
                                    Math.min(960 - fitted.width, Math.round(curCenterX - fitted.width / 2))
                                  );
                                  const nextY = Math.max(
                                    0,
                                    Math.min(540 - fitted.height, Math.round(curCenterY - fitted.height / 2))
                                  );
                                  onUpdateElement(elId, {
                                    width: fitted.width,
                                    height: fitted.height,
                                    x: nextX,
                                    y: nextY,
                                    lockAspectRatio: true,
                                  });
                                });
                              };
                              if (file.size <= 6 * 1024 * 1024) {
                                const reader = new FileReader();
                                reader.onload = () => {
                                  if (typeof reader.result === 'string') {
                                    applySrcAndFit(reader.result);
                                  }
                                };
                                reader.readAsDataURL(file);
                              } else {
                                const blobUrl = URL.createObjectURL(file);
                                applySrcAndFit(blobUrl);
                              }
                            }}
                            className="w-full text-[11px] file:mr-2 file:px-2.5 file:py-1 file:rounded-md file:border-0 file:bg-[#0078B8] file:text-white file:text-[11px] file:font-semibold"
                          />
                        </label>
                        {safeVideoPreviewSrc && (
                          <button
                            type="button"
                            onClick={() => {
                              const elId = selectedElement.id;
                              const curCenterX = selectedElement.x + selectedElement.width / 2;
                              const curCenterY = selectedElement.y + selectedElement.height / 2;
                              void probeVideoMetadata(safeVideoPreviewSrc).then(({ width: natW, height: natH }) => {
                                if (!natW || !natH) return;
                                const fitted = computeFittedAspectSize(natW, natH, 540, 380);
                                onUpdateElement(elId, {
                                  width: fitted.width,
                                  height: fitted.height,
                                  x: Math.max(0, Math.min(960 - fitted.width, Math.round(curCenterX - fitted.width / 2))),
                                  y: Math.max(0, Math.min(540 - fitted.height, Math.round(curCenterY - fitted.height / 2))),
                                  lockAspectRatio: true,
                                });
                              });
                            }}
                            className="w-full py-1.5 px-2.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 text-[11px] font-semibold text-slate-700 hover:text-[#0078B8] transition-colors"
                          >
                            Sesuaikan ke Rasio Video Asli
                          </button>
                        )}
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Atau URL Video
                          </label>
                          <input
                            type="url"
                            value={
                              selectedElement.src?.startsWith('data:')
                                ? ''
                                : selectedElement.src ?? ''
                            }
                            onChange={(e) => {
                              const safe = sanitizeSafeVideoSrc(e.target.value);
                              const nextSrc = e.target.value ? safe : '';
                              onUpdateElement(selectedElement.id, {
                                src: nextSrc,
                                ...(nextSrc ? { lockAspectRatio: true } : {}),
                              });
                              if (nextSrc) {
                                const elId = selectedElement.id;
                                const curCenterX = selectedElement.x + selectedElement.width / 2;
                                const curCenterY = selectedElement.y + selectedElement.height / 2;
                                void probeVideoMetadata(nextSrc).then(({ width: natW, height: natH }) => {
                                  if (!natW || !natH) return;
                                  const fitted = computeFittedAspectSize(natW, natH, 540, 380);
                                  onUpdateElement(elId, {
                                    width: fitted.width,
                                    height: fitted.height,
                                    x: Math.max(0, Math.min(960 - fitted.width, Math.round(curCenterX - fitted.width / 2))),
                                    y: Math.max(0, Math.min(540 - fitted.height, Math.round(curCenterY - fitted.height / 2))),
                                    lockAspectRatio: true,
                                  });
                                });
                              }
                            }}
                            placeholder="https://.../video-materi.mp4"
                            className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 pt-1">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedElement.videoAutoplay)}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  videoAutoplay: e.target.checked,
                                })
                              }
                              className="accent-[#0078B8]"
                            />
                            <span>Autoplay</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedElement.videoControls !== false}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  videoControls: e.target.checked,
                                })
                              }
                              className="accent-[#0078B8]"
                            />
                            <span>Kontrol</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedElement.videoLoop)}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  videoLoop: e.target.checked,
                                })
                              }
                              className="accent-[#0078B8]"
                            />
                            <span>Loop</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedElement.videoMuted)}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  videoMuted: e.target.checked,
                                })
                              }
                              className="accent-[#0078B8]"
                            />
                            <span>Bisu</span>
                          </label>
                        </div>

                        {/* PEMOTONGAN DURASI VIDEO (VIDEO TRIMMING: MULAI & AKHIR DETIK) */}
                        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-slate-700">
                              Potong Durasi Video (Trim)
                            </span>
                            {((selectedElement.videoTrimStart ?? 0) > 0 ||
                              (selectedElement.videoTrimEnd ?? 0) > 0) && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateElement(selectedElement.id, {
                                    videoTrimStart: undefined,
                                    videoTrimEnd: undefined,
                                  })
                                }
                                className="text-[10px] font-semibold text-[#0078B8] hover:underline"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <label className="space-y-1">
                              <span className="text-[10px] text-slate-500 block">
                                Mulai (detik)
                              </span>
                              <input
                                type="number"
                                min={0}
                                step={0.5}
                                aria-label="Waktu mulai potong video"
                                value={selectedElement.videoTrimStart ?? 0}
                                onChange={(e) =>
                                  onUpdateElement(selectedElement.id, {
                                    videoTrimStart: Math.max(0, Number(e.target.value) || 0),
                                  })
                                }
                                className="w-full h-7 px-2 rounded border border-slate-200 bg-white font-mono text-[11px] text-slate-800"
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="text-[10px] text-slate-500 block">
                                Akhir (detik, 0 = penuh)
                              </span>
                              <input
                                type="number"
                                min={0}
                                step={0.5}
                                aria-label="Waktu akhir potong video"
                                value={selectedElement.videoTrimEnd ?? 0}
                                onChange={(e) => {
                                  const v = Math.max(0, Number(e.target.value) || 0);
                                  onUpdateElement(selectedElement.id, {
                                    videoTrimEnd: v > 0 ? v : undefined,
                                  });
                                }}
                                className="w-full h-7 px-2 rounded border border-slate-200 bg-white font-mono text-[11px] text-slate-800"
                              />
                            </label>
                          </div>
                          <p className="text-[10px] text-slate-500 leading-snug">
                            Berlaku saat pratinjau, ekspor MP4, dan paket SCORM/HTML5 (MP4 &amp; YouTube).
                          </p>
                        </div>

                        {/* TRUE NON-STRETCHING VIDEO CROP PANEL (MP4, YouTube, TikTok & Google Drive) */}
                        {(() => {
                          const vCrop = normalizeVideoCrop({
                            top: selectedElement.videoCropTop,
                            right: selectedElement.videoCropRight,
                            bottom: selectedElement.videoCropBottom,
                            left: selectedElement.videoCropLeft,
                          });
                          const cropped = hasVideoCrop(vCrop);
                          const updateCrop = (nextPartial: {
                            top?: number;
                            right?: number;
                            bottom?: number;
                            left?: number;
                          }) => {
                            onUpdateElement(
                              selectedElement.id,
                              applyVideoCropUpdate(selectedElement, vCrop, {
                                ...vCrop,
                                ...nextPartial,
                              })
                            );
                          };
                          return (
                            <div className="p-2.5 rounded-lg border border-sky-200/80 bg-sky-50/40 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                                  <Crop className="w-3.5 h-3.5 text-[#0078B8]" />
                                  <span>Pangkas Bingkai Video (Crop)</span>
                                </span>
                                {cropped && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCrop({ top: 0, right: 0, bottom: 0, left: 0 })
                                    }
                                    className="text-[10px] font-semibold text-rose-600 hover:underline"
                                  >
                                    Reset Crop
                                  </button>
                                )}
                              </div>
                              <div className="grid grid-cols-2 gap-1">
                                {[
                                  { label: 'Pangkas Atas 15%', patch: { top: 15 } },
                                  { label: 'Pangkas Bawah 15%', patch: { bottom: 15 } },
                                  { label: 'Pangkas Samping 12%', patch: { left: 12, right: 12 } },
                                  {
                                    label: 'Fokus Tengah',
                                    patch: { top: 12, bottom: 12, left: 10, right: 10 },
                                  },
                                ].map((preset) => (
                                  <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => updateCrop(preset.patch)}
                                    className="px-2 py-1 rounded border border-sky-200 bg-white hover:bg-sky-50 text-[10px] font-semibold text-slate-700 hover:text-[#0078B8] transition-colors"
                                  >
                                    {preset.label}
                                  </button>
                                ))}
                              </div>
                              <div className="grid grid-cols-2 gap-2 pt-0.5">
                                {(
                                  [
                                    ['Atas', 'top', vCrop.top],
                                    ['Bawah', 'bottom', vCrop.bottom],
                                    ['Kiri', 'left', vCrop.left],
                                    ['Kanan', 'right', vCrop.right],
                                  ] as const
                                ).map(([lbl, sideKey, val]) => (
                                  <div key={sideKey}>
                                    <div className="flex items-center justify-between text-[10px] text-slate-600 mb-0.5">
                                      <span>{lbl}</span>
                                      <span className="font-mono font-semibold text-slate-800">{val}%</span>
                                    </div>
                                    <input
                                      type="range"
                                      min={0}
                                      max={65}
                                      step={1}
                                      value={val}
                                      aria-label={`Potong Video ${lbl}`}
                                      onChange={(e) =>
                                        updateCrop({ [sideKey]: Number(e.target.value) })
                                      }
                                      className="w-full accent-[#0078B8] h-1.5 cursor-pointer"
                                    />
                                  </div>
                                ))}
                              </div>
                              <p className="text-[10px] text-slate-500 leading-snug">
                                Pangkas bingkai menjaga rasio asli video tetap proporsional (tidak meregang). Klik <strong className="text-slate-700">Potong Video</strong> di atas video untuk menarik 4 tepi cyan secara langsung.
                              </p>
                            </div>
                          );
                        })()}

                        <p className="text-[10px] text-slate-500 leading-snug">
                          Mendukung MP4 (H.264/AAC), WebM, YouTube, TikTok, dan Google Drive. Crop &amp; autoplay sinkron otomatis ke Preview dan ekspor SCORM/HTML5.
                        </p>
                      </div>
                    );
                  })()}

                  {/* AUDIO OBJECT CONTROLS (MULTI-TRACK OVERLAPPING AUDIO) */}
                  {selectedElement.type === 'audio' && (() => {
                    const safeAudioPreviewSrc = sanitizeSafeAudioSrc(selectedElement.src);
                    const volPct = Math.round(clampVolume(selectedElement.audioVolume ?? 0.9) * 100);
                    return (
                      <div className="space-y-3">
                        {safeAudioPreviewSrc && (
                          <div className="space-y-1">
                            <span className="block text-[11px] font-medium text-slate-500">
                              Pratinjau Objek Audio
                            </span>
                            <audio
                              key={`${selectedElement.id}-${safeAudioPreviewSrc}`}
                              src={safeAudioPreviewSrc}
                              controls
                              className="w-full h-9"
                            />
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-slate-600">Volume Objek</span>
                            <span className="font-mono font-semibold text-slate-800 tabular-nums">
                              {selectedElement.audioMuted ? '0% (Bisu)' : `${volPct}%`}
                            </span>
                          </div>
                          <input
                            type="range"
                            aria-label="Volume objek audio"
                            min={0}
                            max={100}
                            step={5}
                            value={selectedElement.audioMuted ? 0 : volPct}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, {
                                audioMuted: false,
                                audioVolume: clampVolume(Number(e.target.value) / 100),
                              })
                            }
                            className="w-full accent-emerald-600 cursor-pointer h-1.5"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 text-xs text-slate-700">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedElement.audioAutostart !== false}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  audioAutostart: e.target.checked,
                                })
                              }
                              className="accent-emerald-600"
                            />
                            <span>Auto</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedElement.audioLoop)}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  audioLoop: e.target.checked,
                                })
                              }
                              className="accent-emerald-600"
                            />
                            <span>Loop</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedElement.audioMuted)}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  audioMuted: e.target.checked,
                                })
                              }
                              className="accent-emerald-600"
                            />
                            <span>Bisu</span>
                          </label>
                        </div>

                        <label className="block">
                          <span className="block text-[11px] font-medium text-slate-500 mb-1">
                            Ganti File Audio Eksternal (MP3/WAV/OGG)
                          </span>
                          <input
                            type="file"
                            accept="audio/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file || file.size > 4.5 * 1024 * 1024) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                const dataUrl = typeof reader.result === 'string' ? reader.result : '';
                                if (!dataUrl.startsWith('data:audio/')) return;
                                const probe = new Audio(dataUrl);
                                probe.onloadedmetadata = () => {
                                  const dur = Number.isFinite(probe.duration)
                                    ? Number(Math.max(1, probe.duration).toFixed(1))
                                    : selectedElement.duration;
                                  onUpdateElement(selectedElement.id, {
                                    src: dataUrl,
                                    name: file.name,
                                    duration: dur,
                                    audioDurationSeconds: dur,
                                    audioSourceType: 'upload',
                                  });
                                };
                                probe.onerror = () => {
                                  onUpdateElement(selectedElement.id, {
                                    src: dataUrl,
                                    name: file.name,
                                    audioSourceType: 'upload',
                                  });
                                };
                              };
                              reader.readAsDataURL(file);
                            }}
                            className="w-full text-[11px] file:mr-2 file:px-2.5 file:py-1 file:rounded-md file:border-0 file:bg-emerald-600 file:text-white file:text-[11px] file:font-semibold"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => setActiveTab('audio')}
                          className="w-full py-2 px-3 rounded-md border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors"
                        >
                          + Tambah Suara AI / Audio Lain di Tab Audio
                        </button>
                      </div>
                    );
                  })()}

                  {/* MARKER PRO CONTROLS */}
                  {selectedElement.type === 'marker' && (
                    <div className="space-y-3 pb-3 border-b border-slate-100">
                      {/* Icon Picker */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[11px] font-medium text-slate-500">
                            Ikon Pin Marker
                          </span>
                          {(selectedElement.markerIcon ?? 'info') === 'number' && (
                            <input
                              type="text"
                              maxLength={3}
                              value={selectedElement.text ?? '1'}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, { text: e.target.value })
                              }
                              aria-label="Angka atau simbol marker"
                              placeholder="1"
                              className="w-12 px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[11px] font-mono text-center"
                            />
                          )}
                        </div>
                        <div className="grid grid-cols-5 gap-1">
                          {MARKER_ICON_OPTIONS.map((opt) => {
                            const active = (selectedElement.markerIcon ?? 'info') === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                title={opt.label}
                                onClick={() =>
                                  onUpdateElement(selectedElement.id, {
                                    markerIcon: opt.id as MarkerIconType,
                                  })
                                }
                                className={`h-8 rounded-md border flex items-center justify-center transition-colors ${
                                  active
                                    ? 'bg-[#0078B8] border-[#0078B8] text-white'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                              >
                                {opt.id === 'number' ? (
                                  <span className="text-[11px] font-bold font-mono">12</span>
                                ) : (
                                  <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="w-3.5 h-3.5"
                                    dangerouslySetInnerHTML={{ __html: opt.svgInner }}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Pulse & Trigger Row */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <div className="text-[11px] font-medium text-slate-500 mb-1">
                            Efek Pin
                          </div>
                          <div className="grid grid-cols-3 gap-0.5 p-0.5 rounded-md bg-slate-100">
                            {MARKER_PULSE_OPTIONS.map((opt) => {
                              const active = (selectedElement.markerPulse ?? 'pulse') === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() =>
                                    onUpdateElement(selectedElement.id, {
                                      markerPulse: opt.id as MarkerPulseStyle,
                                    })
                                  }
                                  className={`py-1 rounded text-[10px] font-semibold transition-colors ${
                                    active
                                      ? 'bg-white text-slate-900 shadow-xs'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] font-medium text-slate-500 mb-1">
                            Cara Buka
                          </div>
                          <div className="grid grid-cols-2 gap-0.5 p-0.5 rounded-md bg-slate-100">
                            {(
                              [
                                { id: 'click', label: 'Klik' },
                                { id: 'hover', label: 'Hover' },
                              ] as const
                            ).map((mode) => {
                              const active =
                                (selectedElement.markerTrigger ?? 'click') === mode.id;
                              return (
                                <button
                                  key={mode.id}
                                  type="button"
                                  onClick={() =>
                                    onUpdateElement(selectedElement.id, {
                                      markerTrigger: mode.id,
                                    })
                                  }
                                  className={`py-1 rounded text-[10px] font-semibold transition-colors ${
                                    active
                                      ? 'bg-white text-slate-900 shadow-xs'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  {mode.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Card Theme & Visited Toggle */}
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-medium text-slate-500">
                          Gaya Kartu Pop-up
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          {MARKER_THEME_OPTIONS.map((theme) => {
                            const active = (selectedElement.markerCardTheme ?? 'light') === theme.id;
                            return (
                              <button
                                key={theme.id}
                                type="button"
                                onClick={() =>
                                  onUpdateElement(selectedElement.id, {
                                    markerCardTheme: theme.id as MarkerCardTheme,
                                  })
                                }
                                className={`py-1.5 px-1.5 rounded-md border text-[10px] font-semibold transition-colors ${
                                  active
                                    ? 'bg-sky-50 border-[#0078B8] text-[#0078B8]'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                              >
                                {theme.label}
                              </button>
                            );
                          })}
                        </div>
                        <label className="flex items-center gap-2 pt-0.5 text-[11px] text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedElement.markerShowVisited !== false}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, {
                                markerShowVisited: e.target.checked,
                              })
                            }
                            className="accent-[#0078B8]"
                          />
                          <span>Tampilkan tanda ✓ setelah dibuka peserta</span>
                        </label>
                      </div>

                      {/* Popup Content (Title & Body) */}
                      <div className="space-y-1.5 pt-1 border-t border-slate-100">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-medium text-slate-500">
                            Isi Pop-up Marker
                          </span>
                          {(selectedElement.markerPopupOffsetX !== undefined ||
                            selectedElement.markerPopupOffsetY !== undefined) && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateElement(selectedElement.id, {
                                  markerPopupOffsetX: undefined,
                                  markerPopupOffsetY: undefined,
                                })
                              }
                              className="text-[11px] font-medium text-[#0078B8] hover:underline"
                            >
                              Auto Posisi
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={selectedElement.markerTitle ?? ''}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, { markerTitle: e.target.value })
                          }
                          placeholder="Judul pop-up..."
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                        />
                        <textarea
                          rows={2}
                          value={selectedElement.markerBody ?? ''}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, { markerBody: e.target.value })
                          }
                          placeholder="Penjelasan saat marker dibuka..."
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                        />
                      </div>

                      {/* Rich Media: Image & Audio inside Marker */}
                      <div className="space-y-2 pt-1 border-t border-slate-100">
                        <div className="text-[11px] font-medium text-slate-500">
                          Media Tambahan Pop-up
                        </div>

                        {/* Hidden inputs */}
                        <input
                          ref={markerMediaInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') {
                                onUpdateElement(selectedElement.id, {
                                  markerMediaSrc: reader.result,
                                });
                              }
                            };
                            reader.readAsDataURL(file);
                            e.target.value = '';
                          }}
                        />
                        <input
                          ref={markerAudioInputRef}
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') {
                                onUpdateElement(selectedElement.id, {
                                  markerAudioSrc: reader.result,
                                  markerAudioName: file.name,
                                });
                              }
                            };
                            reader.readAsDataURL(file);
                            e.target.value = '';
                          }}
                        />

                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => markerMediaInputRef.current?.click()}
                            className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700"
                          >
                            <ImageIcon className="w-3.5 h-3.5 text-[#0078B8]" />
                            <span>{selectedElement.markerMediaSrc ? 'Ganti Gambar' : '+ Gambar'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => markerAudioInputRef.current?.click()}
                            className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700"
                          >
                            <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{selectedElement.markerAudioSrc ? 'Ganti Audio' : '+ Audio'}</span>
                          </button>
                        </div>

                        {selectedElement.markerMediaSrc && (
                          <div className="relative rounded-md overflow-hidden border border-slate-200 bg-slate-50">
                            <img
                              src={selectedElement.markerMediaSrc}
                              alt="Media pop-up marker"
                              className="w-full h-20 object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateElement(selectedElement.id, { markerMediaSrc: undefined })
                              }
                              aria-label="Hapus gambar pop-up"
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 text-white flex items-center justify-center hover:bg-red-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        )}

                        {selectedElement.markerAudioSrc && (
                          <div className="rounded-md border border-emerald-200 bg-emerald-50/70 p-2 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-medium text-emerald-900 truncate flex items-center gap-1">
                                <Volume2 className="w-3 h-3 shrink-0 text-emerald-600" />
                                <span className="truncate">
                                  {selectedElement.markerAudioName || 'Audio Pop-up'}
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateElement(selectedElement.id, {
                                    markerAudioSrc: undefined,
                                    markerAudioName: undefined,
                                  })
                                }
                                aria-label="Hapus audio pop-up"
                                className="text-slate-400 hover:text-red-600"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <audio
                              controls
                              src={selectedElement.markerAudioSrc}
                              className="w-full h-7"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* HOTSPOT PRO CONTROLS */}
                  {selectedElement.type === 'hotspot' && (() => {
                    const customLayers = slide.layers.filter((l) => l.kind !== 'base');
                    const linkedLayerId = getLinkedShowLayerId(slide.triggers, selectedElement.id);
                    const isInvisible = selectedElement.hotspotInvisible !== false;
                    return (
                      <div className="space-y-3 pb-3 border-b border-slate-100">
                        {/* Invisible Mode Switch */}
                        <div className="rounded-md border border-slate-200 bg-slate-50/70 p-2.5 space-y-1.5">
                          <label className="flex items-center justify-between gap-2 cursor-pointer">
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                              <Crosshair className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Area Tak Terlihat saat Play</span>
                            </span>
                            <input
                              type="checkbox"
                              checked={isInvisible}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  hotspotInvisible: e.target.checked,
                                })
                              }
                              className="accent-emerald-600 w-4 h-4"
                            />
                          </label>
                          <p className="text-[10.5px] leading-snug text-slate-500">
                            {isInvisible
                              ? 'Di Editor tampil sebagai zona radar modern yang jelas, namun 100% bening (tak terlihat) saat peserta memutar modul.'
                              : 'Area hotspot tampil bercahaya dengan efek radar berdenyut saat peserta memutar modul.'}
                          </p>
                        </div>

                        {/* Modern Visual Theme Selector */}
                        <div>
                          <div className="text-[11px] font-medium text-slate-500 mb-1">
                            Gaya Visual Hotspot
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {(
                              [
                                { id: 'radar-cyan', label: 'Radar Cyan', dot: '#06B6D4', bg: '#ECFEFF' },
                                { id: 'glow-emerald', label: 'Glow Emerald', dot: '#10B981', bg: '#ECFDF5' },
                                { id: 'pulse-amber', label: 'Pulse Amber', dot: '#F59E0B', bg: '#FFFBEB' },
                                { id: 'ring-violet', label: 'Ring Violet', dot: '#8B5CF6', bg: '#F5F3FF' },
                              ] as { id: HotspotVisualStyle; label: string; dot: string; bg: string }[]
                            ).map((st) => {
                              const active = (selectedElement.hotspotStyle ?? 'radar-cyan') === st.id;
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() =>
                                    onUpdateElement(selectedElement.id, {
                                      hotspotStyle: st.id,
                                      borderColor: st.dot,
                                    })
                                  }
                                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md border text-[11px] font-semibold transition-all ${
                                    active
                                      ? 'border-[#0078B8] ring-1 ring-sky-200 text-slate-900 shadow-2xs'
                                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                                  }`}
                                  style={{ backgroundColor: active ? st.bg : '#FFFFFF' }}
                                >
                                  <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: st.dot, boxShadow: `0 0 6px ${st.dot}` }}
                                  />
                                  <span className="truncate">{st.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Shape Selector */}
                        <div>
                          <div className="text-[11px] font-medium text-slate-500 mb-1">
                            Bentuk Area Klik
                          </div>
                          <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-slate-100">
                            {HOTSPOT_SHAPE_OPTIONS.map((opt) => {
                              const active = (selectedElement.hotspotShape ?? 'rect') === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() =>
                                    onUpdateElement(selectedElement.id, {
                                      hotspotShape: opt.id as HotspotShape,
                                    })
                                  }
                                  className={`py-1.5 rounded text-[11px] font-semibold transition-colors ${
                                    active
                                      ? 'bg-white text-slate-900 shadow-xs'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 1-Click Link to Slide Layer */}
                        {onLinkElementToLayer && (
                          <div className="space-y-1.5 pt-1 border-t border-slate-100">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-medium text-slate-500">
                                Saat Diklik → Buka Layer
                              </span>
                              {linkedLayerId && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectLayer(linkedLayerId);
                                    setActiveTab('layers');
                                  }}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0078B8] hover:underline"
                                >
                                  <span>Edit Layer</span>
                                  <ExternalLink className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                            <select
                              value={linkedLayerId ?? ''}
                              onChange={(e) =>
                                onLinkElementToLayer(selectedElement.id, e.target.value)
                              }
                              className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
                            >
                              <option value="">— Belum terhubung ke layer —</option>
                              {customLayers.map((l) => (
                                <option key={l.id} value={l.id}>
                                  {l.name}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                onLinkElementToLayer(selectedElement.id, 'create-new')
                              }
                              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md border border-[#0078B8]/40 bg-sky-50/70 hover:bg-sky-100/80 text-[#0078B8] text-[11px] font-semibold transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Buat Layer Baru & Hubungkan Otomatis</span>
                            </button>
                          </div>
                        )}

                        {/* Tooltip & Interaction Feedback */}
                        <div className="space-y-2 pt-1 border-t border-slate-100">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-500 mb-1">
                              Tooltip saat Hover (Opsional)
                            </label>
                            <input
                              type="text"
                              value={selectedElement.hotspotTooltip ?? ''}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  hotspotTooltip: e.target.value,
                                })
                              }
                              placeholder="Misal: Klik untuk melihat detail..."
                              className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={selectedElement.hotspotShowHandCursor !== false}
                                onChange={(e) =>
                                  onUpdateElement(selectedElement.id, {
                                    hotspotShowHandCursor: e.target.checked,
                                  })
                                }
                                className="accent-[#0078B8]"
                              />
                              <span>Tampilkan kursor tangan saat diarahkan</span>
                            </label>
                            <label className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={selectedElement.hotspotClickRipple !== false}
                                onChange={(e) =>
                                  onUpdateElement(selectedElement.id, {
                                    hotspotClickRipple: e.target.checked,
                                  })
                                }
                                className="accent-[#0078B8]"
                              />
                              <span>Efek riak (ripple) halus saat diklik</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* SLIDER CONTROLS (INTERACTIVE DIAGNOSTIC & LIVE VARIABLE WIDGET) */}
                  {selectedElement.type === 'slider' && (() => {
                    const activeVar =
                      selectedElement.variableName ?? variableNames[0] ?? 'tingkatRisiko';
                    const activeUnit = selectedElement.sliderUnit ?? '%';
                    const activeTrack = selectedElement.sliderTrackColor || '#0078B8';
                    return (
                      <div className="space-y-2.5 pb-2.5 border-b border-slate-100">
                        <div className="grid grid-cols-3 gap-1.5">
                          <div className="col-span-2">
                            <label className="block text-[11px] font-medium text-slate-500 mb-1">
                              Variabel Terhubung
                            </label>
                            <select
                              value={activeVar}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, { variableName: e.target.value })
                              }
                              className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white font-mono text-xs"
                            >
                              {variableNames.map((v) => (
                                <option key={v} value={v}>
                                  {v}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-500 mb-1">
                              Satuan
                            </label>
                            <input
                              type="text"
                              value={activeUnit}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, { sliderUnit: e.target.value })
                              }
                              placeholder="%, pts"
                              className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-center font-semibold"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 font-mono">
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Min</label>
                            <input
                              type="number"
                              value={selectedElement.sliderMin ?? 0}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  sliderMin: Number(e.target.value),
                                })
                              }
                              className="w-full px-2 py-1 rounded-md border border-slate-200 text-xs tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Max</label>
                            <input
                              type="number"
                              value={selectedElement.sliderMax ?? 100}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  sliderMax: Number(e.target.value),
                                })
                              }
                              className="w-full px-2 py-1 rounded-md border border-slate-200 text-xs tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Step</label>
                            <input
                              type="number"
                              min={1}
                              value={selectedElement.sliderStep ?? 5}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  sliderStep: Math.max(1, Number(e.target.value)),
                                })
                              }
                              className="w-full px-2 py-1 rounded-md border border-slate-200 text-xs tabular-nums"
                            />
                          </div>
                        </div>

                        {/* Track Color */}
                        <div>
                          <div className="text-[10.5px] font-medium text-slate-500 mb-1">
                            Warna Garis Slider
                          </div>
                          <div className="flex items-center gap-1.5">
                            {['#0078B8', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'].map(
                              (hex) => (
                                <button
                                  key={hex}
                                  type="button"
                                  onClick={() =>
                                    onUpdateElement(selectedElement.id, { sliderTrackColor: hex })
                                  }
                                  className={`w-5 h-5 rounded-full border transition-transform hover:scale-110 ${
                                    activeTrack.toLowerCase() === hex.toLowerCase()
                                      ? 'ring-2 ring-offset-1 ring-slate-800 border-white'
                                      : 'border-slate-300'
                                  }`}
                                  style={{ backgroundColor: hex }}
                                />
                              )
                            )}
                            <input
                              type="color"
                              value={activeTrack}
                              aria-label="Pilih warna custom slider"
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  sliderTrackColor: e.target.value,
                                })
                              }
                              className="w-6 h-6 rounded border border-slate-200 cursor-pointer p-0.5 bg-white"
                            />
                          </div>
                        </div>

                        {/* Status Zone Labels */}
                        <div>
                          <div className="text-[10.5px] font-medium text-slate-500 mb-1">
                            Label Status Zona (Rendah · Sedang · Tinggi)
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            <input
                              type="text"
                              value={selectedElement.sliderLowLabel ?? 'Rendah'}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  sliderLowLabel: e.target.value,
                                })
                              }
                              placeholder="Rendah"
                              className="px-1.5 py-1 rounded border border-slate-200 bg-white text-[10.5px]"
                            />
                            <input
                              type="text"
                              value={selectedElement.sliderMidLabel ?? 'Sedang'}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  sliderMidLabel: e.target.value,
                                })
                              }
                              placeholder="Sedang"
                              className="px-1.5 py-1 rounded border border-slate-200 bg-white text-[10.5px]"
                            />
                            <input
                              type="text"
                              value={selectedElement.sliderHighLabel ?? 'Tinggi'}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  sliderHighLabel: e.target.value,
                                })
                              }
                              placeholder="Tinggi"
                              className="px-1.5 py-1 rounded border border-slate-200 bg-white text-[10.5px]"
                            />
                          </div>
                        </div>

                        {onInsertSmartCompanionText && (
                          <button
                            type="button"
                            onClick={() =>
                              onInsertSmartCompanionText(
                                `Teks Live ${activeVar}`,
                                `${selectedElement.text || 'Skor Anda'}: %${activeVar}%${activeUnit}`,
                                {
                                  x: selectedElement.x,
                                  y: selectedElement.y,
                                  width: selectedElement.width,
                                  height: selectedElement.height,
                                }
                              )
                            }
                            className="w-full py-1.5 px-2.5 rounded-md border border-[#0078B8]/40 bg-sky-50 hover:bg-sky-100 text-[#0078B8] text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Sisipkan Teks Nilai Live (%{activeVar}%)</span>
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  {/* INPUT FIELD CONTROLS (PERSONALIZATION + AUTO-CHECK VALIDATION) */}
                  {selectedElement.type === 'input-field' && (() => {
                    const activeVar =
                      selectedElement.variableName ?? variableNames[0] ?? 'namaPeserta';
                    return (
                      <div className="space-y-2.5 pb-2.5 border-b border-slate-100">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Simpan Jawaban ke Variabel
                          </label>
                          <select
                            value={activeVar}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, { variableName: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white font-mono text-xs"
                          >
                            {variableNames.map((v) => (
                              <option key={v} value={v}>
                                {v}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Label Kolom / Instruksi
                          </label>
                          <input
                            type="text"
                            value={selectedElement.inputLabel ?? ''}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, { inputLabel: e.target.value })
                            }
                            placeholder="Misal: Nama Lengkap / Jawaban Singkat..."
                            className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Placeholder Input
                          </label>
                          <input
                            type="text"
                            value={selectedElement.placeholder ?? ''}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, { placeholder: e.target.value })
                            }
                            placeholder="Ketik jawaban Anda..."
                            className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                          />
                        </div>

                        {/* Optional Expected Answer Auto-Check */}
                        <div className="p-2 rounded-md border border-emerald-200/80 bg-emerald-50/40 space-y-1.5">
                          <label className="block text-[10.5px] font-bold text-emerald-800">
                            Kunci Jawaban Auto-Cek (Opsional)
                          </label>
                          <input
                            type="text"
                            value={selectedElement.inputExpectedAnswer ?? ''}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, {
                                inputExpectedAnswer: e.target.value,
                              })
                            }
                            placeholder="Kosongkan jika bebas (misal: nama peserta)"
                            className="w-full px-2 py-1 rounded border border-emerald-200 bg-white text-xs"
                          />
                          {Boolean(selectedElement.inputExpectedAnswer?.trim()) && (
                            <div className="grid grid-cols-1 gap-1 pt-0.5">
                              <input
                                type="text"
                                value={selectedElement.inputFeedbackCorrect ?? 'Tepat sekali! Jawaban benar.'}
                                onChange={(e) =>
                                  onUpdateElement(selectedElement.id, {
                                    inputFeedbackCorrect: e.target.value,
                                  })
                                }
                                placeholder="Pesan jika benar..."
                                className="w-full px-2 py-1 rounded border border-emerald-200 bg-white text-[11px] text-emerald-800"
                              />
                              <input
                                type="text"
                                value={selectedElement.inputFeedbackIncorrect ?? 'Belum tepat, coba periksa kembali.'}
                                onChange={(e) =>
                                  onUpdateElement(selectedElement.id, {
                                    inputFeedbackIncorrect: e.target.value,
                                  })
                                }
                                placeholder="Pesan jika salah..."
                                className="w-full px-2 py-1 rounded border border-rose-200 bg-white text-[11px] text-rose-700"
                              />
                            </div>
                          )}
                        </div>

                        {onInsertSmartCompanionText && (
                          <button
                            type="button"
                            onClick={() =>
                              onInsertSmartCompanionText(
                                `Sapaan %${activeVar}%`,
                                `Halo, %${activeVar}%! Selamat belajar.`,
                                {
                                  x: selectedElement.x,
                                  y: selectedElement.y,
                                  width: selectedElement.width,
                                  height: selectedElement.height,
                                }
                              )
                            }
                            className="w-full py-1.5 px-2.5 rounded-md border border-[#0078B8]/40 bg-sky-50 hover:bg-sky-100 text-[#0078B8] text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Sisipkan Sapaan Otomatis (Halo, %{activeVar}%!)</span>
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  {/* TEXT & TYPOGRAPHY CONTROLS */}
                  {showTextControls && (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">
                          {selectedElement.type === 'marker'
                            ? 'Ikon / Label Pin'
                            : selectedElement.type === 'slider'
                            ? 'Label Slider'
                            : 'Konten Teks'}
                        </label>
                        <textarea
                          rows={2}
                          value={selectedElement.text ?? ''}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, { text: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0078B8]"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        <select
                          aria-label="Jenis Font"
                          value={selectedElement.fontFamily ?? 'sans'}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, {
                              fontFamily: e.target.value as CanvasElement['fontFamily'],
                            })
                          }
                          style={{
                            fontFamily:
                              FONT_FAMILY_OPTIONS.find((f) => f.id === (selectedElement.fontFamily ?? 'sans'))
                                ?.css ?? "'DM Sans', sans-serif",
                          }}
                          className="col-span-2 px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800"
                        >
                          {(['Modern Sans', 'Display & Kreatif', 'Editorial Serif', 'Handwriting', 'Monospace'] as const).map(
                            (cat) => (
                              <optgroup key={cat} label={cat}>
                                {FONT_FAMILY_OPTIONS.filter((f) => f.category === cat).map((f) => (
                                  <option key={f.id} value={f.id} style={{ fontFamily: f.css }}>
                                    {f.label}
                                  </option>
                                ))}
                              </optgroup>
                            )
                          )}
                        </select>
                        <input
                          type="number"
                          min={10}
                          max={96}
                          aria-label="Ukuran Font"
                          title="Ukuran Font (px)"
                          value={selectedElement.fontSize ?? 15}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, {
                              fontSize: Math.max(10, Math.min(96, Number(e.target.value) || 15)),
                            })
                          }
                          className="px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-mono tabular-nums text-slate-800"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-slate-100">
                          <button
                            type="button"
                            aria-label="Tebal (Bold)"
                            title="Tebal (Bold)"
                            onClick={() =>
                              onUpdateElement(selectedElement.id, {
                                fontWeight:
                                  selectedElement.fontWeight === 'bold' ? 'normal' : 'bold',
                              })
                            }
                            className={`p-1.5 rounded transition-colors ${
                              selectedElement.fontWeight === 'bold'
                                ? 'bg-white text-slate-950 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <Bold className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Miring (Italic)"
                            title="Miring (Italic)"
                            onClick={() =>
                              onUpdateElement(selectedElement.id, {
                                fontStyle:
                                  selectedElement.fontStyle === 'italic' ? 'normal' : 'italic',
                              })
                            }
                            className={`p-1.5 rounded transition-colors ${
                              selectedElement.fontStyle === 'italic'
                                ? 'bg-white text-slate-950 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <Italic className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Garis Bawah (Underline)"
                            title="Garis Bawah (Underline)"
                            onClick={() =>
                              onUpdateElement(selectedElement.id, {
                                textDecoration:
                                  selectedElement.textDecoration === 'underline'
                                    ? 'none'
                                    : 'underline',
                              })
                            }
                            className={`p-1.5 rounded transition-colors ${
                              selectedElement.textDecoration === 'underline'
                                ? 'bg-white text-slate-950 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <Underline className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-slate-100">
                          {(
                            [
                              ['left', AlignLeft, 'Rata Kiri'],
                              ['center', AlignCenter, 'Rata Tengah'],
                              ['right', AlignRight, 'Rata Kanan'],
                            ] as const
                          ).map(([alignVal, IconComp, titleTxt]) => (
                            <button
                              key={alignVal}
                              type="button"
                              aria-label={titleTxt}
                              title={titleTxt}
                              onClick={() =>
                                onUpdateElement(selectedElement.id, { textAlign: alignVal })
                              }
                              className={`p-1.5 rounded transition-colors ${
                                (selectedElement.textAlign ?? 'left') === alignVal
                                  ? 'bg-white text-slate-950 shadow-2xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              <IconComp className="w-3.5 h-3.5" />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">
                            Baris{' '}
                            <span className="font-mono text-slate-700">
                              {(selectedElement.lineHeight ?? 1.38).toFixed(1)}
                            </span>
                          </label>
                          <input
                            type="range"
                            aria-label="Spasi Baris (Line Height)"
                            min={1}
                            max={2.2}
                            step={0.1}
                            value={selectedElement.lineHeight ?? 1.38}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, {
                                lineHeight: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#0078B8] h-1 cursor-pointer"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">
                            Huruf{' '}
                            <span className="font-mono text-slate-700">
                              {selectedElement.letterSpacing ?? 0}
                            </span>
                          </label>
                          <input
                            type="range"
                            aria-label="Jarak Huruf (Letter Spacing)"
                            min={-1}
                            max={6}
                            step={0.5}
                            value={selectedElement.letterSpacing ?? 0}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, {
                                letterSpacing: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#0078B8] h-1 cursor-pointer"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">
                            Jarak{' '}
                            <span className="font-mono text-slate-700">
                              {selectedElement.padding ?? 4}
                            </span>
                          </label>
                          <input
                            type="range"
                            aria-label="Padding Dalam Teks"
                            min={0}
                            max={32}
                            step={2}
                            value={selectedElement.padding ?? 4}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, {
                                padding: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#0078B8] h-1 cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </InspectorSection>

                {/* SECTION B: TATA LETAK (Figma-Style Clean Numeric Grid + Icon Alignments) */}
                <InspectorSection
                  title="Tata Letak"
                  open={openSections.layout}
                  onToggle={() => toggleSection('layout')}
                  rightSlot={
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateElement(selectedElement.id, {
                          lockAspectRatio: !selectedElement.lockAspectRatio,
                        })
                      }
                      aria-label="Kunci Rasio Aspek"
                      title={
                        selectedElement.lockAspectRatio
                          ? 'Rasio Aspek Terkunci (klik untuk lepas)'
                          : 'Kunci Rasio Aspek'
                      }
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors ${
                        selectedElement.lockAspectRatio
                          ? 'bg-sky-50 text-[#0078B8]'
                          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                      }`}
                    >
                      {selectedElement.lockAspectRatio ? (
                        <Link2 className="w-3 h-3" />
                      ) : (
                        <Unlink2 className="w-3 h-3" />
                      )}
                      <span>Rasio</span>
                    </button>
                  }
                >
                  {/* 2x2 Inline-Prefixed Position & Size Grid */}
                  <div className="grid grid-cols-2 gap-1.5 font-mono">
                    <label className="flex items-center rounded-md border border-slate-200 bg-slate-50/60 focus-within:border-[#0078B8] focus-within:bg-white px-2 py-1">
                      <span className="text-[10px] font-sans font-semibold text-slate-400 w-4 shrink-0">
                        X
                      </span>
                      <input
                        type="number"
                        aria-label="Posisi X"
                        value={Math.round(selectedElement.x)}
                        onChange={(e) =>
                          onUpdateElement(selectedElement.id, { x: Number(e.target.value) })
                        }
                        className="w-full bg-transparent text-xs text-slate-900 tabular-nums focus:outline-none"
                      />
                    </label>
                    <label className="flex items-center rounded-md border border-slate-200 bg-slate-50/60 focus-within:border-[#0078B8] focus-within:bg-white px-2 py-1">
                      <span className="text-[10px] font-sans font-semibold text-slate-400 w-4 shrink-0">
                        Y
                      </span>
                      <input
                        type="number"
                        aria-label="Posisi Y"
                        value={Math.round(selectedElement.y)}
                        onChange={(e) =>
                          onUpdateElement(selectedElement.id, { y: Number(e.target.value) })
                        }
                        className="w-full bg-transparent text-xs text-slate-900 tabular-nums focus:outline-none"
                      />
                    </label>
                    <label className="flex items-center rounded-md border border-slate-200 bg-slate-50/60 focus-within:border-[#0078B8] focus-within:bg-white px-2 py-1">
                      <span className="text-[10px] font-sans font-semibold text-slate-400 w-4 shrink-0">
                        W
                      </span>
                      <input
                        type="number"
                        aria-label="Lebar (W)"
                        value={Math.round(selectedElement.width)}
                        onChange={(e) => {
                          const nextW = Math.max(24, Number(e.target.value) || 24);
                          if (selectedElement.lockAspectRatio) {
                            onUpdateElement(
                              selectedElement.id,
                              computeAspectLockedSize(
                                selectedElement.width,
                                selectedElement.height,
                                nextW,
                                'width',
                                24
                              )
                            );
                          } else {
                            onUpdateElement(selectedElement.id, { width: nextW });
                          }
                        }}
                        className="w-full bg-transparent text-xs text-slate-900 tabular-nums focus:outline-none"
                      />
                    </label>
                    <label className="flex items-center rounded-md border border-slate-200 bg-slate-50/60 focus-within:border-[#0078B8] focus-within:bg-white px-2 py-1">
                      <span className="text-[10px] font-sans font-semibold text-slate-400 w-4 shrink-0">
                        H
                      </span>
                      <input
                        type="number"
                        aria-label="Tinggi (H)"
                        value={Math.round(selectedElement.height)}
                        onChange={(e) => {
                          const nextH = Math.max(24, Number(e.target.value) || 24);
                          if (selectedElement.lockAspectRatio) {
                            onUpdateElement(
                              selectedElement.id,
                              computeAspectLockedSize(
                                selectedElement.width,
                                selectedElement.height,
                                nextH,
                                'height',
                                24
                              )
                            );
                          } else {
                            onUpdateElement(selectedElement.id, { height: nextH });
                          }
                        }}
                        className="w-full bg-transparent text-xs text-slate-900 tabular-nums focus:outline-none"
                      />
                    </label>
                  </div>

                  {/* Rotate + Flip Row */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="flex items-center gap-1">
                      <label className="flex-1 flex items-center rounded-md border border-slate-200 bg-slate-50/60 focus-within:border-[#0078B8] focus-within:bg-white px-2 py-1 font-mono">
                        <span className="text-[10px] font-sans font-semibold text-slate-400 mr-1.5 shrink-0">
                          °
                        </span>
                        <input
                          type="number"
                          aria-label="Rotasi (derajat)"
                          min={-360}
                          max={360}
                          step={15}
                          value={selectedElement.rotation ?? 0}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, {
                              rotation: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full bg-transparent text-xs text-slate-900 tabular-nums focus:outline-none"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateElement(selectedElement.id, {
                            rotation: ((selectedElement.rotation ?? 0) + 90) % 360,
                          })
                        }
                        title="Putar +90°"
                        aria-label="Putar 90 derajat"
                        className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 shrink-0 transition-colors"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateElement(selectedElement.id, {
                          flipX: !selectedElement.flipX,
                        })
                      }
                      className={`px-2 py-1 rounded-md border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                        selectedElement.flipX
                          ? 'bg-sky-50 border-[#0078B8] text-[#0078B8] font-semibold'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <FlipHorizontal2 className="w-3.5 h-3.5" />
                      <span>Cerminkan</span>
                    </button>
                  </div>

                  {/* Clean Vector Alignment Bar */}
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                      Perataan Kanvas
                    </div>
                    <div className="grid grid-cols-6 gap-1">
                      {(
                        [
                          ['left', AlignStartVertical, 'Rata Kiri'],
                          ['center-x', AlignCenterVertical, 'Tengah Horizontal'],
                          ['right', AlignEndVertical, 'Rata Kanan'],
                          ['top', AlignStartHorizontal, 'Rata Atas'],
                          ['center-y', AlignCenterHorizontal, 'Tengah Vertikal'],
                          ['bottom', AlignEndHorizontal, 'Rata Bawah'],
                        ] as [StageAlignAction, React.ElementType, string][]
                      ).map(([align, IconComp, titleLbl]) => (
                        <button
                          key={align}
                          type="button"
                          title={titleLbl}
                          aria-label={titleLbl}
                          onClick={() =>
                            onUpdateElement(
                              selectedElement.id,
                              computeStageAlignment(selectedElement, align)
                            )
                          }
                          className="h-7 rounded-md border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors"
                        >
                          <IconComp className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Z-Order Row */}
                  {onArrangeElement && (
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                        Urutan Tumpukan
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {(
                          [
                            ['front', 'Depan'],
                            ['forward', 'Maju'],
                            ['backward', 'Mundur'],
                            ['back', 'Belakang'],
                          ] as const
                        ).map(([act, lbl]) => (
                          <button
                            key={act}
                            type="button"
                            onClick={() => onArrangeElement(selectedElement.id, act)}
                            className="py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 transition-colors"
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </InspectorSection>

                {/* SECTION C: TAMPILAN & GAYA */}
                <InspectorSection
                  title="Tampilan & Gaya"
                  open={openSections.style}
                  onToggle={() => toggleSection('style')}
                >
                  {/* Smart Color Row (Only shows relevant swatches for selected element type) */}
                  {(showBgColorControl || showTextColorControl) && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        {showBgColorControl && (
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[11px] font-medium text-slate-500">
                                {selectedElement.type === 'shape' ? 'Isi' : 'Latar'}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateElement(selectedElement.id, {
                                    bgColor: 'transparent',
                                    backgroundGradient: '',
                                    ...(selectedElement.type === 'shape' &&
                                    !selectedElement.borderColor
                                      ? { borderColor: '#0284C7', borderWidth: 3 }
                                      : {}),
                                  })
                                }
                                className="text-[10px] font-medium text-slate-400 hover:text-[#0078B8]"
                              >
                                Transparan
                              </button>
                            </div>
                            <div className="flex items-center gap-1">
                              <ColorOpacityPicker
                                ariaLabel="Warna dan Transparansi Latar"
                                color={selectedElement.bgColor || 'transparent'}
                                opacity={
                                  selectedElement.bgColor === 'transparent' ||
                                  selectedElement.bgColor === 'none'
                                    ? 0
                                    : selectedElement.bgOpacity ?? 1
                                }
                                showOpacity
                                separateOpacity
                                displayLabel={
                                  selectedElement.backgroundGradient ? 'Gradasi' : undefined
                                }
                                quickSwatches={courseColorSwatches}
                                onChange={(hex, alpha) => {
                                  onRecordRecentColor?.(hex);
                                  onUpdateElement(selectedElement.id, {
                                    bgColor: hex,
                                    bgOpacity: alpha,
                                    backgroundGradient: '',
                                  });
                                }}
                                onTransparentClick={() =>
                                  onUpdateElement(selectedElement.id, {
                                    bgColor: 'transparent',
                                    bgOpacity: 0,
                                    backgroundGradient: '',
                                    ...(selectedElement.type === 'shape' &&
                                    !selectedElement.borderColor
                                      ? { borderColor: '#0284C7', borderWidth: 3 }
                                      : {}),
                                  })
                                }
                              />
                              <EyedropperButton
                                compact
                                slide={slide}
                                logoSrc={slideMasterLogoSrc}
                                ariaLabel="Pipet ambil warna latar dari kanvas"
                                onPickColor={(hex) => {
                                  onRecordRecentColor?.(hex);
                                  onUpdateElement(selectedElement.id, {
                                    bgColor: hex,
                                    bgOpacity:
                                      (selectedElement.bgOpacity ?? 1) <= 0.01
                                        ? 1
                                        : selectedElement.bgOpacity,
                                    backgroundGradient: '',
                                  });
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {showTextColorControl && (
                          <div>
                            <span className="block text-[11px] font-medium text-slate-500 mb-1">
                              Teks
                            </span>
                            <div className="flex items-center gap-1">
                              <ColorOpacityPicker
                                ariaLabel="Warna dan Transparansi Teks"
                                color={selectedElement.textColor || '#0F172A'}
                                showOpacity
                                separateOpacity={false}
                                quickSwatches={courseColorSwatches}
                                onChange={(nextColor) => {
                                  if (nextColor.startsWith('#')) {
                                    onRecordRecentColor?.(nextColor);
                                  }
                                  onUpdateElement(selectedElement.id, {
                                    textColor: nextColor,
                                  });
                                }}
                              />
                              <EyedropperButton
                                compact
                                slide={slide}
                                logoSrc={slideMasterLogoSrc}
                                ariaLabel="Pipet ambil warna teks dari kanvas"
                                onPickColor={(hex) => {
                                  onRecordRecentColor?.(hex);
                                  onUpdateElement(selectedElement.id, {
                                    textColor: hex,
                                  });
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Theme Swatches + Expandable Quick Palette */}
                      {showBgColorControl && (
                        <div className="space-y-1.5">
                          {courseColorSwatches.length > 0 && (
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1 flex-wrap">
                                {courseColorSwatches.slice(0, 8).map((hex) => (
                                  <button
                                    key={`brand-${hex}`}
                                    type="button"
                                    title={`${hex} (Klik: Latar, Shift+Klik: Teks)`}
                                    onClick={(e) => {
                                      onRecordRecentColor?.(hex);
                                      if (e.shiftKey && showTextColorControl) {
                                        onUpdateElement(selectedElement.id, { textColor: hex });
                                      } else {
                                        onUpdateElement(selectedElement.id, {
                                          bgColor: hex,
                                          bgOpacity:
                                            (selectedElement.bgOpacity ?? 1) <= 0.02
                                              ? 1
                                              : selectedElement.bgOpacity,
                                          backgroundGradient: '',
                                        });
                                      }
                                    }}
                                    className="w-4 h-4 rounded-full border border-slate-300/80 hover:scale-110 transition-transform"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </div>
                              <button
                                type="button"
                                onClick={() => setShowMoreColors((v) => !v)}
                                className="text-[11px] font-medium text-[#0078B8] hover:underline shrink-0"
                              >
                                {showMoreColors ? 'Tutup' : 'Palet'}
                              </button>
                            </div>
                          )}

                          {(showMoreColors || courseColorSwatches.length === 0) && (
                            <div className="space-y-1.5 pt-1">
                              <div className="grid grid-cols-12 gap-1">
                                {ELEMENT_QUICK_COLORS.map((hex) => (
                                  <button
                                    key={hex}
                                    type="button"
                                    onClick={() => {
                                      onRecordRecentColor?.(hex);
                                      onUpdateElement(selectedElement.id, {
                                        bgColor: hex,
                                        bgOpacity:
                                          (selectedElement.bgOpacity ?? 1) <= 0.02
                                            ? 1
                                            : selectedElement.bgOpacity,
                                        backgroundGradient: '',
                                      });
                                    }}
                                    title={hex}
                                    aria-label={`Ubah warna latar objek ke ${hex}`}
                                    className={`w-4 h-4 rounded-xs border transition-transform hover:scale-110 ${
                                      !selectedElement.backgroundGradient &&
                                      (selectedElement.bgOpacity ?? 1) > 0.02 &&
                                      selectedElement.bgColor?.toLowerCase() === hex.toLowerCase()
                                        ? 'ring-2 ring-[#0078B8] border-white'
                                        : 'border-slate-300'
                                    }`}
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </div>
                              <div className="grid grid-cols-6 gap-1">
                                {ELEMENT_GRADIENT_PRESETS.map((grad) => (
                                  <button
                                    key={grad.id}
                                    type="button"
                                    title={`Gradasi: ${grad.label}`}
                                    aria-label={`Terapkan gradasi ${grad.label}`}
                                    onClick={() =>
                                      onUpdateElement(selectedElement.id, {
                                        backgroundGradient: grad.css,
                                        bgColor: grad.fallbackHex,
                                        bgOpacity: 1,
                                      })
                                    }
                                    className={`h-4 rounded-xs border transition-transform hover:scale-105 ${
                                      selectedElement.backgroundGradient === grad.css
                                        ? 'ring-2 ring-[#0078B8] border-white'
                                        : 'border-slate-300'
                                    }`}
                                    style={{ background: grad.css }}
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Overall Object Opacity & Corner Radius (Aligned cleanly — Gambar 11) */}
                  {(() => {
                    const showCornerRadius =
                      selectedElement.type !== 'shape' ||
                      selectedElement.shapeVariant === 'rectangle' ||
                      selectedElement.shapeVariant === 'rounded-rectangle' ||
                      selectedElement.shapeVariant === 'rounded-rect' ||
                      selectedElement.shapeVariant === 'pill' ||
                      selectedElement.shapeVariant === 'flowchart-process' ||
                      !selectedElement.shapeVariant;
                    const maxRadius = Math.max(
                      48,
                      Math.floor(Math.min(selectedElement.width, selectedElement.height) / 2)
                    );
                    const effectiveRadius =
                      selectedElement.borderRadius !== undefined
                        ? Math.min(maxRadius, Math.max(0, selectedElement.borderRadius))
                        : selectedElement.shapeVariant === 'rounded-rect' ||
                          selectedElement.shapeVariant === 'rounded-rectangle'
                        ? 16
                        : selectedElement.shapeVariant === 'pill'
                        ? maxRadius
                        : 0;
                    return (
                      <div className="space-y-2.5 pt-1">
                        <div className={`grid ${showCornerRadius ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5 items-end`}>
                          <div>
                            <div className="flex items-center justify-between text-[11px] mb-1">
                              <span className="text-slate-500 font-medium whitespace-nowrap">Opasitas</span>
                              <span className="font-mono text-slate-700 tabular-nums">
                                {Math.round((selectedElement.opacity ?? 1) * 100)}%
                              </span>
                            </div>
                            <input
                              type="range"
                              aria-label="Transparansi Opacity"
                              min={10}
                              max={100}
                              step={5}
                              value={Math.round((selectedElement.opacity ?? 1) * 100)}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  opacity: Number(e.target.value) / 100,
                                })
                              }
                              className="w-full accent-[#0078B8] h-1.5 cursor-pointer"
                            />
                          </div>
                          {showCornerRadius && (
                            <div>
                              <div className="flex items-center justify-between text-[11px] mb-1">
                                <span className="text-slate-500 font-medium whitespace-nowrap">Sudut</span>
                                <span className="font-mono text-slate-700 tabular-nums">
                                  {effectiveRadius}px
                                </span>
                              </div>
                              <input
                                type="range"
                                aria-label="Sudut Melengkung"
                                min={0}
                                max={maxRadius}
                                step={1}
                                value={effectiveRadius}
                                onChange={(e) =>
                                  onUpdateElement(selectedElement.id, {
                                    borderRadius: Number(e.target.value),
                                  })
                                }
                                className="w-full accent-[#0078B8] h-1.5 cursor-pointer"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Pro PowerPoint-Style Tepian / Shape Outline (Gambar 7: Theme Matrix, Standard, Recent, No Outline, More Colors, Eyedropper, Weight, Sketched, Dashes, Arrows) */}
                  {(() => {
                    const isFlowLine =
                      selectedElement.type === 'shape' &&
                      Boolean(getShapeDefinition(selectedElement.shapeVariant).isLine);
                    const hasValidOutlineColor =
                      Boolean(selectedElement.borderColor) &&
                      selectedElement.borderColor !== 'transparent';
                    const activeBorderWidth = hasValidOutlineColor
                      ? selectedElement.borderWidth ?? (isFlowLine ? 4 : 2)
                      : 0;
                    const activeDash: LineDashStyle = selectedElement.borderStyle ?? 'solid';
                    const activeSketched: LineSketchedStyle = selectedElement.lineSketched ?? 'none';

                    const applyOutlineColor = (hex: string) => {
                      onRecordRecentColor?.(hex);
                      onUpdateElement(selectedElement.id, {
                        borderColor: hex,
                        borderWidth: Math.max(1, selectedElement.borderWidth || (isFlowLine ? 4 : 2)),
                      });
                    };

                    const THEME_OUTLINE_ROWS: string[][] = [
                      ['#FFFFFF', '#000000', '#E7E6E6', '#44546A', '#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5', '#70AD47'],
                      ['#F2F2F2', '#7F7F7F', '#D0CECE', '#D6DCE4', '#D9E1F2', '#FCE4D6', '#EDEDED', '#FFF2CC', '#DDEBF7', '#E2EFDA'],
                      ['#D9D9D9', '#595959', '#AEAAAA', '#ACB9CA', '#B4C6E7', '#F8CBAD', '#DBDBDB', '#FFE699', '#BDD7EE', '#C6E0B4'],
                      ['#BFBFBF', '#3F3F3F', '#757171', '#8497B0', '#8EA9DB', '#F4B084', '#C9C9C9', '#FFD966', '#9BC2E6', '#A9D08E'],
                      ['#A6A6A6', '#262626', '#3A3838', '#333F4F', '#305496', '#C65911', '#7B7B7B', '#BF8F00', '#2F75B5', '#548235'],
                      ['#808080', '#0D0D0D', '#161616', '#222B35', '#203764', '#833C0C', '#525252', '#806000', '#1F4E78', '#375623'],
                    ];
                    const STANDARD_OUTLINE_COLORS = [
                      '#C00000', '#FF0000', '#FFC000', '#FFFF00', '#92D050',
                      '#00B050', '#00B0F0', '#0070C0', '#002060', '#7030A0',
                    ];

                    return (
                      <div className="p-2.5 rounded-lg bg-slate-50/90 border border-slate-200/90 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-700">
                            {isFlowLine ? 'Garis & Flow Outline' : 'Tepian / Garis Tepi (Outline)'}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">
                            {activeBorderWidth > 0 ? `${activeBorderWidth}px` : 'Tanpa'}
                          </span>
                        </div>

                        {/* Theme Colors Matrix (PowerPoint-style Gambar 7) */}
                        <div className="space-y-1">
                          <div className="text-[10px] font-semibold text-slate-500">
                            Theme Colors
                          </div>
                          <div className="space-y-0.5">
                            {THEME_OUTLINE_ROWS.map((row, rIdx) => (
                              <div
                                key={`theme-r-${rIdx}`}
                                className={`grid grid-cols-10 gap-0.5 ${rIdx === 0 ? 'mb-1' : ''}`}
                              >
                                {row.map((hex) => {
                                  const active =
                                    hasValidOutlineColor &&
                                    selectedElement.borderColor?.toLowerCase() === hex.toLowerCase();
                                  return (
                                    <button
                                      key={`${rIdx}-${hex}`}
                                      type="button"
                                      title={hex}
                                      onClick={() => applyOutlineColor(hex)}
                                      className={`h-3.5 w-full rounded-[2px] border transition-transform hover:scale-110 hover:z-10 ${
                                        active
                                          ? 'ring-2 ring-[#0078B8] border-white z-10'
                                          : 'border-slate-300/70'
                                      }`}
                                      style={{ backgroundColor: hex }}
                                    />
                                  );
                                })}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Standard Colors */}
                        <div className="space-y-1">
                          <div className="text-[10px] font-semibold text-slate-500">
                            Standard Colors
                          </div>
                          <div className="grid grid-cols-10 gap-0.5">
                            {STANDARD_OUTLINE_COLORS.map((hex) => {
                              const active =
                                hasValidOutlineColor &&
                                selectedElement.borderColor?.toLowerCase() === hex.toLowerCase();
                              return (
                                <button
                                  key={`std-${hex}`}
                                  type="button"
                                  title={hex}
                                  onClick={() => applyOutlineColor(hex)}
                                  className={`h-3.5 w-full rounded-[2px] border transition-transform hover:scale-110 ${
                                    active
                                      ? 'ring-2 ring-[#0078B8] border-white'
                                      : 'border-slate-300/70'
                                  }`}
                                  style={{ backgroundColor: hex }}
                                />
                              );
                            })}
                          </div>
                        </div>

                        {/* Recent Colors */}
                        {courseColorSwatches.length > 0 && (
                          <div className="space-y-1">
                            <div className="text-[10px] font-semibold text-slate-500">
                              Recent Colors
                            </div>
                            <div className="flex items-center gap-1 flex-wrap">
                              {courseColorSwatches.slice(0, 10).map((hex) => (
                                <button
                                  key={`rec-out-${hex}`}
                                  type="button"
                                  title={hex}
                                  onClick={() => applyOutlineColor(hex)}
                                  className="w-4 h-4 rounded-[2px] border border-slate-300 hover:scale-110 transition-transform"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Quick Outline Actions: No Outline + More Outline Colors + Eyedropper */}
                        <div className="grid grid-cols-3 gap-1 pt-1 border-t border-slate-200/70">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateElement(selectedElement.id, {
                                borderColor: 'transparent',
                                borderWidth: 0,
                              })
                            }
                            className={`h-7 px-1.5 rounded border text-[10px] font-semibold transition-colors ${
                              activeBorderWidth === 0
                                ? 'bg-rose-50 border-rose-300 text-rose-700'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-700'
                            }`}
                          >
                            No Outline
                          </button>
                          <label className="h-7 px-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-[10px] font-semibold text-slate-700 flex items-center justify-center gap-1 cursor-pointer">
                            <span
                              className="w-3 h-3 rounded-full border border-slate-300 shrink-0"
                              style={{
                                backgroundColor: hasValidOutlineColor
                                  ? selectedElement.borderColor
                                  : '#0284C7',
                              }}
                            />
                            <span className="truncate">Warna Lain</span>
                            <input
                              type="color"
                              aria-label="More Outline Colors"
                              value={
                                hasValidOutlineColor && selectedElement.borderColor?.startsWith('#')
                                  ? selectedElement.borderColor.slice(0, 7)
                                  : '#0284C7'
                              }
                              onChange={(e) => applyOutlineColor(e.target.value)}
                              className="sr-only"
                            />
                          </label>
                          <div className="flex items-center justify-center gap-1">
                            <ColorOpacityPicker
                              ariaLabel="Warna dan Transparansi Garis Tepi"
                              color={hasValidOutlineColor ? selectedElement.borderColor! : '#0284C7'}
                              showOpacity
                              separateOpacity={false}
                              compactSwatchOnly
                              quickSwatches={courseColorSwatches}
                              onChange={(nextColor, alpha) => {
                                if (nextColor.startsWith('#')) {
                                  onRecordRecentColor?.(nextColor);
                                }
                                onUpdateElement(selectedElement.id, {
                                  borderColor: alpha <= 0.005 ? 'transparent' : nextColor,
                                  borderWidth:
                                    alpha <= 0.005
                                      ? 0
                                      : Math.max(1, selectedElement.borderWidth || (isFlowLine ? 4 : 2)),
                                });
                              }}
                              onTransparentClick={() =>
                                onUpdateElement(selectedElement.id, {
                                  borderColor: 'transparent',
                                  borderWidth: 0,
                                })
                              }
                            />
                            <EyedropperButton
                              compact
                              slide={slide}
                              logoSrc={slideMasterLogoSrc}
                              ariaLabel="Pipet ambil warna garis tepi dari kanvas"
                              onPickColor={(hex) => applyOutlineColor(hex)}
                            />
                          </div>
                        </div>

                        {/* Weight (Slider + Quick px Chips) */}
                        <div className="space-y-1 pt-1 border-t border-slate-200/70">
                          <div className="flex items-center justify-between text-[10px] text-slate-500">
                            <span className="font-semibold">Weight (Ketebalan)</span>
                            <span className="font-mono font-semibold text-slate-700">
                              {activeBorderWidth}px
                            </span>
                          </div>
                          <input
                            type="range"
                            aria-label="Ketebalan Garis Tepi"
                            min={isFlowLine ? 1 : 0}
                            max={12}
                            step={1}
                            value={activeBorderWidth}
                            onChange={(e) => {
                              const w = Math.max(0, Math.min(12, Number(e.target.value) || 0));
                              onUpdateElement(selectedElement.id, {
                                borderWidth: w,
                                borderColor:
                                  w > 0
                                    ? hasValidOutlineColor
                                      ? selectedElement.borderColor
                                      : '#0284C7'
                                    : 'transparent',
                              });
                            }}
                            className="w-full accent-[#0078B8] h-1.5 cursor-pointer"
                          />
                          <div className="grid grid-cols-5 gap-1">
                            {[1, 2, 4, 6, 8].map((w) => (
                              <button
                                key={`w-${w}`}
                                type="button"
                                onClick={() =>
                                  onUpdateElement(selectedElement.id, {
                                    borderWidth: w,
                                    borderColor: hasValidOutlineColor
                                      ? selectedElement.borderColor
                                      : '#0284C7',
                                  })
                                }
                                className={`py-0.5 rounded border text-[9.5px] font-mono font-semibold transition-colors ${
                                  activeBorderWidth === w
                                    ? 'bg-sky-50 border-[#0078B8] text-[#0078B8]'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                              >
                                {w}px
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Sketched Style (Gambar 7) */}
                        {selectedElement.type === 'shape' && (
                          <div className="space-y-1 pt-1 border-t border-slate-200/70">
                            <span className="block text-[10px] font-semibold text-slate-500">
                              Sketched (Gaya Sketsa)
                            </span>
                            <div className="grid grid-cols-4 gap-1">
                              {LINE_SKETCHED_OPTIONS.map((sk) => {
                                const active = activeSketched === sk.id;
                                return (
                                  <button
                                    key={sk.id}
                                    type="button"
                                    onClick={() =>
                                      onUpdateElement(selectedElement.id, {
                                        lineSketched: sk.id,
                                        ...(activeBorderWidth === 0
                                          ? {
                                              borderColor: hasValidOutlineColor
                                                ? selectedElement.borderColor
                                                : '#0284C7',
                                              borderWidth: 2,
                                            }
                                          : {}),
                                      })
                                    }
                                    className={`py-1 px-1 rounded border text-[9.5px] font-semibold transition-colors truncate ${
                                      active
                                        ? 'bg-sky-50 border-[#0078B8] text-[#0078B8]'
                                        : 'bg-white border-slate-200 text-slate-600 hover:border-sky-300'
                                    }`}
                                  >
                                    {sk.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Dashes / Line Style Selector (All 7 PowerPoint Styles) */}
                        <div className="space-y-1 pt-1 border-t border-slate-200/70">
                          <span className="block text-[10px] font-semibold text-slate-500">
                            Dashes (Pola Garis)
                          </span>
                          <div className="grid grid-cols-4 gap-1">
                            {LINE_DASH_OPTIONS.map((opt) => {
                              const active = activeDash === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  title={opt.label}
                                  onClick={() =>
                                    onUpdateElement(selectedElement.id, {
                                      borderStyle: opt.id,
                                      ...(activeBorderWidth === 0
                                        ? {
                                            borderColor: hasValidOutlineColor
                                              ? selectedElement.borderColor
                                              : '#0284C7',
                                            borderWidth: 2,
                                          }
                                        : {}),
                                    })
                                  }
                                  className={`h-6 px-1.5 rounded border flex items-center justify-center transition-colors ${
                                    active
                                      ? 'bg-sky-50 border-[#0078B8] ring-1 ring-sky-200'
                                      : 'bg-white border-slate-200 hover:border-sky-300'
                                  }`}
                                >
                                  <svg viewBox="0 0 44 8" className="w-full h-2">
                                    <line
                                      x1="2"
                                      y1="4"
                                      x2="42"
                                      y2="4"
                                      stroke={active ? '#0078B8' : '#334155'}
                                      strokeWidth="2.2"
                                      strokeLinecap={opt.id === 'round-dot' ? 'round' : 'butt'}
                                      strokeDasharray={opt.previewDash}
                                    />
                                  </svg>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Arrows (Flow Lines — Quick Presets + Start/End Heads) */}
                        {isFlowLine && (
                          <div className="space-y-1.5 pt-1 border-t border-slate-200/70">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-semibold text-slate-500">
                                Arrows (Ujung Panah)
                              </span>
                              <div className="flex items-center gap-1">
                                {(
                                  [
                                    { label: '—', s: 'none', e: 'none', title: 'Tanpa Panah' },
                                    { label: '→', s: 'none', e: 'triangle', title: 'Panah Kanan' },
                                    { label: '↔', s: 'triangle', e: 'triangle', title: 'Panah Dua Arah' },
                                  ] as { label: string; s: LineArrowHead; e: LineArrowHead; title: string }[]
                                ).map((combo) => (
                                  <button
                                    key={combo.label}
                                    type="button"
                                    title={combo.title}
                                    onClick={() =>
                                      onUpdateElement(selectedElement.id, {
                                        lineStartArrow: combo.s,
                                        lineEndArrow: combo.e,
                                      })
                                    }
                                    className="px-1.5 py-0.5 rounded border border-slate-200 bg-white hover:bg-sky-50 hover:border-[#0078B8] text-[10px] font-bold text-slate-700"
                                  >
                                    {combo.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                                  Ujung Awal
                                </label>
                                <select
                                  value={selectedElement.lineStartArrow ?? 'none'}
                                  onChange={(e) =>
                                    onUpdateElement(selectedElement.id, {
                                      lineStartArrow: e.target.value as LineArrowHead,
                                    })
                                  }
                                  className="w-full px-1.5 py-1 rounded border border-slate-300 bg-white text-[11px]"
                                >
                                  {LINE_ARROW_OPTIONS.map((a) => (
                                    <option key={a.id} value={a.id}>
                                      {a.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                                  Ujung Akhir
                                </label>
                                <select
                                  value={selectedElement.lineEndArrow ?? 'none'}
                                  onChange={(e) =>
                                    onUpdateElement(selectedElement.id, {
                                      lineEndArrow: e.target.value as LineArrowHead,
                                    })
                                  }
                                  className="w-full px-1.5 py-1 rounded border border-slate-300 bg-white text-[11px]"
                                >
                                  {LINE_ARROW_OPTIONS.map((a) => (
                                    <option key={a.id} value={a.id}>
                                      {a.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* PowerPoint-Grade Shape Effects (Preset, Shadow, Reflection, Glow, Soft Edges, Bevel, 3-D Rotation) */}
                  {(selectedElement.type === 'shape' ||
                    selectedElement.type === 'callout' ||
                    selectedElement.type === 'button' ||
                    selectedElement.type === 'text' ||
                    selectedElement.type === 'heading') &&
                    (() => {
                      const curFx: ShapeEffectConfig = selectedElement.shapeEffect ?? {};
                      const updateFx = (patch: Partial<ShapeEffectConfig>) =>
                        onUpdateElement(selectedElement.id, {
                          shapeEffect: { ...curFx, ...patch },
                        });
                      const hasAnyFx = Boolean(
                        (curFx.preset && curFx.preset !== 'none') ||
                          (curFx.shadow && curFx.shadow !== 'none') ||
                          (curFx.reflection && curFx.reflection !== 'none') ||
                          (curFx.glow && curFx.glow !== 'none') ||
                          (curFx.softEdges && curFx.softEdges > 0) ||
                          (curFx.bevel && curFx.bevel !== 'none') ||
                          (curFx.rotation3d && curFx.rotation3d !== 'none')
                      );

                      return (
                        <div className="p-2.5 rounded-lg bg-gradient-to-b from-slate-50 to-white border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-[#0078B8]" />
                              <span>Shape Effects (3D &amp; Efek)</span>
                            </span>
                            {hasAnyFx && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateElement(selectedElement.id, {
                                    shapeEffect: undefined,
                                    shadow: 'none',
                                  })
                                }
                                className="text-[10px] font-semibold text-red-600 hover:underline"
                              >
                                Reset Efek
                              </button>
                            )}
                          </div>

                          {/* Effect Category Pills */}
                          <div className="flex flex-wrap gap-1">
                            {(
                              [
                                ['preset', 'Preset'],
                                ['shadow', 'Shadow'],
                                ['reflection', 'Reflection'],
                                ['glow', 'Glow'],
                                ['soft-edges', 'Soft Edges'],
                                ['bevel', 'Bevel'],
                                ['3d', '3-D Rot'],
                              ] as const
                            ).map(([id, lbl]) => (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setShapeEffectTab(id)}
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                                  shapeEffectTab === id
                                    ? 'bg-[#0078B8] border-[#0078B8] text-white'
                                    : 'bg-white border-slate-200 text-slate-600 hover:border-sky-300 hover:text-slate-900'
                                }`}
                              >
                                {lbl}
                              </button>
                            ))}
                          </div>

                          {/* 1. Presets Visual Grid */}
                          {shapeEffectTab === 'preset' && (
                            <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                              {SHAPE_EFFECT_PRESETS.map((p) => {
                                const active = (curFx.preset ?? 'none') === p.id;
                                const previewFx = resolveShapeEffectStyles(p.config);
                                return (
                                  <button
                                    key={p.id}
                                    type="button"
                                    title={p.label}
                                    onClick={() =>
                                      onUpdateElement(selectedElement.id, {
                                        shapeEffect: {
                                          ...p.config,
                                          preset: p.id,
                                        },
                                      })
                                    }
                                    className={`p-1.5 rounded-lg border flex flex-col items-center gap-1 transition-all ${
                                      active
                                        ? 'border-[#0078B8] bg-sky-50 ring-1 ring-sky-200'
                                        : 'border-slate-200 bg-white hover:border-sky-300'
                                    }`}
                                  >
                                    <div className="w-8 h-6 flex items-center justify-center">
                                      <div
                                        className="w-6 h-4 rounded-xs bg-sky-500 border border-sky-700/40"
                                        style={{
                                          transform: previewFx.transform3dCss,
                                          filter: previewFx.filterCss,
                                          boxShadow: [
                                            previewFx.bevelBoxShadow,
                                            previewFx.boxShadowCss,
                                          ]
                                            .filter(Boolean)
                                            .join(', ') || undefined,
                                        }}
                                      />
                                    </div>
                                    <span className="text-[9px] font-medium text-slate-700 truncate w-full text-center leading-none">
                                      {p.label}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* 2. Shadow */}
                          {shapeEffectTab === 'shadow' && (
                            <div className="space-y-2">
                              <div className="grid grid-cols-3 gap-1">
                                {SHAPE_SHADOW_OPTIONS.map((opt) => {
                                  const active = (curFx.shadow ?? 'none') === opt.id;
                                  return (
                                    <button
                                      key={opt.id}
                                      type="button"
                                      onClick={() => updateFx({ preset: 'none', shadow: opt.id })}
                                      className={`py-1 px-1.5 rounded border text-[10px] font-medium transition-colors ${
                                        active
                                          ? 'bg-sky-50 border-[#0078B8] text-[#0078B8] font-semibold'
                                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* 3. Reflection */}
                          {shapeEffectTab === 'reflection' && (
                            <div className="grid grid-cols-2 gap-1">
                              {SHAPE_REFLECTION_OPTIONS.map((opt) => {
                                const active = (curFx.reflection ?? 'none') === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => updateFx({ preset: 'none', reflection: opt.id })}
                                    className={`py-1.5 px-2 rounded border text-[10.5px] font-medium transition-colors ${
                                      active
                                        ? 'bg-sky-50 border-[#0078B8] text-[#0078B8] font-semibold'
                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* 4. Glow */}
                          {shapeEffectTab === 'glow' && (
                            <div className="space-y-2">
                              <div className="grid grid-cols-4 gap-1">
                                {SHAPE_GLOW_OPTIONS.map((opt) => {
                                  const active = (curFx.glow ?? 'none') === opt.id;
                                  return (
                                    <button
                                      key={opt.id}
                                      type="button"
                                      onClick={() =>
                                        updateFx({
                                          preset: 'none',
                                          glow: opt.id,
                                          glowColor: curFx.glowColor || '#0EA5E9',
                                        })
                                      }
                                      className={`py-1 rounded border text-[10px] font-medium transition-colors ${
                                        active
                                          ? 'bg-sky-50 border-[#0078B8] text-[#0078B8] font-semibold'
                                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10.5px] text-slate-600">Warna Pendar Glow</span>
                                <div className="flex items-center gap-1">
                                  {['#0EA5E9', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899'].map((c) => (
                                    <button
                                      key={c}
                                      type="button"
                                      onClick={() =>
                                        updateFx({
                                          glow: curFx.glow && curFx.glow !== 'none' ? curFx.glow : 'medium',
                                          glowColor: c,
                                        })
                                      }
                                      className="w-4 h-4 rounded-full border border-slate-300"
                                      style={{ backgroundColor: c }}
                                    />
                                  ))}
                                  <input
                                    type="color"
                                    value={curFx.glowColor || '#0EA5E9'}
                                    onChange={(e) =>
                                      updateFx({
                                        glow: curFx.glow && curFx.glow !== 'none' ? curFx.glow : 'medium',
                                        glowColor: e.target.value,
                                      })
                                    }
                                    className="w-5 h-5 rounded border border-slate-300 cursor-pointer"
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          {/* 5. Soft Edges */}
                          {shapeEffectTab === 'soft-edges' && (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[10.5px]">
                                <span className="text-slate-600">Kelembutan Tepi (Feather)</span>
                                <span className="font-mono font-semibold text-slate-700">
                                  {curFx.softEdges ?? 0}px
                                </span>
                              </div>
                              <input
                                type="range"
                                min={0}
                                max={12}
                                step={1}
                                value={curFx.softEdges ?? 0}
                                onChange={(e) =>
                                  updateFx({ preset: 'none', softEdges: Number(e.target.value) })
                                }
                                className="w-full accent-[#0078B8] h-1.5 cursor-pointer"
                              />
                            </div>
                          )}

                          {/* 6. Bevel */}
                          {shapeEffectTab === 'bevel' && (
                            <div className="grid grid-cols-3 gap-1">
                              {SHAPE_BEVEL_OPTIONS.map((opt) => {
                                const active = (curFx.bevel ?? 'none') === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => updateFx({ preset: 'none', bevel: opt.id })}
                                    className={`py-1 px-1.5 rounded border text-[10px] font-medium transition-colors ${
                                      active
                                        ? 'bg-sky-50 border-[#0078B8] text-[#0078B8] font-semibold'
                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* 7. 3-D Rotation */}
                          {shapeEffectTab === '3d' && (
                            <div className="grid grid-cols-2 gap-1">
                              {SHAPE_3D_OPTIONS.map((opt) => {
                                const active = (curFx.rotation3d ?? 'none') === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => updateFx({ preset: 'none', rotation3d: opt.id })}
                                    className={`py-1 px-2 rounded border text-[10px] font-medium transition-colors ${
                                      active
                                        ? 'bg-sky-50 border-[#0078B8] text-[#0078B8] font-semibold'
                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                  {/* Quick Bayangan Row */}
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 mb-1.5">Bayangan Cepat</div>
                    <div className="grid grid-cols-5 gap-0.5 p-0.5 rounded-lg bg-slate-100">
                      {(
                        [
                          ['none', 'Tanpa'],
                          ['soft', 'Halus'],
                          ['medium', 'Sedang'],
                          ['strong', 'Tegas'],
                          ['glow', 'Glow'],
                        ] as [ElementShadowPreset, string][]
                      ).map(([preset, lbl]) => {
                        const curShadow = selectedElement.shadow ?? 'none';
                        const isActive =
                          curShadow === preset ||
                          (preset === 'medium' && curShadow === 'md') ||
                          (preset === 'strong' && curShadow === 'lg');
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() =>
                              onUpdateElement(selectedElement.id, { shadow: preset })
                            }
                            className={`py-1 rounded-md text-[10px] font-medium transition-all ${
                              isActive
                                ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {lbl}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </InspectorSection>

                {/* SECTION D: ANIMASI & TIMING */}
                <InspectorSection
                  title="Animasi & Timing"
                  subtitle={
                    activeExitLabel
                      ? `${activeEntranceLabel} → ${activeExitLabel}`
                      : activeEntranceLabel
                  }
                  open={openSections.animation}
                  onToggle={() => toggleSection('animation')}
                >
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Animasi Masuk
                      </label>
                      <select
                        data-testid="inspector-entrance-select"
                        value={selectedElement.animation.entrance}
                        onChange={(e) =>
                          onUpdateElement(selectedElement.id, {
                            animation: {
                              ...selectedElement.animation,
                              entrance: e.target.value as AnimationType,
                            },
                          })
                        }
                        className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800"
                      >
                        <option value="none">Tanpa Animasi</option>
                        <optgroup label="★ Rekomendasi & Favorit">
                          {getRecommendedMotionItems(
                            ENTRANCE_ANIMATIONS,
                            effectiveMotionPrefs,
                            'entrance',
                            8
                          ).map(({ item, isFavorite }) => (
                            <option key={`rec-ent-${item.id}`} value={item.id}>
                              {isFavorite ? '★ ' : '✦ '}
                              {item.label}
                            </option>
                          ))}
                        </optgroup>
                        {ENTRANCE_ANIMATION_GROUPS.map((grp) => (
                          <optgroup key={grp} label={grp}>
                            {ENTRANCE_ANIMATIONS.filter(
                              (a) => a.group === grp && a.id !== 'none'
                            ).map((anim) => (
                              <option key={anim.id} value={anim.id}>
                                {anim.label}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Emphasis Loop
                      </label>
                      <select
                        data-testid="inspector-emphasis-select"
                        value={selectedElement.animation.emphasis ?? 'none'}
                        onChange={(e) =>
                          onUpdateElement(selectedElement.id, {
                            animation: {
                              ...selectedElement.animation,
                              emphasis: e.target.value as EmphasisAnimationType,
                            },
                          })
                        }
                        className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800"
                      >
                        <option value="none">Tanpa Emphasis</option>
                        <optgroup label="★ Rekomendasi & Favorit">
                          {getRecommendedMotionItems(
                            EMPHASIS_ANIMATIONS,
                            effectiveMotionPrefs,
                            'emphasis',
                            6
                          ).map(({ item, isFavorite }) => (
                            <option key={`rec-emp-${item.id}`} value={item.id}>
                              {isFavorite ? '★ ' : '✦ '}
                              {item.label}
                            </option>
                          ))}
                        </optgroup>
                        {EMPHASIS_ANIMATION_GROUPS.map((grp) => (
                          <optgroup key={grp} label={grp}>
                            {EMPHASIS_ANIMATIONS.filter(
                              (e) => e.group === grp && e.id !== 'none'
                            ).map((emp) => (
                              <option key={emp.id} value={emp.id}>
                                {emp.label}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Animasi Keluar (Out)
                      </label>
                      <select
                        value={selectedElement.animation.exit ?? 'none'}
                        onChange={(e) => {
                          const nextExit = e.target.value as ExitAnimationType;
                          onUpdateElement(selectedElement.id, {
                            animation: {
                              ...selectedElement.animation,
                              exit: nextExit,
                              exitDurationMs: selectedElement.animation.exitDurationMs ?? 420,
                            },
                          });
                          if (nextExit !== 'none' && onReplayExitAnimation) {
                            onReplayExitAnimation(selectedElement.id);
                          }
                        }}
                        className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800"
                      >
                        {EXIT_ANIMATION_GROUPS.map((grp) => (
                          <optgroup key={grp} label={grp}>
                            {EXIT_ANIMATIONS.filter((x) => x.group === grp).map((anim) => (
                              <option key={anim.id} value={anim.id}>
                                {anim.label}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Durasi Keluar (ms)
                      </label>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          step="50"
                          min={150}
                          max={2500}
                          disabled={(selectedElement.animation.exit ?? 'none') === 'none'}
                          value={selectedElement.animation.exitDurationMs ?? 420}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, {
                              animation: {
                                ...selectedElement.animation,
                                exitDurationMs: Math.max(150, Number(e.target.value) || 420),
                              },
                            })
                          }
                          className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-slate-50/60 text-xs font-mono tabular-nums disabled:opacity-45"
                        />
                        {onReplayExitAnimation && (
                          <button
                            type="button"
                            disabled={(selectedElement.animation.exit ?? 'none') === 'none'}
                            onClick={() => onReplayExitAnimation(selectedElement.id)}
                            title="Tes animasi keluar langsung di kanvas"
                            aria-label="Tes animasi keluar"
                            className="p-1.5 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 disabled:opacity-35 shrink-0 transition-colors"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 font-mono">
                    <div>
                      <label className="block font-sans text-[11px] font-medium text-slate-500 mb-1">
                        Muncul (d)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min={0}
                        max={120}
                        value={Number(
                          Math.max(
                            selectedElement.startTime || 0,
                            (selectedElement.animation.delayMs || 0) / 1000
                          ).toFixed(2)
                        )}
                        onChange={(e) => {
                          const sec = Math.max(0, Math.min(120, Number(e.target.value) || 0));
                          onUpdateElement(selectedElement.id, {
                            startTime: Number(sec.toFixed(2)),
                            animation: {
                              ...selectedElement.animation,
                              delayMs: Math.round(sec * 1000),
                            },
                          });
                        }}
                        className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-slate-50/60 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block font-sans text-[11px] font-medium text-slate-500 mb-1">
                        Tampil (d)
                      </label>
                      <input
                        type="number"
                        step="0.2"
                        min={0.5}
                        max={120}
                        value={Number((selectedElement.duration || 5).toFixed(2))}
                        onChange={(e) => {
                          const dur = Math.max(0.5, Math.min(120, Number(e.target.value) || 0.5));
                          onUpdateElement(selectedElement.id, {
                            duration: Number(dur.toFixed(2)),
                          });
                        }}
                        className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-slate-50/60 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block font-sans text-[11px] font-medium text-slate-500 mb-1">
                        Masuk (ms)
                      </label>
                      <input
                        type="number"
                        step="50"
                        min={150}
                        max={2500}
                        value={selectedElement.animation.durationMs}
                        onChange={(e) =>
                          onUpdateElement(selectedElement.id, {
                            animation: {
                              ...selectedElement.animation,
                              durationMs: Math.max(150, Number(e.target.value)),
                            },
                          })
                        }
                        className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-slate-50/60 text-xs tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Motion Path (Jalur Gerak) */}
                  <div className="pt-2.5 mt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700">
                        <Route className="w-3.5 h-3.5 text-sky-600" />
                        Jalur Gerak (Motion Path)
                      </span>
                      {hasActiveMotionPath(selectedElement.motionPath) && onTestMotionPath && (
                        <button
                          type="button"
                          data-testid="inspector-test-motion-path"
                          onClick={() => onTestMotionPath(selectedElement.id)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-[10px] font-semibold transition-colors"
                        >
                          <Play className="w-2.5 h-2.5" />
                          Tes Jalur
                        </button>
                      )}
                    </div>
                    <select
                      data-testid="inspector-motion-path-select"
                      aria-label="Pilih Jalur Gerak (Motion Path)"
                      value={selectedElement.motionPath?.type ?? 'none'}
                      onChange={(e) => {
                        const nextType = e.target.value as MotionPathType;
                        const nextPath = createMotionPathFromPreset(nextType);
                        onUpdateElement(selectedElement.id, { motionPath: nextPath });
                        if (nextPath && onTestMotionPath) {
                          onTestMotionPath(selectedElement.id);
                        }
                      }}
                      className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800"
                    >
                      {MOTION_PATH_PRESETS.map((preset) => (
                        <option key={preset.id} value={preset.id}>
                          {preset.label} — {preset.description}
                        </option>
                      ))}
                    </select>

                    {hasActiveMotionPath(selectedElement.motionPath) && selectedElement.motionPath && (
                      <div className="space-y-2 rounded-md border border-sky-100 bg-sky-50/40 p-2">
                        <div className="grid grid-cols-3 gap-1.5 font-mono">
                          <div>
                            <label className="block font-sans text-[10px] font-medium text-slate-500 mb-0.5">
                              Jarak X (px)
                            </label>
                            <input
                              type="number"
                              step="10"
                              value={Math.round(selectedElement.motionPath.dx)}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  motionPath: {
                                    ...selectedElement.motionPath!,
                                    dx: Number(e.target.value) || 0,
                                  },
                                })
                              }
                              className="w-full px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block font-sans text-[10px] font-medium text-slate-500 mb-0.5">
                              Jarak Y (px)
                            </label>
                            <input
                              type="number"
                              step="10"
                              value={Math.round(selectedElement.motionPath.dy)}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  motionPath: {
                                    ...selectedElement.motionPath!,
                                    dy: Number(e.target.value) || 0,
                                  },
                                })
                              }
                              className="w-full px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block font-sans text-[10px] font-medium text-slate-500 mb-0.5">
                              Durasi (ms)
                            </label>
                            <input
                              type="number"
                              step="100"
                              min={300}
                              max={12000}
                              value={selectedElement.motionPath.durationMs}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  motionPath: {
                                    ...selectedElement.motionPath!,
                                    durationMs: Math.max(300, Number(e.target.value) || 1600),
                                  },
                                })
                              }
                              className="w-full px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] tabular-nums"
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-700">
                          <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedElement.motionPath.repeat)}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  motionPath: {
                                    ...selectedElement.motionPath!,
                                    repeat: e.target.checked,
                                  },
                                })
                              }
                              className="rounded border-slate-300 text-sky-600"
                            />
                            Ulangi (Loop)
                          </label>
                          <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedElement.motionPath.autoReverse)}
                              onChange={(e) =>
                                onUpdateElement(selectedElement.id, {
                                  motionPath: {
                                    ...selectedElement.motionPath!,
                                    autoReverse: e.target.checked,
                                  },
                                })
                              }
                              className="rounded border-slate-300 text-sky-600"
                            />
                            Bolak-Balik
                          </label>
                        </div>
                        <p className="text-[10px] text-sky-700 leading-snug">
                          Tarik titik <strong>merah</strong> di kanvas untuk mengubah arah &amp; titik akhir jalur gerak secara langsung.
                        </p>
                      </div>
                    )}
                  </div>
                </InspectorSection>

                {/* SECTION E: EFEK SUARA OBJEK (11 SFX) */}
                <InspectorSection
                  title={`Efek Suara (${SOUND_EFFECT_CATALOG.length} SFX)`}
                  subtitle={activeSfxMeta?.name}
                  open={openSections.sfx}
                  onToggle={() => toggleSection('sfx')}
                  rightSlot={
                    selectedElement.soundEffect?.sfxId ? (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateElement(selectedElement.id, { soundEffect: undefined })
                        }
                        className="text-[11px] font-medium text-red-600 hover:underline"
                      >
                        Hapus
                      </button>
                    ) : null
                  }
                >
                  {selectedElement.soundEffect?.sfxId ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border border-slate-200 bg-slate-50/70">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 truncate">
                            {activeSfxMeta?.name ?? selectedElement.soundEffect.sfxId}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {activeSfxMeta?.category ?? 'SFX'}
                            {activeSfxMeta?.durationRangeLabel
                              ? ` · ${activeSfxMeta.durationRangeLabel}`
                              : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            playSoundEffect(
                              selectedElement.soundEffect?.sfxId,
                              selectedElement.soundEffect?.volume ?? 0.75
                            )
                          }
                          title="Putar Pratinjau Efek Suara"
                          className="px-2.5 py-1 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 transition-colors"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Putar</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-0.5 p-0.5 rounded-lg bg-slate-100">
                        {(
                          [
                            ['on-appear', 'Saat Muncul'],
                            ['on-click', 'Saat Diklik'],
                            ['both', 'Keduanya'],
                          ] as [SoundEffectTrigger, string][]
                        ).map(([trg, lbl]) => (
                          <button
                            key={trg}
                            type="button"
                            onClick={() =>
                              onUpdateElement(selectedElement.id, {
                                soundEffect: {
                                  ...selectedElement.soundEffect!,
                                  trigger: trg,
                                },
                              })
                            }
                            className={`py-1 rounded-md text-[10px] font-semibold transition-all ${
                              selectedElement.soundEffect?.trigger === trg
                                ? 'bg-white text-slate-900 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="text-slate-500 font-medium">Volume</span>
                          <span className="font-mono text-slate-700 tabular-nums">
                            {Math.round((selectedElement.soundEffect.volume ?? 0.75) * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={100}
                          step={5}
                          value={Math.round((selectedElement.soundEffect.volume ?? 0.75) * 100)}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, {
                              soundEffect: {
                                ...selectedElement.soundEffect!,
                                volume: Number(e.target.value) / 100,
                              },
                            })
                          }
                          className="w-full accent-[#0078B8] h-1.5 cursor-pointer"
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Tambahkan efek bunyi Whoosh, Bubble Pop, Mechanical Click, Riser, Chime, dan lainnya untuk objek ini.
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => setSfxBrowserOpen((v) => !v)}
                    className="w-full py-1.5 px-3 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Music className="w-3.5 h-3.5 text-[#0078B8]" />
                    <span>
                      {sfxBrowserOpen
                        ? `Tutup Daftar ${SOUND_EFFECT_CATALOG.length} SFX`
                        : selectedElement.soundEffect?.sfxId
                        ? 'Ganti Efek Suara'
                        : `Pilih dari ${SOUND_EFFECT_CATALOG.length} Sound Effect`}
                    </span>
                  </button>

                  {sfxBrowserOpen && (
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={sfxSearch}
                          onChange={(e) => setSfxSearch(e.target.value)}
                          placeholder="Cari SFX (whoosh, pop, click, chime...)"
                          className="w-full pl-8 pr-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                        />
                      </div>
                      <select
                        value={sfxCategory}
                        onChange={(e) =>
                          setSfxCategory(e.target.value as 'Semua' | SoundEffectCategory)
                        }
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800"
                      >
                        <option value="Semua">
                          Semua Kategori ({SOUND_EFFECT_CATALOG.length} SFX)
                        </option>
                        {SOUND_EFFECT_CATEGORIES.map((cat) => {
                          const cnt = SOUND_EFFECT_CATALOG.filter((s) => s.category === cat).length;
                          return (
                            <option key={cat} value={cat}>
                              {cat} ({cnt})
                            </option>
                          );
                        })}
                      </select>
                      <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-md">
                        {SOUND_EFFECT_CATALOG.filter((item) => {
                          if (sfxCategory !== 'Semua' && item.category !== sfxCategory)
                            return false;
                          if (sfxSearch.trim()) {
                            const q = sfxSearch.trim().toLowerCase();
                            return (
                              item.name.toLowerCase().includes(q) ||
                              item.category.toLowerCase().includes(q) ||
                              item.description.toLowerCase().includes(q) ||
                              item.id.toLowerCase().includes(q)
                            );
                          }
                          return true;
                        }).map((item) => {
                          const isChosen = activeSfxMeta?.id === item.id;
                          return (
                            <div
                              key={item.id}
                              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs transition-colors ${
                                isChosen
                                  ? 'bg-sky-50 text-[#0078B8] font-semibold'
                                  : 'bg-white hover:bg-slate-50 text-slate-800'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  const vol = selectedElement.soundEffect?.volume ?? 0.75;
                                  const trg =
                                    selectedElement.soundEffect?.trigger ??
                                    (selectedElement.type === 'button' ||
                                    selectedElement.type === 'hotspot' ||
                                    selectedElement.type === 'marker'
                                      ? 'on-click'
                                      : 'on-appear');
                                  playSoundEffect(item.id, vol);
                                  onUpdateElement(selectedElement.id, {
                                    soundEffect: { sfxId: item.id, trigger: trg, volume: vol },
                                  });
                                }}
                                className="flex-1 text-left min-w-0"
                              >
                                <div className="truncate flex items-center gap-1.5">
                                  <span className="text-[10px] font-mono text-slate-400">
                                    {String(item.order).padStart(2, '0')}
                                  </span>
                                  <span className="truncate">{item.name}</span>
                                </div>
                                <div className="text-[10px] text-slate-400 font-normal truncate">
                                  {item.category} · {item.durationRangeLabel}
                                </div>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  playSoundEffect(
                                    item.id,
                                    selectedElement.soundEffect?.volume ?? 0.75
                                  );
                                }}
                                title={`Dengar ${item.name}`}
                                aria-label={`Dengar ${item.name}`}
                                className="p-1 rounded-md text-slate-400 hover:bg-[#0078B8] hover:text-white shrink-0 transition-colors"
                              >
                                <Play className="w-3 h-3 fill-current" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </InspectorSection>
              </div>
            ) : (
              /* SLIDE PROPERTIES VIEW (When no element is selected) */
              <div>
                <div className="px-4 py-3 border-b border-slate-200 space-y-2.5 bg-slate-50/40">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-800">Slide {slide.numberLabel}</span>
                    <span className="font-mono tabular-nums">{slide.duration}s</span>
                  </div>
                  {onRenameSlide && (
                    <div>
                      <label
                        htmlFor="inspector-slide-title"
                        className="block text-[11px] font-medium text-slate-500 mb-1"
                      >
                        Judul Slide
                      </label>
                      <input
                        id="inspector-slide-title"
                        type="text"
                        value={slide.title}
                        onChange={(e) => onRenameSlide(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-[#0078B8]"
                      />
                    </div>
                  )}
                  {onUpdateSlideDuration && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium text-slate-500">
                          Durasi Slide (Timeline)
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">5 – 600s</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateSlideDuration(Math.max(5, (slide.duration || 10) - 5))}
                          className="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
                        >
                          -5s
                        </button>
                        <input
                          type="number"
                          aria-label="Durasi Slide (detik)"
                          min={5}
                          max={600}
                          value={Math.max(5, Math.round(slide.duration || 10))}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            if (Number.isFinite(val) && val > 0) {
                              onUpdateSlideDuration(val);
                            }
                          }}
                          className="flex-1 px-2 py-1 rounded border border-slate-200 bg-white text-xs font-mono font-semibold text-center text-slate-900 focus:outline-none focus:border-[#0078B8]"
                        />
                        <button
                          type="button"
                          onClick={() => onUpdateSlideDuration(Math.min(600, (slide.duration || 10) + 5))}
                          className="px-2 py-1 rounded border border-sky-200 bg-sky-50 hover:bg-sky-100 text-[11px] font-semibold text-[#0078B8]"
                        >
                          +5s
                        </button>
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {[15, 30, 60, 120].map((sec) => (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => onUpdateSlideDuration(sec)}
                            className={`py-1 rounded border text-[10px] font-mono font-semibold transition-colors ${
                              Math.round(slide.duration || 10) === sec
                                ? 'bg-[#0078B8] border-[#0078B8] text-white'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {sec}s
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {onUpdateSlideBackground && (
                  <InspectorSection
                    title="Latar Belakang Slide"
                    open={openSections.slideBg}
                    onToggle={() => toggleSection('slideBg')}
                    rightSlot={
                      slide.backgroundGradient ? (
                        <button
                          type="button"
                          onClick={() => onUpdateSlideBackground({ backgroundGradient: '' })}
                          className="text-[11px] font-medium text-red-600 hover:underline"
                        >
                          Reset Solid
                        </button>
                      ) : null
                    }
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1">
                        <label className="flex-1 min-w-0 flex items-center gap-2 px-2 py-1.5 rounded-md border border-slate-200 bg-slate-50/60 cursor-pointer hover:border-slate-300">
                          <input
                            type="color"
                            aria-label="Warna Latar Slide"
                            value={
                              slide.backgroundColor?.startsWith('#')
                                ? slide.backgroundColor
                                : '#FFFFFF'
                            }
                            onChange={(e) => {
                              onRecordRecentColor?.(e.target.value);
                              onUpdateSlideBackground({
                                backgroundColor: e.target.value,
                                backgroundGradient: '',
                              });
                            }}
                            className="w-4 h-4 rounded-xs border-0 bg-transparent cursor-pointer shrink-0"
                          />
                          <span className="text-xs font-medium text-slate-700 truncate">
                            Solid
                          </span>
                        </label>
                        <EyedropperButton
                          slide={slide}
                          logoSrc={slideMasterLogoSrc}
                          ariaLabel="Pipet ambil warna latar slide dari kanvas"
                          onPickColor={(hex) => {
                            onRecordRecentColor?.(hex);
                            onUpdateSlideBackground({
                              backgroundColor: hex,
                              backgroundGradient: '',
                            });
                          }}
                        />
                      </div>

                      <label className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
                        <ImageIcon className="w-3.5 h-3.5 text-[#0078B8]" />
                        <span>Gambar</span>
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
                                onUpdateSlideBackground({ backgroundImage: reader.result });
                              }
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>
                    </div>

                    {slide.backgroundImage && (
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border border-emerald-200 bg-emerald-50/60 text-xs">
                        <span className="text-emerald-800 font-medium truncate">
                          Gambar latar aktif
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateSlideBackground({ backgroundImage: '' })}
                          className="text-red-600 hover:text-red-700 inline-flex items-center gap-0.5 shrink-0 font-semibold"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    )}

                    <div>
                      <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                        Preset Gradasi
                      </div>
                      <div className="grid grid-cols-6 gap-1.5">
                        {SLIDE_GRADIENT_PRESETS.map((grad) => (
                          <button
                            key={grad.id}
                            type="button"
                            title={`Gradasi Slide: ${grad.label}`}
                            aria-label={`Gradasi slide ${grad.label}`}
                            onClick={() =>
                              onUpdateSlideBackground({
                                backgroundGradient: grad.css,
                                backgroundColor: grad.fallbackHex,
                              })
                            }
                            className={`h-6 rounded-md border transition-transform hover:scale-105 ${
                              slide.backgroundGradient === grad.css
                                ? 'ring-2 ring-[#0078B8] border-white'
                                : 'border-slate-200'
                            }`}
                            style={{ background: grad.css }}
                          />
                        ))}
                      </div>
                    </div>

                    {slide.themeDecor && slide.themeDecor !== 'none' && (
                      <div
                        data-testid="theme-decor-color-customizer"
                        className="rounded-lg border border-sky-200/80 bg-sky-50/40 p-2.5 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-slate-800">
                            Warna Grafis Tema
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateSlideBackground({ themeDecor: 'none' })}
                            className="text-[10px] font-semibold text-red-600 hover:underline"
                          >
                            Hapus Grafis
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <label className="flex items-center gap-2 px-2 py-1.5 rounded-md border border-slate-200 bg-white cursor-pointer hover:border-slate-300">
                            <input
                              type="color"
                              aria-label="Warna Utama Grafis Tema"
                              value={
                                slide.themeDecorPrimary?.startsWith('#')
                                  ? slide.themeDecorPrimary
                                  : '#D61F26'
                              }
                              onChange={(e) => {
                                onRecordRecentColor?.(e.target.value);
                                onUpdateSlideBackground({
                                  themeDecorPrimary: e.target.value,
                                });
                              }}
                              className="w-4 h-4 rounded-xs border-0 bg-transparent cursor-pointer shrink-0"
                            />
                            <span className="text-[11px] font-medium text-slate-700 truncate">
                              Utama
                            </span>
                          </label>

                          <label className="flex items-center gap-2 px-2 py-1.5 rounded-md border border-slate-200 bg-white cursor-pointer hover:border-slate-300">
                            <input
                              type="color"
                              aria-label="Warna Sekunder Grafis Tema"
                              value={
                                slide.themeDecorSecondary?.startsWith('#')
                                  ? slide.themeDecorSecondary
                                  : '#1E293B'
                              }
                              onChange={(e) => {
                                onRecordRecentColor?.(e.target.value);
                                onUpdateSlideBackground({
                                  themeDecorSecondary: e.target.value,
                                });
                              }}
                              className="w-4 h-4 rounded-xs border-0 bg-transparent cursor-pointer shrink-0"
                            />
                            <span className="text-[11px] font-medium text-slate-700 truncate">
                              Sekunder
                            </span>
                          </label>
                        </div>

                        <div>
                          <div className="text-[10px] font-medium text-slate-500 mb-1">
                            Preset Aksen Brand
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {(
                              [
                                ['#D61F26', '#1E293B', 'Crimson Korporat'],
                                ['#0284C7', '#0F172A', 'Biru Eksekutif'],
                                ['#059669', '#064E3B', 'Zamrud Modern'],
                                ['#4F46E5', '#1E1B4B', 'Indigo Digital'],
                                ['#D97706', '#292524', 'Amber Energi'],
                                ['#7C3AED', '#2E1065', 'Ungu Kreatif'],
                                ['#E11D48', '#1F2937', 'Rose Dinamis'],
                                ['#0F172A', '#475569', 'Slate Minimalis'],
                              ] as const
                            ).map(([prim, sec, label]) => (
                              <button
                                key={prim}
                                type="button"
                                title={label}
                                aria-label={`Aksen grafis ${label}`}
                                onClick={() => {
                                  onRecordRecentColor?.(prim);
                                  onUpdateSlideBackground({
                                    themeDecorPrimary: prim,
                                    themeDecorSecondary: sec,
                                  });
                                }}
                                className={`w-5 h-5 rounded-full border transition-transform hover:scale-110 ${
                                  slide.themeDecorPrimary?.toLowerCase() === prim.toLowerCase()
                                    ? 'ring-2 ring-offset-1 ring-[#0078B8] border-white'
                                    : 'border-slate-300/80'
                                }`}
                                style={{
                                  background: `linear-gradient(135deg, ${prim} 55%, ${sec} 55%)`,
                                }}
                              />
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          data-testid="apply-theme-decor-all-btn"
                          onClick={() =>
                            onUpdateSlideBackground({
                              themeDecor: slide.themeDecor,
                              themeDecorPrimary: slide.themeDecorPrimary,
                              themeDecorSecondary: slide.themeDecorSecondary,
                              themeDecorDark: slide.themeDecorDark,
                              applyDecorToAllSlides: true,
                            })
                          }
                          className="w-full py-1.5 px-2.5 rounded-md bg-white hover:bg-sky-50 border border-sky-300 text-[11px] font-semibold text-[#0078B8] transition-colors"
                        >
                          Terapkan Grafis ke Semua Slide
                        </button>
                      </div>
                    )}

                    {courseColorSwatches.length > 0 && (
                      <div>
                        <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                          Warna Tema Kursus
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {courseColorSwatches.slice(0, 10).map((hex) => (
                            <button
                              key={`slide-sw-${hex}`}
                              type="button"
                              title={`Warna latar slide ${hex}`}
                              onClick={() => {
                                onRecordRecentColor?.(hex);
                                onUpdateSlideBackground({
                                  backgroundColor: hex,
                                  backgroundGradient: '',
                                });
                              }}
                              className="w-5 h-5 rounded-full border border-slate-300/80 hover:scale-110 transition-transform"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </InspectorSection>
                )}

                {slide.quiz && onDeleteQuiz && (
                  <div className="px-4 py-3 border-b border-slate-200 space-y-2">
                    <div className="text-xs font-medium text-slate-700">
                      Slide ini berisi Kuis Interaktif
                    </div>
                    <button
                      type="button"
                      onClick={onDeleteQuiz}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-semibold transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Kuis dari Slide Ini</span>
                    </button>
                  </div>
                )}

                {/* Collapsible Clean Shortcuts Helper (Doesn't clutter main panel) */}
                <InspectorSection
                  title="Pintasan Editor"
                  open={openSections.shortcuts}
                  onToggle={() => toggleSection('shortcuts')}
                >
                  <div className="space-y-1.5 text-[11px] text-slate-600">
                    <div className="flex items-center justify-between">
                      <span>Pilih banyak objek</span>
                      <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                        Shift + Klik
                      </kbd>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Cari & Ganti teks</span>
                      <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                        Ctrl + H
                      </kbd>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Tempel gambar</span>
                      <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                        Ctrl + V
                      </kbd>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Daftar semua shortcut</span>
                      <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                        ?
                      </kbd>
                    </div>
                  </div>
                </InspectorSection>
              </div>
            )}
          </>
        )}

        {/* ==================== TAB 2: AUDIO, MUSIK LATAR & NARASI (SEMUA SLIDE, SCENE, SLIDE & PER LAYER) ==================== */}
        {activeTab === 'audio' && (() => {
          const isTargetCourse =
            audioTargetKey === '__course__' && Boolean(onUpdateCourseBackgroundMusic);
          const isTargetScene =
            !isTargetCourse &&
            audioTargetKey === '__scene__' &&
            Boolean(activeScene && onUpdateSceneAudio);
          const isTargetSlideMusic =
            !isTargetCourse &&
            !isTargetScene &&
            audioTargetKey === '__slide_music__' &&
            Boolean(onUpdateSlideBackgroundMusic);
          const audioTargetLayer =
            slide.layers.find((l) => l.id === audioTargetKey) ?? slide.layers[0];
          const isTargetBase =
            !isTargetCourse &&
            !isTargetScene &&
            !isTargetSlideMusic &&
            (!audioTargetLayer || audioTargetLayer.kind === 'base');
          const targetAudio = isTargetCourse
            ? courseBackgroundMusic
            : isTargetScene
            ? activeScene?.audio
            : isTargetSlideMusic
            ? slide.backgroundMusic
            : isTargetBase
            ? slide.audio
            : audioTargetLayer?.audio;
          const sceneSlidesList = activeScene
            ? allSlides.filter((s) => s.sceneId === activeScene.id)
            : [];
          const targetCanvasText = isTargetCourse
            ? allSlides
                .flatMap((s) => s.layers.flatMap((l) => l.elements))
                .map((el) => (el.text || '').trim())
                .filter((t) => t.length > 1)
                .slice(0, 12)
                .join('. ')
            : isTargetScene
            ? sceneSlidesList
                .flatMap((s) => s.layers.flatMap((l) => l.elements))
                .map((el) => (el.text || '').trim())
                .filter((t) => t.length > 1)
                .slice(0, 12)
                .join('. ')
            : isTargetSlideMusic
            ? slide.layers
                .flatMap((l) => l.elements)
                .map((el) => (el.text || '').trim())
                .filter((t) => t.length > 1)
                .slice(0, 12)
                .join('. ')
            : (audioTargetLayer?.elements ?? [])
                .map((el) => (el.text || '').trim())
                .filter((t) => t.length > 1)
                .join('. ');
          const targetLayerAudioObjects =
            isTargetCourse || isTargetScene || isTargetSlideMusic
              ? []
              : (audioTargetLayer?.elements ?? []).filter(
                  (e) => e.type === 'audio' && Boolean(e.src)
                );

          return (
            <div>
              <div className="px-3 py-2 border-b border-slate-200 bg-slate-50/80 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-semibold text-slate-700">
                    Target Audio &amp; Musik Latar
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 tabular-nums">
                    {totalAudioCount} aktif
                  </span>
                </div>
                <select
                  aria-label="Pilih Target Audio (Semua Slide, Scene, Musik Slide Ini, atau Layer)"
                  value={
                    isTargetCourse
                      ? '__course__'
                      : isTargetScene
                      ? '__scene__'
                      : isTargetSlideMusic
                      ? '__slide_music__'
                      : (audioTargetLayer?.id ?? '')
                  }
                  onChange={(e) => {
                    const nextKey = e.target.value;
                    setAudioTargetKey(nextKey);
                    if (
                      nextKey !== '__scene__' &&
                      nextKey !== '__course__' &&
                      nextKey !== '__slide_music__'
                    ) {
                      onSelectLayer(nextKey);
                    }
                  }}
                  className="w-full h-7 px-2 rounded border border-slate-200 bg-white text-[11px] font-semibold text-slate-800 focus:outline-none focus:border-[#0078B8]"
                >
                  {onUpdateCourseBackgroundMusic && (
                    <option value="__course__">
                      Semua Slide (Musik Latar Kursus)
                      {courseBackgroundMusic?.src ? ' ✓' : ''}
                    </option>
                  )}
                  {activeScene && onUpdateSceneAudio && (
                    <option value="__scene__">
                      Musik Scene: {activeScene.title}
                      {activeScene.audio?.src ? ' ✓' : ''}
                    </option>
                  )}
                  {onUpdateSlideBackgroundMusic && (
                    <option value="__slide_music__">
                      Musik Khusus Slide {slide.numberLabel} (Beda dari Global)
                      {slide.backgroundMusic?.src ? ' ✓' : ''}
                    </option>
                  )}
                  {slide.layers.map((lyr) => {
                    const hasAud =
                      lyr.kind === 'base'
                        ? Boolean(slide.audio?.src) ||
                          lyr.elements.some((e) => e.type === 'audio' && Boolean(e.src))
                        : Boolean(lyr.audio?.src) ||
                          lyr.elements.some((e) => e.type === 'audio' && Boolean(e.src));
                    return (
                      <option key={lyr.id} value={lyr.id}>
                        {lyr.kind === 'base'
                          ? `Narasi Slide ${slide.numberLabel}: Base Layer`
                          : `Layer: ${lyr.name}`}
                        {hasAud ? ' ✓' : ''}
                      </option>
                    );
                  })}
                </select>

                {/* Compact Multi-Level Track Switcher */}
                <div className="flex flex-wrap items-center gap-1">
                  {onUpdateCourseBackgroundMusic && (
                    <button
                      type="button"
                      data-testid="audio-scope-course"
                      onClick={() => setAudioTargetKey('__course__')}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                        isTargetCourse
                          ? 'bg-violet-600 border-violet-600 text-white'
                          : courseBackgroundMusic?.src
                          ? 'bg-violet-50 border-violet-200 text-violet-800 hover:bg-violet-100'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Music className="w-2.5 h-2.5 shrink-0" />
                      <span>Semua Slide</span>
                    </button>
                  )}
                  {onUpdateSlideBackgroundMusic && (
                    <button
                      type="button"
                      data-testid="audio-scope-slide-music"
                      onClick={() => setAudioTargetKey('__slide_music__')}
                      title={`Pasang musik latar berbeda atau matikan musik global khusus untuk Slide ${slide.numberLabel}`}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                        isTargetSlideMusic
                          ? slide.muteGlobalMusic
                            ? 'bg-amber-600 border-amber-600 text-white'
                            : 'bg-fuchsia-600 border-fuchsia-600 text-white'
                          : slide.muteGlobalMusic
                          ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                          : slide.backgroundMusic?.src
                          ? 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-800 hover:bg-fuchsia-100'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {slide.muteGlobalMusic ? (
                        <VolumeX className="w-2.5 h-2.5 shrink-0" />
                      ) : (
                        <Music className="w-2.5 h-2.5 shrink-0" />
                      )}
                      <span>{slide.muteGlobalMusic ? 'Slide Hening' : 'Musik Slide Ini'}</span>
                    </button>
                  )}
                  {activeScene && onUpdateSceneAudio && (
                    <button
                      type="button"
                      data-testid="audio-scope-scene"
                      onClick={() => setAudioTargetKey('__scene__')}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                        isTargetScene
                          ? 'bg-[#0078B8] border-[#0078B8] text-white'
                          : activeScene.audio?.src
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          activeScene.audio?.src
                            ? isTargetScene
                              ? 'bg-emerald-300'
                              : 'bg-emerald-500'
                            : 'bg-slate-300'
                        }`}
                      />
                      <span>Scene</span>
                    </button>
                  )}
                  {slide.layers.map((lyr) => {
                    const isBase = lyr.kind === 'base';
                    const hasAud = isBase
                      ? Boolean(slide.audio?.src) ||
                        lyr.elements.some((e) => e.type === 'audio' && Boolean(e.src))
                      : Boolean(lyr.audio?.src) ||
                        lyr.elements.some((e) => e.type === 'audio' && Boolean(e.src));
                    const isSelectedTarget =
                      !isTargetCourse &&
                      !isTargetScene &&
                      !isTargetSlideMusic &&
                      audioTargetLayer?.id === lyr.id;
                    return (
                      <button
                        key={`aud-chip-${lyr.id}`}
                        type="button"
                        onClick={() => {
                          setAudioTargetKey(lyr.id);
                          onSelectLayer(lyr.id);
                        }}
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border transition-colors max-w-[116px] ${
                          isSelectedTarget
                            ? 'bg-[#0078B8] border-[#0078B8] text-white'
                            : hasAud
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            hasAud
                              ? isSelectedTarget
                                ? 'bg-emerald-300'
                                : 'bg-emerald-500'
                              : 'bg-slate-300'
                          }`}
                        />
                        <span className="truncate">
                          {isBase ? 'Base Layer' : lyr.name}
                        </span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => onAddLayer('modal-card')}
                    title="Tambah layer baru dengan timeline & audio terpisah"
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold border border-dashed border-slate-300 bg-white text-slate-600 hover:border-[#0078B8] hover:text-[#0078B8] transition-colors"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    <span>Layer</span>
                  </button>
                </div>

                {isTargetCourse && (
                  <p className="text-[10px] text-violet-800 leading-snug">
                    Musik latar diputar terus-menerus di <strong>seluruh slide &amp; scene</strong> (otomatis mengalah jika slide/scene punya musik khusus, dan meredup saat narasi berbicara).
                  </p>
                )}
                {isTargetSlideMusic && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] text-fuchsia-800 leading-snug">
                      Musik latar khusus <strong>Slide {slide.numberLabel} saja</strong> — otomatis menggantikan musik global/scene saat slide ini tampil, dengan transisi crossfade halus.
                    </p>
                    {onToggleMuteGlobalMusic && (
                      <label
                        data-testid="toggle-mute-global-music"
                        className={`flex items-start gap-2 px-2 py-1.5 rounded-md border cursor-pointer transition-colors ${
                          slide.muteGlobalMusic
                            ? 'bg-amber-50 border-amber-300 text-amber-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(slide.muteGlobalMusic)}
                          onChange={(e) => onToggleMuteGlobalMusic(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-amber-600"
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold leading-tight">
                            Matikan musik global/scene di slide ini
                          </div>
                          <div className="text-[9.5px] text-slate-500 leading-snug mt-0.5">
                            Cocok untuk slide video, wawancara, atau fokus tanpa musik latar.
                          </div>
                        </div>
                      </label>
                    )}
                  </div>
                )}
                {isTargetScene && activeScene && (
                  <p className="text-[10px] text-sky-800 leading-snug">
                    Musik latar khusus <strong>{activeScene.title}</strong> lintas slide di scene ini (otomatis mengalah jika slide punya musik sendiri, dan meredup saat narasi berbicara).
                  </p>
                )}
                {!isTargetCourse &&
                  !isTargetScene &&
                  !isTargetSlideMusic &&
                  !isTargetBase &&
                  audioTargetLayer && (
                    <p className="text-[10px] text-emerald-700 leading-snug">
                      Timeline &amp; audio khusus <strong>{audioTargetLayer.name}</strong> — terpisah sepenuhnya dari Base Layer.
                    </p>
                  )}
              </div>
              {isTargetSlideMusic && slide.muteGlobalMusic ? (
                <div className="p-4">
                  <div className="rounded-lg border border-amber-200 bg-amber-50/80 p-3.5 text-center space-y-2">
                    <div className="mx-auto w-9 h-9 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                      <VolumeX className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-amber-950">
                      Musik Latar Dimatikan pada Slide {slide.numberLabel}
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                      Musik global dan musik scene otomatis meredup halus (fade out) saat peserta masuk ke slide ini, dan lanjut lagi pada slide berikutnya.
                    </p>
                    {onToggleMuteGlobalMusic && (
                      <button
                        type="button"
                        onClick={() => onToggleMuteGlobalMusic(false)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold transition-colors"
                      >
                        Aktifkan Kembali Musik
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <SlideAudioPanel
                  key={
                    isTargetCourse
                      ? 'course-bg-music'
                      : isTargetScene
                      ? `scene-${activeScene?.id ?? 'default'}`
                      : isTargetSlideMusic
                      ? `slide-bg-music-${slide.id}`
                      : `${slide.id}-${audioTargetLayer?.id ?? 'base'}`
                  }
                  slideId={
                    isTargetCourse
                      ? 'course:background-music'
                      : isTargetScene
                      ? `scene:${activeScene?.id ?? 'default'}`
                      : isTargetSlideMusic
                      ? `slide-music:${slide.id}`
                      : `${slide.id}:${audioTargetLayer?.id ?? 'base'}`
                  }
                  slideLabel={
                    isTargetCourse
                      ? 'Musik Semua Slide'
                      : isTargetScene && activeScene
                      ? `Musik Scene ${activeScene.title}`
                      : isTargetSlideMusic
                      ? `Musik Khusus Slide ${slide.numberLabel}`
                      : isTargetBase
                      ? `Slide ${slide.numberLabel} (Base Layer)`
                      : `${slide.numberLabel} · Layer ${audioTargetLayer.name}`
                  }
                  slideNotes={isTargetBase ? slide.notes : ''}
                  slideCanvasText={targetCanvasText}
                  audio={targetAudio}
                  isMusicTarget={isTargetCourse || isTargetScene || isTargetSlideMusic}
                  onChangeAudio={(nextAudio) => {
                    if (isTargetCourse && onUpdateCourseBackgroundMusic) {
                      onUpdateCourseBackgroundMusic(nextAudio);
                    } else if (isTargetScene && activeScene && onUpdateSceneAudio) {
                      onUpdateSceneAudio(activeScene.id, nextAudio);
                    } else if (isTargetSlideMusic && onUpdateSlideBackgroundMusic) {
                      onUpdateSlideBackgroundMusic(nextAudio);
                    } else if (isTargetBase) {
                      onUpdateSlideAudio(nextAudio);
                    } else if (audioTargetLayer) {
                      if (onUpdateLayerAudio) {
                        onUpdateLayerAudio(audioTargetLayer.id, nextAudio);
                      } else if (onUpdateLayer) {
                        onUpdateLayer(audioTargetLayer.id, { audio: nextAudio });
                      }
                    }
                  }}
                  audioObjects={targetLayerAudioObjects}
                  selectedElementId={selectedElement?.id ?? null}
                  onAddAudioObject={
                    isTargetCourse || isTargetScene || isTargetSlideMusic
                      ? undefined
                      : onAddAudioObject
                  }
                  onSelectAudioObject={(elId) => {
                    onSelectElement?.(elId);
                    setActiveTab('properties');
                  }}
                  onUpdateAudioObject={onUpdateElement}
                  onDeleteAudioObject={onDeleteElement}
                  focusNonce={audioFocusNonce}
                  addNewAiVoiceNonce={audioAddObjectNonce}
                />
              )}
            </div>
          );
        })()}

        {/* ==================== TAB 3: INTERAKSI / TRIGGERS (JELAS, TERSTRUKTUR & BISA DIEDIT) ==================== */}
        {activeTab === 'triggers' && (() => {
          const elementLookup = new Map<
            string,
            { name: string; type: CanvasElement['type']; layerName: string; layerId: string }
          >();
          slide.layers.forEach((lyr) => {
            const layerLabel = lyr.kind === 'base' ? 'Base Layer' : lyr.name;
            lyr.elements.forEach((el) => {
              elementLookup.set(el.id, {
                name: el.name,
                type: el.type,
                layerName: layerLabel,
                layerId: lyr.id,
              });
            });
          });

          const selectedTriggerCount = selectedElement
            ? slide.triggers.filter((t) => t.sourceElementId === selectedElement.id).length
            : 0;
          const visibleTriggers =
            triggerFilter === 'selected' && selectedElement
              ? slide.triggers.filter((t) => t.sourceElementId === selectedElement.id)
              : slide.triggers;

          const formatEventBadge = (ev: TriggerEvent) => {
            switch (ev) {
              case 'click':
                return 'Saat Klik';
              case 'timeline-start':
                return 'Timeline Mulai';
              case 'timeline-end':
                return 'Timeline Selesai';
              case 'variable-change':
                return 'Variabel Berubah';
              case 'quiz-submit':
                return 'Kuis Dikirim';
              default:
                return ev;
            }
          };

          const describeActionTarget = (
            trg: SlideTrigger
          ): { verb: string; target: string; toneClass: string } => {
            if (trg.action === 'jump-slide') {
              const s = allSlides.find((item) => item.id === trg.targetId);
              return {
                verb: 'Pindah Slide',
                target: s ? `${s.numberLabel} ${s.title}` : 'Slide tujuan',
                toneClass: 'bg-sky-50 border-sky-200 text-sky-900',
              };
            }
            if (trg.action === 'jump-scene') {
              const sc = allScenes.find((item) => item.id === trg.targetId);
              return {
                verb: 'Pindah Scene',
                target: sc?.title || 'Scene tujuan',
                toneClass: 'bg-indigo-50 border-indigo-200 text-indigo-900',
              };
            }
            if (trg.action === 'next-slide') {
              return {
                verb: 'Navigasi',
                target: 'Slide Berikutnya →',
                toneClass: 'bg-sky-50 border-sky-200 text-sky-900',
              };
            }
            if (trg.action === 'prev-slide') {
              return {
                verb: 'Navigasi',
                target: '← Slide Sebelumnya',
                toneClass: 'bg-sky-50 border-sky-200 text-sky-900',
              };
            }
            if (trg.action === 'show-layer') {
              const ly = slide.layers.find((l) => l.id === trg.targetId);
              return {
                verb: 'Tampilkan Layer',
                target: ly?.name || 'Layer tujuan',
                toneClass: 'bg-emerald-50 border-emerald-200 text-emerald-900',
              };
            }
            if (trg.action === 'hide-layer') {
              const ly = slide.layers.find((l) => l.id === trg.targetId);
              return {
                verb: 'Tutup Layer',
                target: ly?.name || 'Layer tujuan',
                toneClass: 'bg-amber-50 border-amber-200 text-amber-900',
              };
            }
            if (trg.action === 'change-state') {
              const targetEl = trg.targetId ? elementLookup.get(trg.targetId) : undefined;
              return {
                verb: 'Ubah State',
                target: `${targetEl?.name || 'Objek'} → ${trg.targetState || 'visited'}`,
                toneClass: 'bg-violet-50 border-violet-200 text-violet-900',
              };
            }
            if (trg.action === 'set-variable') {
              return {
                verb: 'Variabel',
                target: `${trg.targetId || 'var'} ${trg.variableOp || 'set'} ${trg.value ?? ''}`.trim(),
                toneClass: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-900',
              };
            }
            return {
              verb: 'LMS',
              target: 'Selesaikan Kursus (SCORM / xAPI)',
              toneClass: 'bg-emerald-50 border-emerald-200 text-emerald-900',
            };
          };

          return (
            <div className="divide-y divide-slate-200">
              <div className="px-3 py-2.5 flex items-center justify-between gap-2 bg-slate-50/70">
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Daftar Aksi / Trigger ({slide.triggers.length})
                  </div>
                  <div className="text-[10.5px] text-slate-500">
                    Klik nama objek untuk menyorotnya di kanvas
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={onOpenVariables}
                    title="Kelola Variabel Proyek ({x})"
                    aria-label="Kelola Variabel Proyek"
                    className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors"
                  >
                    <Variable className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenTriggerWizard}
                    aria-label="Buka Trigger Wizard"
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white text-[11px] font-semibold transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Wizard</span>
                  </button>
                </div>
              </div>

              <div className="px-3 py-2.5 space-y-2.5">
                {/* Filter: Semua vs Objek Terpilih */}
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setTriggerFilter('all')}
                    className={`py-1 rounded text-[10.5px] font-semibold transition-colors ${
                      triggerFilter === 'all'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Semua ({slide.triggers.length})
                  </button>
                  <button
                    type="button"
                    disabled={!selectedElement}
                    onClick={() => setTriggerFilter('selected')}
                    className={`py-1 rounded text-[10.5px] font-semibold transition-colors disabled:opacity-45 ${
                      triggerFilter === 'selected' && selectedElement
                        ? 'bg-[#0078B8] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Objek Terpilih ({selectedTriggerCount})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowTriggerForm((v) => !v)}
                  aria-label="Form Trigger Cepat"
                  className="w-full py-1.5 px-3 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 transition-colors"
                >
                  {showTriggerForm ? 'Tutup Form Cepat' : '+ Tambah Aksi Cepat'}
                </button>

                {showTriggerForm && (
                  <form
                    onSubmit={handleCreateTrigger}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs"
                  >
                    <div>
                      <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                        Aksi (Action)
                      </label>
                      <select
                        value={newAction}
                        onChange={(e) => setNewAction(e.target.value as TriggerAction)}
                        className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                      >
                        <option value="jump-scene">Pindah Scene (Jump to scene)</option>
                        <option value="jump-slide">Pindah Slide (Jump to slide)</option>
                        <option value="next-slide">Slide Berikutnya (Next slide)</option>
                        <option value="show-layer">Tampilkan Layer (Show layer)</option>
                        <option value="hide-layer">Tutup Layer (Hide layer)</option>
                        <option value="complete-course">Selesaikan Kursus</option>
                      </select>
                    </div>

                    {newAction === 'jump-scene' && (
                      <div>
                        <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                          Target Scene
                        </label>
                        <select
                          value={newTargetId}
                          onChange={(e) => setNewTargetId(e.target.value)}
                          className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                        >
                          {allScenes.map((sc, i) => (
                            <option key={sc.id} value={sc.id}>
                              Scene {i + 1}: {sc.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {newAction === 'jump-slide' && (
                      <div>
                        <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                          Target Slide
                        </label>
                        <select
                          value={newTargetId}
                          onChange={(e) => setNewTargetId(e.target.value)}
                          className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                        >
                          {allSlides.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.numberLabel} — {s.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {(newAction === 'show-layer' || newAction === 'hide-layer') && (
                      <div>
                        <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                          Target Layer
                        </label>
                        <select
                          value={newTargetId}
                          onChange={(e) => setNewTargetId(e.target.value)}
                          className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                        >
                          {slide.layers.map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                        Objek Pemicu
                      </label>
                      <select
                        value={newSourceId || selectedElement?.id || ''}
                        onChange={(e) => setNewSourceId(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                      >
                        {slide.layers.flatMap((lyr) =>
                          lyr.elements.map((el) => (
                            <option key={el.id} value={el.id}>
                              {el.name} [{lyr.kind === 'base' ? 'Base Layer' : lyr.name}]
                            </option>
                          ))
                        )}
                        <option value="slide">Slide ini ({slide.numberLabel})</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                        Saat (When)
                      </label>
                      <select
                        value={newEvent}
                        onChange={(e) => setNewEvent(e.target.value as TriggerEvent)}
                        className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                      >
                        <option value="click">Saat Objek Diklik</option>
                        <option value="timeline-start">Saat Timeline Mulai</option>
                        <option value="timeline-end">Saat Timeline Selesai</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowTriggerForm(false)}
                        className="px-2.5 py-1 rounded-md text-slate-600 hover:bg-slate-200/70"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white font-semibold inline-flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Simpan</span>
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {visibleTriggers.length === 0 ? (
                    <p className="text-[11px] text-slate-400 py-5 text-center leading-relaxed">
                      {triggerFilter === 'selected' && selectedElement
                        ? `Belum ada aksi khusus untuk "${selectedElement.name}".`
                        : 'Belum ada trigger interaksi pada slide ini.'}
                    </p>
                  ) : (
                    visibleTriggers.map((trg) => {
                      const srcMeta =
                        trg.sourceElementId && trg.sourceElementId !== 'slide'
                          ? elementLookup.get(trg.sourceElementId)
                          : undefined;
                      const isForSelected =
                        Boolean(selectedElement?.id) &&
                        trg.sourceElementId === selectedElement?.id;
                      const isSlideEvent = trg.sourceElementId === 'slide' || !trg.sourceElementId;
                      const actionInfo = describeActionTarget(trg);

                      return (
                        <div
                          key={trg.id}
                          data-testid={`trigger-card-${trg.id}`}
                          className={`p-2.5 rounded-lg border transition-all space-y-2 ${
                            isForSelected
                              ? 'bg-sky-50/50 border-[#0078B8] ring-1 ring-[#0078B8]/20 shadow-xs'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {/* Source Object + Event Header (Clickable to highlight object on canvas) */}
                          <div className="flex items-start justify-between gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (!isSlideEvent && trg.sourceElementId) {
                                  if (onFocusTriggerElement) {
                                    onFocusTriggerElement(trg.sourceElementId);
                                  } else {
                                    if (srcMeta?.layerId) onSelectLayer(srcMeta.layerId);
                                    onSelectElement?.(trg.sourceElementId);
                                  }
                                }
                              }}
                              disabled={isSlideEvent}
                              title={
                                isSlideEvent
                                  ? 'Pemicu tingkat slide'
                                  : 'Klik untuk memilih & menyorot objek pemicu di kanvas'
                              }
                              className={`text-left min-w-0 flex-1 group ${
                                isSlideEvent ? 'cursor-default' : 'cursor-pointer'
                              }`}
                            >
                              <div className="flex items-center gap-1 flex-wrap">
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 text-[9.5px] font-bold text-slate-600">
                                  {formatEventBadge(trg.event)}
                                </span>
                                {srcMeta && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100/80 text-[9px] font-medium text-slate-500">
                                    {srcMeta.layerName}
                                  </span>
                                )}
                                {isForSelected && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#0078B8] text-[9px] font-bold text-white">
                                    Terpilih
                                  </span>
                                )}
                              </div>
                              <div
                                className={`mt-1 text-[11.5px] font-bold truncate ${
                                  isSlideEvent
                                    ? 'text-slate-700'
                                    : srcMeta
                                    ? 'text-slate-900 group-hover:text-[#0078B8]'
                                    : 'text-rose-600'
                                }`}
                              >
                                {isSlideEvent
                                  ? `Slide ${slide.numberLabel}`
                                  : srcMeta
                                  ? `${srcMeta.name} (${ELEMENT_TYPE_LABELS[srcMeta.type] || srcMeta.type})`
                                  : 'Objek sudah dihapus'}
                              </div>
                            </button>
                          </div>

                          {/* Color-Coded Action -> Target Pill */}
                          <div
                            className={`px-2 py-1.5 rounded-md border text-[11px] leading-snug ${actionInfo.toneClass}`}
                          >
                            <span className="font-bold">{actionInfo.verb}:</span>{' '}
                            <span className="font-medium break-words">{actionInfo.target}</span>
                          </div>

                          {/* Optional Condition Badge */}
                          {trg.condition && (
                            <div className="px-2 py-1 rounded bg-amber-50 border border-amber-200 text-[10px] font-mono text-amber-900">
                              Jika {trg.condition.variableName} {trg.condition.operator}{' '}
                              {String(trg.condition.value)}
                            </div>
                          )}

                          {/* Action Bar: Pilih Objek, Edit, Duplikat, Hapus */}
                          <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-100">
                            {!isSlideEvent && srcMeta ? (
                              <button
                                type="button"
                                data-testid={`trigger-focus-${trg.id}`}
                                onClick={() => {
                                  if (onFocusTriggerElement) {
                                    onFocusTriggerElement(trg.sourceElementId);
                                  } else {
                                    onSelectLayer(srcMeta.layerId);
                                    onSelectElement?.(trg.sourceElementId);
                                  }
                                }}
                                className="inline-flex items-center gap-1 px-1.5 py-1 rounded text-[10px] font-semibold text-[#0078B8] hover:bg-sky-50 transition-colors"
                              >
                                <Crosshair className="w-3 h-3" />
                                <span>Pilih Objek</span>
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-400 px-1">
                                Pemicu Slide
                              </span>
                            )}
                            <div className="flex items-center gap-0.5">
                              {onEditTrigger && (
                                <button
                                  type="button"
                                  data-testid={`trigger-edit-${trg.id}`}
                                  onClick={() => onEditTrigger(trg)}
                                  title="Edit aksi / trigger ini"
                                  aria-label={`Edit trigger ${trg.description}`}
                                  className="inline-flex items-center gap-1 px-1.5 py-1 rounded text-[10px] font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#0078B8] transition-colors"
                                >
                                  <Pencil className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>
                              )}
                              {onDuplicateTrigger && (
                                <button
                                  type="button"
                                  data-testid={`trigger-duplicate-${trg.id}`}
                                  onClick={() => onDuplicateTrigger(trg)}
                                  title="Duplikat aksi ini"
                                  aria-label={`Duplikat trigger ${trg.description}`}
                                  className="p-1 rounded text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              )}
                              <button
                                type="button"
                                data-testid={`trigger-delete-${trg.id}`}
                                onClick={() => onDeleteTrigger(trg.id)}
                                title="Hapus aksi ini"
                                aria-label={`Hapus trigger ${trg.description}`}
                                className="p-1 rounded text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* ==================== TAB 4: SLIDE LAYERS ==================== */}
        {activeTab === 'layers' && (
          <div className="divide-y divide-slate-200">
            <div className="px-3 py-2.5 space-y-2.5 bg-slate-50/50">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11.5px] font-semibold text-slate-900 flex items-center gap-1.5">
                    <span>Slide Layers</span>
                    <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                      ({slide.layers.length})
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Pop-up, drawer &amp; overlay interaktif
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onAddLayer('modal-card')}
                  aria-label="Tambah Slide Layer Baru"
                  className="flex items-center gap-1 px-2 py-1 rounded bg-[#0078B8] hover:bg-[#0369A1] text-white text-[10.5px] font-semibold shrink-0 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>Layer</span>
                </button>
              </div>

              {/* Redesigned 2x3 Visual Layer Template Gallery with Miniature 16:9 Wireframes */}
              <div>
                <div className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Template Layer Cepat
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {LAYER_TEMPLATE_OPTIONS.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => onAddLayer(tpl.id)}
                      title={`${tpl.label} — ${tpl.description}`}
                      data-testid={`layer-tpl-${tpl.id}`}
                      className="group text-left p-1.5 rounded-md border border-slate-200 bg-white hover:border-[#0078B8] hover:shadow-xs transition-all"
                    >
                      {/* Miniature 16:9 Visual Wireframe */}
                      <div
                        aria-hidden="true"
                        className={`relative w-full aspect-[16/9] rounded-[4px] mb-1.5 overflow-hidden border transition-colors ${
                          tpl.id === 'fullscreen-focus'
                            ? 'bg-slate-800 border-slate-700'
                            : tpl.id === 'modal-card'
                            ? 'bg-slate-300/70 border-slate-200'
                            : 'bg-slate-50 border-slate-200/90 group-hover:border-sky-200'
                        }`}
                      >
                        {tpl.id === 'blank' && (
                          <div className="absolute inset-1.5 rounded-[3px] border border-dashed border-slate-300 group-hover:border-[#0078B8]/70 flex items-center justify-center">
                            <Plus className="w-3 h-3 text-slate-400 group-hover:text-[#0078B8]" />
                          </div>
                        )}
                        {tpl.id === 'modal-card' && (
                          <div className="absolute inset-x-3 inset-y-2 rounded-[3px] bg-white shadow-sm border border-[#0078B8]/50 p-1 flex flex-col justify-between">
                            <div className="space-y-0.5">
                              <div className="h-1 w-2/3 rounded-full bg-[#0078B8]/75" />
                              <div className="h-0.5 w-full rounded-full bg-slate-200" />
                            </div>
                            <div className="self-end h-1.5 w-4 rounded-[2px] bg-[#0078B8]" />
                          </div>
                        )}
                        {tpl.id === 'right-drawer' && (
                          <>
                            <div className="absolute left-1.5 top-2 w-8 h-1 rounded-full bg-slate-200" />
                            <div className="absolute left-1.5 top-4 w-6 h-3 rounded-[2px] bg-slate-200/70" />
                            <div className="absolute right-0 inset-y-0 w-[44%] bg-white border-l-2 border-[#0078B8] p-1 flex flex-col justify-between shadow-xs">
                              <div className="space-y-0.5">
                                <div className="h-1 w-3/4 rounded-full bg-[#0078B8]/80" />
                                <div className="h-0.5 w-full rounded-full bg-slate-200" />
                                <div className="h-0.5 w-4/5 rounded-full bg-slate-200" />
                              </div>
                              <div className="self-end h-1.5 w-3.5 rounded-[2px] bg-[#0078B8]" />
                            </div>
                          </>
                        )}
                        {tpl.id === 'bottom-banner' && (
                          <>
                            <div className="absolute inset-x-2 top-1.5 h-3 rounded-[2px] bg-slate-200/60" />
                            <div className="absolute inset-x-1 bottom-1 h-[36%] rounded-[3px] bg-white border border-[#0078B8]/60 border-l-2 border-l-[#0078B8] px-1.5 flex items-center justify-between shadow-xs">
                              <div className="space-y-0.5 w-2/3">
                                <div className="h-1 w-3/4 rounded-full bg-slate-700/75" />
                                <div className="h-0.5 w-full rounded-full bg-slate-200" />
                              </div>
                              <div className="h-1.5 w-3.5 rounded-[2px] bg-[#0078B8]" />
                            </div>
                          </>
                        )}
                        {tpl.id === 'fullscreen-focus' && (
                          <div className="absolute inset-1.5 rounded-[3px] bg-slate-900 border border-sky-400/60 p-1 flex flex-col justify-between">
                            <div className="space-y-0.5">
                              <div className="h-1 w-1/2 rounded-full bg-sky-400" />
                              <div className="h-0.5 w-5/6 rounded-full bg-slate-600" />
                            </div>
                            <div className="self-end h-1.5 w-4 rounded-[2px] bg-sky-500" />
                          </div>
                        )}
                        {tpl.id === 'hotspot-callout' && (
                          <>
                            <div className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-emerald-500/25 border border-emerald-600 flex items-center justify-center">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                            </div>
                            <div className="absolute right-1.5 inset-y-1.5 w-[56%] rounded-[3px] bg-white border border-emerald-500/70 p-1 flex flex-col justify-between shadow-xs">
                              <div className="space-y-0.5">
                                <div className="h-1 w-3/4 rounded-full bg-emerald-600/80" />
                                <div className="h-0.5 w-full rounded-full bg-slate-200" />
                              </div>
                              <div className="self-end h-1.5 w-3.5 rounded-[2px] bg-emerald-600" />
                            </div>
                          </>
                        )}
                      </div>
                      <div className="text-[10.5px] font-semibold text-slate-800 group-hover:text-[#0078B8] leading-tight">
                        {tpl.label}
                      </div>
                      <div className="text-[9.5px] text-slate-500 leading-tight mt-0.5">
                        {tpl.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Layer Stack List */}
            <div className="px-3 py-2.5 space-y-1.5">
              <div className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                Susunan Layer Slide
              </div>
              {slide.layers.map((layer: SlideLayer) => {
                const isActive = layer.id === activeLayerId;
                const isRenaming = renamingLayerId === layer.id;
                const isBase = layer.kind === 'base';
                const hasLayerAud =
                  (isBase && Boolean(slide.audio?.src)) ||
                  (!isBase && Boolean(layer.audio?.src));
                const commitRename = () => {
                  const trimmed = renamingLayerDraft.trim();
                  if (trimmed && onRenameLayer) {
                    onRenameLayer(layer.id, trimmed);
                  }
                  setRenamingLayerId(null);
                };
                return (
                  <div
                    key={layer.id}
                    className={`rounded-md border px-2 py-1.5 flex items-center justify-between gap-1.5 transition-all ${
                      isActive
                        ? 'bg-sky-50/90 border-[#0078B8] shadow-2xs text-slate-950'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {isRenaming ? (
                      <div className="flex-1 flex items-center gap-1 min-w-0">
                        <input
                          type="text"
                          autoFocus
                          value={renamingLayerDraft}
                          onChange={(e) => setRenamingLayerDraft(e.target.value)}
                          onBlur={commitRename}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename();
                            if (e.key === 'Escape') setRenamingLayerId(null);
                          }}
                          className="w-full px-1.5 py-0.5 rounded border border-[#0078B8] bg-white text-[11px] font-semibold text-slate-900 focus:outline-none"
                        />
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={commitRename}
                          className="p-1 rounded bg-[#0078B8] text-white"
                          aria-label="Simpan nama layer"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectLayer(layer.id)}
                        onDoubleClick={() => {
                          if (!isBase && onRenameLayer) {
                            setRenamingLayerId(layer.id);
                            setRenamingLayerDraft(layer.name);
                          }
                        }}
                        className="text-left flex-1 min-w-0 flex items-start gap-1.5"
                      >
                        <span
                          className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                            isBase
                              ? isActive
                                ? 'bg-[#0078B8] text-white'
                                : 'bg-slate-200 text-slate-600'
                              : isActive
                              ? 'bg-sky-600 text-white'
                              : 'bg-sky-100 text-[#0078B8]'
                          }`}
                        >
                          <Layers className="w-2.5 h-2.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] font-semibold truncate">{layer.name}</span>
                            {isBase && (
                              <span className="px-1 py-px rounded bg-slate-200/80 text-slate-600 text-[8.5px] font-semibold uppercase shrink-0">
                                Dasar
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 flex items-center gap-1 flex-wrap mt-0.5">
                            <span>{layer.elements.length} objek</span>
                            {!isBase && layer.hideBaseLayer && <span>· Tutup Base</span>}
                            {!isBase && !layer.hideBaseLayer && layer.dimBaseLayer && (
                              <span>· Redup</span>
                            )}
                            {!isBase && layer.pauseBaseTimeline && (
                              <span className="text-amber-700 font-medium">· Jeda</span>
                            )}
                            {hasLayerAud && (
                              <span className="text-emerald-700 font-medium inline-flex items-center gap-0.5">
                                · <Volume2 className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    )}

                    {!isBase && !isRenaming && (
                      <div className="flex items-center gap-0.5 shrink-0">
                        {onRenameLayer && (
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingLayerId(layer.id);
                              setRenamingLayerDraft(layer.name);
                            }}
                            title="Ubah nama layer"
                            aria-label={`Ubah nama layer ${layer.name}`}
                            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                        {onDuplicateLayer && (
                          <button
                            type="button"
                            onClick={() => onDuplicateLayer(layer.id)}
                            title="Duplikat layer"
                            aria-label={`Duplikat layer ${layer.name}`}
                            className="p-1 rounded text-slate-400 hover:text-[#0078B8] hover:bg-sky-50 transition-colors"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleDimLayer(layer.id)}
                          title="Toggle redupkan Base Layer"
                          aria-label={`Redupkan base layer untuk ${layer.name}`}
                          className={`p-1 rounded transition-colors ${
                            layer.dimBaseLayer
                              ? 'text-[#0078B8] bg-sky-100'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <Eye className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteLayer(layer.id)}
                          title="Hapus layer"
                          aria-label={`Hapus layer ${layer.name}`}
                          className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Active Custom Layer: Behavior Properties + Transition & Audio */}
            {(() => {
              const activeLayerObj = slide.layers.find((l) => l.id === activeLayerId);
              if (!activeLayerObj || activeLayerObj.kind === 'base' || !onUpdateLayer) {
                return (
                  <div className="px-3 py-2.5 text-[10.5px] text-slate-500 leading-relaxed">
                    Pilih <strong>Layer tambahan</strong> di atas (atau klik template cepat) untuk mengatur perilaku, transisi &amp; audio khusus layer.
                  </div>
                );
              }
              const layerAudio = activeLayerObj.audio;
              const isPlayingThis = layerAudioPlayingId === activeLayerObj.id;

              return (
                <div className="px-3 py-2.5 space-y-3 bg-slate-50/40">
                  <div>
                    <div className="text-[11.5px] font-semibold text-slate-900 truncate">
                      Pengaturan: {activeLayerObj.name}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Perilaku, transisi &amp; audio saat layer dibuka
                    </div>
                  </div>

                  {/* Layer Behavior Toggles */}
                  <div className="space-y-1.5 rounded-md border border-slate-200 bg-white p-2.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Perilaku Layer
                    </div>
                    <label className="flex items-center justify-between gap-2 text-[11px] text-slate-700 cursor-pointer py-0.5">
                      <span>Redupkan Base Layer</span>
                      <input
                        type="checkbox"
                        checked={Boolean(activeLayerObj.dimBaseLayer)}
                        onChange={(e) =>
                          onUpdateLayer(activeLayerObj.id, { dimBaseLayer: e.target.checked })
                        }
                        className="accent-[#0078B8]"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 text-[11px] text-slate-700 cursor-pointer py-0.5">
                      <span>Sembunyikan Objek Base</span>
                      <input
                        type="checkbox"
                        checked={Boolean(activeLayerObj.hideBaseLayer)}
                        onChange={(e) =>
                          onUpdateLayer(activeLayerObj.id, { hideBaseLayer: e.target.checked })
                        }
                        className="accent-[#0078B8]"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 text-[11px] text-slate-700 cursor-pointer py-0.5">
                      <span>Jeda Audio & Timeline Base</span>
                      <input
                        type="checkbox"
                        checked={Boolean(activeLayerObj.pauseBaseTimeline)}
                        onChange={(e) =>
                          onUpdateLayer(activeLayerObj.id, {
                            pauseBaseTimeline: e.target.checked,
                          })
                        }
                        className="accent-[#0078B8]"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 text-[11px] text-slate-700 cursor-pointer py-0.5">
                      <span>Cegah Klik ke Base Layer</span>
                      <input
                        type="checkbox"
                        checked={Boolean(activeLayerObj.preventBaseClick)}
                        onChange={(e) =>
                          onUpdateLayer(activeLayerObj.id, { preventBaseClick: e.target.checked })
                        }
                        className="accent-[#0078B8]"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 text-[11px] text-slate-700 cursor-pointer py-0.5">
                      <span>Tutup saat Klik di Luar Area</span>
                      <input
                        type="checkbox"
                        checked={activeLayerObj.closeOnOutsideClick !== false}
                        onChange={(e) =>
                          onUpdateLayer(activeLayerObj.id, {
                            closeOnOutsideClick: e.target.checked,
                          })
                        }
                        className="accent-[#0078B8]"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 text-[11px] text-slate-700 cursor-pointer py-0.5">
                      <span>Tampilkan Tombol Tutup Otomatis (✕)</span>
                      <input
                        type="checkbox"
                        checked={Boolean(activeLayerObj.showCloseButton)}
                        onChange={(e) =>
                          onUpdateLayer(activeLayerObj.id, { showCloseButton: e.target.checked })
                        }
                        className="accent-[#0078B8]"
                      />
                    </label>
                  </div>

                  {/* Layer Transition */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Transisi Masuk Layer
                      </label>
                      <select
                        data-testid="inspector-layer-transition-select"
                        value={activeLayerObj.transitionIn ?? 'fade'}
                        onChange={(e) =>
                          onUpdateLayer(activeLayerObj.id, {
                            transitionIn: e.target.value as SlideTransitionType,
                          })
                        }
                        className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
                      >
                        <option value="none">Tanpa Transisi</option>
                        <optgroup label="★ Rekomendasi & Favorit">
                          {getRecommendedMotionItems(
                            SLIDE_TRANSITIONS,
                            effectiveMotionPrefs,
                            'transition',
                            8
                          ).map(({ item, isFavorite }) => (
                            <option key={`rec-tr-${item.id}`} value={item.id}>
                              {isFavorite ? '★ ' : '✦ '}
                              {item.label}
                            </option>
                          ))}
                        </optgroup>
                        {SLIDE_TRANSITION_GROUPS.map((grp) => {
                          const items = SLIDE_TRANSITIONS.filter(
                            (t) => t.category === grp && t.id !== 'none'
                          );
                          if (items.length === 0) return null;
                          return (
                            <optgroup key={grp} label={grp}>
                              {items.map((tr) => (
                                <option key={tr.id} value={tr.id}>
                                  {tr.label}
                                </option>
                              ))}
                            </optgroup>
                          );
                        })}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Durasi (ms)
                      </label>
                      <input
                        type="number"
                        min={150}
                        max={2000}
                        step={50}
                        value={activeLayerObj.transitionDurationMs ?? 380}
                        onChange={(e) =>
                          onUpdateLayer(activeLayerObj.id, {
                            transitionDurationMs: Math.max(
                              150,
                              Math.min(2000, Number(e.target.value) || 380)
                            ),
                          })
                        }
                        className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-mono text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Layer Audio */}
                  <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                        <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Audio Khusus Layer</span>
                      </div>
                      <input
                        ref={layerAudioInputRef}
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          if (file.size > 4.5 * 1024 * 1024) {
                            setLayerAudioError('Ukuran audio maksimal 4.5 MB agar dapat disimpan & diekspor ke SCORM.');
                            return;
                          }
                          setLayerAudioError(null);
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result !== 'string') return;
                            const src = reader.result;
                            const probe = new Audio();
                            probe.preload = 'metadata';
                            const commitAudio = (dur?: number) => {
                              const cleanDur =
                                typeof dur === 'number' && Number.isFinite(dur) && dur > 0
                                  ? Number(dur.toFixed(1))
                                  : undefined;
                              onUpdateLayer(activeLayerObj.id, {
                                audio: {
                                  id: `laud-${Date.now().toString(36)}`,
                                  name: file.name,
                                  src,
                                  durationSeconds: cleanDur,
                                  startTime: 0,
                                  trimStart: 0,
                                  trimEnd: cleanDur,
                                  volume: 0.9,
                                  autostart: true,
                                  loop: false,
                                  muted: false,
                                },
                              });
                            };
                            probe.onloadedmetadata = () => commitAudio(probe.duration);
                            probe.onerror = () => commitAudio(undefined);
                            probe.src = src;
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAudioTargetKey(activeLayerObj.id);
                            setActiveTab('audio');
                          }}
                          title="Buka Studio AI Voice, Rekam Mikrofon, Pangkas & Subtitle untuk layer ini"
                          className="px-2 py-1 rounded-md border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-[11px] font-semibold text-emerald-800 flex items-center gap-1"
                        >
                          <Mic className="w-3 h-3" />
                          <span>AI Voice / Rekam</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => layerAudioInputRef.current?.click()}
                          className="px-2 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 flex items-center gap-1"
                        >
                          <Upload className="w-3 h-3" />
                          <span>{layerAudio ? 'Ganti' : 'MP3/WAV'}</span>
                        </button>
                      </div>
                    </div>
                    {layerAudioError && (
                      <div className="text-[11px] text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1">
                        {layerAudioError}
                      </div>
                    )}

                    {layerAudio ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-emerald-50 border border-emerald-200">
                          <div className="flex items-center gap-2 min-w-0">
                            <button
                              type="button"
                              onClick={() => {
                                if (isPlayingThis) {
                                  layerAudioPreviewRef.current?.pause();
                                  setLayerAudioPlayingId(null);
                                  return;
                                }
                                if (layerAudioPreviewRef.current) {
                                  layerAudioPreviewRef.current.pause();
                                }
                                const a = new Audio(layerAudio.src);
                                a.volume = layerAudio.volume ?? 0.9;
                                layerAudioPreviewRef.current = a;
                                a.onended = () => setLayerAudioPlayingId(null);
                                a.play()
                                  .then(() => setLayerAudioPlayingId(activeLayerObj.id))
                                  .catch(() => setLayerAudioPlayingId(null));
                              }}
                              aria-label={isPlayingThis ? 'Jeda Audio Layer' : 'Putar Audio Layer'}
                              className="w-7 h-7 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shrink-0"
                            >
                              {isPlayingThis ? (
                                <Pause className="w-3.5 h-3.5" />
                              ) : (
                                <Play className="w-3.5 h-3.5 ml-0.5" />
                              )}
                            </button>
                            <div className="min-w-0">
                              <div className="text-[11px] font-semibold text-emerald-950 truncate">
                                {layerAudio.name}
                              </div>
                              <div className="text-[10px] font-mono text-emerald-700">
                                {layerAudio.durationSeconds
                                  ? `${layerAudio.durationSeconds}s`
                                  : 'Audio Layer'}{' '}
                                · {layerAudio.autostart ? 'Autostart' : 'Manual'}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              layerAudioPreviewRef.current?.pause();
                              setLayerAudioPlayingId(null);
                              onUpdateLayer(activeLayerObj.id, { audio: undefined });
                            }}
                            title="Hapus audio layer"
                            aria-label="Hapus audio layer"
                            className="p-1 rounded text-emerald-700 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-[11px] text-slate-600 mb-1">
                            <span>Volume Audio Layer</span>
                            <span className="font-mono">
                              {Math.round((layerAudio.volume ?? 0.9) * 100)}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={Math.round((layerAudio.volume ?? 0.9) * 100)}
                            onChange={(e) =>
                              onUpdateLayer(activeLayerObj.id, {
                                audio: {
                                  ...layerAudio,
                                  volume: Number(e.target.value) / 100,
                                },
                              })
                            }
                            className="w-full accent-emerald-600"
                          />
                        </div>

                        <div className="space-y-1.5 pt-0.5">
                          <label className="flex items-center justify-between text-[11px] text-slate-700 cursor-pointer">
                            <span>Putar otomatis saat layer muncul</span>
                            <input
                              type="checkbox"
                              checked={layerAudio.autostart !== false}
                              onChange={(e) =>
                                onUpdateLayer(activeLayerObj.id, {
                                  audio: { ...layerAudio, autostart: e.target.checked },
                                })
                              }
                              className="accent-emerald-600"
                            />
                          </label>
                          <label className="flex items-center justify-between text-[11px] text-slate-700 cursor-pointer">
                            <span>Putar berulang (Loop)</span>
                            <input
                              type="checkbox"
                              checked={Boolean(layerAudio.loop)}
                              onChange={(e) =>
                                onUpdateLayer(activeLayerObj.id, {
                                  audio: { ...layerAudio, loop: e.target.checked },
                                })
                              }
                              className="accent-emerald-600"
                            />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-500">
                        Belum ada audio khusus untuk layer ini. Unggah file MP3/WAV agar narasi penjelasan topik otomatis berputar saat layer dibuka.
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </aside>
  );
};
