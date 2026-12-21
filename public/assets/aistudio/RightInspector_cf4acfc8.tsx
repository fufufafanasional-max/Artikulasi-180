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
  LayerTemplateId,
  LineArrowHead,
  LineDashStyle,
  MarkerCardTheme,
  MarkerIconType,
  MarkerPulseStyle,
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
  EMPHASIS_ANIMATIONS,
  ENTRANCE_ANIMATIONS,
  EXIT_ANIMATIONS,
  FONT_FAMILY_OPTIONS,
  SLIDE_TRANSITIONS,
} from '../data/designSystem';
import { formatIconDisplayName } from '../utils/iconLibrary';
import {
  CHARACTER_EXPRESSIONS,
  CHARACTER_POSES,
  CHARACTER_PROFILES,
  getCharacterProfile,
} from '../data/characters';
import { sanitizeSafeVideoSrc } from '../utils/storylineFeatures';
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
  onOpenMediaLibrary?: () => void;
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
  }) => void;
  onAddTrigger: (trigger: Omit<SlideTrigger, 'id'>) => void;
  onDeleteTrigger: (triggerId: string) => void;
  onOpenTriggerWizard: () => void;
  onOpenVariables: () => void;
  onUpdateSlideAudio: (audio: SlideAudio | undefined) => void;
  onUpdateLayerAudio?: (layerId: string, audio: SlideAudio | undefined) => void;
  activeScene?: Scene;
  onUpdateSceneAudio?: (sceneId: string, audio: SlideAudio | undefined) => void;
  onReplayExitAnimation?: (elementId: string) => void;
  audioFocusNonce?: number;
  audioFocusScope?: { nonce: number; scope?: 'scene' | 'slide' | 'layer'; layerId?: string };
  onDeleteQuiz?: () => void;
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
  onOpenMediaLibrary,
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
  onDeleteTrigger,
  onOpenTriggerWizard,
  onOpenVariables,
  onUpdateSlideAudio,
  onUpdateLayerAudio,
  activeScene,
  onUpdateSceneAudio,
  onReplayExitAnimation,
  audioFocusNonce,
  audioFocusScope,
  onDeleteQuiz,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('properties');
  const [audioTargetKey, setAudioTargetKey] = useState<string>(activeLayerId);
  const [layerAudioPlayingId, setLayerAudioPlayingId] = useState<string | null>(null);
  const layerAudioPreviewRef = React.useRef<HTMLAudioElement | null>(null);
  const layerAudioInputRef = React.useRef<HTMLInputElement | null>(null);
  const markerMediaInputRef = React.useRef<HTMLInputElement | null>(null);
  const markerAudioInputRef = React.useRef<HTMLInputElement | null>(null);
  const [renamingLayerId, setRenamingLayerId] = useState<string | null>(null);
  const [renamingLayerDraft, setRenamingLayerDraft] = useState<string>('');
  const [layerAudioError, setLayerAudioError] = useState<string | null>(null);

  useEffect(() => {
    setAudioTargetKey((prev) => (prev === '__scene__' ? prev : activeLayerId));
  }, [activeLayerId]);

  useEffect(() => {
    setAudioTargetKey(activeLayerId);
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
    if (audioFocusScope.scope === 'scene') {
      setAudioTargetKey('__scene__');
    } else if (audioFocusScope.scope === 'layer' && audioFocusScope.layerId) {
      setAudioTargetKey(audioFocusScope.layerId);
    } else if (audioFocusScope.scope === 'slide') {
      const base = slide.layers.find((l) => l.kind === 'base') ?? slide.layers[0];
      if (base) setAudioTargetKey(base.id);
    }
  }, [audioFocusScope, slide.layers]);

  // Switch to Properties tab when user selects an object from the canvas
  useEffect(() => {
    if (selectedElement?.id) {
      setActiveTab('properties');
    }
  }, [selectedElement?.id]);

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
    selectedElement.type !== 'video';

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
  const totalAudioCount =
    (activeScene?.audio?.src ? 1 : 0) +
    (slide.audio?.src ? 1 : 0) +
    slide.layers.filter((l) => l.kind !== 'base' && Boolean(l.audio?.src)).length;

  return (
    <aside
      aria-label="Panel Properti, Audio, Interaksi, dan Layer"
      className="w-[304px] bg-white border-l border-slate-200 flex flex-col shrink-0 min-h-0"
    >
      {/* Clean 4-Tab Segmented Navigation Header */}
      <div className="px-3 pt-2.5 pb-2 border-b border-slate-200 bg-slate-50/70 shrink-0">
        <div
          role="tablist"
          aria-label="Navigasi Panel Kanan"
          className="grid grid-cols-4 gap-0.5 p-0.5 rounded-lg bg-slate-200/75"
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
                className={`flex items-center justify-center gap-1 py-1.5 px-1 rounded-md text-[11px] font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'text-[#0078B8]' : 'text-slate-400'
                  }`}
                />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`text-[10px] font-mono tabular-nums ${
                      isActive ? 'text-[#0078B8]' : 'text-slate-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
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

                        {onOpenMediaLibrary && (
                          <button
                            type="button"
                            onClick={onOpenMediaLibrary}
                            className="w-full h-8 px-3 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <FolderOpen className="w-3.5 h-3.5 text-[#0078B8]" />
                            <span>Pilih dari Pustaka Media</span>
                          </button>
                        )}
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
                      Boolean(
                        selectedElement.backgroundGradient ||
                          (selectedElement.bgColor &&
                            selectedElement.bgColor !== 'transparent' &&
                            selectedElement.bgColor !== 'none')
                      );
                    const hasStroke =
                      Boolean(selectedElement.borderColor) &&
                      (selectedElement.borderWidth ?? (curDef.isLine ? 4 : 2)) > 0;
                    const shapeMode: 'both' | 'fill-only' | 'outline-only' = !hasFill
                      ? 'outline-only'
                      : hasStroke
                      ? 'both'
                      : 'fill-only';
                    const quickShapeIds = [
                      'rectangle',
                      'rounded-rectangle',
                      'oval',
                      'triangle',
                      'diamond',
                      'right-arrow',
                      'star-5',
                      'callout-rounded-rect',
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
                    const isBlobVideo = Boolean(selectedElement.src?.startsWith('blob:'));
                    return (
                      <div className="space-y-2.5">
                        {safeVideoPreviewSrc && (
                          <div className="space-y-1">
                            <span className="block text-[11px] font-medium text-slate-500">
                              Tes Putar &amp; Suara Video
                            </span>
                            <video
                              key={`${selectedElement.id}-${safeVideoPreviewSrc}`}
                              src={safeVideoPreviewSrc}
                              controls
                              playsInline
                              muted={Boolean(selectedElement.videoMuted)}
                              className="w-full h-32 rounded-md bg-slate-950 object-contain border border-slate-200"
                            />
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
                        <p className="text-[10px] text-slate-500 leading-snug">
                          Di kanvas editor video sengaja dibisukan agar tidak bertabrakan. Saat Preview/Ekspor, suara video tetap diputar (jika browser menahan autoplay bersuara, tombol Aktifkan Suara muncul otomatis).
                        </p>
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
                    const isInvisible = Boolean(selectedElement.hotspotInvisible);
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
                              ? 'Di Editor tampil sebagai zona hijau transparan agar mudah ditempatkan di atas gambar, namun 100% tak terlihat saat diputar.'
                              : 'Area hotspot akan tampil terlihat dengan warna latar dan teksnya saat diputar.'}
                          </p>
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

                  {/* SLIDER CONTROLS */}
                  {selectedElement.type === 'slider' && (
                    <div className="space-y-2 pb-2 border-b border-slate-100">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">
                          Variabel Terhubung
                        </label>
                        <select
                          value={selectedElement.variableName ?? variableNames[0] ?? 'tingkatRisiko'}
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
                    </div>
                  )}

                  {/* INPUT FIELD CONTROLS */}
                  {selectedElement.type === 'input-field' && (
                    <div className="space-y-2 pb-2 border-b border-slate-100">
                      <select
                        value={selectedElement.variableName ?? variableNames[0] ?? 'namaPeserta'}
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
                      <input
                        type="text"
                        value={selectedElement.placeholder ?? ''}
                        onChange={(e) =>
                          onUpdateElement(selectedElement.id, { placeholder: e.target.value })
                        }
                        placeholder="Placeholder input..."
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                      />
                    </div>
                  )}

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
                          className="col-span-2 px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800"
                        >
                          {FONT_FAMILY_OPTIONS.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.label}
                            </option>
                          ))}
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
                                        backgroundGradient: '',
                                      });
                                    }}
                                    title={hex}
                                    aria-label={`Ubah warna latar objek ke ${hex}`}
                                    className={`w-4 h-4 rounded-xs border transition-transform hover:scale-110 ${
                                      !selectedElement.backgroundGradient &&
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

                  {/* Overall Object Opacity & Corner Radius */}
                  {(() => {
                    const showCornerRadius =
                      selectedElement.type !== 'shape' ||
                      selectedElement.shapeVariant === 'rectangle' ||
                      selectedElement.shapeVariant === 'rounded-rectangle' ||
                      selectedElement.shapeVariant === 'rounded-rect' ||
                      !selectedElement.shapeVariant;
                    return (
                      <div className="space-y-2.5 pt-1">
                        <div className={`grid ${showCornerRadius ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
                          <div>
                            <div className="flex items-center justify-between text-[11px] mb-1">
                              <span className="text-slate-500 font-medium">Opasitas Objek</span>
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
                                <span className="text-slate-500 font-medium">Sudut Melengkung</span>
                                <span className="font-mono text-slate-700 tabular-nums">
                                  {selectedElement.borderRadius ?? 0}px
                                </span>
                              </div>
                              <input
                                type="range"
                                aria-label="Sudut Melengkung"
                                min={0}
                                max={48}
                                step={2}
                                value={selectedElement.borderRadius ?? 0}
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

                  {/* Pro Tepian / Shape Outline (Color, Weight, Dashes & Line Arrows) */}
                  {(() => {
                    const isFlowLine =
                      selectedElement.type === 'shape' &&
                      Boolean(getShapeDefinition(selectedElement.shapeVariant).isLine);
                    const activeBorderWidth = selectedElement.borderColor
                      ? selectedElement.borderWidth ?? (isFlowLine ? 4 : 2)
                      : 0;
                    const activeDash: LineDashStyle = selectedElement.borderStyle ?? 'solid';

                    return (
                      <div className="p-2.5 rounded-lg bg-slate-50/90 border border-slate-200/90 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-700">
                            {isFlowLine ? 'Garis & Flow Outline' : 'Tepian / Garis Tepi (Outline)'}
                          </span>
                          {!isFlowLine && selectedElement.borderColor && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateElement(selectedElement.id, {
                                  borderColor: '',
                                  borderWidth: 0,
                                })
                              }
                              className="text-[10px] font-semibold text-red-600 hover:underline"
                            >
                              Tanpa Tepian
                            </button>
                          )}
                        </div>

                        {/* Outline Color (with Alpha inside Picker) + Weight */}
                        <div className="flex items-center gap-1.5">
                          <ColorOpacityPicker
                            ariaLabel="Warna dan Transparansi Garis Tepi"
                            color={selectedElement.borderColor || '#0284C7'}
                            showOpacity
                            separateOpacity={false}
                            compactSwatchOnly
                            quickSwatches={courseColorSwatches}
                            onChange={(nextColor, alpha) => {
                              if (nextColor.startsWith('#')) {
                                onRecordRecentColor?.(nextColor);
                              }
                              onUpdateElement(selectedElement.id, {
                                borderColor: alpha <= 0.005 ? '' : nextColor,
                                borderWidth:
                                  alpha <= 0.005
                                    ? 0
                                    : Math.max(1, selectedElement.borderWidth || (isFlowLine ? 4 : 2)),
                              });
                            }}
                            onTransparentClick={() =>
                              onUpdateElement(selectedElement.id, {
                                borderColor: '',
                                borderWidth: 0,
                              })
                            }
                          />
                          <EyedropperButton
                            compact
                            slide={slide}
                            logoSrc={slideMasterLogoSrc}
                            ariaLabel="Pipet ambil warna garis tepi dari kanvas"
                            onPickColor={(hex) => {
                              onRecordRecentColor?.(hex);
                              onUpdateElement(selectedElement.id, {
                                borderColor: hex,
                                borderWidth: Math.max(1, selectedElement.borderWidth || (isFlowLine ? 4 : 2)),
                              });
                            }}
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between text-[10px] text-slate-500 mb-0.5">
                              <span>Ketebalan (Weight)</span>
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
                                  borderColor: w > 0 ? selectedElement.borderColor || '#0284C7' : '',
                                });
                              }}
                              className="w-full accent-[#0078B8] h-1.5 cursor-pointer"
                            />
                          </div>
                        </div>

                        {/* Dashes / Line Style Selector */}
                        <div className="space-y-1">
                          <span className="block text-[10px] font-semibold text-slate-500">
                            Gaya Garis (Dashes)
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
                                            borderColor: selectedElement.borderColor || '#0284C7',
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

                        {/* Arrowheads for Flow Lines */}
                        {isFlowLine && (
                          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/70">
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
                      ).map(([preset, lbl]) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            onUpdateElement(selectedElement.id, { shadow: preset })
                          }
                          className={`py-1 rounded-md text-[10px] font-medium transition-all ${
                            (selectedElement.shadow ?? 'none') === preset
                              ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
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
                        {(['Dasar', 'Kekinian', 'Dinamis', 'Sinematik'] as const).map((grp) => (
                          <optgroup key={grp} label={grp}>
                            {ENTRANCE_ANIMATIONS.filter((a) => a.group === grp).map((anim) => (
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
                        {(['Halus', 'Tarik Perhatian', 'Ritme', 'Cahaya & 3D'] as const).map(
                          (grp) => (
                            <optgroup key={grp} label={grp}>
                              {EMPHASIS_ANIMATIONS.filter((e) => e.group === grp).map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                  {emp.label}
                                </option>
                              ))}
                            </optgroup>
                          )
                        )}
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
                        {(['Dasar', 'Kekinian'] as const).map((grp) => (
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
                </InspectorSection>

                {/* SECTION E: EFEK SUARA OBJEK (100 SFX) */}
                <InspectorSection
                  title="Efek Suara (100 SFX)"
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
                      Tambahkan efek bunyi klik, whoosh, notifikasi, atau reward untuk objek ini.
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
                        ? 'Tutup Daftar 100 SFX'
                        : selectedElement.soundEffect?.sfxId
                        ? 'Ganti Efek Suara'
                        : 'Pilih dari 100 Sound Effect'}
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
                          placeholder="Cari efek suara (pop, bell, whoosh...)"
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
                        {SOUND_EFFECT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat} (10)
                          </option>
                        ))}
                      </select>
                      <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-md">
                        {SOUND_EFFECT_CATALOG.filter((item) => {
                          if (sfxCategory !== 'Semua' && item.category !== sfxCategory)
                            return false;
                          if (sfxSearch.trim()) {
                            const q = sfxSearch.trim().toLowerCase();
                            return (
                              item.name.toLowerCase().includes(q) ||
                              item.category.toLowerCase().includes(q) ||
                              item.id.toLowerCase().includes(q)
                            );
                          }
                          return true;
                        }).map((item) => {
                          const isChosen = selectedElement.soundEffect?.sfxId === item.id;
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
                                <div className="truncate">{item.name}</div>
                                <div className="text-[10px] text-slate-400 font-normal truncate">
                                  {item.category}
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

        {/* ==================== TAB 2: AUDIO & NARASI (SCENE, SLIDE & PER LAYER) ==================== */}
        {activeTab === 'audio' && (() => {
          const isTargetScene = audioTargetKey === '__scene__' && Boolean(activeScene && onUpdateSceneAudio);
          const audioTargetLayer =
            slide.layers.find((l) => l.id === audioTargetKey) ?? slide.layers[0];
          const isTargetBase = !isTargetScene && (!audioTargetLayer || audioTargetLayer.kind === 'base');
          const targetAudio = isTargetScene
            ? activeScene?.audio
            : isTargetBase
            ? slide.audio
            : audioTargetLayer?.audio;
          const sceneSlidesList = activeScene
            ? allSlides.filter((s) => s.sceneId === activeScene.id)
            : [];
          const targetCanvasText = isTargetScene
            ? sceneSlidesList
                .flatMap((s) => s.layers.flatMap((l) => l.elements))
                .map((el) => (el.text || '').trim())
                .filter((t) => t.length > 1)
                .slice(0, 12)
                .join('. ')
            : (audioTargetLayer?.elements ?? [])
                .map((el) => (el.text || '').trim())
                .filter((t) => t.length > 1)
                .join('. ');

          return (
            <div>
              <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/80 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-700">
                    Target Suara / Voiceover
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 tabular-nums">
                    {totalAudioCount} aktif
                  </span>
                </div>
                <select
                  aria-label="Pilih Target Audio (Scene, Slide, atau Layer)"
                  value={isTargetScene ? '__scene__' : (audioTargetLayer?.id ?? '')}
                  onChange={(e) => {
                    const nextKey = e.target.value;
                    setAudioTargetKey(nextKey);
                    if (nextKey !== '__scene__') {
                      onSelectLayer(nextKey);
                    }
                  }}
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0078B8]"
                >
                  {activeScene && onUpdateSceneAudio && (
                    <option value="__scene__">
                      Scene: {activeScene.title} (Lintas Slide)
                      {activeScene.audio?.src ? ' ✓ (Ada Suara)' : ' (Kosong)'}
                    </option>
                  )}
                  {slide.layers.map((lyr) => {
                    const hasAud =
                      lyr.kind === 'base'
                        ? Boolean(slide.audio?.src)
                        : Boolean(lyr.audio?.src);
                    return (
                      <option key={lyr.id} value={lyr.id}>
                        {lyr.kind === 'base'
                          ? `Slide ${slide.numberLabel}: Base Layer`
                          : `Layer: ${lyr.name}`}
                        {hasAud ? ' ✓ (Ada Suara)' : ' (Kosong)'}
                      </option>
                    );
                  })}
                </select>

                {/* Multi-level quick track switcher (Scene + Slide + all Layers) */}
                <div className="flex flex-wrap items-center gap-1 pt-0.5">
                  {activeScene && onUpdateSceneAudio && (
                    <button
                      type="button"
                      onClick={() => setAudioTargetKey('__scene__')}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-semibold border transition-colors ${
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
                    const hasAud = isBase ? Boolean(slide.audio?.src) : Boolean(lyr.audio?.src);
                    const isSelectedTarget = !isTargetScene && audioTargetLayer?.id === lyr.id;
                    return (
                      <button
                        key={`aud-chip-${lyr.id}`}
                        type="button"
                        onClick={() => {
                          setAudioTargetKey(lyr.id);
                          onSelectLayer(lyr.id);
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-semibold border transition-colors max-w-[130px] ${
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
                          {isBase ? 'Slide' : lyr.name}
                        </span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => onAddLayer('modal-card')}
                    title="Tambah layer baru lalu beri audio khusus pada layer tersebut"
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10.5px] font-semibold border border-dashed border-slate-300 bg-white text-slate-600 hover:border-[#0078B8] hover:text-[#0078B8] transition-colors"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    <span>Layer</span>
                  </button>
                </div>

                {isTargetScene && activeScene && (
                  <p className="text-[10.5px] text-sky-800 leading-snug">
                    Audio Scene <strong>{activeScene.title}</strong> diputar lintas slide dalam scene ini (otomatis mengecil pelan saat narasi slide/layer berbicara).
                  </p>
                )}
                {!isTargetScene && !isTargetBase && audioTargetLayer && (
                  <p className="text-[10.5px] text-emerald-700 leading-snug">
                    Mengatur suara khusus <strong>{audioTargetLayer.name}</strong> — independen dari audio Scene, Slide, maupun Layer lainnya.
                  </p>
                )}
              </div>
              <SlideAudioPanel
                key={
                  isTargetScene
                    ? `scene-${activeScene?.id ?? 'default'}`
                    : `${slide.id}-${audioTargetLayer?.id ?? 'base'}`
                }
                slideId={
                  isTargetScene
                    ? `scene:${activeScene?.id ?? 'default'}`
                    : `${slide.id}:${audioTargetLayer?.id ?? 'base'}`
                }
                slideLabel={
                  isTargetScene && activeScene
                    ? `Scene ${activeScene.title}`
                    : isTargetBase
                    ? slide.numberLabel
                    : `${slide.numberLabel} · ${audioTargetLayer.name}`
                }
                slideNotes={isTargetBase ? slide.notes : ''}
                slideCanvasText={targetCanvasText}
                audio={targetAudio}
                onChangeAudio={(nextAudio) => {
                  if (isTargetScene && activeScene && onUpdateSceneAudio) {
                    onUpdateSceneAudio(activeScene.id, nextAudio);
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
                focusNonce={audioFocusNonce}
              />
            </div>
          );
        })()}

        {/* ==================== TAB 3: INTERAKSI / TRIGGERS ==================== */}
        {activeTab === 'triggers' && (
          <div className="divide-y divide-slate-200">
            <div className="px-4 py-3 flex items-center justify-between gap-2 bg-slate-50/40">
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  Triggers ({slide.triggers.length})
                </div>
                <div className="text-[11px] text-slate-500">
                  Aksi klik, navigasi & variabel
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

            <div className="px-4 py-3 space-y-3">
              <button
                type="button"
                onClick={() => setShowTriggerForm((v) => !v)}
                aria-label="Form Trigger Cepat"
                className="w-full py-1.5 px-3 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
              >
                {showTriggerForm ? 'Tutup Form Cepat' : '+ Tambah Trigger Cepat'}
              </button>

              {showTriggerForm && (
                <form
                  onSubmit={handleCreateTrigger}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5 text-xs"
                >
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Aksi (Action)
                    </label>
                    <select
                      value={newAction}
                      onChange={(e) => setNewAction(e.target.value as TriggerAction)}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                    >
                      <option value="jump-scene">Jump to scene (Lompat Scene)</option>
                      <option value="jump-slide">Jump to slide</option>
                      <option value="next-slide">Next slide</option>
                      <option value="show-layer">Show layer</option>
                      <option value="hide-layer">Hide layer</option>
                      <option value="complete-course">Complete course</option>
                    </select>
                  </div>

                  {newAction === 'jump-scene' && (
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Target Scene
                      </label>
                      <select
                        value={newTargetId}
                        onChange={(e) => setNewTargetId(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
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
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Target Slide
                      </label>
                      <select
                        value={newTargetId}
                        onChange={(e) => setNewTargetId(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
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
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Target Layer
                      </label>
                      <select
                        value={newTargetId}
                        onChange={(e) => setNewTargetId(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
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
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Objek Pemicu
                    </label>
                    <select
                      value={newSourceId || selectedElement?.id || ''}
                      onChange={(e) => setNewSourceId(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                    >
                      {allSlideElements.map((el) => (
                        <option key={el.id} value={el.id}>
                          {el.name}
                        </option>
                      ))}
                      <option value="slide">Slide ini</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Saat (When)
                    </label>
                    <select
                      value={newEvent}
                      onChange={(e) => setNewEvent(e.target.value as TriggerEvent)}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                    >
                      <option value="click">User clicks</option>
                      <option value="timeline-start">Timeline starts</option>
                      <option value="timeline-end">Timeline ends</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowTriggerForm(false)}
                      className="px-2.5 py-1.5 rounded-md text-slate-600 hover:bg-slate-200/70"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white font-semibold inline-flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Simpan</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-1.5">
                {slide.triggers.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">
                    Belum ada trigger interaksi pada slide ini.
                  </p>
                ) : (
                  slide.triggers.map((trg) => (
                    <div
                      key={trg.id}
                      className="px-3 py-2.5 rounded-md bg-white border border-slate-200 flex items-start justify-between gap-2 hover:border-slate-300 transition-colors"
                    >
                      <p className="text-xs text-slate-700 leading-relaxed">{trg.description}</p>
                      <button
                        type="button"
                        onClick={() => onDeleteTrigger(trg.id)}
                        aria-label={`Hapus trigger ${trg.description}`}
                        className="text-slate-400 hover:text-red-600 shrink-0 p-0.5 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: SLIDE LAYERS ==================== */}
        {activeTab === 'layers' && (
          <div className="divide-y divide-slate-200">
            <div className="px-4 py-3 space-y-2.5 bg-slate-50/40">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-slate-900">
                    Slide Layers ({slide.layers.length})
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Lapisan pop-up, drawer & konten tambahan
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onAddLayer('modal-card')}
                  aria-label="Tambah Slide Layer Baru"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white text-[11px] font-semibold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Layer</span>
                </button>
              </div>

              {/* 1-Click Layer Templates */}
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Tambah Cepat dari Template
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {LAYER_TEMPLATE_OPTIONS.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => onAddLayer(tpl.id)}
                      title={tpl.description}
                      className="text-left px-2 py-1.5 rounded-md border border-slate-200 bg-white hover:border-[#0078B8] hover:bg-sky-50/50 transition-colors"
                    >
                      <div className="text-[11px] font-semibold text-slate-800 truncate">
                        + {tpl.label}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{tpl.description}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-4 py-3 space-y-1.5">
              {slide.layers.map((layer: SlideLayer) => {
                const isActive = layer.id === activeLayerId;
                const isRenaming = renamingLayerId === layer.id;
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
                    className={`rounded-md border px-2.5 py-2 flex items-center justify-between gap-2 transition-colors ${
                      isActive
                        ? 'bg-sky-50/80 border-[#0078B8] text-slate-950'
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
                          className="w-full px-2 py-1 rounded border border-[#0078B8] bg-white text-xs font-semibold text-slate-900 focus:outline-none"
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
                          if (layer.kind !== 'base' && onRenameLayer) {
                            setRenamingLayerId(layer.id);
                            setRenamingLayerDraft(layer.name);
                          }
                        }}
                        className="text-left flex-1 min-w-0"
                      >
                        <div className="text-xs font-semibold truncate">{layer.name}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5 flex-wrap">
                          <span>{layer.elements.length} objek</span>
                          {layer.kind !== 'base' && layer.hideBaseLayer && (
                            <span>· Sembunyikan Base</span>
                          )}
                          {layer.kind !== 'base' && !layer.hideBaseLayer && layer.dimBaseLayer && (
                            <span>· Redup</span>
                          )}
                          {layer.kind !== 'base' && layer.pauseBaseTimeline && (
                            <span className="text-amber-700 font-medium">· Jeda Base</span>
                          )}
                          {((layer.kind === 'base' && Boolean(slide.audio?.src)) ||
                            (layer.kind !== 'base' && Boolean(layer.audio?.src))) && (
                            <span className="text-emerald-700 font-medium inline-flex items-center gap-0.5">
                              · <Volume2 className="w-3 h-3" /> Audio
                            </span>
                          )}
                        </div>
                      </button>
                    )}

                    {layer.kind !== 'base' && !isRenaming && (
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
                            className="p-1 rounded-md text-slate-400 hover:text-slate-700 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {onDuplicateLayer && (
                          <button
                            type="button"
                            onClick={() => onDuplicateLayer(layer.id)}
                            title="Duplikat layer"
                            aria-label={`Duplikat layer ${layer.name}`}
                            className="p-1 rounded-md text-slate-400 hover:text-[#0078B8] transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleDimLayer(layer.id)}
                          title="Toggle redupkan Base Layer"
                          aria-label={`Redupkan base layer untuk ${layer.name}`}
                          className={`p-1 rounded-md transition-colors ${
                            layer.dimBaseLayer
                              ? 'text-[#0078B8] bg-sky-100'
                              : 'text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteLayer(layer.id)}
                          aria-label={`Hapus layer ${layer.name}`}
                          className="p-1 rounded-md text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
                  <div className="px-4 py-3 text-[11px] text-slate-500">
                    Pilih salah satu <strong>Slide Layer tambahan</strong> di atas (atau buat dari template cepat) untuk mengatur <strong>Perilaku Layer</strong>, <strong>Transisi Masuk</strong>, dan <strong>Audio Narasi Khusus Layer</strong>.
                  </div>
                );
              }
              const layerAudio = activeLayerObj.audio;
              const isPlayingThis = layerAudioPlayingId === activeLayerObj.id;

              return (
                <div className="px-4 py-3.5 space-y-4 bg-slate-50/40">
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      Pengaturan Layer: {activeLayerObj.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Perilaku, transisi & audio saat layer dibuka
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
                        value={activeLayerObj.transitionIn ?? 'fade'}
                        onChange={(e) =>
                          onUpdateLayer(activeLayerObj.id, {
                            transitionIn: e.target.value as SlideTransitionType,
                          })
                        }
                        className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
                      >
                        {SLIDE_TRANSITIONS.map((tr) => (
                          <option key={tr.id} value={tr.id}>
                            {tr.label}
                          </option>
                        ))}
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
