import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Upload,
  Mic,
  Square,
  Play,
  Pause,
  Trash2,
  Music,
  Link2,
  Repeat,
  Zap,
  Subtitles,
  Plus,
  Sparkles,
  Loader2,
  Wand2,
  Scissors,
  RotateCcw,
  Layers,
  ArrowLeft,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CanvasElement,
  CaptionCue,
  SlideAudio,
} from '../types/course';
import {
  clampVolume,
  formatAudioDuration,
  sanitizeSafeAudioSrc,
} from '../utils/audioUtils';
import {
  alignTranscriptToSpeechSegments,
  DEFAULT_CAPTION_VISUAL_STYLE,
  detectSpeechSegmentsFromAudioSrc,
} from '../utils/subtitleEngine';
import { formatApiErrorMessage, resolveApiUrl } from '../utils/apiBase';
import {
  generateLearningMusicDataUrl,
  LEARNING_MUSIC_CATEGORIES,
  LEARNING_MUSIC_GALLERY,
  LearningMusicCategory,
  LearningMusicTrack,
} from '../utils/learningMusicLibrary';
import {
  decodeAudioWaveformPeaks,
  generateDeterministicFallbackPeaks,
  splitAudioTimingAtTime,
} from '../utils/audioWaveform';
import {
  buildUnifiedAudioTrackList,
  computeNextAudioStartTime,
  getAudioTrackBadge,
} from '../utils/audioTrackHelpers';

const AI_VOICE_OPTIONS = [
  { id: 'Kore', label: 'Kore — Wanita Hangat, Jelas & Natural' },
  { id: 'Zephyr', label: 'Zephyr — Wanita Muda, Ramah & Ringan' },
  { id: 'Puck', label: 'Puck — Pria Komunikatif & Energik' },
  { id: 'Charon', label: 'Charon — Pria Profesional & Tenang' },
  { id: 'Fenrir', label: 'Fenrir — Pria Berwibawa & Tegas' },
] as const;

const AI_VOICE_STYLES = [
  {
    id: 'natural',
    label: 'Narator Manusia Natural (Standar)',
    prompt:
      'Warm, natural human Indonesian narrator speaking effortlessly like a real person explaining material clearly',
  },
  {
    id: 'professional',
    label: 'Presenter Korporat Profesional',
    prompt:
      'Confident, articulate, polished Indonesian corporate presenter with natural studio intonation',
  },
  {
    id: 'conversational',
    label: 'Bercerita Santai & Akrab',
    prompt:
      'Friendly, relaxed conversational Indonesian storyteller speaking warmly directly to a colleague',
  },
  {
    id: 'enthusiastic',
    label: 'Instruktur Antusias & Semangat',
    prompt:
      'Upbeat, motivating, lively Indonesian training coach with expressive emphasis on key words',
  },
  {
    id: 'calm',
    label: 'Tenang, Empatik & Perlahan',
    prompt:
      'Calm, gentle, empathetic Indonesian mentor with soothing delivery and unhurried pauses',
  },
] as const;

interface SlideAudioPanelProps {
  slideId?: string;
  slideLabel: string;
  slideNotes?: string;
  slideCanvasText?: string;
  audio?: SlideAudio;
  onChangeAudio: (audio: SlideAudio | undefined) => void;
  focusNonce?: number;
  addNewAiVoiceNonce?: number;
  isMusicTarget?: boolean;
  audioObjects?: CanvasElement[];
  selectedElementId?: string | null;
  playheadTime?: number;
  onAddAudioObject?: (
    audio: SlideAudio,
    meta?: { sourceType?: 'ai' | 'upload' | 'url' | 'record'; voiceName?: string }
  ) => void;
  onSelectAudioObject?: (id: string) => void;
  onUpdateAudioObject?: (id: string, patch: Partial<CanvasElement>) => void;
  onDeleteAudioObject?: (id: string) => void;
  onOpenSubtitleEditor?: () => void;
}

function getUsableNarrationNotes(notes: string): string {
  const trimmed = notes.trim();
  if (!trimmed) return '';
  if (/^Diimpor (?:dari|sebagai)/i.test(trimmed)) return '';
  return trimmed.slice(0, 1200);
}

type CreatorSourceTab = 'ai' | 'file' | 'record' | 'url';
type ActiveTrackSubTab = 'controls' | 'trim' | 'replace';

export const SlideAudioPanel: React.FC<SlideAudioPanelProps> = ({
  slideId,
  slideLabel,
  slideNotes = '',
  slideCanvasText = '',
  audio,
  onChangeAudio,
  focusNonce,
  addNewAiVoiceNonce,
  isMusicTarget = false,
  audioObjects = [],
  selectedElementId,
  playheadTime = 0,
  onAddAudioObject,
  onSelectAudioObject,
  onUpdateAudioObject,
  onDeleteAudioObject,
  onOpenSubtitleEditor,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const objAudioPreviewRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const ttsTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const galleryAudioRef = useRef<HTMLAudioElement | null>(null);

  // Unified ordered list of all narration tracks (#1 Utama, #2, #3, ...)
  const unifiedTracks = useMemo(
    () => (isMusicTarget ? [] : buildUnifiedAudioTrackList(audio, audioObjects)),
    [isMusicTarget, audio, audioObjects]
  );

  // Active workspace focus inside the Audio sidebar (zero endless scrolling!):
  // '__main__' = editing Audio #1 Utama
  // '<element.id>' = editing Audio #2, #3, ...
  // '__add__' = adding a brand-new Audio #N (never overwrites existing tracks!)
  const [selectedTrackKey, setSelectedTrackKey] = useState<string>(() => {
    if (isMusicTarget) return '__main__';
    if (selectedElementId && audioObjects.some((o) => o.id === selectedElementId)) {
      return selectedElementId;
    }
    if (audio?.src) return '__main__';
    if (audioObjects.length > 0) return audioObjects[0].id;
    return '__add__';
  });

  const [trackSubTab, setTrackSubTab] = useState<ActiveTrackSubTab>('controls');
  const [creatorTab, setCreatorTab] = useState<CreatorSourceTab>('ai');
  const [newTrackStartSec, setNewTrackStartSec] = useState<number>(0);

  // Playback preview state
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [playingObjectId, setPlayingObjectId] = useState<string | null>(null);
  const [previewProgress, setPreviewProgress] = useState(0);
  const [objPreviewProgress, setObjPreviewProgress] = useState(0);

  // Recording / URL / Error state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // AI Text-to-Speech state
  const [ttsText, setTtsText] = useState('');
  const [ttsVoice, setTtsVoice] = useState<string>('Kore');
  const [ttsStyleId, setTtsStyleId] = useState<string>('natural');
  const [ttsSpeed, setTtsSpeed] = useState<number>(1);
  const [ttsPitch, setTtsPitch] = useState<number>(0);
  const [isGeneratingTts, setIsGeneratingTts] = useState(false);

  // Built-in learning music gallery preview state
  const [musicCategory, setMusicCategory] = useState<'Semua' | LearningMusicCategory>('Semua');
  const [previewingMusicId, setPreviewingMusicId] = useState<string | null>(null);
  const [showMusicGalleryWhenActive, setShowMusicGalleryWhenActive] = useState(false);

  // Waveform peaks & split cursor for active #1 audio clip
  const [waveformPeaks, setWaveformPeaks] = useState<number[]>([]);
  const [splitAtSec, setSplitAtSec] = useState<number>(2);

  // Track previous count of audioObjects so adding a new track auto-selects it
  const prevAudioObjIdsRef = useRef<string[]>(audioObjects.map((o) => o.id));
  const lastHandledAddNonceRef = useRef<number>(0);

  // Determine the exact write mode of the currently visible creator form:
  // 'add-new' | 'replace-main' | 'replace-object:<id>'
  const creatorDestinationRef = useRef<'add-new' | 'replace-main' | string>('add-new');

  // Keep selectedTrackKey synced when user clicks an audio object in Timeline
  useEffect(() => {
    if (isMusicTarget) return;
    if (selectedElementId && audioObjects.some((o) => o.id === selectedElementId)) {
      setSelectedTrackKey(selectedElementId);
      setTrackSubTab('controls');
    }
  }, [selectedElementId, audioObjects, isMusicTarget]);

  // Auto-select newly added audio object immediately so user sees #2 / #3 right away
  useEffect(() => {
    const prevIds = prevAudioObjIdsRef.current;
    const currIds = audioObjects.map((o) => o.id);
    if (!isMusicTarget && currIds.length > prevIds.length) {
      const newlyAdded = currIds.find((id) => !prevIds.includes(id));
      if (newlyAdded) {
        setSelectedTrackKey(newlyAdded);
        setTrackSubTab('controls');
      }
    }
    prevAudioObjIdsRef.current = currIds;
  }, [audioObjects, isMusicTarget]);

  // Ensure selectedTrackKey always points to a valid track or '__add__'
  useEffect(() => {
    if (isMusicTarget) return;
    if (selectedTrackKey === '__add__') return;
    if (selectedTrackKey === '__main__' && audio?.src) return;
    if (audioObjects.some((o) => o.id === selectedTrackKey)) return;
    if (audio?.src) {
      setSelectedTrackKey('__main__');
    } else if (audioObjects.length > 0) {
      setSelectedTrackKey(audioObjects[0].id);
    } else {
      setSelectedTrackKey('__add__');
    }
  }, [selectedTrackKey, audio?.src, audioObjects, isMusicTarget]);

  // Handle "+ Tambah Suara AI di Bawah" trigger from TimelineDock
  useEffect(() => {
    if (
      !isMusicTarget &&
      addNewAiVoiceNonce &&
      addNewAiVoiceNonce > 0 &&
      addNewAiVoiceNonce !== lastHandledAddNonceRef.current
    ) {
      lastHandledAddNonceRef.current = addNewAiVoiceNonce;
      setSelectedTrackKey('__add__');
      setCreatorTab('ai');
      setNewTrackStartSec(computeNextAudioStartTime(audio, audioObjects, playheadTime));
      setTtsText('');
      window.requestAnimationFrame(() => {
        sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        ttsTextareaRef.current?.focus();
      });
    }
  }, [addNewAiVoiceNonce, isMusicTarget, audio, audioObjects, playheadTime]);

  useEffect(() => {
    if (focusNonce && sectionRef.current) {
      const usableNotes = getUsableNarrationNotes(slideNotes);
      if (usableNotes && !ttsText.trim()) {
        setTtsText(usableNotes);
      }
      sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [focusNonce]);

  useEffect(() => {
    let active = true;
    const src = sanitizeSafeAudioSrc(audio?.src);
    if (!audio || !src) {
      setWaveformPeaks([]);
      return;
    }
    const dur = Math.max(1, audio.durationSeconds ?? 5);
    const tStart = Math.max(0, audio.trimStart ?? 0);
    const tEnd = Math.min(dur, audio.trimEnd ?? dur);
    setSplitAtSec(Number(((tStart + tEnd) / 2).toFixed(1)));
    setWaveformPeaks(generateDeterministicFallbackPeaks(audio.id || audio.name, 56));
    decodeAudioWaveformPeaks(src, 56).then((res) => {
      if (active && res && res.peaks.length > 0) setWaveformPeaks(res.peaks);
    });
    return () => {
      active = false;
    };
  }, [audio?.id, audio?.src]);

  // Stop local preview audio cleanly when switching slides or unmounting
  useEffect(() => {
    setIsPlayingPreview(false);
    setPreviewProgress(0);
    setPlayingObjectId(null);
    setObjPreviewProgress(0);
    setErrorMsg(null);
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    if (objAudioPreviewRef.current) {
      objAudioPreviewRef.current.pause();
    }
  }, [slideId, slideLabel, audio?.id]);

  // Pre-fill TTS script when switching slides (only if slide has no audio yet)
  useEffect(() => {
    if (!audio?.src && audioObjects.length === 0) {
      setTtsText(getUsableNarrationNotes(slideNotes));
    }
  }, [slideId, slideLabel]);

  // Sync live volume/mute/loop changes onto preview audio element
  useEffect(() => {
    const el = audioElRef.current;
    if (!el || !audio) return;
    el.volume = audio.muted ? 0 : clampVolume(audio.volume);
    el.loop = Boolean(audio.loop);
  }, [audio?.volume, audio?.muted, audio?.loop]);

  useEffect(() => {
    return () => {
      if (recTimerRef.current) window.clearInterval(recTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (objAudioPreviewRef.current) {
        objAudioPreviewRef.current.pause();
      }
      if (galleryAudioRef.current) {
        galleryAudioRef.current.pause();
      }
    };
  }, []);

  const stopAllPreviews = () => {
    if (audioElRef.current && !audioElRef.current.paused) {
      audioElRef.current.pause();
    }
    setIsPlayingPreview(false);
    if (objAudioPreviewRef.current && !objAudioPreviewRef.current.paused) {
      objAudioPreviewRef.current.pause();
    }
    setPlayingObjectId(null);
    if (galleryAudioRef.current) {
      galleryAudioRef.current.pause();
      galleryAudioRef.current.currentTime = 0;
      galleryAudioRef.current = null;
    }
    setPreviewingMusicId(null);
  };

  const handleToggleGalleryPreview = (track: LearningMusicTrack) => {
    if (previewingMusicId === track.id) {
      stopAllPreviews();
      return;
    }
    stopAllPreviews();
    setErrorMsg(null);
    try {
      const dataUrl = generateLearningMusicDataUrl(track.id);
      const previewEl = new Audio(dataUrl);
      previewEl.loop = true;
      previewEl.volume = 0.55;
      galleryAudioRef.current = previewEl;
      setPreviewingMusicId(track.id);
      previewEl.play().catch(() => {
        setPreviewingMusicId(null);
      });
    } catch {
      setErrorMsg('Gagal memutar preview musik pembelajaran.');
      setPreviewingMusicId(null);
    }
  };

  const handleApplyGalleryMusic = (track: LearningMusicTrack) => {
    stopAllPreviews();
    setErrorMsg(null);
    const dataUrl = generateLearningMusicDataUrl(track.id);
    const nextAudio: SlideAudio = {
      id: `bgm-${track.id}-${Date.now().toString(36)}`,
      name: `${track.title} (${track.category}).wav`,
      src: dataUrl,
      volume: isMusicTarget ? 0.25 : 0.45,
      autostart: true,
      loop: true,
      muted: false,
      duckOnNarration: isMusicTarget ? true : undefined,
      durationSeconds: track.durationSeconds,
      startTime: 0,
      trimStart: 0,
      trimEnd: track.durationSeconds,
    };
    onChangeAudio(nextAudio);
    setShowMusicGalleryWhenActive(false);
  };

  const handleInsertPauseTag = () => {
    const tag = ' [jeda] ';
    const ta = ttsTextareaRef.current;
    if (!ta) {
      setTtsText((prev) => `${prev.trimEnd()}${tag}`.slice(0, 1200));
      return;
    }
    const start = ta.selectionStart ?? ttsText.length;
    const end = ta.selectionEnd ?? ttsText.length;
    const next = `${ttsText.slice(0, start)}${tag}${ttsText.slice(end)}`.slice(0, 1200);
    setTtsText(next);
    window.requestAnimationFrame(() => {
      ta.focus();
      const caret = Math.min(next.length, start + tag.length);
      ta.setSelectionRange(caret, caret);
    });
  };

  const probeAudioDuration = (src: string): Promise<number | undefined> =>
    new Promise((resolve) => {
      const probe = new Audio();
      probe.preload = 'metadata';
      probe.onloadedmetadata = () => {
        resolve(Number.isFinite(probe.duration) ? Number(probe.duration.toFixed(1)) : undefined);
      };
      probe.onerror = () => resolve(undefined);
      probe.src = src;
    });

  /**
   * Central non-destructive router for committing ANY newly created/uploaded/recorded/URL audio.
   * Guarantees that adding Audio #2, #3, ... NEVER wipes Audio #1 Utama!
   */
  const commitGeneratedOrLoadedAudio = (
    built: SlideAudio,
    meta: { sourceType: 'ai' | 'upload' | 'url' | 'record'; voiceName?: string },
    destination: 'add-new' | 'replace-main' | string
  ) => {
    if (isMusicTarget) {
      onChangeAudio(built);
      return;
    }

    if (destination === 'replace-main') {
      onChangeAudio({
        ...built,
        startTime: audio?.startTime ?? 0,
        volume: audio ? clampVolume(audio.volume) : built.volume,
      });
      setSelectedTrackKey('__main__');
      setTrackSubTab('controls');
      return;
    }

    if (destination.startsWith('replace-object:') && onUpdateAudioObject) {
      const targetId = destination.slice('replace-object:'.length);
      const dur = Math.max(0.5, built.durationSeconds ?? 5);
      onUpdateAudioObject(targetId, {
        name: built.name,
        src: built.src,
        audioDurationSeconds: dur,
        duration: dur,
        audioTrimStart: 0,
        audioTrimEnd: dur,
        audioSourceType: meta.sourceType,
        audioVoiceName: meta.voiceName,
      });
      setSelectedTrackKey(targetId);
      setTrackSubTab('controls');
      return;
    }

    // destination === 'add-new':
    // If Track #1 (audio) does NOT exist yet, create Track #1 Utama.
    // If Track #1 ALREADY exists, ALWAYS append as a separate multi-track audio object!
    if (!audio?.src) {
      onChangeAudio({
        ...built,
        startTime: Math.max(0, Number(newTrackStartSec) || 0),
      });
      setSelectedTrackKey('__main__');
      setTrackSubTab('controls');
      return;
    }

    if (onAddAudioObject) {
      const safeStart = Number(
        Math.max(0, Number.isFinite(newTrackStartSec) ? newTrackStartSec : 0).toFixed(1)
      );
      onAddAudioObject(
        {
          ...built,
          startTime: safeStart,
        },
        meta
      );
      // Newly added audio object will be auto-selected by the audioObjects length watcher
    } else {
      onChangeAudio(built);
      setSelectedTrackKey('__main__');
    }
  };

  const getCurrentCreatorDestination = (): 'add-new' | 'replace-main' | string => {
    if (isMusicTarget) return 'replace-main';
    if (selectedTrackKey === '__add__') return 'add-new';
    if (selectedTrackKey === '__main__' && trackSubTab === 'replace') return 'replace-main';
    if (
      selectedTrackKey !== '__main__' &&
      selectedTrackKey !== '__add__' &&
      trackSubTab === 'replace'
    ) {
      return `replace-object:${selectedTrackKey}`;
    }
    return 'add-new';
  };

  const handleOpenAddNewTrack = () => {
    stopAllPreviews();
    setErrorMsg(null);
    setSelectedTrackKey('__add__');
    setCreatorTab('ai');
    setNewTrackStartSec(computeNextAudioStartTime(audio, audioObjects, playheadTime));
    setTtsText('');
    window.requestAnimationFrame(() => {
      ttsTextareaRef.current?.focus();
    });
  };

  const handleGenerateAiVoice = async () => {
    const cleanScript = ttsText.trim();
    if (cleanScript.length < 2) {
      setErrorMsg('Tulis teks narasi terlebih dahulu (minimal 2 karakter).');
      return;
    }
    const destination = getCurrentCreatorDestination();
    setErrorMsg(null);
    setIsGeneratingTts(true);
    try {
      const styleObj =
        AI_VOICE_STYLES.find((s) => s.id === ttsStyleId) ?? AI_VOICE_STYLES[0];
      const res = await fetch(resolveApiUrl('/api/ai/tts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanScript.slice(0, 1200),
          voiceName: ttsVoice,
          style: styleObj.prompt,
          speed: ttsSpeed,
          pitchSemitones: ttsPitch,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.audioDataUrl) {
        throw new Error(formatApiErrorMessage(res, data.error, 'Audio AI'));
      }
      const dur =
        typeof data.durationSeconds === 'number' && data.durationSeconds > 0
          ? data.durationSeconds
          : await probeAudioDuration(data.audioDataUrl);
      const captionCleanScript = cleanScript
        .replace(/\[jeda(?:\s+\d+\s*dtk)?\]/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const effectiveDur =
        dur && dur > 0
          ? dur
          : Math.max(2, Number((captionCleanScript.split(/\s+/).length / 2.4).toFixed(1)));

      let autoSyncedCaptions: CaptionCue[] | undefined;
      if (captionCleanScript && (destination === 'replace-main' || !audio?.src)) {
        try {
          const speechSegs = await detectSpeechSegmentsFromAudioSrc(
            data.audioDataUrl,
            effectiveDur
          );
          const aligned = alignTranscriptToSpeechSegments(
            captionCleanScript,
            effectiveDur,
            speechSegs,
            0
          );
          if (aligned.length > 0) autoSyncedCaptions = aligned;
        } catch {
          autoSyncedCaptions = alignTranscriptToSpeechSegments(
            captionCleanScript,
            effectiveDur,
            [{ startSec: 0, endSec: effectiveDur }],
            0
          );
        }
      }

      const pitchTag = ttsPitch === 0 ? '' : ` ${ttsPitch > 0 ? `+${ttsPitch}` : ttsPitch}st`;
      const speedTag = ttsSpeed === 1 ? '' : ` ${ttsSpeed.toFixed(2)}x`;
      const snippet = captionCleanScript.slice(0, 26).trim();
      const builtAudio: SlideAudio = {
        id: `aud-tts-${Date.now().toString(36)}`,
        name: `AI ${ttsVoice}${speedTag}${pitchTag}${snippet ? ` — ${snippet}` : ''}.wav`,
        src: data.audioDataUrl,
        volume: 0.9,
        autostart: true,
        loop: false,
        muted: false,
        durationSeconds: effectiveDur,
        startTime: destination === 'add-new' ? newTrackStartSec : 0,
        trimStart: 0,
        trimEnd: effectiveDur,
        transcript: captionCleanScript,
        captionAnimation: audio?.captionAnimation ?? 'karaoke-pop',
        captionStyle: audio?.captionStyle ?? DEFAULT_CAPTION_VISUAL_STYLE,
        captions: autoSyncedCaptions,
      };
      commitGeneratedOrLoadedAudio(
        builtAudio,
        { sourceType: 'ai', voiceName: ttsVoice },
        destination
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membuat suara AI dari teks.');
    } finally {
      setIsGeneratingTts(false);
    }
  };

  const triggerFilePickerFor = (dest: 'add-new' | 'replace-main' | string) => {
    creatorDestinationRef.current = dest;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 4.5 * 1024 * 1024) {
      setErrorMsg(
        'Ukuran file audio terlalu besar (maksimal 4,5 MB agar ekspor LMS/MP4 tetap ringan).'
      );
      return;
    }
    setErrorMsg(null);
    const dest = creatorDestinationRef.current || getCurrentCreatorDestination();
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl.startsWith('data:audio/')) {
        setErrorMsg('Format file tidak dikenali sebagai audio yang valid.');
        return;
      }
      const dur = await probeAudioDuration(dataUrl);
      const effectiveDur = dur && dur > 0 ? dur : 5;
      const nextAudio: SlideAudio = {
        id: `aud-${Date.now().toString(36)}`,
        name: file.name,
        src: dataUrl,
        volume: isMusicTarget ? 0.25 : 0.85,
        autostart: true,
        loop: isMusicTarget ? true : false,
        muted: false,
        duckOnNarration: isMusicTarget ? true : undefined,
        durationSeconds: effectiveDur,
        startTime: dest === 'add-new' ? newTrackStartSec : 0,
        trimStart: 0,
        trimEnd: effectiveDur,
        captionAnimation: audio?.captionAnimation,
        captionStyle: audio?.captionStyle ?? DEFAULT_CAPTION_VISUAL_STYLE,
      };
      commitGeneratedOrLoadedAudio(nextAudio, { sourceType: 'upload' }, dest);
    };
    reader.onerror = () => setErrorMsg('Gagal membaca file audio.');
    reader.readAsDataURL(file);
  };

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const safe = sanitizeSafeAudioSrc(urlDraft);
    if (!safe) {
      setErrorMsg('Masukkan URL audio https:// atau path / yang valid.');
      return;
    }
    setErrorMsg(null);
    const dest = getCurrentCreatorDestination();
    const nameGuess = safe.split('/').pop()?.split('?')[0] || 'Audio Eksternal';
    const nextAudio: SlideAudio = {
      id: `aud-${Date.now().toString(36)}`,
      name: nameGuess,
      src: safe,
      volume: isMusicTarget ? 0.25 : 0.85,
      autostart: true,
      loop: isMusicTarget ? true : false,
      muted: false,
      duckOnNarration: isMusicTarget ? true : undefined,
      startTime: dest === 'add-new' ? newTrackStartSec : 0,
    };
    commitGeneratedOrLoadedAudio(nextAudio, { sourceType: 'url' }, dest);
    setShowUrlInput(false);
    setUrlDraft('');
  };

  const handleToggleRecording = async () => {
    if (isRecording) {
      if (recTimerRef.current) window.clearInterval(recTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErrorMsg('Browser tidak mendukung perekaman mikrofon langsung.');
      return;
    }

    const dest = getCurrentCreatorDestination();
    try {
      setErrorMsg(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onload = async () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUrl) return;
          const dur = await probeAudioDuration(dataUrl);
          const effectiveDur = dur ?? Math.max(1, recordSeconds);
          const nextAudio: SlideAudio = {
            id: `aud-rec-${Date.now().toString(36)}`,
            name: `Rekaman #${unifiedTracks.length + 1}.webm`,
            src: dataUrl,
            volume: 0.9,
            autostart: true,
            loop: false,
            muted: false,
            durationSeconds: effectiveDur,
            startTime: dest === 'add-new' ? newTrackStartSec : 0,
            trimStart: 0,
            trimEnd: effectiveDur,
          };
          commitGeneratedOrLoadedAudio(nextAudio, { sourceType: 'record' }, dest);
        };
        reader.readAsDataURL(blob);
      };

      setRecordSeconds(0);
      setIsRecording(true);
      recorder.start();
      recTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setErrorMsg('Izin mikrofon ditolak atau perangkat mikrofon tidak ditemukan.');
      setIsRecording(false);
    }
  };

  const handleToggleMainPreviewPlay = () => {
    const el = audioElRef.current;
    if (!el || !audio) return;
    if (isPlayingPreview) {
      el.pause();
      setIsPlayingPreview(false);
      return;
    }
    stopAllPreviews();
    const trimStart = Math.max(0, audio.trimStart ?? 0);
    const trimEnd =
      audio.trimEnd ??
      (Number.isFinite(el.duration) && el.duration > 0
        ? el.duration
        : audio.durationSeconds ?? 10);
    if (el.currentTime < trimStart || el.currentTime >= trimEnd - 0.05) {
      try {
        el.currentTime = trimStart;
      } catch {
        // ignore
      }
    }
    el.volume = audio.muted ? 0 : clampVolume(audio.volume);
    el.loop = Boolean(audio.loop);
    el.play()
      .then(() => setIsPlayingPreview(true))
      .catch(() => setErrorMsg('Gagal memutar pratinjau audio pada browser ini.'));
  };

  const handleToggleObjectAudioPreview = (obj: CanvasElement) => {
    const safe = sanitizeSafeAudioSrc(obj.src);
    if (!safe) return;
    if (playingObjectId === obj.id) {
      objAudioPreviewRef.current?.pause();
      setPlayingObjectId(null);
      return;
    }
    stopAllPreviews();
    if (!objAudioPreviewRef.current) {
      objAudioPreviewRef.current = new Audio();
    }
    const a = objAudioPreviewRef.current;
    a.pause();
    a.src = safe;
    a.volume = obj.audioMuted ? 0 : clampVolume(obj.audioVolume ?? 0.9);
    a.loop = Boolean(obj.audioLoop);
    setObjPreviewProgress(0);
    a.ontimeupdate = () => {
      const dur = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : obj.audioDurationSeconds ?? obj.duration ?? 1;
      setObjPreviewProgress(Math.min(100, Math.max(0, (a.currentTime / Math.max(0.1, dur)) * 100)));
    };
    a.onended = () => {
      setPlayingObjectId(null);
      setObjPreviewProgress(0);
    };
    a.play()
      .then(() => setPlayingObjectId(obj.id))
      .catch(() => {
        setPlayingObjectId(null);
        setErrorMsg('Gagal memutar pratinjau audio tambahan.');
      });
  };

  const safeSrc = sanitizeSafeAudioSrc(audio?.src);
  const volumePercent = Math.round(clampVolume(audio?.volume ?? 0.8) * 100);
  const nextTrackNumber = unifiedTracks.length + 1;
  const selectedAudioObject =
    selectedTrackKey !== '__main__' && selectedTrackKey !== '__add__'
      ? audioObjects.find((o) => o.id === selectedTrackKey) ?? null
      : null;
  const selectedTrackItem = unifiedTracks.find((t) => t.key === selectedTrackKey) ?? null;

  const renderTtsForm = (submitLabel: string, submitAccentClass = 'bg-[#0078B8] hover:bg-[#0369A1]') => {
    const pitchLabel =
      ttsPitch === 0
        ? '0 (Natural)'
        : ttsPitch < 0
        ? `${ttsPitch} st (Berat)`
        : `+${ttsPitch} st (Cerah)`;
    const speedLabel =
      ttsSpeed === 1
        ? '1.00x (Normal)'
        : ttsSpeed < 1
        ? `${ttsSpeed.toFixed(2)}x (Santai)`
        : `${ttsSpeed.toFixed(2)}x (Cepat)`;

    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-slate-800 flex items-center gap-1.5">
            <Wand2 className="w-3.5 h-3.5 text-[#0078B8]" />
            <span>Teks Narasi AI</span>
          </span>
          <div className="flex items-center gap-2">
            {slideCanvasText.trim() && (
              <button
                type="button"
                onClick={() => setTtsText(slideCanvasText.trim().slice(0, 1200))}
                className="text-[10.5px] font-medium text-emerald-700 hover:underline"
              >
                Teks Slide
              </button>
            )}
            {getUsableNarrationNotes(slideNotes) && (
              <button
                type="button"
                onClick={() => setTtsText(getUsableNarrationNotes(slideNotes))}
                title="Muat ulang naskah dari Speaker Notes slide ini"
                className="text-[10.5px] font-medium text-[#0078B8] hover:underline"
              >
                Notes PPT
              </button>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <textarea
            ref={ttsTextareaRef}
            rows={3}
            value={ttsText}
            onChange={(e) => setTtsText(e.target.value.slice(0, 1200))}
            placeholder="Tulis teks narasi di sini... Gunakan + Jeda untuk jeda napas."
            aria-label="Teks narasi untuk AI Voice"
            className="w-full px-2.5 py-2 rounded-md border border-slate-200 bg-slate-50/50 focus:bg-white text-xs text-slate-800 leading-relaxed focus:outline-none focus:border-[#0078B8] transition-colors"
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleInsertPauseTag}
              title="Sisipkan jeda napas 1 detik ([jeda]) di posisi kursor"
              className="px-2 py-0.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-[10.5px] font-medium text-slate-700 transition-colors"
            >
              + Jeda 1 dtk
            </button>
            <span className="text-[10.5px] font-mono text-slate-400 tabular-nums">
              {ttsText.length}/1200
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <label className="block space-y-1">
            <span className="text-[10.5px] font-medium text-slate-500">Karakter Suara</span>
            <select
              aria-label="Pilih karakter suara AI"
              value={ttsVoice}
              onChange={(e) => setTtsVoice(e.target.value)}
              className="w-full h-7 px-2 rounded-md border border-slate-200 bg-white text-[11.5px] text-slate-800 focus:outline-none focus:border-[#0078B8]"
            >
              {AI_VOICE_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[10.5px] font-medium text-slate-500">Gaya Intonasi</span>
            <select
              aria-label="Pilih gaya intonasi suara AI"
              value={ttsStyleId}
              onChange={(e) => setTtsStyleId(e.target.value)}
              className="w-full h-7 px-2 rounded-md border border-slate-200 bg-white text-[11.5px] text-slate-800 focus:outline-none focus:border-[#0078B8]"
            >
              {AI_VOICE_STYLES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-medium text-slate-500">Kecepatan &amp; Nada</span>
            {(ttsSpeed !== 1 || ttsPitch !== 0) && (
              <button
                type="button"
                onClick={() => {
                  setTtsSpeed(1);
                  setTtsPitch(0);
                }}
                className="text-[10.5px] font-medium text-[#0078B8] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
          <label className="block space-y-0.5">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="text-slate-600">Kecepatan</span>
              <span className="font-mono font-medium text-slate-800 tabular-nums">
                {speedLabel}
              </span>
            </div>
            <input
              type="range"
              aria-label="Kecepatan bicara AI Voice"
              min={0.75}
              max={1.4}
              step={0.05}
              value={ttsSpeed}
              onChange={(e) => setTtsSpeed(Number(e.target.value))}
              className="w-full accent-[#0078B8] cursor-pointer h-1.5"
            />
          </label>
          <label className="block space-y-0.5">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="text-slate-600">Nada Suara (Pitch)</span>
              <span className="font-mono font-medium text-slate-800 tabular-nums">
                {pitchLabel}
              </span>
            </div>
            <input
              type="range"
              aria-label="Nada suara pitch AI Voice"
              min={-6}
              max={6}
              step={1}
              value={ttsPitch}
              onChange={(e) => setTtsPitch(Number(e.target.value))}
              className="w-full accent-[#0078B8] cursor-pointer h-1.5"
            />
          </label>
        </div>

        <button
          type="button"
          data-testid="generate-ai-voice-submit"
          disabled={isGeneratingTts || ttsText.trim().length < 2}
          onClick={handleGenerateAiVoice}
          className={`w-full h-9 px-3 rounded-md disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${submitAccentClass}`}
        >
          {isGeneratingTts ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Menghasilkan Suara...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{submitLabel}</span>
            </>
          )}
        </button>
      </div>
    );
  };

  const renderSourceCreator = (
    dest: 'add-new' | 'replace-main' | string,
    submitLabel: string,
    accentClass: string
  ) => (
    <div className="space-y-3">
      {/* Compact Source Method Selector */}
      <div className="grid grid-cols-4 gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200">
        {(
          [
            { id: 'ai', label: 'AI Voice', Icon: Wand2 },
            { id: 'file', label: 'File', Icon: Upload },
            { id: 'record', label: 'Rekam', Icon: Mic },
            { id: 'url', label: 'URL', Icon: Link2 },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setCreatorTab(id)}
            className={`h-7 rounded-md text-[10.5px] font-semibold flex items-center justify-center gap-1 transition-colors ${
              creatorTab === id
                ? 'bg-white text-[#0078B8] shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Icon className="w-3 h-3 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {creatorTab === 'ai' && renderTtsForm(submitLabel, accentClass)}

      {creatorTab === 'file' && (
        <div className="p-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 text-center space-y-2">
          <p className="text-[11px] text-slate-600 leading-snug">
            Unggah file <strong>MP3, WAV, OGG, atau M4A</strong> (maks. 4,5 MB).
          </p>
          <button
            type="button"
            data-testid="audio-creator-upload-btn"
            onClick={() => triggerFilePickerFor(dest)}
            className={`w-full h-8 px-3 rounded-md text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${accentClass}`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Pilih File Audio dari Komputer</span>
          </button>
        </div>
      )}

      {creatorTab === 'record' && (
        <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 text-center space-y-2">
          <p className="text-[11px] text-slate-600 leading-snug">
            Rekam langsung suara narasi Anda menggunakan mikrofon perangkat.
          </p>
          <button
            type="button"
            onClick={handleToggleRecording}
            className={`w-full h-9 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              isRecording
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-slate-800 hover:bg-slate-900 text-white'
            }`}
          >
            {isRecording ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span className="font-mono tabular-nums">Berhenti ({recordSeconds} dtk)</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5 text-red-400" />
                <span>Mulai Rekam Suara</span>
              </>
            )}
          </button>
        </div>
      )}

      {creatorTab === 'url' && (
        <form onSubmit={handleApplyUrl} className="space-y-2">
          <input
            type="url"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="https://contoh.com/narasi.mp3"
            className="w-full h-8 px-2.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
          />
          <button
            type="submit"
            className={`w-full h-8 px-3 rounded-md text-white text-xs font-semibold transition-colors ${accentClass}`}
          >
            Pasang dari URL
          </button>
        </form>
      )}
    </div>
  );

  // =========================================================================
  // MUSIC TARGET MODE (Semua Slide / Musik Slide Ini / Scene)
  // =========================================================================
  if (isMusicTarget) {
    return (
      <div ref={sectionRef} className="bg-white">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Unggah file musik latar"
        />

        {audio && safeSrc ? (
          <div className="divide-y divide-slate-200 text-xs">
            <audio
              ref={audioElRef}
              src={safeSrc}
              onTimeUpdate={(e) => {
                const target = e.currentTarget;
                const fullDur = target.duration > 0 ? target.duration : audio.durationSeconds ?? 1;
                setPreviewProgress((target.currentTime / Math.max(0.1, fullDur)) * 100);
              }}
              onEnded={() => {
                setIsPlayingPreview(false);
                setPreviewProgress(0);
              }}
            />

            <div className="px-3.5 py-3 space-y-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleMainPreviewPlay}
                  aria-label={isPlayingPreview ? 'Jeda musik' : 'Putar musik'}
                  className="w-8 h-8 rounded-full bg-violet-600 hover:bg-violet-700 text-white flex items-center justify-center shrink-0 transition-colors"
                >
                  {isPlayingPreview ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5 ml-0.5" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-900 truncate" title={audio.name}>
                    {audio.name}
                  </div>
                  <div className="text-[10.5px] font-mono text-slate-500 tabular-nums">
                    {audio.durationSeconds ? formatAudioDuration(audio.durationSeconds) : 'Aktif'} ·{' '}
                    {audio.loop ? 'Loop' : 'Sekali'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onChangeAudio(undefined)}
                  aria-label="Hapus musik latar"
                  title="Hapus musik latar"
                  className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-600 transition-all duration-150"
                  style={{ width: `${Math.min(100, Math.max(0, previewProgress))}%` }}
                />
              </div>
            </div>

            <div className="px-3.5 py-3 space-y-2.5">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-600">Volume Musik</span>
                  <span className="font-mono font-semibold text-slate-800 tabular-nums">
                    {audio.muted ? '0% (Bisu)' : `${volumePercent}%`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeAudio({ ...audio, muted: !audio.muted })}
                    aria-label={audio.muted ? 'Aktifkan musik' : 'Bisukan musik'}
                    className={`p-1.5 rounded-md border transition-colors ${
                      audio.muted
                        ? 'bg-red-50 border-red-200 text-red-600'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {audio.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                  <input
                    type="range"
                    aria-label="Volume musik latar"
                    min={0}
                    max={100}
                    step={5}
                    value={audio.muted ? 0 : volumePercent}
                    onChange={(e) =>
                      onChangeAudio({
                        ...audio,
                        muted: false,
                        volume: clampVolume(Number(e.target.value) / 100),
                      })
                    }
                    className="flex-1 accent-violet-600 cursor-pointer h-1.5"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-500 mr-1">Preset:</span>
                {[
                  { label: '15% Halus', val: 0.15 },
                  { label: '25% Ideal', val: 0.25 },
                  { label: '40% Jelas', val: 0.4 },
                ].map((preset) => (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => onChangeAudio({ ...audio, muted: false, volume: preset.val })}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                      Math.abs((audio.volume ?? 0.25) - preset.val) < 0.03
                        ? 'bg-violet-600 border-violet-600 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-violet-50'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer">
                <span className="flex items-center gap-1.5 text-[11.5px] text-slate-700">
                  <Volume2 className="w-3.5 h-3.5 text-violet-500" />
                  <span>Redup otomatis saat narasi</span>
                </span>
                <input
                  type="checkbox"
                  checked={audio.duckOnNarration !== false}
                  onChange={(e) =>
                    onChangeAudio({ ...audio, duckOnNarration: e.target.checked })
                  }
                  className="accent-violet-600 w-3.5 h-3.5"
                />
              </label>

              <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer">
                <span className="flex items-center gap-1.5 text-[11.5px] text-slate-700">
                  <Repeat className="w-3.5 h-3.5 text-slate-400" />
                  <span>Putar berulang (Loop)</span>
                </span>
                <input
                  type="checkbox"
                  checked={audio.loop}
                  onChange={(e) => onChangeAudio({ ...audio, loop: e.target.checked })}
                  className="accent-violet-600 w-3.5 h-3.5"
                />
              </label>
            </div>

            <div className="px-3.5 py-3 space-y-2">
              <button
                type="button"
                data-testid="toggle-music-gallery-btn"
                onClick={() => setShowMusicGalleryWhenActive((v) => !v)}
                className="w-full py-2 px-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-[11.5px] font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <Music className="w-3.5 h-3.5" />
                <span>
                  {showMusicGalleryWhenActive
                    ? 'Tutup Galeri Musik'
                    : `Ganti dari Galeri (${LEARNING_MUSIC_GALLERY.length} Konsep)`}
                </span>
              </button>

              {showMusicGalleryWhenActive && (
                <div
                  data-testid="learning-music-gallery"
                  className="rounded-lg border border-violet-200 bg-violet-50/40 p-2 space-y-2"
                >
                  <div className="flex flex-wrap gap-1">
                    {LEARNING_MUSIC_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setMusicCategory(cat)}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                          musicCategory === cat
                            ? 'bg-violet-600 text-white'
                            : 'bg-white border border-violet-200 text-violet-800 hover:bg-violet-100'
                        }`}
                      >
                        {cat === 'Semua' ? `Semua (${LEARNING_MUSIC_GALLERY.length})` : cat}
                      </button>
                    ))}
                  </div>
                  <div className="max-h-[240px] overflow-y-auto space-y-1.5 pr-0.5">
                    {LEARNING_MUSIC_GALLERY.filter(
                      (t) => musicCategory === 'Semua' || t.category === musicCategory
                    ).map((track) => {
                      const isPreviewing = previewingMusicId === track.id;
                      const isApplied = audio?.name.startsWith(track.title);
                      return (
                        <div
                          key={track.id}
                          className={`p-2 rounded-lg border flex items-center gap-2 transition-colors ${
                            isApplied
                              ? 'bg-violet-100/80 border-violet-400'
                              : isPreviewing
                              ? 'bg-white border-violet-400 shadow-xs'
                              : 'bg-white border-slate-200 hover:border-violet-300'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleGalleryPreview(track)}
                            aria-label={isPreviewing ? `Hentikan preview ${track.title}` : `Preview musik ${track.title}`}
                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                              isPreviewing
                                ? 'bg-violet-600 text-white'
                                : 'bg-slate-100 hover:bg-violet-100 text-slate-700 hover:text-violet-700'
                            }`}
                          >
                            {isPreviewing ? (
                              <Pause className="w-3.5 h-3.5 fill-current" />
                            ) : (
                              <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: track.accentColor }}
                              />
                              <span className="text-[11px] font-bold text-slate-900 truncate">
                                {track.title}
                              </span>
                              <span className="text-[9.5px] font-mono text-slate-400 shrink-0">
                                {track.bpm} BPM
                              </span>
                            </div>
                            <div className="text-[9.5px] font-semibold text-violet-700 truncate">
                              {track.useCase}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleApplyGalleryMusic(track)}
                            className={`px-2 py-1 rounded text-[10px] font-bold shrink-0 transition-colors ${
                              isApplied
                                ? 'bg-emerald-600 text-white'
                                : 'bg-violet-600 hover:bg-violet-700 text-white'
                            }`}
                          >
                            {isApplied ? 'Aktif' : 'Pakai'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => triggerFilePickerFor('replace-main')}
                className="w-full h-8 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-slate-500" />
                <span>Unggah File MP3 / WAV Sendiri</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="px-3.5 py-3 space-y-3 bg-violet-50/35 text-xs">
            <div>
              <div className="text-xs font-bold text-violet-950 flex items-center justify-between gap-1.5">
                <span className="flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5 text-violet-600" />
                  <span>Galeri Musik ({LEARNING_MUSIC_GALLERY.length} Konsep)</span>
                </span>
                <span className="text-[10px] font-semibold text-violet-700">Siap Pakai</span>
              </div>
              <p className="text-[10.5px] text-violet-900/80 leading-snug mt-0.5">
                Klik Putar untuk preview, lalu klik <strong>Pakai</strong>. Otomatis Loop &amp; meredup saat narasi berbicara.
              </p>
            </div>

            <div className="flex flex-wrap gap-1" data-testid="learning-music-categories">
              {LEARNING_MUSIC_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setMusicCategory(cat)}
                  className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors ${
                    musicCategory === cat
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'bg-white border border-violet-200 text-violet-800 hover:bg-violet-100'
                  }`}
                >
                  {cat === 'Semua' ? `Semua (${LEARNING_MUSIC_GALLERY.length})` : cat}
                </button>
              ))}
            </div>

            <div
              data-testid="learning-music-gallery"
              className="max-h-[290px] overflow-y-auto space-y-1.5 pr-0.5"
            >
              {LEARNING_MUSIC_GALLERY.filter(
                (t) => musicCategory === 'Semua' || t.category === musicCategory
              ).map((track, idx) => {
                const isPreviewing = previewingMusicId === track.id;
                return (
                  <div
                    key={track.id}
                    data-testid={`music-track-${track.id}`}
                    className={`p-2 rounded-lg border flex items-center gap-2 transition-all ${
                      isPreviewing
                        ? 'bg-violet-100/70 border-violet-400 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-violet-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleGalleryPreview(track)}
                      aria-label={isPreviewing ? `Hentikan preview ${track.title}` : `Preview musik ${track.title}`}
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isPreviewing
                          ? 'bg-violet-600 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-violet-100 text-slate-700 hover:text-violet-700'
                      }`}
                    >
                      {isPreviewing ? (
                        <Pause className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: track.accentColor }}
                        />
                        <span className="text-[11px] font-bold text-slate-900 truncate">
                          {track.title}
                        </span>
                      </div>
                      <div className="text-[9.5px] font-semibold text-violet-700 truncate mt-0.5">
                        {track.useCase} · {track.bpm} BPM
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyGalleryMusic(track)}
                      className="px-2.5 py-1 rounded-md bg-violet-600 hover:bg-violet-700 text-white text-[10.5px] font-bold shrink-0 transition-colors"
                    >
                      Pakai
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-violet-200/70 space-y-2">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="upload-bg-music-btn"
                  onClick={() => triggerFilePickerFor('replace-main')}
                  className="flex items-center justify-center gap-1.5 h-8 px-2 rounded-md bg-white border border-violet-300 hover:bg-violet-50 text-violet-900 text-[11px] font-semibold transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 text-violet-600" />
                  <span>Unggah MP3</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowUrlInput((v) => !v)}
                  className="flex items-center justify-center gap-1.5 h-8 px-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium transition-colors"
                >
                  <Link2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Link URL</span>
                </button>
              </div>
              {showUrlInput && (
                <form onSubmit={handleApplyUrl} className="flex gap-1.5">
                  <input
                    type="url"
                    value={urlDraft}
                    onChange={(e) => setUrlDraft(e.target.value)}
                    placeholder="https://contoh.com/musik.mp3"
                    className="flex-1 min-w-0 h-8 px-2 rounded-md border border-violet-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-violet-600"
                  />
                  <button
                    type="submit"
                    className="px-2.5 h-8 rounded-md bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold shrink-0"
                  >
                    Pasang
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mx-3.5 my-2.5 p-2 rounded-md bg-red-50 border border-red-200 text-[11px] text-red-700">
            {errorMsg}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // SLIDE / LAYER MULTI-AUDIO MODE (Numbered Track Switcher + Focused Editor)
  // =========================================================================
  return (
    <div ref={sectionRef} className="bg-white">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Unggah file audio"
      />

      {/* Hidden Audio Element for #1 Utama Preview (always mounted when #1 exists) */}
      {audio && safeSrc && (
        <audio
          ref={audioElRef}
          src={safeSrc}
          onTimeUpdate={(e) => {
            const target = e.currentTarget;
            const fullDur = target.duration > 0 ? target.duration : audio.durationSeconds ?? 1;
            const tStart = Math.max(0, audio.trimStart ?? 0);
            const tEnd = Math.min(fullDur, audio.trimEnd ?? fullDur);
            const span = Math.max(0.1, tEnd - tStart);
            if (target.currentTime >= tEnd) {
              if (audio.loop) {
                target.currentTime = tStart;
              } else {
                target.pause();
                target.currentTime = tStart;
                setIsPlayingPreview(false);
                setPreviewProgress(0);
                return;
              }
            }
            setPreviewProgress(((target.currentTime - tStart) / span) * 100);
          }}
          onEnded={() => {
            setIsPlayingPreview(false);
            setPreviewProgress(0);
          }}
        />
      )}

      {/* ==================== TOP STICKY TRACK SWITCHER ==================== */}
      <div
        data-testid="audio-track-switcher"
        className="px-3 py-2.5 bg-slate-50/90 border-b border-slate-200 space-y-2"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5 min-w-0">
            <Layers className="w-3.5 h-3.5 text-[#0078B8] shrink-0" />
            <span className="truncate">Daftar Audio ({unifiedTracks.length})</span>
          </span>
          {onAddAudioObject && (
            <button
              type="button"
              data-testid="add-another-ai-voice-btn"
              onClick={handleOpenAddNewTrack}
              className={`px-2 py-1 rounded-md text-[10.5px] font-bold flex items-center gap-1 shrink-0 transition-colors ${
                selectedTrackKey === '__add__' && unifiedTracks.length > 0
                  ? 'bg-emerald-700 text-white ring-2 ring-emerald-300'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
              }`}
            >
              <Plus className="w-3 h-3" />
              <span>Tambah Audio #{nextTrackNumber}</span>
            </button>
          )}
        </div>

        {/* Numbered & Color-Coded Audio Track List — Matches Bottom Timeline 1-to-1 */}
        {unifiedTracks.length > 0 && (
          <div className="space-y-1 max-h-[176px] overflow-y-auto pr-0.5">
            {unifiedTracks.map((track) => {
              const isSelected = selectedTrackKey === track.key;
              const isPlaying =
                track.kind === 'main' ? isPlayingPreview : playingObjectId === track.elementId;
              const matchedObj =
                track.kind === 'object'
                  ? audioObjects.find((o) => o.id === track.elementId)
                  : null;
              return (
                <div
                  key={track.key}
                  data-testid={
                    track.kind === 'main'
                      ? 'audio-track-row-main'
                      : `audio-object-row-${track.elementId}`
                  }
                  className={`p-1.5 rounded-lg border flex items-center gap-1.5 transition-all ${
                    isSelected
                      ? `${track.badge.rowActiveBgClass} ${track.badge.rowActiveBorderClass} shadow-2xs`
                      : `bg-white border-slate-200 hover:${track.badge.rowBorderClass}`
                  }`}
                >
                  {/* Play/Pause Mini Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (track.kind === 'main') {
                        handleToggleMainPreviewPlay();
                      } else if (matchedObj) {
                        handleToggleObjectAudioPreview(matchedObj);
                      }
                    }}
                    aria-label={isPlaying ? `Jeda Audio ${track.badge.numberLabel}` : `Putar Audio ${track.badge.numberLabel}`}
                    className={`w-6 h-6 rounded-full ${track.badge.badgeBgClass} ${track.badge.badgeTextClass} flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity`}
                  >
                    {isPlaying ? (
                      <Pause className="w-2.5 h-2.5" />
                    ) : (
                      <Play className="w-2.5 h-2.5 ml-0.5" />
                    )}
                  </button>

                  {/* Select Track Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTrackKey(track.key);
                      setTrackSubTab('controls');
                      if (track.kind === 'object' && track.elementId) {
                        onSelectAudioObject?.(track.elementId);
                      }
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-center gap-1">
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9.5px] font-bold shrink-0 ${track.badge.badgeBgClass} ${track.badge.badgeTextClass}`}
                      >
                        {track.badge.shortLabel}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-900 truncate">
                        {track.name}
                      </span>
                    </div>
                    <div className="text-[9.5px] font-mono text-slate-500 tabular-nums mt-0.5 flex items-center gap-1.5">
                      <span>
                        {track.startSec.toFixed(1)}s–{track.endSec.toFixed(1)}s
                      </span>
                      <span className="text-slate-300">·</span>
                      <span>{track.sourceKind}</span>
                      {track.muted && (
                        <span className="text-red-600 font-semibold">· Bisu</span>
                      )}
                    </div>
                  </button>

                  {/* Quick Mute */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (track.kind === 'main' && audio) {
                        onChangeAudio({ ...audio, muted: !audio.muted });
                      } else if (track.elementId && onUpdateAudioObject) {
                        onUpdateAudioObject(track.elementId, { audioMuted: !track.muted });
                      }
                    }}
                    aria-label={
                      track.muted
                        ? `Aktifkan Audio ${track.badge.numberLabel}`
                        : `Bisukan Audio ${track.badge.numberLabel}`
                    }
                    className={`p-1 rounded shrink-0 ${
                      track.muted
                        ? 'text-red-600 bg-red-50'
                        : 'text-slate-400 hover:text-slate-700 hover:bg-white/70'
                    }`}
                  >
                    {track.muted ? (
                      <VolumeX className="w-3 h-3" />
                    ) : (
                      <Volume2 className="w-3 h-3" />
                    )}
                  </button>

                  {/* Quick Delete */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      stopAllPreviews();
                      if (track.kind === 'main') {
                        onChangeAudio(undefined);
                      } else if (track.elementId && onDeleteAudioObject) {
                        onDeleteAudioObject(track.elementId);
                      }
                    }}
                    aria-label={`Hapus Audio ${track.badge.numberLabel}`}
                    className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 shrink-0"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ==================== FOCUSED WORKSPACE BELOW ==================== */}

      {/* MODE 1: ADDING A NEW AUDIO TRACK (#1 when empty, or #2/#3/... non-destructively) */}
      {selectedTrackKey === '__add__' && (
        <div data-testid="audio-add-new-panel" className="p-3.5 space-y-3 text-xs">
          {/* Protective Banner */}
          <div className="p-2.5 rounded-lg border border-emerald-200 bg-emerald-50/75 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    getAudioTrackBadge(unifiedTracks.length, unifiedTracks.length === 0).badgeBgClass
                  } text-white`}
                >
                  Audio #{nextTrackNumber} Baru
                </span>
                <span className="text-[11px] font-bold text-emerald-950">
                  {unifiedTracks.length === 0 ? 'Buat Suara Pertama' : 'Multi-Suara'}
                </span>
              </div>
              {unifiedTracks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedTrackKey(unifiedTracks[0].key)}
                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-800 hover:underline"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Batal</span>
                </button>
              )}
            </div>
            {unifiedTracks.length > 0 && (
              <p className="text-[10.5px] text-emerald-900/85 leading-snug">
                Audio #{unifiedTracks.length === 1 ? '1' : `1–#${unifiedTracks.length}`} yang sudah ada <strong>tetap aman</strong> dan tidak akan hilang.
              </p>
            )}
          </div>

          {/* Start Time Control for Multi-Audio */}
          {unifiedTracks.length > 0 && (
            <div className="p-2 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="new-audio-start-sec"
                  className="text-[10.5px] font-semibold text-slate-700"
                >
                  Mulai diputar di detik ke:
                </label>
                <input
                  id="new-audio-start-sec"
                  type="number"
                  min={0}
                  step={0.1}
                  value={Number(newTrackStartSec.toFixed(1))}
                  onChange={(e) =>
                    setNewTrackStartSec(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-20 h-7 px-2 rounded border border-slate-200 bg-white font-mono text-[11px] text-right text-slate-900"
                />
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setNewTrackStartSec(
                      computeNextAudioStartTime(audio, audioObjects, 0)
                    )
                  }
                  className="flex-1 py-1 px-1.5 rounded border border-slate-200 bg-white hover:bg-sky-50 text-[10px] font-medium text-slate-700 transition-colors"
                >
                  Lanjut ({computeNextAudioStartTime(audio, audioObjects, 0).toFixed(1)}s)
                </button>
                <button
                  type="button"
                  onClick={() => setNewTrackStartSec(0)}
                  className="flex-1 py-1 px-1.5 rounded border border-slate-200 bg-white hover:bg-sky-50 text-[10px] font-medium text-slate-700 transition-colors"
                >
                  Timpa 0.0s
                </button>
                {playheadTime > 0.2 && (
                  <button
                    type="button"
                    onClick={() => setNewTrackStartSec(Number(playheadTime.toFixed(1)))}
                    className="flex-1 py-1 px-1.5 rounded border border-slate-200 bg-white hover:bg-sky-50 text-[10px] font-medium text-slate-700 transition-colors"
                  >
                    Playhead ({playheadTime.toFixed(1)}s)
                  </button>
                )}
              </div>
            </div>
          )}

          {renderSourceCreator(
            'add-new',
            unifiedTracks.length === 0
              ? 'Buat Audio #1 (.WAV)'
              : `Tambahkan sebagai Audio #${nextTrackNumber}`,
            unifiedTracks.length === 0
              ? 'bg-[#0078B8] hover:bg-[#0369A1]'
              : 'bg-emerald-600 hover:bg-emerald-700'
          )}
        </div>
      )}

      {/* MODE 2: EDITING AUDIO #1 UTAMA */}
      {selectedTrackKey === '__main__' && audio && safeSrc && (
        <div data-testid="audio-editor-main" className="p-3.5 space-y-3 text-xs">
          {/* Active Track Banner + Mini Player */}
          <div className="p-2.5 rounded-lg border border-emerald-200 bg-emerald-50/50 space-y-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleMainPreviewPlay}
                aria-label={isPlayingPreview ? 'Jeda pratinjau audio #1' : 'Putar pratinjau audio #1'}
                className="w-8 h-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shrink-0 transition-colors"
              >
                {isPlayingPreview ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5" />
                )}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9.5px] font-bold shrink-0">
                    #1 Utama
                  </span>
                  <span className="text-[11.5px] font-semibold text-slate-900 truncate" title={audio.name}>
                    {audio.name}
                  </span>
                </div>
                <div className="text-[10.5px] font-mono text-slate-500 tabular-nums mt-0.5">
                  Mulai {(audio.startTime ?? 0).toFixed(1)}s ·{' '}
                  {audio.durationSeconds ? formatAudioDuration(audio.durationSeconds) : 'Siap'}
                </div>
              </div>
            </div>
            <div className="h-1.5 w-full bg-white rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-150"
                style={{ width: `${Math.min(100, Math.max(0, previewProgress))}%` }}
              />
            </div>
          </div>

          {/* Compact 3-Tab Sub-Switcher (Zero Vertical Scrolling!) */}
          <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200">
            {(
              [
                { id: 'controls', label: 'Kontrol', Icon: SlidersHorizontal },
                { id: 'trim', label: 'Potong', Icon: Scissors },
                { id: 'replace', label: 'Ganti #1', Icon: RefreshCw },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTrackSubTab(id)}
                className={`h-7 rounded-md text-[10.5px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                  trackSubTab === id
                    ? 'bg-white text-emerald-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Sub-Tab 1: Kontrol #1 Utama */}
          {trackSubTab === 'controls' && (
            <div className="space-y-3">
              {/* Volume */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-600">Volume Audio #1</span>
                  <span className="font-mono font-semibold text-slate-800 tabular-nums">
                    {audio.muted ? '0% (Bisu)' : `${volumePercent}%`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeAudio({ ...audio, muted: !audio.muted })}
                    aria-label={audio.muted ? 'Aktifkan suara audio #1' : 'Bisukan audio #1'}
                    className={`p-1.5 rounded-md border transition-colors ${
                      audio.muted
                        ? 'bg-red-50 border-red-200 text-red-600'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {audio.muted ? (
                      <VolumeX className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <input
                    type="range"
                    aria-label="Volume audio #1"
                    min={0}
                    max={100}
                    step={5}
                    value={audio.muted ? 0 : volumePercent}
                    onChange={(e) =>
                      onChangeAudio({
                        ...audio,
                        muted: false,
                        volume: clampVolume(Number(e.target.value) / 100),
                      })
                    }
                    className="flex-1 accent-emerald-600 cursor-pointer h-1.5"
                  />
                </div>
              </div>

              {/* Start Time */}
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="main-audio-start-time" className="text-[11px] font-medium text-slate-600">
                  Mulai di Timeline (detik)
                </label>
                <input
                  id="main-audio-start-time"
                  type="number"
                  min={0}
                  step={0.1}
                  value={Number((audio.startTime ?? 0).toFixed(1))}
                  onChange={(e) => {
                    const nextStart = Math.max(0, Number(e.target.value) || 0);
                    const delta = nextStart - (audio.startTime ?? 0);
                    const shiftedCaptions =
                      audio.captions && Math.abs(delta) > 0.01
                        ? audio.captions.map((c) => ({
                            ...c,
                            startSec: Number(Math.max(0, c.startSec + delta).toFixed(2)),
                            endSec: Number(Math.max(0.2, c.endSec + delta).toFixed(2)),
                          }))
                        : audio.captions;
                    onChangeAudio({ ...audio, startTime: nextStart, captions: shiftedCaptions });
                  }}
                  className="w-20 h-7 px-2 rounded border border-slate-200 bg-white font-mono text-[11px] text-right text-slate-900"
                />
              </div>

              {/* Playback Behavior */}
              <div className="space-y-1.5 pt-1 border-t border-slate-100">
                <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer">
                  <span className="flex items-center gap-1.5 text-[11.5px] text-slate-700">
                    <Zap className="w-3.5 h-3.5 text-slate-400" />
                    <span>Autostart saat slide dibuka</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={audio.autostart}
                    onChange={(e) => onChangeAudio({ ...audio, autostart: e.target.checked })}
                    className="accent-emerald-600 w-3.5 h-3.5"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer">
                  <span className="flex items-center gap-1.5 text-[11.5px] text-slate-700">
                    <Repeat className="w-3.5 h-3.5 text-slate-400" />
                    <span>Putar berulang (Loop)</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={audio.loop}
                    onChange={(e) => onChangeAudio({ ...audio, loop: e.target.checked })}
                    className="accent-emerald-600 w-3.5 h-3.5"
                  />
                </label>
              </div>

              {/* Subtitle / CC Launcher */}
              {onOpenSubtitleEditor && (
                <button
                  type="button"
                  data-testid="open-bottom-subtitle-dock-btn"
                  onClick={onOpenSubtitleEditor}
                  className="w-full py-2 px-2.5 rounded-lg border border-sky-200 bg-sky-50/75 hover:bg-sky-100 text-[#0078B8] text-[11px] font-semibold flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <Subtitles className="w-3.5 h-3.5" />
                    <span>Edit Subtitle / CC ({audio.captions?.length ?? 0})</span>
                  </span>
                  <span className="text-[10px] font-bold">Panel Bawah →</span>
                </button>
              )}
            </div>
          )}

          {/* Sub-Tab 2: Waveform, Trim, Fade & Split */}
          {trackSubTab === 'trim' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-700">
                  Potong, Fade &amp; Belah Klip
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeAudio({
                      ...audio,
                      startTime: 0,
                      trimStart: 0,
                      trimEnd: audio.durationSeconds,
                      fadeInSec: 0,
                      fadeOutSec: 0,
                    })
                  }
                  className="text-[10.5px] text-amber-700 hover:underline flex items-center gap-1 font-medium"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              {waveformPeaks.length > 0 && (() => {
                const totalDur = Math.max(0.5, audio.durationSeconds ?? 5);
                const trimS = Math.max(0, audio.trimStart ?? 0);
                const trimE = Math.min(totalDur, audio.trimEnd ?? totalDur);
                const leftPct = (trimS / totalDur) * 100;
                const rightPct = (trimE / totalDur) * 100;
                const splitPct = Math.max(leftPct, Math.min(rightPct, (splitAtSec / totalDur) * 100));
                return (
                  <div
                    className="relative h-12 rounded-lg border border-slate-200 bg-slate-900 px-1.5 py-2 flex items-center gap-[2px] overflow-hidden cursor-crosshair select-none"
                    title="Klik gelombang untuk memilih titik belah (split)"
                    onClick={(ev) => {
                      const rect = ev.currentTarget.getBoundingClientRect();
                      const frac = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
                      const clickedSec = Number((frac * totalDur).toFixed(1));
                      setSplitAtSec(Math.max(trimS + 0.2, Math.min(trimE - 0.2, clickedSec)));
                      if (audioElRef.current) {
                        audioElRef.current.currentTime = Math.max(trimS, Math.min(trimE, clickedSec));
                      }
                    }}
                  >
                    {waveformPeaks.map((pk, pi) => {
                      const barPct = ((pi + 0.5) / waveformPeaks.length) * 100;
                      const inTrim = barPct >= leftPct && barPct <= rightPct;
                      return (
                        <div
                          key={pi}
                          className="flex-1 rounded-full"
                          style={{
                            height: `${Math.max(14, Math.round(pk * 100))}%`,
                            backgroundColor: inTrim ? '#34D399' : '#334155',
                          }}
                        />
                      );
                    })}
                    {leftPct > 0.5 && (
                      <div
                        className="absolute inset-y-0 left-0 bg-slate-950/60 border-r border-amber-400 pointer-events-none"
                        style={{ width: `${leftPct}%` }}
                      />
                    )}
                    {rightPct < 99.5 && (
                      <div
                        className="absolute inset-y-0 right-0 bg-slate-950/60 border-l border-amber-400 pointer-events-none"
                        style={{ width: `${100 - rightPct}%` }}
                      />
                    )}
                    <div
                      className="absolute inset-y-0 w-0.5 bg-sky-400 pointer-events-none"
                      style={{ left: `${splitPct}%` }}
                    />
                  </div>
                );
              })()}

              <div className="grid grid-cols-2 gap-1.5">
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 block">Potong Awal (dtk)</span>
                  <input
                    type="number"
                    min={0}
                    max={Math.max(0, (audio.trimEnd ?? audio.durationSeconds ?? 10) - 0.4)}
                    step={0.1}
                    value={Number((audio.trimStart ?? 0).toFixed(1))}
                    onChange={(e) => {
                      const fullDur = audio.durationSeconds ?? 10;
                      const maxTrim = Math.max(0, (audio.trimEnd ?? fullDur) - 0.4);
                      const nextTrimStart = Math.min(maxTrim, Math.max(0, Number(e.target.value) || 0));
                      onChangeAudio({ ...audio, trimStart: Number(nextTrimStart.toFixed(1)) });
                    }}
                    className="w-full h-7 px-1.5 rounded border border-slate-200 bg-white font-mono text-[11px] text-slate-800"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 block">Potong Akhir (dtk)</span>
                  <input
                    type="number"
                    min={(audio.trimStart ?? 0) + 0.4}
                    max={audio.durationSeconds ?? 60}
                    step={0.1}
                    value={Number((audio.trimEnd ?? audio.durationSeconds ?? 5).toFixed(1))}
                    onChange={(e) => {
                      const fullDur = audio.durationSeconds ?? 60;
                      const minEnd = (audio.trimStart ?? 0) + 0.4;
                      const nextTrimEnd = Math.min(fullDur, Math.max(minEnd, Number(e.target.value) || minEnd));
                      onChangeAudio({ ...audio, trimEnd: Number(nextTrimEnd.toFixed(1)) });
                    }}
                    className="w-full h-7 px-1.5 rounded border border-slate-200 bg-white font-mono text-[11px] text-slate-800"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 block">Fade-In (dtk)</span>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    step={0.1}
                    value={Number((audio.fadeInSec ?? 0).toFixed(1))}
                    onChange={(e) =>
                      onChangeAudio({
                        ...audio,
                        fadeInSec: Math.max(0, Math.min(5, Number(e.target.value) || 0)),
                      })
                    }
                    className="w-full h-7 px-1.5 rounded border border-slate-200 bg-white font-mono text-[11px] text-slate-800"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 block">Fade-Out (dtk)</span>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    step={0.1}
                    value={Number((audio.fadeOutSec ?? 0).toFixed(1))}
                    onChange={(e) =>
                      onChangeAudio({
                        ...audio,
                        fadeOutSec: Math.max(0, Math.min(5, Number(e.target.value) || 0)),
                      })
                    }
                    className="w-full h-7 px-1.5 rounded border border-slate-200 bg-white font-mono text-[11px] text-slate-800"
                  />
                </label>
              </div>

              {onAddAudioObject && (
                <button
                  type="button"
                  onClick={() => {
                    const dur = Math.max(1, audio.durationSeconds ?? 5);
                    const split = splitAudioTimingAtTime(
                      {
                        ...audio,
                        startTime: audio.startTime ?? 0,
                        trimStart: audio.trimStart ?? 0,
                        trimEnd: audio.trimEnd ?? dur,
                        durationSeconds: dur,
                      },
                      splitAtSec
                    );
                    if (!split) {
                      setErrorMsg('Klik area tengah waveform untuk memilih titik belah klip yang valid.');
                      return;
                    }
                    setErrorMsg(null);
                    onChangeAudio({
                      ...audio,
                      trimStart: split.first.trimStart,
                      trimEnd: split.first.trimEnd,
                    });
                    onAddAudioObject(
                      {
                        ...audio,
                        id: `aud-split-${Date.now().toString(36)}`,
                        name: `${audio.name.replace(/\.\w+$/, '')} (Bagian 2)`,
                        startTime: split.second.startTime,
                        trimStart: split.second.trimStart,
                        trimEnd: split.second.trimEnd,
                      },
                      { sourceType: 'upload' }
                    );
                  }}
                  className="w-full h-7 px-2 rounded border border-sky-200 bg-sky-50 hover:bg-sky-100 text-[#0078B8] text-[10.5px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Scissors className="w-3 h-3" />
                  <span>Belah Klip di {splitAtSec.toFixed(1)} dtk</span>
                </button>
              )}
            </div>
          )}

          {/* Sub-Tab 3: Explicitly Replace Audio #1 ONLY */}
          {trackSubTab === 'replace' && (
            <div className="space-y-2.5">
              <div className="p-2 rounded-md bg-amber-50 border border-amber-200 text-[10.5px] text-amber-900 leading-snug">
                Mengganti suara <strong>#1 Utama</strong> saja. Audio tambahan (#2 dst.) tidak berubah.
              </div>
              {renderSourceCreator(
                'replace-main',
                'Ganti Suara Audio #1 (.WAV)',
                'bg-[#0078B8] hover:bg-[#0369A1]'
              )}
            </div>
          )}
        </div>
      )}

      {/* MODE 3: EDITING AUDIO #2, #3, #4... DIRECTLY INSIDE THE AUDIO TAB */}
      {selectedAudioObject && selectedTrackItem && (
        <div
          data-testid={`audio-editor-object-${selectedAudioObject.id}`}
          className="p-3.5 space-y-3 text-xs"
        >
          {/* Color-Coded Track Header + Mini Player */}
          <div
            className={`p-2.5 rounded-lg border ${selectedTrackItem.badge.rowBgClass} ${selectedTrackItem.badge.rowBorderClass} space-y-2`}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleToggleObjectAudioPreview(selectedAudioObject)}
                aria-label={
                  playingObjectId === selectedAudioObject.id
                    ? `Jeda Audio ${selectedTrackItem.badge.numberLabel}`
                    : `Putar Audio ${selectedTrackItem.badge.numberLabel}`
                }
                className={`w-8 h-8 rounded-full ${selectedTrackItem.badge.badgeBgClass} text-white flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity`}
              >
                {playingObjectId === selectedAudioObject.id ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5" />
                )}
              </button>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold shrink-0 ${selectedTrackItem.badge.badgeBgClass} text-white`}
                  >
                    Audio {selectedTrackItem.badge.numberLabel}
                  </span>
                  <input
                    type="text"
                    aria-label={`Nama Audio ${selectedTrackItem.badge.numberLabel}`}
                    value={selectedAudioObject.name}
                    onChange={(e) =>
                      onUpdateAudioObject?.(selectedAudioObject.id, { name: e.target.value })
                    }
                    className="min-w-0 flex-1 h-6 px-1.5 rounded border border-slate-200/90 bg-white text-[11px] font-semibold text-slate-900 focus:outline-none focus:border-[#0078B8]"
                  />
                </div>
                <div className="text-[10px] font-mono text-slate-600 tabular-nums">
                  {selectedTrackItem.startSec.toFixed(1)}s–{selectedTrackItem.endSec.toFixed(1)}s (
                  {formatAudioDuration(selectedTrackItem.durationSec)})
                </div>
              </div>
            </div>
            <div className="h-1.5 w-full bg-white rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${selectedTrackItem.badge.badgeBgClass}`}
                style={{
                  width: `${
                    playingObjectId === selectedAudioObject.id
                      ? Math.min(100, Math.max(0, objPreviewProgress))
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* 2-Tab Sub-Switcher for Audio #N */}
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setTrackSubTab('controls')}
              className={`h-7 rounded-md text-[10.5px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                trackSubTab !== 'replace'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>Pengaturan {selectedTrackItem.badge.numberLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => setTrackSubTab('replace')}
              className={`h-7 rounded-md text-[10.5px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                trackSubTab === 'replace'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <RefreshCw className="w-3 h-3" />
              <span>Ganti Suara {selectedTrackItem.badge.numberLabel}</span>
            </button>
          </div>

          {trackSubTab !== 'replace' ? (
            <div className="space-y-3">
              {/* Start Time + Quick Presets */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="obj-audio-start-time"
                    className="text-[11px] font-medium text-slate-600"
                  >
                    Mulai di detik ke:
                  </label>
                  <input
                    id="obj-audio-start-time"
                    type="number"
                    min={0}
                    step={0.1}
                    value={Number((selectedAudioObject.startTime || 0).toFixed(1))}
                    onChange={(e) =>
                      onUpdateAudioObject?.(selectedAudioObject.id, {
                        startTime: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-20 h-7 px-2 rounded border border-slate-200 bg-white font-mono text-[11px] text-right text-slate-900"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAudioObject?.(selectedAudioObject.id, { startTime: 0 })
                    }
                    className="flex-1 py-1 px-1.5 rounded border border-slate-200 bg-slate-50 hover:bg-sky-50 text-[10px] font-medium text-slate-700"
                  >
                    Timpa 0.0s
                  </button>
                  {audio?.src && (
                    <button
                      type="button"
                      onClick={() => {
                        const mainEnd =
                          (audio.startTime ?? 0) +
                          Math.max(
                            0.5,
                            (audio.trimEnd ?? audio.durationSeconds ?? 5) - (audio.trimStart ?? 0)
                          );
                        onUpdateAudioObject?.(selectedAudioObject.id, {
                          startTime: Number(mainEnd.toFixed(1)),
                        });
                      }}
                      className="flex-1 py-1 px-1.5 rounded border border-slate-200 bg-slate-50 hover:bg-sky-50 text-[10px] font-medium text-slate-700"
                    >
                      Setelah #1
                    </button>
                  )}
                </div>
              </div>

              {/* Volume Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-600">
                    Volume Audio {selectedTrackItem.badge.numberLabel}
                  </span>
                  <span className="font-mono font-semibold text-slate-800 tabular-nums">
                    {selectedAudioObject.audioMuted
                      ? '0% (Bisu)'
                      : `${Math.round(clampVolume(selectedAudioObject.audioVolume ?? 0.9) * 100)}%`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAudioObject?.(selectedAudioObject.id, {
                        audioMuted: !selectedAudioObject.audioMuted,
                      })
                    }
                    aria-label={
                      selectedAudioObject.audioMuted ? 'Aktifkan suara' : 'Bisukan suara'
                    }
                    className={`p-1.5 rounded-md border transition-colors ${
                      selectedAudioObject.audioMuted
                        ? 'bg-red-50 border-red-200 text-red-600'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {selectedAudioObject.audioMuted ? (
                      <VolumeX className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <input
                    type="range"
                    aria-label={`Volume Audio ${selectedTrackItem.badge.numberLabel}`}
                    min={0}
                    max={100}
                    step={5}
                    value={
                      selectedAudioObject.audioMuted
                        ? 0
                        : Math.round(clampVolume(selectedAudioObject.audioVolume ?? 0.9) * 100)
                    }
                    onChange={(e) =>
                      onUpdateAudioObject?.(selectedAudioObject.id, {
                        audioMuted: false,
                        audioVolume: clampVolume(Number(e.target.value) / 100),
                      })
                    }
                    className="flex-1 accent-[#0078B8] cursor-pointer h-1.5"
                  />
                </div>
              </div>

              {/* Autostart & Loop */}
              <div className="space-y-1.5 pt-1 border-t border-slate-100">
                <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer">
                  <span className="flex items-center gap-1.5 text-[11.5px] text-slate-700">
                    <Zap className="w-3.5 h-3.5 text-slate-400" />
                    <span>Putar otomatis sesuai Timeline</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={selectedAudioObject.audioAutostart !== false}
                    onChange={(e) =>
                      onUpdateAudioObject?.(selectedAudioObject.id, {
                        audioAutostart: e.target.checked,
                      })
                    }
                    className="accent-[#0078B8] w-3.5 h-3.5"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer">
                  <span className="flex items-center gap-1.5 text-[11.5px] text-slate-700">
                    <Repeat className="w-3.5 h-3.5 text-slate-400" />
                    <span>Putar berulang (Loop)</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(selectedAudioObject.audioLoop)}
                    onChange={(e) =>
                      onUpdateAudioObject?.(selectedAudioObject.id, {
                        audioLoop: e.target.checked,
                      })
                    }
                    className="accent-[#0078B8] w-3.5 h-3.5"
                  />
                </label>
              </div>

              {onDeleteAudioObject && (
                <button
                  type="button"
                  onClick={() => {
                    stopAllPreviews();
                    onDeleteAudioObject(selectedAudioObject.id);
                  }}
                  className="w-full h-8 rounded-md border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-700 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Audio {selectedTrackItem.badge.numberLabel}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="p-2 rounded-md bg-sky-50 border border-sky-200 text-[10.5px] text-sky-900 leading-snug">
                Mengganti suara <strong>Audio {selectedTrackItem.badge.numberLabel}</strong> saja. Posisi waktu &amp; Audio lain tetap utuh.
              </div>
              {renderSourceCreator(
                `replace-object:${selectedAudioObject.id}`,
                `Ganti Suara Audio ${selectedTrackItem.badge.numberLabel}`,
                'bg-[#0078B8] hover:bg-[#0369A1]'
              )}
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="mx-3.5 mb-3 p-2.5 rounded-md bg-red-50 border border-red-200 text-[11px] text-red-700">
          {errorMsg}
        </div>
      )}
    </div>
  );
};
