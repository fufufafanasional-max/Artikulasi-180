import React, { useRef, useState, useEffect } from 'react';
import {
  CanvasElement,
  CollaboratorPresence,
  ElementFontFamily,
  Slide,
  SlideLayer,
  SlideMasterConfig,
} from '../types/course';
import { sanitizeSafeImageSrc } from '../utils/courseLogic';
import {
  getActiveCaptionCue,
  sanitizeSafeVideoSrc,
} from '../utils/storylineFeatures';
import {
  computeKaraokeWordIndex,
  getSingleLineCaptionWindow,
  resolveCaptionVisualStyleClass,
} from '../utils/subtitleEngine';
import { buildCharacterSvgDataUrl } from '../data/characters';
import { getEasingCss, getSlidePatternCss } from '../data/designSystem';
import { playSoundEffect } from '../utils/soundEffects';
import {
  Lock,
  Unlock,
  SlidersHorizontal,
  Image as ImageIcon,
  Film,
  Trash2,
  Copy,
  ClipboardPaste,
  FlipHorizontal2,
  ArrowUpToLine,
  ArrowDownToLine,
  EyeOff,
  Paintbrush,
  Sparkles,
  RotateCw,
  Crop,
  Group,
  Ungroup,
  Check,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Highlighter,
  RemoveFormatting,
  AlignHorizontalSpaceAround,
  AlignVerticalSpaceAround,
  Maximize2,
  Minimize2,
  PanelLeft,
  PanelRight,
  PanelBottom,
  Layers,
  Crosshair,
  Volume2,
  Eye,
  Plus,
  Minus,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Pencil,
  ExternalLink,
  X,
  Hand,
} from 'lucide-react';
import { ShapeGraphic } from './ShapeGalleryPopover';
import {
  computeSmartMarkerPopupOffset,
  getLinkedShowLayerId,
  getMarkerCardClasses,
  getMarkerIconOption,
} from '../utils/interactiveOverlays';
import {
  applyColorOpacity,
  getCssBorderStyle,
  resolveShapeEffectStyles,
} from '../utils/shapeEffects';
import {
  buildElementTransformCss,
  computeCtrlClickSelection,
  computeFitInsideStage,
  computeMarqueeIntersectingIds,
  computeMultiAlign,
  computeMultiDistribute,
  computeMultiResizePatches,
  computeResizeFromHandle,
  computeSelectionBounds as computeBoxSelectionBounds,
  computeSmartGuides,
  computeSmartResizeSnap,
  EqualGapGuide,
  isElementOutsideStage,
  LayerArrangeAction,
  MultiResizeItemOrigin,
  ResizeHandleDir,
  resolveElementShadowCss,
  resolveFontFamilyCss,
  SameSizeGuide,
  SmartGuideLine,
  StageAlignAction,
} from '../utils/canvasTransform';
import {
  computeEdgeCropDrag,
  computePointerAngleDeg,
  computeResetEdgeCrop,
  expandSelectionWithGroups,
  getGroupMemberIds,
  getImageCropImgStyle,
  getImageEdgeCropInsets,
  getImageMaskContainerStyle,
  getSelectionGroupId,
  getUncroppedGhostFrame,
  IMAGE_MASK_PRESETS,
  ImageCropInsets,
} from '../utils/studioProTools';
import { getLucideIconComponent } from '../utils/iconLibrary';
import {
  plainTextToRichHtml,
  sanitizeRichTextHtml,
  stripInlineColorFromRichHtml,
  stripRichTextToPlain,
} from '../utils/richText';

import {
  getQuizTypeMeta,
  getRelativeLuminance,
  isLegacyQuizHeaderElement,
  parseCssColorToRgb,
  QuizVisualTheme,
} from '../utils/quizTheme';

const POPUP_FONT_OPTIONS: { id: ElementFontFamily; label: string; css: string }[] = [
  { id: 'sans', label: 'DM Sans', css: "'DM Sans', sans-serif" },
  { id: 'display', label: 'Plus Jakarta Sans', css: "'Plus Jakarta Sans', sans-serif" },
  { id: 'poppins', label: 'Poppins', css: "'Poppins', sans-serif" },
  { id: 'montserrat', label: 'Montserrat', css: "'Montserrat', sans-serif" },
  { id: 'nunito', label: 'Nunito', css: "'Nunito', sans-serif" },
  { id: 'space-grotesk', label: 'Space Grotesk', css: "'Space Grotesk', sans-serif" },
  { id: 'playfair', label: 'Playfair Display', css: "'Playfair Display', Georgia, serif" },
  { id: 'merriweather', label: 'Merriweather', css: "'Merriweather', Georgia, serif" },
  { id: 'serif', label: 'Georgia Serif', css: "Georgia, serif" },
  { id: 'mono', label: 'JetBrains Mono', css: "'JetBrains Mono', monospace" },
];

interface SlideCanvasProps {
  slide: Slide;
  slideIndex?: number;
  totalSlides?: number;
  slideMaster?: SlideMasterConfig;
  quizTheme?: QuizVisualTheme;
  activeLayer: SlideLayer;
  selectedElementId: string | null;
  selectedElementIds: string[];
  onSelectElement: (elementId: string | null) => void;
  onSelectElements: (elementIds: string[]) => void;
  onUpdateElement: (elementId: string, patch: Partial<CanvasElement>) => void;
  onUpdateElementsBatch?: (patches: Record<string, Partial<CanvasElement>>) => void;
  onDeleteElement: (elementId: string) => void;
  onDeleteElements?: (elementIds: string[]) => void;
  onDuplicateElement?: (elementId: string) => void;
  onDuplicateElements?: (elementIds: string[]) => void;
  onGroupSelected?: () => void;
  onUngroupSelected?: () => void;
  onCopyElement?: (elementId: string) => void;
  onPasteElement?: () => void;
  hasCopiedElement?: boolean;
  onArrangeElement?: (elementId: string, action: LayerArrangeAction) => void;
  onCopyStyle?: (elementId: string) => void;
  onApplyCopiedStyle?: (elementId: string) => void;
  hasCopiedStyle?: boolean;
  isFormatPainterActive?: boolean;
  onCancelFormatPainter?: () => void;
  isAnimationPainterActive?: boolean;
  onApplyCopiedAnimation?: (elementId: string) => void;
  onCancelAnimationPainter?: () => void;
  onDropFileToCanvas?: (file: File, coords: { x: number; y: number }) => void;
  onZoomChange?: (nextZoom: number | null) => void;
  onCursorMove?: (coords: { x: number; y: number } | null) => void;
  remoteCollaborators: CollaboratorPresence[];
  showGrid: boolean;
  showRulers: boolean;
  zoomOverride: number | null;
  onComputedScaleChange?: (fitScale: number) => void;
  playheadTime: number;
  isPlayingTimeline: boolean;
  animationKey: number;
  previewExitTrigger?: { elementId: string; nonce: number } | null;
  onOpenQuizForm?: () => void;
  onDeleteQuiz?: () => void;
  showLeftPanel?: boolean;
  onToggleLeftPanel?: () => void;
  showRightPanel?: boolean;
  onToggleRightPanel?: () => void;
  isTimelineCollapsed?: boolean;
  onToggleTimelineCollapsed?: () => void;
  isWideCanvasMode?: boolean;
  onToggleWideCanvasMode?: () => void;
  onSelectLayer?: (layerId: string) => void;
  onAddLayer?: () => void;
}

const STAGE_W = 960;
const STAGE_H = 540;

type DragMode =
  | 'move'
  | 'resize-nw'
  | 'resize-n'
  | 'resize-ne'
  | 'resize-e'
  | 'resize-se'
  | 'resize-s'
  | 'resize-sw'
  | 'resize-w'
  | 'multi-resize-nw'
  | 'multi-resize-n'
  | 'multi-resize-ne'
  | 'multi-resize-e'
  | 'multi-resize-se'
  | 'multi-resize-s'
  | 'multi-resize-sw'
  | 'multi-resize-w'
  | 'crop-nw'
  | 'crop-n'
  | 'crop-ne'
  | 'crop-e'
  | 'crop-se'
  | 'crop-s'
  | 'crop-sw'
  | 'crop-w'
  | 'marker-popup'
  | 'rotate'
  | 'image-crop-pan';

export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  slide,
  slideIndex = 0,
  totalSlides = 1,
  slideMaster,
  quizTheme,
  activeLayer,
  selectedElementId,
  selectedElementIds,
  onSelectElement,
  onSelectElements,
  onUpdateElement,
  onUpdateElementsBatch,
  onDeleteElement,
  onDeleteElements,
  onDuplicateElement,
  onDuplicateElements,
  onGroupSelected,
  onUngroupSelected,
  onCopyElement,
  onPasteElement,
  hasCopiedElement,
  onArrangeElement,
  onCopyStyle,
  onApplyCopiedStyle,
  hasCopiedStyle,
  isFormatPainterActive,
  onCancelFormatPainter,
  isAnimationPainterActive,
  onApplyCopiedAnimation,
  onCancelAnimationPainter,
  onDropFileToCanvas,
  onZoomChange,
  onCursorMove,
  remoteCollaborators,
  showGrid,
  showRulers,
  zoomOverride,
  onComputedScaleChange,
  playheadTime,
  isPlayingTimeline,
  animationKey,
  previewExitTrigger,
  onOpenQuizForm,
  onDeleteQuiz,
  showLeftPanel = true,
  onToggleLeftPanel,
  showRightPanel = true,
  onToggleRightPanel,
  isTimelineCollapsed = false,
  onToggleTimelineCollapsed,
  isWideCanvasMode = false,
  onToggleWideCanvasMode,
  onSelectLayer,
  onAddLayer,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(0.75);
  const scale = zoomOverride ?? fitScale;
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [croppingImageId, setCroppingImageId] = useState<string | null>(null);
  const [baseGhostMode, setBaseGhostMode] = useState<'auto' | 'half' | 'subtle' | 'hidden'>('auto');
  const [activeGuides, setActiveGuides] = useState<SmartGuideLine[]>([]);
  const [activeSameSizeGuides, setActiveSameSizeGuides] = useState<SameSizeGuide[]>([]);
  const [activeEqualGapGuides, setActiveEqualGapGuides] = useState<EqualGapGuide[]>([]);
  const [isDraggingFileOver, setIsDraggingFileOver] = useState(false);
  const [activeExitPreviewElId, setActiveExitPreviewElId] = useState<string | null>(null);
  const [isSpaceHeld, setIsSpaceHeld] = useState(false);
  const [panDrag, setPanDrag] = useState<{
    startClientX: number;
    startClientY: number;
    startScrollLeft: number;
    startScrollTop: number;
  } | null>(null);
  const [scrollOverflow, setScrollOverflow] = useState<{ x: boolean; y: boolean }>({
    x: false,
    y: false,
  });
  const prevScaleRef = useRef(scale);
  const pendingClickActionRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    mode: 'edit-text' | 'ctrl-toggle-off';
    altKey?: boolean;
  } | null>(null);

  useEffect(() => {
    if (!previewExitTrigger || !previewExitTrigger.elementId) return;
    const targetEl = activeLayer.elements.find((e) => e.id === previewExitTrigger.elementId);
    const durMs = targetEl?.animation.exitDurationMs ?? 420;
    setActiveExitPreviewElId(previewExitTrigger.elementId);
    const timer = window.setTimeout(() => {
      setActiveExitPreviewElId((prev) =>
        prev === previewExitTrigger.elementId ? null : prev
      );
    }, durMs + 280);
    return () => window.clearTimeout(timer);
  }, [previewExitTrigger?.nonce]);
  const [marqueeBox, setMarqueeBox] = useState<{
    startX: number;
    startY: number;
    currX: number;
    currY: number;
    additive?: boolean;
    baseIds?: string[];
  } | null>(null);
  const marqueeBoxRef = useRef<{
    startX: number;
    startY: number;
    currX: number;
    currY: number;
    additive?: boolean;
    baseIds?: string[];
  } | null>(null);
  const richEditorRef = useRef<HTMLDivElement | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    elementId: string;
    x: number;
    y: number;
  } | null>(null);
  const [dragState, setDragState] = useState<{
    id: string;
    mode: DragMode;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    centerClientX?: number;
    centerClientY?: number;
    lockAspectRatio?: boolean;
    groupOrigins?: Record<string, { x: number; y: number }>;
    multiResizeOrigins?: MultiResizeItemOrigin[];
    origCropInsets?: ImageCropInsets;
  } | null>(null);
  const firedTimelineSfxRef = useRef<Set<string>>(new Set());

  // Initialize contentEditable innerHTML once when entering rich text edit mode
  useEffect(() => {
    if (!editingTextId) return;
    const target = activeLayer.elements.find((e) => e.id === editingTextId);
    if (!target || !richEditorRef.current) return;
    const isRichEligible =
      target.type === 'heading' || target.type === 'text' || target.type === 'callout';
    if (!isRichEligible) return;
    const initialHtml = target.richTextHtml
      ? sanitizeRichTextHtml(target.richTextHtml)
      : plainTextToRichHtml(target.text);
    richEditorRef.current.innerHTML = initialHtml;
    richEditorRef.current.focus();
  }, [editingTextId]);

  // Hold Spacebar for 2D hand-panning on zoomed canvas (Google Slides / Figma convention)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || editingTextId) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      setIsSpaceHeld(true);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setIsSpaceHeld(false);
    };
    const onBlur = () => setIsSpaceHeld(false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [editingTextId]);

  // Window pointer tracking for Space+Drag or Middle-Mouse 2D canvas panning
  useEffect(() => {
    if (!panDrag) return;
    const onMove = (e: PointerEvent) => {
      const vp = containerRef.current;
      if (!vp) return;
      vp.scrollLeft = panDrag.startScrollLeft - (e.clientX - panDrag.startClientX);
      vp.scrollTop = panDrag.startScrollTop - (e.clientY - panDrag.startClientY);
    };
    const onUp = () => setPanDrag(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [panDrag]);

  // Window pointer tracking for Marquee Selection drag rectangle
  const isMarqueeActive = marqueeBox !== null;
  useEffect(() => {
    if (!isMarqueeActive) return;
    const onMove = (e: PointerEvent) => {
      if (!stageRef.current || !marqueeBoxRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(STAGE_W, (e.clientX - rect.left) / scale));
      const y = Math.max(0, Math.min(STAGE_H, (e.clientY - rect.top) / scale));
      const next = { ...marqueeBoxRef.current, currX: x, currY: y };
      marqueeBoxRef.current = next;
      setMarqueeBox(next);
    };
    const onUp = () => {
      const box = marqueeBoxRef.current;
      marqueeBoxRef.current = null;
      setMarqueeBox(null);
      if (!box) return;
      const w = box.currX - box.startX;
      const h = box.currY - box.startY;
      if (Math.abs(w) >= 6 || Math.abs(h) >= 6) {
        const hit = computeMarqueeIntersectingIds(activeLayer.elements, {
          x: box.startX,
          y: box.startY,
          width: w,
          height: h,
        });
        if (hit.length > 0) {
          const expanded = expandSelectionWithGroups(activeLayer.elements, hit);
          const finalIds = box.additive && box.baseIds
            ? Array.from(new Set([...box.baseIds, ...expanded]))
            : expanded;
          onSelectElements(finalIds);
        }
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [isMarqueeActive, scale, activeLayer.elements, onSelectElements]);

  const applyRichFormat = (elId: string, cmd: string, value?: string) => {
    if (!richEditorRef.current) return;
    richEditorRef.current.focus();
    try {
      document.execCommand(cmd, false, value);
    } catch {
      // ignore unsupported execCommand in synthetic environments
    }
    const cleanHtml = sanitizeRichTextHtml(richEditorRef.current.innerHTML);
    const plain = stripRichTextToPlain(cleanHtml);
    onUpdateElement(elId, { richTextHtml: cleanHtml, text: plain });
  };

  const handleMultiAlign = (align: StageAlignAction) => {
    const chosen = activeLayer.elements.filter((e) => selectedElementIds.includes(e.id));
    if (chosen.length < 2) return;
    const patches = computeMultiAlign(chosen, align);
    if (onUpdateElementsBatch) {
      onUpdateElementsBatch(patches);
    } else {
      Object.entries(patches).forEach(([id, p]) => onUpdateElement(id, p));
    }
  };

  const handleMultiDistribute = (axis: 'horizontal' | 'vertical') => {
    const chosen = activeLayer.elements.filter((e) => selectedElementIds.includes(e.id));
    if (chosen.length < 3) return;
    const patches = computeMultiDistribute(chosen, axis);
    if (onUpdateElementsBatch) {
      onUpdateElementsBatch(patches);
    } else {
      Object.entries(patches).forEach(([id, p]) => onUpdateElement(id, p));
    }
  };

  // Reset fired timeline SFX when playback stops or restarts
  useEffect(() => {
    if (!isPlayingTimeline || playheadTime <= 0.05) {
      firedTimelineSfxRef.current.clear();
    }
  }, [isPlayingTimeline, playheadTime, slide.id, animationKey]);

  // Play per-object on-appear SFX when playhead crosses an element's startTime
  useEffect(() => {
    if (!isPlayingTimeline) return;
    for (const el of activeLayer.elements) {
      const sfx = el.soundEffect;
      if (!sfx?.sfxId) continue;
      if (sfx.trigger !== 'on-appear' && sfx.trigger !== 'both') continue;
      const startSec = Math.max(
        el.startTime || 0,
        Number(((el.animation.delayMs || 0) / 1000).toFixed(2))
      );
      const key = `${slide.id}:${el.id}`;
      if (playheadTime >= startSec && !firedTimelineSfxRef.current.has(key)) {
        firedTimelineSfxRef.current.add(key);
        playSoundEffect(sfx.sfxId, sfx.volume ?? 0.75);
      }
    }
  }, [isPlayingTimeline, playheadTime, activeLayer.elements, slide.id]);

  // Close context menu on any outside click or scroll
  useEffect(() => {
    if (!contextMenu) return;
    const close = () => setContextMenu(null);
    window.addEventListener('pointerdown', close);
    window.addEventListener('scroll', close, true);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [contextMenu]);

  // Responsive stage fitting inside the center viewport (scales above 100% on wide/focused workspaces)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateScale = () => {
      const padX = el.clientWidth < 500 ? 10 : 20;
      const padY = el.clientHeight < 300 ? 10 : 16;
      const availW = Math.max(280, el.clientWidth - padX);
      const availH = Math.max(160, el.clientHeight - padY);
      const next = Number(Math.min(1.65, availW / STAGE_W, availH / STAGE_H).toFixed(3));
      setFitScale(next);
      onComputedScaleChange?.(next);
      requestAnimationFrame(() => {
        if (!containerRef.current) return;
        setScrollOverflow({
          x: containerRef.current.scrollWidth > containerRef.current.clientWidth + 4,
          y: containerRef.current.scrollHeight > containerRef.current.clientHeight + 4,
        });
      });
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [onComputedScaleChange]);

  // Keep viewport centered around the user's focal point when zooming in/out + track scrollbar availability
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const prevScale = prevScaleRef.current;
    if (Math.abs(prevScale - scale) > 0.001 && prevScale > 0) {
      const ratio = scale / prevScale;
      const centerX = el.scrollLeft + el.clientWidth / 2;
      const centerY = el.scrollTop + el.clientHeight / 2;
      requestAnimationFrame(() => {
        if (!containerRef.current) return;
        containerRef.current.scrollLeft = Math.max(
          0,
          centerX * ratio - containerRef.current.clientWidth / 2
        );
        containerRef.current.scrollTop = Math.max(
          0,
          centerY * ratio - containerRef.current.clientHeight / 2
        );
        setScrollOverflow({
          x: containerRef.current.scrollWidth > containerRef.current.clientWidth + 4,
          y: containerRef.current.scrollHeight > containerRef.current.clientHeight + 4,
        });
      });
    } else {
      requestAnimationFrame(() => {
        if (!containerRef.current) return;
        setScrollOverflow({
          x: containerRef.current.scrollWidth > containerRef.current.clientWidth + 4,
          y: containerRef.current.scrollHeight > containerRef.current.clientHeight + 4,
        });
      });
    }
    prevScaleRef.current = scale;
  }, [scale]);

  // Ctrl + Mouse Wheel smooth zoom on stage viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !onZoomChange) return;
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      const next = Number(Math.max(0.35, Math.min(2.0, scale + delta)).toFixed(2));
      onZoomChange(next);
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [scale, onZoomChange]);

  // Keyboard shortcuts: Ctrl+A Select All, Delete, Arrow Nudge, Ctrl+D Duplicate, Ctrl+C/V Copy-Paste, Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (editingTextId) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const isMod = e.ctrlKey || e.metaKey;
      const lowerKey = e.key.toLowerCase();

      if (isMod && lowerKey === 'a') {
        e.preventDefault();
        const selectable = activeLayer.elements
          .filter((el) => !el.hidden && !el.locked)
          .map((el) => el.id);
        onSelectElements(selectable);
        return;
      }

      if (isMod && lowerKey === 'g') {
        if (e.shiftKey) {
          if (onUngroupSelected) {
            e.preventDefault();
            onUngroupSelected();
            return;
          }
        } else if (selectedElementIds.length >= 2 && onGroupSelected) {
          e.preventDefault();
          onGroupSelected();
          return;
        }
      }

      if (isMod && lowerKey === 'd') {
        if (selectedElementIds.length > 1 && onDuplicateElements) {
          e.preventDefault();
          onDuplicateElements(selectedElementIds);
          return;
        }
        if (selectedElementId && onDuplicateElement) {
          e.preventDefault();
          onDuplicateElement(selectedElementId);
          return;
        }
      }
      if (isMod && lowerKey === 'c' && selectedElementId && onCopyElement) {
        e.preventDefault();
        onCopyElement(selectedElementId);
        return;
      }
      if (isMod && lowerKey === 'v' && hasCopiedElement && onPasteElement) {
        // Only intercept Ctrl+V for internal object paste when an internal element was copied;
        // otherwise let native paste event fire so image screenshots from clipboard can be pasted!
        e.preventDefault();
        onPasteElement();
        return;
      }
      if (e.key === 'Enter' && croppingImageId) {
        e.preventDefault();
        setCroppingImageId(null);
        return;
      }
      if (e.key === 'Enter' && !isMod && selectedElementId && selectedElementIds.length <= 1) {
        const selEl = activeLayer.elements.find((item) => item.id === selectedElementId);
        if (
          selEl &&
          !selEl.locked &&
          (selEl.type === 'heading' ||
            selEl.type === 'text' ||
            selEl.type === 'callout' ||
            selEl.type === 'button' ||
            (selEl.type === 'shape' && !selEl.iconName))
        ) {
          e.preventDefault();
          setEditingTextId(selEl.id);
          return;
        }
      }
      if (e.key === 'Escape') {
        if (croppingImageId) {
          setCroppingImageId(null);
          return;
        }
        if (contextMenu) {
          setContextMenu(null);
          return;
        }
        if (isFormatPainterActive && onCancelFormatPainter) {
          onCancelFormatPainter();
          return;
        }
        if (isAnimationPainterActive && onCancelAnimationPainter) {
          onCancelAnimationPainter();
          return;
        }
        if (selectedElementIds.length > 0 || selectedElementId) {
          onSelectElements([]);
        }
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedElementIds.length > 1 && onDeleteElements) {
          e.preventDefault();
          onDeleteElements(selectedElementIds);
          return;
        }
        if (selectedElementId) {
          e.preventDefault();
          onDeleteElement(selectedElementId);
          return;
        }
      }

      if (
        (selectedElementIds.length > 0 || selectedElementId) &&
        (e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight')
      ) {
        const idsToMove =
          selectedElementIds.length > 0
            ? selectedElementIds
            : selectedElementId
            ? [selectedElementId]
            : [];
        const movable = activeLayer.elements.filter(
          (item) => idsToMove.includes(item.id) && !item.locked
        );
        if (movable.length === 0) return;
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        if (movable.length > 1 && onUpdateElementsBatch) {
          const patches: Record<string, Partial<CanvasElement>> = {};
          for (const el of movable) {
            patches[el.id] = {
              x: Math.max(-200, Math.min(STAGE_W - 20, Math.round(el.x + dx))),
              y: Math.max(-200, Math.min(STAGE_H - 20, Math.round(el.y + dy))),
            };
          }
          onUpdateElementsBatch(patches);
        } else {
          const el = movable[0];
          onUpdateElement(el.id, {
            x: Math.max(-200, Math.min(STAGE_W - 20, Math.round(el.x + dx))),
            y: Math.max(-200, Math.min(STAGE_H - 20, Math.round(el.y + dy))),
          });
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    selectedElementId,
    selectedElementIds,
    editingTextId,
    croppingImageId,
    contextMenu,
    isFormatPainterActive,
    isAnimationPainterActive,
    hasCopiedElement,
    activeLayer.elements,
    onDeleteElement,
    onDeleteElements,
    onDuplicateElement,
    onDuplicateElements,
    onGroupSelected,
    onUngroupSelected,
    onCopyElement,
    onPasteElement,
    onSelectElements,
    onUpdateElement,
    onUpdateElementsBatch,
    onCancelFormatPainter,
    onCancelAnimationPainter,
  ]);

  // Drag / resize pointer tracking with Smart Guides auto-snap, multi-drag & aspect-ratio lock
  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: PointerEvent) => {
      const dx = (e.clientX - dragState.startClientX) / scale;
      const dy = (e.clientY - dragState.startClientY) / scale;

      if (dragState.mode === 'move') {
        const snap = showGrid ? 10 : 1;
        const rawX = Math.round((dragState.origX + dx) / snap) * snap;
        const rawY = Math.round((dragState.origY + dy) / snap) * snap;

        const groupIds = dragState.groupOrigins
          ? new Set(Object.keys(dragState.groupOrigins))
          : undefined;

        let targetX = rawX;
        let targetY = rawY;
        if (!e.altKey) {
          const smart = computeSmartGuides(
            {
              id: dragState.id,
              x: rawX,
              y: rawY,
              width: dragState.origW,
              height: dragState.origH,
            },
            activeLayer.elements,
            6,
            groupIds
          );
          setActiveGuides(smart.guides);
          setActiveEqualGapGuides(smart.equalGapGuides);
          setActiveSameSizeGuides([]);
          targetX = smart.snappedX;
          targetY = smart.snappedY;
        } else {
          setActiveGuides([]);
          setActiveEqualGapGuides([]);
          setActiveSameSizeGuides([]);
        }

        const minMoveX = Math.min(-40, -Math.round(dragState.origW) + 40);
        const minMoveY = Math.min(-20, -Math.round(dragState.origH) + 40);
        const clampedX = Math.max(minMoveX, Math.min(STAGE_W - 24, targetX));
        const clampedY = Math.max(minMoveY, Math.min(STAGE_H - 24, targetY));

        if (dragState.groupOrigins && Object.keys(dragState.groupOrigins).length > 1 && onUpdateElementsBatch) {
          const deltaX = clampedX - dragState.origX;
          const deltaY = clampedY - dragState.origY;
          const patches: Record<string, Partial<CanvasElement>> = {};
          for (const [id, origin] of Object.entries(dragState.groupOrigins)) {
            patches[id] = {
              x: Math.max(-400, Math.min(STAGE_W - 24, Math.round(origin.x + deltaX))),
              y: Math.max(-300, Math.min(STAGE_H - 24, Math.round(origin.y + deltaY))),
            };
          }
          onUpdateElementsBatch(patches);
        } else {
          onUpdateElement(dragState.id, { x: clampedX, y: clampedY });
        }
      } else if (dragState.mode.startsWith('resize-')) {
        const handleDir = dragState.mode.slice(7) as ResizeHandleDir;
        const origBox = {
          x: dragState.origX,
          y: dragState.origY,
          width: dragState.origW,
          height: dragState.origH,
        };
        const lockRatio = Boolean(dragState.lockAspectRatio || e.shiftKey);
        const rawResized = computeResizeFromHandle(
          handleDir,
          origBox,
          dx,
          dy,
          lockRatio,
          32,
          28
        );
        if (!e.altKey) {
          const snapped = computeSmartResizeSnap(
            handleDir,
            rawResized,
            origBox,
            activeLayer.elements,
            lockRatio,
            6,
            new Set([dragState.id]),
            32,
            28
          );
          setActiveGuides(snapped.guides);
          setActiveSameSizeGuides(snapped.sameSizeGuides);
          setActiveEqualGapGuides([]);
          onUpdateElement(dragState.id, snapped.box);
        } else {
          setActiveGuides([]);
          setActiveSameSizeGuides([]);
          setActiveEqualGapGuides([]);
          onUpdateElement(dragState.id, rawResized);
        }
      } else if (
        dragState.mode.startsWith('multi-resize-') &&
        dragState.multiResizeOrigins &&
        dragState.multiResizeOrigins.length > 1 &&
        onUpdateElementsBatch
      ) {
        const handleDir = dragState.mode.slice(13) as ResizeHandleDir;
        // Google Slides convention: corner resize of multi-selection is proportional by default; hold Shift to free-stretch
        const lockRatio = !e.shiftKey;
        const result = computeMultiResizePatches(
          handleDir,
          {
            x: dragState.origX,
            y: dragState.origY,
            width: dragState.origW,
            height: dragState.origH,
          },
          dragState.multiResizeOrigins,
          dx,
          dy,
          lockRatio,
          activeLayer.elements,
          e.altKey ? 0 : 6,
          40
        );
        setActiveGuides(result.guides);
        setActiveSameSizeGuides(result.sameSizeGuides);
        setActiveEqualGapGuides([]);
        onUpdateElementsBatch(result.patches);
      } else if (dragState.mode.startsWith('crop-') && dragState.origCropInsets) {
        const handleDir = dragState.mode.slice(5) as ResizeHandleDir;
        const cropped = computeEdgeCropDrag(
          handleDir,
          {
            x: dragState.origX,
            y: dragState.origY,
            width: dragState.origW,
            height: dragState.origH,
          },
          dragState.origCropInsets,
          dx,
          dy,
          28,
          28
        );
        onUpdateElement(dragState.id, cropped);
      } else if (dragState.mode === 'marker-popup') {
        const nextOffX = Math.max(-520, Math.min(520, Math.round(dragState.origX + dx)));
        const nextOffY = Math.max(-380, Math.min(380, Math.round(dragState.origY + dy)));
        onUpdateElement(dragState.id, {
          markerPopupOffsetX: nextOffX,
          markerPopupOffsetY: nextOffY,
        });
      } else if (
        dragState.mode === 'rotate' &&
        dragState.centerClientX !== undefined &&
        dragState.centerClientY !== undefined
      ) {
        const angle = computePointerAngleDeg(
          dragState.centerClientX,
          dragState.centerClientY,
          e.clientX,
          e.clientY,
          e.shiftKey
        );
        onUpdateElement(dragState.id, { rotation: angle });
      } else if (dragState.mode === 'image-crop-pan') {
        const pctDx = (dx / Math.max(40, dragState.origW)) * 100;
        const pctDy = (dy / Math.max(40, dragState.origH)) * 100;
        const nextCropX = Math.max(0, Math.min(100, Math.round(dragState.origX - pctDx)));
        const nextCropY = Math.max(0, Math.min(100, Math.round(dragState.origY - pctDy)));
        onUpdateElement(dragState.id, {
          imageCropX: nextCropX,
          imageCropY: nextCropY,
        });
      }
    };

    const handleUp = (upEvent: PointerEvent) => {
      const pending = pendingClickActionRef.current;
      pendingClickActionRef.current = null;
      if (
        pending &&
        Math.hypot(upEvent.clientX - pending.startX, upEvent.clientY - pending.startY) < 4
      ) {
        if (pending.mode === 'ctrl-toggle-off') {
          const baseIds =
            selectedElementIds.length > 0
              ? selectedElementIds
              : selectedElementId
              ? [selectedElementId]
              : [];
          const { nextSelectedIds } = computeCtrlClickSelection(
            activeLayer.elements,
            baseIds,
            pending.id,
            Boolean(pending.altKey)
          );
          onSelectElements(nextSelectedIds);
        } else if (pending.mode === 'edit-text') {
          setEditingTextId(pending.id);
        }
      }
      setDragState(null);
      setActiveGuides([]);
      setActiveSameSizeGuides([]);
      setActiveEqualGapGuides([]);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [
    dragState,
    scale,
    showGrid,
    activeLayer.elements,
    selectedElementId,
    selectedElementIds,
    onSelectElements,
    onUpdateElement,
    onUpdateElementsBatch,
  ]);

  const baseLayer = slide.layers.find((l) => l.kind === 'base') ?? slide.layers[0];
  const isOverlayLayer = activeLayer.id !== baseLayer.id;
  const safeSlideBgImage = sanitizeSafeImageSrc(slide.backgroundImage);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onCursorMove || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left) / scale);
    const y = Math.round((e.clientY - rect.top) / scale);
    if (x >= 0 && x <= STAGE_W && y >= 0 && y <= STAGE_H) {
      onCursorMove({ x, y });
    }
  };

  const renderElementNode = (el: CanvasElement, interactive: boolean) => {
    if (el.hidden) return null;
    const effectiveStartSec = Math.max(
      el.startTime || 0,
      Number(((el.animation.delayMs || 0) / 1000).toFixed(2))
    );
    if (
      isPlayingTimeline &&
      (playheadTime < effectiveStartSec || playheadTime > effectiveStartSec + el.duration)
    ) {
      return null;
    }

    const isPrimarySelected = interactive && selectedElementId === el.id;
    const isInMultiSelection = interactive && selectedElementIds.includes(el.id);
    const isSelected = isPrimarySelected || isInMultiSelection;
    const isEditing = interactive && editingTextId === el.id;
    const exitType = el.animation.exit && el.animation.exit !== 'none' ? el.animation.exit : null;
    const exitDurMs = el.animation.exitDurationMs ?? 420;
    const exitDurSec = exitDurMs / 1000;
    const elementEndSec = effectiveStartSec + (el.duration || 0);
    const isManualExitPreview =
      interactive && activeExitPreviewElId === el.id && Boolean(exitType);
    const isExitingNow =
      Boolean(exitType) &&
      (isManualExitPreview ||
        (isPlayingTimeline &&
          el.duration > 0 &&
          playheadTime >= Math.max(effectiveStartSec + 0.15, elementEndSec - exitDurSec)));

    const hasDelayFallback = !isPlayingTimeline && effectiveStartSec > 0 && el.animation.entrance === 'none';
    const animClass = isExitingNow && exitType
      ? `exit-${exitType}`
      : el.animation.entrance !== 'none'
      ? `anim-${el.animation.entrance}`
      : hasDelayFallback
      ? 'anim-fade'
      : '';
    const emphasisClass =
      !isExitingNow &&
      !isSelected &&
      !isEditing &&
      el.animation.emphasis &&
      el.animation.emphasis !== 'none'
        ? `emph-${el.animation.emphasis}`
        : '';

    const safeImgSrc = el.type === 'image' ? sanitizeSafeImageSrc(el.src) : '';
    const fontFamilyCss = resolveFontFamilyCss(el.fontFamily);
    const shadowCss = resolveElementShadowCss(el.shadow, el.bgColor || el.borderColor);
    const borderW = el.borderWidth ?? 1;

    return (
      <div
        key={
          isManualExitPreview
            ? `${el.id}-${animationKey}-exit-${previewExitTrigger?.nonce ?? 0}`
            : `${el.id}-${animationKey}`
        }
        data-testid={`canvas-el-${el.id}`}
        onPointerDown={(e) => {
          if (!interactive || e.button === 2) return;
          // Allow Space+Drag or middle-mouse button to pan the zoomed canvas smoothly even over elements
          if (isSpaceHeld || e.button === 1) return;
          e.stopPropagation();
          setContextMenu(null);
          if (isFormatPainterActive && onApplyCopiedStyle) {
            onApplyCopiedStyle(el.id);
            onSelectElement(el.id);
            return;
          }
          if (isAnimationPainterActive && onApplyCopiedAnimation) {
            onApplyCopiedAnimation(el.id);
            onSelectElement(el.id);
            return;
          }

          const baseSelection =
            selectedElementIds.length > 0
              ? selectedElementIds
              : selectedElementId
              ? [selectedElementId]
              : [];
          const isMultiModifier = e.ctrlKey || e.metaKey || e.shiftKey;

          if (isMultiModifier) {
            const { nextSelectedIds, wasAlreadySelected } = computeCtrlClickSelection(
              activeLayer.elements,
              baseSelection,
              el.id,
              e.altKey
            );
            if (!wasAlreadySelected) {
              onSelectElements(nextSelectedIds);
              if (!el.locked && !isEditing) {
                const groupOrigins = Object.fromEntries(
                  activeLayer.elements
                    .filter((item) => nextSelectedIds.includes(item.id) && !item.locked)
                    .map((item) => [item.id, { x: item.x, y: item.y }])
                );
                setDragState({
                  id: el.id,
                  mode: 'move',
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  origX: el.x,
                  origY: el.y,
                  origW: el.width,
                  origH: el.height,
                  lockAspectRatio: el.lockAspectRatio,
                  groupOrigins: Object.keys(groupOrigins).length > 1 ? groupOrigins : undefined,
                });
              }
            } else {
              // Already selected: toggle off only if released without dragging; if dragged, drag group cleanly
              pendingClickActionRef.current = {
                id: el.id,
                startX: e.clientX,
                startY: e.clientY,
                mode: 'ctrl-toggle-off',
                altKey: e.altKey,
              };
              if (!el.locked && !isEditing) {
                const groupOrigins = Object.fromEntries(
                  activeLayer.elements
                    .filter((item) => baseSelection.includes(item.id) && !item.locked)
                    .map((item) => [item.id, { x: item.x, y: item.y }])
                );
                setDragState({
                  id: el.id,
                  mode: 'move',
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  origX: el.x,
                  origY: el.y,
                  origW: el.width,
                  origH: el.height,
                  lockAspectRatio: el.lockAspectRatio,
                  groupOrigins: Object.keys(groupOrigins).length > 1 ? groupOrigins : undefined,
                });
              }
            }
            return;
          }

          // If currently cropping this image, drag pans crop focal point instead of moving box
          if (croppingImageId === el.id && el.type === 'image' && !el.locked) {
            setDragState({
              id: el.id,
              mode: 'image-crop-pan',
              startClientX: e.clientX,
              startClientY: e.clientY,
              origX: el.imageCropX ?? 50,
              origY: el.imageCropY ?? 50,
              origW: el.width,
              origH: el.height,
            });
            return;
          }
          if (croppingImageId && croppingImageId !== el.id) {
            setCroppingImageId(null);
          }

          const wasSingleSelectedBefore =
            selectedElementId === el.id && selectedElementIds.length <= 1;

          // Alt+Click selects single item even if inside a group
          const memberIds =
            !e.altKey && el.groupId
              ? getGroupMemberIds(activeLayer.elements, el.id)
              : [el.id];

          const alreadyInMulti =
            selectedElementIds.length > 1 && selectedElementIds.includes(el.id);

          let activeDragIds = selectedElementIds;
          if (!alreadyInMulti) {
            if (memberIds.length > 1) {
              onSelectElements(memberIds);
              activeDragIds = memberIds;
            } else {
              onSelectElement(el.id);
              activeDragIds = [el.id];
            }
          }
          if (el.locked || isEditing) return;

          // Google Slides style: clicking an already-selected text element without dragging enters Edit Mode!
          const isTextCapable =
            el.type === 'heading' ||
            el.type === 'text' ||
            el.type === 'callout' ||
            el.type === 'button' ||
            (el.type === 'shape' && !el.iconName);
          if (wasSingleSelectedBefore && isTextCapable) {
            pendingClickActionRef.current = {
              id: el.id,
              startX: e.clientX,
              startY: e.clientY,
              mode: 'edit-text',
            };
          } else {
            pendingClickActionRef.current = null;
          }

          const groupOrigins: Record<string, { x: number; y: number }> | undefined =
            activeDragIds.length > 1
              ? Object.fromEntries(
                  activeLayer.elements
                    .filter((item) => activeDragIds.includes(item.id) && !item.locked)
                    .map((item) => [item.id, { x: item.x, y: item.y }])
                )
              : undefined;

          setDragState({
            id: el.id,
            mode: 'move',
            startClientX: e.clientX,
            startClientY: e.clientY,
            origX: el.x,
            origY: el.y,
            origW: el.width,
            origH: el.height,
            lockAspectRatio: el.lockAspectRatio,
            groupOrigins,
          });
        }}
        onContextMenu={(e) => {
          if (!interactive) return;
          if (e.ctrlKey) {
            e.preventDefault();
            return;
          }
          e.preventDefault();
          e.stopPropagation();
          if (!selectedElementIds.includes(el.id)) {
            const memberIds = el.groupId
              ? getGroupMemberIds(activeLayer.elements, el.id)
              : [el.id];
            if (memberIds.length > 1) onSelectElements(memberIds);
            else onSelectElement(el.id);
          }
          const menuW = 230;
          const menuH = 400;
          const clampedX = Math.min(e.clientX, window.innerWidth - menuW - 12);
          const clampedY = Math.min(e.clientY, window.innerHeight - menuH - 12);
          setContextMenu({
            elementId: el.id,
            x: Math.max(8, clampedX),
            y: Math.max(8, clampedY),
          });
        }}
        onDoubleClick={(e) => {
          if (
            !interactive ||
            el.locked ||
            el.type === 'character' ||
            el.type === 'video' ||
            (el.type === 'shape' && el.iconName)
          ) {
            return;
          }
          e.stopPropagation();
          pendingClickActionRef.current = null;
          if (el.type === 'image') {
            onSelectElement(el.id);
            setCroppingImageId((prev) => (prev === el.id ? null : el.id));
            return;
          }
          setEditingTextId(el.id);
        }}
        className={`absolute select-none ${animClass} ${
          interactive && (isFormatPainterActive || isAnimationPainterActive)
            ? 'cursor-crosshair'
            : interactive && !el.locked
            ? 'cursor-move'
            : ''
        } ${
          isPrimarySelected
            ? 'ring-2 ring-[#0078B8] z-30'
            : isInMultiSelection
            ? 'ring-2 ring-sky-400 ring-dashed z-25'
            : 'z-10'
        }`}
        style={
          {
            left: el.x,
            top: el.y,
            width: el.width,
            height: el.height,
            opacity: el.opacity ?? 1,
            '--anim-dur': `${hasDelayFallback ? 150 : el.animation.durationMs}ms`,
            '--anim-delay':
              isPlayingTimeline || isManualExitPreview
                ? '0ms'
                : `${Math.round(effectiveStartSec * 1000)}ms`,
            '--anim-ease': getEasingCss(el.animation.easing),
            '--exit-dur': `${exitDurMs}ms`,
            '--exit-delay': '0ms',
          } as React.CSSProperties
        }
      >
        <div
          className={`w-full h-full ${emphasisClass}`}
          style={{ transform: buildElementTransformCss(el) }}
        >
          {el.type === 'image' ? (
            <div className="relative w-full h-full">
              {safeImgSrc ? (
                <div
                  className={`w-full h-full ${
                    croppingImageId === el.id ? 'cursor-grab active:cursor-grabbing' : ''
                  }`}
                  style={getImageMaskContainerStyle(el, shadowCss)}
                >
                  <img
                    src={safeImgSrc}
                    alt={el.alt || el.name}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-full h-full pointer-events-none"
                    style={getImageCropImgStyle(el)}
                  />
                </div>
              ) : (
                <div
                  className="w-full h-full bg-slate-200 border border-dashed border-slate-400 flex flex-col items-center justify-center text-slate-600 text-xs gap-1"
                  style={{ borderRadius: el.borderRadius ?? 8 }}
                >
                  <ImageIcon className="w-6 h-6" />
                  <span>{el.name}</span>
                </div>
              )}
              {interactive &&
                slide.triggers.some(
                  (t) => t.sourceElementId === el.id && t.event === 'click'
                ) && (
                  <span
                    title="Gambar ini punya Trigger Klik — di Preview & SCORM akan memunculkan efek tekan tombol"
                    className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-amber-500/95 text-white text-[9px] font-bold shadow-xs pointer-events-none flex items-center gap-0.5"
                  >
                    ⚡ Klik
                  </span>
                )}
            </div>
          ) : el.type === 'character' ? (
            <img
              src={buildCharacterSvgDataUrl(
                el.characterId ?? 'nadia',
                el.characterExpression ?? 'happy',
                el.characterPose ?? 'greeting'
              )}
              alt={el.name}
              draggable={false}
              className="w-full h-full object-contain pointer-events-none drop-shadow-sm"
            />
          ) : el.type === 'video' ? (
            <div
              className="w-full h-full bg-slate-900 border border-slate-700 overflow-hidden relative flex flex-col items-center justify-center text-slate-200"
              style={{ borderRadius: el.borderRadius ?? 10 }}
            >
              {sanitizeSafeVideoSrc(el.src) ? (
                <video
                  src={sanitizeSafeVideoSrc(el.src)}
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain pointer-events-none"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-1.5 px-4 text-center">
                  <Film className="w-8 h-8 text-sky-400" />
                  <span className="text-xs font-semibold text-white">{el.name}</span>
                  <span className="text-[10px] text-slate-400">
                    Pilih objek ini lalu unggah MP4/WebM atau tempel URL video di panel kanan
                  </span>
                </div>
              )}
              <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/75 text-[10px] font-mono text-sky-300 flex items-center gap-1 pointer-events-none">
                <Film className="w-3 h-3" />
                <span>VIDEO{el.videoAutoplay ? ' · AUTO' : ''}</span>
              </div>
            </div>
          ) : el.type === 'marker' ? (() => {
            const iconOpt = getMarkerIconOption(el.markerIcon);
            const pulseStyle = el.markerPulse ?? 'pulse';
            const cardTheme = getMarkerCardClasses(el.markerCardTheme ?? 'light');
            const smartPos = computeSmartMarkerPopupOffset(el, 260, STAGE_W, STAGE_H);
            const safeMarkerMedia = sanitizeSafeImageSrc(el.markerMediaSrc);
            const pulseClass =
              pulseStyle === 'ripple'
                ? 'anim-marker-ripple'
                : pulseStyle === 'pulse'
                ? 'anim-pulse-hotspot'
                : '';

            return (
              <div className="w-full h-full relative flex items-center justify-center">
                <div
                  className={`relative w-full h-full rounded-full border-2 border-white shadow-md flex items-center justify-center font-bold ${pulseClass}`}
                  style={{
                    backgroundColor: el.bgColor || '#0284C7',
                    color: el.textColor || '#FFFFFF',
                    fontSize: el.fontSize ?? 16,
                    fontFamily: fontFamilyCss,
                  }}
                >
                  {iconOpt.id === 'number' || !iconOpt.svgInner ? (
                    <span>{el.text || '1'}</span>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      className="w-[62%] h-[62%]"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={{ __html: iconOpt.svgInner }}
                    />
                  )}
                </div>

                {isSelected && (
                  <div
                    data-marker-popup="true"
                    onPointerDown={(e) => e.stopPropagation()}
                    style={{
                      left: smartPos.left,
                      top: smartPos.top,
                    }}
                    className={`absolute w-[260px] rounded-xl text-left z-40 pointer-events-auto overflow-hidden ${cardTheme.cardClass}`}
                  >
                    <div
                      onPointerDown={(e) => {
                        if (!interactive) return;
                        e.stopPropagation();
                        setDragState({
                          id: el.id,
                          mode: 'marker-popup',
                          startClientX: e.clientX,
                          startClientY: e.clientY,
                          origX: smartPos.left,
                          origY: smartPos.top,
                          origW: 260,
                          origH: safeMarkerMedia ? 210 : 124,
                        });
                      }}
                      title="Tarik header ini untuk memindahkan posisi pop-up marker"
                      className={`px-3 py-1.5 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none ${cardTheme.headerClass}`}
                    >
                      <input
                        type="text"
                        aria-label="Edit judul pop-up marker"
                        value={el.markerTitle ?? ''}
                        placeholder="Judul Marker..."
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => onUpdateElement(el.id, { markerTitle: e.target.value })}
                        className={`bg-transparent text-[11px] font-bold flex-1 min-w-0 focus:outline-none focus:underline placeholder:opacity-60 ${cardTheme.titleClass}`}
                      />
                      <span className="text-[9px] font-mono opacity-75 shrink-0 select-none">
                        ⋮⋮ Geser
                      </span>
                    </div>
                    {safeMarkerMedia && (
                      <div className="w-full h-24 bg-slate-900/10 overflow-hidden border-b border-black/10">
                        <img
                          src={safeMarkerMedia}
                          alt={el.markerTitle || 'Gambar Marker'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-2.5 space-y-1.5">
                      <textarea
                        rows={2}
                        aria-label="Edit isi pop-up marker"
                        value={el.markerBody ?? ''}
                        placeholder="Ketik penjelasan marker langsung di sini..."
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => onUpdateElement(el.id, { markerBody: e.target.value })}
                        className={`w-full bg-transparent text-[10.5px] leading-snug resize-none focus:outline-none placeholder:opacity-60 ${cardTheme.bodyClass}`}
                      />
                      <div className="flex items-center justify-between text-[9.5px] opacity-75 pt-0.5 border-t border-current/10">
                        <span>
                          {el.markerTrigger === 'hover' ? 'Buka saat Hover' : 'Buka saat Klik'}
                        </span>
                        {el.markerAudioSrc && (
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Volume2 className="w-3 h-3" /> Audio
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })() : el.type === 'hotspot' ? (() => {
            const isInvisible = Boolean(el.hotspotInvisible);
            const hsShape = el.hotspotShape ?? (isInvisible ? 'rect' : 'oval');
            const linkedLayerId = getLinkedShowLayerId(slide.triggers, el.id);
            const linkedLayer = linkedLayerId
              ? slide.layers.find((l) => l.id === linkedLayerId)
              : undefined;
            const shapeRadius =
              hsShape === 'oval' || hsShape === 'pin'
                ? '9999px'
                : `${el.borderRadius ?? 8}px`;

            if (isInvisible) {
              return (
                <div
                  className="relative w-full h-full flex flex-col items-center justify-center transition-colors"
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.18)',
                    border: '2px dashed #10B981',
                    borderRadius: shapeRadius,
                  }}
                >
                  <Crosshair className="w-4 h-4 text-emerald-700 opacity-85 shrink-0" />
                  {el.width >= 76 && el.height >= 44 && (
                    <span className="mt-0.5 px-1.5 py-0.5 rounded bg-emerald-950/75 text-emerald-100 text-[9px] font-semibold leading-none max-w-[92%] truncate">
                      {linkedLayer ? `→ ${linkedLayer.name}` : el.hotspotTooltip || 'Hotspot Bening'}
                    </span>
                  )}
                  {isSelected && (
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      className="absolute -bottom-7 left-1/2 -translate-x-1/2 flex items-center gap-1 whitespace-nowrap z-40 pointer-events-auto"
                    >
                      <span className="px-1.5 py-0.5 rounded bg-slate-900/85 text-emerald-300 text-[9px] font-medium">
                        Transparan saat Play
                      </span>
                      {linkedLayer && onSelectLayer && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectLayer(linkedLayer.id);
                          }}
                          className="px-1.5 py-0.5 rounded bg-[#0078B8] hover:bg-[#0369A1] text-white text-[9px] font-semibold inline-flex items-center gap-0.5 shadow-sm"
                        >
                          <span>Edit {linkedLayer.name}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            }

            const resolvedHsBg =
              el.backgroundGradient || applyColorOpacity(el.bgColor || '#0D9488', el.bgOpacity);
            return (
              <div
                className="relative w-full h-full flex items-center justify-center border-2 border-white shadow-md"
                style={{
                  background: resolvedHsBg,
                  color: el.textColor || '#FFFFFF',
                  borderRadius: shapeRadius,
                  fontSize: el.fontSize ?? 14,
                  fontWeight: el.fontWeight ?? 'bold',
                  fontFamily: fontFamilyCss,
                }}
              >
                {hsShape === 'pin' ? (
                  <Crosshair className="w-[54%] h-[54%]" />
                ) : (
                  <span className="truncate px-2">{el.text || el.hotspotLabel || '+'}</span>
                )}
                {isSelected && linkedLayer && onSelectLayer && (
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectLayer(linkedLayer.id);
                    }}
                    className="absolute -bottom-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#0078B8] hover:bg-[#0369A1] text-white text-[9.5px] font-semibold whitespace-nowrap inline-flex items-center gap-1 shadow-sm z-40 pointer-events-auto"
                  >
                    <span>Edit {linkedLayer.name}</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            );
          })() : el.type === 'slider' ? (
            <div
              className="w-full h-full px-3.5 py-2 flex flex-col justify-center gap-1.5 shadow-2xs"
              style={{
                backgroundColor: el.bgColor || '#FFFFFF',
                border: `${borderW}px solid ${el.borderColor || '#CBD5E1'}`,
                borderRadius: el.borderRadius ?? 10,
                color: el.textColor || '#0F172A',
                fontFamily: fontFamilyCss,
              }}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="truncate">{el.text || el.name}</span>
                <span className="font-mono text-[10px] text-[#0078B8] bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200">
                  %{el.variableName || 'sliderVal'}%
                </span>
              </div>
              <div className="relative h-2 bg-slate-200 rounded-full flex items-center">
                <div className="h-full w-3/5 bg-[#0078B8] rounded-full" />
                <div className="w-4 h-4 rounded-full bg-white border-2 border-[#0078B8] shadow -ml-2" />
              </div>
              <div className="flex justify-between text-[9px] font-mono text-slate-500">
                <span>{el.sliderMin ?? 0}</span>
                <span>Step {el.sliderStep ?? 5}</span>
                <span>{el.sliderMax ?? 100}</span>
              </div>
            </div>
          ) : el.type === 'input-field' ? (
            <div
              className="w-full h-full px-3 py-1.5 flex items-center justify-between gap-2 shadow-2xs"
              style={{
                backgroundColor: el.bgColor || '#FFFFFF',
                border: `${el.borderWidth ?? 1.5}px solid ${el.borderColor || '#94A3B8'}`,
                borderRadius: el.borderRadius ?? 8,
                color: el.textColor || '#0F172A',
                fontFamily: fontFamilyCss,
              }}
            >
              <span className="text-xs text-slate-400 truncate">
                {el.placeholder || 'Ketik jawaban peserta...'}
              </span>
              <span className="font-mono text-[10px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200 shrink-0">
                %{el.variableName || 'inputVar'}%
              </span>
            </div>
          ) : isEditing && (el.type === 'heading' || el.type === 'text' || el.type === 'callout') ? (
            (() => {
              const flipToolbarBelow = el.y < 96;
              const alignToolbarRight = el.x > 460;
              const currentFontSize = Math.round(el.fontSize ?? (el.type === 'heading' ? 28 : 16));
              const resolvedEditBg =
                el.backgroundGradient ||
                (el.bgColor && el.bgColor !== 'transparent'
                  ? applyColorOpacity(el.bgColor, el.bgOpacity)
                  : undefined);
              return (
                <div
                  className="relative w-full h-full"
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  {/* Upgraded Floating Rich-Text Editor Popup (Font Family + Size + Align + Format) */}
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className={`absolute ${flipToolbarBelow ? 'top-[calc(100%+10px)]' : 'bottom-[calc(100%+10px)]'} ${
                      alignToolbarRight ? 'right-0' : 'left-0'
                    } z-50 flex flex-col gap-1 p-1.5 rounded-xl bg-[#161B22] text-white border border-slate-600/90 shadow-2xl whitespace-nowrap`}
                  >
                    {/* Row 1: Font Family, Font Size stepper, Align, OK */}
                    <div className="flex items-center gap-1">
                      <select
                        aria-label="Jenis Font"
                        title="Ganti Jenis Huruf (Font)"
                        value={el.fontFamily ?? 'sans'}
                        onChange={(e) => {
                          onUpdateElement(el.id, {
                            fontFamily: e.target.value as ElementFontFamily,
                          });
                          richEditorRef.current?.focus();
                        }}
                        className="h-6 max-w-[138px] px-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-medium text-white focus:outline-none focus:border-sky-400 cursor-pointer"
                        style={{ fontFamily: fontFamilyCss }}
                      >
                        {POPUP_FONT_OPTIONS.map((f) => (
                          <option
                            key={f.id}
                            value={f.id}
                            style={{ fontFamily: f.css, backgroundColor: '#1E2329', color: '#FFFFFF' }}
                          >
                            {f.label}
                          </option>
                        ))}
                      </select>

                      {/* Quick Font Size Stepper + Direct Input */}
                      <div
                        onMouseDown={(e) => {
                          if ((e.target as HTMLElement).tagName !== 'INPUT') {
                            e.preventDefault();
                          }
                        }}
                        className="flex items-center bg-slate-800 border border-slate-600 rounded-md overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateElement(el.id, {
                              fontSize: Math.max(9, currentFontSize - 2),
                            })
                          }
                          title="Perkecil Ukuran Font (-2px)"
                          className="px-1.5 h-6 hover:bg-slate-700 text-slate-200 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          aria-label="Ukuran Font"
                          min={9}
                          max={120}
                          value={currentFontSize}
                          onChange={(e) => {
                            const v = Math.max(9, Math.min(120, Number(e.target.value) || 16));
                            onUpdateElement(el.id, { fontSize: v });
                          }}
                          className="w-9 h-6 bg-transparent text-center text-[11px] font-mono font-semibold tabular-nums text-sky-200 focus:outline-none focus:bg-slate-700 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateElement(el.id, {
                              fontSize: Math.min(120, currentFontSize + 2),
                            })
                          }
                          title="Perbesar Ukuran Font (+2px)"
                          className="px-1.5 h-6 hover:bg-slate-700 text-slate-200 flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="w-px h-4 bg-slate-600 mx-0.5" />

                      {/* Text Alignment */}
                      <div onMouseDown={(e) => e.preventDefault()} className="flex items-center gap-0.5">
                        {(
                          [
                            ['left', AlignLeft, 'Rata Kiri'],
                            ['center', AlignCenter, 'Rata Tengah'],
                            ['right', AlignRight, 'Rata Kanan'],
                          ] as const
                        ).map(([al, IconComp, ttl]) => (
                          <button
                            key={al}
                            type="button"
                            onClick={() => onUpdateElement(el.id, { textAlign: al })}
                            title={ttl}
                            className={`p-1 rounded transition-colors ${
                              (el.textAlign ?? 'left') === al
                                ? 'bg-sky-600 text-white'
                                : 'hover:bg-slate-700 text-slate-300'
                            }`}
                          >
                            <IconComp className="w-3.5 h-3.5" />
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setEditingTextId(null)}
                        title="Selesai Edit Teks (Esc / Ctrl+Enter)"
                        className="ml-auto px-2.5 h-6 rounded-md bg-[#0284C7] hover:bg-[#0EA5E9] text-[11px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <Check className="w-3 h-3" />
                        <span>Selesai</span>
                      </button>
                    </div>

                    {/* Row 2: Inline Rich Formatting (B/I/U/S, List, Colors, Stabilo, Clear) */}
                    <div
                      onMouseDown={(e) => {
                        if ((e.target as HTMLElement).tagName !== 'INPUT') {
                          e.preventDefault();
                        }
                      }}
                      className="flex items-center gap-0.5 pt-1 border-t border-slate-700/80"
                    >
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'bold')}
                        title="Tebal (Ctrl+B)"
                        className="p-1 rounded hover:bg-slate-700"
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'italic')}
                        title="Miring (Ctrl+I)"
                        className="p-1 rounded hover:bg-slate-700"
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'underline')}
                        title="Garis Bawah (Ctrl+U)"
                        className="p-1 rounded hover:bg-slate-700"
                      >
                        <Underline className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'strikeThrough')}
                        title="Coret"
                        className="p-1 rounded hover:bg-slate-700"
                      >
                        <Strikethrough className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-px h-4 bg-slate-600 mx-0.5" />
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'insertUnorderedList')}
                        title="Daftar Poin (Bullet)"
                        className="p-1 rounded hover:bg-slate-700"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'insertOrderedList')}
                        title="Daftar Nomor (Numbering)"
                        className="p-1 rounded hover:bg-slate-700"
                      >
                        <ListOrdered className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-px h-4 bg-slate-600 mx-0.5" />
                      {/* Quick Text Color Swatches + Custom Color Picker */}
                      {['#FFFFFF', '#0F172A', '#38BDF8', '#EF4444', '#10B981', '#F59E0B'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => {
                            const selObj = window.getSelection();
                            if (selObj && !selObj.isCollapsed && selObj.toString().length > 0) {
                              applyRichFormat(el.id, 'foreColor', c);
                            } else {
                              const cleanedHtml = stripInlineColorFromRichHtml(
                                richEditorRef.current?.innerHTML ?? el.richTextHtml
                              );
                              if (richEditorRef.current && cleanedHtml !== undefined) {
                                richEditorRef.current.innerHTML = cleanedHtml;
                              }
                              onUpdateElement(el.id, {
                                textColor: c,
                                ...(cleanedHtml !== undefined ? { richTextHtml: cleanedHtml } : {}),
                              });
                            }
                          }}
                          title={`Warna teks: ${c}`}
                          className="w-4 h-4 rounded-full border border-slate-400 hover:scale-110 transition-transform"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                      <label
                        title="Pilih Warna Teks Kustom"
                        className="w-5 h-5 rounded-md border border-slate-500 overflow-hidden cursor-pointer ml-0.5 flex items-center justify-center bg-slate-800 hover:border-sky-400"
                      >
                        <input
                          type="color"
                          value={el.textColor && /^#[0-9a-f]{6}$/i.test(el.textColor) ? el.textColor : '#0F172A'}
                          onChange={(e) => {
                            const nextCol = e.target.value;
                            const cleanedHtml = stripInlineColorFromRichHtml(
                              richEditorRef.current?.innerHTML ?? el.richTextHtml
                            );
                            if (richEditorRef.current && cleanedHtml !== undefined) {
                              richEditorRef.current.innerHTML = cleanedHtml;
                            }
                            onUpdateElement(el.id, {
                              textColor: nextCol,
                              ...(cleanedHtml !== undefined ? { richTextHtml: cleanedHtml } : {}),
                            });
                          }}
                          className="w-6 h-6 cursor-pointer border-0 bg-transparent p-0"
                        />
                      </label>
                      <span className="w-px h-4 bg-slate-600 mx-0.5" />
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'hiliteColor', '#FEF08A')}
                        title="Stabilo Kuning"
                        className="p-1 rounded hover:bg-slate-700 text-amber-300"
                      >
                        <Highlighter className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'hiliteColor', 'transparent')}
                        title="Hapus Stabilo"
                        className="px-1 py-0.5 text-[9px] rounded hover:bg-slate-700 text-slate-300"
                      >
                        ✕HL
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const plain = stripRichTextToPlain(richEditorRef.current?.innerHTML || el.text || '');
                          if (richEditorRef.current) richEditorRef.current.innerHTML = plainTextToRichHtml(plain);
                          onUpdateElement(el.id, { richTextHtml: undefined, text: plain });
                        }}
                        title="Reset ke Teks Polos"
                        className="p-1 rounded hover:bg-slate-700 text-slate-300"
                      >
                        <RemoveFormatting className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div
                    ref={richEditorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={(e) => {
                      const cleanHtml = sanitizeRichTextHtml(e.currentTarget.innerHTML);
                      const plain = stripRichTextToPlain(cleanHtml);
                      const patch: Partial<CanvasElement> = { richTextHtml: cleanHtml, text: plain };
                      if (
                        (el.type === 'heading' || el.type === 'text') &&
                        e.currentTarget.scrollHeight > el.height + 2
                      ) {
                        patch.height = Math.min(
                          Math.max(el.height, STAGE_H - el.y + 40),
                          Math.ceil(e.currentTarget.scrollHeight + 6)
                        );
                      }
                      onUpdateElement(el.id, patch);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) {
                        e.preventDefault();
                        e.stopPropagation();
                        setEditingTextId(null);
                      }
                    }}
                    className="w-full h-full overflow-auto rt-content rounded border-2 border-sky-400 focus:outline-none select-text shadow-[0_0_0_2px_rgba(56,189,248,0.28)]"
                    style={{
                      background: resolvedEditBg || 'transparent',
                      color: el.textColor || '#0F172A',
                      borderRadius: el.borderRadius ?? 4,
                      fontSize: el.fontSize ?? 16,
                      fontWeight: el.fontWeight ?? 'normal',
                      fontStyle: el.fontStyle ?? 'normal',
                      textDecoration: el.textDecoration ?? 'none',
                      fontFamily: fontFamilyCss,
                      textAlign: el.textAlign ?? 'left',
                      lineHeight: el.lineHeight ?? 1.38,
                      padding: el.padding !== undefined ? el.padding : el.type === 'callout' ? 16 : 6,
                    }}
                  />
                </div>
              );
            })()
          ) : isEditing ? (
            (() => {
              const flipToolbarBelow = el.y < 64;
              const alignToolbarRight = el.x > 460;
              const currentFontSize = Math.round(el.fontSize ?? 16);
              return (
                <div className="relative w-full h-full" onPointerDown={(e) => e.stopPropagation()}>
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    onMouseDown={(e) => {
                      const tag = (e.target as HTMLElement).tagName;
                      if (tag !== 'INPUT' && tag !== 'SELECT') {
                        e.preventDefault();
                      }
                    }}
                    className={`absolute ${flipToolbarBelow ? 'top-[calc(100%+8px)]' : 'bottom-[calc(100%+8px)]'} ${
                      alignToolbarRight ? 'right-0' : 'left-0'
                    } z-50 flex items-center gap-1 p-1.5 rounded-xl bg-[#161B22] text-white border border-slate-600 shadow-2xl whitespace-nowrap`}
                  >
                    <select
                      aria-label="Jenis Font"
                      value={el.fontFamily ?? 'sans'}
                      onChange={(e) =>
                        onUpdateElement(el.id, { fontFamily: e.target.value as ElementFontFamily })
                      }
                      className="h-6 max-w-[128px] px-1.5 rounded bg-slate-800 border border-slate-600 text-[11px] text-white cursor-pointer"
                      style={{ fontFamily: fontFamilyCss }}
                    >
                      {POPUP_FONT_OPTIONS.map((f) => (
                        <option key={f.id} value={f.id} style={{ fontFamily: f.css, backgroundColor: '#1E2329' }}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center bg-slate-800 border border-slate-600 rounded overflow-hidden">
                      <button
                        type="button"
                        onClick={() => onUpdateElement(el.id, { fontSize: Math.max(9, currentFontSize - 2) })}
                        className="px-1.5 h-6 hover:bg-slate-700 text-xs"
                        title="Perkecil Font (-2px)"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        aria-label="Ukuran Font"
                        min={9}
                        max={120}
                        value={currentFontSize}
                        onChange={(e) =>
                          onUpdateElement(el.id, {
                            fontSize: Math.max(9, Math.min(120, Number(e.target.value) || 16)),
                          })
                        }
                        className="w-8 h-6 bg-transparent text-center text-[11px] font-mono tabular-nums text-sky-200 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateElement(el.id, { fontSize: Math.min(120, currentFontSize + 2) })}
                        className="px-1.5 h-6 hover:bg-slate-700 text-xs"
                        title="Perbesar Font (+2px)"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateElement(el.id, {
                          fontWeight: el.fontWeight === 'bold' ? 'normal' : 'bold',
                        })
                      }
                      title="Tebal"
                      className={`p-1 rounded ${el.fontWeight === 'bold' ? 'bg-sky-600' : 'hover:bg-slate-700'}`}
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateElement(el.id, {
                          fontStyle: el.fontStyle === 'italic' ? 'normal' : 'italic',
                        })
                      }
                      title="Miring"
                      className={`p-1 rounded ${el.fontStyle === 'italic' ? 'bg-sky-600' : 'hover:bg-slate-700'}`}
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateElement(el.id, {
                          textDecoration: el.textDecoration === 'underline' ? 'none' : 'underline',
                        })
                      }
                      title="Garis Bawah"
                      className={`p-1 rounded ${el.textDecoration === 'underline' ? 'bg-sky-600' : 'hover:bg-slate-700'}`}
                    >
                      <Underline className="w-3.5 h-3.5" />
                    </button>
                    {(
                      [
                        ['left', AlignLeft, 'Rata Kiri'],
                        ['center', AlignCenter, 'Rata Tengah'],
                        ['right', AlignRight, 'Rata Kanan'],
                      ] as const
                    ).map(([al, IconComp, ttl]) => (
                      <button
                        key={al}
                        type="button"
                        onClick={() => onUpdateElement(el.id, { textAlign: al })}
                        title={ttl}
                        className={`p-1 rounded ${(el.textAlign ?? 'center') === al ? 'bg-sky-600' : 'hover:bg-slate-700'}`}
                      >
                        <IconComp className="w-3.5 h-3.5" />
                      </button>
                    ))}
                    <label
                      title="Warna Teks"
                      className="w-5 h-5 rounded border border-slate-500 overflow-hidden cursor-pointer flex items-center justify-center bg-slate-800"
                    >
                      <input
                        type="color"
                        value={el.textColor && /^#[0-9a-f]{6}$/i.test(el.textColor) ? el.textColor : '#FFFFFF'}
                        onChange={(e) => onUpdateElement(el.id, { textColor: e.target.value })}
                        className="w-6 h-6 cursor-pointer border-0 bg-transparent p-0"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setEditingTextId(null)}
                      className="px-2.5 h-6 rounded bg-[#0284C7] hover:bg-[#0EA5E9] text-[11px] font-bold flex items-center gap-0.5"
                    >
                      <Check className="w-3 h-3" />
                      <span>Selesai</span>
                    </button>
                  </div>
                  <textarea
                    autoFocus
                    value={el.text ?? ''}
                    onChange={(e) => onUpdateElement(el.id, { text: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) {
                        e.preventDefault();
                        setEditingTextId(null);
                      }
                    }}
                    className="w-full h-full resize-none rounded border-2 border-sky-400 focus:outline-none p-2"
                    style={{
                      background:
                        el.backgroundGradient ||
                        (el.bgColor && el.bgColor !== 'transparent'
                          ? applyColorOpacity(el.bgColor, el.bgOpacity)
                          : '#FFFFFF'),
                      color: el.textColor || '#0F172A',
                      borderRadius: el.borderRadius ?? 6,
                      fontSize: el.fontSize ?? 16,
                      fontWeight: el.fontWeight ?? 'normal',
                      fontStyle: el.fontStyle ?? 'normal',
                      textDecoration: el.textDecoration ?? 'none',
                      fontFamily: fontFamilyCss,
                      textAlign: el.textAlign ?? 'center',
                    }}
                  />
                </div>
              );
            })()
          ) : el.type === 'shape' && el.iconName ? (
            (() => {
              const IconComp = getLucideIconComponent(el.iconName);
              const bgShape = el.iconBgShape ?? 'none';
              const hasBg = bgShape !== 'none' && el.bgColor && el.bgColor !== 'transparent';
              const badgeRadius =
                bgShape === 'circle' ? '9999px' : bgShape === 'rounded' ? '22%' : '4px';
              const strokeCol = el.textColor || '#0284C7';
              return (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    backgroundColor: hasBg ? el.bgColor : 'transparent',
                    borderRadius: bgShape !== 'none' ? badgeRadius : undefined,
                    border:
                      bgShape !== 'none' && el.borderColor && (el.borderWidth ?? 0) > 0
                        ? `${el.borderWidth}px solid ${el.borderColor}`
                        : undefined,
                    boxShadow: shadowCss,
                  }}
                >
                  {IconComp && (
                    <IconComp
                      color={strokeCol}
                      strokeWidth={el.iconStrokeWidth ?? 2}
                      style={{
                        width: hasBg ? '58%' : '88%',
                        height: hasBg ? '58%' : '88%',
                      }}
                    />
                  )}
                </div>
              );
            })()
          ) : el.type === 'shape' && el.shapeVariant ? (
            <ShapeGraphic
              variant={el.shapeVariant}
              fill={el.bgColor}
              backgroundGradient={el.backgroundGradient}
              fillOpacity={el.bgOpacity}
              borderRadius={el.borderRadius}
              stroke={el.borderColor}
              strokeWidth={el.borderWidth}
              borderStyle={el.borderStyle}
              lineStartArrow={el.lineStartArrow}
              lineEndArrow={el.lineEndArrow}
              shapeEffect={el.shapeEffect}
              text={el.text}
              textColor={el.textColor || '#FFFFFF'}
              fontSize={el.fontSize ?? 14}
              fontWeight={el.fontWeight ?? 'semibold'}
              fontFamily={fontFamilyCss}
              textAlign={el.textAlign ?? 'center'}
            />
          ) : (() => {
            const fx = resolveShapeEffectStyles(el.shapeEffect);
            const baseBoxShadow =
              el.type === 'button' && el.buttonStyle === '3d'
                ? '0 6px 0 rgba(15, 23, 42, 0.36), 0 10px 18px rgba(15, 23, 42, 0.22), inset 0 2px 0 rgba(255, 255, 255, 0.36)'
                : shadowCss ??
                  (el.type === 'button' ? '0 1px 3px rgba(15,23,42,0.12)' : undefined);
            const combinedBoxShadow = [baseBoxShadow, fx.boxShadowCss, fx.bevelBoxShadow]
              .filter(Boolean)
              .join(', ') || undefined;
            const resolvedBoxBg =
              el.backgroundGradient || applyColorOpacity(el.bgColor, el.bgOpacity);
            const vAlignFlexClass =
              el.type === 'button'
                ? 'flex items-center justify-center'
                : el.verticalAlign === 'middle'
                ? 'flex flex-col justify-center'
                : el.verticalAlign === 'bottom'
                ? 'flex flex-col justify-end'
                : '';
            return (
              <div
                className={`relative w-full h-full overflow-hidden whitespace-pre-wrap rt-content ${vAlignFlexClass} ${
                  el.type === 'button' && el.buttonStyle === '3d' ? 'btn-3d-pushable' : ''
                }`}
                style={{
                  background: resolvedBoxBg,
                  color: el.textColor || '#0F172A',
                  border:
                    el.borderColor && borderW > 0
                      ? `${borderW}px ${getCssBorderStyle(el.borderStyle)} ${el.borderColor}`
                      : undefined,
                  borderRadius: el.borderRadius ?? 0,
                  boxShadow: combinedBoxShadow,
                  filter: fx.filterCss,
                  transform: fx.transform3dCss,
                  transformStyle: fx.transform3dCss ? 'preserve-3d' : undefined,
                  fontSize: el.fontSize ?? 15,
                  fontWeight: el.fontWeight ?? 'normal',
                  fontStyle: el.fontStyle ?? 'normal',
                  textDecoration: el.textDecoration ?? 'none',
                  fontFamily: fontFamilyCss,
                  textAlign: el.textAlign ?? 'left',
                  lineHeight: el.lineHeight ?? 1.38,
                  letterSpacing:
                    el.letterSpacing !== undefined ? `${el.letterSpacing}px` : undefined,
                  padding:
                    el.padding !== undefined
                      ? el.padding
                      : el.type === 'button'
                      ? '0 16px'
                      : el.type === 'callout'
                      ? 16
                      : 4,
                }}
              >
                {fx.bevelHighlightGradient && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: fx.bevelHighlightGradient,
                      borderRadius: el.borderRadius ?? 0,
                    }}
                  />
                )}
                {el.richTextHtml ? (
                  <div
                    className="relative z-10 w-full"
                    dangerouslySetInnerHTML={{ __html: sanitizeRichTextHtml(el.richTextHtml) }}
                  />
                ) : (
                  <span className="relative z-10">{el.text}</span>
                )}
              </div>
            );
          })()}
        </div>

        {/* Selection handles now render in the non-clipped Pasteboard Selection Overlay above the stage */}

        {isSelected && el.locked && (
          <div className="absolute -top-6 left-0 bg-slate-700 text-white text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1">
            <Lock className="w-2.5 h-2.5" />
            <span>Terkunci</span>
          </div>
        )}
      </div>
    );
  };

  const slideTransitionClass =
    slide.transition && slide.transition !== 'none' ? `trans-${slide.transition}` : '';

  const contextEl = contextMenu
    ? activeLayer.elements.find((el) => el.id === contextMenu.elementId) ?? null
    : null;

  return (
    <div className="flex-1 bg-[#D8DDE3] flex flex-col overflow-hidden min-w-0 min-h-0 relative">
      {/* Format Painter Active Banner */}
      {isFormatPainterActive && (
        <div className="bg-amber-50 border-b border-amber-300 px-3 py-1.5 flex items-center justify-between gap-2 text-xs text-amber-950 shrink-0 z-20">
          <div className="flex items-center gap-2 font-medium">
            <Paintbrush className="w-3.5 h-3.5 text-amber-600" />
            <span>
              Mode <strong>Salin Gaya (Format Painter)</strong> aktif — klik objek lain di kanvas untuk menempel gaya.
            </span>
          </div>
          {onCancelFormatPainter && (
            <button
              type="button"
              onClick={onCancelFormatPainter}
              className="px-2 py-0.5 rounded bg-white border border-amber-300 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
            >
              Batal (Esc)
            </button>
          )}
        </div>
      )}

      {/* Animation Painter Active Banner */}
      {isAnimationPainterActive && !isFormatPainterActive && (
        <div className="bg-violet-50 border-b border-violet-300 px-3 py-1.5 flex items-center justify-between gap-2 text-xs text-violet-950 shrink-0 z-20">
          <div className="flex items-center gap-2 font-medium">
            <span className="text-violet-600 font-bold">✦</span>
            <span>
              Mode <strong>Salin Animasi (Animation Painter)</strong> aktif — klik objek lain di kanvas untuk menempel efek animasi.
            </span>
          </div>
          {onCancelAnimationPainter && (
            <button
              type="button"
              onClick={onCancelAnimationPainter}
              className="px-2 py-0.5 rounded bg-white border border-violet-300 text-[11px] font-semibold text-violet-900 hover:bg-violet-100"
            >
              Batal (Esc)
            </button>
          )}
        </div>
      )}

      {/* Multi-Select / Group Indicator Banner */}
      {selectedElementIds.length > 1 && !isFormatPainterActive && !isAnimationPainterActive && (() => {
        const sharedGroupId = getSelectionGroupId(activeLayer.elements, selectedElementIds);
        const anyGrouped = activeLayer.elements.some(
          (item) => selectedElementIds.includes(item.id) && Boolean(item.groupId)
        );
        return (
          <div className="bg-sky-50 border-b border-sky-200 px-3 py-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-sky-950 shrink-0 z-20">
            <span className="truncate">
              <strong>
                {sharedGroupId ? `Grup (${selectedElementIds.length} objek)` : `${selectedElementIds.length} objek dipilih`}
              </strong>{' '}
              — seret bersama atau rapikan jarak otomatis:
            </span>
            <div className="flex flex-wrap items-center gap-1 shrink-0">
              {/* Quick Align & Auto-Distribute Buttons */}
              <div className="flex items-center gap-0.5 bg-white border border-sky-200 rounded px-1 py-0.5">
                {(
                  [
                    ['left', 'Kiri'],
                    ['center-x', 'Tgh H'],
                    ['right', 'Kanan'],
                    ['top', 'Atas'],
                    ['center-y', 'Tgh V'],
                    ['bottom', 'Bawah'],
                  ] as const
                ).map(([al, lbl]) => (
                  <button
                    key={al}
                    type="button"
                    onClick={() => handleMultiAlign(al)}
                    title={`Ratakan ${lbl}`}
                    className="px-1.5 py-0.5 rounded text-[10px] font-medium text-slate-700 hover:bg-sky-100 hover:text-sky-900"
                  >
                    {lbl}
                  </button>
                ))}
                {selectedElementIds.length >= 3 && (
                  <>
                    <span className="w-px h-3.5 bg-slate-200 mx-0.5" />
                    <button
                      type="button"
                      onClick={() => handleMultiDistribute('horizontal')}
                      title="Auto-Distribute Jarak Horizontal (3+ objek)"
                      className="px-1.5 py-0.5 rounded text-[10px] font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 flex items-center gap-0.5"
                    >
                      <AlignHorizontalSpaceAround className="w-3 h-3" />
                      <span>Jarak H</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMultiDistribute('vertical')}
                      title="Auto-Distribute Jarak Vertikal (3+ objek)"
                      className="px-1.5 py-0.5 rounded text-[10px] font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 flex items-center gap-0.5"
                    >
                      <AlignVerticalSpaceAround className="w-3 h-3" />
                      <span>Jarak V</span>
                    </button>
                  </>
                )}
              </div>
              {onGroupSelected && !sharedGroupId && (
                <button
                  type="button"
                  onClick={onGroupSelected}
                  className="px-2 py-0.5 rounded bg-violet-600 hover:bg-violet-700 text-white text-[10px] font-semibold flex items-center gap-1"
                >
                  <Group className="w-3 h-3" />
                  <span>Grup (Ctrl+G)</span>
                </button>
              )}
              {onUngroupSelected && anyGrouped && (
                <button
                  type="button"
                  onClick={onUngroupSelected}
                  className="px-2 py-0.5 rounded bg-white border border-violet-300 text-[10px] font-semibold text-violet-800 hover:bg-violet-50 flex items-center gap-1"
                >
                  <Ungroup className="w-3 h-3" />
                  <span>Pisahkan</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectElements([])}
                className="px-2 py-0.5 rounded bg-white border border-sky-300 text-[10px] font-semibold text-sky-800 hover:bg-sky-100"
              >
                Batal (Esc)
              </button>
            </div>
          </div>
        );
      })()}

      {/* Google Slides-Style Contextual Text Formatting Bar (appears whenever a single text/button/shape is selected or edited) */}
      {(() => {
        const activeTextId =
          editingTextId || (selectedElementIds.length <= 1 ? selectedElementId : null);
        const textEl =
          activeTextId && !isFormatPainterActive && !isAnimationPainterActive
            ? activeLayer.elements.find(
                (item) =>
                  item.id === activeTextId &&
                  !item.hidden &&
                  !item.locked &&
                  (item.type === 'heading' ||
                    item.type === 'text' ||
                    item.type === 'callout' ||
                    item.type === 'button' ||
                    (item.type === 'shape' && !item.iconName))
              ) ?? null
            : null;
        if (!textEl) return null;
        const isEditingNow = editingTextId === textEl.id;
        const isRichType =
          textEl.type === 'heading' || textEl.type === 'text' || textEl.type === 'callout';
        const curSize = Math.round(
          textEl.fontSize ?? (textEl.type === 'heading' ? 28 : textEl.type === 'button' ? 15 : 16)
        );
        const curFontCss = resolveFontFamilyCss(textEl.fontFamily);
        const applyBoxTextColor = (hex: string) => {
          const selObj = window.getSelection();
          if (
            isEditingNow &&
            isRichType &&
            selObj &&
            !selObj.isCollapsed &&
            selObj.toString().length > 0
          ) {
            applyRichFormat(textEl.id, 'foreColor', hex);
            return;
          }
          const cleanedHtml = stripInlineColorFromRichHtml(
            isEditingNow && richEditorRef.current
              ? richEditorRef.current.innerHTML
              : textEl.richTextHtml
          );
          if (isEditingNow && richEditorRef.current && cleanedHtml !== undefined) {
            richEditorRef.current.innerHTML = cleanedHtml;
          }
          onUpdateElement(textEl.id, {
            textColor: hex,
            ...(cleanedHtml !== undefined ? { richTextHtml: cleanedHtml } : {}),
          });
        };
        const toggleBoxStyle = (
          cmd: 'bold' | 'italic' | 'underline',
          fallbackPatch: Partial<CanvasElement>,
          isActiveFlag: boolean
        ) => {
          const selObj = window.getSelection();
          if (
            isEditingNow &&
            isRichType &&
            selObj &&
            !selObj.isCollapsed &&
            selObj.toString().length > 0
          ) {
            applyRichFormat(textEl.id, cmd);
            return;
          }
          onUpdateElement(textEl.id, fallbackPatch);
          if (isEditingNow && isRichType && !isActiveFlag) {
            richEditorRef.current?.focus();
          }
        };

        return (
          <div
            data-testid="google-slides-text-toolbar"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => {
              const tag = (e.target as HTMLElement).tagName;
              if (tag !== 'INPUT' && tag !== 'SELECT') {
                e.preventDefault();
              }
            }}
            className="bg-white border-b border-slate-300 px-3 py-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-800 shrink-0 z-20 shadow-2xs"
          >
            <button
              type="button"
              onClick={() => setEditingTextId(isEditingNow ? null : textEl.id)}
              title={isEditingNow ? 'Selesai Mengedit Teks (Esc)' : 'Mulai Edit Isi Teks (Enter / Klik 2×)'}
              className={`px-2 py-1 rounded-md font-semibold flex items-center gap-1 transition-colors shrink-0 ${
                isEditingNow
                  ? 'bg-[#0078B8] text-white hover:bg-[#0369A1]'
                  : 'bg-sky-50 text-[#0078B8] border border-sky-200 hover:bg-sky-100'
              }`}
            >
              {isEditingNow ? <Check className="w-3 h-3" /> : <Pencil className="w-3 h-3" />}
              <span>{isEditingNow ? 'Selesai Edit' : 'Edit Teks'}</span>
            </button>

            <span className="h-4 w-px bg-slate-200" />

            {/* Font Family */}
            <select
              aria-label="Jenis Font Teks"
              title="Pilih Jenis Huruf (Font)"
              value={textEl.fontFamily ?? 'sans'}
              onChange={(e) => {
                onUpdateElement(textEl.id, { fontFamily: e.target.value as ElementFontFamily });
                if (isEditingNow) richEditorRef.current?.focus();
              }}
              style={{ fontFamily: curFontCss }}
              className="h-7 max-w-[148px] px-2 rounded border border-slate-300 bg-slate-50 hover:bg-white text-[11px] font-medium text-slate-800 focus:outline-none focus:border-[#0078B8] cursor-pointer"
            >
              {POPUP_FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id} style={{ fontFamily: f.css }}>
                  {f.label}
                </option>
              ))}
            </select>

            {/* Font Size Stepper + Direct Input */}
            <div className="flex items-center border border-slate-300 rounded bg-slate-50 overflow-hidden">
              <button
                type="button"
                onClick={() => onUpdateElement(textEl.id, { fontSize: Math.max(9, curSize - 2) })}
                title="Perkecil Ukuran Font (-2px)"
                className="px-1.5 h-7 hover:bg-slate-200/70 text-slate-700"
              >
                <Minus className="w-3 h-3" />
              </button>
              <input
                type="number"
                aria-label="Ukuran Font Teks"
                min={9}
                max={120}
                value={curSize}
                onChange={(e) =>
                  onUpdateElement(textEl.id, {
                    fontSize: Math.max(9, Math.min(120, Number(e.target.value) || 16)),
                  })
                }
                className="w-10 h-7 bg-white border-x border-slate-200 text-center text-[11px] font-mono font-semibold text-slate-800 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button
                type="button"
                onClick={() => onUpdateElement(textEl.id, { fontSize: Math.min(120, curSize + 2) })}
                title="Perbesar Ukuran Font (+2px)"
                className="px-1.5 h-7 hover:bg-slate-200/70 text-slate-700"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            <span className="h-4 w-px bg-slate-200" />

            {/* Bold / Italic / Underline */}
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() =>
                  toggleBoxStyle(
                    'bold',
                    { fontWeight: textEl.fontWeight === 'bold' ? 'normal' : 'bold' },
                    textEl.fontWeight === 'bold'
                  )
                }
                title="Tebal (Bold)"
                className={`p-1.5 rounded transition-colors ${
                  textEl.fontWeight === 'bold'
                    ? 'bg-sky-100 text-[#0078B8] font-bold'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  toggleBoxStyle(
                    'italic',
                    { fontStyle: textEl.fontStyle === 'italic' ? 'normal' : 'italic' },
                    textEl.fontStyle === 'italic'
                  )
                }
                title="Miring (Italic)"
                className={`p-1.5 rounded transition-colors ${
                  textEl.fontStyle === 'italic'
                    ? 'bg-sky-100 text-[#0078B8]'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  toggleBoxStyle(
                    'underline',
                    { textDecoration: textEl.textDecoration === 'underline' ? 'none' : 'underline' },
                    textEl.textDecoration === 'underline'
                  )
                }
                title="Garis Bawah (Underline)"
                className={`p-1.5 rounded transition-colors ${
                  textEl.textDecoration === 'underline'
                    ? 'bg-sky-100 text-[#0078B8]'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Underline className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="h-4 w-px bg-slate-200" />

            {/* Quick Text Colors + Custom Picker */}
            <div className="flex items-center gap-1">
              {['#0F172A', '#FFFFFF', '#0284C7', '#DC2626', '#059669', '#D97706'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => applyBoxTextColor(c)}
                  title={`Warna Teks ${c}`}
                  className={`w-4 h-4 rounded-full border transition-transform hover:scale-110 ${
                    (textEl.textColor || '').toUpperCase() === c
                      ? 'border-[#0078B8] ring-1 ring-[#0078B8]'
                      : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <label
                title="Pilih Warna Teks Kustom"
                className="w-6 h-6 rounded border border-slate-300 overflow-hidden cursor-pointer flex items-center justify-center bg-slate-50 hover:border-[#0078B8]"
              >
                <input
                  type="color"
                  aria-label="Warna teks kustom"
                  value={
                    textEl.textColor && /^#[0-9a-f]{6}$/i.test(textEl.textColor)
                      ? textEl.textColor
                      : '#0F172A'
                  }
                  onChange={(e) => applyBoxTextColor(e.target.value)}
                  className="w-7 h-7 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>

            <span className="h-4 w-px bg-slate-200" />

            {/* Horizontal Align */}
            <div className="flex items-center gap-0.5">
              {(
                [
                  ['left', AlignLeft, 'Rata Kiri'],
                  ['center', AlignCenter, 'Rata Tengah'],
                  ['right', AlignRight, 'Rata Kanan'],
                ] as const
              ).map(([al, IconComp, ttl]) => {
                const activeAlign =
                  (textEl.textAlign ??
                    (textEl.type === 'button' || textEl.type === 'shape' ? 'center' : 'left')) ===
                  al;
                return (
                  <button
                    key={al}
                    type="button"
                    onClick={() => onUpdateElement(textEl.id, { textAlign: al })}
                    title={ttl}
                    className={`p-1.5 rounded transition-colors ${
                      activeAlign
                        ? 'bg-sky-100 text-[#0078B8]'
                        : 'hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>

            {/* Vertical Align & Line Height for Text/Heading/Callout */}
            {isRichType && (
              <>
                <span className="h-4 w-px bg-slate-200" />
                <div className="hidden md:flex items-center gap-0.5 bg-slate-50 border border-slate-200 rounded px-1 py-0.5">
                  {(
                    [
                      ['top', 'Atas'],
                      ['middle', 'Tengah'],
                      ['bottom', 'Bawah'],
                    ] as const
                  ).map(([va, lbl]) => (
                    <button
                      key={va}
                      type="button"
                      onClick={() => onUpdateElement(textEl.id, { verticalAlign: va })}
                      title={`Perataan Vertikal: ${lbl}`}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                        (textEl.verticalAlign ?? 'top') === va
                          ? 'bg-[#0078B8] text-white'
                          : 'text-slate-600 hover:bg-slate-200/70'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <select
                  aria-label="Spasi Baris Teks"
                  title="Jarak Antar Baris (Line Spacing)"
                  value={String(textEl.lineHeight ?? 1.38)}
                  onChange={(e) =>
                    onUpdateElement(textEl.id, { lineHeight: Number(e.target.value) || 1.38 })
                  }
                  className="hidden lg:block h-7 px-1.5 rounded border border-slate-300 bg-slate-50 text-[10.5px] font-mono text-slate-700 cursor-pointer"
                >
                  <option value="1.1">Spasi 1.1</option>
                  <option value="1.25">Spasi 1.25</option>
                  <option value="1.38">Spasi 1.4</option>
                  <option value="1.6">Spasi 1.6</option>
                  <option value="2">Spasi 2.0</option>
                </select>
              </>
            )}

            <span className="hidden xl:inline text-[10px] text-slate-400 ml-auto">
              Ctrl+Klik untuk pilih beberapa objek · Klik teks terpilih untuk langsung ketik
            </span>
          </div>
        );
      })()}

      {/* Storyline 360 Horizontal Ruler (Desktop/Tablet) */}
      {showRulers && (
        <div
          aria-hidden="true"
          className="hidden sm:flex h-5 bg-[#EEF0F3] border-b border-slate-300 text-[9px] font-mono text-slate-500 select-none shrink-0"
        >
          <div className="w-5 border-r border-slate-300 bg-[#E4E7EC] shrink-0" />
          <div className="flex-1 relative overflow-hidden">
            {[0, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((px) => (
              <span
                key={px}
                style={{ left: `${(px / 960) * 100}%` }}
                className="absolute top-0 bottom-0 border-l border-slate-300 pl-1 flex items-center"
              >
                {px}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1 flex min-w-0 min-h-0 overflow-hidden">
        {/* Storyline 360 Vertical Ruler */}
        {showRulers && (
          <div
            aria-hidden="true"
            className="hidden sm:block w-5 bg-[#EEF0F3] border-r border-slate-300 relative text-[8px] font-mono text-slate-500 select-none shrink-0 overflow-hidden"
          >
            {[0, 100, 200, 300, 400, 500].map((px) => (
              <span
                key={px}
                style={{ top: `${(px / 540) * 100}%` }}
                className="absolute left-0 right-0 border-t border-slate-300 pt-0.5 text-center leading-none"
              >
                {px}
              </span>
            ))}
          </div>
        )}

        {/* Fixed Viewport Shell (keeps floating controls & drag-drop overlay pinned while inner container scrolls smoothly in X & Y) */}
        <div className="flex-1 relative flex flex-col min-w-0 min-h-0 overflow-hidden">
          {/* Floating Quick Workspace Controls (Layar Luas & Panel Toggles) */}
          {(onToggleWideCanvasMode || onToggleLeftPanel || onToggleRightPanel || onToggleTimelineCollapsed) && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-2 right-3 z-30 flex items-center gap-1 rounded-lg bg-white/95 hover:bg-white backdrop-blur-sm border border-slate-300/90 shadow-sm px-1.5 py-1 text-[11px] select-none"
            >
              {onToggleLeftPanel && (
                <button
                  type="button"
                  onClick={onToggleLeftPanel}
                  title={showLeftPanel ? 'Sembunyikan Panel Slide Kiri' : 'Tampilkan Panel Slide Kiri'}
                  aria-label={showLeftPanel ? 'Sembunyikan Panel Slide Kiri' : 'Tampilkan Panel Slide Kiri'}
                  className={`hidden md:flex items-center justify-center p-1 rounded transition-colors ${
                    showLeftPanel
                      ? 'bg-sky-100 text-[#0078B8]'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <PanelLeft className="w-3.5 h-3.5" />
                </button>
              )}
              {onToggleTimelineCollapsed && (
                <button
                  type="button"
                  onClick={onToggleTimelineCollapsed}
                  title={isTimelineCollapsed ? 'Perluas Timeline Bawah' : 'Perkecil Timeline Bawah agar kanvas lebih besar'}
                  aria-label={isTimelineCollapsed ? 'Perluas Timeline Bawah' : 'Perkecil Timeline Bawah'}
                  className={`flex items-center justify-center p-1 rounded transition-colors ${
                    !isTimelineCollapsed
                      ? 'bg-sky-100 text-[#0078B8]'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <PanelBottom className="w-3.5 h-3.5" />
                </button>
              )}
              {onToggleRightPanel && (
                <button
                  type="button"
                  onClick={onToggleRightPanel}
                  title={showRightPanel ? 'Sembunyikan Panel Properti Kanan' : 'Tampilkan Panel Properti Kanan'}
                  aria-label={showRightPanel ? 'Sembunyikan Panel Properti Kanan' : 'Tampilkan Panel Properti Kanan'}
                  className={`hidden xl:flex items-center justify-center p-1 rounded transition-colors ${
                    showRightPanel
                      ? 'bg-sky-100 text-[#0078B8]'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <PanelRight className="w-3.5 h-3.5" />
                </button>
              )}
              {onToggleWideCanvasMode && (
                <button
                  type="button"
                  onClick={onToggleWideCanvasMode}
                  title={
                    isWideCanvasMode
                      ? 'Keluar Mode Kanvas Luas (Ctrl+\\)'
                      : 'Perbesar Kanvas / Layar Luas (Ctrl+\\)'
                  }
                  className={`flex items-center gap-1 px-2 py-1 rounded font-semibold transition-colors ${
                    isWideCanvasMode
                      ? 'bg-[#0078B8] text-white hover:bg-[#0369A1]'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-[#0078B8]'
                  }`}
                >
                  {isWideCanvasMode ? (
                    <>
                      <Minimize2 className="w-3 h-3" />
                      <span>Normal</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3 h-3" />
                      <span>Layar Luas</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Quick Floating Layer Switcher & Base-Guide ("Panduan Base") Bar — appears whenever slide has custom layers */}
          {slide.layers.length > 1 && onSelectLayer && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-2.5 left-3 z-30 flex items-center gap-1.5 bg-white/95 backdrop-blur-xs border border-slate-300/90 rounded-lg px-2 py-1 shadow-sm text-[11px] max-w-[calc(100%-260px)]"
            >
              <Layers className="w-3.5 h-3.5 text-[#0078B8] shrink-0" />
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {slide.layers.map((layer) => {
                  const active = layer.id === activeLayer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => onSelectLayer(layer.id)}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#0078B8] text-white font-semibold'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      {layer.name}
                    </button>
                  );
                })}
              </div>
              {onAddLayer && (
                <button
                  type="button"
                  onClick={onAddLayer}
                  title="Tambah Slide Layer Baru"
                  className="p-0.5 rounded text-slate-500 hover:text-[#0078B8] hover:bg-sky-50 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              )}
              {isOverlayLayer && (
                <>
                  <span className="h-3.5 w-px bg-slate-200 mx-0.5 shrink-0" />
                  <button
                    type="button"
                    onClick={() =>
                      setBaseGhostMode((prev) =>
                        prev === 'auto'
                          ? 'half'
                          : prev === 'half'
                          ? 'subtle'
                          : prev === 'subtle'
                          ? 'hidden'
                          : 'auto'
                      )
                    }
                    title="Ubah transparansi panduan Base Layer saat menyusun objek di Layer ini"
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-medium whitespace-nowrap shrink-0"
                  >
                    <Eye className="w-3 h-3 text-slate-500" />
                    <span>
                      Base:{' '}
                      {baseGhostMode === 'auto'
                        ? activeLayer.hideBaseLayer
                          ? 'Sembunyi'
                          : activeLayer.dimBaseLayer
                          ? 'Redup'
                          : 'Jelas'
                        : baseGhostMode === 'half'
                        ? '50%'
                        : baseGhostMode === 'subtle'
                        ? '20%'
                        : '0%'}
                    </span>
                  </button>
                </>
              )}
            </div>
          )}

          {isDraggingFileOver && (
            <div className="absolute inset-3 z-50 rounded-xl border-2 border-dashed border-[#0078B8] bg-sky-50/90 backdrop-blur-xs flex flex-col items-center justify-center text-[#0369A1] pointer-events-none">
              <ImageIcon className="w-9 h-9 mb-2" />
              <div className="text-sm font-bold">
                Lepaskan File Gambar, Audio, atau Video MP4 di Sini
              </div>
              <div className="text-xs text-sky-700 mt-0.5">
                PNG/JPG &amp; MP4 langsung masuk kanvas · MP3/WAV langsung terpasang di slide &amp; tersimpan di Pustaka Media
              </div>
            </div>
          )}

          {/* Floating Zoomed Pan Tip & Fit Reset */}
          {(scrollOverflow.x || scrollOverflow.y || isSpaceHeld) && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute bottom-4 left-3 z-30 flex items-center gap-2 rounded-lg bg-slate-900/90 text-white px-2.5 py-1 text-[10.5px] shadow-md border border-slate-700/80 select-none"
            >
              <Hand className={`w-3.5 h-3.5 ${isSpaceHeld ? 'text-sky-400' : 'text-slate-300'}`} />
              <span>
                {isSpaceHeld
                  ? 'Seret untuk menggeser kanvas'
                  : `Zoom ${Math.round(scale * 100)}% · Tahan Spasi + Seret atau pakai scrollbar`}
              </span>
              {onZoomChange && zoomOverride !== null && (
                <button
                  type="button"
                  onClick={() => onZoomChange(null)}
                  className="px-1.5 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white font-semibold text-[10px]"
                >
                  Fit Layar
                </button>
              )}
            </div>
          )}

          {/* Scrollable 2D Canvas Viewport (uses margin:auto inside max-content flex wrapper so top/left edges NEVER clip on zoom!) */}
          <div
            ref={containerRef}
            data-testid="canvas-scroll-viewport"
            onPointerDown={(e) => {
              setContextMenu(null);
              if ((isSpaceHeld || e.button === 1) && containerRef.current) {
                e.preventDefault();
                setPanDrag({
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  startScrollLeft: containerRef.current.scrollLeft,
                  startScrollTop: containerRef.current.scrollTop,
                });
                return;
              }
              const isAdditiveMarquee = e.ctrlKey || e.metaKey || e.shiftKey;
              if (!isAdditiveMarquee) {
                onSelectElements([]);
              }
              setEditingTextId(null);
              setCroppingImageId(null);
              if (e.button === 0 && stageRef.current) {
                const rect = stageRef.current.getBoundingClientRect();
                const sx = Math.max(0, Math.min(STAGE_W, (e.clientX - rect.left) / scale));
                const sy = Math.max(0, Math.min(STAGE_H, (e.clientY - rect.top) / scale));
                const nextBox = {
                  startX: sx,
                  startY: sy,
                  currX: sx,
                  currY: sy,
                  additive: isAdditiveMarquee,
                  baseIds: isAdditiveMarquee ? selectedElementIds : undefined,
                };
                marqueeBoxRef.current = nextBox;
                setMarqueeBox(nextBox);
              }
            }}
            onPointerLeave={() => onCursorMove?.(null)}
            onDragOver={(e) => {
              if (!onDropFileToCanvas) return;
              if (e.dataTransfer.types.includes('Files')) {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'copy';
                if (!isDraggingFileOver) setIsDraggingFileOver(true);
              }
            }}
            onDragLeave={(e) => {
              if (e.currentTarget.contains(e.relatedTarget as Node)) return;
              setIsDraggingFileOver(false);
            }}
            onDrop={(e) => {
              setIsDraggingFileOver(false);
              if (!onDropFileToCanvas) return;
              const files = Array.from(e.dataTransfer.files || []);
              if (files.length === 0) return;
              e.preventDefault();
              let baseCoords = { x: 240, y: 120 };
              if (stageRef.current) {
                const rect = stageRef.current.getBoundingClientRect();
                baseCoords = {
                  x: Math.max(20, Math.min(STAGE_W - 220, Math.round((e.clientX - rect.left) / scale - 110))),
                  y: Math.max(20, Math.min(STAGE_H - 160, Math.round((e.clientY - rect.top) / scale - 80))),
                };
              }
              files.forEach((file, idx) => {
                onDropFileToCanvas(file, {
                  x: Math.min(STAGE_W - 140, baseCoords.x + idx * 24),
                  y: Math.min(STAGE_H - 120, baseCoords.y + idx * 24),
                });
              });
            }}
            className={`flex-1 relative overflow-auto canvas-scrollbars min-w-0 min-h-0 ${
              panDrag ? 'cursor-grabbing select-none' : isSpaceHeld ? 'cursor-grab' : ''
            }`}
          >
            <div
              className="min-w-full min-h-full flex"
              style={{
                width: 'max-content',
                height: 'max-content',
                padding: '44px 48px 56px 48px',
              }}
            >
              {/* Scaled 16:9 Authoring Stage (scale on outer scaler so 3D transition transforms never conflict!) */}
              <div
                style={{
                  width: STAGE_W * scale,
                  height: STAGE_H * scale,
                }}
                className="relative shrink-0 m-auto"
              >
            <div
              style={{
                width: STAGE_W,
                height: STAGE_H,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
                perspective: '1400px',
              }}
              className="relative"
            >
              <div
                key={`${slide.id}-${animationKey}-stage`}
                ref={stageRef}
                data-testid="storyline-stage"
                onPointerMove={handleStagePointerMove}
                style={{
                  width: STAGE_W,
                  height: STAGE_H,
                  background: slide.backgroundGradient || slide.backgroundColor || '#FFFFFF',
                }}
                className={`relative rounded-[2px] shadow-[0_6px_24px_rgba(15,23,42,0.22)] border border-slate-400/70 overflow-hidden ${slideTransitionClass}`}
              >
                {/* Optional Slide Background Image */}
                {safeSlideBgImage && (
                  <img
                    src={safeSlideBgImage}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0"
                  />
                )}

                {/* Optional Background Overlay (for readability over photos/images) */}
                {(slide.backgroundOverlayOpacity ?? 0) > 0 && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none z-0"
                    style={{
                      backgroundColor: slide.backgroundOverlayColor || '#0F172A',
                      opacity: Math.max(0, Math.min(0.85, slide.backgroundOverlayOpacity ?? 0)),
                    }}
                  />
                )}

                {/* Optional Subtle Background Pattern */}
                {(() => {
                  const bgRgb = parseCssColorToRgb(
                    slide.backgroundGradient || slide.backgroundColor
                  );
                  const isDarkBg = bgRgb ? getRelativeLuminance(bgRgb) < 0.36 : false;
                  const pat = getSlidePatternCss(slide.backgroundPattern, isDarkBg);
                  if (!pat) return null;
                  return (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none z-0"
                      style={pat}
                    />
                  );
                })()}

                {/* Slide Master Overlay (Logo, Footer, Slide Number, Accent Bar) */}
                {slideMaster?.enabled && !(slideMaster.hideOnFirstSlide && slideIndex === 0) && (() => {
                  const bgRgb = parseCssColorToRgb(
                    slide.backgroundGradient || slide.backgroundColor
                  );
                  const isDarkBg = bgRgb ? getRelativeLuminance(bgRgb) < 0.36 : false;
                  const masterFg = slideMaster.textColor || (isDarkBg ? 'rgba(241,245,249,0.78)' : 'rgba(51,65,85,0.78)');
                  const safeLogo = sanitizeSafeImageSrc(slideMaster.logoSrc);
                  const logoPosClass =
                    slideMaster.logoPosition === 'top-left'
                      ? 'top-4 left-5'
                      : slideMaster.logoPosition === 'bottom-left'
                      ? 'bottom-5 left-5'
                      : slideMaster.logoPosition === 'bottom-right'
                      ? 'bottom-5 right-5'
                      : 'top-4 right-5';
                  return (
                    <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-[1]">
                      {slideMaster.headerBarEnabled && (
                        <div
                          className="absolute top-0 left-0 right-0 h-14 border-b"
                          style={{
                            backgroundColor:
                              slideMaster.headerBgColor ||
                              (isDarkBg ? 'rgba(15,23,42,0.52)' : 'rgba(255,255,255,0.78)'),
                            borderColor: isDarkBg
                              ? 'rgba(255,255,255,0.12)'
                              : 'rgba(15,23,42,0.08)',
                          }}
                        />
                      )}
                      {slideMaster.accentBarPosition !== 'none' && (
                        <div
                          className={`absolute left-0 right-0 h-1.5 ${
                            slideMaster.accentBarPosition === 'top' ? 'top-0' : 'bottom-0'
                          }`}
                          style={{ backgroundColor: slideMaster.accentBarColor || '#0078B8' }}
                        />
                      )}
                      {slideMaster.brandName && (
                        <div
                          style={{
                            color: masterFg,
                            fontFamily: resolveFontFamilyCss(slideMaster.headingFont),
                          }}
                          className={`absolute top-4 text-xs font-bold tracking-wide uppercase truncate max-w-[56%] ${
                            slideMaster.logoPosition === 'top-left'
                              ? 'right-6 text-right'
                              : 'left-6 text-left'
                          }`}
                        >
                          {slideMaster.brandName}
                        </div>
                      )}
                      {safeLogo && (
                        <img
                          src={safeLogo}
                          alt=""
                          style={{ height: Math.max(20, Math.min(64, slideMaster.logoHeight || 32)) }}
                          className={`absolute ${logoPosClass} max-w-[180px] object-contain opacity-95`}
                        />
                      )}
                      {(slideMaster.footerText || slideMaster.showSlideNumber) && (
                        <div
                          style={{
                            color: masterFg,
                            fontFamily: resolveFontFamilyCss(slideMaster.bodyFont),
                          }}
                          className="absolute bottom-2.5 left-6 right-6 flex items-center justify-between text-[11px] font-medium"
                        >
                          <span className="truncate max-w-[70%]">{slideMaster.footerText}</span>
                          {slideMaster.showSlideNumber && (
                            <span className="font-mono tabular-nums font-semibold">
                              {slideIndex + 1} / {totalSlides}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Optional Alignment Grid */}
                {showGrid && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none z-0"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.18) 1px, transparent 1px)',
                      backgroundSize: '20px 20px',
                    }}
                  />
                )}

                {/* Base Layer (ghost/onion-skin guide while editing an overlay layer) */}
                {isOverlayLayer && (() => {
                  const effectiveHidden =
                    baseGhostMode === 'hidden' ||
                    (baseGhostMode === 'auto' && Boolean(activeLayer.hideBaseLayer));
                  if (effectiveHidden) return null;
                  const ghostOpacityClass =
                    baseGhostMode === 'half'
                      ? 'opacity-50'
                      : baseGhostMode === 'subtle'
                      ? 'opacity-20'
                      : activeLayer.dimBaseLayer
                      ? 'opacity-35'
                      : 'opacity-65';
                  return (
                    <div className={`${ghostOpacityClass} pointer-events-none transition-opacity`}>
                      {baseLayer.elements
                        .filter((el) => !(slide.quiz && isLegacyQuizHeaderElement(el)))
                        .map((el) => renderElementNode(el, false))}
                    </div>
                  );
                })()}

                {/* Active Editable Layer */}
                {activeLayer.elements
                  .filter((el) => !(slide.quiz && !isOverlayLayer && isLegacyQuizHeaderElement(el)))
                  .map((el) => renderElementNode(el, true))}

                {/* Subtle Editor Guide Preview for Automatic Layer Close Button (✕) */}
                {isOverlayLayer && activeLayer.showCloseButton && (
                  <div
                    aria-hidden="true"
                    title="Tombol Tutup (✕) otomatis akan muncul di sini saat diputar"
                    className="absolute top-3 right-3 z-35 w-8 h-8 rounded-full bg-slate-900/75 text-white border border-white/30 flex items-center justify-center pointer-events-none shadow-md"
                  >
                    <X className="w-4 h-4" />
                  </div>
                )}

                {/* Marquee Rubber-Band Selection Box */}
                {marqueeBox &&
                  (Math.abs(marqueeBox.currX - marqueeBox.startX) >= 4 ||
                    Math.abs(marqueeBox.currY - marqueeBox.startY) >= 4) && (
                    <div
                      aria-hidden="true"
                      data-testid="marquee-selection-box"
                      style={{
                        left: Math.min(marqueeBox.startX, marqueeBox.currX),
                        top: Math.min(marqueeBox.startY, marqueeBox.currY),
                        width: Math.abs(marqueeBox.currX - marqueeBox.startX),
                        height: Math.abs(marqueeBox.currY - marqueeBox.startY),
                      }}
                      className="absolute border-2 border-[#0078B8] bg-sky-400/15 rounded-[2px] pointer-events-none z-45"
                    />
                  )}

                {/* Smart Guides Overlay (Alignment Lines, Equal-Size Dimension Brackets & Equal-Gap Guides) */}
                {activeGuides.map((g, idx) =>
                  g.orientation === 'vertical' ? (
                    <div
                      key={`vg-${idx}`}
                      data-testid="smart-guide-line"
                      aria-hidden="true"
                      style={{
                        left: g.position,
                        top: g.isStageCenter ? 0 : Math.max(0, (g.start ?? 0) - 8),
                        height: g.isStageCenter
                          ? STAGE_H
                          : Math.min(STAGE_H, (g.end ?? STAGE_H) - (g.start ?? 0) + 16),
                      }}
                      className={`absolute w-px pointer-events-none z-45 ${
                        g.isStageCenter
                          ? 'border-l border-dashed border-sky-500'
                          : 'bg-rose-500 shadow-[0_0_2px_rgba(225,29,72,0.5)]'
                      }`}
                    />
                  ) : (
                    <div
                      key={`hg-${idx}`}
                      data-testid="smart-guide-line"
                      aria-hidden="true"
                      style={{
                        top: g.position,
                        left: g.isStageCenter ? 0 : Math.max(0, (g.start ?? 0) - 8),
                        width: g.isStageCenter
                          ? STAGE_W
                          : Math.min(STAGE_W, (g.end ?? STAGE_W) - (g.start ?? 0) + 16),
                      }}
                      className={`absolute h-px pointer-events-none z-45 ${
                        g.isStageCenter
                          ? 'border-t border-dashed border-sky-500'
                          : 'bg-rose-500 shadow-[0_0_2px_rgba(225,29,72,0.5)]'
                      }`}
                    />
                  )
                )}

                {/* Equal Width / Equal Height Guides (Google Slides style dimension brackets) */}
                {activeSameSizeGuides.map((sg, sIdx) =>
                  sg.axis === 'width'
                    ? sg.rects.map((r, rIdx) => (
                        <div
                          key={`sw-${sIdx}-${rIdx}`}
                          data-testid="same-size-guide-width"
                          aria-hidden="true"
                          style={{
                            left: r.x,
                            top: Math.min(STAGE_H - 16, r.y + r.height + 6),
                            width: r.width,
                          }}
                          className="absolute h-3 flex items-center pointer-events-none z-50"
                        >
                          <div className="w-[1.5px] h-2.5 bg-[#0284C7] shrink-0" />
                          <div className="flex-1 h-[1.5px] bg-[#0284C7] relative flex items-center justify-center">
                            <span className="px-1 py-0 rounded bg-[#0284C7] text-white text-[9px] font-mono font-bold leading-tight shadow-xs whitespace-nowrap">
                              ↔ {sg.value}
                            </span>
                          </div>
                          <div className="w-[1.5px] h-2.5 bg-[#0284C7] shrink-0" />
                        </div>
                      ))
                    : sg.rects.map((r, rIdx) => (
                        <div
                          key={`sh-${sIdx}-${rIdx}`}
                          data-testid="same-size-guide-height"
                          aria-hidden="true"
                          style={{
                            left: Math.min(STAGE_W - 36, r.x + r.width + 6),
                            top: r.y,
                            height: r.height,
                          }}
                          className="absolute w-3 flex flex-col items-center pointer-events-none z-50"
                        >
                          <div className="h-[1.5px] w-2.5 bg-[#0284C7] shrink-0" />
                          <div className="flex-1 w-[1.5px] bg-[#0284C7] relative flex items-center justify-center">
                            <span className="px-1 py-0 rounded bg-[#0284C7] text-white text-[9px] font-mono font-bold leading-tight shadow-xs whitespace-nowrap">
                              ↕ {sg.value}
                            </span>
                          </div>
                          <div className="h-[1.5px] w-2.5 bg-[#0284C7] shrink-0" />
                        </div>
                      ))
                )}

                {/* Equal Spacing (Distribution) Guides while dragging */}
                {activeEqualGapGuides.map((eg, eIdx) =>
                  eg.axis === 'horizontal'
                    ? eg.segments.map((seg, segIdx) => (
                        <div
                          key={`egh-${eIdx}-${segIdx}`}
                          data-testid="equal-gap-guide"
                          aria-hidden="true"
                          style={{
                            left: seg.from,
                            top: seg.crossPos - 6,
                            width: Math.max(4, seg.to - seg.from),
                          }}
                          className="absolute h-3 flex items-center pointer-events-none z-50"
                        >
                          <div className="w-[1.5px] h-2.5 bg-rose-500 shrink-0" />
                          <div className="flex-1 h-[1.5px] bg-rose-500 relative flex items-center justify-center">
                            <span className="px-1 rounded bg-rose-500 text-white text-[9px] font-mono font-bold leading-tight shadow-xs whitespace-nowrap">
                              {eg.gap}
                            </span>
                          </div>
                          <div className="w-[1.5px] h-2.5 bg-rose-500 shrink-0" />
                        </div>
                      ))
                    : eg.segments.map((seg, segIdx) => (
                        <div
                          key={`egv-${eIdx}-${segIdx}`}
                          data-testid="equal-gap-guide"
                          aria-hidden="true"
                          style={{
                            left: seg.crossPos - 6,
                            top: seg.from,
                            height: Math.max(4, seg.to - seg.from),
                          }}
                          className="absolute w-3 flex flex-col items-center pointer-events-none z-50"
                        >
                          <div className="h-[1.5px] w-2.5 bg-rose-500 shrink-0" />
                          <div className="flex-1 w-[1.5px] bg-rose-500 relative flex items-center justify-center">
                            <span className="px-1 rounded bg-rose-500 text-white text-[9px] font-mono font-bold leading-tight shadow-xs whitespace-nowrap">
                              {eg.gap}
                            </span>
                          </div>
                          <div className="h-[1.5px] w-2.5 bg-rose-500 shrink-0" />
                        </div>
                      ))
                )}

                {/* Interactive Quiz / Polling Block Visual Representation (Full-Frame Duo-Tone Executive) */}
                {slide.quiz && !isOverlayLayer && (() => {
                  const qt: QuizVisualTheme = quizTheme ?? {
                    isDarkSurface: false,
                    isDarkCard: true,
                    accentColor: '#0284C7',
                    accentSecondary: '#14B8A6',
                    accentLip: '#0369A1',
                    accentText: '#FFFFFF',
                    secondaryColor: '#14B8A6',
                    secondaryLip: '#0F766E',
                    secondaryText: '#FFFFFF',
                    primaryTone: {
                      solid: '#0284C7',
                      lip: '#0369A1',
                      onSolid: '#FFFFFF',
                      softBg: '#132238',
                      softBorder: '#1E4E75',
                      softText: '#7DD3FC',
                    },
                    secondaryTone: {
                      solid: '#14B8A6',
                      lip: '#0F766E',
                      onSolid: '#FFFFFF',
                      softBg: '#11292B',
                      softBorder: '#1E5B58',
                      softText: '#5EEAD4',
                    },
                    headerGradient: 'linear-gradient(118deg, #0B3A5E 0%, #026AA2 56%, #0F6B64 100%)',
                    headerText: '#FFFFFF',
                    headerMutedText: 'rgba(255,255,255,0.84)',
                    headerStatBg: 'rgba(255,255,255,0.13)',
                    headerStatBorder: 'rgba(255,255,255,0.22)',
                    ctaGradient: 'linear-gradient(135deg, #0284C7 0%, #14B8A6 100%)',
                    footerBg: '#0B1120',
                    cardBg: '#111827',
                    bannerBg: '#0B1120',
                    cardBorder: '#1F2937',
                    cardText: '#F8FAFC',
                    mutedText: '#94A3B8',
                    optionBg: '#1E293B',
                    optionBorder: '#334155',
                    optionLip: '#0B1120',
                    optionText: '#F8FAFC',
                    optionSelectedBg: '#0284C7',
                    optionSelectedBorder: '#0284C7',
                    optionSelectedText: '#FFFFFF',
                    badgeBg: '#132238',
                    badgeText: '#7DD3FC',
                    inputBg: '#1E293B',
                    inputBorder: '#475569',
                    pollTrackBg: '#334155',
                    topBarGradient: 'linear-gradient(90deg, #0284C7 0%, #14B8A6 100%)',
                    tileAccents: ['#0284C7', '#14B8A6', '#14B8A6', '#0284C7', '#0284C7', '#14B8A6'],
                    sourceLabel: 'Tema Desain Materi',
                  };
                  const q = slide.quiz;
                  const meta = getQuizTypeMeta(q.quizType);
                  const isPoll = q.quizType === 'poll';

                  return (
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      style={{
                        backgroundColor: qt.cardBg,
                        borderColor: qt.cardBorder,
                        color: qt.cardText,
                        boxShadow: qt.isDarkCard
                          ? '0 22px 48px rgba(15, 23, 42, 0.24)'
                          : '0 22px 48px rgba(0, 0, 0, 0.30)',
                      }}
                      className="absolute inset-x-[36px] top-[34px] bottom-[30px] flex flex-col border rounded-2xl overflow-hidden z-20"
                    >
                      {/* Clean Analogous Editorial Header Banner */}
                      <div
                        style={{ background: qt.headerGradient }}
                        className="shrink-0 px-6 py-4 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0 flex-1">
                          <div
                            style={{ color: qt.headerMutedText }}
                            className="flex items-center gap-2 mb-1.5 text-[11px] font-semibold tracking-wide"
                          >
                            <span className="text-white font-bold uppercase tracking-wider">
                              {meta.badge}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {isPoll
                                ? q.pollAllowMultiple
                                  ? 'Multi-Pilihan'
                                  : 'Satu Pilihan'
                                : `${q.points} poin · Maks ${q.attemptsAllowed} percobaan`}
                            </span>
                          </div>
                          <h2
                            style={{ color: qt.headerText, textWrap: 'balance' }}
                            className="font-display font-bold text-[20px] leading-snug tracking-tight"
                          >
                            {q.question}
                          </h2>
                          {q.instruction && (
                            <p
                              style={{ color: qt.headerMutedText }}
                              className="text-xs mt-1 font-medium"
                            >
                              {q.instruction}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {onOpenQuizForm && (
                            <button
                              type="button"
                              onClick={onOpenQuizForm}
                              style={{
                                backgroundColor: '#FFFFFF',
                                color: '#0F172A',
                              }}
                              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 hover:bg-slate-100 transition-colors shadow-xs"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" />
                              <span>{isPoll ? 'Edit Polling' : 'Edit Soal'}</span>
                            </button>
                          )}
                          {onDeleteQuiz && (
                            <button
                              type="button"
                              onClick={onDeleteQuiz}
                              title="Hapus kuis/polling dari slide ini"
                              style={{
                                backgroundColor: qt.headerStatBg,
                                borderColor: qt.headerStatBorder,
                                color: '#FFFFFF',
                              }}
                              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border hover:bg-rose-600/80 hover:border-rose-400 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Middle Workspace — Vertically Balanced */}
                      <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 flex flex-col justify-center">
                        {q.quizType === 'drag-drop' ? (
                          <div className="space-y-2.5">
                            <div className="grid grid-cols-[1fr_auto_1fr] gap-3 text-[11px] font-bold uppercase tracking-wider px-1">
                              <span style={{ color: qt.primaryTone.softText }}>Kartu Jawaban</span>
                              <span />
                              <span style={{ color: qt.secondaryTone.softText }}>Zona Target</span>
                            </div>
                            {q.options.map((opt, idx) => (
                              <div key={opt.id} className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center">
                                <div
                                  style={{
                                    backgroundColor: qt.optionBg,
                                    borderColor: qt.optionBorder,
                                    color: qt.optionText,
                                  }}
                                  className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5"
                                >
                                  <span
                                    style={{
                                      backgroundColor: qt.primaryTone.solid,
                                      color: qt.primaryTone.onSolid,
                                    }}
                                    className="w-6 h-6 rounded-md font-mono text-[11px] font-bold flex items-center justify-center shrink-0"
                                  >
                                    {String(idx + 1).padStart(2, '0')}
                                  </span>
                                  <span className="truncate">{opt.text}</span>
                                </div>
                                <span style={{ color: qt.mutedText }} className="font-bold text-sm select-none">
                                  →
                                </span>
                                <div
                                  style={{
                                    backgroundColor: qt.bannerBg,
                                    borderColor: qt.optionBorder,
                                    color: qt.cardText,
                                  }}
                                  className="px-3.5 py-2.5 rounded-xl border border-dashed text-xs font-semibold flex items-center gap-2"
                                >
                                  <span
                                    style={{
                                      backgroundColor: qt.secondaryTone.solid,
                                      color: qt.secondaryTone.onSolid,
                                    }}
                                    className="px-1.5 py-0.5 rounded font-mono font-bold text-[10px] shrink-0"
                                  >
                                    #{idx + 1}
                                  </span>
                                  <span className="truncate">
                                    {opt.matchTarget || '(Target belum diisi)'}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : q.quizType === 'matching' ? (
                          <div className="space-y-2.5">
                            {q.options.map((opt, idx) => (
                              <div key={opt.id} className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center">
                                <div
                                  style={{
                                    backgroundColor: qt.optionBg,
                                    borderColor: qt.optionBorder,
                                    color: qt.optionText,
                                  }}
                                  className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5"
                                >
                                  <span
                                    style={{
                                      backgroundColor: qt.primaryTone.solid,
                                      color: qt.primaryTone.onSolid,
                                    }}
                                    className="w-6 h-6 rounded-md font-mono text-[11px] font-bold flex items-center justify-center shrink-0"
                                  >
                                    {String(idx + 1).padStart(2, '0')}
                                  </span>
                                  <span className="truncate">{opt.text}</span>
                                </div>
                                <span style={{ color: qt.secondaryTone.softText }} className="font-bold text-sm">
                                  →
                                </span>
                                <div
                                  style={{
                                    backgroundColor: qt.bannerBg,
                                    borderColor: qt.optionBorder,
                                    color: qt.cardText,
                                  }}
                                  className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold truncate"
                                >
                                  {opt.matchTarget || '(Pasangan belum diisi)'}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : q.quizType === 'sequence' ? (
                          <div className="space-y-2.5">
                            {q.options.map((opt, idx) => (
                              <div
                                key={opt.id}
                                style={{
                                  backgroundColor: qt.optionBg,
                                  borderColor: qt.optionBorder,
                                  borderBottomColor: qt.optionLip,
                                  color: qt.optionText,
                                }}
                                className="px-4 py-3 rounded-xl border border-b-[3px] text-sm font-semibold flex items-center gap-3"
                              >
                                <span
                                  style={{
                                    backgroundColor: qt.primaryTone.solid,
                                    color: qt.primaryTone.onSolid,
                                  }}
                                  className="w-7 h-7 rounded-lg font-mono text-xs font-extrabold flex items-center justify-center shrink-0"
                                >
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span className="flex-1 truncate">{opt.text}</span>
                                <span
                                  style={{ color: qt.mutedText }}
                                  className="text-[11px] font-mono font-bold shrink-0"
                                >
                                  Langkah {idx + 1}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : q.quizType === 'fill-blank' ? (
                          <div
                            style={{
                              backgroundColor: qt.bannerBg,
                              borderColor: qt.cardBorder,
                              color: qt.cardText,
                            }}
                            className="p-6 rounded-2xl border text-sm flex items-center justify-between gap-4"
                          >
                            <span style={{ color: qt.mutedText }} className="font-semibold">
                              Kata kunci jawaban diterima:
                            </span>
                            <span
                              style={{
                                backgroundColor: qt.secondaryTone.solid,
                                color: qt.secondaryTone.onSolid,
                              }}
                              className="px-4 py-2 rounded-xl font-mono font-bold text-sm"
                            >
                              {q.acceptedAnswer || '(belum diatur)'}
                            </span>
                          </div>
                        ) : q.quizType === 'numeric-scale' ? (() => {
                          const sMin = q.scaleMin ?? 1;
                          const sMax = q.scaleMax ?? 5;
                          const sStep = Math.max(1, q.scaleStep ?? 1);
                          const cMin = q.correctNumberMin ?? sMin;
                          const cMax = q.correctNumberMax ?? cMin;
                          const steps: number[] = [];
                          for (let v = sMin; v <= sMax && steps.length < 12; v += sStep) {
                            steps.push(v);
                          }
                          return (
                            <div className="space-y-4">
                              <div className="flex flex-wrap gap-3">
                                {steps.map((val) => {
                                  const inKey = val >= Math.min(cMin, cMax) && val <= Math.max(cMin, cMax);
                                  return (
                                    <div
                                      key={val}
                                      style={{
                                        backgroundColor: inKey
                                          ? qt.secondaryTone.solid
                                          : qt.optionBg,
                                        borderColor: inKey
                                          ? qt.secondaryTone.solid
                                          : qt.optionBorder,
                                        borderBottomColor: inKey
                                          ? qt.secondaryTone.lip
                                          : qt.optionLip,
                                        color: inKey
                                          ? qt.secondaryTone.onSolid
                                          : qt.optionText,
                                      }}
                                      className="flex-1 min-w-[54px] h-20 px-3 rounded-2xl border border-b-[4px] font-mono font-extrabold text-xl tabular-nums flex items-center justify-center"
                                    >
                                      {val}
                                    </div>
                                  );
                                })}
                              </div>
                              <div className="flex items-center justify-between text-xs font-semibold">
                                <span style={{ color: qt.primaryTone.softText }}>
                                  {q.scaleMinLabel || `Min: ${sMin}`}
                                </span>
                                <span style={{ color: qt.cardText }} className="font-bold tabular-nums">
                                  Rentang Kunci: {Math.min(cMin, cMax)} – {Math.max(cMin, cMax)}
                                </span>
                                <span style={{ color: qt.primaryTone.softText }}>
                                  {q.scaleMaxLabel || `Maks: ${sMax}`}
                                </span>
                              </div>
                            </div>
                          );
                        })() : q.quizType === 'true-false' ? (
                          <div className="grid grid-cols-2 gap-4 h-full max-h-[240px]">
                            {q.options.map((opt, idx) => {
                              const isPositive = idx === 0;
                              return (
                                <div
                                  key={opt.id}
                                  style={{
                                    backgroundColor: opt.isCorrect
                                      ? qt.secondaryTone.solid
                                      : qt.optionBg,
                                    borderColor: opt.isCorrect
                                      ? qt.secondaryTone.solid
                                      : qt.optionBorder,
                                    borderBottomColor: opt.isCorrect
                                      ? qt.secondaryTone.lip
                                      : qt.optionLip,
                                    color: opt.isCorrect
                                      ? qt.secondaryTone.onSolid
                                      : qt.optionText,
                                  }}
                                  className="h-full px-6 py-6 rounded-2xl border border-b-[4px] flex flex-col items-center justify-center gap-3"
                                >
                                  <span
                                    style={{
                                      backgroundColor: opt.isCorrect
                                        ? 'rgba(255,255,255,0.22)'
                                        : qt.primaryTone.solid,
                                      color: opt.isCorrect
                                        ? qt.secondaryTone.onSolid
                                        : qt.primaryTone.onSolid,
                                    }}
                                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-extrabold"
                                  >
                                    {isPositive ? '✓' : '✕'}
                                  </span>
                                  <span className="font-display font-bold text-lg">{opt.text}</span>
                                  {opt.isCorrect && (
                                    <span
                                      style={{
                                        backgroundColor: 'rgba(255,255,255,0.22)',
                                        color: qt.secondaryTone.onSolid,
                                      }}
                                      className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider"
                                    >
                                      Jawaban Kunci
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : q.quizType === 'poll' ? (
                          /* Clean 1-Color Pre-Vote Polling Preview (Votes/Percentages Revealed Only After Voting) */
                          <div className="grid grid-cols-2 gap-3.5 h-full max-h-[260px]">
                            {q.options.map((opt, idx) => (
                              <div
                                key={opt.id}
                                style={{
                                  backgroundColor: qt.optionBg,
                                  borderColor: qt.optionBorder,
                                  borderBottomColor: qt.optionLip,
                                  color: qt.optionText,
                                }}
                                className="px-4 py-4 rounded-xl border border-b-[3px] flex items-center gap-3.5 min-h-[82px]"
                              >
                                <span
                                  style={{
                                    backgroundColor: qt.primaryTone.solid,
                                    color: qt.primaryTone.onSolid,
                                  }}
                                  className="w-9 h-9 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0"
                                >
                                  {String.fromCharCode(65 + idx)}
                                </span>
                                <span className="font-semibold text-sm leading-snug">
                                  {opt.text}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          /* 1-Color Option Cards + 2nd Color for Answer Key Preview */
                          <div className="grid grid-cols-2 gap-3.5 h-full max-h-[260px]">
                            {q.options.map((opt, idx) => (
                              <div
                                key={opt.id}
                                style={{
                                  backgroundColor: opt.isCorrect
                                    ? qt.secondaryTone.solid
                                    : qt.optionBg,
                                  borderColor: opt.isCorrect
                                    ? qt.secondaryTone.solid
                                    : qt.optionBorder,
                                  borderBottomColor: opt.isCorrect
                                    ? qt.secondaryTone.lip
                                    : qt.optionLip,
                                  color: opt.isCorrect
                                    ? qt.secondaryTone.onSolid
                                    : qt.optionText,
                                }}
                                className="px-4 py-4 rounded-xl border border-b-[3px] text-sm font-semibold flex items-center justify-between gap-3"
                              >
                                <span className="flex items-center gap-3 min-w-0">
                                  <span
                                    style={{
                                      backgroundColor: opt.isCorrect
                                        ? 'rgba(255,255,255,0.22)'
                                        : qt.primaryTone.solid,
                                      color: opt.isCorrect
                                        ? qt.secondaryTone.onSolid
                                        : qt.primaryTone.onSolid,
                                    }}
                                    className="w-8 h-8 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0"
                                  >
                                    {q.quizType === 'multi-select'
                                      ? opt.isCorrect
                                        ? '✓'
                                        : String.fromCharCode(65 + idx)
                                      : String.fromCharCode(65 + idx)}
                                  </span>
                                  <span className="leading-snug">{opt.text}</span>
                                </span>
                                {opt.isCorrect && (
                                  <span
                                    style={{
                                      backgroundColor: 'rgba(255,255,255,0.22)',
                                      color: qt.secondaryTone.onSolid,
                                    }}
                                    className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider shrink-0"
                                  >
                                    Benar
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Anchored Bottom Bar in Editor Preview */}
                      <div
                        style={{
                          backgroundColor: qt.footerBg,
                          borderTopColor: qt.cardBorder,
                        }}
                        className="shrink-0 px-6 py-3 border-t flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2 text-xs font-medium" style={{ color: qt.mutedText }}>
                          <span className="inline-flex items-center gap-1">
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-xs"
                              style={{ backgroundColor: qt.accentColor }}
                              title="Warna Tema & Opsi"
                            />
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-xs"
                              style={{ backgroundColor: qt.secondaryColor }}
                              title="Warna Pilihan Aktif"
                            />
                          </span>
                          <span>
                            {isPoll
                              ? 'Hasil suara & persentase muncul setelah peserta mengirim suara'
                              : `Opsi 1 warna · Jawaban dipilih warna berbeda (${qt.sourceLabel})`}
                          </span>
                        </div>
                        <span
                          style={{ background: qt.ctaGradient, color: '#FFFFFF' }}
                          className="px-4 py-1.5 rounded-lg text-xs font-bold opacity-90 select-none"
                        >
                          {isPoll ? 'Kirim Suara →' : 'Kirim Jawaban →'}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* Live Multiplayer Collaborator Cursors */}
                {remoteCollaborators
                  .filter((c) => c.slideId === slide.id && c.cursor)
                  .map((collab) => (
                    <div
                      key={collab.clientId}
                      className="absolute pointer-events-none z-50 transition-transform duration-75"
                      style={{
                        transform: `translate(${collab.cursor!.x}px, ${collab.cursor!.y}px)`,
                      }}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                        className="-translate-x-0.5 -translate-y-0.5"
                      >
                        <path
                          d="M2 2L15 7.5L9.5 9.8L7.2 15.5L2 2Z"
                          fill={collab.color}
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <span
                        className="ml-3 -mt-1 inline-block text-[11px] font-medium text-white px-1.5 py-0.5 rounded shadow whitespace-nowrap"
                        style={{ backgroundColor: collab.color }}
                      >
                        {collab.name}
                      </span>
                    </div>
                  ))}

                {/* Live Animated Single-Line Closed Captions (CC) Preview during Timeline Playback */}
                {isPlayingTimeline &&
                  (() => {
                    const previewAudio =
                      activeLayer.kind !== 'base' && activeLayer.audio?.captions?.length
                        ? activeLayer.audio
                        : slide.audio;
                    if (!previewAudio?.captions || previewAudio.captions.length === 0) return null;
                    const rawActiveCue = getActiveCaptionCue(previewAudio.captions, playheadTime);
                    if (!rawActiveCue) return null;
                    const activeCue = getSingleLineCaptionWindow(rawActiveCue, playheadTime, 42, 7);
                    const animStyle = previewAudio.captionAnimation ?? 'karaoke-pop';
                    const visualStyleClass = resolveCaptionVisualStyleClass(previewAudio.captionStyle);
                    const words = activeCue.text.trim().split(/\s+/).filter(Boolean);
                    const activeWordIdx =
                      animStyle === 'karaoke-pop'
                        ? computeKaraokeWordIndex(activeCue, playheadTime)
                        : -1;
                    return (
                      <div
                        key={activeCue.id}
                        role="status"
                        aria-label="Pratinjau Subtitle Timeline"
                        className={`cc-bar-base ${visualStyleClass} cc-anim-${animStyle} absolute bottom-4 left-1/2 -translate-x-1/2 max-w-[92%] px-5 py-2 text-[13.5px] font-medium tracking-[0.01em] text-center z-50 pointer-events-none whitespace-nowrap`}
                      >
                        {animStyle === 'karaoke-pop' ? (
                          <span className="inline-flex items-center flex-nowrap gap-1.5">
                            {words.map((word, wIdx) => (
                              <span
                                key={`${activeCue.id}-w-${wIdx}`}
                                className={`inline-block transition-all duration-150 ${
                                  wIdx === activeWordIdx
                                    ? 'cc-karaoke-active'
                                    : wIdx < activeWordIdx
                                    ? 'cc-word-past'
                                    : 'cc-word-future'
                                }`}
                              >
                                {word}
                              </span>
                            ))}
                          </span>
                        ) : animStyle === 'kinetic-wave' ? (
                          <span className="inline-flex items-center flex-nowrap gap-1.5">
                            {words.map((word, wIdx) => (
                              <span
                                key={`${activeCue.id}-kw-${wIdx}`}
                                className="cc-kinetic-word"
                                style={{ '--w-delay': `${wIdx * 60}ms` } as React.CSSProperties}
                              >
                                {word}
                              </span>
                            ))}
                          </span>
                        ) : (
                          <span>{activeCue.text}</span>
                        )}
                      </div>
                    );
                  })()}
              </div>

              {/* NON-CLIPPED PASTEBOARD SELECTION OVERLAY — SINGLE OBJECT (Direct Edge-Drag Crop OR 8 Resize Handles + Smart-Placed Rotate) */}
              {selectedElementIds.length <= 1 &&
                selectedElementId &&
                (() => {
                  const sel = activeLayer.elements.find((e) => e.id === selectedElementId);
                  if (!sel || sel.hidden || sel.locked || editingTextId === sel.id) return null;
                  const offStage = isElementOutsideStage(sel);
                  const isCroppingThis = sel.type === 'image' && croppingImageId === sel.id;
                  const nearTopEdge = sel.y < 42;
                  const nearBottomEdge = sel.y + sel.height > STAGE_H - 120;
                  const startResize = (dir: ResizeHandleDir) => (e: React.PointerEvent) => {
                    e.stopPropagation();
                    setDragState({
                      id: sel.id,
                      mode: `resize-${dir}`,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      origX: sel.x,
                      origY: sel.y,
                      origW: sel.width,
                      origH: sel.height,
                      lockAspectRatio: sel.lockAspectRatio,
                    });
                  };
                  const startCropDrag = (dir: ResizeHandleDir) => (e: React.PointerEvent) => {
                    e.stopPropagation();
                    setDragState({
                      id: sel.id,
                      mode: `crop-${dir}`,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      origX: sel.x,
                      origY: sel.y,
                      origW: sel.width,
                      origH: sel.height,
                      origCropInsets: getImageEdgeCropInsets(sel),
                    });
                  };
                  const handleStyle = 'pointer-events-auto absolute bg-white border-2 border-[#0284C7] shadow-xs hover:bg-sky-100 transition-colors';
                  const safeGhostSrc = isCroppingThis ? sanitizeSafeImageSrc(sel.src) : '';
                  const ghostBox = isCroppingThis ? getUncroppedGhostFrame(sel) : null;

                  return (
                    <div className="absolute inset-0 pointer-events-none z-40 overflow-visible">
                      <div
                        style={{
                          left: sel.x,
                          top: sel.y,
                          width: sel.width,
                          height: sel.height,
                          transform: sel.rotation ? `rotate(${sel.rotation}deg)` : undefined,
                          transformOrigin: 'center center',
                        }}
                        className={`absolute pointer-events-none ${
                          isCroppingThis
                            ? 'ring-2 ring-slate-900 shadow-[0_0_0_1px_rgba(255,255,255,0.9)]'
                            : offStage
                            ? 'ring-2 ring-dashed ring-[#0284C7]/90'
                            : 'ring-1 ring-[#0284C7]/70'
                        }`}
                      >
                        {/* Dimmed Uncropped Full-Image Ghost behind Crop Frame (Google Slides style) */}
                        {isCroppingThis && safeGhostSrc && ghostBox && (
                          <img
                            src={safeGhostSrc}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            referrerPolicy="no-referrer"
                            style={{
                              position: 'absolute',
                              left: ghostBox.left,
                              top: ghostBox.top,
                              width: ghostBox.width,
                              height: ghostBox.height,
                              maxWidth: 'none',
                              maxHeight: 'none',
                              objectFit: sel.imageFit === 'cover' ? 'cover' : 'fill',
                            }}
                            className="pointer-events-none opacity-30 -z-10 select-none border border-dashed border-slate-500/70"
                          />
                        )}

                        {/* Rotate Knob — auto-flips below object when near top edge so it never clips under ruler! */}
                        {!isCroppingThis && (
                          <div
                            className={`pointer-events-auto absolute left-1/2 -translate-x-1/2 flex flex-col items-center z-40 ${
                              nearTopEdge ? '-bottom-9 flex-col-reverse' : '-top-9'
                            }`}
                          >
                            <button
                              type="button"
                              data-testid={`rotate-handle-${sel.id}`}
                              aria-label={`Putar ${sel.name}`}
                              title="Tarik untuk memutar objek bebas (tahan Shift untuk snap kelipatan 15°)"
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                const stageRect = stageRef.current?.getBoundingClientRect();
                                if (!stageRect) return;
                                const centerClientX = stageRect.left + (sel.x + sel.width / 2) * scale;
                                const centerClientY = stageRect.top + (sel.y + sel.height / 2) * scale;
                                setDragState({
                                  id: sel.id,
                                  mode: 'rotate',
                                  startClientX: e.clientX,
                                  startClientY: e.clientY,
                                  origX: sel.x,
                                  origY: sel.y,
                                  origW: sel.width,
                                  origH: sel.height,
                                  centerClientX,
                                  centerClientY,
                                });
                              }}
                              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shadow-sm transition-colors cursor-grab active:cursor-grabbing ${
                                dragState?.id === sel.id && dragState.mode === 'rotate'
                                  ? 'bg-[#0078B8] border-white text-white scale-110'
                                  : 'bg-white border-[#0284C7] text-[#0284C7] hover:bg-sky-50'
                              }`}
                            >
                              <RotateCw className="w-3 h-3" />
                            </button>
                            <div className="w-0.5 h-3 bg-[#0284C7] pointer-events-none" />
                            {dragState?.id === sel.id && dragState.mode === 'rotate' && (
                              <span
                                className={`absolute ${
                                  nearTopEdge ? '-bottom-6' : '-top-6'
                                } px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-mono font-semibold tabular-nums whitespace-nowrap pointer-events-none`}
                              >
                                {Math.round(sel.rotation ?? 0)}°
                              </span>
                            )}
                          </div>
                        )}

                        {/* Coordinates & Name Pill — flips cleanly inside top-left if element touches top edge */}
                        <div
                          className={`absolute flex items-center gap-1 whitespace-nowrap z-30 ${
                            nearTopEdge ? 'top-1.5 left-1.5' : '-top-6 left-0'
                          }`}
                        >
                          <span className="bg-[#0284C7]/95 text-white text-[10px] font-mono px-1.5 py-0.5 rounded shadow-xs pointer-events-none">
                            {isCroppingThis ? 'Mode Crop · ' : ''}
                            {sel.name} · {Math.round(sel.width)}×{Math.round(sel.height)}
                            {sel.rotation ? ` · ${Math.round(sel.rotation)}°` : ''}
                          </span>
                          {!isCroppingThis &&
                            !sel.locked &&
                            (sel.type === 'heading' ||
                              sel.type === 'text' ||
                              sel.type === 'callout' ||
                              sel.type === 'button' ||
                              (sel.type === 'shape' && !sel.iconName)) && (
                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingTextId(sel.id);
                                }}
                                title="Edit Teks & Font (atau tekan Enter / klik 2×)"
                                className="pointer-events-auto px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-semibold shadow-sm inline-flex items-center gap-1 transition-colors"
                              >
                                <Pencil className="w-2.5 h-2.5 text-sky-300" />
                                <span>Edit Teks</span>
                              </button>
                            )}
                          {offStage && !isCroppingThis && (
                            <button
                              type="button"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateElement(sel.id, computeFitInsideStage(sel, 20));
                              }}
                              title="Objek keluar dari batas kanvas — klik untuk otomatis menyesuaikan ukuran agar pas di dalam kanvas"
                              className="pointer-events-auto px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-semibold shadow-sm transition-colors"
                            >
                              Pas ke Kanvas
                            </button>
                          )}
                        </div>

                        {/* Inline Crop & Mask Floating Toolbar on Canvas (auto-flips above when near bottom!) */}
                        {isCroppingThis && (
                          <div
                            onPointerDown={(e) => e.stopPropagation()}
                            data-testid="canvas-image-crop-bar"
                            className={`pointer-events-auto absolute left-1/2 -translate-x-1/2 ${
                              nearBottomEdge ? '-top-[108px]' : '-bottom-[104px]'
                            } z-50 w-[348px] max-w-[92vw] bg-white border border-slate-300 rounded-lg shadow-xl p-2 space-y-1.5 text-[11px]`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                                <Crop className="w-3.5 h-3.5 text-[#0078B8]" />
                                <span>Tarik garis tepi untuk potong foto</span>
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateElement(sel.id, computeResetEdgeCrop(sel))
                                  }
                                  className="text-[10px] text-slate-500 hover:text-slate-800 font-medium"
                                >
                                  Reset
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCroppingImageId(null)}
                                  className="px-2 py-0.5 rounded bg-[#0078B8] text-white text-[10px] font-semibold flex items-center gap-0.5"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>Selesai</span>
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-slate-500 shrink-0">Zoom</span>
                              <input
                                type="range"
                                aria-label="Zoom crop gambar"
                                min={1}
                                max={2.5}
                                step={0.05}
                                value={sel.imageCropZoom ?? 1}
                                onChange={(e) =>
                                  onUpdateElement(sel.id, {
                                    imageCropZoom: Number(e.target.value),
                                    imageFit: 'cover',
                                  })
                                }
                                className="flex-1 accent-[#0078B8] h-1.5 cursor-pointer"
                              />
                              <span className="font-mono text-[10px] text-slate-700 tabular-nums w-9 text-right">
                                {(sel.imageCropZoom ?? 1).toFixed(2)}x
                              </span>
                            </div>

                            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                              {IMAGE_MASK_PRESETS.map((preset) => {
                                const active = (sel.imageMask ?? 'none') === preset.id;
                                return (
                                  <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() =>
                                      onUpdateElement(sel.id, {
                                        imageMask: preset.id,
                                        ...(preset.id !== 'none' ? { imageFit: 'cover' } : {}),
                                      })
                                    }
                                    className={`px-2 py-0.5 rounded border text-[10px] font-medium whitespace-nowrap shrink-0 transition-colors ${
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
                        )}

                        {isCroppingThis ? (
                          <>
                            {/* Direct Edge-Drag Crop Borders (Google Slides / Canva style — drag any border or corner to crop immediately!) */}
                            {/* Invisible wide border hit zones + thick dark visual edge bars */}
                            <div
                              data-testid={`crop-n-${sel.id}`}
                              onPointerDown={startCropDrag('n')}
                              title="Tarik batas atas ke bawah untuk memotong gambar"
                              className="pointer-events-auto absolute -top-2 left-3 right-3 h-4 cursor-ns-resize flex items-center justify-center group"
                            >
                              <div className="w-12 h-1.5 rounded-full bg-slate-900 border border-white shadow-sm group-hover:bg-[#0284C7] transition-colors" />
                            </div>
                            <div
                              data-testid={`crop-s-${sel.id}`}
                              onPointerDown={startCropDrag('s')}
                              title="Tarik batas bawah ke atas untuk memotong gambar"
                              className="pointer-events-auto absolute -bottom-2 left-3 right-3 h-4 cursor-ns-resize flex items-center justify-center group"
                            >
                              <div className="w-12 h-1.5 rounded-full bg-slate-900 border border-white shadow-sm group-hover:bg-[#0284C7] transition-colors" />
                            </div>
                            <div
                              data-testid={`crop-w-${sel.id}`}
                              onPointerDown={startCropDrag('w')}
                              title="Tarik batas kiri ke kanan untuk memotong gambar"
                              className="pointer-events-auto absolute -left-2 top-3 bottom-3 w-4 cursor-ew-resize flex items-center justify-center group"
                            >
                              <div className="h-12 w-1.5 rounded-full bg-slate-900 border border-white shadow-sm group-hover:bg-[#0284C7] transition-colors" />
                            </div>
                            <div
                              data-testid={`crop-e-${sel.id}`}
                              onPointerDown={startCropDrag('e')}
                              title="Tarik batas kanan ke kiri untuk memotong gambar"
                              className="pointer-events-auto absolute -right-2 top-3 bottom-3 w-4 cursor-ew-resize flex items-center justify-center group"
                            >
                              <div className="h-12 w-1.5 rounded-full bg-slate-900 border border-white shadow-sm group-hover:bg-[#0284C7] transition-colors" />
                            </div>

                            {/* 4 Dark L-Bracket Corner Crop Handles */}
                            <div
                              data-testid={`crop-nw-${sel.id}`}
                              onPointerDown={startCropDrag('nw')}
                              title="Tarik sudut kiri-atas untuk memotong gambar"
                              className="pointer-events-auto absolute -left-1.5 -top-1.5 w-4 h-4 border-t-[4px] border-l-[4px] border-slate-900 hover:border-[#0284C7] cursor-nwse-resize drop-shadow-[0_0_1px_rgba(255,255,255,1)]"
                            />
                            <div
                              data-testid={`crop-ne-${sel.id}`}
                              onPointerDown={startCropDrag('ne')}
                              title="Tarik sudut kanan-atas untuk memotong gambar"
                              className="pointer-events-auto absolute -right-1.5 -top-1.5 w-4 h-4 border-t-[4px] border-r-[4px] border-slate-900 hover:border-[#0284C7] cursor-nesw-resize drop-shadow-[0_0_1px_rgba(255,255,255,1)]"
                            />
                            <div
                              data-testid={`crop-sw-${sel.id}`}
                              onPointerDown={startCropDrag('sw')}
                              title="Tarik sudut kiri-bawah untuk memotong gambar"
                              className="pointer-events-auto absolute -left-1.5 -bottom-1.5 w-4 h-4 border-b-[4px] border-l-[4px] border-slate-900 hover:border-[#0284C7] cursor-nesw-resize drop-shadow-[0_0_1px_rgba(255,255,255,1)]"
                            />
                            <div
                              data-testid={`crop-se-${sel.id}`}
                              onPointerDown={startCropDrag('se')}
                              title="Tarik sudut kanan-bawah untuk memotong gambar"
                              className="pointer-events-auto absolute -right-1.5 -bottom-1.5 w-4 h-4 border-b-[4px] border-r-[4px] border-slate-900 hover:border-[#0284C7] cursor-nwse-resize drop-shadow-[0_0_1px_rgba(255,255,255,1)]"
                            />
                          </>
                        ) : (
                          <>
                            {/* 4 Corner Handles (NW, NE, SW, SE) */}
                            <div
                              data-testid={`resize-nw-${sel.id}`}
                              onPointerDown={startResize('nw')}
                              title="Tarik sudut kiri-atas untuk ubah ukuran (Shift = kunci rasio)"
                              className={`${handleStyle} -left-2 -top-2 w-4 h-4 rounded-xs cursor-nwse-resize`}
                            />
                            <div
                              data-testid={`resize-ne-${sel.id}`}
                              onPointerDown={startResize('ne')}
                              title="Tarik sudut kanan-atas untuk ubah ukuran (Shift = kunci rasio)"
                              className={`${handleStyle} -right-2 -top-2 w-4 h-4 rounded-xs cursor-nesw-resize`}
                            />
                            <div
                              data-testid={`resize-sw-${sel.id}`}
                              onPointerDown={startResize('sw')}
                              title="Tarik sudut kiri-bawah untuk ubah ukuran (Shift = kunci rasio)"
                              className={`${handleStyle} -left-2 -bottom-2 w-4 h-4 rounded-xs cursor-nesw-resize`}
                            />
                            <div
                              data-testid={`resize-se-${sel.id}`}
                              onPointerDown={startResize('se')}
                              title="Tarik sudut kanan-bawah untuk ubah ukuran (Shift = kunci rasio)"
                              className={`${handleStyle} -right-2 -bottom-2 w-4 h-4 rounded-xs cursor-nwse-resize`}
                            />

                            {/* 4 Edge Handles (N, S, W, E) */}
                            <div
                              data-testid={`resize-n-${sel.id}`}
                              onPointerDown={startResize('n')}
                              title="Tarik sisi atas untuk ubah tinggi"
                              className={`${handleStyle} left-1/2 -translate-x-1/2 -top-1.5 w-5 h-2.5 rounded-full cursor-ns-resize`}
                            />
                            <div
                              data-testid={`resize-s-${sel.id}`}
                              onPointerDown={startResize('s')}
                              title="Tarik sisi bawah untuk ubah tinggi"
                              className={`${handleStyle} left-1/2 -translate-x-1/2 -bottom-1.5 w-5 h-2.5 rounded-full cursor-ns-resize`}
                            />
                            <div
                              data-testid={`resize-w-${sel.id}`}
                              onPointerDown={startResize('w')}
                              title="Tarik sisi kiri untuk ubah lebar"
                              className={`${handleStyle} -left-1.5 top-1/2 -translate-y-1/2 w-2.5 h-5 rounded-full cursor-ew-resize`}
                            />
                            <div
                              data-testid={`resize-e-${sel.id}`}
                              onPointerDown={startResize('e')}
                              title="Tarik sisi kanan untuk ubah lebar"
                              className={`${handleStyle} -right-1.5 top-1/2 -translate-y-1/2 w-2.5 h-5 rounded-full cursor-ew-resize`}
                            />
                          </>
                        )}
                      </div>
                    </div>
                  );
                })()}

              {/* NON-CLIPPED MULTI-SELECT PROPORTIONAL RESIZE OVERLAY (Google Slides Style!) */}
              {selectedElementIds.length > 1 &&
                onUpdateElementsBatch &&
                (() => {
                  const selectedItems = activeLayer.elements.filter(
                    (e) => selectedElementIds.includes(e.id) && !e.hidden && !e.locked
                  );
                  if (selectedItems.length < 2) return null;
                  const bounds = computeBoxSelectionBounds(selectedItems);
                  if (!bounds) return null;
                  const sharedGroupId = getSelectionGroupId(
                    activeLayer.elements,
                    selectedElementIds
                  );
                  const nearTopEdge = bounds.y < 34;
                  const startMultiResize = (dir: ResizeHandleDir) => (e: React.PointerEvent) => {
                    e.stopPropagation();
                    setDragState({
                      id: selectedItems[0].id,
                      mode: `multi-resize-${dir}`,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      origX: bounds.x,
                      origY: bounds.y,
                      origW: bounds.width,
                      origH: bounds.height,
                      multiResizeOrigins: selectedItems.map((it) => ({
                        id: it.id,
                        x: it.x,
                        y: it.y,
                        width: it.width,
                        height: it.height,
                        fontSize: it.fontSize,
                      })),
                    });
                  };
                  const mHandleStyle =
                    'pointer-events-auto absolute bg-white border-2 border-[#0284C7] shadow-xs hover:bg-sky-100 transition-colors';
                  return (
                    <div
                      data-testid="multi-select-resize-overlay"
                      className="absolute inset-0 pointer-events-none z-40 overflow-visible"
                    >
                      <div
                        style={{
                          left: bounds.x,
                          top: bounds.y,
                          width: bounds.width,
                          height: bounds.height,
                        }}
                        className={`absolute pointer-events-none ${
                          sharedGroupId
                            ? 'ring-2 ring-dashed ring-violet-500'
                            : 'ring-2 ring-[#0284C7]'
                        }`}
                      >
                        <div
                          className={`absolute ${
                            nearTopEdge ? 'top-1.5 left-1.5' : '-top-6 left-0'
                          } flex items-center gap-1 whitespace-nowrap`}
                        >
                          <span
                            className={`px-1.5 py-0.5 rounded text-white text-[10px] font-mono font-semibold shadow-xs ${
                              sharedGroupId ? 'bg-violet-600' : 'bg-[#0284C7]'
                            }`}
                          >
                            {sharedGroupId ? 'Grup' : `${selectedItems.length} Objek`} ·{' '}
                            {Math.round(bounds.width)}×{Math.round(bounds.height)}
                          </span>
                        </div>

                        {/* 4 Corner Handles — proportional unison scaling (Google Slides style) */}
                        <div
                          data-testid="multi-resize-nw"
                          onPointerDown={startMultiResize('nw')}
                          title="Tarik sudut untuk ubah ukuran semua objek serentak & proporsional (tahan Shift untuk skala bebas)"
                          className={`${mHandleStyle} -left-2 -top-2 w-4 h-4 rounded-xs cursor-nwse-resize`}
                        />
                        <div
                          data-testid="multi-resize-ne"
                          onPointerDown={startMultiResize('ne')}
                          title="Tarik sudut untuk ubah ukuran semua objek serentak & proporsional (tahan Shift untuk skala bebas)"
                          className={`${mHandleStyle} -right-2 -top-2 w-4 h-4 rounded-xs cursor-nesw-resize`}
                        />
                        <div
                          data-testid="multi-resize-sw"
                          onPointerDown={startMultiResize('sw')}
                          title="Tarik sudut untuk ubah ukuran semua objek serentak & proporsional (tahan Shift untuk skala bebas)"
                          className={`${mHandleStyle} -left-2 -bottom-2 w-4 h-4 rounded-xs cursor-nesw-resize`}
                        />
                        <div
                          data-testid="multi-resize-se"
                          onPointerDown={startMultiResize('se')}
                          title="Tarik sudut untuk ubah ukuran semua objek serentak & proporsional (tahan Shift untuk skala bebas)"
                          className={`${mHandleStyle} -right-2 -bottom-2 w-4 h-4 rounded-xs cursor-nwse-resize`}
                        />

                        {/* 4 Edge Handles */}
                        <div
                          data-testid="multi-resize-n"
                          onPointerDown={startMultiResize('n')}
                          title="Tarik sisi atas untuk ubah tinggi semua objek serentak"
                          className={`${mHandleStyle} left-1/2 -translate-x-1/2 -top-1.5 w-5 h-2.5 rounded-full cursor-ns-resize`}
                        />
                        <div
                          data-testid="multi-resize-s"
                          onPointerDown={startMultiResize('s')}
                          title="Tarik sisi bawah untuk ubah tinggi semua objek serentak"
                          className={`${mHandleStyle} left-1/2 -translate-x-1/2 -bottom-1.5 w-5 h-2.5 rounded-full cursor-ns-resize`}
                        />
                        <div
                          data-testid="multi-resize-w"
                          onPointerDown={startMultiResize('w')}
                          title="Tarik sisi kiri untuk ubah lebar semua objek serentak"
                          className={`${mHandleStyle} -left-1.5 top-1/2 -translate-y-1/2 w-2.5 h-5 rounded-full cursor-ew-resize`}
                        />
                        <div
                          data-testid="multi-resize-e"
                          onPointerDown={startMultiResize('e')}
                          title="Tarik sisi kanan untuk ubah lebar semua objek serentak"
                          className={`${mHandleStyle} -right-1.5 top-1/2 -translate-y-1/2 w-2.5 h-5 rounded-full cursor-ew-resize`}
                        />
                      </div>
                    </div>
                  );
                })()}
            </div>
          </div>
          </div>
          </div>
        </div>
      </div>

      {/* Right-Click Canvas Object Context Menu */}
      {contextMenu && contextEl && (
        <div
          role="menu"
          aria-label="Menu klik kanan objek kanvas"
          onPointerDown={(e) => e.stopPropagation()}
          style={{ left: contextMenu.x, top: contextMenu.y }}
          className="fixed z-50 w-56 bg-white text-slate-800 rounded-md shadow-xl border border-slate-300 py-1.5 text-xs"
        >
          <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 truncate border-b border-slate-100 mb-1">
            {contextEl.name}
          </div>
          {onDuplicateElement && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onDuplicateElement(contextEl.id);
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                <span>Duplikat Objek</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Ctrl+D</span>
            </button>
          )}
          {onCopyElement && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onCopyElement(contextEl.id);
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <Copy className="w-3.5 h-3.5 text-sky-600" />
                <span>Salin Objek</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Ctrl+C</span>
            </button>
          )}
          {onPasteElement && hasCopiedElement && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onPasteElement();
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <ClipboardPaste className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tempel Objek</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Ctrl+V</span>
            </button>
          )}
          {!contextEl.locked && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onUpdateElement(contextEl.id, computeFitInsideStage(contextEl, 20));
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2 text-amber-700 font-medium"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Sesuaikan Pas ke Kanvas</span>
            </button>
          )}
          {contextEl.type === 'image' && !contextEl.locked && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onSelectElement(contextEl.id);
                setCroppingImageId(contextEl.id);
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2 text-[#0078B8] font-medium"
            >
              <Crop className="w-3.5 h-3.5" />
              <span>Crop &amp; Bingkai di Kanvas</span>
            </button>
          )}
          {selectedElementIds.length >= 2 &&
            onGroupSelected &&
            !getSelectionGroupId(activeLayer.elements, selectedElementIds) && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onGroupSelected();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-violet-50 text-violet-800 font-medium flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2">
                  <Group className="w-3.5 h-3.5 text-violet-600" />
                  <span>Gabungkan Grup</span>
                </span>
                <span className="text-[10px] font-mono text-violet-400">Ctrl+G</span>
              </button>
            )}
          {(contextEl.groupId ||
            activeLayer.elements.some(
              (item) => selectedElementIds.includes(item.id) && Boolean(item.groupId)
            )) &&
            onUngroupSelected && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onUngroupSelected();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-violet-50 text-violet-800 font-medium flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2">
                  <Ungroup className="w-3.5 h-3.5 text-violet-600" />
                  <span>Pisahkan Grup</span>
                </span>
                <span className="text-[10px] font-mono text-violet-400">Ctrl+⇧+G</span>
              </button>
            )}
          {onCopyStyle && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onCopyStyle(contextEl.id);
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-amber-50 flex items-center gap-2"
            >
              <Paintbrush className="w-3.5 h-3.5 text-amber-600" />
              <span>Salin Gaya (Format Painter)</span>
            </button>
          )}
          {onApplyCopiedStyle && hasCopiedStyle && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onApplyCopiedStyle(contextEl.id);
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-amber-50 text-amber-900 font-medium flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Tempel Gaya ke Objek Ini</span>
            </button>
          )}

          <div className="my-1 border-t border-slate-200" />

          {onArrangeElement && (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onArrangeElement(contextEl.id, 'front');
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2"
              >
                <ArrowUpToLine className="w-3.5 h-3.5 text-slate-500" />
                <span>Bawa ke Paling Depan</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onArrangeElement(contextEl.id, 'back');
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2"
              >
                <ArrowDownToLine className="w-3.5 h-3.5 text-slate-500" />
                <span>Kirim ke Paling Belakang</span>
              </button>
            </>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onUpdateElement(contextEl.id, { flipX: !contextEl.flipX });
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2"
          >
            <FlipHorizontal2 className="w-3.5 h-3.5 text-slate-500" />
            <span>{contextEl.flipX ? 'Batalkan Balik Horizontal' : 'Balik Horizontal ↔'}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onUpdateElement(contextEl.id, { locked: !contextEl.locked });
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2"
          >
            {contextEl.locked ? (
              <Unlock className="w-3.5 h-3.5 text-slate-500" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-slate-500" />
            )}
            <span>{contextEl.locked ? 'Buka Kunci Objek' : 'Kunci Posisi Objek'}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onUpdateElement(contextEl.id, { hidden: true });
              onSelectElement(null);
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2"
          >
            <EyeOff className="w-3.5 h-3.5 text-slate-500" />
            <span>Sembunyikan Objek</span>
          </button>

          <div className="my-1 border-t border-slate-200" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onDeleteElement(contextEl.id);
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-red-50 text-red-600 font-medium flex items-center justify-between gap-2"
          >
            <span className="flex items-center gap-2">
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Objek</span>
            </span>
            <span className="text-[10px] font-mono text-red-400">Del</span>
          </button>
        </div>
      )}
    </div>
  );
};
