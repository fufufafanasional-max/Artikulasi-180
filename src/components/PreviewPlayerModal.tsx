import React, { useEffect, useMemo, useState, useRef } from 'react';
import {
  X,
  Monitor,
  Tablet,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Award,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Lock,
  Subtitles,
  GripVertical,
  Video as VideoIcon,
  ArrowUp,
  ArrowDown,
  BarChart3,
  Maximize2,
  Minimize2,
  List,
  Sparkles,
} from 'lucide-react';
import {
  AnalyticsEvent,
  CanvasElement,
  Course,
  ElementStateName,
  LearnerSession,
  Slide,
  SlideTrigger,
} from '../types/course';
import {
  applyVariableOperation,
  calculateCourseScore,
  evaluateBottomNavDock,
  evaluateTriggerCondition,
  evaluateTriggersForElement,
  gradeQuizQuestion,
  evaluateTouchSwipeNavigation,
  interpolateVariables,
  isSwipeIgnoredElement,
  QuizGradeResult,
  sanitizeSafeImageSrc,
  shouldShowTriggerPressEffect,
} from '../utils/courseLogic';
import { resolveSlideMasterLogoRect } from '../utils/canvasTransform';
import {
  clampVolume,
  computeEffectiveMusicVolume,
  sanitizeSafeAudioSrc,
  slideHasActiveUnmutedVideo,
  smoothFadeAudioVolume,
} from '../utils/audioUtils';
import { buildMotionPathKeyframes, hasActiveMotionPath } from '../utils/motionPaths';
import { CarouselLayerOverlay, LightboxMediaOverlay } from './InteractiveLayerCard';
import { PollResultsCard } from './PollResultsCard';
import {
  computeKaraokeWordIndex,
  getSingleLineCaptionWindow,
  resolveCaptionVisualStyleClass,
} from '../utils/subtitleEngine';
import { getEasingCss, getSlidePatternCss, getSlideThemeDecorDataUri } from '../data/designSystem';
import { buildCharacterSvgDataUrl } from '../data/characters';
import { ShapeGraphic } from './ShapeGalleryPopover';
import {
  applyColorOpacity,
  getCssBorderStyle,
  resolveShapeEffectStyles,
} from '../utils/shapeEffects';
import {
  buildElementTransformCss,
  resolveElementShadowCss,
  resolveFontFamilyCss,
} from '../utils/canvasTransform';
import {
  getImageCropImgStyle,
  getImageMaskContainerStyle,
} from '../utils/studioProTools';
import {
  canJumpToMenuSlide,
  computeVideoCropInnerStyle,
  evaluateSlideAdvanceLock,
  getActiveCaptionCue,
  parseVideoSource,
  sanitizeSafeVideoSrc,
} from '../utils/storylineFeatures';
import { CustomTikTokPlayer, CustomYouTubePlayer } from './CustomYouTubePlayer';
import { resolveButtonBoxShadow } from '../data/buttonPresets';
import {
  getInitialSequenceOrder,
  getQuizTypeMeta,
  getRelativeLuminance,
  isLegacyQuizHeaderElement,
  parseCssColorToRgb,
  resolveQuizVisualTheme,
} from '../utils/quizTheme';
import { playSoundEffect } from '../utils/soundEffects';
import { getLucideIconComponent } from '../utils/iconLibrary';
import { interpolateRichTextVariables } from '../utils/richText';
import {
  computeSmartMarkerPopupOffset,
  getMarkerCardClasses,
  getMarkerIconOption,
} from '../utils/interactiveOverlays';
import { computeSymmetricStageScale } from '../utils/reviewHelpers';

interface PreviewPlayerModalProps {
  course: Course;
  initialSlideId: string;
  singleSlideOnly?: boolean;
  learnerName: string;
  onClose: () => void;
  onEmitAnalytics?: (event: AnalyticsEvent, session: LearnerSession) => void;
  embedded?: boolean;
  forceChromeless?: boolean;
  externalSlideIndex?: number;
  externalReplayNonce?: number;
  onSlideChange?: (index: number, slide: Slide) => void;
  onActiveLayerChange?: (layerId: string | null) => void;
  stageOverlay?: React.ReactNode;
}

type ViewportSize = 'desktop' | 'tablet' | 'mobile-portrait' | 'mobile-landscape';

const DEVICE_SPECS: Record<
  ViewportSize,
  { label: string; shortLabel: string; frameW: number; frameH: number; dimsText: string }
> = {
  desktop: {
    label: 'Desktop (16:9)',
    shortLabel: 'Desktop',
    frameW: 960,
    frameH: 540,
    dimsText: '1280×720',
  },
  tablet: {
    label: 'Tablet (1024×768)',
    shortLabel: 'Tablet',
    frameW: 820,
    frameH: 540,
    dimsText: '1024×768',
  },
  'mobile-portrait': {
    label: 'HP Portrait (390×844)',
    shortLabel: 'HP Portrait',
    frameW: 390,
    frameH: 690,
    dimsText: '390×844',
  },
  'mobile-landscape': {
    label: 'HP Landscape (844×390)',
    shortLabel: 'HP Landscape',
    frameW: 760,
    frameH: 390,
    dimsText: '844×390',
  },
};

interface PreviewVideoElementProps {
  el: CanvasElement;
  src: string;
  masterMuted: boolean;
  masterVolume: number;
}

const PreviewVideoElement: React.FC<PreviewVideoElementProps> = ({
  el,
  src,
  masterMuted,
  masterVolume,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const parsedVideo = parseVideoSource(src, {
    autoplay: el.videoAutoplay !== false,
    muted: Boolean(el.videoMuted || masterMuted),
    loop: Boolean(el.videoLoop),
  });
  const isEmbedProvider = parsedVideo.provider !== 'direct';

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || isEmbedProvider) return;
    const shouldMute = Boolean(el.videoMuted || masterMuted);
    vid.muted = shouldMute;
    vid.volume = shouldMute ? 0 : clampVolume(masterVolume);
  }, [el.videoMuted, masterMuted, masterVolume, isEmbedProvider]);

  useEffect(() => {
    setVideoError(null);
    const vid = videoRef.current;
    if (!vid || isEmbedProvider) return;
    const shouldMute = Boolean(el.videoMuted || masterMuted);
    vid.muted = shouldMute;
    vid.volume = shouldMute ? 0 : clampVolume(masterVolume);
    const trimStart = Math.max(0, el.videoTrimStart ?? 0);
    if (trimStart > 0) {
      try {
        vid.currentTime = trimStart;
      } catch {
        // will seek on loadedmetadata
      }
    }

    let gestureCleanup: (() => void) | null = null;
    if (el.videoAutoplay !== false) {
      const playAttempt = vid.play();
      if (playAttempt && typeof playAttempt.catch === 'function') {
        playAttempt.catch(() => {
          if (!shouldMute) {
            vid.muted = true;
            vid.play().catch(() => {});
            const unlockSound = () => {
              if (!videoRef.current) return;
              videoRef.current.muted = false;
              videoRef.current.volume = clampVolume(masterVolume);
              if (videoRef.current.paused) {
                videoRef.current.play().catch(() => {});
              }
              window.removeEventListener('pointerdown', unlockSound, true);
              window.removeEventListener('keydown', unlockSound, true);
            };
            window.addEventListener('pointerdown', unlockSound, true);
            window.addEventListener('keydown', unlockSound, true);
            gestureCleanup = () => {
              window.removeEventListener('pointerdown', unlockSound, true);
              window.removeEventListener('keydown', unlockSound, true);
            };
          }
        });
      }
    }
    return () => {
      if (gestureCleanup) gestureCleanup();
    };
  }, [src, el.videoAutoplay, isEmbedProvider, el.videoMuted, masterMuted, masterVolume, el.videoTrimStart]);

  const cropInnerStyle = computeVideoCropInnerStyle({
    top: el.videoCropTop,
    right: el.videoCropRight,
    bottom: el.videoCropBottom,
    left: el.videoCropLeft,
  });

  if (parsedVideo.provider === 'youtube' && parsedVideo.videoId) {
    return (
      <div
        data-testid={`preview-video-youtube-${el.id}`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full h-full overflow-hidden bg-black shadow-md"
        style={{ borderRadius: el.borderRadius ?? 10 }}
      >
        <CustomYouTubePlayer
          videoId={parsedVideo.videoId}
          title={el.name}
          autoplay={el.videoAutoplay !== false}
          muted={Boolean(el.videoMuted || masterMuted)}
          loop={Boolean(el.videoLoop)}
          masterVolume={masterVolume}
          borderRadius={el.borderRadius ?? 10}
          interactive={true}
          cropTop={el.videoCropTop}
          cropRight={el.videoCropRight}
          cropBottom={el.videoCropBottom}
          cropLeft={el.videoCropLeft}
        />
      </div>
    );
  }

  if (parsedVideo.provider === 'tiktok' && parsedVideo.videoId) {
    return (
      <div
        data-testid={`preview-video-tiktok-${el.id}`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full h-full overflow-hidden bg-black shadow-md"
        style={{ borderRadius: el.borderRadius ?? 10 }}
      >
        <CustomTikTokPlayer
          videoId={parsedVideo.videoId}
          title={el.name}
          autoplay={el.videoAutoplay !== false}
          muted={Boolean(el.videoMuted || masterMuted)}
          loop={Boolean(el.videoLoop)}
          borderRadius={el.borderRadius ?? 10}
          interactive={true}
          cropTop={el.videoCropTop}
          cropRight={el.videoCropRight}
          cropBottom={el.videoCropBottom}
          cropLeft={el.videoCropLeft}
        />
      </div>
    );
  }

  if (isEmbedProvider && parsedVideo.embedUrl) {
    return (
      <div
        data-testid={`preview-video-embed-${el.id}`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full h-full overflow-hidden bg-slate-950 shadow-md"
        style={{ borderRadius: el.borderRadius ?? 10 }}
      >
        <div style={cropInnerStyle}>
          <iframe
            src={parsedVideo.embedUrl}
            title={el.name}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid={`preview-video-${el.id}`}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="relative w-full h-full overflow-hidden bg-slate-950 shadow-md"
      style={{ borderRadius: el.borderRadius ?? 10 }}
    >
      <div style={cropInnerStyle}>
        <video
          ref={videoRef}
          src={src}
          controls={false}
          autoPlay={el.videoAutoplay !== false}
          loop={Boolean(el.videoLoop)}
          muted={Boolean(el.videoMuted || masterMuted)}
          playsInline
          preload="auto"
          onLoadedMetadata={(e) => {
            const trimStart = Math.max(0, el.videoTrimStart ?? 0);
            if (trimStart > 0 && e.currentTarget.currentTime < trimStart) {
              try {
                e.currentTarget.currentTime = trimStart;
              } catch {
                // ignore seek failure
              }
            }
          }}
          onTimeUpdate={(e) => {
            const vid = e.currentTarget;
            const trimStart = Math.max(0, el.videoTrimStart ?? 0);
            const trimEnd = el.videoTrimEnd;
            if (typeof trimEnd === 'number' && trimEnd > trimStart && vid.currentTime >= trimEnd) {
              if (el.videoLoop) {
                vid.currentTime = trimStart;
              } else {
                vid.pause();
                vid.currentTime = trimEnd;
              }
            }
          }}
          onError={() =>
            setVideoError('Video gagal dimuat atau codec tidak didukung. Gunakan MP4 (H.264/AAC) atau WebM.')
          }
          className="w-full h-full object-cover"
        />
      </div>
      {videoError && (
        <div className="absolute inset-x-3 bottom-3 z-20 rounded-lg bg-red-950/90 border border-red-400/50 px-3 py-2 text-xs text-red-100">
          {videoError}
        </div>
      )}
    </div>
  );
};

export const PreviewPlayerModal: React.FC<PreviewPlayerModalProps> = ({
  course,
  initialSlideId,
  singleSlideOnly = false,
  learnerName,
  onClose,
  onEmitAnalytics,
  embedded = false,
  forceChromeless = false,
  externalSlideIndex,
  externalReplayNonce,
  onSlideChange,
  onActiveLayerChange,
  stageOverlay,
}) => {
  const startIdx = Math.max(
    0,
    course.slides.findIndex((s) => s.id === initialSlideId)
  );
  const [currentIndex, setCurrentIndex] = useState(startIdx);
  const [isSingleSlideMode, setIsSingleSlideMode] = useState(singleSlideOnly);
  const [replayNonce, setReplayNonce] = useState(0);
  const [pressedElementId, setPressedElementId] = useState<string | null>(null);
  const [activeLayerId, setActiveLayerId] = useState<string | null>(null);
  const [inputChecks, setInputChecks] = useState<Record<string, 'correct' | 'incorrect' | null>>({});
  const [viewport, setViewport] = useState<ViewportSize>('desktop');
  const [learnerFocusMode, setLearnerFocusMode] = useState(false);
  const [showFocusChapters, setShowFocusChapters] = useState(false);
  const [milestoneToast, setMilestoneToast] = useState<string | null>(null);
  const milestoneTriggeredRef = useRef(false);
  const keyNavRef = useRef<{
    currentIndex: number;
    total: number;
    isSingleSlide: boolean;
    showSummary: boolean;
    advanceAllowed: boolean;
    allowArrowKeys: boolean;
    goToSlide: (idx: number) => void;
    finish: () => void;
  }>({
    currentIndex: startIdx,
    total: course.slides.length,
    isSingleSlide: singleSlideOnly,
    showSummary: false,
    advanceAllowed: true,
    allowArrowKeys: true,
    goToSlide: () => {},
    finish: () => {},
  });
  const touchSwipeRef = useRef<{ x: number; y: number; t: number; ignored: boolean } | null>(null);
  const [visitedIds, setVisitedIds] = useState<Set<string>>(
    () => new Set([course.slides[startIdx]?.id].filter(Boolean))
  );
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => new Set());
  const [slideElapsedSec, setSlideElapsedSec] = useState(0);
  const [audioEnded, setAudioEnded] = useState(false);

  const [quizSelections, setQuizSelections] = useState<Record<string, string>>({});
  const [multiSelections, setMultiSelections] = useState<Record<string, string[]>>({});
  const [matchingAnswers, setMatchingAnswers] = useState<Record<string, Record<string, string>>>({});
  const [dragDropAnswers, setDragDropAnswers] = useState<Record<string, Record<string, string>>>({});
  const [sequenceAnswers, setSequenceAnswers] = useState<Record<string, string[]>>({});
  const [numericAnswers, setNumericAnswers] = useState<Record<string, number>>({});
  const [pollTallies, setPollTallies] = useState<Record<string, Record<string, number>>>({});
  const [pollVoted, setPollVoted] = useState<Record<string, boolean>>({});
  const [selectedDragItemId, setSelectedDragItemId] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [quizResults, setQuizResults] = useState<Record<string, QuizGradeResult>>({});
  const [quizAttempts, setQuizAttempts] = useState<Record<string, number>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [runtimeVars, setRuntimeVars] = useState<Record<string, string | number | boolean>>(
    () => ({ ...(course.variables ?? {}) })
  );
  const [elementStates, setElementStates] = useState<Record<string, ElementStateName>>({});
  const [openMarkerId, setOpenMarkerId] = useState<string | null>(null);
  const [visitedMarkerIds, setVisitedMarkerIds] = useState<Set<string>>(() => new Set());
  const [clickedEmphasisIds, setClickedEmphasisIds] = useState<Set<string>>(() => new Set());
  const [hotspotRippleId, setHotspotRippleId] = useState<string | null>(null);
  const [markerPopupPositions, setMarkerPopupPositions] = useState<
    Record<string, { x: number; y: number }>
  >({});
  const [draggingMarker, setDraggingMarker] = useState<{
    id: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  // Per-course, per-scene, per-slide, per-layer & per-marker audio / narration & Closed Captions (CC) state
  const courseBgMusicRef = useRef<HTMLAudioElement | null>(null);
  const slideBgMusicRef = useRef<HTMLAudioElement | null>(null);
  const sceneAudioRef = useRef<HTMLAudioElement | null>(null);
  const slideAudioRef = useRef<HTMLAudioElement | null>(null);
  const layerAudioRef = useRef<HTMLAudioElement | null>(null);
  const markerAudioRef = useRef<HTMLAudioElement | null>(null);
  const pausedBaseByLayerRef = useRef(false);
  const [isSceneAudioPlaying, setIsSceneAudioPlaying] = useState(false);
  const [isLayerAudioPlaying, setIsLayerAudioPlaying] = useState(false);
  const [layerAudioTimeSec, setLayerAudioTimeSec] = useState(0);
  const [isMarkerAudioPlaying, setIsMarkerAudioPlaying] = useState(false);
  const [masterVolume, setMasterVolume] = useState(1);
  const [masterMuted, setMasterMuted] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [audioTimeSec, setAudioTimeSec] = useState(0);
  const [showCaptions, setShowCaptions] = useState<boolean>(
    course.settings.showCaptionsByDefault ?? true
  );

  const sessionIdRef = useRef(`sess-live-${Date.now().toString(36)}`);
  const startedAtRef = useRef(Date.now());
  const timelineEndFiredRef = useRef<string | null>(null);

  const currentSlide: Slide | undefined = course.slides[currentIndex];
  const activeScene = currentSlide
    ? course.scenes.find((sc) => sc.id === currentSlide.sceneId)
    : undefined;
  const courseBgMusicSrc = sanitizeSafeAudioSrc(course.backgroundMusic?.src);
  const slideBgMusicSrc = sanitizeSafeAudioSrc(currentSlide?.backgroundMusic?.src);
  const sceneAudioSrc = sanitizeSafeAudioSrc(activeScene?.audio?.src);
  const currentAudioSrc = sanitizeSafeAudioSrc(currentSlide?.audio?.src);
  const effectiveAudioVolume =
    masterMuted || currentSlide?.audio?.muted
      ? 0
      : clampVolume((currentSlide?.audio?.volume ?? 0.8) * masterVolume);
  const isNarrationSpeaking =
    isAudioPlaying || isLayerAudioPlaying || isMarkerAudioPlaying;
  const isSlideMusicMuted = Boolean(currentSlide?.muteGlobalMusic);
  const hasActiveUnmutedVideo = currentSlide
    ? slideHasActiveUnmutedVideo(currentSlide, activeLayerId)
    : false;
  const effectiveSceneAudioVolume = isSlideMusicMuted
    ? 0
    : computeEffectiveMusicVolume(activeScene?.audio, {
        masterMuted,
        masterVolume,
        isNarrationSpeaking,
        isVideoActive: hasActiveUnmutedVideo,
        silenceOnVideo: true,
      });
  const effectiveSlideBgVolume = isSlideMusicMuted
    ? 0
    : computeEffectiveMusicVolume(currentSlide?.backgroundMusic, {
        masterMuted,
        masterVolume,
        isNarrationSpeaking,
        isVideoActive: hasActiveUnmutedVideo,
        silenceOnVideo: true,
      });
  const effectiveCourseBgVolume = isSlideMusicMuted
    ? 0
    : computeEffectiveMusicVolume(course.backgroundMusic, {
        masterMuted,
        masterVolume,
        isNarrationSpeaking,
        isVideoActive: hasActiveUnmutedVideo,
        silenceOnVideo: true,
      });

  const stageMainRef = useRef<HTMLElement | null>(null);
  const [windowSize, setWindowSize] = useState<{ width: number; height: number }>(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));
  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? Math.max(360, window.innerHeight - 56) : 664,
  }));

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (e.key === 'Escape' && !embedded) {
        if (showFocusChapters) {
          setShowFocusChapters(false);
        } else if (learnerFocusMode) {
          setLearnerFocusMode(false);
        } else {
          onClose();
        }
      } else if ((e.key === 'f' || e.key === 'F') && !isTyping && !embedded && !forceChromeless) {
        e.preventDefault();
        setLearnerFocusMode((v) => !v);
      } else if (e.key === 'ArrowRight' && !isTyping && !embedded) {
        const nav = keyNavRef.current;
        if (!nav.isSingleSlide && !nav.showSummary && nav.advanceAllowed && nav.allowArrowKeys) {
          e.preventDefault();
          if (nav.currentIndex < nav.total - 1) {
            nav.goToSlide(nav.currentIndex + 1);
          } else {
            nav.finish();
          }
        }
      } else if (e.key === 'ArrowLeft' && !isTyping && !embedded) {
        const nav = keyNavRef.current;
        if (!nav.isSingleSlide && !nav.showSummary && nav.allowArrowKeys && nav.currentIndex > 0) {
          e.preventDefault();
          nav.goToSlide(nav.currentIndex - 1);
        }
      }
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose, embedded, learnerFocusMode, forceChromeless, showFocusChapters]);

  // Gentle learner milestone encouragement once when reaching >=50% on modules with 4+ slides
  useEffect(() => {
    if (
      milestoneTriggeredRef.current ||
      isSingleSlideMode ||
      showSummary ||
      course.slides.length < 4
    ) {
      return;
    }
    const pct = Math.round(((currentIndex + 1) / course.slides.length) * 100);
    if (currentIndex > 0 && pct >= 50 && pct < 100) {
      milestoneTriggeredRef.current = true;
      setMilestoneToast('Setengah perjalanan tuntas — teruskan semangat belajarmu!');
      const timer = window.setTimeout(() => setMilestoneToast(null), 3400);
      return () => window.clearTimeout(timer);
    }
  }, [currentIndex, course.slides.length, isSingleSlideMode, showSummary]);

  useEffect(() => {
    if (!embedded) return;
    const node = stageMainRef.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(node);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [embedded]);

  useEffect(() => {
    if (
      typeof externalSlideIndex === 'number' &&
      externalSlideIndex >= 0 &&
      externalSlideIndex < course.slides.length &&
      externalSlideIndex !== currentIndex
    ) {
      setCurrentIndex(externalSlideIndex);
      setActiveLayerId(null);
      setOpenMarkerId(null);
      setShowSummary(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalSlideIndex, course.slides.length]);

  useEffect(() => {
    if (typeof externalReplayNonce === 'number' && externalReplayNonce > 0) {
      setSlideElapsedSec(0);
      setActiveLayerId(null);
      setOpenMarkerId(null);
      setShowSummary(false);
      setReplayNonce((n) => n + 1);
      if (slideAudioRef.current) {
        slideAudioRef.current.currentTime = 0;
        slideAudioRef.current.play().catch(() => {});
      }
    }
  }, [externalReplayNonce]);

  useEffect(() => {
    if (onSlideChange && currentSlide) {
      onSlideChange(currentIndex, currentSlide);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, currentSlide?.id]);

  useEffect(() => {
    if (onActiveLayerChange) {
      onActiveLayerChange(activeLayerId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLayerId]);

  const baseChromeless = forceChromeless ? true : course.settings.chromelessPlayer !== false;
  const isChromeless = baseChromeless || learnerFocusMode;
  const bottomDockDecision = evaluateBottomNavDock(
    currentSlide,
    course.settings.bottomNavDockMode ?? 'smart',
    course.slides.length
  );
  const learnerProgressPct = Math.round(
    ((currentIndex + 1) / Math.max(1, course.slides.length)) * 100
  );
  const navigationMode = course.settings.navigationMode ?? 'free';
  const minSlideViewSeconds = course.settings.minSlideViewSeconds ?? 3;

  const advanceLock = currentSlide
    ? evaluateSlideAdvanceLock({
        mode: navigationMode,
        slide: currentSlide,
        elapsedSec: slideElapsedSec,
        minViewSec: minSlideViewSeconds,
        quizSubmitted: Boolean(quizResults[currentSlide.id]),
        audioEnded,
      })
    : { allowed: true, locked: false, remainingSec: 0, reason: undefined };

  const emitProgress = (
    verb: AnalyticsEvent['verb'],
    targetTitle: string,
    nextVisited: Set<string>,
    nextQuizResults: Record<string, QuizGradeResult>,
    extra?: { score?: number; success?: boolean }
  ) => {
    const scoreSummary = calculateCourseScore(
      course.slides,
      nextQuizResults,
      course.settings.passingScore
    );
    const totalSlides = Math.max(1, course.slides.length);
    const progressPercent = Math.min(
      100,
      Math.round((nextVisited.size / totalSlides) * 100)
    );
    const elapsedSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    const status: LearnerSession['status'] =
      progressPercent === 100 && scoreSummary.answeredCount === scoreSummary.totalQuizzes
        ? scoreSummary.passed
          ? 'passed'
          : 'failed'
        : 'in-progress';

    const session: LearnerSession = {
      id: sessionIdRef.current,
      courseId: course.id,
      learnerName: learnerName || 'Peserta Preview',
      learnerEmail: 'preview@artikulasi360.id',
      department: 'Simulasi Preview',
      progressPercent,
      slidesViewed: nextVisited.size,
      totalSlides,
      quizScore: scoreSummary.percentage,
      passed: scoreSummary.passed,
      status,
      timeSpentSeconds: elapsedSec,
      lastActiveAt: new Date().toISOString(),
      standard: 'xAPI',
    };

    const event: AnalyticsEvent = {
      id: `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      courseId: course.id,
      learnerName: session.learnerName,
      verb,
      targetTitle,
      ...(extra?.score !== undefined ? { score: extra.score } : {}),
      ...(extra?.success !== undefined ? { success: extra.success } : {}),
      standard: 'xAPI',
      timestamp: new Date().toISOString(),
    };

    onEmitAnalytics?.(event, session);
  };

  useEffect(() => {
    if (!currentSlide) return;
    timelineEndFiredRef.current = null;
    setSlideElapsedSec(0);
    setAudioEnded(false);
    setAudioTimeSec(0);
    setLayerAudioTimeSec(0);
    setSelectedDragItemId(null);
    setDragOverTarget(null);
    setVisitedMarkerIds(new Set());
    setClickedEmphasisIds(new Set());
    setHotspotRippleId(null);
    pausedBaseByLayerRef.current = false;
    const nextVisited = new Set(visitedIds);
    nextVisited.add(currentSlide.id);
    setVisitedIds(nextVisited);
    emitProgress('experienced', `${currentSlide.numberLabel} ${currentSlide.title}`, nextVisited, quizResults);

    const startTriggers = (currentSlide.triggers ?? []).filter((t) => t.event === 'timeline-start');
    if (startTriggers.length > 0) {
      executeTriggers(startTriggers, runtimeVars);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, replayNonce]);

  const activeCustomLayer =
    activeLayerId && currentSlide
      ? currentSlide.layers.find((l) => l.id === activeLayerId && l.kind !== 'base') ?? null
      : null;
  const isBasePausedByLayer = Boolean(activeCustomLayer?.pauseBaseTimeline);

  // Pause & resume base slide audio when an overlay layer with pauseBaseTimeline opens/closes
  useEffect(() => {
    const baseAudio = slideAudioRef.current;
    if (!baseAudio) return;
    if (isBasePausedByLayer) {
      if (!baseAudio.paused) {
        pausedBaseByLayerRef.current = true;
        baseAudio.pause();
      }
    } else if (pausedBaseByLayerRef.current) {
      pausedBaseByLayerRef.current = false;
      baseAudio.play().catch(() => {});
    }
  }, [isBasePausedByLayer]);

  // Track elapsed viewing time on active slide (paused if active overlay layer has pauseBaseTimeline)
  useEffect(() => {
    if (showSummary || !currentSlide || isBasePausedByLayer) return;
    const id = window.setInterval(() => {
      setSlideElapsedSec((prev) => Number((prev + 0.15).toFixed(2)));
    }, 150);
    return () => window.clearInterval(id);
  }, [currentSlide?.id, showSummary, replayNonce, isBasePausedByLayer]);

  // Fire slide-level timeline-end triggers once when slide duration completes
  useEffect(() => {
    if (showSummary || !currentSlide) return;
    const slideDur = currentSlide.duration || 10;
    const key = `${currentSlide.id}-${replayNonce}`;
    if (slideElapsedSec >= slideDur && timelineEndFiredRef.current !== key) {
      timelineEndFiredRef.current = key;
      const endTriggers = (currentSlide.triggers ?? []).filter((t) => t.event === 'timeline-end');
      if (endTriggers.length > 0) {
        executeTriggers(endTriggers, runtimeVars);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideElapsedSec, currentSlide?.id, showSummary, replayNonce]);

  const firedPreviewSfxRef = useRef<Set<string>>(new Set());

  // Sync per-layer custom audio when a Slide Layer opens/closes (honors muted, startTime, trimStart, trimEnd)
  useEffect(() => {
    const audioEl = layerAudioRef.current;
    setLayerAudioTimeSec(0);
    if (!audioEl) return;
    const activeLayerObj =
      activeLayerId && currentSlide
        ? currentSlide.layers.find((l) => l.id === activeLayerId) ?? null
        : null;
    const layerAud = activeLayerObj?.audio;
    const safeSrc = layerAud?.src ? sanitizeSafeAudioSrc(layerAud.src) : '';

    if (showSummary || !safeSrc) {
      audioEl.pause();
      audioEl.currentTime = 0;
      audioEl.removeAttribute('src');
      setIsLayerAudioPlaying(false);
      return;
    }

    const startDelayMs = Math.max(0, Math.round((layerAud?.startTime ?? 0) * 1000));
    const trimStart = Math.max(0, layerAud?.trimStart ?? 0);

    audioEl.pause();
    audioEl.src = safeSrc;
    audioEl.loop = Boolean(layerAud?.loop);
    audioEl.volume =
      masterMuted || layerAud?.muted
        ? 0
        : clampVolume((layerAud?.volume ?? 0.9) * masterVolume);
    try {
      audioEl.currentTime = trimStart;
    } catch {
      // ignore seek before metadata load
    }

    let delayTimer: number | null = null;
    const playLayerNow = () => {
      try {
        audioEl.currentTime = trimStart;
      } catch {
        // ignore seek before metadata load
      }
      audioEl
        .play()
        .then(() => setIsLayerAudioPlaying(true))
        .catch(() => setIsLayerAudioPlaying(false));
    };

    if (layerAud?.autostart !== false) {
      if (startDelayMs > 0) {
        delayTimer = window.setTimeout(playLayerNow, startDelayMs);
      } else {
        playLayerNow();
      }
    }
    return () => {
      if (delayTimer !== null) window.clearTimeout(delayTimer);
      audioEl.pause();
    };
  }, [
    currentSlide?.id,
    activeLayerId,
    activeCustomLayer?.audio?.id,
    activeCustomLayer?.audio?.src,
    replayNonce,
    showSummary,
  ]);

  // Multi-track overlapping audio objects (`el.type === 'audio'`) on Base Layer & active Overlay Layer
  const objectAudioMapRef = useRef<
    Map<
      string,
      {
        audio: HTMLAudioElement;
        started: boolean;
        playPending: boolean;
        needsUnlock: boolean;
        isBase: boolean;
        trimStart: number;
      }
    >
  >(new Map());

  const audioObjectsSignature = useMemo(() => {
    if (!currentSlide) return '';
    const baseLayer = currentSlide.layers.find((l) => l.kind === 'base') ?? currentSlide.layers[0];
    const overlayLayer = activeLayerId
      ? currentSlide.layers.find((l) => l.id === activeLayerId && l.kind !== 'base') ?? null
      : null;
    const parts: string[] = [];
    const pushLayer = (els: CanvasElement[], tag: string) => {
      els.forEach((el) => {
        if (el.type === 'audio') {
          parts.push(
            `${tag}:${el.id}:${el.hidden ? 1 : 0}:${el.audioAutostart === false ? 0 : 1}:${(el.src || '').length}`
          );
        }
      });
    };
    if (baseLayer) pushLayer(baseLayer.elements, 'b');
    if (overlayLayer) pushLayer(overlayLayer.elements, 'o');
    return parts.join('|');
  }, [currentSlide, activeLayerId]);

  useEffect(() => {
    const map = objectAudioMapRef.current;
    // Stop and clear any previous slide's audio objects
    map.forEach(({ audio }) => {
      audio.pause();
      audio.removeAttribute('src');
    });
    map.clear();

    if (showSummary || !currentSlide) return;

    const baseLayer = currentSlide.layers.find((l) => l.kind === 'base') ?? currentSlide.layers[0];
    const overlayLayer = activeLayerId
      ? currentSlide.layers.find((l) => l.id === activeLayerId && l.kind !== 'base') ?? null
      : null;

    const registerLayerAudios = (elements: CanvasElement[], isBase: boolean) => {
      elements.forEach((el) => {
        if (el.type !== 'audio' || el.hidden || el.audioAutostart === false) return;
        const safe = sanitizeSafeAudioSrc(el.src);
        if (!safe) return;
        const a = new Audio(safe);
        a.preload = 'auto';
        a.loop = Boolean(el.audioLoop);
        a.volume =
          masterMuted || el.audioMuted
            ? 0
            : clampVolume((el.audioVolume ?? 0.9) * masterVolume);
        const trimStart = Math.max(0, el.audioTrimStart ?? 0);
        if (trimStart > 0) {
          a.addEventListener('loadedmetadata', () => {
            if (Number.isFinite(a.duration) && a.duration > trimStart) {
              try {
                a.currentTime = trimStart;
              } catch {
                // ignore
              }
            }
          });
        }
        map.set(el.id, {
          audio: a,
          started: false,
          playPending: false,
          needsUnlock: false,
          isBase,
          trimStart,
        });
      });
    };

    if (baseLayer) registerLayerAudios(baseLayer.elements, true);
    if (overlayLayer) registerLayerAudios(overlayLayer.elements, false);

    // Unlock any autoplay-blocked audio objects on first user pointer/key gesture
    const handleUnlock = () => {
      map.forEach((entry) => {
        if (entry.needsUnlock && entry.audio.paused && !entry.playPending) {
          entry.playPending = true;
          entry.audio
            .play()
            .then(() => {
              entry.started = true;
              entry.needsUnlock = false;
              entry.playPending = false;
            })
            .catch(() => {
              entry.playPending = false;
            });
        }
      });
    };
    window.addEventListener('pointerdown', handleUnlock, true);
    window.addEventListener('keydown', handleUnlock, true);

    return () => {
      window.removeEventListener('pointerdown', handleUnlock, true);
      window.removeEventListener('keydown', handleUnlock, true);
      map.forEach(({ audio }) => {
        audio.pause();
        audio.removeAttribute('src');
      });
      map.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlide?.id, activeLayerId, replayNonce, showSummary, audioObjectsSignature]);

  useEffect(() => {
    if (showSummary || !currentSlide) return;
    const map = objectAudioMapRef.current;
    if (map.size === 0) return;

    const allEls: CanvasElement[] = [
      ...(currentSlide.layers.find((l) => l.kind === 'base')?.elements ?? []),
      ...(activeCustomLayer?.elements ?? []),
    ];

    allEls.forEach((el) => {
      if (el.type !== 'audio') return;
      const entry = map.get(el.id);
      if (!entry) return;
      const { audio, isBase } = entry;
      audio.volume =
        masterMuted || el.audioMuted
          ? 0
          : clampVolume((el.audioVolume ?? 0.9) * masterVolume);
      audio.loop = Boolean(el.audioLoop);

      if (isBase && isBasePausedByLayer) {
        if (!audio.paused) audio.pause();
        return;
      }

      const startSec = Math.max(0, el.startTime || 0);
      const rawDur = Math.max(0.5, el.audioDurationSeconds || el.duration || 5);
      const trimStart = Math.max(0, el.audioTrimStart ?? 0);
      const trimEnd = Math.min(rawDur, Math.max(trimStart + 0.3, el.audioTrimEnd ?? rawDur));
      const clipDur = Math.max(0.3, Math.min(el.duration || rawDur, trimEnd - trimStart));
      const endSec = startSec + clipDur;

      if (slideElapsedSec >= startSec && (el.audioLoop || slideElapsedSec < endSec)) {
        if (!entry.started && !entry.playPending) {
          entry.playPending = true;
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            const desired = Math.min(
              trimEnd,
              trimStart + Math.max(0, slideElapsedSec - startSec)
            );
            try {
              audio.currentTime = Math.min(desired, Math.max(0, audio.duration - 0.05));
            } catch {
              // ignore before metadata load
            }
          }
          audio
            .play()
            .then(() => {
              entry.started = true;
              entry.needsUnlock = false;
              entry.playPending = false;
            })
            .catch(() => {
              entry.needsUnlock = true;
              entry.playPending = false;
            });
        } else if (entry.started && audio.paused && !audio.ended && !entry.playPending) {
          entry.playPending = true;
          audio
            .play()
            .then(() => {
              entry.playPending = false;
            })
            .catch(() => {
              entry.playPending = false;
            });
        }
      } else if (slideElapsedSec >= endSec && !el.audioLoop && !audio.paused) {
        audio.pause();
      }
    });
  }, [
    slideElapsedSec,
    isBasePausedByLayer,
    masterMuted,
    masterVolume,
    showSummary,
    currentSlide,
    activeCustomLayer,
  ]);

  useEffect(() => {
    const audioEl = layerAudioRef.current;
    if (!audioEl) return;
    const activeLayerObj =
      activeLayerId && currentSlide
        ? currentSlide.layers.find((l) => l.id === activeLayerId) ?? null
        : null;
    const layerAud = activeLayerObj?.audio;
    const layerVol = layerAud?.volume ?? 0.9;
    audioEl.volume =
      masterMuted || layerAud?.muted ? 0 : clampVolume(layerVol * masterVolume);
  }, [masterVolume, masterMuted, activeLayerId, currentSlide]);

  // Sync per-marker short audio when a Marker popup opens/closes
  useEffect(() => {
    const audioEl = markerAudioRef.current;
    if (!audioEl) return;
    const allEls = currentSlide ? currentSlide.layers.flatMap((l) => l.elements) : [];
    const openMarker = openMarkerId ? allEls.find((e) => e.id === openMarkerId) ?? null : null;
    const safeSrc = openMarker?.markerAudioSrc
      ? sanitizeSafeAudioSrc(openMarker.markerAudioSrc)
      : '';

    if (showSummary || !safeSrc) {
      audioEl.pause();
      audioEl.currentTime = 0;
      audioEl.removeAttribute('src');
      setIsMarkerAudioPlaying(false);
      return;
    }

    audioEl.pause();
    audioEl.src = safeSrc;
    audioEl.volume = masterMuted ? 0 : clampVolume(0.9 * masterVolume);
    audioEl.currentTime = 0;
    audioEl
      .play()
      .then(() => setIsMarkerAudioPlaying(true))
      .catch(() => setIsMarkerAudioPlaying(false));
    return () => {
      audioEl.pause();
    };
  }, [openMarkerId, currentSlide?.id, showSummary]);

  useEffect(() => {
    if (markerAudioRef.current) {
      markerAudioRef.current.volume = masterMuted ? 0 : clampVolume(0.9 * masterVolume);
    }
  }, [masterVolume, masterMuted]);

  // Reset fired per-object SFX on slide change, layer switch, or replay
  useEffect(() => {
    firedPreviewSfxRef.current.clear();
  }, [currentSlide?.id, activeLayerId, replayNonce, showSummary]);

  // Play per-object on-appear SFX AND manual slide/layer SFX cues when slideElapsedSec crosses timestamps
  useEffect(() => {
    if (!currentSlide || showSummary || masterMuted) return;
    const visibleLayers = currentSlide.layers.filter(
      (l) => l.kind === 'base' || l.id === activeLayerId
    );
    for (const ly of visibleLayers) {
      for (const el of ly.elements) {
        const sfx = el.soundEffect;
        if (!sfx?.sfxId) continue;
        if (sfx.trigger !== 'on-appear' && sfx.trigger !== 'both') continue;
        const startSec = Math.max(
          el.startTime || 0,
          Number(((el.animation.delayMs || 0) / 1000).toFixed(2))
        );
        const key = `${currentSlide.id}:${ly.id}:${el.id}`;
        if (slideElapsedSec >= startSec && !firedPreviewSfxRef.current.has(key)) {
          firedPreviewSfxRef.current.add(key);
          playSoundEffect(sfx.sfxId, (sfx.volume ?? 0.75) * masterVolume);
        }
      }
      if (ly.kind !== 'base' && Array.isArray(ly.sfxCues)) {
        for (const cue of ly.sfxCues) {
          const cueKey = `${currentSlide.id}:layer-sfx:${ly.id}:${cue.id}`;
          if (slideElapsedSec >= cue.timeSec && !firedPreviewSfxRef.current.has(cueKey)) {
            firedPreviewSfxRef.current.add(cueKey);
            playSoundEffect(cue.sfxId, (cue.volume ?? 0.8) * masterVolume);
          }
        }
      }
    }
    if (Array.isArray(currentSlide.sfxCues)) {
      for (const cue of currentSlide.sfxCues) {
        const cueKey = `${currentSlide.id}:slide-sfx:${cue.id}`;
        if (slideElapsedSec >= cue.timeSec && !firedPreviewSfxRef.current.has(cueKey)) {
          firedPreviewSfxRef.current.add(cueKey);
          playSoundEffect(cue.sfxId, (cue.volume ?? 0.8) * masterVolume);
        }
      }
    }
  }, [slideElapsedSec, currentSlide, activeLayerId, showSummary, masterMuted, masterVolume]);

  // Mark slide as completed once lock criteria are satisfied
  useEffect(() => {
    if (!currentSlide || showSummary) return;
    if (advanceLock.allowed && !completedIds.has(currentSlide.id)) {
      setCompletedIds((prev) => {
        const next = new Set(prev);
        next.add(currentSlide.id);
        return next;
      });
    }
  }, [advanceLock.allowed, currentSlide?.id, showSummary, completedIds]);

  // Manage per-slide background audio / narration autostart & lifecycle (respecting startTime, trimStart, trimEnd)
  useEffect(() => {
    const el = slideAudioRef.current;
    setIsAudioPlaying(false);
    setAutoplayBlocked(false);
    if (!el) return;

    el.pause();
    el.currentTime = 0;

    if (showSummary || !currentSlide?.audio || !currentAudioSrc) {
      el.removeAttribute('src');
      el.load();
      return;
    }

    const startDelayMs = Math.max(0, Math.round((currentSlide.audio.startTime ?? 0) * 1000));
    const trimStart = Math.max(0, currentSlide.audio.trimStart ?? 0);

    el.src = currentAudioSrc;
    el.loop = Boolean(currentSlide.audio.loop);
    el.volume = effectiveAudioVolume;

    let delayTimer: number | null = null;
    const startPlayback = () => {
      try {
        el.currentTime = trimStart;
      } catch {
        // ignore seek before metadata load
      }
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            setIsAudioPlaying(true);
            setAutoplayBlocked(false);
          })
          .catch(() => {
            setIsAudioPlaying(false);
            setAutoplayBlocked(true);
          });
      }
    };

    if (currentSlide.audio.autostart) {
      if (startDelayMs > 0) {
        delayTimer = window.setTimeout(startPlayback, startDelayMs);
      } else {
        startPlayback();
      }
    }

    return () => {
      if (delayTimer !== null) window.clearTimeout(delayTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlide?.id, currentAudioSrc, showSummary, replayNonce]);

  // Live volume & mute updates without restarting the track
  useEffect(() => {
    const el = slideAudioRef.current;
    if (!el) return;
    el.volume = effectiveAudioVolume;
  }, [effectiveAudioVolume]);

  // Continuous per-scene background audio / narration across slides in the same scene (yields if slide has its own background music, muteGlobalMusic, or active unmuted video)
  useEffect(() => {
    const el = sceneAudioRef.current;
    if (!el) return;

    if (showSummary || !activeScene?.audio || !sceneAudioSrc) {
      setIsSceneAudioPlaying(false);
      smoothFadeAudioVolume(el, 0, 260, () => {
        el.pause();
        el.currentTime = 0;
        el.removeAttribute('src');
        el.load();
      });
      return;
    }

    if (slideBgMusicSrc || isSlideMusicMuted || hasActiveUnmutedVideo) {
      setIsSceneAudioPlaying(false);
      if (!el.paused) {
        smoothFadeAudioVolume(el, 0, 380, () => el.pause());
      }
      return;
    }

    const startDelayMs = Math.max(0, Math.round((activeScene.audio.startTime ?? 0) * 1000));
    const trimStart = Math.max(0, activeScene.audio.trimStart ?? 0);

    if (el.getAttribute('data-scene-src') !== sceneAudioSrc) {
      el.setAttribute('data-scene-src', sceneAudioSrc);
      el.src = sceneAudioSrc;
      try {
        el.currentTime = trimStart;
      } catch {
        // ignore seek before metadata load
      }
    }
    el.loop = Boolean(activeScene.audio.loop);

    let delayTimer: number | null = null;
    const startScenePlayback = () => {
      if (el.paused) el.volume = 0;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            setIsSceneAudioPlaying(true);
            smoothFadeAudioVolume(el, effectiveSceneAudioVolume, 380);
          })
          .catch(() => setIsSceneAudioPlaying(false));
      }
    };

    if (activeScene.audio.autostart !== false) {
      if (startDelayMs > 0) {
        delayTimer = window.setTimeout(startScenePlayback, startDelayMs);
      } else {
        startScenePlayback();
      }
    }

    return () => {
      if (delayTimer !== null) window.clearTimeout(delayTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeScene?.id,
    activeScene?.audio?.id,
    sceneAudioSrc,
    Boolean(slideBgMusicSrc),
    isSlideMusicMuted,
    hasActiveUnmutedVideo,
    showSummary,
    replayNonce,
  ]);

  useEffect(() => {
    const el = sceneAudioRef.current;
    if (!el || el.paused) return;
    smoothFadeAudioVolume(el, effectiveSceneAudioVolume, 260);
  }, [effectiveSceneAudioVolume]);

  // Per-slide distinct background music (overrides scene and global course music for this slide only)
  useEffect(() => {
    const el = slideBgMusicRef.current;
    if (!el) return;

    if (
      showSummary ||
      isSlideMusicMuted ||
      hasActiveUnmutedVideo ||
      !currentSlide?.backgroundMusic ||
      !slideBgMusicSrc
    ) {
      if (!el.paused) {
        smoothFadeAudioVolume(el, 0, 380, () => {
          el.pause();
          if (!slideBgMusicSrc || showSummary) {
            el.currentTime = 0;
            el.removeAttribute('src');
            el.load();
          }
        });
      } else if (!slideBgMusicSrc || showSummary) {
        el.removeAttribute('src');
        el.load();
      }
      return;
    }

    const trimStart = Math.max(0, currentSlide.backgroundMusic.trimStart ?? 0);
    if (el.getAttribute('data-slide-bg-src') !== `${currentSlide.id}:${slideBgMusicSrc}`) {
      el.setAttribute('data-slide-bg-src', `${currentSlide.id}:${slideBgMusicSrc}`);
      el.src = slideBgMusicSrc;
      try {
        el.currentTime = trimStart;
      } catch {
        // ignore before metadata load
      }
    }
    el.loop = currentSlide.backgroundMusic.loop !== false;

    let cleanupGesture: (() => void) | null = null;
    if (currentSlide.backgroundMusic.autostart !== false) {
      if (el.paused) el.volume = 0;
      const attempt = el.play();
      if (attempt && typeof attempt.then === 'function') {
        attempt
          .then(() => smoothFadeAudioVolume(el, effectiveSlideBgVolume, 380))
          .catch(() => {
            const unlock = () => {
              if (!slideBgMusicRef.current) return;
              slideBgMusicRef.current.volume = 0;
              slideBgMusicRef.current
                .play()
                .then(() => {
                  if (slideBgMusicRef.current) {
                    smoothFadeAudioVolume(slideBgMusicRef.current, effectiveSlideBgVolume, 380);
                  }
                })
                .catch(() => {});
              window.removeEventListener('pointerdown', unlock, true);
              window.removeEventListener('keydown', unlock, true);
            };
            window.addEventListener('pointerdown', unlock, true);
            window.addEventListener('keydown', unlock, true);
            cleanupGesture = () => {
              window.removeEventListener('pointerdown', unlock, true);
              window.removeEventListener('keydown', unlock, true);
            };
          });
      }
    }

    return () => {
      if (cleanupGesture) cleanupGesture();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    currentSlide?.id,
    currentSlide?.backgroundMusic?.id,
    slideBgMusicSrc,
    isSlideMusicMuted,
    hasActiveUnmutedVideo,
    showSummary,
    replayNonce,
  ]);

  useEffect(() => {
    const el = slideBgMusicRef.current;
    if (!el || el.paused) return;
    smoothFadeAudioVolume(el, effectiveSlideBgVolume, 260);
  }, [effectiveSlideBgVolume]);

  // Continuous course-wide background music across ALL slides/scenes (yields smoothly if slide/scene has its own music, muteGlobalMusic, or unmuted video)
  useEffect(() => {
    const el = courseBgMusicRef.current;
    if (!el) return;
    if (showSummary || !course.backgroundMusic || !courseBgMusicSrc) {
      smoothFadeAudioVolume(el, 0, 260, () => {
        el.pause();
        el.removeAttribute('src');
        el.load();
      });
      return;
    }

    const trimStart = Math.max(0, course.backgroundMusic.trimStart ?? 0);
    if (el.getAttribute('data-track-src') !== courseBgMusicSrc) {
      el.setAttribute('data-track-src', courseBgMusicSrc);
      el.src = courseBgMusicSrc;
      try {
        el.currentTime = trimStart;
      } catch {
        // ignore before metadata load
      }
    }
    el.loop = course.backgroundMusic.loop !== false;

    if (slideBgMusicSrc || sceneAudioSrc || isSlideMusicMuted || hasActiveUnmutedVideo) {
      if (!el.paused) {
        smoothFadeAudioVolume(el, 0, 380, () => el.pause());
      }
      return;
    }

    let cleanupGesture: (() => void) | null = null;
    if (course.backgroundMusic.autostart !== false) {
      if (el.paused) el.volume = 0;
      const attempt = el.play();
      if (attempt && typeof attempt.then === 'function') {
        attempt
          .then(() => smoothFadeAudioVolume(el, effectiveCourseBgVolume, 380))
          .catch(() => {
            const unlock = () => {
              if (
                !courseBgMusicRef.current ||
                slideBgMusicSrc ||
                sceneAudioSrc ||
                isSlideMusicMuted ||
                hasActiveUnmutedVideo
              ) {
                return;
              }
              courseBgMusicRef.current.volume = 0;
              courseBgMusicRef.current
                .play()
                .then(() => {
                  if (courseBgMusicRef.current) {
                    smoothFadeAudioVolume(courseBgMusicRef.current, effectiveCourseBgVolume, 380);
                  }
                })
                .catch(() => {});
              window.removeEventListener('pointerdown', unlock, true);
              window.removeEventListener('keydown', unlock, true);
            };
            window.addEventListener('pointerdown', unlock, true);
            window.addEventListener('keydown', unlock, true);
            cleanupGesture = () => {
              window.removeEventListener('pointerdown', unlock, true);
              window.removeEventListener('keydown', unlock, true);
            };
          });
      }
    }

    return () => {
      if (cleanupGesture) cleanupGesture();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    course.backgroundMusic?.id,
    courseBgMusicSrc,
    Boolean(slideBgMusicSrc),
    Boolean(sceneAudioSrc),
    isSlideMusicMuted,
    hasActiveUnmutedVideo,
    showSummary,
  ]);

  useEffect(() => {
    const el = courseBgMusicRef.current;
    if (!el || el.paused) return;
    smoothFadeAudioVolume(el, effectiveCourseBgVolume, 260);
  }, [effectiveCourseBgVolume]);

  useEffect(() => {
    const bgEl = courseBgMusicRef.current;
    const scEl = sceneAudioRef.current;
    const slBgEl = slideBgMusicRef.current;
    return () => {
      if (bgEl) bgEl.pause();
      if (scEl) scEl.pause();
      if (slBgEl) slBgEl.pause();
    };
  }, []);

  const handleToggleSceneAudio = () => {
    const el = sceneAudioRef.current;
    if (!el || !sceneAudioSrc) return;
    if (isSceneAudioPlaying) {
      el.pause();
      setIsSceneAudioPlaying(false);
    } else {
      const trimStart = Math.max(0, activeScene?.audio?.trimStart ?? 0);
      const trimEnd =
        activeScene?.audio?.trimEnd ??
        (Number.isFinite(el.duration) && el.duration > 0
          ? el.duration
          : activeScene?.audio?.durationSeconds ?? 999);
      if (el.currentTime < trimStart || el.currentTime >= trimEnd - 0.05) {
        try {
          el.currentTime = trimStart;
        } catch {
          // ignore
        }
      }
      el.volume = effectiveSceneAudioVolume;
      el.play()
        .then(() => setIsSceneAudioPlaying(true))
        .catch(() => setIsSceneAudioPlaying(false));
    }
  };

  const handleToggleSlideAudio = () => {
    const el = slideAudioRef.current;
    if (!el || !currentAudioSrc) return;
    if (isAudioPlaying) {
      el.pause();
      setIsAudioPlaying(false);
    } else {
      const trimStart = Math.max(0, currentSlide?.audio?.trimStart ?? 0);
      const trimEnd =
        currentSlide?.audio?.trimEnd ??
        (Number.isFinite(el.duration) && el.duration > 0
          ? el.duration
          : currentSlide?.audio?.durationSeconds ?? 999);
      if (el.currentTime < trimStart || el.currentTime >= trimEnd - 0.05) {
        try {
          el.currentTime = trimStart;
        } catch {
          // ignore
        }
      }
      el.volume = effectiveAudioVolume;
      el.play()
        .then(() => {
          setIsAudioPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch(() => setAutoplayBlocked(true));
    }
  };

  // Spacebar shortcut inside Preview Player to Play/Pause narration audio (capture phase to prevent double-toggle)
  useEffect(() => {
    const onPreviewKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (showSummary) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      if (tag === 'BUTTON' || tag === 'A') {
        target?.blur();
      }
      if (currentAudioSrc) {
        handleToggleSlideAudio();
      }
    };
    window.addEventListener('keydown', onPreviewKeyDown, true);
    return () => window.removeEventListener('keydown', onPreviewKeyDown, true);
  });

  const goToSlideIndex = (idx: number) => {
    if (idx < 0 || idx >= course.slides.length) return;
    setCurrentIndex(idx);
    setActiveLayerId(null);
    setOpenMarkerId(null);
    setShowSummary(false);
  };

  const executeTriggers = (
    triggers: SlideTrigger[],
    varsSnapshot: Record<string, string | number | boolean>
  ) => {
    let workingVars = { ...varsSnapshot };
    let varsChanged = false;

    for (const trg of triggers) {
      if (!evaluateTriggerCondition(trg.condition, workingVars)) continue;

      if (trg.action === 'play-sfx') {
        const sfxToPlay = trg.sfxId || trg.targetId;
        if (!masterMuted && sfxToPlay) {
          playSoundEffect(sfxToPlay, (trg.sfxVolume ?? 0.8) * masterVolume);
        }
        continue;
      }

      if (!masterMuted && trg.sfxId) {
        playSoundEffect(trg.sfxId, (trg.sfxVolume ?? 0.8) * masterVolume);
      }

      if (trg.action === 'jump-slide' && trg.targetId) {
        const idx = course.slides.findIndex((s) => s.id === trg.targetId);
        if (idx >= 0) goToSlideIndex(idx);
      } else if (trg.action === 'jump-scene' && trg.targetId) {
        const idx = course.slides.findIndex((s) => s.sceneId === trg.targetId);
        if (idx >= 0) goToSlideIndex(idx);
      } else if (trg.action === 'next-slide') {
        if (advanceLock.allowed) goToSlideIndex(currentIndex + 1);
      } else if (trg.action === 'prev-slide') {
        goToSlideIndex(currentIndex - 1);
      } else if (trg.action === 'show-layer' && trg.targetId) {
        setActiveLayerId(trg.targetId);
      } else if (trg.action === 'hide-layer') {
        setActiveLayerId(null);
      } else if (trg.action === 'change-state' && trg.targetId && trg.targetState) {
        setElementStates((prev) => ({ ...prev, [trg.targetId!]: trg.targetState! }));
      } else if (trg.action === 'set-variable' && trg.targetId) {
        workingVars[trg.targetId] = applyVariableOperation(
          workingVars[trg.targetId],
          trg.variableOp ?? 'set',
          trg.value ?? ''
        );
        varsChanged = true;
      } else if (trg.action === 'complete-course') {
        setShowSummary(true);
      }
    }

    if (varsChanged) {
      setRuntimeVars(workingVars);
    }
  };

  const handleElementClick = (el: CanvasElement) => {
    if (!currentSlide) return;
    if (elementStates[el.id] === 'disabled') return;

    // Pause active emphasis animation when user clicks the element
    if (el.animation.emphasis && el.animation.emphasis !== 'none') {
      setClickedEmphasisIds((prev) => {
        if (prev.has(el.id)) return prev;
        const next = new Set(prev);
        next.add(el.id);
        return next;
      });
    }

    // Play per-object on-click sound effect (100 SFX library)
    if (
      !masterMuted &&
      el.soundEffect?.sfxId &&
      (el.soundEffect.trigger === 'on-click' || el.soundEffect.trigger === 'both')
    ) {
      playSoundEffect(el.soundEffect.sfxId, el.soundEffect.volume ?? 0.75);
    }

    if (el.type === 'marker') {
      setVisitedMarkerIds((prev) => {
        const next = new Set(prev);
        next.add(el.id);
        return next;
      });
      setOpenMarkerId((prev) => (prev === el.id ? null : el.id));
    }

    if (el.type === 'hotspot' && el.hotspotClickRipple !== false) {
      setHotspotRippleId(el.id);
      window.setTimeout(() => {
        setHotspotRippleId((prev) => (prev === el.id ? null : prev));
      }, 450);
    }

    if (el.stateColors?.visited) {
      setElementStates((prev) => ({ ...prev, [el.id]: 'visited' }));
    }

    const triggers = evaluateTriggersForElement(currentSlide.triggers, el.id, 'click');
    if (triggers.length === 0) return;

    if (el.type === 'image' || el.type === 'button' || el.type === 'shape') {
      setPressedElementId(el.id);
      window.setTimeout(() => {
        setPressedElementId((prev) => (prev === el.id ? null : prev));
      }, 220);
    }

    emitProgress('interacted', el.name, visitedIds, quizResults);
    executeTriggers(triggers, runtimeVars);
  };

  const handleVariableInput = (
    el: CanvasElement,
    varName: string,
    nextVal: string | number | boolean
  ) => {
    const nextVars = { ...runtimeVars, [varName]: nextVal };
    setRuntimeVars(nextVars);
    if (!currentSlide) return;
    const triggers = evaluateTriggersForElement(currentSlide.triggers, el.id, 'variable-change');
    if (triggers.length > 0) {
      executeTriggers(triggers, nextVars);
    }
  };

  const isSlideQuizLocked = (slide: Slide | undefined): boolean => {
    if (!slide?.quiz) return false;
    if (slide.quiz.quizType === 'poll') {
      return Boolean(pollVoted[slide.id]);
    }
    const maxAttempts = Math.max(1, slide.quiz.attemptsAllowed || 1);
    const used = quizAttempts[slide.id] ?? 0;
    const prev = quizResults[slide.id];
    return Boolean((prev && !prev.isPoll && prev.isCorrect) || used >= maxAttempts);
  };

  const handleAssignDragDrop = (dragOptionId: string, targetLabel: string) => {
    if (!currentSlide || isSlideQuizLocked(currentSlide)) return;
    const opts = currentSlide.quiz?.options ?? [];
    const uniqueZoneCount = new Set(
      opts.map((o) => (o.dropZone || o.matchTarget || `Target ${o.id}`).trim())
    ).size;
    const isOneToOne = uniqueZoneCount >= opts.length;
    setDragDropAnswers((prev) => {
      const currentMap = { ...(prev[currentSlide.id] ?? {}) };
      if (isOneToOne) {
        for (const [k, v] of Object.entries(currentMap)) {
          if (v === targetLabel) delete currentMap[k];
        }
      }
      currentMap[dragOptionId] = targetLabel;
      return { ...prev, [currentSlide.id]: currentMap };
    });
    setSelectedDragItemId(null);
    setDragOverTarget(null);
  };

  const handleRemoveDragDrop = (dragOptionId: string) => {
    if (!currentSlide || isSlideQuizLocked(currentSlide)) return;
    setDragDropAnswers((prev) => {
      const currentMap = { ...(prev[currentSlide.id] ?? {}) };
      delete currentMap[dragOptionId];
      return { ...prev, [currentSlide.id]: currentMap };
    });
  };

  const getPollStorageKey = (slideId: string) => `artikulasi_poll_${course.id}_${slideId}`;

  const getPollCountsForSlide = (slide: Slide): Record<string, number> => {
    const base: Record<string, number> = {};
    (slide.quiz?.options ?? []).forEach((opt) => {
      base[opt.id] = opt.initialVotes ?? 0;
    });
    if (pollTallies[slide.id]) {
      return { ...base, ...pollTallies[slide.id] };
    }
    try {
      const saved = window.localStorage.getItem(getPollStorageKey(slide.id));
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return { ...base, ...parsed };
        }
      }
    } catch {
      // ignore storage errors
    }
    return base;
  };

  const handleSubmitQuiz = () => {
    if (!currentSlide?.quiz) return;
    const q = currentSlide.quiz;
    if (q.quizType !== 'poll' && isSlideQuizLocked(currentSlide)) {
      return;
    }
    const seqOrder =
      sequenceAnswers[currentSlide.id] ?? getInitialSequenceOrder(q.options);
    const chosenMulti = multiSelections[currentSlide.id] ?? [];
    const numericVal =
      numericAnswers[currentSlide.id] ?? (q.scaleMin ?? 1);

    const result = gradeQuizQuestion(q, {
      selectedOptionId: quizSelections[currentSlide.id],
      selectedOptionIds:
        q.quizType === 'poll'
          ? q.pollAllowMultiple
            ? chosenMulti
            : quizSelections[currentSlide.id]
            ? [quizSelections[currentSlide.id]]
            : []
          : chosenMulti,
      matchingPairs: matchingAnswers[currentSlide.id],
      dragDropPlacements: dragDropAnswers[currentSlide.id],
      sequenceOrder: seqOrder,
      textAnswer: textAnswers[currentSlide.id],
      numericValue: numericVal,
    });

    if (q.quizType === 'poll') {
      const votedIds = q.pollAllowMultiple
        ? chosenMulti
        : quizSelections[currentSlide.id]
        ? [quizSelections[currentSlide.id]]
        : [];
      if (votedIds.length === 0) {
        setQuizResults((prev) => ({ ...prev, [currentSlide.id]: result }));
        return;
      }
      if (!pollVoted[currentSlide.id]) {
        const prevCounts = getPollCountsForSlide(currentSlide);
        const nextCounts = { ...prevCounts };
        votedIds.forEach((id) => {
          nextCounts[id] = (nextCounts[id] ?? 0) + 1;
        });
        setPollTallies((prev) => ({ ...prev, [currentSlide.id]: nextCounts }));
        setPollVoted((prev) => ({ ...prev, [currentSlide.id]: true }));
        try {
          window.localStorage.setItem(
            getPollStorageKey(currentSlide.id),
            JSON.stringify(nextCounts)
          );
        } catch {
          // ignore storage quota errors
        }
      }
      const nextResults = { ...quizResults, [currentSlide.id]: result };
      setQuizResults(nextResults);
      emitProgress('interacted', currentSlide.title, visitedIds, nextResults, {
        success: true,
      });
    } else {
      const nextAttempts = (quizAttempts[currentSlide.id] ?? 0) + 1;
      setQuizAttempts((prev) => ({ ...prev, [currentSlide.id]: nextAttempts }));
      const nextResults = { ...quizResults, [currentSlide.id]: result };
      setQuizResults(nextResults);
      emitProgress('answered', currentSlide.title, visitedIds, nextResults, {
        score: Math.round((result.earnedPoints / Math.max(1, result.maxPoints)) * 100),
        success: result.isCorrect,
      });
    }

    const quizTriggers = (currentSlide.triggers ?? []).filter((t) => t.event === 'quiz-submit');
    if (quizTriggers.length > 0) {
      executeTriggers(quizTriggers, runtimeVars);
    }
  };

  const handleFinishCourse = () => {
    const score = calculateCourseScore(
      course.slides,
      quizResults,
      course.settings.passingScore
    );
    emitProgress(
      score.passed ? 'passed' : 'completed',
      course.title,
      visitedIds,
      quizResults,
      { score: score.percentage, success: score.passed }
    );
    setShowSummary(true);
  };

  keyNavRef.current = {
    currentIndex,
    total: course.slides.length,
    isSingleSlide: isSingleSlideMode,
    showSummary,
    advanceAllowed: advanceLock.allowed,
    allowArrowKeys: !isChromeless || bottomDockDecision.allowArrowKeys,
    goToSlide: goToSlideIndex,
    finish: handleFinishCourse,
  };

  const scoreSummary = calculateCourseScore(
    course.slides,
    quizResults,
    course.settings.passingScore
  );

  const deviceSpec = DEVICE_SPECS[viewport];
  const stageScale = (() => {
    if (embedded) {
      return computeSymmetricStageScale(containerSize.width, containerSize.height, {
        paddingX: 28,
        paddingY: 20,
      });
    }
    if (viewport === 'desktop') {
      return isChromeless
        ? Math.max(0.2, Math.min(windowSize.width / 960, windowSize.height / 540))
        : Math.max(0.4, Math.min((windowSize.width - 288) / 960, (windowSize.height - 152) / 540));
    }
    const availW = Math.max(280, windowSize.width - 72);
    const availH = Math.max(260, windowSize.height - (isChromeless ? 128 : 185));
    const bezelW = Math.min(deviceSpec.frameW, availW);
    const bezelH = Math.min(deviceSpec.frameH, availH);
    const innerW = Math.max(220, bezelW - 24);
    const innerH = Math.max(160, bezelH - 64);
    return Math.max(0.24, Math.min(innerW / 960, innerH / 540));
  })();

  // Live drag support for Marker info pop-up cards in Preview
  useEffect(() => {
    if (!draggingMarker) return;
    const handleMove = (e: PointerEvent) => {
      const dx = (e.clientX - draggingMarker.startClientX) / Math.max(0.15, stageScale);
      const dy = (e.clientY - draggingMarker.startClientY) / Math.max(0.15, stageScale);
      setMarkerPopupPositions((prev) => ({
        ...prev,
        [draggingMarker.id]: {
          x: Math.max(-520, Math.min(520, Math.round(draggingMarker.origX + dx))),
          y: Math.max(-380, Math.min(380, Math.round(draggingMarker.origY + dy))),
        },
      }));
    };
    const handleUp = () => setDraggingMarker(null);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [draggingMarker, stageScale]);

  if (!currentSlide) return null;

  const baseLayer =
    currentSlide.layers.find((l) => l.kind === 'base') ?? currentSlide.layers[0];
  const overlayLayer = activeLayerId
    ? currentSlide.layers.find((l) => l.id === activeLayerId) ?? null
    : null;

  const layerCaptionsList = overlayLayer?.audio?.captions ?? [];
  const useLayerCaptions = Boolean(overlayLayer && layerCaptionsList.length > 0);
  const captionsList = useLayerCaptions
    ? layerCaptionsList
    : currentSlide.audio?.captions ?? [];
  const captionClock = useLayerCaptions
    ? isLayerAudioPlaying
      ? layerAudioTimeSec
      : slideElapsedSec
    : isAudioPlaying
    ? audioTimeSec
    : slideElapsedSec;
  const activeCaptionCue =
    showCaptions && captionsList.length > 0
      ? getActiveCaptionCue(captionsList, captionClock)
      : null;
  const activeCaptionAnim =
    (useLayerCaptions
      ? overlayLayer?.audio?.captionAnimation
      : currentSlide.audio?.captionAnimation) ?? 'karaoke-pop';
  const activeCaptionStyleClass = resolveCaptionVisualStyleClass(
    useLayerCaptions ? overlayLayer?.audio?.captionStyle : currentSlide.audio?.captionStyle
  );

  const renderPlayElement = (el: CanvasElement) => {
    const activeState = elementStates[el.id] ?? el.activeState ?? 'normal';
    if (el.hidden || activeState === 'hidden') return null;

    const slideTotalSec = currentSlide.duration || 10;
    const effectiveStartSec = Math.max(
      el.startTime || 0,
      Number(((el.animation.delayMs || 0) / 1000).toFixed(2))
    );
    const exitType = el.animation.exit && el.animation.exit !== 'none' ? el.animation.exit : null;
    const exitDurMs = el.animation.exitDurationMs ?? 420;
    const exitDurSec = exitDurMs / 1000;
    const elementEndSec = effectiveStartSec + (el.duration || 0);
    const hasCustomEarlyExit =
      el.duration > 0 &&
      (elementEndSec < slideTotalSec - 0.25 || Boolean(exitType));
    if (hasCustomEarlyExit && slideElapsedSec >= elementEndSec) {
      return null;
    }
    const isExitingNow =
      Boolean(exitType) &&
      el.duration > 0 &&
      slideElapsedSec >= Math.max(effectiveStartSec + 0.15, elementEndSec - exitDurSec);

    const animClass = isExitingNow && exitType
      ? `exit-${exitType}`
      : el.animation.entrance !== 'none'
      ? `anim-${el.animation.entrance}`
      : '';
    const hasEmphasis = Boolean(
      !isExitingNow &&
        !clickedEmphasisIds.has(el.id) &&
        el.animation.emphasis &&
        el.animation.emphasis !== 'none'
    );
    const emphasisClass = hasEmphasis ? `emph-${el.animation.emphasis}` : '';
    const isDisabled = activeState === 'disabled';
    const hasClickSfx =
      Boolean(el.soundEffect?.sfxId) &&
      (el.soundEffect?.trigger === 'on-click' || el.soundEffect?.trigger === 'both');
    const isClickable =
      !isDisabled &&
      el.type !== 'video' &&
      (el.type === 'button' ||
        el.type === 'hotspot' ||
        el.type === 'marker' ||
        hasClickSfx ||
        currentSlide.triggers.some((t) => t.sourceElementId === el.id));
    const canClickToPauseEmphasis = !isDisabled && el.type !== 'video' && hasEmphasis;

    const safeImg = el.type === 'image' ? sanitizeSafeImageSrc(el.src) : '';
    const safeVideo = el.type === 'video' ? sanitizeSafeVideoSrc(el.src) : '';
    const resolvedBg =
      (activeState !== 'normal' && el.stateColors?.[activeState]) || el.bgColor || 'transparent';
    const resolvedText = interpolateVariables(el.text, runtimeVars);

    if (el.type === 'audio') {
      return null;
    }

    if (el.type === 'slider') {
      const varName = el.variableName || 'tingkatRisiko';
      const min = el.sliderMin ?? 0;
      const max = el.sliderMax ?? 100;
      const step = el.sliderStep ?? 5;
      const currentNum = Number(runtimeVars[varName] ?? min);
      const safeNum = Number.isNaN(currentNum) ? min : currentNum;
      const unit = el.sliderUnit ?? '%';
      const trackColor = el.sliderTrackColor || '#0078B8';
      const ratio = max > min ? (safeNum - min) / (max - min) : 0;
      const zoneLabel =
        ratio < 0.34
          ? el.sliderLowLabel || 'Rendah'
          : ratio < 0.67
          ? el.sliderMidLabel || 'Sedang'
          : el.sliderHighLabel || 'Tinggi';
      const zoneTone =
        ratio < 0.34
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
          : ratio < 0.67
          ? 'bg-amber-50 text-amber-700 border-amber-200'
          : 'bg-rose-50 text-rose-700 border-rose-200';

      return (
        <div
          key={`${currentSlide.id}-${el.id}`}
          className={`absolute ${animClass}`}
          style={{
            left: el.x,
            top: el.y,
            width: el.width,
            height: el.height,
            opacity: isDisabled ? 0.5 : el.opacity ?? 1,
          }}
        >
          <div
            className="w-full h-full px-3.5 py-2 flex flex-col justify-center gap-1.5 shadow-sm"
            style={{
              backgroundColor: el.bgColor || '#FFFFFF',
              border: `1.5px solid ${el.borderColor || '#CBD5E1'}`,
              borderRadius: el.borderRadius ?? 12,
              color: el.textColor || '#0F172A',
            }}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="truncate">{resolvedText || el.name}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${zoneTone}`}>
                  {zoneLabel}
                </span>
                <span
                  className="font-mono font-bold text-xs tabular-nums"
                  style={{ color: trackColor }}
                >
                  {safeNum}
                  {unit}
                </span>
              </div>
            </div>
            <input
              type="range"
              aria-label={el.name}
              disabled={isDisabled}
              min={min}
              max={max}
              step={step}
              value={safeNum}
              onChange={(e) => handleVariableInput(el, varName, Number(e.target.value))}
              className="w-full cursor-pointer"
              style={{ accentColor: trackColor }}
            />
            <div className="flex items-center justify-between text-[9.5px] font-medium text-slate-400">
              <span>{el.sliderLowLabel || min}</span>
              <span>{el.sliderMidLabel || Math.round((min + max) / 2)}</span>
              <span>{el.sliderHighLabel || max}</span>
            </div>
          </div>
        </div>
      );
    }

    if (el.type === 'input-field') {
      const varName = el.variableName || 'namaPeserta';
      const currentVal = String(runtimeVars[varName] ?? '');
      const expected = el.inputExpectedAnswer?.trim();
      const checkStatus = inputChecks[el.id] ?? null;
      const runCheck = () => {
        if (!expected) return;
        const ok = currentVal.trim().toLowerCase() === expected.toLowerCase();
        setInputChecks((prev) => ({ ...prev, [el.id]: ok ? 'correct' : 'incorrect' }));
        playSoundEffect(ok ? 'correct-chime' : 'wrong-buzz');
      };
      return (
        <div
          key={`${currentSlide.id}-${el.id}`}
          className={`absolute ${animClass}`}
          style={{
            left: el.x,
            top: el.y,
            width: el.width,
            height: el.height,
            opacity: isDisabled ? 0.5 : el.opacity ?? 1,
          }}
        >
          <div
            className="w-full h-full px-3 py-1.5 flex flex-col justify-center gap-1 shadow-xs"
            style={{
              backgroundColor: el.bgColor || '#FFFFFF',
              color: el.textColor || '#0F172A',
              border: `1.5px solid ${
                checkStatus === 'correct'
                  ? '#10B981'
                  : checkStatus === 'incorrect'
                  ? '#EF4444'
                  : el.borderColor || '#94A3B8'
              }`,
              borderRadius: el.borderRadius ?? 10,
            }}
          >
            {el.inputLabel && (
              <div className="text-[10.5px] font-bold text-slate-600 truncate">
                {interpolateVariables(el.inputLabel, runtimeVars)}
              </div>
            )}
            <div className="flex items-center gap-1.5 flex-1 min-h-0">
              <input
                type="text"
                aria-label={el.name}
                disabled={isDisabled}
                value={currentVal}
                onChange={(e) => {
                  handleVariableInput(el, varName, e.target.value);
                  if (checkStatus) {
                    setInputChecks((prev) => ({ ...prev, [el.id]: null }));
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && expected) runCheck();
                }}
                placeholder={el.placeholder || 'Ketik jawaban Anda...'}
                className="flex-1 min-w-0 h-full bg-transparent text-sm focus:outline-none"
                style={{ color: el.textColor || '#0F172A' }}
              />
              {expected && (
                <button
                  type="button"
                  onClick={runCheck}
                  className="px-2.5 py-1 rounded-md bg-[#0078B8] hover:bg-[#006299] text-white text-[11px] font-bold shrink-0 transition-colors"
                >
                  Cek
                </button>
              )}
            </div>
            {checkStatus && (
              <div
                className={`text-[10.5px] font-bold truncate ${
                  checkStatus === 'correct' ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {checkStatus === 'correct'
                  ? el.inputFeedbackCorrect || 'Tepat sekali! Jawaban benar.'
                  : el.inputFeedbackIncorrect || 'Belum tepat, coba periksa kembali.'}
              </div>
            )}
          </div>
        </div>
      );
    }

    const hasTriggerPress = shouldShowTriggerPressEffect(
      el,
      currentSlide.triggers,
      isDisabled
    );
    const isPressedNow = pressedElementId === el.id;
    const isInvisibleHotspot = el.type === 'hotspot' && el.hotspotInvisible !== false;
    const hideCursorForHotspot = el.type === 'hotspot' && el.hotspotShowHandCursor === false;

    return (
      <div
        key={`${currentSlide.id}-${el.id}-${replayNonce}`}
        onClick={
          isClickable || canClickToPauseEmphasis ? () => handleElementClick(el) : undefined
        }
        onMouseEnter={
          el.type === 'marker' && el.markerTrigger === 'hover'
            ? () => {
                setOpenMarkerId(el.id);
                setVisitedMarkerIds((prev) => {
                  if (prev.has(el.id)) return prev;
                  const next = new Set(prev);
                  next.add(el.id);
                  return next;
                });
              }
            : undefined
        }
        role={isClickable ? 'button' : undefined}
        tabIndex={(() => {
          const idx = currentSlide.focusOrder?.indexOf(el.id) ?? -1;
          if (idx >= 0) return idx + 1;
          return isClickable ? 0 : undefined;
        })()}
        onKeyDown={
          isClickable
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') handleElementClick(el);
              }
            : undefined
        }
        className={`absolute ${
          animClass ||
          (Math.max(el.animation.delayMs || 0, Math.round((el.startTime || 0) * 1000)) > 0
            ? 'anim-fade'
            : '')
        } ${
          openMarkerId === el.id ? 'z-50' : el.type === 'marker' ? 'z-20' : 'z-10'
        } ${
          isInvisibleHotspot
            ? hideCursorForHotspot
              ? ''
              : 'cursor-pointer'
            : hasTriggerPress
            ? 'cursor-pointer'
            : isClickable
            ? `${hideCursorForHotspot ? '' : 'cursor-pointer'} hover:brightness-105 active:scale-[0.98] transition-transform`
            : ''
        } ${isDisabled ? 'opacity-45 pointer-events-none' : ''}`}
        style={
          {
            left: el.x,
            top: el.y,
            width: el.width,
            height: el.height,
            '--anim-dur': `${
              !animClass &&
              Math.max(el.animation.delayMs || 0, Math.round((el.startTime || 0) * 1000)) > 0
                ? 150
                : el.animation.durationMs
            }ms`,
            '--anim-delay': isExitingNow
              ? '0ms'
              : `${Math.max(
                  el.animation.delayMs || 0,
                  Math.round((el.startTime || 0) * 1000)
                )}ms`,
            '--anim-ease': getEasingCss(el.animation.easing),
            '--exit-dur': `${exitDurMs}ms`,
            '--exit-delay': '0ms',
          } as React.CSSProperties
        }
      >
        <div
          className="w-full h-full"
          ref={(node) => {
            if (!node || !hasActiveMotionPath(el.motionPath) || !el.motionPath) return;
            const runKey = `${currentSlide.id}-${el.id}-${replayNonce}`;
            if (node.dataset.mpRan === runKey) return;
            node.dataset.mpRan = runKey;
            const keyframes = buildMotionPathKeyframes(el.motionPath, 28);
            const startDelay =
              Math.max(el.animation.delayMs || 0, Math.round((el.startTime || 0) * 1000)) +
              Math.max(0, el.motionPath.delayMs || 0);
            try {
              node.animate(keyframes, {
                duration: Math.max(250, el.motionPath.durationMs || 1800),
                delay: startDelay,
                iterations: el.motionPath.repeat ? Infinity : 1,
                direction: el.motionPath.autoReverse ? 'alternate' : 'normal',
                fill: 'both',
                easing: 'linear',
              });
            } catch {
              // ignore WAAPI fallback in non-browser tests
            }
          }}
        >
        <div
          className="w-full h-full"
          style={{
            opacity: el.opacity ?? 1,
            transform: buildElementTransformCss(el),
          }}
        >
        <div className={`w-full h-full ${emphasisClass}`}>
        <div
          data-trigger-press={hasTriggerPress ? 'true' : undefined}
          className={`w-full h-full ${
            hasTriggerPress
              ? `trigger-tactile-press ${isPressedNow ? 'is-pressed' : ''}`
              : ''
          }`}
        >
          {el.type === 'character' ? (
            <img
              src={buildCharacterSvgDataUrl(
                el.characterId ?? 'nadia',
                el.characterExpression ?? 'happy',
                el.characterPose ?? 'standing'
              )}
              alt={el.name}
              className="w-full h-full object-contain drop-shadow-md select-none"
            />
          ) : el.type === 'video' ? (
            safeVideo ? (
              <PreviewVideoElement
                el={el}
                src={safeVideo}
                masterMuted={masterMuted}
                masterVolume={masterVolume}
              />
            ) : (
              <div
                className="w-full h-full bg-slate-900 border border-slate-700 text-slate-300 flex flex-col items-center justify-center gap-2 p-4 text-center"
                style={{ borderRadius: el.borderRadius ?? 10 }}
              >
                <VideoIcon className="w-9 h-9 text-sky-400" />
                <span className="text-xs font-semibold text-white">{el.name}</span>
                <span className="text-[11px] text-slate-400">
                  Belum ada file video MP4/WebM terpasang
                </span>
              </div>
            )
          ) : el.type === 'image' ? (
            safeImg ? (
              <div
                className="relative w-full h-full overflow-hidden"
                style={getImageMaskContainerStyle(
                  el,
                  resolveElementShadowCss(el.shadow, el.bgColor || el.borderColor)
                )}
              >
                <img
                  src={safeImg}
                  alt={el.alt || el.name}
                  referrerPolicy="no-referrer"
                  className="block"
                  style={getImageCropImgStyle(el)}
                />
              </div>
            ) : null
          ) : el.type === 'marker' ? (
            (() => {
              const iconOpt = getMarkerIconOption(el.markerIcon);
              const pulseStyle = el.markerPulse ?? 'pulse';
              const pulseClass =
                pulseStyle === 'ripple'
                  ? 'anim-marker-ripple'
                  : pulseStyle === 'pulse'
                  ? 'anim-pulse-hotspot'
                  : '';
              const isVisited =
                visitedMarkerIds.has(el.id) && el.markerShowVisited !== false;
              const markerTheme = getMarkerCardClasses(el.markerCardTheme);
              const safeMarkerMedia = el.markerMediaSrc
                ? sanitizeSafeImageSrc(el.markerMediaSrc)
                : '';
              const hasMarkerAudio = Boolean(
                el.markerAudioSrc && sanitizeSafeAudioSrc(el.markerAudioSrc)
              );
              return (
                <div className="w-full h-full relative flex items-center justify-center">
                  <div
                    className={`w-full h-full rounded-full border-2 border-white shadow-md flex items-center justify-center font-bold relative ${pulseClass}`}
                    style={{
                      backgroundColor: resolvedBg === 'transparent' ? '#0284C7' : resolvedBg,
                      color: el.textColor || '#FFFFFF',
                      fontSize: el.fontSize ?? 16,
                    }}
                  >
                    {iconOpt.id === 'number' ? (
                      <span>{el.text || '1'}</span>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-[52%] h-[52%]"
                        dangerouslySetInnerHTML={{ __html: iconOpt.svgInner }}
                      />
                    )}
                    {isVisited && (
                      <span
                        title="Sudah dibuka"
                        className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-white border border-white flex items-center justify-center text-[9px] font-bold shadow-xs"
                      >
                        ✓
                      </span>
                    )}
                  </div>
                  {openMarkerId === el.id && (() => {
                    const smartPos = computeSmartMarkerPopupOffset(el, 288);
                    const pos = markerPopupPositions[el.id] ?? { x: smartPos.left, y: smartPos.top };
                    return (
                      <div
                        data-preview-marker-popup="true"
                        onClick={(e) => e.stopPropagation()}
                        style={{ left: pos.x, top: pos.y }}
                        className={`absolute w-72 rounded-xl text-left z-50 overflow-hidden ${markerTheme.cardClass}`}
                      >
                        <div
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setDraggingMarker({
                              id: el.id,
                              startClientX: e.clientX,
                              startClientY: e.clientY,
                              origX: pos.x,
                              origY: pos.y,
                            });
                          }}
                          title="Tarik untuk menggeser kotak info"
                          className={`px-3.5 py-2 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none ${markerTheme.headerClass}`}
                        >
                          <h3 className={`font-display font-bold text-xs truncate ${markerTheme.titleClass}`}>
                            {interpolateVariables(el.markerTitle || el.name, runtimeVars)}
                          </h3>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] font-mono opacity-60">⋮⋮</span>
                            <button
                              type="button"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={() => setOpenMarkerId(null)}
                              aria-label="Tutup marker"
                              className={`text-xs font-bold ${markerTheme.closeClass}`}
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                        {safeMarkerMedia && (
                          <img
                            src={safeMarkerMedia}
                            alt={el.markerTitle || el.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-28 object-cover border-b border-black/10"
                          />
                        )}
                        <div className="p-3.5 space-y-2.5">
                          <p className={`text-xs leading-relaxed whitespace-pre-wrap ${markerTheme.bodyClass}`}>
                            {interpolateVariables(
                              el.markerBody || 'Informasi interaktif.',
                              runtimeVars
                            )}
                          </p>
                          {hasMarkerAudio && (
                            <button
                              type="button"
                              onClick={() => {
                                const a = markerAudioRef.current;
                                if (!a) return;
                                if (a.paused) {
                                  a.play()
                                    .then(() => setIsMarkerAudioPlaying(true))
                                    .catch(() => {});
                                } else {
                                  a.pause();
                                  setIsMarkerAudioPlaying(false);
                                }
                              }}
                              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition-colors"
                            >
                              {isMarkerAudioPlaying ? (
                                <Pause className="w-3 h-3" />
                              ) : (
                                <Play className="w-3 h-3" />
                              )}
                              <span className="truncate">
                                {isMarkerAudioPlaying
                                  ? 'Jeda Audio'
                                  : el.markerAudioName || 'Putar Audio'}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              );
            })()
          ) : el.type === 'hotspot' ? (
            (() => {
              const hsInvisible = el.hotspotInvisible !== false;
              const hsShape = el.hotspotShape ?? 'rect';
              const hsStyle = el.hotspotStyle ?? 'radar-cyan';
              const hsPalette =
                hsStyle === 'glow-emerald'
                  ? { ring: '#10B981', glow: 'rgba(16,185,129,0.28)', core: '#059669' }
                  : hsStyle === 'pulse-amber'
                  ? { ring: '#F59E0B', glow: 'rgba(245,158,11,0.28)', core: '#D97706' }
                  : hsStyle === 'ring-violet'
                  ? { ring: '#8B5CF6', glow: 'rgba(139,92,246,0.28)', core: '#7C3AED' }
                  : { ring: '#06B6D4', glow: 'rgba(6,182,212,0.28)', core: '#0284C7' };
              const shapeRadius =
                hsShape === 'oval' || hsShape === 'pin'
                  ? '9999px'
                  : `${el.borderRadius ?? 12}px`;
              const showRipple = hotspotRippleId === el.id;
              return (
                <div
                  title={el.hotspotTooltip || undefined}
                  className="group relative w-full h-full flex items-center justify-center transition-all"
                  style={{
                    background: hsInvisible
                      ? 'transparent'
                      : `radial-gradient(circle at center, ${hsPalette.glow} 0%, rgba(255,255,255,0.06) 72%)`,
                    border: hsInvisible ? 'none' : `2px solid ${hsPalette.ring}`,
                    boxShadow: hsInvisible
                      ? undefined
                      : `0 0 18px ${hsPalette.glow}, inset 0 0 14px ${hsPalette.glow}`,
                    color: el.textColor || '#FFFFFF',
                    borderRadius: shapeRadius,
                    fontSize: el.fontSize ?? 14,
                    fontWeight: el.fontWeight ?? 'bold',
                  }}
                >
                  {!hsInvisible && (
                    <span
                      className="relative flex items-center justify-center w-7 h-7 rounded-full shadow-md"
                      style={{
                        background: `linear-gradient(135deg, ${hsPalette.ring}, ${hsPalette.core})`,
                      }}
                    >
                      <span
                        className="absolute inset-0 rounded-full animate-ping opacity-45"
                        style={{ backgroundColor: hsPalette.ring }}
                      />
                      <span className="relative text-white text-xs font-extrabold leading-none">
                        {resolvedText || '+'}
                      </span>
                    </span>
                  )}
                  {showRipple && (
                    <span
                      style={{ borderRadius: shapeRadius, borderColor: hsPalette.ring }}
                      className="pointer-events-none absolute inset-0 border-2 bg-sky-400/20 anim-hotspot-click-ripple"
                    />
                  )}
                  {el.hotspotTooltip && (
                    <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-slate-900/90 text-white text-[11px] font-medium whitespace-nowrap shadow-md z-40">
                      {interpolateVariables(el.hotspotTooltip, runtimeVars)}
                    </span>
                  )}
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
                    boxShadow: resolveElementShadowCss(el.shadow, el.bgColor || strokeCol),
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
              width={el.width}
              height={el.height}
              fill={
                activeState !== 'normal' && el.stateColors?.[activeState]
                  ? el.stateColors[activeState]
                  : el.bgColor
              }
              backgroundGradient={el.backgroundGradient}
              fillOpacity={el.bgOpacity}
              borderRadius={el.borderRadius}
              stroke={el.borderColor}
              strokeWidth={el.borderWidth}
              borderStyle={el.borderStyle}
              lineStartArrow={el.lineStartArrow}
              lineEndArrow={el.lineEndArrow}
              lineSketched={el.lineSketched}
              shapeEffect={el.shapeEffect}
              shadow={el.shadow}
              text={resolvedText}
              textColor={el.textColor || '#FFFFFF'}
              fontSize={el.fontSize ?? 14}
              fontWeight={el.fontWeight ?? 'semibold'}
              fontFamily={resolveFontFamilyCss(el.fontFamily)}
              textAlign={el.textAlign ?? 'center'}
            />
          ) : (() => {
            const fx = resolveShapeEffectStyles(el.shapeEffect);
            const presetShadow = el.type === 'button' ? resolveButtonBoxShadow(el) : undefined;
            const baseBoxShadow =
              presetShadow ||
              (el.type === 'button' && el.buttonStyle === '3d'
                ? '0 6px 0 rgba(15, 23, 42, 0.36), 0 10px 18px rgba(15, 23, 42, 0.22), inset 0 2px 0 rgba(255, 255, 255, 0.36)'
                : resolveElementShadowCss(el.shadow, el.bgColor || el.borderColor));
            const combinedBoxShadow = [baseBoxShadow, fx.boxShadowCss, fx.bevelBoxShadow]
              .filter(Boolean)
              .join(', ') || undefined;
            const boxBorderW = el.borderWidth ?? 1;
            const resolvedBoxBg =
              el.backgroundGradient || applyColorOpacity(resolvedBg, el.bgOpacity);
            return (
              <div
                className={`relative w-full h-full whitespace-pre-wrap rt-content ${
                  el.type === 'button'
                    ? 'flex items-center justify-center shadow-sm'
                    : el.verticalAlign === 'middle'
                    ? 'flex flex-col justify-center'
                    : el.verticalAlign === 'bottom'
                    ? 'flex flex-col justify-end'
                    : ''
                } ${el.type === 'button' && el.buttonStyle === '3d' ? 'btn-3d-pushable' : ''}`}
                style={{
                  background: resolvedBoxBg,
                  color: el.textColor || '#0F172A',
                  border:
                    el.borderColor && boxBorderW > 0
                      ? `${boxBorderW}px ${getCssBorderStyle(el.borderStyle)} ${el.borderColor}`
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
                  fontFamily: resolveFontFamilyCss(el.fontFamily),
                  textAlign: el.textAlign ?? 'left',
                  lineHeight: el.lineHeight ?? 1.38,
                  letterSpacing:
                    el.letterSpacing !== undefined ? `${el.letterSpacing}px` : undefined,
                  padding:
                    el.padding !== undefined
                      ? `${el.padding}px`
                      : el.type === 'callout'
                      ? '16px'
                      : el.type === 'button'
                      ? '0 16px'
                      : '4px',
                  ...(el.glassmorphism
                    ? {
                        background:
                          'linear-gradient(135deg, rgba(255,255,255,0.78) 0%, rgba(241,245,249,0.54) 100%)',
                        backdropFilter: 'blur(18px) saturate(165%)',
                        WebkitBackdropFilter: 'blur(18px) saturate(165%)',
                        border: '1.5px solid rgba(255,255,255,0.88)',
                        boxShadow:
                          '0 24px 48px -12px rgba(15,23,42,0.28), inset 0 1px 0 rgba(255,255,255,0.92)',
                      }
                    : {}),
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
                    dangerouslySetInnerHTML={{
                      __html: interpolateRichTextVariables(el.richTextHtml, {
                        ...(course.variables ?? {}),
                        ...runtimeVars,
                      }),
                    }}
                  />
                ) : (
                  <span className="relative z-10">{resolvedText}</span>
                )}
              </div>
            );
          })()}
        </div>
        </div>
        </div>
        </div>
      </div>
    );
  };

  return (
    <div
      role={embedded ? undefined : 'dialog'}
      aria-modal={embedded ? undefined : true}
      aria-label={embedded ? undefined : 'Preview HTML5 Modern Player'}
      className={
        embedded
          ? 'relative w-full h-full text-slate-100 flex flex-col bg-[#0B1120]'
          : `fixed inset-0 z-50 text-slate-100 flex flex-col ${
              isChromeless ? 'bg-black' : 'bg-[#0F172A]'
            }`
      }
    >
      {/* Serene glowing learner reading progress indicator (always visible when not embedded) */}
      {!embedded && !isSingleSlideMode && course.slides.length > 1 && (
        <div
          aria-label={`Progres belajar ${learnerProgressPct}%`}
          className="fixed top-0 left-0 right-0 z-[65] h-[3px] bg-white/10 pointer-events-none"
        >
          <div
            className="h-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(56,189,248,0.65)]"
            style={{ width: `${learnerProgressPct}%` }}
          />
        </div>
      )}

      {/* Pure chromeless / focus stage: discreet top-right corner controls with integrated navigation dock beside Sound */}
      {isChromeless && !embedded && (
        <>
          <div
            className={`fixed top-2.5 right-3 z-[60] flex items-center gap-1.5 transition-opacity ${
              bottomDockDecision.showDock && !isSingleSlideMode && course.slides.length > 1
                ? showFocusChapters
                  ? 'opacity-100'
                  : 'opacity-92 hover:opacity-100 focus-within:opacity-100'
                : 'opacity-45 hover:opacity-100 focus-within:opacity-100'
            }`}
          >
            {learnerFocusMode && !baseChromeless && (
              <button
                type="button"
                data-testid="exit-focus-mode-btn"
                onClick={() => setLearnerFocusMode(false)}
                title="Keluar dari Mode Fokus (F)"
                className="px-2.5 h-8 rounded-full bg-slate-900/80 hover:bg-[#0284C7] text-white text-[11px] font-semibold border border-white/20 backdrop-blur-md shadow-md flex items-center gap-1.5"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Keluar Fokus</span>
              </button>
            )}
            {isSingleSlideMode && (
              <button
                type="button"
                onClick={() => setIsSingleSlideMode(false)}
                className="px-2.5 h-8 rounded-full bg-slate-950/80 hover:bg-[#0284C7] text-white text-[10.5px] font-semibold border border-white/20 backdrop-blur-md shadow-md"
              >
                Lihat Semua Slide
              </button>
            )}
            {bottomDockDecision.showDock && !isSingleSlideMode && course.slides.length > 1 && (
              <div
                data-testid="learner-focus-dock"
                className="h-8 flex items-center gap-1 px-1.5 rounded-full bg-slate-950/88 hover:bg-slate-950/96 border border-white/20 backdrop-blur-xl shadow-lg transition-all"
              >
                <button
                  type="button"
                  data-testid="focus-chapters-btn"
                  onClick={() => setShowFocusChapters((v) => !v)}
                  aria-expanded={showFocusChapters}
                  title="Daftar Materi Kursus"
                  className={`h-6 px-2 rounded-full text-[11px] font-medium flex items-center gap-1 transition-colors whitespace-nowrap ${
                    showFocusChapters
                      ? 'bg-sky-500/90 text-white'
                      : 'text-slate-200 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>Materi</span>
                </button>
                <div className="w-px h-3.5 bg-white/15" />
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => goToSlideIndex(currentIndex - 1)}
                  title="Slide sebelumnya (Panah Kiri)"
                  aria-label="Slide sebelumnya"
                  className="w-6 h-6 rounded-full hover:bg-white/15 disabled:opacity-30 text-white flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-medium text-slate-200 tabular-nums px-1 whitespace-nowrap">
                  Slide <strong className="text-white">{currentIndex + 1}</strong>/{course.slides.length} · {learnerProgressPct}%
                </span>
                {currentIndex < course.slides.length - 1 ? (
                  <button
                    type="button"
                    data-testid="focus-dock-next-btn"
                    disabled={!advanceLock.allowed}
                    title={advanceLock.reason || 'Lanjut ke slide berikutnya (Panah Kanan)'}
                    onClick={() => {
                      if (advanceLock.allowed) goToSlideIndex(currentIndex + 1);
                    }}
                    aria-label="Slide berikutnya"
                    className="px-2.5 h-6 rounded-full bg-sky-500 hover:bg-sky-400 disabled:bg-slate-700 disabled:opacity-45 text-white text-[11px] font-bold flex items-center gap-1 transition-colors whitespace-nowrap shadow-sm"
                  >
                    {advanceLock.allowed ? (
                      <>
                        <span>Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="focus-dock-finish-btn"
                    disabled={!advanceLock.allowed}
                    onClick={() => {
                      if (advanceLock.allowed) handleFinishCourse();
                    }}
                    className="px-2.5 h-6 rounded-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-white text-[11px] font-bold flex items-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Selesai</span>
                  </button>
                )}
              </div>
            )}
            <button
              type="button"
              data-testid="chromeless-mute-btn"
              onClick={() => setMasterMuted((prev) => !prev)}
              title={masterMuted ? 'Nyalakan Suara (Unmute)' : 'Bisukan Suara (Mute)'}
              aria-label={masterMuted ? 'Nyalakan Suara' : 'Bisukan Suara'}
              aria-pressed={masterMuted}
              className={`w-8 h-8 rounded-full border backdrop-blur-sm flex items-center justify-center transition-colors ${
                masterMuted
                  ? 'bg-rose-600/85 hover:bg-rose-500 text-white border-rose-300/40'
                  : 'bg-slate-900/75 hover:bg-[#0284C7] text-white/85 hover:text-white border-white/15'
              }`}
            >
              {masterMuted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setSlideElapsedSec(0);
                setActiveLayerId(null);
                setOpenMarkerId(null);
                setReplayNonce((n) => n + 1);
                if (slideAudioRef.current) {
                  slideAudioRef.current.currentTime = 0;
                  slideAudioRef.current.play().catch(() => {});
                }
              }}
              title="Putar Ulang Slide Ini"
              aria-label="Putar Ulang Slide Ini"
              className="w-8 h-8 rounded-full bg-slate-900/75 hover:bg-[#0284C7] text-white/85 hover:text-white border border-white/15 backdrop-blur-sm flex items-center justify-center"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Tutup Preview (Esc)"
              aria-label="Tutup Preview"
              className="w-8 h-8 rounded-full bg-slate-900/75 hover:bg-red-600 text-white/85 hover:text-white border border-white/15 backdrop-blur-sm flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {milestoneToast && (
            <div
              data-testid="learner-milestone-toast"
              className="fixed top-4 left-1/2 -translate-x-1/2 z-[62] px-4 py-1.5 rounded-full bg-slate-950/88 text-sky-100 border border-sky-400/35 backdrop-blur-xl shadow-2xl flex items-center gap-2 text-xs font-medium pointer-events-none"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>{milestoneToast}</span>
            </div>
          )}

          {bottomDockDecision.showDock && !isSingleSlideMode && course.slides.length > 1 && showFocusChapters && (
            <div
              data-testid="focus-chapters-popover"
              className="fixed top-12 right-3 z-[61] w-[320px] max-w-[92vw] max-h-[55vh] overflow-y-auto rounded-2xl bg-slate-950/92 border border-white/15 backdrop-blur-2xl shadow-2xl p-2.5 text-slate-100"
            >
              <div className="px-2 py-1.5 border-b border-white/10 flex items-center justify-between mb-1.5">
                <div>
                  <div className="text-[11px] font-bold text-white tracking-tight">Daftar Materi</div>
                  <div className="text-[10px] text-slate-400">
                    {visitedIds.size} dari {course.slides.length} slide dikunjungi · {learnerProgressPct}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFocusChapters(false)}
                  aria-label="Tutup daftar materi"
                  className="w-6 h-6 rounded-full hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-1">
                {course.slides.map((s, i) => {
                  const isCurrent = i === currentIndex && !showSummary;
                  const isCompleted = completedIds.has(s.id);
                  const isVisited = visitedIds.has(s.id);
                  const canJump = canJumpToMenuSlide({
                    mode: navigationMode,
                    currentIndex,
                    targetIndex: i,
                    slides: course.slides,
                    visitedIds,
                    completedIds,
                  });
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={!canJump}
                      onClick={() => {
                        if (canJump) {
                          goToSlideIndex(i);
                          setShowFocusChapters(false);
                        }
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-xl text-[11.5px] flex items-center justify-between gap-2 transition-colors ${
                        isCurrent
                          ? 'bg-sky-500/90 text-white font-semibold shadow-sm'
                          : canJump
                          ? 'text-slate-200 hover:bg-white/10'
                          : 'text-slate-500 cursor-not-allowed opacity-65'
                      }`}
                    >
                      <span className="truncate flex items-center gap-2">
                        <span className="text-[10px] font-mono opacity-80 shrink-0">{s.numberLabel}</span>
                        <span className="truncate">{s.title}</span>
                      </span>
                      {!canJump ? (
                        <Lock className="w-3 h-3 shrink-0 opacity-75" />
                      ) : isCompleted ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                      ) : isVisited ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-300 shrink-0" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* Top Preview Chrome (Hidden in Chromeless Full-Screen Mode) */}
      {!isChromeless && (
      <div className="h-12 px-4 bg-[#1E242B] border-b border-slate-700 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display font-bold text-sm text-white truncate">
            {isSingleSlideMode
              ? `Preview Slide ${currentSlide.numberLabel} · ${currentSlide.title}`
              : `Preview Player · ${course.title}`}
          </span>
          {isSingleSlideMode && (
            <button
              type="button"
              onClick={() => setIsSingleSlideMode(false)}
              className="text-[11px] font-semibold px-2 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white whitespace-nowrap shrink-0"
            >
              Uji Semua Slide
            </button>
          )}
          <span
            className={`text-[11px] font-mono px-2 py-0.5 rounded whitespace-nowrap shrink-0 flex items-center gap-1 ${
              navigationMode === 'locked'
                ? 'bg-red-950/80 text-red-300 border border-red-700/60'
                : navigationMode === 'restricted'
                ? 'bg-amber-950/80 text-amber-300 border border-amber-700/60'
                : 'bg-sky-950/80 text-sky-300 border border-sky-700/60'
            }`}
          >
            {navigationMode !== 'free' && <Lock className="w-3 h-3" />}
            <span>
              Navigasi:{' '}
              {navigationMode === 'locked'
                ? 'Locked'
                : navigationMode === 'restricted'
                ? 'Restricted'
                : 'Free'}
            </span>
          </span>
        </div>

        {/* Responsive Device Preview Switcher (4 Modes) */}
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded border border-slate-700">
          {(
            [
              ['desktop', 'Desktop', Monitor, false],
              ['tablet', 'Tablet', Tablet, false],
              ['mobile-portrait', 'HP Portrait', Smartphone, false],
              ['mobile-landscape', 'HP Landscape', Smartphone, true],
            ] as const
          ).map(([id, label, IconComp, rotateIcon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setViewport(id)}
              title={DEVICE_SPECS[id].label}
              aria-label={`Pratinjau ${label}`}
              className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                viewport === id
                  ? 'bg-[#0284C7] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <IconComp className={`w-3.5 h-3.5 ${rotateIcon ? 'rotate-90' : ''}`} />
              <span className="hidden lg:inline">{label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="toggle-focus-mode-btn"
            onClick={() => setLearnerFocusMode(true)}
            title="Aktifkan Mode Fokus Belajar tanpa distraksi (F)"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-sky-700 border border-slate-600/80 text-xs font-medium text-sky-200 hover:text-white transition-colors whitespace-nowrap"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Mode Fokus</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (isSingleSlideMode) {
                setSlideElapsedSec(0);
                setActiveLayerId(null);
                setOpenMarkerId(null);
                setReplayNonce((n) => n + 1);
                if (slideAudioRef.current) {
                  slideAudioRef.current.currentTime = 0;
                  slideAudioRef.current.play().catch(() => {});
                }
                return;
              }
              setQuizResults({});
              setQuizSelections({});
              setMatchingAnswers({});
              setDragDropAnswers({});
              setSelectedDragItemId(null);
              setTextAnswers({});
              setCompletedIds(new Set());
              setVisitedIds(new Set([course.slides[0]?.id].filter(Boolean)));
              setSlideElapsedSec(0);
              setActiveLayerId(null);
              setShowSummary(false);
              setCurrentIndex(0);
              setReplayNonce((n) => n + 1);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-xs font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isSingleSlideMode ? 'Ulang Slide' : 'Ulang'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-red-600 hover:bg-red-700 text-xs font-semibold text-white"
          >
            <X className="w-3.5 h-3.5" />
            <span>Tutup Preview</span>
          </button>
        </div>
      </div>
      )}

      {/* Storyline 360 Modern Player Body */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Player Sidebar Menu (Hidden in Chromeless Full-Screen Mode or Single Slide Mode) */}
        {!isChromeless && !isSingleSlideMode && viewport === 'desktop' && (
          <aside className="w-60 bg-[#141A23] border-r border-slate-800 p-3 overflow-y-auto shrink-0">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <span className="text-xs font-semibold text-slate-400">Menu Kursus</span>
              {navigationMode !== 'free' && (
                <span className="text-[10px] font-mono text-amber-400 uppercase">
                  {navigationMode}
                </span>
              )}
            </div>
            <div className="space-y-1">
              {course.slides.map((s, i) => {
                const isVisited = visitedIds.has(s.id);
                const isCompleted = completedIds.has(s.id);
                const isCurrent = i === currentIndex && !showSummary;
                const canJump = canJumpToMenuSlide({
                  mode: navigationMode,
                  currentIndex,
                  targetIndex: i,
                  slides: course.slides,
                  visitedIds,
                  completedIds,
                });
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={!canJump}
                    onClick={() => {
                      if (canJump) goToSlideIndex(i);
                    }}
                    title={
                      canJump
                        ? `${s.numberLabel} ${s.title}`
                        : 'Slide terkunci — selesaikan slide sebelumnya terlebih dahulu'
                    }
                    className={`w-full text-left px-2.5 py-2 rounded text-xs flex items-center justify-between gap-2 transition-colors ${
                      isCurrent
                        ? 'bg-[#0284C7] text-white font-semibold'
                        : canJump
                        ? 'text-slate-300 hover:bg-slate-800'
                        : 'text-slate-600 cursor-not-allowed opacity-70'
                    }`}
                  >
                    <span className="truncate flex items-center gap-1.5">
                      <span className="truncate">
                        {s.numberLabel} {s.title}
                      </span>
                      {s.audio?.src && (
                        <Volume2
                          className="w-3 h-3 text-emerald-400 shrink-0"
                          aria-label="Slide memiliki audio"
                        />
                      )}
                    </span>
                    {!canJump ? (
                      <Lock className="w-3 h-3 text-slate-500 shrink-0" aria-label="Terkunci" />
                    ) : isCompleted || isVisited ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {currentSlide.notes && (
              <div className="mt-6 pt-4 border-t border-slate-800">
                <div className="text-xs font-semibold text-slate-400 mb-1.5">
                  Catatan Slide
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {currentSlide.notes}
                </p>
              </div>
            )}
          </aside>
        )}

        {/* Interactive Player Stage */}
        <main
          ref={stageMainRef}
          onTouchStart={(e) => {
            if (e.touches.length !== 1) {
              touchSwipeRef.current = null;
              return;
            }
            const t = e.touches[0];
            touchSwipeRef.current = {
              x: t.clientX,
              y: t.clientY,
              t: Date.now(),
              ignored: isSwipeIgnoredElement(e.target),
            };
          }}
          onTouchEnd={(e) => {
            const start = touchSwipeRef.current;
            touchSwipeRef.current = null;
            if (!start || e.changedTouches.length !== 1) return;
            const end = e.changedTouches[0];
            const dir = evaluateTouchSwipeNavigation({
              startX: start.x,
              startY: start.y,
              endX: end.clientX,
              endY: end.clientY,
              elapsedMs: Date.now() - start.t,
              allowSwipe:
                !isSingleSlideMode &&
                !showSummary &&
                !activeLayerId &&
                !openMarkerId &&
                (!isChromeless || bottomDockDecision.allowArrowKeys),
              isInteractiveTarget: start.ignored,
            });
            if (dir === 'next' && advanceLock.allowed) {
              if (currentIndex < course.slides.length - 1) {
                goToSlideIndex(currentIndex + 1);
              } else {
                handleFinishCourse();
              }
            } else if (dir === 'prev' && currentIndex > 0) {
              goToSlideIndex(currentIndex - 1);
            }
          }}
          className={`flex-1 flex items-center justify-center overflow-hidden touch-pan-y ${
            embedded
              ? 'p-0 bg-[#0B1120]'
              : isChromeless
              ? 'p-0 bg-black'
              : 'p-6 overflow-auto bg-[#0B1120]'
          }`}
        >
          {showSummary ? (() => {
            const gradedQuizSlides = course.slides.filter(
              (s) => Boolean(s.quiz) && s.quiz?.quizType !== 'poll'
            );
            return (
              <div className="max-w-xl w-full bg-white text-slate-900 rounded-2xl p-6 sm:p-7 text-center shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
                <div className="shrink-0 space-y-2">
                  <div
                    className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${
                      scoreSummary.passed
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    <Award className="w-7 h-7" />
                  </div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl">
                    {scoreSummary.totalQuizzes === 0
                      ? 'Modul Selesai!'
                      : scoreSummary.passed
                      ? 'Selamat, Anda Lulus Modul!'
                      : 'Rekap Skor Kuis — Belum Mencapai KKM'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Hasil telah tercatat di Analitik Preview & siap dilaporkan ke LMS (xAPI/SCORM).
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 py-3 border-y border-slate-200 font-mono tabular-nums shrink-0">
                  <div className="rounded-lg bg-slate-50 px-2.5 py-2 border border-slate-200/80">
                    <div className="text-[10px] font-sans font-semibold text-slate-500">Total Nilai</div>
                    <div
                      className={`text-xl font-extrabold ${
                        scoreSummary.passed ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {scoreSummary.percentage}%
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2.5 py-2 border border-slate-200/80">
                    <div className="text-[10px] font-sans font-semibold text-slate-500">Total Poin</div>
                    <div className="text-xl font-extrabold text-slate-900">
                      {scoreSummary.earnedPoints}/{scoreSummary.maxPoints}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2.5 py-2 border border-slate-200/80">
                    <div className="text-[10px] font-sans font-semibold text-slate-500">KKM Lulus</div>
                    <div className="text-xl font-extrabold text-slate-700">
                      {course.settings.passingScore}%
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2.5 py-2 border border-slate-200/80">
                    <div className="text-[10px] font-sans font-semibold text-slate-500">Kuis Terjawab</div>
                    <div className="text-xl font-extrabold text-sky-700">
                      {scoreSummary.answeredCount}/{scoreSummary.totalQuizzes}
                    </div>
                  </div>
                </div>

                {gradedQuizSlides.length > 0 && (
                  <div className="flex-1 min-h-0 overflow-y-auto text-left space-y-1.5 pr-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Rincian Skor Kuis ({scoreSummary.answeredCount}/{gradedQuizSlides.length} Selesai)
                    </div>
                    {gradedQuizSlides.map((qs, idx) => {
                      const res = quizResults[qs.id];
                      const maxPts = qs.quiz?.points ?? 0;
                      return (
                        <div
                          key={qs.id}
                          className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/70 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-slate-800 truncate">
                              {idx + 1}. {qs.quiz?.question || qs.title}
                            </div>
                            <div className="text-[10.5px] text-slate-500">
                              Slide {qs.numberLabel} ·{' '}
                              {res
                                ? res.isCorrect
                                  ? 'Benar'
                                  : res.earnedPoints > 0
                                  ? 'Sebagian Benar'
                                  : 'Kurang Tepat'
                                : 'Belum dikerjakan'}
                            </div>
                          </div>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded font-mono text-[11px] font-bold tabular-nums ${
                              !res
                                ? 'bg-slate-200 text-slate-600'
                                : res.isCorrect
                                ? 'bg-emerald-100 text-emerald-800'
                                : res.earnedPoints > 0
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {res ? `${res.earnedPoints}/${maxPts}` : `0/${maxPts}`} poin
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowSummary(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                  >
                    Kembali ke Slide
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold"
                  >
                    Kembali ke Studio
                  </button>
                </div>
              </div>
            );
          })() : (
            <div
              className={
                viewport !== 'desktop'
                  ? 'flex flex-col items-center justify-center rounded-[28px] bg-slate-900 border-[4px] border-slate-700 shadow-2xl px-3 py-3'
                  : 'contents'
              }
            >
              {viewport !== 'desktop' && (
                <div className="w-full flex items-center justify-between px-2 pb-2 text-[10px] font-mono text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <strong className="text-slate-200">{deviceSpec.shortLabel}</strong>
                    <span>· {deviceSpec.dimsText}</span>
                  </span>
                  <span>
                    Slide {currentIndex + 1}/{course.slides.length}
                  </span>
                </div>
              )}
            <div
              data-testid={embedded ? 'review-interactive-stage-frame' : 'preview-stage-frame'}
              style={{ width: 960 * stageScale, height: 540 * stageScale }}
              className={`relative shrink-0 ${
                embedded ? 'rounded-xl shadow-[0_24px_70px_rgba(0,0,0,0.65)] ring-1 ring-white/15' : ''
              }`}
            >
              <div
                style={{
                  width: 960,
                  height: 540,
                  transform: `scale(${stageScale})`,
                  transformOrigin: 'top left',
                  perspective: '1400px',
                }}
                className={embedded ? 'rounded-xl overflow-hidden' : ''}
              >
                <div
                  key={`preview-stage-${currentSlide.id}`}
                  style={{
                    width: 960,
                    height: 540,
                    background:
                      currentSlide.backgroundGradient || currentSlide.backgroundColor || '#FFFFFF',
                  }}
                  className={`relative overflow-hidden ${
                    isChromeless
                      ? 'rounded-none border-0 shadow-none'
                      : 'rounded-md shadow-2xl border border-slate-700'
                  } ${
                    currentSlide.transition && currentSlide.transition !== 'none'
                      ? `trans-${currentSlide.transition}`
                      : ''
                  }`}
                >
                  {sanitizeSafeImageSrc(currentSlide.backgroundImage) && (
                    <img
                      src={sanitizeSafeImageSrc(currentSlide.backgroundImage)}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0"
                    />
                  )}
                  {(currentSlide.backgroundOverlayOpacity ?? 0) > 0 && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none z-0"
                      style={{
                        backgroundColor: currentSlide.backgroundOverlayColor || '#0F172A',
                        opacity: Math.max(
                          0,
                          Math.min(0.85, currentSlide.backgroundOverlayOpacity ?? 0)
                        ),
                      }}
                    />
                  )}
                  {(() => {
                    const bgRgb = parseCssColorToRgb(
                      currentSlide.backgroundGradient || currentSlide.backgroundColor
                    );
                    const isDarkBg = bgRgb ? getRelativeLuminance(bgRgb) < 0.36 : false;
                    const pat = getSlidePatternCss(currentSlide.backgroundPattern, isDarkBg);
                    if (!pat) return null;
                    return (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none z-0"
                        style={pat}
                      />
                    );
                  })()}
                  {(() => {
                    const decorUri = getSlideThemeDecorDataUri(
                      currentSlide.themeDecor,
                      currentSlide.themeDecorPrimary,
                      currentSlide.themeDecorSecondary,
                      currentSlide.themeDecorDark
                    );
                    if (!decorUri) return null;
                    return (
                      <img
                        src={decorUri}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-fill pointer-events-none z-0 select-none"
                      />
                    );
                  })()}
                  {course.slideMaster?.enabled &&
                    !currentSlide.excludeFromMaster &&
                    !(course.slideMaster.hideOnFirstSlide && currentIndex === 0) && (() => {
                      const sm = course.slideMaster!;
                      const bgRgb = parseCssColorToRgb(
                        currentSlide.backgroundGradient || currentSlide.backgroundColor
                      );
                      const isDarkBg = bgRgb ? getRelativeLuminance(bgRgb) < 0.36 : false;
                      const masterFg =
                        sm.textColor ||
                        (isDarkBg ? 'rgba(241,245,249,0.78)' : 'rgba(51,65,85,0.78)');
                      const safeLogo = sanitizeSafeImageSrc(sm.logoSrc);
                      const logoPosClass =
                        sm.logoPosition === 'top-left'
                          ? 'top-4 left-5'
                          : sm.logoPosition === 'bottom-left'
                          ? 'bottom-5 left-5'
                          : sm.logoPosition === 'bottom-right'
                          ? 'bottom-5 right-5'
                          : 'top-4 right-5';
                      return (
                        <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-[1]">
                          {sm.headerBarEnabled && (
                            <div
                              className="absolute top-0 left-0 right-0 h-14 border-b"
                              style={{
                                backgroundColor:
                                  sm.headerBgColor ||
                                  (isDarkBg ? 'rgba(15,23,42,0.52)' : 'rgba(255,255,255,0.78)'),
                                borderColor: isDarkBg
                                  ? 'rgba(255,255,255,0.12)'
                                  : 'rgba(15,23,42,0.08)',
                              }}
                            />
                          )}
                          {sm.accentBarPosition !== 'none' && (
                            <div
                              className={`absolute left-0 right-0 h-1.5 ${
                                sm.accentBarPosition === 'top' ? 'top-0' : 'bottom-0'
                              }`}
                              style={{ backgroundColor: sm.accentBarColor || '#0078B8' }}
                            />
                          )}
                          {sm.brandName && (
                            <div
                              style={{ color: masterFg }}
                              className={`absolute top-4 text-xs font-bold tracking-wide uppercase truncate max-w-[56%] ${
                                sm.logoPosition === 'top-left'
                                  ? 'right-6 text-right'
                                  : 'left-6 text-left'
                              }`}
                            >
                              {sm.brandName}
                            </div>
                          )}
                          {safeLogo && (() => {
                            const logoRect = resolveSlideMasterLogoRect(sm);
                            return logoRect.isCustom ? (
                              <img
                                src={safeLogo}
                                alt=""
                                style={{
                                  left: logoRect.x,
                                  top: logoRect.y,
                                  width: logoRect.width,
                                  height: logoRect.height,
                                }}
                                className="absolute object-contain opacity-95"
                              />
                            ) : (
                              <img
                                src={safeLogo}
                                alt=""
                                style={{ height: Math.max(20, Math.min(180, sm.logoHeight || 32)) }}
                                className={`absolute ${logoPosClass} max-w-[220px] object-contain opacity-95`}
                              />
                            );
                          })()}
                          {(sm.footerText || sm.showSlideNumber) && (
                            <div
                              style={{ color: masterFg }}
                              className="absolute bottom-2.5 left-6 right-6 flex items-center justify-between text-[11px] font-medium"
                            >
                              <span className="truncate max-w-[70%]">{sm.footerText}</span>
                              {sm.showSlideNumber && (
                                <span className="font-mono tabular-nums font-semibold">
                                  {currentIndex + 1} / {course.slides.length}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  {/* Base Layer Elements (hidden if active overlay layer enables hideBaseLayer) */}
                  {!overlayLayer?.hideBaseLayer &&
                    baseLayer?.elements
                      .filter((el) => !(currentSlide.quiz && isLegacyQuizHeaderElement(el)))
                      .map((el) => renderPlayElement(el))}

                {/* Interactive Quiz & Live Polling Runner (Full-Frame Duo-Tone Executive) */}
                {currentSlide.quiz && (() => {
                  const q = currentSlide.quiz;
                  const qt = resolveQuizVisualTheme(course, currentSlide);
                  const meta = getQuizTypeMeta(q.quizType);
                  const isPoll = q.quizType === 'poll';
                  const hasVotedPoll = Boolean(pollVoted[currentSlide.id]);
                  const pollCounts = isPoll ? getPollCountsForSlide(currentSlide) : {};
                  const totalVotes = isPoll
                    ? q.options.reduce((sum, o) => sum + (pollCounts[o.id] ?? 0), 0)
                    : 0;
                  const userPollChoices = q.pollAllowMultiple
                    ? multiSelections[currentSlide.id] ?? []
                    : quizSelections[currentSlide.id]
                    ? [quizSelections[currentSlide.id]]
                    : [];

                  const maxAttempts = Math.max(1, q.attemptsAllowed || 1);
                  const attemptsUsed = quizAttempts[currentSlide.id] ?? 0;
                  const slideResult = quizResults[currentSlide.id];
                  const hasAnsweredCorrectly = Boolean(
                    slideResult && !slideResult.isPoll && slideResult.isCorrect
                  );
                  const isQuizLocked = isPoll
                    ? hasVotedPoll
                    : Boolean(hasAnsweredCorrectly || attemptsUsed >= maxAttempts);
                  const attemptsRemaining = Math.max(0, maxAttempts - attemptsUsed);
                  const revealCorrectAnswers = !isPoll && isQuizLocked;

                  const toggleMultiId = (optId: string) => {
                    if (isQuizLocked) return;
                    setMultiSelections((prev) => {
                      const cur = prev[currentSlide.id] ?? [];
                      const exists = cur.includes(optId);
                      return {
                        ...prev,
                        [currentSlide.id]: exists
                          ? cur.filter((id) => id !== optId)
                          : [...cur, optId],
                      };
                    });
                  };

                  const seqOrder =
                    sequenceAnswers[currentSlide.id] ?? getInitialSequenceOrder(q.options);
                  const moveSeqItem = (idx: number, delta: -1 | 1) => {
                    if (isQuizLocked) return;
                    const target = idx + delta;
                    if (target < 0 || target >= seqOrder.length) return;
                    const next = [...seqOrder];
                    const [item] = next.splice(idx, 1);
                    next.splice(target, 0, item);
                    setSequenceAnswers((prev) => ({
                      ...prev,
                      [currentSlide.id]: next,
                    }));
                  };

                  const maxPollVotes = isPoll
                    ? Math.max(0, ...q.options.map((o) => pollCounts[o.id] ?? 0))
                    : 0;
                  const leaderPct =
                    isPoll && totalVotes > 0 ? Math.round((maxPollVotes / totalVotes) * 100) : 0;
                  const showPollMetrics = isPoll && hasVotedPoll && q.pollShowResults !== false;
                  const placedDdCount = Object.keys(dragDropAnswers[currentSlide.id] ?? {}).length;

                  const footerStatusText = (() => {
                    if (isPoll) {
                      if (hasVotedPoll) return 'Suara Anda telah dicatat pada hasil polling ini.';
                      if (userPollChoices.length > 0) {
                        return `${userPollChoices.length} pilihan dipilih · Klik Kirim Suara untuk melihat hasil polling`;
                      }
                      return q.pollAllowMultiple
                        ? 'Pilih satu atau lebih opsi, lalu klik Kirim Suara untuk melihat hasil.'
                        : 'Pilih salah satu opsi di atas, lalu klik Kirim Suara untuk melihat hasil.';
                    }
                    if (q.quizType === 'drag-drop') {
                      return placedDdCount === q.options.length
                        ? 'Semua kartu telah terpasang · Siap dikirim.'
                        : `${placedDdCount} dari ${q.options.length} kartu terpasang ke zona target.`;
                    }
                    if (q.quizType === 'multi-select') {
                      const cnt = (multiSelections[currentSlide.id] ?? []).length;
                      return cnt > 0
                        ? `${cnt} jawaban dipilih · Klik Kirim Jawaban untuk memeriksa.`
                        : 'Pilih semua jawaban yang benar (bisa lebih dari satu).';
                    }
                    if (q.quizType === 'multiple-choice' || q.quizType === 'true-false') {
                      return quizSelections[currentSlide.id]
                        ? 'Jawaban dipilih · Klik Kirim Jawaban untuk memeriksa.'
                        : 'Pilih satu jawaban yang paling tepat.';
                    }
                    if (q.quizType === 'sequence') {
                      return 'Atur urutan dari atas ke bawah lalu klik Kirim Jawaban.';
                    }
                    if (q.quizType === 'fill-blank') {
                      return (textAnswers[currentSlide.id] ?? '').trim()
                        ? 'Jawaban siap diperiksa.'
                        : 'Ketik kata atau frasa kunci jawaban Anda.';
                    }
                    if (q.quizType === 'numeric-scale') {
                      const val = numericAnswers[currentSlide.id] ?? (q.scaleMin ?? 1);
                      return `Nilai yang dipilih saat ini: ${val}`;
                    }
                    return 'Lengkapi jawaban lalu klik Kirim Jawaban.';
                  })();

                  if (isPoll && showPollMetrics) {
                    const resultRows = q.options.map((opt) => {
                      const votes = pollCounts[opt.id] ?? 0;
                      const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
                      return {
                        id: opt.id,
                        label: opt.text,
                        votes,
                        pct,
                        isSelected: userPollChoices.includes(opt.id),
                        isLeader: totalVotes > 0 && votes === maxPollVotes,
                      };
                    });

                    return (
                      <div
                        data-testid="preview-quiz-card"
                        style={{ fontFamily: qt.bodyFontCss }}
                        className={`absolute inset-x-[38px] ${
                          isChromeless ? 'top-[46px] bottom-[28px]' : 'top-[36px] bottom-[30px]'
                        } flex flex-col justify-center z-20`}
                      >
                        <PollResultsCard
                          title={q.question || 'HASIL POLLING'}
                          subtitle={q.instruction}
                          rows={resultRows}
                          totalVotes={totalVotes}
                          compact={q.options.length > 5}
                          accentColor={qt.accentColor}
                          secondaryColor={qt.secondaryColor}
                          isDark={qt.isDarkCard}
                          className="max-h-full"
                          footerAction={
                            <>
                              <span
                                className={`text-xs font-semibold flex items-center gap-2 ${
                                  qt.isDarkCard ? 'text-emerald-300' : 'text-emerald-700'
                                }`}
                              >
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                <span>Suara Anda telah dicatat pada hasil polling ini.</span>
                              </span>
                              {!isSingleSlideMode && (
                                <button
                                  type="button"
                                  data-testid="poll-lanjut-btn"
                                  onClick={() => {
                                    if (currentIndex < course.slides.length - 1) {
                                      goToSlideIndex(currentIndex + 1);
                                    } else {
                                      handleFinishCourse();
                                    }
                                  }}
                                  className="btn-lanjut-pulse px-4 py-2 rounded-xl text-white text-xs font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
                                >
                                  <span>
                                    {currentIndex < course.slides.length - 1
                                      ? 'Lanjut'
                                      : 'Selesai'}
                                  </span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </>
                          }
                        />
                      </div>
                    );
                  }

                  return (
                    <div
                      data-testid="preview-quiz-card"
                      style={{
                        background: qt.glassCardBg ?? qt.cardBg,
                        borderColor: qt.glassCardBorder ?? qt.cardBorder,
                        color: qt.cardText,
                        fontFamily: qt.bodyFontCss,
                        boxShadow: qt.isDarkCard
                          ? '0 28px 64px -12px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255,255,255,0.08)'
                          : '0 26px 60px -14px rgba(15, 23, 42, 0.16), 0 4px 16px rgba(15, 23, 42, 0.05), inset 0 1px 0 rgba(255,255,255,0.9)',
                      }}
                      className={`absolute inset-x-[34px] ${
                        isChromeless ? 'top-[46px] bottom-[22px]' : 'top-[28px] bottom-[26px]'
                      } flex flex-col border rounded-[24px] overflow-hidden backdrop-blur-2xl z-20`}
                    >
                      {/* Top Luminous Hairline Accent */}
                      <div style={{ background: qt.topBarGradient }} className="h-[3px] w-full shrink-0" />

                      {/* Airy Frosted Editorial Header */}
                      <div
                        style={{
                          background: qt.editorialHeaderBg,
                          borderBottomColor: qt.editorialHeaderBorder ?? qt.cardBorder,
                        }}
                        className="shrink-0 px-7 py-5 border-b flex items-center justify-between gap-6 relative overflow-hidden"
                      >
                        <div className="min-w-0 flex-1 relative z-10">
                          <div
                            style={{ color: qt.editorialHeaderMuted ?? qt.mutedText }}
                            className="flex items-center gap-2 text-[11px] font-semibold tracking-wide mb-1.5"
                          >
                            {isPoll && (
                              <BarChart3
                                style={{ color: qt.accentColor }}
                                className="w-3.5 h-3.5 shrink-0"
                              />
                            )}
                            <span
                              style={{ color: qt.accentColor }}
                              className="font-extrabold uppercase tracking-[0.12em]"
                            >
                              {meta.badge}
                            </span>
                            <span aria-hidden="true" className="opacity-45">·</span>
                            <span>
                              {isPoll
                                ? q.pollAllowMultiple
                                  ? 'Multi-Pilihan'
                                  : 'Satu Pilihan'
                                : `${q.points} Poin`}
                            </span>
                            {!isPoll && (
                              <>
                                <span aria-hidden="true" className="opacity-45">·</span>
                                <span>
                                  {maxAttempts === 1
                                    ? attemptsUsed >= 1
                                      ? '1/1 Percobaan'
                                      : 'Maks 1 percobaan'
                                    : `Percobaan ${Math.min(attemptsUsed, maxAttempts)}/${maxAttempts}`}
                                </span>
                              </>
                            )}
                          </div>
                          <h2
                            style={{
                              color: qt.editorialHeaderText ?? qt.cardText,
                              fontFamily: qt.headingFontCss,
                              textWrap: 'balance',
                            }}
                            className="font-bold text-[20px] leading-[1.3] tracking-[-0.02em]"
                          >
                            {q.question}
                          </h2>
                          {q.instruction && (
                            <p
                              style={{ color: qt.editorialHeaderMuted ?? qt.mutedText }}
                              className="text-xs font-medium mt-1.5"
                            >
                              {q.instruction}
                            </p>
                          )}
                        </div>

                        {/* Right Frosted Glass Telemetry Panel */}
                        <div className="shrink-0 relative z-10">
                          {isPoll ? (
                            showPollMetrics ? (
                              <div
                                style={{
                                  backgroundColor: qt.glassStatBg ?? qt.headerStatBg,
                                  borderColor: qt.glassStatBorder ?? qt.headerStatBorder,
                                }}
                                className="px-4 py-2.5 rounded-2xl border backdrop-blur-md flex items-center gap-4 shadow-2xs"
                              >
                                <div className="text-right">
                                  <div
                                    style={{ color: qt.editorialHeaderText ?? qt.cardText }}
                                    className="font-mono font-extrabold text-[20px] leading-none tabular-nums"
                                  >
                                    {totalVotes}
                                  </div>
                                  <div
                                    style={{ color: qt.editorialHeaderMuted ?? qt.mutedText }}
                                    className="text-[9.5px] font-semibold uppercase tracking-wider mt-1"
                                  >
                                    Total Suara
                                  </div>
                                </div>
                                {totalVotes > 0 && (
                                  <div
                                    style={{ borderLeftColor: qt.glassStatBorder ?? qt.cardBorder }}
                                    className="pl-3.5 border-l text-right"
                                  >
                                    <div
                                      style={{ color: qt.accentColor }}
                                      className="font-mono font-extrabold text-[17px] leading-none tabular-nums"
                                    >
                                      {leaderPct}%
                                    </div>
                                    <div
                                      style={{ color: qt.editorialHeaderMuted ?? qt.mutedText }}
                                      className="text-[9.5px] font-semibold uppercase tracking-wider mt-1"
                                    >
                                      Tertinggi
                                    </div>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div
                                style={{
                                  backgroundColor:
                                    userPollChoices.length > 0
                                      ? qt.optionSelectedBg ?? qt.primaryTone.softBg
                                      : qt.glassStatBg ?? qt.headerStatBg,
                                  borderColor:
                                    userPollChoices.length > 0
                                      ? `${qt.accentColor}44`
                                      : qt.glassStatBorder ?? qt.cardBorder,
                                }}
                                className="px-4 py-2.5 rounded-2xl border backdrop-blur-md text-right transition-colors shadow-2xs"
                              >
                                <div
                                  style={{
                                    color:
                                      userPollChoices.length > 0
                                        ? qt.accentColor
                                        : qt.editorialHeaderText ?? qt.cardText,
                                  }}
                                  className="font-display font-bold text-sm leading-none"
                                >
                                  {userPollChoices.length > 0
                                    ? `${userPollChoices.length} Dipilih`
                                    : q.pollAllowMultiple
                                    ? 'Multi Opsi'
                                    : 'Pilih 1 Opsi'}
                                </div>
                                <div
                                  style={{ color: qt.editorialHeaderMuted ?? qt.mutedText }}
                                  className="text-[9.5px] font-semibold uppercase tracking-wider mt-1"
                                >
                                  {userPollChoices.length > 0 ? 'Siap Dikirim' : 'Polling Aktif'}
                                </div>
                              </div>
                            )
                          ) : q.quizType === 'drag-drop' ? (
                            <div
                              style={{
                                backgroundColor: qt.glassStatBg ?? qt.headerStatBg,
                                borderColor:
                                  placedDdCount === q.options.length
                                    ? '#10B981'
                                    : qt.glassStatBorder ?? qt.cardBorder,
                              }}
                              className="px-4 py-2.5 rounded-2xl border backdrop-blur-md text-right shadow-2xs"
                            >
                              <div
                                style={{
                                  color:
                                    placedDdCount === q.options.length
                                      ? '#059669'
                                      : qt.editorialHeaderText ?? qt.cardText,
                                }}
                                className="font-mono font-extrabold text-xl leading-none tabular-nums"
                              >
                                {placedDdCount}/{q.options.length}
                              </div>
                              <div
                                style={{ color: qt.editorialHeaderMuted ?? qt.mutedText }}
                                className="text-[9.5px] font-semibold uppercase tracking-wider mt-1"
                              >
                                Terpasang
                              </div>
                            </div>
                          ) : (
                            <div
                              style={{
                                backgroundColor: qt.glassStatBg ?? qt.headerStatBg,
                                borderColor: qt.glassStatBorder ?? qt.cardBorder,
                              }}
                              className="px-4 py-2.5 rounded-2xl border backdrop-blur-md space-y-2 shadow-2xs"
                            >
                              <div className="flex items-center gap-4">
                                <div className="text-right">
                                  <div
                                    style={{ color: qt.editorialHeaderText ?? qt.cardText }}
                                    className="font-mono font-extrabold text-[19px] leading-none tabular-nums"
                                  >
                                    {q.points}
                                  </div>
                                  <div
                                    style={{ color: qt.editorialHeaderMuted ?? qt.mutedText }}
                                    className="text-[9.5px] font-semibold uppercase tracking-wider mt-1"
                                  >
                                    Poin Soal
                                  </div>
                                </div>
                                {scoreSummary.totalQuizzes > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => setShowSummary(true)}
                                    title="Klik untuk melihat rekap rincian total skor seluruh kuis"
                                    style={{ borderLeftColor: qt.glassStatBorder ?? qt.cardBorder }}
                                    className="pl-4 border-l text-right hover:opacity-80 transition-opacity"
                                  >
                                    <div
                                      style={{ color: qt.accentColor }}
                                      className="font-mono font-extrabold text-[19px] leading-none tabular-nums"
                                    >
                                      {scoreSummary.earnedPoints}/{scoreSummary.maxPoints}
                                    </div>
                                    <div
                                      style={{ color: qt.editorialHeaderMuted ?? qt.mutedText }}
                                      className="text-[9.5px] font-semibold uppercase tracking-wider mt-1"
                                    >
                                      Total ({scoreSummary.percentage}%)
                                    </div>
                                  </button>
                                )}
                              </div>
                              {scoreSummary.totalQuizzes > 0 && (
                                <div
                                  style={{
                                    backgroundColor: qt.isDarkCard
                                      ? 'rgba(255,255,255,0.12)'
                                      : 'rgba(15,23,42,0.08)',
                                  }}
                                  className="h-1.5 w-full rounded-full overflow-hidden"
                                >
                                  <div
                                    className="h-full rounded-full transition-all duration-500 ease-out"
                                    style={{
                                      background: qt.topBarGradient,
                                      width: `${Math.max(4, scoreSummary.percentage)}%`,
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Middle Interactive Workspace — Vertically Balanced (Zero Bottom Void) */}
                      <div className="flex-1 min-h-0 overflow-y-auto px-7 py-5 flex flex-col justify-center">
                        {/* 1. Multiple Choice — Luminous Frosted Floating Option Cards */}
                        {q.quizType === 'multiple-choice' && (
                          <div className="grid grid-cols-2 gap-3.5 h-full max-h-[268px]">
                            {q.options.map((opt, idx) => {
                              const isSelected = quizSelections[currentSlide.id] === opt.id;
                              const showCorrect = Boolean(revealCorrectAnswers && opt.isCorrect);
                              const showWrong = Boolean(slideResult && isSelected && !opt.isCorrect);
                              const isDimmed = Boolean(isQuizLocked && !showCorrect && !showWrong);
                              const tileAccent =
                                qt.tileAccents?.[idx % (qt.tileAccents.length || 1)] ??
                                qt.accentColor;

                              const bg = showCorrect
                                ? qt.isDarkCard
                                  ? 'rgba(6, 78, 59, 0.55)'
                                  : '#ECFDF5'
                                : showWrong
                                ? qt.isDarkCard
                                  ? 'rgba(136, 19, 55, 0.55)'
                                  : '#FFF1F2'
                                : isSelected
                                ? qt.optionSelectedBg ?? qt.primaryTone.softBg
                                : qt.optionBg;

                              const bdr = showCorrect
                                ? '#10B981'
                                : showWrong
                                ? '#F43F5E'
                                : isSelected
                                ? qt.accentColor
                                : qt.optionBorder;

                              const fg = showCorrect
                                ? qt.isDarkCard
                                  ? '#ECFDF5'
                                  : '#065F46'
                                : showWrong
                                ? qt.isDarkCard
                                  ? '#FFE4E6'
                                  : '#9F1239'
                                : qt.optionText;

                              const medallionBg = showCorrect
                                ? '#10B981'
                                : showWrong
                                ? '#F43F5E'
                                : isSelected
                                ? qt.accentColor
                                : qt.isDarkCard
                                ? `${tileAccent}28`
                                : `${tileAccent}16`;

                              const medallionFg =
                                showCorrect || showWrong || isSelected ? '#FFFFFF' : tileAccent;

                              const ringShadow = showCorrect
                                ? '0 0 0 3px rgba(16, 185, 129, 0.18), 0 10px 22px -6px rgba(16, 185, 129, 0.22)'
                                : showWrong
                                ? '0 0 0 3px rgba(244, 63, 94, 0.16), 0 10px 22px -6px rgba(244, 63, 94, 0.18)'
                                : isSelected
                                ? qt.optionSelectedRing ?? `0 0 0 3px ${qt.accentColor}26`
                                : qt.isDarkCard
                                ? '0 2px 10px rgba(0, 0, 0, 0.22)'
                                : '0 2px 10px rgba(15, 23, 42, 0.04)';

                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  disabled={isQuizLocked}
                                  onClick={() => {
                                    if (isQuizLocked) return;
                                    setQuizSelections((prev) => ({
                                      ...prev,
                                      [currentSlide.id]: opt.id,
                                    }));
                                  }}
                                  style={{
                                    backgroundColor: bg,
                                    borderColor: bdr,
                                    color: fg,
                                    opacity: isDimmed ? 0.48 : 1,
                                    boxShadow: ringShadow,
                                  }}
                                  className="group w-full h-full text-left px-4 py-3.5 rounded-2xl border-[1.5px] text-[14px] font-semibold transition-all duration-200 enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg enabled:active:translate-y-0 disabled:cursor-default flex items-center justify-between gap-3 min-h-[78px]"
                                >
                                  <span className="flex items-center gap-3.5 min-w-0">
                                    <span
                                      style={{
                                        backgroundColor: medallionBg,
                                        color: medallionFg,
                                        borderColor:
                                          showCorrect || showWrong || isSelected
                                            ? 'transparent'
                                            : `${tileAccent}35`,
                                      }}
                                      className="w-10 h-10 rounded-xl border text-[13px] font-extrabold flex items-center justify-center shrink-0 transition-transform duration-200 group-enabled:group-hover:scale-105"
                                    >
                                      {showCorrect ? '✓' : showWrong ? '✕' : String.fromCharCode(65 + idx)}
                                    </span>
                                    <span className="leading-snug">{opt.text}</span>
                                  </span>
                                  <span
                                    style={{
                                      backgroundColor: showCorrect
                                        ? '#10B981'
                                        : showWrong
                                        ? '#F43F5E'
                                        : isSelected
                                        ? qt.accentColor
                                        : 'transparent',
                                      borderColor: showCorrect
                                        ? '#10B981'
                                        : showWrong
                                        ? '#F43F5E'
                                        : isSelected
                                        ? qt.accentColor
                                        : qt.isDarkCard
                                        ? 'rgba(148,163,184,0.35)'
                                        : 'rgba(15,23,42,0.16)',
                                      color:
                                        showCorrect || showWrong || isSelected
                                          ? '#FFFFFF'
                                          : 'transparent',
                                    }}
                                    className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 text-[11px] font-extrabold transition-all"
                                  >
                                    {showWrong ? '✕' : '✓'}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* 2. Multi-Select — Luminous Frosted Floating Option Cards */}
                        {q.quizType === 'multi-select' && (
                          <div className="grid grid-cols-2 gap-3.5 h-full max-h-[268px]">
                            {q.options.map((opt, idx) => {
                              const isSelected = (multiSelections[currentSlide.id] ?? []).includes(opt.id);
                              const showCorrect = Boolean(revealCorrectAnswers && opt.isCorrect);
                              const showWrong = Boolean(slideResult && isSelected && !opt.isCorrect);
                              const isDimmed = Boolean(isQuizLocked && !isSelected && !opt.isCorrect);
                              const tileAccent =
                                qt.tileAccents?.[idx % (qt.tileAccents.length || 1)] ??
                                qt.accentColor;

                              const bg = showWrong
                                ? qt.isDarkCard
                                  ? 'rgba(136, 19, 55, 0.55)'
                                  : '#FFF1F2'
                                : showCorrect
                                ? qt.isDarkCard
                                  ? 'rgba(6, 78, 59, 0.55)'
                                  : '#ECFDF5'
                                : isSelected
                                ? qt.optionSelectedBg ?? qt.primaryTone.softBg
                                : qt.optionBg;

                              const bdr = showWrong
                                ? '#F43F5E'
                                : showCorrect
                                ? '#10B981'
                                : isSelected
                                ? qt.accentColor
                                : qt.optionBorder;

                              const fg = showWrong
                                ? qt.isDarkCard
                                  ? '#FFE4E6'
                                  : '#9F1239'
                                : showCorrect
                                ? qt.isDarkCard
                                  ? '#ECFDF5'
                                  : '#065F46'
                                : qt.optionText;

                              const medallionBg = showWrong
                                ? '#F43F5E'
                                : showCorrect
                                ? '#10B981'
                                : isSelected
                                ? qt.accentColor
                                : qt.isDarkCard
                                ? `${tileAccent}28`
                                : `${tileAccent}16`;

                              const medallionFg =
                                showWrong || showCorrect || isSelected ? '#FFFFFF' : tileAccent;

                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  disabled={isQuizLocked}
                                  onClick={() => toggleMultiId(opt.id)}
                                  style={{
                                    backgroundColor: bg,
                                    borderColor: bdr,
                                    color: fg,
                                    opacity: isDimmed ? 0.48 : 1,
                                    boxShadow:
                                      showCorrect || showWrong || isSelected
                                        ? qt.optionSelectedRing
                                        : qt.isDarkCard
                                        ? '0 2px 10px rgba(0, 0, 0, 0.22)'
                                        : '0 2px 10px rgba(15, 23, 42, 0.04)',
                                  }}
                                  className="group w-full h-full text-left px-4 py-3.5 rounded-2xl border-[1.5px] text-[14px] font-semibold transition-all duration-200 enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg enabled:active:translate-y-0 disabled:cursor-default flex items-center justify-between gap-3 min-h-[78px]"
                                >
                                  <span className="flex items-center gap-3.5 min-w-0">
                                    <span
                                      style={{
                                        backgroundColor: medallionBg,
                                        color: medallionFg,
                                        borderColor:
                                          showWrong || showCorrect || isSelected
                                            ? 'transparent'
                                            : `${tileAccent}35`,
                                      }}
                                      className="w-10 h-10 rounded-xl border text-[13px] font-extrabold flex items-center justify-center shrink-0 transition-transform duration-200 group-enabled:group-hover:scale-105"
                                    >
                                      {String.fromCharCode(65 + idx)}
                                    </span>
                                    <span className="leading-snug">{opt.text}</span>
                                  </span>
                                  <span
                                    style={{
                                      backgroundColor: showWrong
                                        ? '#F43F5E'
                                        : showCorrect
                                        ? '#10B981'
                                        : isSelected
                                        ? qt.accentColor
                                        : 'transparent',
                                      borderColor: showWrong
                                        ? '#F43F5E'
                                        : showCorrect
                                        ? '#10B981'
                                        : isSelected
                                        ? qt.accentColor
                                        : qt.isDarkCard
                                        ? 'rgba(148,163,184,0.35)'
                                        : 'rgba(15,23,42,0.16)',
                                      color:
                                        showWrong || showCorrect || isSelected
                                          ? '#FFFFFF'
                                          : 'transparent',
                                    }}
                                    className="w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 text-[11px] font-black transition-all"
                                  >
                                    {showWrong ? '✕' : '✓'}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* 3. True / False — Editorial Frosted Tiles */}
                        {q.quizType === 'true-false' && (
                          <div className="grid grid-cols-2 gap-4 h-full max-h-[248px]">
                            {q.options.map((opt, idx) => {
                              const isSelected = quizSelections[currentSlide.id] === opt.id;
                              const isFirst = idx === 0;
                              const showCorrect = Boolean(revealCorrectAnswers && opt.isCorrect);
                              const showWrong = Boolean(slideResult && isSelected && !opt.isCorrect);
                              const isDimmed = Boolean(isQuizLocked && !showCorrect && !showWrong);
                              const tileTint = isFirst ? '#10B981' : '#F43F5E';

                              const bg = showCorrect
                                ? qt.isDarkCard
                                  ? 'rgba(6, 78, 59, 0.55)'
                                  : '#ECFDF5'
                                : showWrong
                                ? qt.isDarkCard
                                  ? 'rgba(136, 19, 55, 0.55)'
                                  : '#FFF1F2'
                                : isSelected
                                ? qt.optionSelectedBg ?? qt.primaryTone.softBg
                                : qt.optionBg;

                              const bdr = showCorrect
                                ? '#10B981'
                                : showWrong
                                ? '#F43F5E'
                                : isSelected
                                ? qt.accentColor
                                : qt.optionBorder;

                              const fg = showCorrect
                                ? qt.isDarkCard
                                  ? '#ECFDF5'
                                  : '#065F46'
                                : showWrong
                                ? qt.isDarkCard
                                  ? '#FFE4E6'
                                  : '#9F1239'
                                : qt.optionText;

                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  disabled={isQuizLocked}
                                  onClick={() => {
                                    if (isQuizLocked) return;
                                    setQuizSelections((prev) => ({
                                      ...prev,
                                      [currentSlide.id]: opt.id,
                                    }));
                                  }}
                                  style={{
                                    backgroundColor: bg,
                                    borderColor: bdr,
                                    color: fg,
                                    opacity: isDimmed ? 0.48 : 1,
                                    boxShadow:
                                      isSelected || showCorrect || showWrong
                                        ? qt.optionSelectedRing
                                        : qt.isDarkCard
                                        ? '0 2px 10px rgba(0, 0, 0, 0.22)'
                                        : '0 2px 10px rgba(15, 23, 42, 0.04)',
                                  }}
                                  className="group h-full px-6 py-6 rounded-2xl border-[1.5px] text-center font-display font-bold text-xl transition-all duration-200 enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg enabled:active:translate-y-0 disabled:cursor-default flex flex-col items-center justify-center gap-3.5"
                                >
                                  <span
                                    style={{
                                      backgroundColor: showCorrect
                                        ? '#10B981'
                                        : showWrong
                                        ? '#F43F5E'
                                        : isSelected
                                        ? qt.accentColor
                                        : `${tileTint}1A`,
                                      color:
                                        showCorrect || showWrong || isSelected
                                          ? '#FFFFFF'
                                          : tileTint,
                                    }}
                                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-extrabold transition-transform duration-200 group-enabled:group-hover:scale-105"
                                  >
                                    {isFirst ? '✓' : '✕'}
                                  </span>
                                  <span>{opt.text}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* 4. Drag & Drop — Multi-Item Category Zones & 1-to-1 Targets */}
                        {q.quizType === 'drag-drop' && (() => {
                          const placements = dragDropAnswers[currentSlide.id] ?? {};
                          const rawTargets = q.options
                            .map((o) => (o.dropZone || o.matchTarget || `Target ${o.id}`).trim())
                            .filter(Boolean);
                          const targets = Array.from(new Set(rawTargets));
                          const placedItemIds = new Set(Object.keys(placements));
                          const placedRatio =
                            q.options.length > 0
                              ? Math.round((placedItemIds.size / q.options.length) * 100)
                              : 0;

                          return (
                            <div className="space-y-3">
                              <div
                                style={{ backgroundColor: qt.pollTrackBg }}
                                className="h-2 w-full rounded-full overflow-hidden"
                              >
                                <div
                                  style={{
                                    width: `${placedRatio}%`,
                                    backgroundColor:
                                      placedRatio === 100 ? '#15803D' : qt.secondaryTone.solid,
                                  }}
                                  className="h-full rounded-full transition-all duration-300"
                                />
                              </div>

                              <div className="grid grid-cols-12 gap-4 items-start">
                                <div className="col-span-6 space-y-2">
                                  <div
                                    style={{ color: qt.mutedText }}
                                    className="text-[11px] font-bold uppercase tracking-wider flex items-center justify-between"
                                  >
                                    <span style={{ color: qt.primaryTone.softText }}>Kartu Jawaban</span>
                                    <span className="font-medium normal-case">Seret atau klik kartu</span>
                                  </div>
                                  {q.options.map((opt, idx) => {
                                    const isPlaced = placedItemIds.has(opt.id);
                                    const isPicked = selectedDragItemId === opt.id;
                                    return (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        disabled={isQuizLocked}
                                        draggable={!isPlaced && !isQuizLocked}
                                        onDragStart={(e) => {
                                          if (isQuizLocked) return;
                                          e.dataTransfer.setData('text/plain', opt.id);
                                          setSelectedDragItemId(opt.id);
                                        }}
                                        onClick={() => {
                                          if (isQuizLocked) return;
                                          if (isPlaced) {
                                            handleRemoveDragDrop(opt.id);
                                          } else {
                                            setSelectedDragItemId((prev) =>
                                              prev === opt.id ? null : opt.id
                                            );
                                          }
                                        }}
                                        style={{
                                          backgroundColor: isPicked
                                            ? qt.secondaryTone.solid
                                            : qt.optionBg,
                                          borderColor: isPicked
                                            ? qt.secondaryTone.solid
                                            : qt.optionBorder,
                                          borderBottomColor: isPicked
                                            ? qt.secondaryTone.lip
                                            : qt.optionLip,
                                          color: isPicked
                                            ? qt.secondaryTone.onSolid
                                            : qt.optionText,
                                          opacity: isPlaced ? 0.45 : 1,
                                        }}
                                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border border-b-[3px] text-xs font-semibold flex items-center justify-between gap-2.5 transition-all duration-150 ${
                                          isQuizLocked
                                            ? 'cursor-default'
                                            : isPlaced
                                            ? 'cursor-pointer'
                                            : 'cursor-grab active:cursor-grabbing hover:-translate-y-0.5 hover:shadow-md'
                                        }`}
                                      >
                                        <span className="flex items-center gap-2.5 min-w-0">
                                          <GripVertical className="w-4 h-4 shrink-0 opacity-60" />
                                          <span
                                            style={{
                                              backgroundColor: isPicked
                                                ? 'rgba(255,255,255,0.22)'
                                                : qt.primaryTone.solid,
                                              color: isPicked
                                                ? qt.secondaryTone.onSolid
                                                : qt.primaryTone.onSolid,
                                            }}
                                            className="w-6 h-6 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center shrink-0"
                                          >
                                            {String(idx + 1).padStart(2, '0')}
                                          </span>
                                          <span className={`leading-snug ${isPlaced ? 'line-through' : ''}`}>
                                            {opt.text}
                                          </span>
                                        </span>
                                        {isPlaced ? (
                                          <span style={{ color: qt.mutedText }} className="text-[10px] font-semibold shrink-0">
                                            Lepas ↺
                                          </span>
                                        ) : isPicked ? (
                                          <span
                                            style={{
                                              backgroundColor: 'rgba(255,255,255,0.22)',
                                              color: qt.secondaryTone.onSolid,
                                            }}
                                            className="px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0"
                                          >
                                            Pilih Zona →
                                          </span>
                                        ) : null}
                                      </button>
                                    );
                                  })}
                                </div>

                                <div className="col-span-6 space-y-2.5">
                                  <div
                                    style={{ color: qt.mutedText }}
                                    className="text-[11px] font-bold uppercase tracking-wider flex items-center justify-between"
                                  >
                                    <span style={{ color: qt.secondaryTone.softText }}>Zona Target</span>
                                    <span className="font-medium normal-case">Lepaskan kartu ke sini</span>
                                  </div>
                                  {targets.map((targetLabel, tIdx) => {
                                    const placedOptsInZone = Object.entries(placements)
                                      .filter(([, t]) => t === targetLabel)
                                      .map(([optId]) => {
                                        const optIdx = q.options.findIndex((o) => o.id === optId);
                                        return optIdx >= 0 ? { opt: q.options[optIdx], optIdx } : null;
                                      })
                                      .filter((x): x is { opt: typeof q.options[number]; optIdx: number } => Boolean(x));

                                    const isHovering = dragOverTarget === targetLabel;
                                    const hasItems = placedOptsInZone.length > 0;
                                    const allCorrectInZone =
                                      revealCorrectAnswers &&
                                      hasItems &&
                                      placedOptsInZone.every(
                                        ({ opt }) =>
                                          ((opt.dropZone || opt.matchTarget) ?? '').trim() === targetLabel
                                      );
                                    const anyWrongInZone =
                                      Boolean(slideResult) &&
                                      placedOptsInZone.some(
                                        ({ opt }) =>
                                          ((opt.dropZone || opt.matchTarget) ?? '').trim() !== targetLabel
                                      );

                                    const slotBorderColor = allCorrectInZone
                                      ? '#15803D'
                                      : anyWrongInZone
                                      ? '#DC2626'
                                      : isHovering || hasItems || selectedDragItemId
                                      ? qt.secondaryTone.solid
                                      : qt.optionBorder;

                                    return (
                                      <div
                                        key={targetLabel}
                                        role="button"
                                        tabIndex={isQuizLocked ? -1 : 0}
                                        onDragOver={(e) => {
                                          if (isQuizLocked) return;
                                          e.preventDefault();
                                          setDragOverTarget(targetLabel);
                                        }}
                                        onDragLeave={() => setDragOverTarget(null)}
                                        onDrop={(e) => {
                                          e.preventDefault();
                                          if (isQuizLocked) return;
                                          const draggedId =
                                            e.dataTransfer.getData('text/plain') || selectedDragItemId;
                                          if (draggedId) {
                                            handleAssignDragDrop(draggedId, targetLabel);
                                          }
                                        }}
                                        onClick={() => {
                                          if (isQuizLocked) return;
                                          if (selectedDragItemId) {
                                            handleAssignDragDrop(selectedDragItemId, targetLabel);
                                          }
                                        }}
                                        onKeyDown={(e) => {
                                          if ((e.key === 'Enter' || e.key === ' ') && !isQuizLocked && selectedDragItemId) {
                                            e.preventDefault();
                                            handleAssignDragDrop(selectedDragItemId, targetLabel);
                                          }
                                        }}
                                        aria-label={`Drop Target ${targetLabel}`}
                                        style={{
                                          backgroundColor: isHovering
                                            ? `${qt.secondaryTone.solid}14`
                                            : qt.bannerBg,
                                          borderColor: slotBorderColor,
                                          color: qt.cardText,
                                          transform: isHovering ? 'scale(1.01)' : undefined,
                                        }}
                                        className={`w-full text-left px-3.5 py-3 rounded-xl border-2 text-xs transition-all duration-150 min-h-[76px] flex flex-col justify-center gap-2 ${
                                          hasItems ? 'border-solid shadow-xs' : 'border-dashed'
                                        } ${!isQuizLocked && selectedDragItemId ? 'cursor-pointer' : ''}`}
                                      >
                                        <div className="flex items-center justify-between gap-2 w-full">
                                          <span className="text-[12px] font-extrabold tracking-tight flex items-center gap-1.5">
                                            <span
                                              style={{
                                                backgroundColor: qt.primaryTone.solid,
                                                color: qt.primaryTone.onSolid,
                                              }}
                                              className="w-5 h-5 rounded-md font-mono text-[10px] font-bold inline-flex items-center justify-center"
                                            >
                                              {String(tIdx + 1).padStart(2, '0')}
                                            </span>
                                            {targetLabel}
                                          </span>
                                          <span
                                            style={{ color: qt.mutedText }}
                                            className="text-[10px] font-mono font-bold"
                                          >
                                            {placedOptsInZone.length} kartu
                                          </span>
                                        </div>

                                        {hasItems ? (
                                          <div className="flex flex-wrap gap-1.5">
                                            {placedOptsInZone.map(({ opt, optIdx }) => {
                                              const expectedZone = (opt.dropZone || opt.matchTarget || '').trim();
                                              const itemOk = revealCorrectAnswers && expectedZone === targetLabel;
                                              const itemWrong = Boolean(slideResult) && expectedZone !== targetLabel;
                                              return (
                                                <span
                                                  key={opt.id}
                                                  style={{
                                                    backgroundColor: itemOk
                                                      ? '#15803D'
                                                      : itemWrong
                                                      ? '#DC2626'
                                                      : qt.secondaryTone.solid,
                                                    color:
                                                      itemOk || itemWrong
                                                        ? '#FFFFFF'
                                                        : qt.secondaryTone.onSolid,
                                                  }}
                                                  className="px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5 text-[11px] font-semibold shadow-xs"
                                                >
                                                  <span className="font-mono font-bold opacity-85">
                                                    {String(optIdx + 1).padStart(2, '0')}
                                                  </span>
                                                  <span>{opt.text}</span>
                                                  {itemOk && <span>✓</span>}
                                                  {itemWrong && <span>✕</span>}
                                                  {!isQuizLocked && (
                                                    <button
                                                      type="button"
                                                      onClick={(ev) => {
                                                        ev.stopPropagation();
                                                        handleRemoveDragDrop(opt.id);
                                                      }}
                                                      title="Lepaskan kartu"
                                                      className="ml-0.5 w-4 h-4 rounded-full bg-black/20 hover:bg-black/40 inline-flex items-center justify-center text-[10px]"
                                                    >
                                                      ×
                                                    </button>
                                                  )}
                                                </span>
                                              );
                                            })}
                                          </div>
                                        ) : (
                                          <span style={{ color: qt.mutedText }} className="text-[11px]">
                                            {selectedDragItemId
                                              ? 'Klik kotak ini untuk menempatkan kartu terpilih'
                                              : 'Seret & lepaskan kartu jawaban ke zona ini'}
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                        {/* 5. Matching — 1 Uniform Prompt Color, 2nd Color When Filled */}
                        {q.quizType === 'matching' && (
                          <div className="space-y-3">
                            {q.options.map((opt, idx) => {
                              const targets = q.options
                                .map((o) => o.matchTarget)
                                .filter(Boolean) as string[];
                              const chosen = matchingAnswers[currentSlide.id]?.[opt.id] ?? '';
                              return (
                                <div key={opt.id} className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center">
                                  <div
                                    style={{
                                      backgroundColor: qt.optionBg,
                                      borderColor: qt.optionBorder,
                                      color: qt.optionText,
                                    }}
                                    className="px-3.5 py-3 rounded-xl border text-sm font-semibold flex items-center gap-3"
                                  >
                                    <span
                                      style={{
                                        backgroundColor: qt.primaryTone.solid,
                                        color: qt.primaryTone.onSolid,
                                      }}
                                      className="w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0"
                                    >
                                      {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <span>{opt.text}</span>
                                  </div>
                                  <span
                                    style={{ color: chosen ? qt.secondaryTone.solid : qt.mutedText }}
                                    className="font-bold text-base select-none"
                                  >
                                    →
                                  </span>
                                  <select
                                    aria-label={`Pilih pasangan untuk ${opt.text}`}
                                    disabled={isQuizLocked}
                                    value={chosen}
                                    onChange={(e) => {
                                      if (isQuizLocked) return;
                                      setMatchingAnswers((prev) => ({
                                        ...prev,
                                        [currentSlide.id]: {
                                          ...(prev[currentSlide.id] ?? {}),
                                          [opt.id]: e.target.value,
                                        },
                                      }));
                                    }}
                                    style={{
                                      backgroundColor: qt.inputBg,
                                      borderColor: chosen ? qt.secondaryTone.solid : qt.inputBorder,
                                      color: qt.cardText,
                                    }}
                                    className="px-3.5 py-3 rounded-xl border-2 text-sm font-semibold transition-colors"
                                  >
                                    <option value="">— Pilih pasangan —</option>
                                    {targets.map((t) => (
                                      <option key={t} value={t}>
                                        {t}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* 6. Sequence / Ordering — 1 Uniform Clean Card Color */}
                        {q.quizType === 'sequence' && (
                          <div className="space-y-2.5">
                            {seqOrder.map((optId, idx) => {
                              const opt = q.options.find((o) => o.id === optId);
                              if (!opt) return null;
                              return (
                                <div
                                  key={opt.id}
                                  draggable={!isQuizLocked}
                                  onDragStart={(e) => {
                                    if (isQuizLocked) return;
                                    e.dataTransfer.setData('text/plain', String(idx));
                                  }}
                                  onDragOver={(e) => e.preventDefault()}
                                  onDrop={(e) => {
                                    e.preventDefault();
                                    if (isQuizLocked) return;
                                    const fromIdx = Number(e.dataTransfer.getData('text/plain'));
                                    if (!Number.isNaN(fromIdx) && fromIdx !== idx) {
                                      const next = [...seqOrder];
                                      const [moved] = next.splice(fromIdx, 1);
                                      next.splice(idx, 0, moved);
                                      setSequenceAnswers((prev) => ({
                                        ...prev,
                                        [currentSlide.id]: next,
                                      }));
                                    }
                                  }}
                                  style={{
                                    backgroundColor: qt.optionBg,
                                    borderColor: qt.optionBorder,
                                    borderBottomColor: qt.optionLip,
                                    color: qt.optionText,
                                  }}
                                  className={`px-4 py-3 rounded-xl border border-b-[3px] flex items-center justify-between gap-3 transition-all ${
                                    isQuizLocked
                                      ? 'cursor-default'
                                      : 'cursor-grab active:cursor-grabbing hover:-translate-y-0.5'
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <GripVertical className="w-4 h-4 shrink-0 opacity-50" />
                                    <span
                                      style={{
                                        backgroundColor: qt.primaryTone.solid,
                                        color: qt.primaryTone.onSolid,
                                      }}
                                      className="w-7 h-7 rounded-lg font-mono text-xs font-extrabold flex items-center justify-center shrink-0"
                                    >
                                      {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <span className="text-sm font-semibold">{opt.text}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      disabled={isQuizLocked || idx === 0}
                                      onClick={() => moveSeqItem(idx, -1)}
                                      aria-label={`Pindah ke atas ${opt.text}`}
                                      style={{
                                        backgroundColor: qt.bannerBg,
                                        borderColor: qt.optionBorder,
                                        color: qt.cardText,
                                      }}
                                      className="p-1.5 rounded-lg border disabled:opacity-30 hover:opacity-85 transition-opacity"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isQuizLocked || idx === seqOrder.length - 1}
                                      onClick={() => moveSeqItem(idx, 1)}
                                      aria-label={`Pindah ke bawah ${opt.text}`}
                                      style={{
                                        backgroundColor: qt.bannerBg,
                                        borderColor: qt.optionBorder,
                                        color: qt.cardText,
                                      }}
                                      className="p-1.5 rounded-lg border disabled:opacity-30 hover:opacity-85 transition-opacity"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* 7. Fill in the Blank — Clean Centered Input Frame */}
                        {q.quizType === 'fill-blank' && (
                          <div
                            style={{
                              backgroundColor: qt.bannerBg,
                              borderColor: qt.cardBorder,
                            }}
                            className="p-6 rounded-2xl border space-y-2.5"
                          >
                            <label
                              style={{ color: qt.primaryTone.softText }}
                              className="block text-xs font-bold uppercase tracking-wider"
                            >
                              Ketik Jawaban Anda
                            </label>
                            <input
                              type="text"
                              disabled={isQuizLocked}
                              value={textAnswers[currentSlide.id] ?? ''}
                              onChange={(e) => {
                                if (isQuizLocked) return;
                                setTextAnswers((prev) => ({
                                  ...prev,
                                  [currentSlide.id]: e.target.value,
                                }));
                              }}
                              placeholder="Tulis kata atau frasa kunci jawaban di sini..."
                              style={{
                                backgroundColor: qt.inputBg,
                                borderColor: (textAnswers[currentSlide.id] ?? '').trim()
                                  ? qt.secondaryTone.solid
                                  : qt.inputBorder,
                                color: qt.cardText,
                              }}
                              className="w-full px-5 py-4 rounded-xl border-2 text-base font-semibold focus:outline-none transition-colors disabled:opacity-80"
                            />
                          </div>
                        )}

                        {/* 8. Numeric Scale — 1 Uniform Option Color, 2nd Color for Active Value */}
                        {q.quizType === 'numeric-scale' && (() => {
                          const sMin = q.scaleMin ?? 1;
                          const sMax = q.scaleMax ?? 5;
                          const sStep = Math.max(1, q.scaleStep ?? 1);
                          const currentVal = numericAnswers[currentSlide.id] ?? sMin;
                          const totalSteps = Math.floor((sMax - sMin) / sStep) + 1;
                          const useButtons = totalSteps > 1 && totalSteps <= 11;
                          const values: number[] = [];
                          if (useButtons) {
                            for (let v = sMin; v <= sMax; v += sStep) values.push(v);
                          }
                          return (
                            <div className="space-y-4">
                              {useButtons ? (
                                <div className="flex flex-wrap gap-3">
                                  {values.map((val) => {
                                    const active = currentVal === val;
                                    return (
                                      <button
                                        key={val}
                                        type="button"
                                        disabled={isQuizLocked}
                                        onClick={() => {
                                          if (isQuizLocked) return;
                                          setNumericAnswers((prev) => ({
                                            ...prev,
                                            [currentSlide.id]: val,
                                          }));
                                        }}
                                        style={{
                                          backgroundColor: active
                                            ? qt.secondaryTone.solid
                                            : qt.optionBg,
                                          borderColor: active
                                            ? qt.secondaryTone.solid
                                            : qt.optionBorder,
                                          borderBottomColor: active
                                            ? qt.secondaryTone.lip
                                            : qt.optionLip,
                                          color: active
                                            ? qt.secondaryTone.onSolid
                                            : qt.optionText,
                                          transform: active ? 'translateY(-3px)' : undefined,
                                        }}
                                        className="flex-1 min-w-[58px] h-20 rounded-2xl border border-b-[4px] font-mono font-extrabold text-2xl tabular-nums transition-all duration-150 disabled:cursor-default"
                                      >
                                        {val}
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : (
                                <div
                                  style={{
                                    backgroundColor: qt.bannerBg,
                                    borderColor: qt.cardBorder,
                                  }}
                                  className="space-y-3 p-5 rounded-2xl border"
                                >
                                  <div className="flex items-center justify-between">
                                    <span style={{ color: qt.mutedText }} className="text-xs font-semibold">
                                      Geser untuk memilih nilai:
                                    </span>
                                    <span
                                      style={{
                                        backgroundColor: qt.secondaryTone.solid,
                                        color: qt.secondaryTone.onSolid,
                                      }}
                                      className="px-4 py-1.5 rounded-lg font-mono font-extrabold text-xl tabular-nums"
                                    >
                                      {currentVal}
                                    </span>
                                  </div>
                                  <input
                                    type="range"
                                    disabled={isQuizLocked}
                                    min={sMin}
                                    max={sMax}
                                    step={sStep}
                                    value={currentVal}
                                    onChange={(e) => {
                                      if (isQuizLocked) return;
                                      setNumericAnswers((prev) => ({
                                        ...prev,
                                        [currentSlide.id]: Number(e.target.value),
                                      }));
                                    }}
                                    style={{ accentColor: qt.secondaryTone.solid }}
                                    className="w-full h-2.5 rounded-lg cursor-pointer disabled:cursor-default disabled:opacity-75"
                                  />
                                </div>
                              )}
                              <div
                                style={{ color: qt.mutedText }}
                                className="flex items-center justify-between text-xs font-semibold"
                              >
                                <span style={{ color: qt.primaryTone.softText }}>
                                  {q.scaleMinLabel || `Min: ${sMin}`}
                                </span>
                                <span style={{ color: qt.primaryTone.softText }}>
                                  {q.scaleMaxLabel || `Maks: ${sMax}`}
                                </span>
                              </div>
                            </div>
                          );
                        })()}

                        {/* 9. Live Polling — Modern Tactile Frosted Option Cards */}
                        {q.quizType === 'poll' && (
                          <div className="grid grid-cols-2 gap-3.5 h-full max-h-[268px]">
                            {q.options.map((opt, idx) => {
                              const isSelected = userPollChoices.includes(opt.id);
                              const votes = pollCounts[opt.id] ?? 0;
                              const pct =
                                totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
                              const isLeader =
                                showPollMetrics && totalVotes > 0 && votes === maxPollVotes;
                              const tileAccent =
                                qt.tileAccents?.[idx % (qt.tileAccents.length || 1)] ??
                                qt.accentColor;

                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  disabled={hasVotedPoll}
                                  onClick={() => {
                                    if (q.pollAllowMultiple) {
                                      toggleMultiId(opt.id);
                                    } else {
                                      setQuizSelections((prev) => ({
                                        ...prev,
                                        [currentSlide.id]: opt.id,
                                      }));
                                    }
                                  }}
                                  style={{
                                    backgroundColor: isSelected
                                      ? qt.optionSelectedBg ?? qt.primaryTone.softBg
                                      : qt.optionBg,
                                    borderColor: isSelected
                                      ? qt.accentColor
                                      : isLeader
                                      ? `${qt.accentColor}77`
                                      : qt.optionBorder,
                                    color: qt.optionText,
                                    boxShadow: isSelected
                                      ? qt.optionSelectedRing ?? `0 0 0 3px ${qt.accentColor}26`
                                      : qt.isDarkCard
                                      ? '0 2px 10px rgba(0, 0, 0, 0.22)'
                                      : '0 2px 10px rgba(15, 23, 42, 0.04)',
                                  }}
                                  className={`group relative w-full h-full text-left px-4 py-4 rounded-2xl border-[1.5px] overflow-hidden transition-all duration-200 enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg enabled:active:translate-y-0 disabled:cursor-default flex flex-col ${
                                    showPollMetrics
                                      ? 'justify-between gap-2.5 min-h-[86px]'
                                      : 'justify-center min-h-[84px]'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-3">
                                    <span className="flex items-center gap-3.5 font-semibold text-[14px] min-w-0">
                                      <span
                                        style={{
                                          backgroundColor: isSelected
                                            ? qt.accentColor
                                            : qt.isDarkCard
                                            ? `${tileAccent}28`
                                            : `${tileAccent}16`,
                                          color: isSelected ? '#FFFFFF' : tileAccent,
                                          borderColor: isSelected
                                            ? 'transparent'
                                            : `${tileAccent}35`,
                                        }}
                                        className="w-10 h-10 rounded-xl border text-[13px] font-extrabold flex items-center justify-center shrink-0 transition-transform duration-200 group-enabled:group-hover:scale-105"
                                      >
                                        {isSelected ? '✓' : String.fromCharCode(65 + idx)}
                                      </span>
                                      <span className="leading-snug">{opt.text}</span>
                                    </span>

                                    {!showPollMetrics && (
                                      <span
                                        style={{
                                          backgroundColor: isSelected
                                            ? qt.accentColor
                                            : 'transparent',
                                          borderColor: isSelected
                                            ? qt.accentColor
                                            : qt.isDarkCard
                                            ? 'rgba(148,163,184,0.35)'
                                            : 'rgba(15,23,42,0.16)',
                                          color: isSelected ? '#FFFFFF' : 'transparent',
                                        }}
                                        className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 text-[11px] font-extrabold transition-all"
                                      >
                                        ✓
                                      </span>
                                    )}

                                    {showPollMetrics && (
                                      <span className="flex flex-col items-end shrink-0 leading-none">
                                        <span
                                          style={{ color: qt.accentColor }}
                                          className="text-lg font-mono font-extrabold tabular-nums"
                                        >
                                          {pct}%
                                        </span>
                                        <span
                                          style={{ color: qt.mutedText }}
                                          className="text-[11px] font-mono font-semibold tabular-nums mt-0.5"
                                        >
                                          {votes} suara
                                        </span>
                                      </span>
                                    )}
                                  </div>

                                  {showPollMetrics && (
                                    <div className="space-y-1.5">
                                      <div
                                        style={{ backgroundColor: qt.pollTrackBg }}
                                        className="h-2 w-full rounded-full overflow-hidden"
                                      >
                                        <div
                                          style={{
                                            width: `${pct}%`,
                                            background: qt.topBarGradient,
                                          }}
                                          className="h-full rounded-full transition-all duration-700 ease-out"
                                        />
                                      </div>
                                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                                        <span
                                          style={{
                                            color: isSelected || isLeader
                                              ? qt.accentColor
                                              : qt.mutedText,
                                          }}
                                        >
                                          {isSelected
                                            ? '✓ Pilihan Anda'
                                            : isLeader
                                            ? 'Suara Terbanyak'
                                            : 'Partisipasi'}
                                        </span>
                                      </div>
                                    </div>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Anchored Translucent Footer & Refined Semantic Feedback */}
                      <div
                        style={{
                          backgroundColor: qt.glassFooterBg ?? qt.footerBg,
                          borderTopColor: qt.editorialHeaderBorder ?? qt.cardBorder,
                        }}
                        className="shrink-0 px-7 py-4 border-t backdrop-blur-md flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0 flex-1">
                          {slideResult ? (
                            <div
                              style={
                                slideResult.isPoll
                                  ? {
                                      backgroundColor: qt.primaryTone.softBg,
                                      borderColor: qt.primaryTone.softBorder,
                                      color: qt.cardText,
                                    }
                                  : undefined
                              }
                              className={`px-4 py-2.5 rounded-2xl border text-[12.5px] font-medium flex items-start gap-2.5 max-h-[104px] overflow-y-auto ${
                                slideResult.isPoll
                                  ? ''
                                  : slideResult.isCorrect
                                  ? qt.isDarkCard
                                    ? 'bg-emerald-950/75 border-emerald-500/40 text-emerald-100'
                                    : 'bg-emerald-50/95 border-emerald-200/90 text-emerald-950'
                                  : qt.isDarkCard
                                  ? 'bg-rose-950/75 border-rose-500/40 text-rose-100'
                                  : 'bg-rose-50/95 border-rose-200/90 text-rose-950'
                              }`}
                            >
                              {slideResult.isPoll ? (
                                <BarChart3
                                  style={{ color: qt.accentColor }}
                                  className="w-4 h-4 shrink-0 mt-0.5"
                                />
                              ) : slideResult.isCorrect ? (
                                <CheckCircle2
                                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                                    qt.isDarkCard ? 'text-emerald-400' : 'text-emerald-600'
                                  }`}
                                />
                              ) : (
                                <XCircle
                                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                                    qt.isDarkCard ? 'text-rose-400' : 'text-rose-600'
                                  }`}
                                />
                              )}
                              <span className="whitespace-normal break-words leading-relaxed">
                                {slideResult.feedback}
                                {!slideResult.isPoll && (
                                  <>
                                    <span className="font-mono font-bold tabular-nums">
                                      {' '}({slideResult.earnedPoints}/{slideResult.maxPoints} poin)
                                    </span>
                                    {!slideResult.isCorrect && attemptsRemaining > 0 && (
                                      <span className="font-bold">
                                        {' '}· Sisa {attemptsRemaining} percobaan lagi.
                                      </span>
                                    )}
                                  </>
                                )}
                              </span>
                            </div>
                          ) : (
                            <p
                              style={{ color: qt.mutedText }}
                              className="text-xs font-medium leading-snug"
                            >
                              {footerStatusText}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          {q.quizType === 'drag-drop' && placedDdCount > 0 && !isQuizLocked && (
                            <button
                              type="button"
                              onClick={() =>
                                setDragDropAnswers((prev) => ({
                                  ...prev,
                                  [currentSlide.id]: {},
                                }))
                              }
                              style={{ color: qt.mutedText }}
                              className="text-xs font-semibold hover:underline px-2 py-1"
                            >
                              Reset
                            </button>
                          )}
                          {isPoll && hasVotedPoll && (
                            <button
                              type="button"
                              onClick={() => {
                                setPollVoted((prev) => ({ ...prev, [currentSlide.id]: false }));
                                setQuizResults((prev) => {
                                  const next = { ...prev };
                                  delete next[currentSlide.id];
                                  return next;
                                });
                              }}
                              style={{ color: qt.mutedText }}
                              className="text-xs font-semibold hover:underline px-2 py-1"
                            >
                              Vote Ulang
                            </button>
                          )}
                          {!isPoll && scoreSummary.answeredCount > 0 && (
                            <button
                              type="button"
                              onClick={() => handleFinishCourse()}
                              title="Lihat rekap total skor seluruh kuis"
                              style={{
                                backgroundColor: qt.glassStatBg ?? qt.bannerBg,
                                borderColor: qt.glassStatBorder ?? qt.optionBorder,
                                color: qt.cardText,
                              }}
                              className="px-3.5 py-2.5 rounded-xl border text-xs font-bold tabular-nums shrink-0 hover:opacity-85 transition-opacity whitespace-nowrap"
                            >
                              Total Skor: {scoreSummary.percentage}%
                            </button>
                          )}
                          {(isChromeless || !isSingleSlideMode) && slideResult && (
                            <button
                              type="button"
                              data-testid="quiz-lanjut-btn"
                              onClick={() => {
                                if (currentIndex < course.slides.length - 1) {
                                  goToSlideIndex(currentIndex + 1);
                                } else {
                                  handleFinishCourse();
                                }
                              }}
                              className="btn-lanjut-pulse px-4 py-2.5 rounded-xl text-white text-xs font-extrabold shrink-0 cursor-pointer whitespace-nowrap"
                            >
                              {currentIndex < course.slides.length - 1
                                ? 'Lanjut →'
                                : 'Lihat Total Skor →'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={handleSubmitQuiz}
                            disabled={isQuizLocked}
                            style={{
                              background: qt.ctaGradient,
                              color: '#FFFFFF',
                              boxShadow: isQuizLocked
                                ? 'none'
                                : `0 8px 20px -4px rgba(${qt.accentRgb ?? '2, 132, 199'}, 0.42)`,
                            }}
                            className="px-6 py-2.5 rounded-xl text-sm font-bold transition-all enabled:hover:brightness-110 enabled:hover:-translate-y-0.5 enabled:active:translate-y-0 disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap"
                          >
                            {isPoll
                              ? hasVotedPoll
                                ? 'Suara Terkirim ✓'
                                : 'Kirim Suara →'
                              : hasAnsweredCorrectly
                              ? 'Jawaban Benar ✓'
                              : isQuizLocked
                              ? 'Percobaan Selesai'
                              : attemptsUsed > 0 && maxAttempts > 1
                              ? `Coba Lagi (${attemptsRemaining}x) →`
                              : 'Kirim Jawaban →'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Active Overlay Layer with Behavior Controls, Transition & Layer Audio */}
                {overlayLayer && (
                  <>
                    {(overlayLayer.dimBaseLayer ||
                      overlayLayer.backdropBlurPx ||
                      overlayLayer.preventBaseClick ||
                      overlayLayer.closeOnOutsideClick !== false) && (
                      <div
                        onClick={
                          overlayLayer.closeOnOutsideClick !== false
                            ? () => setActiveLayerId(null)
                            : undefined
                        }
                        style={{
                          backgroundColor:
                            overlayLayer.templateType === 'lightbox-media'
                              ? 'rgba(15, 23, 42, 0.78)'
                              : overlayLayer.templateType === 'glass-card'
                              ? 'rgba(15, 23, 42, 0.16)'
                              : overlayLayer.dimBaseLayer
                              ? 'rgba(2, 6, 23, 0.55)'
                              : 'transparent',
                          backdropFilter: overlayLayer.backdropBlurPx
                            ? `blur(${overlayLayer.backdropBlurPx}px)`
                            : overlayLayer.dimBaseLayer
                            ? 'blur(2px)'
                            : undefined,
                          WebkitBackdropFilter: overlayLayer.backdropBlurPx
                            ? `blur(${overlayLayer.backdropBlurPx}px)`
                            : overlayLayer.dimBaseLayer
                            ? 'blur(2px)'
                            : undefined,
                        }}
                        className="absolute inset-0 z-30"
                      />
                    )}
                    <div
                      key={`overlay-layer-${overlayLayer.id}-${replayNonce}`}
                      className={`absolute inset-0 z-40 pointer-events-none ${
                        overlayLayer.transitionIn && overlayLayer.transitionIn !== 'none'
                          ? `trans-${overlayLayer.transitionIn}`
                          : ''
                      }`}
                      style={
                        overlayLayer.transitionDurationMs
                          ? { animationDuration: `${overlayLayer.transitionDurationMs}ms` }
                          : undefined
                      }
                    >
                      {overlayLayer.elements.map((el) => (
                        <div key={el.id} className="pointer-events-auto">
                          {renderPlayElement(el)}
                        </div>
                      ))}
                      {overlayLayer.carouselConfig && (
                        <CarouselLayerOverlay
                          config={overlayLayer.carouselConfig}
                          onClose={() => setActiveLayerId(null)}
                        />
                      )}
                      {overlayLayer.lightboxConfig && (
                        <LightboxMediaOverlay
                          config={overlayLayer.lightboxConfig}
                          onClose={() => setActiveLayerId(null)}
                        />
                      )}
                      {overlayLayer.showCloseButton &&
                        !overlayLayer.carouselConfig &&
                        !overlayLayer.lightboxConfig && (
                          <button
                            type="button"
                            onClick={() => setActiveLayerId(null)}
                            aria-label={`Tutup layer ${overlayLayer.name}`}
                            className="pointer-events-auto absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-900/85 hover:bg-slate-900 text-white border border-white/25 shadow-lg flex items-center justify-center transition-transform hover:scale-105"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      {overlayLayer.audio?.src && (
                        <button
                          type="button"
                          onClick={() => {
                            const a = layerAudioRef.current;
                            if (!a) return;
                            if (a.paused) {
                              a.play().then(() => setIsLayerAudioPlaying(true)).catch(() => {});
                            } else {
                              a.pause();
                              setIsLayerAudioPlaying(false);
                            }
                          }}
                          title="Putar / Jeda Audio Layer"
                          className={`pointer-events-auto absolute top-3 ${
                            overlayLayer.showCloseButton ? 'right-13' : 'right-3'
                          } px-2.5 py-1 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white text-[11px] font-semibold flex items-center gap-1.5 border border-white/20 shadow-md`}
                        >
                          {isLayerAudioPlaying ? (
                            <Pause className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Play className="w-3 h-3 text-sky-400" />
                          )}
                          <span>Audio: {overlayLayer.name}</span>
                        </button>
                      )}
                    </div>
                  </>
                )}

                {/* Accessible Broadcast-Grade Closed Captions (CC) Overlay Bar */}
                {activeCaptionCue &&
                  (() => {
                    const lineCue = getSingleLineCaptionWindow(activeCaptionCue, captionClock, 54, 9);
                    const lineWords = lineCue.text.trim().split(/\s+/).filter(Boolean);
                    const activeWordIdx =
                      activeCaptionAnim === 'karaoke-pop'
                        ? computeKaraokeWordIndex(lineCue, captionClock)
                        : -1;
                    const ccFontPx =
                      course.settings.captionFontSize === 'sm'
                        ? 12
                        : course.settings.captionFontSize === 'lg'
                        ? 17
                        : 14;
                    const ccPosClass =
                      course.settings.captionPosition === 'top' ? 'top-3.5' : 'bottom-3.5';
                    const ccBgAlpha =
                      typeof course.settings.captionBgOpacity === 'number'
                        ? Math.max(0.2, Math.min(1, course.settings.captionBgOpacity))
                        : undefined;
                    return (
                      <div
                        key={lineCue.id}
                        role="region"
                        aria-label="Subtitle Closed Captions"
                        data-testid="cc-overlay"
                        style={{
                          fontSize: `${ccFontPx}px`,
                          ...(ccBgAlpha !== undefined
                            ? { backgroundColor: `rgba(15, 23, 42, ${ccBgAlpha})` }
                            : {}),
                        }}
                        className={`cc-bar-base ${activeCaptionStyleClass} cc-anim-${activeCaptionAnim} absolute ${ccPosClass} left-1/2 -translate-x-1/2 max-w-[82%] font-medium tracking-[0.01em] text-center z-50 pointer-events-none`}
                      >
                        {activeCaptionAnim === 'karaoke-pop' ? (
                          <span className="inline-flex items-center justify-center flex-wrap gap-x-1.5 gap-y-0.5">
                            {lineWords.map((word, wIdx) => (
                              <span
                                key={`${lineCue.id}-kw-${wIdx}`}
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
                        ) : activeCaptionAnim === 'kinetic-wave' ? (
                          <span className="inline-flex items-center justify-center flex-wrap gap-x-1.5 gap-y-0.5">
                            {lineWords.map((word, wIdx) => (
                              <span
                                key={`${lineCue.id}-wave-${wIdx}`}
                                className="cc-kinetic-word"
                                style={{ '--w-delay': `${wIdx * 55}ms` } as React.CSSProperties}
                              >
                                {word}
                              </span>
                            ))}
                          </span>
                        ) : (
                          <span>{lineCue.text}</span>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
              {stageOverlay}
            </div>
            {viewport !== 'desktop' && !isSingleSlideMode && (
              <div className="w-full flex items-center justify-between gap-2 pt-2.5 px-1">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => {
                    setCurrentIndex((i) => Math.max(0, i - 1));
                    setActiveLayerId(null);
                    setOpenMarkerId(null);
                  }}
                  className="px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-xs font-semibold text-slate-200 flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <div className="w-16 h-1 rounded-full bg-slate-700" />
                <button
                  type="button"
                  onClick={() => {
                    if (currentIndex < course.slides.length - 1) {
                      setCurrentIndex((i) => i + 1);
                      setActiveLayerId(null);
                      setOpenMarkerId(null);
                    } else {
                      handleFinishCourse();
                    }
                  }}
                  className="px-3 py-1 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-xs font-semibold text-white flex items-center gap-1"
                >
                  <span>{currentIndex < course.slides.length - 1 ? 'Next' : 'Selesai'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            </div>
          )}
        </main>
      </div>

      {/* Managed Hidden Audio Elements for Course Background Music, Per-Scene, Per-Slide, and Per-Layer Narration */}
      <audio
        ref={courseBgMusicRef}
        onTimeUpdate={(e) => {
          const target = e.currentTarget;
          const aud = course.backgroundMusic;
          const trimStart = Math.max(0, aud?.trimStart ?? 0);
          const trimEnd = aud?.trimEnd;
          if (typeof trimEnd === 'number' && trimEnd > trimStart && target.currentTime >= trimEnd) {
            if (aud?.loop !== false) {
              target.currentTime = trimStart;
            } else {
              target.pause();
            }
          }
        }}
      />
      <audio
        ref={slideBgMusicRef}
        onTimeUpdate={(e) => {
          const target = e.currentTarget;
          const aud = currentSlide?.backgroundMusic;
          const trimStart = Math.max(0, aud?.trimStart ?? 0);
          const trimEnd = aud?.trimEnd;
          if (typeof trimEnd === 'number' && trimEnd > trimStart && target.currentTime >= trimEnd) {
            if (aud?.loop !== false) {
              target.currentTime = trimStart;
            } else {
              target.pause();
            }
          }
        }}
      />
      <audio
        ref={sceneAudioRef}
        onPlay={() => setIsSceneAudioPlaying(true)}
        onPause={() => setIsSceneAudioPlaying(false)}
        onTimeUpdate={(e) => {
          const target = e.currentTarget;
          const aud = activeScene?.audio;
          const trimStart = Math.max(0, aud?.trimStart ?? 0);
          const trimEnd = aud?.trimEnd;
          if (typeof trimEnd === 'number' && trimEnd > trimStart && target.currentTime >= trimEnd) {
            if (aud?.loop) {
              target.currentTime = trimStart;
            } else {
              target.pause();
              setIsSceneAudioPlaying(false);
            }
          }
        }}
        onEnded={() => setIsSceneAudioPlaying(false)}
      />
      <audio
        ref={slideAudioRef}
        onPlay={() => setIsAudioPlaying(true)}
        onPause={() => setIsAudioPlaying(false)}
        onTimeUpdate={(e) => {
          const target = e.currentTarget;
          const aud = currentSlide?.audio;
          const trimStart = Math.max(0, aud?.trimStart ?? 0);
          const trimEnd = aud?.trimEnd;
          if (typeof trimEnd === 'number' && trimEnd > trimStart && target.currentTime >= trimEnd) {
            if (aud?.loop) {
              target.currentTime = trimStart;
            } else {
              target.pause();
              setIsAudioPlaying(false);
              setAudioEnded(true);
              return;
            }
          }
          const startOffset = Math.max(0, aud?.startTime ?? 0);
          const clipElapsed = Math.max(0, target.currentTime - trimStart);
          const clipTotal =
            typeof trimEnd === 'number' && trimEnd > trimStart
              ? trimEnd - trimStart
              : Math.max(0.1, (aud?.durationSeconds ?? target.duration) - trimStart);
          let fadeFactor = 1;
          const fadeIn = Math.max(0, aud?.fadeInSec ?? 0);
          const fadeOut = Math.max(0, aud?.fadeOutSec ?? 0);
          if (fadeIn > 0 && clipElapsed < fadeIn) {
            fadeFactor = Math.min(fadeFactor, clipElapsed / fadeIn);
          }
          if (fadeOut > 0 && Number.isFinite(clipTotal) && clipTotal - clipElapsed < fadeOut) {
            fadeFactor = Math.min(fadeFactor, Math.max(0, (clipTotal - clipElapsed) / fadeOut));
          }
          target.volume = clampVolume(effectiveAudioVolume * Math.max(0, Math.min(1, fadeFactor)));
          const timelinePos = startOffset + clipElapsed;
          setAudioTimeSec(timelinePos);
        }}
        onEnded={() => {
          setIsAudioPlaying(false);
          setAudioEnded(true);
        }}
      />
      <audio
        ref={layerAudioRef}
        onPlay={() => setIsLayerAudioPlaying(true)}
        onPause={() => setIsLayerAudioPlaying(false)}
        onTimeUpdate={(e) => {
          const target = e.currentTarget;
          const layerAud = activeCustomLayer?.audio;
          const trimStart = Math.max(0, layerAud?.trimStart ?? 0);
          const trimEnd = layerAud?.trimEnd;
          if (typeof trimEnd === 'number' && trimEnd > trimStart && target.currentTime >= trimEnd) {
            if (layerAud?.loop) {
              target.currentTime = trimStart;
            } else {
              target.pause();
              setIsLayerAudioPlaying(false);
              return;
            }
          }
          const startOffset = Math.max(0, layerAud?.startTime ?? 0);
          setLayerAudioTimeSec(startOffset + Math.max(0, target.currentTime - trimStart));
        }}
        onEnded={() => setIsLayerAudioPlaying(false)}
      />
      <audio
        ref={markerAudioRef}
        onPlay={() => setIsMarkerAudioPlaying(true)}
        onPause={() => setIsMarkerAudioPlaying(false)}
        onEnded={() => setIsMarkerAudioPlaying(false)}
      />

      {/* Bottom Storyline Modern Player Navigation, Audio Controls, CC Toggle & Seekbar (Hidden in Chromeless Mode) */}
      {!isChromeless && (
      <footer className="h-14 px-4 sm:px-5 bg-[#1E242B] border-t border-slate-700 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 text-xs text-slate-300 font-mono tabular-nums shrink-0">
          <span>
            Slide {currentIndex + 1} / {course.slides.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>Skor: {scoreSummary.percentage}%</span>
        </div>

        {/* Per-Scene / Per-Slide / Per-Layer Audio & Closed Captions Control Bar */}
        {(() => {
          const slideAudioObjectCount = (
            [
              ...(currentSlide?.layers.find((l) => l.kind === 'base')?.elements ??
                currentSlide?.layers[0]?.elements ??
                []),
              ...(activeCustomLayer?.elements ?? []),
            ]
          ).filter((el) => el.type === 'audio' && !el.hidden && Boolean(sanitizeSafeAudioSrc(el.src))).length;
          const hasAnyAudio = Boolean(
            currentAudioSrc || sceneAudioSrc || activeCustomLayer?.audio?.src || slideAudioObjectCount > 0
          );
          return (
        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-700 rounded-md px-2.5 py-1 shrink-0">
          {hasAnyAudio ? (
            <>
              {currentSlide.audio && currentAudioSrc ? (
                <button
                  type="button"
                  onClick={handleToggleSlideAudio}
                  aria-label={isAudioPlaying ? 'Jeda audio slide' : 'Putar audio slide'}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                    autoplayBlocked
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      : isAudioPlaying
                      ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                      : 'bg-slate-700 text-slate-100 hover:bg-slate-600'
                  }`}
                >
                  {isAudioPlaying ? (
                    <Pause className="w-3 h-3" />
                  ) : (
                    <Play className="w-3 h-3" />
                  )}
                  <span className="max-w-[110px] truncate">
                    {autoplayBlocked ? 'Putar Audio' : currentSlide.audio.name}
                  </span>
                </button>
              ) : sceneAudioSrc && activeScene?.audio ? (
                <button
                  type="button"
                  onClick={handleToggleSceneAudio}
                  aria-label={isSceneAudioPlaying ? 'Jeda audio scene' : 'Putar audio scene'}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                    isSceneAudioPlaying
                      ? 'bg-sky-600 text-white hover:bg-sky-500'
                      : 'bg-slate-700 text-slate-100 hover:bg-slate-600'
                  }`}
                >
                  {isSceneAudioPlaying ? (
                    <Pause className="w-3 h-3" />
                  ) : (
                    <Play className="w-3 h-3" />
                  )}
                  <span className="max-w-[110px] truncate">
                    Scene: {activeScene.audio.name}
                  </span>
                </button>
              ) : slideAudioObjectCount > 0 ? (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-900/60 border border-emerald-500/40 text-emerald-200 text-[11px] font-semibold">
                  <Volume2 className="w-3 h-3" />
                  <span>
                    {slideAudioObjectCount > 1
                      ? `Multi-Audio (${slideAudioObjectCount} track)`
                      : 'Objek Audio (1 track)'}
                  </span>
                </span>
              ) : null}
              {currentAudioSrc && sceneAudioSrc && (
                <button
                  type="button"
                  onClick={handleToggleSceneAudio}
                  title={`Audio Scene: ${activeScene?.audio?.name ?? ''}`}
                  aria-label={isSceneAudioPlaying ? 'Jeda audio scene' : 'Putar audio scene'}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                    isSceneAudioPlaying
                      ? 'bg-sky-900/70 border-sky-500/50 text-sky-200'
                      : 'bg-slate-800 border-slate-600 text-slate-400 hover:text-white'
                  }`}
                >
                  Scene {isSceneAudioPlaying ? '▶' : '❚❚'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setMasterMuted((m) => !m)}
                aria-label={masterMuted ? 'Aktifkan suara player' : 'Bisukan suara player'}
                className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-800"
              >
                {masterMuted || masterVolume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5 text-red-400" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </button>
              <input
                type="range"
                aria-label="Volume player audio"
                min={0}
                max={100}
                step={5}
                value={masterMuted ? 0 : Math.round(masterVolume * 100)}
                onChange={(e) => {
                  setMasterMuted(false);
                  setMasterVolume(clampVolume(Number(e.target.value) / 100));
                }}
                className="w-16 sm:w-20 accent-emerald-500 cursor-pointer"
              />
              <span className="font-mono text-[10px] text-slate-400 w-7 text-right tabular-nums">
                {masterMuted ? 0 : Math.round(masterVolume * 100)}%
              </span>
              {captionsList.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowCaptions((v) => !v)}
                  aria-label="Toggle Subtitle Closed Captions (CC)"
                  aria-pressed={showCaptions}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border transition-colors ${
                    showCaptions
                      ? 'bg-[#0078B8] border-sky-400 text-white'
                      : 'bg-slate-800 border-slate-600 text-slate-400 hover:text-white'
                  }`}
                >
                  <Subtitles className="w-3 h-3" />
                  <span>CC</span>
                </button>
              )}
            </>
          ) : (
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tanpa audio</span>
            </span>
          )}
        </div>
          );
        })()}

        {/* Progress Bar */}
        <div className="hidden md:block flex-1 max-w-xs h-2 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0EA5E9] transition-all duration-300"
            style={{
              width: `${Math.round(((currentIndex + 1) / Math.max(1, course.slides.length)) * 100)}%`,
            }}
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => goToSlideIndex(currentIndex - 1)}
            className="flex items-center gap-1 px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-35 text-xs font-semibold"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Sebelumnya</span>
          </button>
          {currentIndex < course.slides.length - 1 ? (
            <button
              type="button"
              disabled={!advanceLock.allowed}
              title={advanceLock.reason || 'Lanjut ke slide berikutnya'}
              onClick={() => {
                if (advanceLock.allowed) goToSlideIndex(currentIndex + 1);
              }}
              className={`flex items-center gap-1 px-3.5 py-1.5 rounded text-xs font-semibold transition-colors ${
                advanceLock.allowed
                  ? 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                  : 'bg-slate-700 text-amber-300 border border-amber-500/40 cursor-not-allowed'
              }`}
            >
              {!advanceLock.allowed && <Lock className="w-3.5 h-3.5 shrink-0" />}
              <span>{advanceLock.allowed ? 'Berikutnya' : advanceLock.reason}</span>
              {advanceLock.allowed && <ChevronRight className="w-4 h-4" />}
            </button>
          ) : (
            <button
              type="button"
              disabled={!advanceLock.allowed}
              title={advanceLock.reason || 'Selesaikan kursus'}
              onClick={() => {
                if (advanceLock.allowed) handleFinishCourse();
              }}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded text-xs font-semibold transition-colors ${
                advanceLock.allowed
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-700 text-amber-300 border border-amber-500/40 cursor-not-allowed'
              }`}
            >
              {!advanceLock.allowed ? (
                <Lock className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>{advanceLock.allowed ? 'Selesaikan Kursus' : advanceLock.reason}</span>
            </button>
          )}
        </div>
      </footer>
      )}
    </div>
  );
};

