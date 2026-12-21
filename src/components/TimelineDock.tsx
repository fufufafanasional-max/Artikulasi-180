import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Clock,
  FileText,
  Palette,
  Volume2,
  VolumeX,
  GripVertical,
  Wand2,
  Flag,
  Group,
  X,
  Sparkles,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Plus,
  Music,
  Layers,
  AudioLines,
} from 'lucide-react';
import {
  CanvasElement,
  ElementStateName,
  Slide,
  SlideAudio,
  SlideCuePoint,
  SlideLayer,
  SlideSfxCue,
} from '../types/course';
import {
  SOUND_EFFECT_CATALOG,
  getSoundEffectMeta,
  playSoundEffect,
} from '../utils/soundEffects';
import {
  clampVolume,
  computeEffectiveMusicVolume,
  resolveActiveBackgroundMusic,
  sanitizeSafeAudioSrc,
  slideHasActiveUnmutedVideo,
  smoothFadeAudioVolume,
} from '../utils/audioUtils';
import {
  extractWaveformPeaksFromAudioSrc,
  findNearestCuePointSec,
  generateDeterministicFallbackPeaks,
  sortCuePoints,
} from '../utils/studioProTools';

interface TimelineDockProps {
  slide: Slide;
  activeLayer: SlideLayer;
  selectedElementId: string | null;
  onSelectElement: (id: string) => void;
  onUpdateElement: (id: string, patch: Partial<CanvasElement>) => void;
  onUpdateSlideAudio?: (audio: SlideAudio | undefined) => void;
  onUpdateLayerAudio?: (layerId: string, audio: SlideAudio | undefined) => void;
  onOpenAudioPanel?: () => void;
  onAddAiVoiceBelow?: () => void;
  courseBackgroundMusic?: SlideAudio;
  onOpenCourseMusicPanel?: () => void;
  onOpenSlideMusicPanel?: () => void;
  sceneAudio?: SlideAudio;
  sceneTitle?: string;
  onOpenAutoChoreograph?: () => void;
  onReorderElements?: (fromIndex: number, toIndex: number) => void;
  onUpdateSlideNotes: (notes: string) => void;
  onUpdateCuePoints?: (cuePoints: SlideCuePoint[]) => void;
  onUpdateLayerCuePoints?: (layerId: string, cuePoints: SlideCuePoint[]) => void;
  onUpdateSfxCues?: (sfxCues: SlideSfxCue[]) => void;
  onUpdateLayerSfxCues?: (layerId: string, sfxCues: SlideSfxCue[]) => void;
  onConvertNotesToAudio?: () => void;
  playheadTime: number;
  onChangePlayhead: (t: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  isCollapsed?: boolean;
  onToggleCollapsed?: () => void;
  heightPx?: number;
  onChangeHeightPx?: (nextHeight: number) => void;
  onUpdateSlideDuration?: (nextSeconds: number) => void;
  onUpdateLayerDuration?: (layerId: string, nextSeconds: number) => void;
}

const STATE_LIST: { id: ElementStateName; label: string }[] = [
  { id: 'normal', label: 'Normal' },
  { id: 'hover', label: 'Hover' },
  { id: 'selected', label: 'Selected' },
  { id: 'visited', label: 'Visited' },
  { id: 'disabled', label: 'Disabled' },
  { id: 'hidden', label: 'Hidden' },
];

type ActiveTrackDrag = {
  elId: string;
  mode: 'move' | 'resize-start' | 'resize-end';
  startSec: number;
  endSec: number;
};

export const TimelineDock: React.FC<TimelineDockProps> = ({
  slide,
  activeLayer,
  selectedElementId,
  onSelectElement,
  onUpdateElement,
  onUpdateSlideAudio,
  onUpdateLayerAudio,
  onOpenAudioPanel,
  onAddAiVoiceBelow,
  courseBackgroundMusic,
  onOpenCourseMusicPanel,
  onOpenSlideMusicPanel,
  sceneAudio,
  sceneTitle,
  onOpenAutoChoreograph,
  onReorderElements,
  onUpdateSlideNotes,
  onUpdateCuePoints,
  onUpdateLayerCuePoints,
  onUpdateSfxCues,
  onUpdateLayerSfxCues,
  onConvertNotesToAudio,
  playheadTime,
  onChangePlayhead,
  isPlaying,
  onTogglePlay,
  isCollapsed = false,
  onToggleCollapsed,
  heightPx = 196,
  onChangeHeightPx,
  onUpdateSlideDuration,
  onUpdateLayerDuration,
}) => {
  const [dockTab, setDockTab] = useState<'timeline' | 'states' | 'notes'>('timeline');
  const [renamingElId, setRenamingElId] = useState<string | null>(null);
  const [renamingValue, setRenamingValue] = useState('');
  const [activeTrackDrag, setActiveTrackDrag] = useState<ActiveTrackDrag | null>(null);
  const [isScrubbingPlayhead, setIsScrubbingPlayhead] = useState(false);
  const [dragRowIdx, setDragRowIdx] = useState<number | null>(null);
  const [dragOverRowIdx, setDragOverRowIdx] = useState<number | null>(null);
  const [waveformPeaks, setWaveformPeaks] = useState<number[]>([]);
  const [activeCueMenuId, setActiveCueMenuId] = useState<string | null>(null);
  const [sfxPickerOpen, setSfxPickerOpen] = useState(false);
  const [activeSfxCueId, setActiveSfxCueId] = useState<string | null>(null);
  const isCustomLayerTarget = activeLayer.kind !== 'base';
  const totalSec = isCustomLayerTarget
    ? Math.max(5, Math.round(activeLayer.duration || slide.duration || 10))
    : Math.max(5, Math.round(slide.duration || 10));
  const [durationDraft, setDurationDraft] = useState(String(totalSec));
  useEffect(() => {
    setDurationDraft(String(totalSec));
  }, [slide.id, activeLayer.id, totalSec]);
  const tickStep =
    totalSec > 180
      ? 30
      : totalSec > 90
      ? 15
      : totalSec > 45
      ? 10
      : totalSec > 30
      ? 5
      : totalSec > 16
      ? 2
      : 1;
  const ticks = Array.from({ length: totalSec + 1 }, (_, i) => i).filter(
    (sec) => sec === 0 || sec === totalSec || sec % tickStep === 0
  );
  const timelineAudioRef = useRef<HTMLAudioElement | null>(null);
  const rulerTrackRef = useRef<HTMLDivElement | null>(null);
  const targetAudio = isCustomLayerTarget ? activeLayer.audio : slide.audio;
  const canUpdateTargetAudio = isCustomLayerTarget
    ? Boolean(onUpdateLayerAudio)
    : Boolean(onUpdateSlideAudio);
  const updateTargetAudio = (nextAudio: SlideAudio | undefined) => {
    if (isCustomLayerTarget) {
      onUpdateLayerAudio?.(activeLayer.id, nextAudio);
    } else {
      onUpdateSlideAudio?.(nextAudio);
    }
  };
  const canUpdateDuration = isCustomLayerTarget
    ? Boolean(onUpdateLayerDuration)
    : Boolean(onUpdateSlideDuration);
  const applyTargetDuration = (nextSeconds: number) => {
    if (isCustomLayerTarget) {
      onUpdateLayerDuration?.(activeLayer.id, nextSeconds);
    } else {
      onUpdateSlideDuration?.(nextSeconds);
    }
  };
  const canUpdateCuePoints = isCustomLayerTarget
    ? Boolean(onUpdateLayerCuePoints)
    : Boolean(onUpdateCuePoints);
  const applyTargetCuePoints = (nextCues: SlideCuePoint[]) => {
    if (isCustomLayerTarget) {
      onUpdateLayerCuePoints?.(activeLayer.id, nextCues);
    } else {
      onUpdateCuePoints?.(nextCues);
    }
  };
  const canUpdateSfxCues = isCustomLayerTarget
    ? Boolean(onUpdateLayerSfxCues)
    : Boolean(onUpdateSfxCues);
  const applyTargetSfxCues = (nextCues: SlideSfxCue[]) => {
    const sorted = [...nextCues].sort((a, b) => a.timeSec - b.timeSec);
    if (isCustomLayerTarget) {
      onUpdateLayerSfxCues?.(activeLayer.id, sorted);
    } else {
      onUpdateSfxCues?.(sorted);
    }
  };
  const safeAudioSrc = sanitizeSafeAudioSrc(targetAudio?.src);
  const cuePoints = sortCuePoints(
    isCustomLayerTarget ? (activeLayer.cuePoints ?? []) : (slide.cuePoints ?? [])
  );
  const sfxCues = [...(isCustomLayerTarget ? (activeLayer.sfxCues ?? []) : (slide.sfxCues ?? []))]
    .sort((a, b) => a.timeSec - b.timeSec);

  // Compute effective audio clip timing (offset + trimStart/trimEnd)
  const audioRawDur = targetAudio?.durationSeconds || totalSec;
  const audioStartSec = Math.max(0, targetAudio?.startTime ?? 0);
  const audioTrimStart = Math.max(0, Math.min(audioRawDur - 0.3, targetAudio?.trimStart ?? 0));
  const audioTrimEnd = Math.max(
    audioTrimStart + 0.3,
    Math.min(audioRawDur, targetAudio?.trimEnd ?? audioRawDur)
  );
  const audioClipDur = targetAudio?.loop
    ? Math.max(0.5, totalSec - audioStartSec)
    : Math.max(0.5, Number((audioTrimEnd - audioTrimStart).toFixed(2)));

  // Extract real audio waveform peaks for Timeline track visualization
  useEffect(() => {
    let cancelled = false;
    if (!safeAudioSrc) {
      setWaveformPeaks([]);
      return;
    }
    setWaveformPeaks(generateDeterministicFallbackPeaks(targetAudio?.id || safeAudioSrc, 76));
    extractWaveformPeaksFromAudioSrc(safeAudioSrc, 76).then((peaks) => {
      if (!cancelled) setWaveformPeaks(peaks);
    });
    return () => {
      cancelled = true;
    };
  }, [safeAudioSrc, targetAudio?.id]);

  const seekPlayheadAndAudio = (targetSec: number) => {
    const clamped = Number(Math.max(0, Math.min(totalSec, targetSec)).toFixed(1));
    onChangePlayhead(clamped);
    const el = timelineAudioRef.current;
    if (el && targetAudio && Number.isFinite(el.duration) && el.duration > 0) {
      const localOffset = clamped - audioStartSec;
      if (localOffset >= 0 && localOffset <= audioClipDur) {
        el.currentTime = Math.min(
          Math.max(audioTrimStart, audioTrimStart + localOffset),
          Math.max(0, Math.min(el.duration - 0.05, audioTrimEnd))
        );
      } else {
        el.pause();
      }
    }
  };

  // Drag the blue playhead line smoothly from the ruler OR anywhere on the timeline!
  const handlePlayheadScrubStart = (e: React.PointerEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveCueMenuId(null);
    const trackNode = rulerTrackRef.current;
    if (!trackNode) return;

    const updateFromClientX = (clientX: number) => {
      const rect = trackNode.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      seekPlayheadAndAudio(ratio * totalSec);
    };

    setIsScrubbingPlayhead(true);
    updateFromClientX(e.clientX);

    const handleMove = (moveEvent: PointerEvent) => {
      updateFromClientX(moveEvent.clientX);
    };
    const handleUp = () => {
      setIsScrubbingPlayhead(false);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  // Drag / Trim the Audio Waveform bar directly on the timeline!
  const handleAudioTrackPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    mode: 'move' | 'resize-start' | 'resize-end'
  ) => {
    if (!targetAudio || !canUpdateTargetAudio) return;
    e.preventDefault();
    e.stopPropagation();
    const trackNode = rulerTrackRef.current;
    if (!trackNode) return;
    const trackWidth = trackNode.getBoundingClientRect().width;
    if (trackWidth <= 0) return;

    const startClientX = e.clientX;
    const baseAudio = targetAudio;
    const origStart = Math.max(0, baseAudio.startTime ?? 0);
    const origTrimStart = Math.max(0, Math.min(audioRawDur - 0.3, baseAudio.trimStart ?? 0));
    const origTrimEnd = Math.max(
      origTrimStart + 0.3,
      Math.min(audioRawDur, baseAudio.trimEnd ?? audioRawDur)
    );
    const origClipDur = Math.max(0.5, origTrimEnd - origTrimStart);
    const origCaptions = baseAudio.captions ?? [];

    setActiveTrackDrag({
      elId: '__audio__',
      mode,
      startSec: origStart,
      endSec: Number(Math.min(totalSec, origStart + origClipDur).toFixed(1)),
    });

    const handleMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startClientX;
      const deltaSec = (dx / trackWidth) * totalSec;

      if (mode === 'move') {
        const maxStart = Math.max(0, totalSec - 0.5);
        const rawStart = Number(Math.max(0, Math.min(maxStart, origStart + deltaSec)).toFixed(1));
        const nextStart = moveEvent.altKey
          ? rawStart
          : Math.min(maxStart, findNearestCuePointSec(rawStart, cuePoints, 0.25).snappedSec);
        const shiftDelta = Number((nextStart - origStart).toFixed(2));
        const shiftedCaptions =
          origCaptions.length > 0
            ? origCaptions.map((c) => ({
                ...c,
                startSec: Number(Math.max(0, c.startSec + shiftDelta).toFixed(2)),
                endSec: Number(Math.max(0.3, c.endSec + shiftDelta).toFixed(2)),
              }))
            : origCaptions;

        setActiveTrackDrag({
          elId: '__audio__',
          mode: 'move',
          startSec: nextStart,
          endSec: Number(Math.min(totalSec, nextStart + origClipDur).toFixed(1)),
        });
        updateTargetAudio({
          ...baseAudio,
          startTime: nextStart,
          ...(origCaptions.length > 0 ? { captions: shiftedCaptions } : {}),
        });
      } else if (mode === 'resize-start') {
        // Trim start of audio clip (crops leading audio & shifts startTime rightward)
        const minDelta = -origTrimStart;
        const maxDelta = Math.max(0, origTrimEnd - origTrimStart - 0.5);
        const clampedDelta = Number(Math.max(minDelta, Math.min(maxDelta, deltaSec)).toFixed(1));
        const nextTrimStart = Number(Math.max(0, origTrimStart + clampedDelta).toFixed(1));
        const nextStart = Number(Math.max(0, origStart + clampedDelta).toFixed(1));
        const nextClipDur = Math.max(0.5, origTrimEnd - nextTrimStart);

        setActiveTrackDrag({
          elId: '__audio__',
          mode: 'resize-start',
          startSec: nextStart,
          endSec: Number(Math.min(totalSec, nextStart + nextClipDur).toFixed(1)),
        });
        updateTargetAudio({
          ...baseAudio,
          startTime: nextStart,
          trimStart: nextTrimStart,
        });
      } else {
        // Trim end of audio clip
        const minEnd = origTrimStart + 0.5;
        const maxEnd = Math.min(audioRawDur, origTrimStart + (totalSec - origStart));
        const nextTrimEnd = Number(
          Math.max(minEnd, Math.min(maxEnd, origTrimEnd + deltaSec)).toFixed(1)
        );
        const nextClipDur = Math.max(0.5, nextTrimEnd - origTrimStart);

        setActiveTrackDrag({
          elId: '__audio__',
          mode: 'resize-end',
          startSec: origStart,
          endSec: Number(Math.min(totalSec, origStart + nextClipDur).toFixed(1)),
        });
        updateTargetAudio({
          ...baseAudio,
          trimEnd: nextTrimEnd,
        });
      }
    };

    const handleUp = () => {
      setActiveTrackDrag(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const handleAddCuePoint = () => {
    if (!canUpdateCuePoints) return;
    const t = Number(Math.max(0, Math.min(totalSec, playheadTime)).toFixed(1));
    const existing = cuePoints.find((c) => Math.abs(c.timeSec - t) < 0.15);
    if (existing) {
      setActiveCueMenuId(existing.id);
      return;
    }
    const nextNum = cuePoints.length + 1;
    const newCue: SlideCuePoint = {
      id: `cue-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      timeSec: t,
      label: `Cue ${nextNum}`,
    };
    applyTargetCuePoints(sortCuePoints([...cuePoints, newCue]));
  };

  const handleDeleteCuePoint = (cueId: string) => {
    if (!canUpdateCuePoints) return;
    applyTargetCuePoints(cuePoints.filter((c) => c.id !== cueId));
    if (activeCueMenuId === cueId) setActiveCueMenuId(null);
  };

  const handleAddManualSfxCue = (sfxId: string) => {
    if (!canUpdateSfxCues) return;
    const meta = getSoundEffectMeta(sfxId);
    const t = Number(Math.max(0, Math.min(Math.max(0, totalSec - 0.1), playheadTime)).toFixed(1));
    const newCue: SlideSfxCue = {
      id: `sfx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      sfxId,
      timeSec: t,
      volume: 0.8,
      label: meta?.label ?? sfxId,
    };
    playSoundEffect(sfxId, 0.8);
    applyTargetSfxCues([...sfxCues, newCue]);
    setSfxPickerOpen(false);
    setActiveSfxCueId(newCue.id);
  };

  const handleDeleteManualSfxCue = (cueId: string) => {
    if (!canUpdateSfxCues) return;
    applyTargetSfxCues(sfxCues.filter((c) => c.id !== cueId));
    if (activeSfxCueId === cueId) setActiveSfxCueId(null);
  };

  const handleSfxCuePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    cue: SlideSfxCue
  ) => {
    if (!canUpdateSfxCues) return;
    e.preventDefault();
    e.stopPropagation();
    const trackParent = e.currentTarget.parentElement;
    if (!trackParent) return;
    const trackWidth = trackParent.getBoundingClientRect().width;
    if (trackWidth <= 0) return;

    const startClientX = e.clientX;
    const origTime = Math.max(0, cue.timeSec);
    const meta = getSoundEffectMeta(cue.sfxId);
    const dur = meta?.durationSec ?? 0.35;
    let moved = false;

    setActiveTrackDrag({
      elId: `sfx:${cue.id}`,
      mode: 'move',
      startSec: origTime,
      endSec: Number(Math.min(totalSec, origTime + dur).toFixed(1)),
    });

    const handleMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startClientX;
      if (Math.abs(dx) > 3) moved = true;
      const deltaSec = (dx / trackWidth) * totalSec;
      const maxStart = Math.max(0, totalSec - 0.1);
      const rawStart = Number(Math.max(0, Math.min(maxStart, origTime + deltaSec)).toFixed(1));
      const nextStart = moveEvent.altKey
        ? rawStart
        : Math.min(maxStart, findNearestCuePointSec(rawStart, cuePoints, 0.25).snappedSec);

      setActiveTrackDrag({
        elId: `sfx:${cue.id}`,
        mode: 'move',
        startSec: nextStart,
        endSec: Number(Math.min(totalSec, nextStart + dur).toFixed(1)),
      });
      applyTargetSfxCues(
        sfxCues.map((c) => (c.id === cue.id ? { ...c, timeSec: nextStart } : c))
      );
    };

    const handleUp = () => {
      setActiveTrackDrag(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      if (!moved) {
        playSoundEffect(cue.sfxId, cue.volume ?? 0.8);
        setActiveSfxCueId((prev) => (prev === cue.id ? null : cue.id));
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const handleSnapSelectedToCue = (cueSec: number) => {
    if (!selectedElement || selectedElement.locked) return;
    const clampedStart = Number(Math.max(0, Math.min(totalSec - 0.5, cueSec)).toFixed(1));
    const nextDur = Number(
      Math.max(0.5, Math.min(selectedElement.duration || totalSec, totalSec - clampedStart)).toFixed(1)
    );
    onUpdateElement(selectedElement.id, {
      startTime: clampedStart,
      duration: nextDur,
      animation: {
        ...selectedElement.animation,
        delayMs: Math.round(clampedStart * 1000),
      },
    });
    setActiveCueMenuId(null);
  };

  const commitTimelineRename = (elId: string) => {
    const trimmed = renamingValue.trim();
    if (trimmed) {
      onUpdateElement(elId, { name: trimmed });
    }
    setRenamingElId(null);
  };

  const getEffectiveStartSec = (el: CanvasElement): number =>
    Number(
      Math.max(el.startTime || 0, (el.animation.delayMs || 0) / 1000).toFixed(2)
    );

  const getEffectiveDurationSec = (el: CanvasElement, startSec: number): number => {
    const raw = el.duration && el.duration > 0 ? el.duration : totalSec - startSec;
    return Number(Math.max(0.5, Math.min(totalSec - startSec, raw)).toFixed(2));
  };

  // Drag middle of bar: moves entire bar left/right (preserving duration)
  const handleTrackBarPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    el: CanvasElement
  ) => {
    e.preventDefault();
    e.stopPropagation();
    onSelectElement(el.id);
    if (el.locked) return;
    const trackParent = e.currentTarget.parentElement;
    if (!trackParent) return;
    const trackWidth = trackParent.getBoundingClientRect().width;
    if (trackWidth <= 0) return;

    const startClientX = e.clientX;
    const initialStartSec = getEffectiveStartSec(el);
    const initialDur = getEffectiveDurationSec(el, initialStartSec);
    const maxMovableStart = Math.max(0, totalSec - 0.5);

    setActiveTrackDrag({
      elId: el.id,
      mode: 'move',
      startSec: initialStartSec,
      endSec: Number(Math.min(totalSec, initialStartSec + initialDur).toFixed(1)),
    });

    const handleMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startClientX;
      const deltaSec = (dx / trackWidth) * totalSec;
      const rawStart = Number(
        Math.max(0, Math.min(maxMovableStart, initialStartSec + deltaSec)).toFixed(1)
      );
      const nextStart = moveEvent.altKey
        ? rawStart
        : findNearestCuePointSec(rawStart, cuePoints, 0.25).snappedSec;
      const nextDur = Number(
        Math.max(0.5, Math.min(initialDur, totalSec - nextStart)).toFixed(1)
      );
      setActiveTrackDrag({
        elId: el.id,
        mode: 'move',
        startSec: nextStart,
        endSec: Number(Math.min(totalSec, nextStart + nextDur).toFixed(1)),
      });
      onUpdateElement(el.id, {
        startTime: nextStart,
        duration: nextDur,
        animation: {
          ...el.animation,
          delayMs: Math.round(nextStart * 1000),
        },
      });
    };

    const handleUp = () => {
      setActiveTrackDrag(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  // Drag LEFT edge handle: trims start time while pinning end time!
  const handleTrackResizeStartPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    el: CanvasElement
  ) => {
    e.preventDefault();
    e.stopPropagation();
    onSelectElement(el.id);
    if (el.locked) return;
    const barNode = e.currentTarget.parentElement;
    const trackParent = barNode?.parentElement;
    if (!trackParent) return;
    const trackWidth = trackParent.getBoundingClientRect().width;
    if (trackWidth <= 0) return;

    const startClientX = e.clientX;
    const initialStart = getEffectiveStartSec(el);
    const initialDur = getEffectiveDurationSec(el, initialStart);
    const fixedEnd = Number(Math.min(totalSec, initialStart + initialDur).toFixed(2));

    setActiveTrackDrag({
      elId: el.id,
      mode: 'resize-start',
      startSec: initialStart,
      endSec: fixedEnd,
    });

    const handleMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startClientX;
      const deltaSec = (dx / trackWidth) * totalSec;
      const maxStart = Math.max(0, fixedEnd - 0.5);
      const rawStart = Number(
        Math.max(0, Math.min(maxStart, initialStart + deltaSec)).toFixed(1)
      );
      const nextStart = moveEvent.altKey
        ? rawStart
        : Math.min(maxStart, findNearestCuePointSec(rawStart, cuePoints, 0.25).snappedSec);
      const nextDur = Number(Math.max(0.5, fixedEnd - nextStart).toFixed(1));
      setActiveTrackDrag({
        elId: el.id,
        mode: 'resize-start',
        startSec: nextStart,
        endSec: Number((nextStart + nextDur).toFixed(1)),
      });
      onUpdateElement(el.id, {
        startTime: nextStart,
        duration: nextDur,
        animation: {
          ...el.animation,
          delayMs: Math.round(nextStart * 1000),
        },
      });
    };

    const handleUp = () => {
      setActiveTrackDrag(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  // Drag RIGHT edge handle: trims/extends end time (duration) while pinning start time!
  const handleTrackResizeEndPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    el: CanvasElement
  ) => {
    e.preventDefault();
    e.stopPropagation();
    onSelectElement(el.id);
    if (el.locked) return;
    const barNode = e.currentTarget.parentElement;
    const trackParent = barNode?.parentElement;
    if (!trackParent) return;
    const trackWidth = trackParent.getBoundingClientRect().width;
    if (trackWidth <= 0) return;

    const startClientX = e.clientX;
    const effectiveStart = getEffectiveStartSec(el);
    const initialDuration = getEffectiveDurationSec(el, effectiveStart);

    setActiveTrackDrag({
      elId: el.id,
      mode: 'resize-end',
      startSec: effectiveStart,
      endSec: Number(Math.min(totalSec, effectiveStart + initialDuration).toFixed(1)),
    });

    const handleMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startClientX;
      const deltaSec = (dx / trackWidth) * totalSec;
      const maxDur = Math.max(0.5, totalSec - effectiveStart);
      const rawEnd = effectiveStart + Math.max(0.5, Math.min(maxDur, initialDuration + deltaSec));
      const snappedEnd = moveEvent.altKey
        ? rawEnd
        : findNearestCuePointSec(rawEnd, cuePoints, 0.25).snappedSec;
      const nextDur = Number(
        Math.max(0.5, Math.min(maxDur, snappedEnd - effectiveStart)).toFixed(1)
      );
      setActiveTrackDrag({
        elId: el.id,
        mode: 'resize-end',
        startSec: effectiveStart,
        endSec: Number(Math.min(totalSec, effectiveStart + nextDur).toFixed(1)),
      });
      onUpdateElement(el.id, { duration: nextDur });
    };

    const handleUp = () => {
      setActiveTrackDrag(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  useEffect(() => {
    const el = timelineAudioRef.current;
    if (!el || !targetAudio || !safeAudioSrc) return;
    el.volume = targetAudio.muted ? 0 : clampVolume(targetAudio.volume);
    el.loop = Boolean(targetAudio.loop);

    const localOffset = playheadTime - audioStartSec;
    const withinWindow =
      localOffset >= -0.05 && (targetAudio.loop || localOffset < audioClipDur - 0.05);

    if (isPlaying && withinWindow) {
      const targetAudioTime = Math.max(
        audioTrimStart,
        Math.min(audioTrimEnd, audioTrimStart + Math.max(0, localOffset))
      );
      if (Math.abs(el.currentTime - targetAudioTime) > 0.45 && Number.isFinite(el.duration) && el.duration > 0) {
        el.currentTime = Math.min(targetAudioTime, Math.max(0, el.duration - 0.05));
      }
      if (el.paused) {
        el.play().catch(() => {});
      }
    } else {
      if (!el.paused) el.pause();
    }
  }, [
    isPlaying,
    playheadTime,
    targetAudio,
    safeAudioSrc,
    audioStartSec,
    audioTrimStart,
    audioTrimEnd,
    audioClipDur,
  ]);

  useEffect(() => {
    const el = timelineAudioRef.current;
    if (!el) return;
    el.pause();
    el.currentTime = audioTrimStart;
  }, [slide.id, activeLayer.id, targetAudio?.id]);

  // Multi-track overlapping playback for all `el.type === 'audio'` objects on activeLayer!
  const objectAudiosRef = useRef<Map<string, { src: string; audio: HTMLAudioElement }>>(new Map());

  useEffect(() => {
    const map = objectAudiosRef.current;
    const audioElements = activeLayer.elements.filter((e) => e.type === 'audio');
    const keepIds = new Set(audioElements.map((e) => e.id));

    // Remove stale audio players
    for (const [id, entry] of map.entries()) {
      if (!keepIds.has(id)) {
        entry.audio.pause();
        entry.audio.removeAttribute('src');
        map.delete(id);
      }
    }

    // Create/sync audio players
    for (const el of audioElements) {
      const safe = sanitizeSafeAudioSrc(el.src);
      if (!safe || el.hidden) {
        const prev = map.get(el.id);
        if (prev) {
          prev.audio.pause();
          map.delete(el.id);
        }
        continue;
      }
      let entry = map.get(el.id);
      if (!entry || entry.src !== safe) {
        if (entry) {
          entry.audio.pause();
          entry.audio.removeAttribute('src');
        }
        const a = new Audio(safe);
        a.preload = 'auto';
        entry = { src: safe, audio: a };
        map.set(el.id, entry);
      }
      const a = entry.audio;
      a.volume = el.audioMuted ? 0 : clampVolume(el.audioVolume ?? 0.9);
      a.loop = Boolean(el.audioLoop);

      const startSec = Math.max(0, el.startTime || 0);
      const durSec = Math.max(0.5, el.duration || el.audioDurationSeconds || 5);
      const trimStart = Math.max(0, el.audioTrimStart ?? 0);
      const localOffset = playheadTime - startSec;
      const inWindow = localOffset >= -0.05 && (el.audioLoop || localOffset < durSec - 0.05);

      if (isPlaying && inWindow) {
        const targetTime = trimStart + Math.max(0, localOffset);
        if (
          Number.isFinite(a.duration) &&
          a.duration > 0 &&
          Math.abs(a.currentTime - Math.min(targetTime, a.duration - 0.05)) > 0.5
        ) {
          try {
            a.currentTime = Math.min(targetTime, Math.max(0, a.duration - 0.05));
          } catch {
            // ignore seek before load
          }
        }
        if (a.paused) {
          a.play().catch(() => {});
        }
      } else if (!a.paused) {
        a.pause();
      }
    }
  }, [isPlaying, playheadTime, activeLayer.elements, slide.id, activeLayer.id]);

  useEffect(() => {
    const map = objectAudiosRef.current;
    return () => {
      map.forEach(({ audio }) => {
        audio.pause();
        audio.removeAttribute('src');
      });
      map.clear();
    };
  }, [slide.id, activeLayer.id]);

  // Editor Timeline background music preview (Slide Music > Scene Music > Global Music, with crossfade, video auto-duck & muteGlobalMusic)
  const timelineBgMusicRef = useRef<HTMLAudioElement | null>(null);
  const resolvedBgMusic = resolveActiveBackgroundMusic(
    { backgroundMusic: courseBackgroundMusic },
    slide,
    sceneAudio ? { audio: sceneAudio } : undefined
  );

  useEffect(() => {
    if (typeof Audio === 'undefined') return;
    if (!timelineBgMusicRef.current) {
      const a = new Audio();
      a.preload = 'auto';
      timelineBgMusicRef.current = a;
    }
    const el = timelineBgMusicRef.current;
    const activeAudio = resolvedBgMusic.audio;
    const activeSrc = resolvedBgMusic.src;

    if (!activeAudio || !activeSrc || !isPlaying) {
      if (!el.paused) {
        smoothFadeAudioVolume(el, 0, 220, () => {
          el.pause();
        });
      }
      return;
    }

    const trimStart = Math.max(0, activeAudio.trimStart ?? 0);
    if (el.getAttribute('data-tl-bg-src') !== activeSrc) {
      el.setAttribute('data-tl-bg-src', activeSrc);
      el.src = activeSrc;
      try {
        el.currentTime = trimStart;
      } catch {
        // ignore seek before metadata load
      }
    }
    el.loop = activeAudio.loop !== false;

    const isNarrationActive =
      Boolean(targetAudio?.src && !targetAudio.muted) ||
      activeLayer.elements.some(
        (item) =>
          item.type === 'audio' &&
          !item.hidden &&
          !item.audioMuted &&
          Boolean(item.src) &&
          playheadTime >= (item.startTime || 0) &&
          playheadTime <= (item.startTime || 0) + Math.max(0.5, item.duration || 5)
      );
    const isVideoActive = slideHasActiveUnmutedVideo(slide, activeLayer.id, playheadTime);
    const targetVol = computeEffectiveMusicVolume(activeAudio, {
      isNarrationSpeaking: isNarrationActive,
      isVideoActive,
      silenceOnVideo: true,
    });

    if (targetVol <= 0.001) {
      if (!el.paused) {
        smoothFadeAudioVolume(el, 0, 260, () => {
          el.pause();
        });
      }
      return;
    }

    if (el.paused) {
      el.volume = 0;
      el.play()
        .then(() => {
          smoothFadeAudioVolume(el, targetVol, 340);
        })
        .catch(() => {});
    } else {
      smoothFadeAudioVolume(el, targetVol, 220);
    }
  }, [
    isPlaying,
    playheadTime,
    slide,
    activeLayer.id,
    activeLayer.elements,
    targetAudio,
    resolvedBgMusic.src,
    resolvedBgMusic.audio,
  ]);

  useEffect(() => {
    return () => {
      if (timelineBgMusicRef.current) {
        timelineBgMusicRef.current.pause();
        timelineBgMusicRef.current.removeAttribute('src');
        timelineBgMusicRef.current = null;
      }
    };
  }, []);

  const selectedElement = activeLayer.elements.find((e) => e.id === selectedElementId) ?? null;

  const handleResizeDockStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onChangeHeightPx || isCollapsed) return;
    e.preventDefault();
    const startY = e.clientY;
    const startH = heightPx;
    const onMove = (ev: PointerEvent) => {
      const next = Math.max(116, Math.min(360, Math.round(startH + (startY - ev.clientY))));
      onChangeHeightPx(next);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const selectDockTab = (tab: 'timeline' | 'states' | 'notes') => {
    setDockTab(tab);
    if (isCollapsed && onToggleCollapsed) {
      onToggleCollapsed();
    }
  };

  return (
    <section
      aria-label="Timeline, States, dan Notes"
      style={{ height: isCollapsed ? 40 : heightPx }}
      className="glass-panel rounded-xl flex flex-col shrink-0 select-none relative overflow-hidden"
    >
      {/* Draggable Vertical Resize Handle */}
      {!isCollapsed && onChangeHeightPx && (
        <div
          role="separator"
          aria-orientation="horizontal"
          aria-label="Tarik untuk mengubah tinggi Timeline"
          title="Tarik ke atas/bawah untuk mengubah tinggi Timeline"
          onPointerDown={handleResizeDockStart}
          className="h-1.5 w-full cursor-ns-resize hover:bg-sky-400/45 active:bg-sky-500/65 transition-colors shrink-0 z-20"
        />
      )}
      {/* Dock Tab Bar — Primary Transport & Duration Pinned Right (Never Clipped by Right Sidebar) */}
      <div className="h-8.5 px-2.5 bg-white/50 border-b border-slate-200/60 flex items-center justify-between gap-1.5 shrink-0 overflow-hidden">
        {/* Left: Compact Dock Tabs */}
        <div className="flex items-center gap-1 shrink-0">
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-900/[0.06] border border-white/60">
            <button
              type="button"
              onClick={() => selectDockTab('timeline')}
              className={`flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md transition-all whitespace-nowrap shrink-0 ${
                dockTab === 'timeline' && !isCollapsed
                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Clock className="w-3 h-3 text-[#0284C7]" />
              <span>Timeline</span>
            </button>
            <button
              type="button"
              onClick={() => selectDockTab('states')}
              className={`flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md transition-all whitespace-nowrap shrink-0 ${
                dockTab === 'states' && !isCollapsed
                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Palette className="w-3 h-3 text-indigo-500" />
              <span>States</span>
            </button>
            <button
              type="button"
              onClick={() => selectDockTab('notes')}
              className={`flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md transition-all whitespace-nowrap shrink-0 ${
                dockTab === 'notes' && !isCollapsed
                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <FileText className="w-3 h-3 text-slate-500" />
              <span>Notes</span>
            </button>
          </div>
          <span
            data-testid="timeline-active-layer-badge"
            title={
              isCustomLayerTarget
                ? `Timeline & audio khusus Layer "${activeLayer.name}" — terpisah dari Base Layer`
                : 'Timeline Base Layer slide aktif'
            }
            className={`hidden md:inline-flex items-center gap-1 ml-0.5 px-2 py-0.5 rounded-md text-[10px] font-semibold border whitespace-nowrap max-w-[140px] ${
              isCustomLayerTarget
                ? 'bg-emerald-50/85 border-emerald-300/70 text-emerald-800'
                : 'bg-sky-50/85 border-sky-200/80 text-[#0284C7]'
            }`}
          >
            <Layers className="w-2.5 h-2.5 shrink-0" />
            <span className="truncate">
              {isCustomLayerTarget ? `Layer: ${activeLayer.name}` : 'Base Layer'}
            </span>
          </span>
          {activeTrackDrag && (
            <span className="hidden 2xl:inline-flex items-center gap-1 ml-1.5 px-1.5 py-0.5 rounded bg-sky-100 border border-sky-300 text-[10px] font-mono font-semibold text-sky-900">
              <span>
                {activeTrackDrag.startSec.toFixed(1)}s–{activeTrackDrag.endSec.toFixed(1)}s
              </span>
            </span>
          )}
        </div>

        {/* Center: Compact Secondary Timeline Utilities (scrolls gently only on very narrow widths) */}
        {dockTab === 'timeline' && (
          <div className="flex items-center gap-1 min-w-0 overflow-x-auto no-scrollbar ml-auto">
            {onOpenAutoChoreograph && activeLayer.elements.length > 0 && (
              <button
                type="button"
                onClick={onOpenAutoChoreograph}
                title="Sutradara Animasi 1-Klik: otomatis buatkan animasi & durasi harmonis untuk semua objek"
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-gradient-to-r from-indigo-600 to-[#0284C7] hover:from-indigo-700 hover:to-[#0369A1] text-white text-[10px] font-semibold whitespace-nowrap shrink-0 shadow-2xs transition-all"
              >
                <Sparkles className="w-3 h-3" />
                <span>Auto</span>
              </button>
            )}
            {canUpdateCuePoints && (
              <button
                type="button"
                onClick={handleAddCuePoint}
                title="Tambah Penanda Detik (Cue Point) di posisi playhead saat ini"
                className="flex items-center gap-1 px-1.5 py-0.5 rounded border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-[10px] font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                <Flag className="w-2.5 h-2.5 text-amber-600" />
                <span>+ Cue</span>
                {cuePoints.length > 0 && (
                  <span className="font-mono text-[9.5px] text-amber-700 tabular-nums">
                    ({cuePoints.length})
                  </span>
                )}
              </button>
            )}
            {canUpdateSfxCues && (
              <button
                type="button"
                data-testid="timeline-add-sfx-btn"
                onClick={() => {
                  setSfxPickerOpen((v) => !v);
                  setActiveCueMenuId(null);
                }}
                title={`Sisipkan Sound Effect manual di detik ${playheadTime.toFixed(1)}s`}
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  sfxPickerOpen
                    ? 'border-violet-500 bg-violet-600 text-white shadow-2xs'
                    : 'border-violet-300 bg-violet-50 hover:bg-violet-100 text-violet-900'
                }`}
              >
                <AudioLines className={`w-2.5 h-2.5 ${sfxPickerOpen ? 'text-white' : 'text-violet-600'}`} />
                <span>+ SFX</span>
                {sfxCues.length > 0 && (
                  <span className={`font-mono text-[9.5px] tabular-nums ${sfxPickerOpen ? 'text-violet-100' : 'text-violet-700'}`}>
                    ({sfxCues.length})
                  </span>
                )}
              </button>
            )}
          </div>
        )}

        {/* Right: Pinned Primary Transport, Timecode, Duration & Collapse (ALWAYS Visible) */}
        <div className="flex items-center gap-1.5 shrink-0 pl-1.5 border-l border-slate-300/80">
          {dockTab === 'timeline' && (
            <>
              <button
                type="button"
                onClick={onTogglePlay}
                data-testid="timeline-play-toggle"
                title={isPlaying ? 'Jeda timeline (Shortcut: Spasi)' : 'Putar timeline (Shortcut: Spasi)'}
                aria-label={isPlaying ? 'Jeda timeline' : 'Putar timeline'}
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#0284C7] hover:bg-[#0369A1] text-white text-[10.5px] font-semibold whitespace-nowrap shrink-0 shadow-2xs transition-colors"
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isPlaying ? 'Jeda' : 'Putar'}</span>
                <span className="hidden xl:inline text-[8.5px] font-mono bg-white/20 px-1 py-px rounded">
                  Spasi
                </span>
              </button>
              <div
                className="flex items-center gap-1 font-mono text-[10.5px] text-slate-700 tabular-nums whitespace-nowrap shrink-0"
                title="Posisi playhead & total durasi slide (5–600 detik)"
              >
                <span className="font-semibold text-slate-800">{playheadTime.toFixed(1)}s</span>
                <span className="text-slate-400">/</span>
                {canUpdateDuration ? (
                  <div className="inline-flex items-center rounded border border-slate-300 bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={() => applyTargetDuration(Math.max(5, totalSec - 5))}
                      title={
                        isCustomLayerTarget
                          ? `Kurangi durasi Layer "${activeLayer.name}" 5 detik`
                          : 'Kurangi durasi slide 5 detik'
                      }
                      aria-label="Kurangi durasi timeline 5 detik"
                      className="px-1 py-0.5 text-[9.5px] font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-r border-slate-200 transition-colors"
                    >
                      −5
                    </button>
                    <input
                      type="number"
                      min={5}
                      max={600}
                      data-testid="timeline-duration-input"
                      aria-label={
                        isCustomLayerTarget
                          ? `Durasi Layer ${activeLayer.name} dalam detik`
                          : 'Durasi slide dalam detik'
                      }
                      value={durationDraft}
                      onChange={(e) => setDurationDraft(e.target.value)}
                      onBlur={() => {
                        const parsed = Number(durationDraft);
                        if (Number.isFinite(parsed) && parsed > 0) {
                          const clamped = Math.max(5, Math.min(600, Math.round(parsed)));
                          setDurationDraft(String(clamped));
                          if (clamped !== totalSec) applyTargetDuration(clamped);
                        } else {
                          setDurationDraft(String(totalSec));
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          (e.currentTarget as HTMLInputElement).blur();
                        } else if (e.key === 'Escape') {
                          setDurationDraft(String(totalSec));
                          (e.currentTarget as HTMLInputElement).blur();
                        }
                      }}
                      className="w-8 px-0.5 py-0.5 text-center text-[10.5px] font-mono font-bold text-slate-900 bg-white focus:outline-none focus:bg-sky-50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="pr-1 text-[9.5px] text-slate-500 font-semibold">s</span>
                    <button
                      type="button"
                      onClick={() => applyTargetDuration(Math.min(600, totalSec + 5))}
                      title={
                        isCustomLayerTarget
                          ? `Tambah durasi Layer "${activeLayer.name}" 5 detik`
                          : 'Tambah durasi slide 5 detik'
                      }
                      aria-label="Tambah durasi timeline 5 detik"
                      className="px-1 py-0.5 text-[9.5px] font-bold text-[#0284C7] hover:bg-sky-50 hover:text-[#0369A1] border-l border-slate-200 transition-colors"
                    >
                      +5
                    </button>
                  </div>
                ) : (
                  <span>{totalSec}s</span>
                )}
              </div>
            </>
          )}
          {onToggleCollapsed && (
            <button
              type="button"
              onClick={onToggleCollapsed}
              title={isCollapsed ? 'Perluas panel Timeline' : 'Perkecil Timeline agar kanvas lebih besar'}
              aria-label={isCollapsed ? 'Perluas panel Timeline' : 'Perkecil panel Timeline'}
              className="p-0.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors shrink-0"
            >
              {isCollapsed ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Floating Quick 11-SFX Picker for Manual Timeline Insertion */}
      {sfxPickerOpen && canUpdateSfxCues && (
        <div
          data-testid="timeline-sfx-picker"
          className="relative z-40 border-b border-violet-200 bg-violet-50/95 px-3 py-2 flex flex-col gap-1.5 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-violet-950">
              <AudioLines className="w-3.5 h-3.5 text-violet-600" />
              <span>Sisipkan Sound Effect Manual di Detik {playheadTime.toFixed(1)}s</span>
              <span className="text-[10px] font-normal text-violet-700 hidden sm:inline">
                (Klik nama untuk sisipkan · Klik ikon putar untuk preview)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSfxPickerOpen(false)}
              aria-label="Tutup pemilih SFX timeline"
              className="p-0.5 rounded text-violet-600 hover:bg-violet-200/70"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {SOUND_EFFECT_CATALOG.map((sfx) => (
              <div
                key={sfx.id}
                className="inline-flex items-center rounded-md border border-violet-200 bg-white overflow-hidden shadow-2xs hover:border-violet-400 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => playSoundEffect(sfx.id, 0.85)}
                  title={`Dengar ${sfx.name}`}
                  aria-label={`Dengar ${sfx.name}`}
                  className="px-1.5 py-1 text-violet-600 hover:bg-violet-50 border-r border-violet-100"
                >
                  <Play className="w-2.5 h-2.5 fill-current" />
                </button>
                <button
                  type="button"
                  data-testid={`timeline-sfx-option-${sfx.id}`}
                  onClick={() => handleAddManualSfxCue(sfx.id)}
                  title={`${sfx.name} (${sfx.durationRangeLabel}) — ${sfx.description}`}
                  className="px-2 py-1 text-[10.5px] font-semibold text-slate-800 hover:bg-violet-600 hover:text-white transition-colors flex items-center gap-1"
                >
                  <span>{sfx.label}</span>
                  <span className="text-[9px] opacity-65 font-mono">{sfx.durationRangeLabel}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Body */}
      {!isCollapsed && dockTab === 'timeline' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-white/40">
          {/* Compact Ruler Header */}
          <div className="h-6 flex border-b border-slate-200/60 bg-white/55 shrink-0">
            <div className="w-36 sm:w-44 px-2.5 flex items-center text-[10.5px] font-semibold text-slate-700 border-r border-slate-200/60 shrink-0">
              Objek ({activeLayer.elements.length})
            </div>
            <div className="flex-1 pr-7 sm:pr-8 min-w-0">
              <div
                ref={rulerTrackRef}
                onPointerDown={handlePlayheadScrubStart}
                title="Klik atau geser ke kiri/kanan untuk menggeser garis playhead timeline"
                className="relative w-full h-full cursor-ew-resize touch-none"
              >
                {ticks.map((sec) => (
                  <div
                    key={sec}
                    style={{ left: `${(sec / totalSec) * 100}%` }}
                    className="absolute top-0 bottom-0 border-l border-slate-200 pl-1 text-[10px] font-mono text-slate-500 flex items-center whitespace-nowrap pointer-events-none"
                  >
                    {sec}s
                  </div>
                ))}

                {/* Clickable Cue Point Markers on Ruler */}
                {cuePoints.map((cp, idx) => {
                  const leftPct = Math.max(0, Math.min(100, (cp.timeSec / totalSec) * 100));
                  const isMenuOpen = activeCueMenuId === cp.id;
                  return (
                    <div
                      key={cp.id}
                      style={{ left: `${leftPct}%` }}
                      className="absolute top-0 bottom-0 z-20 -translate-x-1/2 flex items-center"
                    >
                      <button
                        type="button"
                        data-cue-point={cp.id}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          seekPlayheadAndAudio(cp.timeSec);
                          setActiveCueMenuId(isMenuOpen ? null : cp.id);
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleDeleteCuePoint(cp.id);
                        }}
                        title={`${cp.label} (${cp.timeSec.toFixed(1)}s) — Klik lompat & opsi snap · Klik kanan hapus`}
                        className={`h-5 min-w-5 px-1 rounded-xs border text-[9px] font-mono font-bold flex items-center justify-center shadow-2xs transition-transform hover:scale-110 ${
                          isMenuOpen
                            ? 'bg-amber-600 border-amber-800 text-white scale-110'
                            : 'bg-amber-400 border-amber-600 text-amber-950'
                        }`}
                      >
                        {idx + 1}
                      </button>

                      {isMenuOpen && (
                        <div
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-6 left-1/2 -translate-x-1/2 z-40 bg-white border border-slate-300 rounded-md shadow-lg p-1.5 flex items-center gap-1 whitespace-nowrap"
                        >
                          <span className="text-[10px] font-mono font-semibold text-amber-800 px-1">
                            #{idx + 1} · {cp.timeSec.toFixed(1)}s
                          </span>
                          {selectedElement && !selectedElement.locked && (
                            <button
                              type="button"
                              onClick={() => handleSnapSelectedToCue(cp.timeSec)}
                              className="px-1.5 py-0.5 rounded bg-sky-50 hover:bg-sky-100 border border-sky-300 text-[10px] font-semibold text-sky-900"
                            >
                              Mulai &quot;{selectedElement.name.slice(0, 12)}&quot; di sini
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteCuePoint(cp.id)}
                            aria-label={`Hapus ${cp.label}`}
                            className="p-0.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Draggable Playhead Scrubber Handle & Needle */}
                <div
                  data-testid="timeline-playhead-handle"
                  style={{ left: `${(playheadTime / totalSec) * 100}%` }}
                  onPointerDown={handlePlayheadScrubStart}
                  title="Seret ke kiri atau kanan untuk menggeser garis playhead"
                  className="absolute top-0 bottom-0 -translate-x-1/2 w-4 flex flex-col items-center cursor-ew-resize z-30 group"
                >
                  <div
                    className={`w-3.5 h-3.5 rounded-t-xs rounded-b-full shadow-sm border border-white transition-transform ${
                      isScrubbingPlayhead
                        ? 'bg-sky-500 scale-125'
                        : 'bg-[#0284C7] group-hover:scale-115'
                    }`}
                  />
                  <div className="w-0.5 flex-1 bg-[#0284C7]" />
                  {isScrubbingPlayhead && (
                    <span className="absolute -top-6 px-1.5 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px] font-semibold shadow-md whitespace-nowrap pointer-events-none">
                      {playheadTime.toFixed(1)}s
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Element Timing Tracks */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {activeLayer.elements.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 px-3 text-center">
                Belum ada objek di layer ini. Tambahkan teks, tombol, atau hotspot dari ribbon Insert.
              </div>
            ) : (
              activeLayer.elements.map((el, rowIdx) => {
                const isSelected = el.id === selectedElementId;
                const effectiveStart = getEffectiveStartSec(el);
                const effectiveDur = getEffectiveDurationSec(el, effectiveStart);
                const endSec = Number(Math.min(totalSec, effectiveStart + effectiveDur).toFixed(1));
                const leftPct = Math.min(95, (effectiveStart / totalSec) * 100);
                const widthPct = Math.max(
                  6,
                  Math.min(100 - leftPct, (effectiveDur / totalSec) * 100)
                );
                const isDropTarget =
                  dragOverRowIdx === rowIdx && dragRowIdx !== null && dragRowIdx !== rowIdx;
                const isBarActive = activeTrackDrag?.elId === el.id;

                return (
                  <div
                    key={el.id}
                    onDragOver={(e) => {
                      if (!onReorderElements || dragRowIdx === null) return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dragOverRowIdx !== rowIdx) setDragOverRowIdx(rowIdx);
                    }}
                    onDrop={(e) => {
                      if (!onReorderElements || dragRowIdx === null) return;
                      e.preventDefault();
                      if (dragRowIdx !== rowIdx) {
                        onReorderElements(dragRowIdx, rowIdx);
                      }
                      setDragRowIdx(null);
                      setDragOverRowIdx(null);
                    }}
                    className={`h-7 flex items-center ${
                      isDropTarget
                        ? 'border-t-2 border-t-[#0284C7] bg-sky-100/70'
                        : isSelected
                        ? 'bg-sky-50/70'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    {/* Left Column: Reorderable ONLY here so HTML5 drag never hijacks timeline bar handles */}
                    <div
                      draggable={Boolean(onReorderElements) && renamingElId !== el.id}
                      onDragStart={(e) => {
                        if (!onReorderElements) return;
                        setDragRowIdx(rowIdx);
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', String(rowIdx));
                      }}
                      onDragEnd={() => {
                        setDragRowIdx(null);
                        setDragOverRowIdx(null);
                      }}
                      className="w-36 sm:w-44 px-1.5 flex items-center justify-between gap-1 border-r border-slate-200 shrink-0 h-full"
                    >
                      {onReorderElements && (
                        <span
                          title="Tarik baris ke atas/bawah untuk ubah urutan tumpukan (Z-Order)"
                          className="text-slate-300 hover:text-slate-600 cursor-grab active:cursor-grabbing shrink-0"
                        >
                          <GripVertical className="w-3 h-3" />
                        </span>
                      )}
                      {renamingElId === el.id ? (
                        <input
                          autoFocus
                          type="text"
                          aria-label={`Ubah nama objek ${el.name}`}
                          value={renamingValue}
                          onChange={(e) => setRenamingValue(e.target.value)}
                          onBlur={() => commitTimelineRename(el.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitTimelineRename(el.id);
                            if (e.key === 'Escape') setRenamingElId(null);
                          }}
                          className="flex-1 min-w-0 px-1.5 py-0.5 text-[11px] bg-white border border-sky-400 rounded focus:outline-none text-slate-900"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectElement(el.id)}
                          onDoubleClick={() => {
                            setRenamingElId(el.id);
                            setRenamingValue(el.name);
                          }}
                          title={`${el.name}${el.groupId ? ' (Dalam Grup)' : ''} (Klik dua kali untuk ganti nama · Tarik grip kiri untuk ubah urutan layer)`}
                          className="text-[11px] text-slate-800 truncate text-left flex-1 font-medium hover:text-[#0078B8] flex items-center gap-1 min-w-0"
                        >
                          {el.groupId && (
                            <Group className="w-3 h-3 text-violet-600 shrink-0" />
                          )}
                          {el.type === 'audio' && (
                            <Volume2 className="w-3 h-3 text-emerald-600 shrink-0" />
                          )}
                          {el.soundEffect?.sfxId && (
                            <AudioLines
                              className="w-3 h-3 text-violet-500 shrink-0"
                              aria-label={`SFX: ${getSoundEffectMeta(el.soundEffect.sfxId)?.label ?? el.soundEffect.sfxId}`}
                            />
                          )}
                          <span className="truncate">{el.name}</span>
                        </button>
                      )}
                      <div className="flex items-center gap-0.5 shrink-0">
                        {el.type === 'audio' && (
                          <button
                            type="button"
                            onClick={() => onUpdateElement(el.id, { audioMuted: !el.audioMuted })}
                            aria-label={el.audioMuted ? `Aktifkan ${el.name}` : `Bisukan ${el.name}`}
                            className={`p-1 ${
                              el.audioMuted
                                ? 'text-red-500'
                                : 'text-emerald-600 hover:text-emerald-800'
                            }`}
                          >
                            {el.audioMuted ? (
                              <VolumeX className="w-3 h-3" />
                            ) : (
                              <Volume2 className="w-3 h-3" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onUpdateElement(el.id, { hidden: !el.hidden })}
                          aria-label={el.hidden ? `Tampilkan ${el.name}` : `Sembunyikan ${el.name}`}
                          className="p-1 text-slate-400 hover:text-slate-700"
                        >
                          {el.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateElement(el.id, { locked: !el.locked })}
                          aria-label={el.locked ? `Buka kunci ${el.name}` : `Kunci ${el.name}`}
                          className="p-1 text-slate-400 hover:text-slate-700"
                        >
                          {el.locked ? (
                            <Lock className="w-3 h-3 text-amber-600" />
                          ) : (
                            <Unlock className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Right Column: Timeline Bar (draggable=false so pointer drag works at 60fps on left edge, center, and right edge!) */}
                    <div
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                      className="flex-1 pr-7 sm:pr-8 h-full min-w-0 touch-none"
                    >
                      <div className="relative w-full h-full flex items-center">
                        <div
                          data-timeline-bar={el.id}
                          draggable={false}
                          onDragStart={(e) => e.preventDefault()}
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                          onPointerDown={(e) => handleTrackBarPointerDown(e, el)}
                          title={
                            el.locked
                              ? `${el.name} terkunci — buka kunci untuk geser waktu muncul/durasi`
                              : `Tampil ${effectiveStart.toFixed(1)}s – ${endSec.toFixed(1)}s · Tarik sisi KIRI untuk waktu muncul, TENGAH untuk geser posisi, sisi KANAN untuk durasi`
                          }
                          className={`group absolute h-5 rounded-xs pl-3 pr-3 text-[10px] font-mono flex items-center justify-between overflow-hidden transition-shadow ${
                            el.locked
                              ? 'cursor-not-allowed opacity-75'
                              : isBarActive
                              ? 'cursor-grabbing ring-2 ring-amber-400 shadow-sm z-10'
                              : 'cursor-grab'
                          } ${
                            el.type === 'audio'
                              ? isSelected
                                ? 'bg-emerald-600 text-white'
                                : 'bg-emerald-100 text-emerald-950 border border-emerald-400'
                              : isSelected
                              ? 'bg-[#0284C7] text-white'
                              : 'bg-sky-200/90 text-sky-950 border border-sky-300'
                          }`}
                        >
                          {/* Subtle audio waveform backdrop for multi-track audio objects */}
                          {el.type === 'audio' && (
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 flex items-center gap-[2px] px-3 opacity-30 pointer-events-none"
                            >
                              {generateDeterministicFallbackPeaks(el.id, 32).map((pk, pi) => (
                                <span
                                  key={pi}
                                  style={{ height: `${Math.max(20, Math.round(pk * 90))}%` }}
                                  className={`flex-1 rounded-full ${
                                    isSelected ? 'bg-white' : 'bg-emerald-600'
                                  }`}
                                />
                              ))}
                            </div>
                          )}
                          {/* LEFT Edge Resize Handle (Adjust Start Time while keeping End Time pinned) */}
                          {!el.locked && (
                            <div
                              data-timeline-resize-start={el.id}
                              draggable={false}
                              onDragStart={(e) => e.preventDefault()}
                              onPointerDown={(e) => handleTrackResizeStartPointerDown(e, el)}
                              title="Tarik ujung KIRI untuk mengatur waktu muncul"
                              className={`absolute top-0 left-0 bottom-0 w-2.5 cursor-ew-resize flex items-center justify-center z-10 transition-colors ${
                                activeTrackDrag?.elId === el.id &&
                                activeTrackDrag.mode === 'resize-start'
                                  ? 'bg-amber-400'
                                  : isSelected
                                  ? 'bg-sky-900/40 hover:bg-amber-400/90'
                                  : 'bg-sky-400/45 hover:bg-sky-600/80'
                              }`}
                            >
                              <span className="w-0.5 h-2.5 rounded-full bg-white/90 pointer-events-none" />
                            </div>
                          )}

                          <span className="truncate font-semibold pointer-events-none relative z-10">
                            {effectiveStart.toFixed(1)}s
                            {endSec < totalSec - 0.2 ? `–${endSec.toFixed(1)}s` : ''}
                          </span>
                          <span className="truncate opacity-80 hidden sm:inline pointer-events-none relative z-10">
                            {el.type === 'audio'
                              ? el.audioMuted
                                ? 'Bisu'
                                : el.audioSourceType === 'ai'
                                ? 'AI Voice'
                                : 'Audio'
                              : `${el.animation.entrance}${
                                  el.animation.exit && el.animation.exit !== 'none'
                                    ? ` → ${el.animation.exit}`
                                    : ''
                                }`}
                          </span>

                          {/* RIGHT Edge Resize Handle (Adjust End Time / Duration while keeping Start Time pinned) */}
                          {!el.locked && (
                            <div
                              data-timeline-resize-end={el.id}
                              draggable={false}
                              onDragStart={(e) => e.preventDefault()}
                              onPointerDown={(e) => handleTrackResizeEndPointerDown(e, el)}
                              title="Tarik ujung KANAN untuk mengatur durasi tampil (waktu hilang)"
                              className={`absolute top-0 right-0 bottom-0 w-2.5 cursor-ew-resize flex items-center justify-center z-10 transition-colors ${
                                activeTrackDrag?.elId === el.id &&
                                activeTrackDrag.mode === 'resize-end'
                                  ? 'bg-amber-400'
                                  : isSelected
                                  ? 'bg-sky-900/40 hover:bg-amber-400/90'
                                  : 'bg-sky-400/45 hover:bg-sky-600/80'
                              }`}
                            >
                              <span className="w-0.5 h-2.5 rounded-full bg-white/90 pointer-events-none" />
                            </div>
                          )}
                        </div>

                        {/* Cue Point Vertical Guidelines */}
                        {cuePoints.map((cp) => (
                          <div
                            key={cp.id}
                            style={{ left: `${(cp.timeSec / totalSec) * 100}%` }}
                            className="absolute top-0 bottom-0 border-l border-dashed border-amber-400/80 pointer-events-none"
                          />
                        ))}

                        {/* Draggable Playhead Vertical Line across every track row */}
                        <div
                          style={{ left: `${(playheadTime / totalSec) * 100}%` }}
                          onPointerDown={handlePlayheadScrubStart}
                          title="Geser garis biru ke kiri/kanan untuk mengubah detik playhead"
                          className="absolute top-0 bottom-0 -translate-x-1/2 w-3 cursor-ew-resize z-20 flex justify-center group"
                        >
                          <span
                            className={`w-0.5 h-full transition-colors ${
                              isScrubbingPlayhead
                                ? 'bg-sky-500 w-[2px]'
                                : 'bg-sky-600/80 group-hover:bg-sky-500 group-hover:w-[2px]'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Dedicated Manual Sound Effects (SFX) Track */}
            {sfxCues.length > 0 && (
              <div
                data-testid="timeline-sfx-track"
                className="h-8 flex items-center bg-violet-50/75 border-t border-violet-200/80"
              >
                <div className="w-36 sm:w-44 px-1.5 sm:px-2 flex items-center justify-between gap-1 border-r border-slate-200 shrink-0 h-full">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <AudioLines className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                    <span className="text-[11px] font-semibold text-violet-950 truncate">
                      Sound Effect ({sfxCues.length})
                    </span>
                  </div>
                  {canUpdateSfxCues && (
                    <button
                      type="button"
                      onClick={() => setSfxPickerOpen((v) => !v)}
                      title="Tambah Sound Effect manual di playhead saat ini"
                      aria-label="Tambah Sound Effect di timeline"
                      className="p-0.5 rounded bg-violet-100 hover:bg-violet-200 text-violet-700 shrink-0"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="flex-1 pr-7 sm:pr-8 h-full min-w-0 touch-none">
                  <div
                    onPointerDown={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                      seekPlayheadAndAudio(ratio * totalSec);
                    }}
                    className="relative w-full h-full flex items-center"
                  >
                    {sfxCues.map((cue) => {
                      const meta = getSoundEffectMeta(cue.sfxId);
                      const leftPct = Math.max(0, Math.min(96, (cue.timeSec / totalSec) * 100));
                      const durPct = Math.max(4, ((meta?.durationSec ?? 0.4) / totalSec) * 100);
                      const isDraggingThis = activeTrackDrag?.elId === `sfx:${cue.id}`;
                      const isOpenMenu = activeSfxCueId === cue.id;
                      return (
                        <div
                          key={cue.id}
                          style={{
                            left: `${leftPct}%`,
                            width: `${Math.min(100 - leftPct, durPct)}%`,
                            minWidth: '132px',
                          }}
                          className="absolute h-6 flex items-center z-10"
                        >
                          <div
                            data-testid={`timeline-sfx-cue-${cue.id}`}
                            onPointerDown={(e) => handleSfxCuePointerDown(e, cue)}
                            title={`${meta?.name ?? cue.sfxId} di ${cue.timeSec.toFixed(1)}s — Tarik untuk geser detik · Klik untuk preview`}
                            className={`w-full h-6 rounded-md px-1.5 flex items-center justify-between gap-1 text-[10px] font-semibold text-white shadow-2xs select-none transition-all ${
                              isDraggingThis
                                ? 'bg-violet-700 ring-2 ring-amber-400 cursor-grabbing z-20'
                                : isOpenMenu
                                ? 'bg-violet-700 ring-2 ring-violet-300 cursor-grab z-20'
                                : 'bg-violet-600/95 hover:bg-violet-700 cursor-grab'
                            }`}
                          >
                            <span className="truncate flex items-center gap-1 min-w-0">
                              <AudioLines className="w-2.5 h-2.5 shrink-0 opacity-90" />
                              <span className="truncate">{meta?.label ?? cue.label ?? cue.sfxId}</span>
                            </span>
                            <span className="text-[9px] font-mono opacity-85 shrink-0">
                              {cue.timeSec.toFixed(1)}s
                            </span>
                            {canUpdateSfxCues && (
                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteManualSfxCue(cue.id);
                                }}
                                aria-label={`Hapus SFX ${meta?.label ?? cue.sfxId}`}
                                title="Hapus SFX ini dari timeline"
                                className="p-0.5 rounded hover:bg-white/20 shrink-0"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {/* Cue Point Guidelines */}
                    {cuePoints.map((cp) => (
                      <div
                        key={cp.id}
                        style={{ left: `${(cp.timeSec / totalSec) * 100}%` }}
                        className="absolute top-0 bottom-0 border-l-2 border-amber-400 pointer-events-none z-10"
                      />
                    ))}

                    {/* Playhead Vertical Line */}
                    <div
                      style={{ left: `${(playheadTime / totalSec) * 100}%` }}
                      onPointerDown={handlePlayheadScrubStart}
                      className="absolute top-0 bottom-0 -translate-x-1/2 w-3 cursor-ew-resize z-20 flex justify-center group"
                    >
                      <span
                        className={`w-0.5 h-full transition-colors ${
                          isScrubbingPlayhead
                            ? 'bg-sky-400 w-[2px]'
                            : 'bg-sky-500 group-hover:bg-sky-400 group-hover:w-[2px]'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Storyline Editable Audio Track Row (Base Slide OR Active Custom Layer) */}
            {targetAudio && safeAudioSrc ? (() => {
              const audioLeftPct = Math.min(95, (audioStartSec / totalSec) * 100);
              const audioWidthPct = Math.max(
                6,
                Math.min(100 - audioLeftPct, (audioClipDur / totalSec) * 100)
              );
              const playedRatio =
                audioClipDur > 0
                  ? Math.max(0, Math.min(1, (playheadTime - audioStartSec) / audioClipDur))
                  : 0;
              const isAudioDragging = activeTrackDrag?.elId === '__audio__';
              const isTrimmedOrShifted =
                audioStartSec > 0.05 ||
                audioTrimStart > 0.05 ||
                audioTrimEnd < audioRawDur - 0.15;

              // Slice visible waveform peaks matching trimStart..trimEnd
              const allPeaks =
                waveformPeaks.length > 0
                  ? waveformPeaks
                  : generateDeterministicFallbackPeaks('fallback', 76);
              const startPeakIdx = Math.floor((audioTrimStart / Math.max(0.1, audioRawDur)) * allPeaks.length);
              const endPeakIdx = Math.max(
                startPeakIdx + 4,
                Math.ceil((audioTrimEnd / Math.max(0.1, audioRawDur)) * allPeaks.length)
              );
              const visiblePeaks = allPeaks.slice(startPeakIdx, endPeakIdx);

              return (
                <div className="h-10 flex items-center bg-emerald-50/70 border-t border-emerald-200/80">
                  <audio ref={timelineAudioRef} src={safeAudioSrc} preload="metadata" />
                  <div className="w-36 sm:w-44 px-1.5 sm:px-2 flex items-center justify-between gap-1 border-r border-slate-200 shrink-0 h-full">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (!canUpdateTargetAudio || !targetAudio) return;
                          updateTargetAudio({ ...targetAudio, muted: !targetAudio.muted });
                        }}
                        title={targetAudio.muted ? 'Aktifkan suara' : 'Bisukan suara'}
                        aria-label={targetAudio.muted ? 'Aktifkan suara' : 'Bisukan suara'}
                        className="p-0.5 rounded hover:bg-emerald-100 shrink-0"
                      >
                        {targetAudio.muted ? (
                          <VolumeX className="w-3.5 h-3.5 text-red-500" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenAudioPanel?.()}
                        title="Klik untuk edit suara, volume, kecepatan, atau subtitle di panel kanan"
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="text-[11px] text-emerald-950 truncate font-semibold leading-tight hover:text-[#0078B8]">
                          {isCustomLayerTarget ? `[${activeLayer.name}] ` : ''}
                          {targetAudio.name}
                        </div>
                        <div className="text-[9px] font-mono text-emerald-700 tabular-nums truncate">
                          {audioStartSec.toFixed(1)}s–{(audioStartSec + audioClipDur).toFixed(1)}s ·{' '}
                          {targetAudio.muted ? 'Bisu' : `${Math.round(clampVolume(targetAudio.volume) * 100)}%`}
                        </div>
                      </button>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {isTrimmedOrShifted && canUpdateTargetAudio && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!targetAudio) return;
                            updateTargetAudio({
                              ...targetAudio,
                              startTime: 0,
                              trimStart: 0,
                              trimEnd: audioRawDur,
                            });
                          }}
                          title="Reset posisi & potongan suara ke awal (0.0s)"
                          aria-label="Reset posisi suara"
                          className="p-1 rounded text-emerald-700 hover:bg-emerald-100"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                      )}
                      {onOpenAudioPanel && (
                        <button
                          type="button"
                          onClick={onOpenAudioPanel}
                          title="Edit suara, volume & subtitle"
                          aria-label="Edit audio"
                          className="p-1 rounded text-emerald-700 hover:bg-emerald-100"
                        >
                          <SlidersHorizontal className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 pr-7 sm:pr-8 h-full min-w-0 touch-none">
                    <div
                      onPointerDown={(e) => {
                        // Clicking empty area outside the audio bar scrubs playhead
                        const rect = e.currentTarget.getBoundingClientRect();
                        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                        seekPlayheadAndAudio(ratio * totalSec);
                      }}
                      className="relative w-full h-full flex items-center"
                    >
                      <div
                        data-testid="timeline-audio-waveform"
                        style={{
                          left: `${audioLeftPct}%`,
                          width: `${audioWidthPct}%`,
                        }}
                        onPointerDown={(e) => handleAudioTrackPointerDown(e, 'move')}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          onOpenAudioPanel?.();
                        }}
                        title="Tarik TENGAH untuk menggeser waktu mulai suara · Tarik KIRI/KANAN untuk memotong durasi suara · Klik dua kali untuk edit detail"
                        className={`absolute h-8 rounded-xs bg-emerald-950/90 border overflow-hidden flex items-center px-2.5 gap-[1px] transition-shadow ${
                          isAudioDragging
                            ? 'border-amber-400 ring-2 ring-amber-400 cursor-grabbing z-10'
                            : 'border-emerald-700 cursor-grab hover:border-emerald-400'
                        }`}
                      >
                        {/* LEFT Audio Trim Handle */}
                        {canUpdateTargetAudio && (
                          <div
                            data-testid="timeline-audio-trim-start"
                            onPointerDown={(e) => handleAudioTrackPointerDown(e, 'resize-start')}
                            title="Tarik ujung KIRI untuk memotong awal suara"
                            className="absolute top-0 left-0 bottom-0 w-2.5 cursor-ew-resize bg-emerald-700/70 hover:bg-amber-400 flex items-center justify-center z-10 transition-colors"
                          >
                            <span className="w-0.5 h-3 rounded-full bg-white/90 pointer-events-none" />
                          </div>
                        )}

                        {visiblePeaks.map((peak, idx, arr) => {
                          const barPos = (idx + 0.5) / Math.max(1, arr.length);
                          const isPlayed = barPos <= playedRatio;
                          return (
                            <span
                              key={idx}
                              style={{ height: `${Math.round(Math.max(14, peak * 92))}%` }}
                              className={`flex-1 rounded-[1px] pointer-events-none transition-colors ${
                                isPlayed ? 'bg-emerald-300' : 'bg-emerald-500/60'
                              }`}
                            />
                          );
                        })}

                        {/* Subtle overlay label */}
                        <span className="absolute left-3 top-0.5 text-[9px] font-mono text-white/95 bg-emerald-950/75 px-1 rounded pointer-events-none">
                          {audioStartSec.toFixed(1)}s · {audioClipDur.toFixed(1)}s
                          {targetAudio.trimStart || (targetAudio.trimEnd && targetAudio.trimEnd < audioRawDur - 0.1)
                            ? ' (Dipangkas)'
                            : ''}
                        </span>

                        {/* RIGHT Audio Trim Handle */}
                        {canUpdateTargetAudio && !targetAudio.loop && (
                          <div
                            data-testid="timeline-audio-trim-end"
                            onPointerDown={(e) => handleAudioTrackPointerDown(e, 'resize-end')}
                            title="Tarik ujung KANAN untuk memotong akhir suara"
                            className="absolute top-0 right-0 bottom-0 w-2.5 cursor-ew-resize bg-emerald-700/70 hover:bg-amber-400 flex items-center justify-center z-10 transition-colors"
                          >
                            <span className="w-0.5 h-3 rounded-full bg-white/90 pointer-events-none" />
                          </div>
                        )}
                      </div>

                      {/* Cue Point Guidelines across Waveform */}
                      {cuePoints.map((cp) => (
                        <div
                          key={cp.id}
                          style={{ left: `${(cp.timeSec / totalSec) * 100}%` }}
                          className="absolute top-0 bottom-0 border-l-2 border-amber-400 pointer-events-none z-10"
                        />
                      ))}

                      {/* Draggable Playhead Vertical Line across Waveform */}
                      <div
                        style={{ left: `${(playheadTime / totalSec) * 100}%` }}
                        onPointerDown={handlePlayheadScrubStart}
                        title="Geser garis biru ke kiri/kanan untuk mengubah detik playhead"
                        className="absolute top-0 bottom-0 -translate-x-1/2 w-3 cursor-ew-resize z-20 flex justify-center group"
                      >
                        <span
                          className={`w-0.5 h-full transition-colors ${
                            isScrubbingPlayhead
                              ? 'bg-sky-400 w-[2px]'
                              : 'bg-sky-500 group-hover:bg-sky-400 group-hover:w-[2px]'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })() : isCustomLayerTarget && onOpenAudioPanel ? (
              <div className="h-9 flex items-center justify-between px-3 bg-emerald-50/40 border-t border-emerald-200/70 text-[11px] text-emerald-900">
                <span className="flex items-center gap-1.5 truncate">
                  <Volume2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">
                    Layer <strong>{activeLayer.name}</strong> belum memiliki suara narasi
                    {slide.audio?.src ? ' (suara Base Layer tetap aman)' : ''}.
                  </span>
                </span>
                <button
                  type="button"
                  onClick={onOpenAudioPanel}
                  className="px-2.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-semibold shrink-0 transition-colors"
                >
                  + Tambah Suara Layer
                </button>
              </div>
            ) : null}
            {onAddAiVoiceBelow && (targetAudio?.src || activeLayer.elements.some((e) => e.type === 'audio')) && (
              <div className="h-8 flex items-center justify-between px-3 bg-emerald-50/40 border-t border-emerald-200/70 text-[10.5px]">
                <span className="text-emerald-900/80 truncate">
                  Ingin menambahkan suara AI / narasi tambahan di bawah track ini?
                </span>
                <button
                  type="button"
                  data-testid="timeline-add-ai-voice-below"
                  onClick={onAddAiVoiceBelow}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold shrink-0 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>Tambah Suara AI di Bawah</span>
                </button>
              </div>
            )}
            {slide.muteGlobalMusic && (
              <div
                data-testid="timeline-muted-music-bar"
                className="h-7 flex items-center justify-between px-3 bg-amber-50/95 border-t border-amber-200/80 text-[10.5px] text-amber-950"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <VolumeX className="w-3 h-3 text-amber-600 shrink-0" />
                  <span className="truncate">
                    Musik Latar Diheningkan Khusus pada <strong>Slide {slide.numberLabel}</strong> (musik global/scene mati)
                  </span>
                </span>
                {(onOpenSlideMusicPanel || onOpenAudioPanel) && (
                  <button
                    type="button"
                    onClick={onOpenSlideMusicPanel || onOpenAudioPanel}
                    className="text-[10.5px] font-semibold text-amber-800 hover:underline shrink-0"
                  >
                    Ubah
                  </button>
                )}
              </div>
            )}
            {!slide.muteGlobalMusic && slide.backgroundMusic?.src && (
              <div
                data-testid="timeline-slide-music-bar"
                className="h-7 flex items-center justify-between px-3 bg-fuchsia-50/90 border-t border-fuchsia-200/80 text-[10.5px] text-fuchsia-950"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Music className="w-3 h-3 text-fuchsia-600 shrink-0" />
                  <span className="truncate">
                    Musik Khusus Slide {slide.numberLabel}:{' '}
                    <strong>{slide.backgroundMusic.name}</strong> ·{' '}
                    {slide.backgroundMusic.muted
                      ? 'Bisu'
                      : `${Math.round(clampVolume(slide.backgroundMusic.volume) * 100)}%`}
                    {slide.backgroundMusic.loop !== false ? ' · Loop' : ''}
                  </span>
                </span>
                {(onOpenSlideMusicPanel || onOpenAudioPanel) && (
                  <button
                    type="button"
                    onClick={onOpenSlideMusicPanel || onOpenAudioPanel}
                    className="text-[10.5px] font-semibold text-fuchsia-700 hover:underline shrink-0"
                  >
                    Atur Musik Slide
                  </button>
                )}
              </div>
            )}
            {courseBackgroundMusic?.src && (
              <div
                data-testid="timeline-course-music-bar"
                className="h-7 flex items-center justify-between px-3 bg-violet-50/80 border-t border-violet-200/70 text-[10.5px] text-violet-900"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Music className="w-3 h-3 text-violet-600 shrink-0" />
                  <span className="truncate">
                    Musik Latar Semua Slide: <strong>{courseBackgroundMusic.name}</strong> ·{' '}
                    {courseBackgroundMusic.muted
                      ? 'Bisu'
                      : `${Math.round(clampVolume(courseBackgroundMusic.volume) * 100)}%`}
                    {courseBackgroundMusic.loop !== false ? ' · Loop' : ''}
                    {slide.muteGlobalMusic
                      ? ' (Diheningkan di slide ini)'
                      : slide.backgroundMusic?.src
                      ? ' (Diganti musik slide ini)'
                      : ''}
                  </span>
                </span>
                {(onOpenCourseMusicPanel || onOpenAudioPanel) && (
                  <button
                    type="button"
                    onClick={onOpenCourseMusicPanel || onOpenAudioPanel}
                    className="text-[10.5px] font-semibold text-violet-700 hover:underline shrink-0"
                  >
                    Atur Musik
                  </button>
                )}
              </div>
            )}
            {sceneAudio?.src && (
              <div className="h-7 flex items-center justify-between px-3 bg-sky-50/70 border-t border-sky-200/70 text-[10.5px] text-sky-900">
                <span className="flex items-center gap-1.5 truncate">
                  <Volume2 className="w-3 h-3 text-[#0078B8] shrink-0" />
                  <span className="truncate">
                    Musik Scene ({sceneTitle || 'Aktif'}):{' '}
                    <strong>{sceneAudio.name}</strong>
                  </span>
                </span>
                {onOpenAudioPanel && (
                  <button
                    type="button"
                    onClick={onOpenAudioPanel}
                    className="text-[10.5px] font-semibold text-[#0078B8] hover:underline shrink-0"
                  >
                    Kelola Audio
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {!isCollapsed && dockTab === 'states' && (
        <div className="flex-1 p-3 overflow-x-auto flex items-center gap-4">
          {!selectedElement ? (
            <p className="text-xs text-slate-500">
              Pilih objek (seperti tombol atau hotspot) di kanvas untuk mengatur tampilan State
              (Normal, Hover, Selected, Visited).
            </p>
          ) : (
            STATE_LIST.map((st) => {
              const color =
                selectedElement.stateColors?.[st.id] ||
                selectedElement.bgColor ||
                '#0284C7';
              return (
                <div
                  key={st.id}
                  className="w-44 p-2.5 rounded-md border border-slate-200 bg-slate-50 shrink-0 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800">{st.label}</span>
                    <input
                      type="color"
                      aria-label={`Warna state ${st.label}`}
                      value={color.startsWith('#') ? color : '#0284C7'}
                      onChange={(e) =>
                        onUpdateElement(selectedElement.id, {
                          stateColors: {
                            ...(selectedElement.stateColors ?? {}),
                            [st.id]: e.target.value,
                          },
                          ...(st.id === 'normal' ? { bgColor: e.target.value } : {}),
                        })
                      }
                      className="w-5 h-5 rounded cursor-pointer border border-slate-300"
                    />
                  </div>
                  <div
                    className="h-10 rounded flex items-center justify-center text-xs font-medium text-white px-2 truncate"
                    style={{ backgroundColor: color }}
                  >
                    {selectedElement.text || selectedElement.name}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {!isCollapsed && dockTab === 'notes' && (
        <div className="flex-1 p-3 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="slide-notes-area" className="text-xs font-semibold text-slate-700">
              Catatan Narator & Speaker Notes Slide ({slide.numberLabel})
            </label>
            {onConvertNotesToAudio && (
              <button
                type="button"
                disabled={!slide.notes.trim()}
                onClick={onConvertNotesToAudio}
                title="Salin catatan ini ke panel AI Voice di kanan untuk dijadikan suara narasi"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-50 hover:bg-sky-100 border border-sky-300 text-[10px] font-semibold text-sky-800 disabled:opacity-40 transition-colors"
              >
                <Wand2 className="w-3 h-3" />
                <span>Ubah Notes ke Suara AI</span>
              </button>
            )}
          </div>
          <textarea
            id="slide-notes-area"
            value={slide.notes}
            onChange={(e) => onUpdateSlideNotes(e.target.value)}
            placeholder="Tulis skrip narasi atau impor PowerPoint dengan Speaker Notes untuk slide ini..."
            className="flex-1 w-full rounded border border-slate-300 p-2.5 text-xs text-slate-800 resize-none focus:outline-none focus:border-sky-500"
          />
        </div>
      )}
    </section>
  );
};
