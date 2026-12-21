import React, { useEffect, useRef, useState } from 'react';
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
} from 'lucide-react';
import {
  CanvasElement,
  CaptionAnimationStyle,
  CaptionCue,
  CaptionVisualStyle,
  SlideAudio,
} from '../types/course';
import {
  clampVolume,
  formatAudioDuration,
  sanitizeSafeAudioSrc,
} from '../utils/audioUtils';
import { parseVttCaptions } from '../utils/storylineFeatures';
import {
  alignTranscriptToSpeechSegments,
  CAPTION_ANIMATION_OPTIONS,
  CAPTION_VISUAL_STYLE_OPTIONS,
  DEFAULT_CAPTION_VISUAL_STYLE,
  detectSpeechSegmentsFromAudioSrc,
  normalizeAndBalanceCaptionCues,
  shiftCaptionCuesByOffset,
} from '../utils/subtitleEngine';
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
    prompt: 'Warm, natural human Indonesian narrator speaking effortlessly like a real person explaining material clearly',
  },
  {
    id: 'professional',
    label: 'Presenter Korporat Profesional',
    prompt: 'Confident, articulate, polished Indonesian corporate presenter with natural studio intonation',
  },
  {
    id: 'conversational',
    label: 'Bercerita Santai & Akrab',
    prompt: 'Friendly, relaxed conversational Indonesian storyteller speaking warmly directly to a colleague',
  },
  {
    id: 'enthusiastic',
    label: 'Instruktur Antusias & Semangat',
    prompt: 'Upbeat, motivating, lively Indonesian training coach with expressive emphasis on key words',
  },
  {
    id: 'calm',
    label: 'Tenang, Empatik & Perlahan',
    prompt: 'Calm, gentle, empathetic Indonesian mentor with soothing delivery and unhurried pauses',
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
  onAddAudioObject?: (
    audio: SlideAudio,
    meta?: { sourceType?: 'ai' | 'upload' | 'url' | 'record'; voiceName?: string }
  ) => void;
  onSelectAudioObject?: (id: string) => void;
  onUpdateAudioObject?: (id: string, patch: Partial<CanvasElement>) => void;
  onDeleteAudioObject?: (id: string) => void;
}

function getUsableNarrationNotes(notes: string): string {
  const trimmed = notes.trim();
  if (!trimmed) return '';
  if (/^Diimpor (?:dari|sebagai)/i.test(trimmed)) return '';
  return trimmed.slice(0, 1200);
}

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
  onAddAudioObject,
  onSelectAudioObject,
  onUpdateAudioObject,
  onDeleteAudioObject,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileObjectInputRef = useRef<HTMLInputElement>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const objAudioPreviewRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recTimerRef = useRef<number | null>(null);

  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [playingObjectId, setPlayingObjectId] = useState<string | null>(null);
  const [previewProgress, setPreviewProgress] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [showCaptionsEditor, setShowCaptionsEditor] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [targetMode, setTargetMode] = useState<'track' | 'object'>('track');
  const vttInputRef = useRef<HTMLInputElement>(null);

  // AI Text-to-Speech state
  const ttsTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [showTtsPanel, setShowTtsPanel] = useState(true);
  const [ttsText, setTtsText] = useState('');
  const [ttsVoice, setTtsVoice] = useState<string>('Kore');
  const [ttsStyleId, setTtsStyleId] = useState<string>('natural');
  const [ttsSpeed, setTtsSpeed] = useState<number>(1);
  const [ttsPitch, setTtsPitch] = useState<number>(0);
  const [isGeneratingTts, setIsGeneratingTts] = useState(false);
  const [isGeneratingCaptions, setIsGeneratingCaptions] = useState(false);

  // Built-in learning music gallery preview state
  const galleryAudioRef = useRef<HTMLAudioElement | null>(null);
  const [musicCategory, setMusicCategory] = useState<'Semua' | LearningMusicCategory>('Semua');
  const [previewingMusicId, setPreviewingMusicId] = useState<string | null>(null);
  const [showMusicGalleryWhenActive, setShowMusicGalleryWhenActive] = useState(false);

  // Waveform peaks & split cursor for active audio clip
  const [waveformPeaks, setWaveformPeaks] = useState<number[]>([]);
  const [splitAtSec, setSplitAtSec] = useState<number>(2);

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

  const stopGalleryPreview = () => {
    if (galleryAudioRef.current) {
      galleryAudioRef.current.pause();
      galleryAudioRef.current.currentTime = 0;
      galleryAudioRef.current = null;
    }
    setPreviewingMusicId(null);
  };

  const handleToggleGalleryPreview = (track: LearningMusicTrack) => {
    if (previewingMusicId === track.id) {
      stopGalleryPreview();
      return;
    }
    stopGalleryPreview();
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
    stopGalleryPreview();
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

  useEffect(() => {
    if (focusNonce && sectionRef.current) {
      setShowTtsPanel(true);
      const usableNotes = getUsableNarrationNotes(slideNotes);
      if (usableNotes) {
        setTtsText(usableNotes);
      }
      sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      window.requestAnimationFrame(() => {
        ttsTextareaRef.current?.focus();
      });
    }
  }, [focusNonce]);

  useEffect(() => {
    if (addNewAiVoiceNonce && addNewAiVoiceNonce > 0) {
      if (onAddAudioObject) {
        setTargetMode('object');
      }
      setShowTtsPanel(true);
      window.requestAnimationFrame(() => {
        ttsTextareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        ttsTextareaRef.current?.focus();
      });
    }
  }, [addNewAiVoiceNonce, onAddAudioObject]);

  // Stop local preview audio cleanly when switching slides or unmounting
  useEffect(() => {
    setIsPlayingPreview(false);
    setPreviewProgress(0);
    setErrorMsg(null);
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
  }, [slideId, slideLabel, audio?.id]);

  // Pre-fill TTS script when switching slides (auto-populates PowerPoint Speaker Notes!)
  useEffect(() => {
    setTtsText(getUsableNarrationNotes(slideNotes));
  }, [slideId, slideLabel]);

  // Sync live volume/mute/loop changes onto the preview audio element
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

  const handleGenerateAiVoice = async (forceAsObject = false) => {
    const cleanScript = ttsText.trim();
    if (cleanScript.length < 2) {
      setErrorMsg('Tulis teks narasi terlebih dahulu (minimal 2 karakter).');
      return;
    }
    setErrorMsg(null);
    setIsGeneratingTts(true);
    try {
      const styleObj =
        AI_VOICE_STYLES.find((s) => s.id === ttsStyleId) ?? AI_VOICE_STYLES[0];
      const res = await fetch('/api/ai/tts', {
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
        throw new Error(data.error || 'Gagal membuat suara AI. Silakan coba lagi.');
      }
      const dur =
        typeof data.durationSeconds === 'number' && data.durationSeconds > 0
          ? data.durationSeconds
          : await probeAudioDuration(data.audioDataUrl);
      const captionCleanScript = cleanScript
        .replace(/\[jeda(?:\s+\d+\s*dtk)?\]/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const effectiveDur = dur && dur > 0 ? dur : Math.max(2, Number((captionCleanScript.split(/\s+/).length / 2.4).toFixed(1)));
      let autoSyncedCaptions: CaptionCue[] | undefined;
      if (captionCleanScript) {
        try {
          const speechSegs = await detectSpeechSegmentsFromAudioSrc(data.audioDataUrl, effectiveDur);
          const aligned = alignTranscriptToSpeechSegments(
            captionCleanScript,
            effectiveDur,
            speechSegs,
            0
          );
          if (aligned.length > 0) {
            autoSyncedCaptions = aligned;
          }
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
      const targetDisplayLabel = /^(Scene|Slide)\b/i.test(slideLabel.trim())
        ? slideLabel.trim()
        : `Slide ${slideLabel}`;
      const builtAudio: SlideAudio = {
        id: `aud-tts-${Date.now().toString(36)}`,
        name: `AI Voice (${ttsVoice}${speedTag}${pitchTag}) — ${targetDisplayLabel}.wav`,
        src: data.audioDataUrl,
        volume: audio ? clampVolume(audio.volume) : 0.9,
        autostart: true,
        loop: false,
        muted: false,
        durationSeconds: effectiveDur,
        startTime: 0,
        trimStart: 0,
        trimEnd: effectiveDur,
        transcript: captionCleanScript,
        captionAnimation: audio?.captionAnimation ?? 'karaoke-pop',
        captionStyle: audio?.captionStyle ?? DEFAULT_CAPTION_VISUAL_STYLE,
        captions: autoSyncedCaptions,
      };
      if ((forceAsObject || targetMode === 'object') && onAddAudioObject) {
        onAddAudioObject(builtAudio, { sourceType: 'ai', voiceName: ttsVoice });
      } else {
        onChangeAudio(builtAudio);
        setShowTtsPanel(false);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal membuat suara AI dari teks.'
      );
    } finally {
      setIsGeneratingTts(false);
    }
  };

  const processAudioFile = (file: File, forceAsObject: boolean) => {
    if (file.size > 4.5 * 1024 * 1024) {
      setErrorMsg('Ukuran file audio terlalu besar (maksimal 4,5 MB agar ekspor LMS/MP4 tetap ringan).');
      return;
    }
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl.startsWith('data:audio/')) {
        setErrorMsg('Format file tidak dikenali sebagai audio yang valid.');
        return;
      }
      const dur = await probeAudioDuration(dataUrl);
      const nextAudio: SlideAudio = {
        id: `aud-${Date.now().toString(36)}`,
        name: file.name,
        src: dataUrl,
        volume: audio ? clampVolume(audio.volume) : isMusicTarget ? 0.25 : 0.85,
        autostart: true,
        loop: isMusicTarget ? true : false,
        muted: false,
        duckOnNarration: isMusicTarget ? true : undefined,
        durationSeconds: dur,
        captionAnimation: audio?.captionAnimation,
        captionStyle: audio?.captionStyle ?? DEFAULT_CAPTION_VISUAL_STYLE,
      };
      if ((forceAsObject || targetMode === 'object') && onAddAudioObject) {
        onAddAudioObject(nextAudio, { sourceType: 'upload' });
      } else {
        onChangeAudio(nextAudio);
      }
    };
    reader.onerror = () => setErrorMsg('Gagal membaca file audio.');
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    processAudioFile(file, false);
  };

  const handleFileAsObjectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    processAudioFile(file, true);
  };

  const updateCaptions = (nextCues: CaptionCue[]) => {
    if (!audio) return;
    onChangeAudio({ ...audio, captions: nextCues });
  };

  const handleGenerateVoiceSyncedCaptions = async () => {
    if (!audio || !safeSrc) return;
    setErrorMsg(null);
    setIsGeneratingCaptions(true);
    try {
      const fullDur = Math.max(1, audio.durationSeconds ?? 6);
      const trimStart = Math.max(0, audio.trimStart ?? 0);
      const trimEnd = Math.min(fullDur, Math.max(trimStart + 0.5, audio.trimEnd ?? fullDur));
      const startOffset = Math.max(0, audio.startTime ?? 0);
      const transcriptHint = (
        audio.transcript ||
        ttsText.replace(/\[jeda(?:\s+\d+\s*dtk)?\]/gi, ' ').trim() ||
        getUsableNarrationNotes(slideNotes)
      ).trim();

      let finalCues: CaptionCue[] = [];
      let detectedTranscript = transcriptHint;

      const trimSpan = Math.max(1, trimEnd - trimStart);
      const rawSegments = await detectSpeechSegmentsFromAudioSrc(safeSrc, fullDur);
      const clippedSegments = rawSegments
        .map((seg) => ({
          startSec: Math.max(0, seg.startSec - trimStart),
          endSec: Math.min(trimSpan, seg.endSec - trimStart),
        }))
        .filter((seg) => seg.endSec > seg.startSec + 0.12);

      if (safeSrc.startsWith('data:audio/')) {
        // If we already know the exact AI narration script, align directly to the real audio waveform VAD segments
        // for ultra-accurate tempo & pause synchronization without unnecessary roundtrip drift.
        const isKnownAiNarration =
          Boolean(transcriptHint) &&
          (audio.id.startsWith('aud-tts-') || /AI Voice/i.test(audio.name));

        if (isKnownAiNarration) {
          detectedTranscript = transcriptHint;
          finalCues = alignTranscriptToSpeechSegments(
            detectedTranscript,
            trimSpan,
            clippedSegments,
            startOffset
          );
        } else {
          const res = await fetch('/api/ai/transcribe-subtitles', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioDataUrl: safeSrc,
              durationSeconds: fullDur,
              transcriptHint,
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.error || 'Gagal menyinkronkan subtitle dengan suara audio.');
          }

          if (typeof data.transcript === 'string' && data.transcript.trim()) {
            detectedTranscript = data.transcript.trim();
          }

          if (detectedTranscript && clippedSegments.length > 0) {
            // Realign the AI transcript onto the REAL waveform speech windows so tempo & pauses stay tight
            finalCues = alignTranscriptToSpeechSegments(
              detectedTranscript,
              trimSpan,
              clippedSegments,
              startOffset
            );
          } else if (Array.isArray(data.cues) && data.cues.length > 0) {
            const rawShifted = data.cues
              .map((c: { startSec?: number; endSec?: number; text?: string }) => {
                const s = Number(c.startSec ?? 0);
                const e = Number(c.endSec ?? s + 1.5);
                return {
                  startSec: Math.max(0, s - trimStart),
                  endSec: Math.max(0.2, Math.min(trimSpan, e - trimStart)),
                  text: String(c.text || '').trim(),
                };
              })
              .filter(
                (c: { startSec: number; endSec: number; text: string }) =>
                  c.text && c.endSec > c.startSec + 0.15
              );

            finalCues = normalizeAndBalanceCaptionCues(rawShifted, trimSpan, startOffset);
          } else if (detectedTranscript) {
            finalCues = alignTranscriptToSpeechSegments(
              detectedTranscript,
              trimSpan,
              clippedSegments,
              startOffset
            );
          }
        }
      } else {
        if (!transcriptHint) {
          throw new Error(
            'Audio eksternal URL tidak dapat dianalisis langsung. Tulis teks narasi di kolom AI Voice atau Notes Slide terlebih dahulu.'
          );
        }
        finalCues = alignTranscriptToSpeechSegments(
          transcriptHint,
          trimSpan,
          clippedSegments,
          startOffset
        );
      }

      if (finalCues.length === 0) {
        throw new Error('Tidak ditemukan ucapan yang jelas pada audio ini untuk dibuat subtitle.');
      }

      onChangeAudio({
        ...audio,
        transcript: detectedTranscript || audio.transcript,
        captionAnimation: audio.captionAnimation ?? 'karaoke-pop',
        captionStyle: audio.captionStyle ?? DEFAULT_CAPTION_VISUAL_STYLE,
        captions: finalCues,
      });
      setShowCaptionsEditor(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal membuat subtitle yang sinkron dengan suara.'
      );
    } finally {
      setIsGeneratingCaptions(false);
    }
  };

  const handleImportVtt = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !audio) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseVttCaptions(String(reader.result || ''));
      if (parsed.length === 0) {
        setErrorMsg('File VTT/SRT tidak memiliki baris subtitle yang valid.');
      } else {
        setErrorMsg(null);
        updateCaptions(parsed);
        setShowCaptionsEditor(true);
      }
    };
    reader.readAsText(file);
  };

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const safe = sanitizeSafeAudioSrc(urlDraft);
    if (!safe) {
      setErrorMsg('Masukkan URL audio https:// atau path / yang valid.');
      return;
    }
    setErrorMsg(null);
    const nameGuess = safe.split('/').pop()?.split('?')[0] || 'Audio Eksternal';
    const nextAudio: SlideAudio = {
      id: `aud-${Date.now().toString(36)}`,
      name: nameGuess,
      src: safe,
      volume: audio ? clampVolume(audio.volume) : isMusicTarget ? 0.25 : 0.8,
      autostart: audio ? audio.autostart : true,
      loop: audio ? audio.loop : isMusicTarget ? true : false,
      muted: false,
      duckOnNarration: isMusicTarget ? true : undefined,
    };
    if (targetMode === 'object' && onAddAudioObject) {
      onAddAudioObject(nextAudio, { sourceType: 'url' });
    } else {
      onChangeAudio(nextAudio);
    }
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
          const nextAudio: SlideAudio = {
            id: `aud-rec-${Date.now().toString(36)}`,
            name: `Narasi Slide ${slideLabel}.webm`,
            src: dataUrl,
            volume: audio ? clampVolume(audio.volume) : 0.9,
            autostart: true,
            loop: false,
            muted: false,
            durationSeconds: dur ?? Math.max(1, recordSeconds),
          };
          if (targetMode === 'object' && onAddAudioObject) {
            onAddAudioObject(nextAudio, { sourceType: 'record' });
          } else {
            onChangeAudio(nextAudio);
          }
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

  const handleTogglePreviewPlay = () => {
    const el = audioElRef.current;
    if (!el || !audio) return;
    if (isPlayingPreview) {
      el.pause();
      setIsPlayingPreview(false);
    } else {
      const trimStart = Math.max(0, audio.trimStart ?? 0);
      const trimEnd =
        audio.trimEnd ?? (Number.isFinite(el.duration) && el.duration > 0 ? el.duration : audio.durationSeconds ?? 10);
      if (el.currentTime < trimStart || el.currentTime >= trimEnd - 0.05) {
        el.currentTime = trimStart;
      }
      el.volume = audio.muted ? 0 : clampVolume(audio.volume);
      el.loop = Boolean(audio.loop);
      el.play()
        .then(() => setIsPlayingPreview(true))
        .catch(() => setErrorMsg('Gagal memutar pratinjau audio pada browser ini.'));
    }
  };

  const safeSrc = sanitizeSafeAudioSrc(audio?.src);
  const volumePercent = Math.round(clampVolume(audio?.volume ?? 0.8) * 100);

  const renderTtsForm = () => {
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
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <Wand2 className="w-3.5 h-3.5 text-[#0078B8]" />
            <span>AI Voice Manusia</span>
          </span>
          <div className="flex items-center gap-2.5">
            {slideCanvasText.trim() && (
              <button
                type="button"
                onClick={() => setTtsText(slideCanvasText.trim().slice(0, 1200))}
                className="text-[11px] font-medium text-emerald-700 hover:underline"
              >
                Teks Slide
              </button>
            )}
            {getUsableNarrationNotes(slideNotes) && (
              <button
                type="button"
                onClick={() => setTtsText(getUsableNarrationNotes(slideNotes))}
                title="Muat ulang naskah dari Speaker Notes slide ini"
                className="text-[11px] font-medium text-[#0078B8] hover:underline"
              >
                Notes PPT
              </button>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <textarea
            ref={ttsTextareaRef}
            rows={4}
            value={ttsText}
            onChange={(e) => setTtsText(e.target.value.slice(0, 1200))}
            placeholder="Tulis teks narasi Bahasa Indonesia... Gunakan + Jeda untuk jeda napas."
            aria-label="Teks narasi untuk AI Voice"
            className="w-full px-2.5 py-2 rounded-md border border-slate-200 bg-slate-50/50 focus:bg-white text-xs text-slate-800 leading-relaxed focus:outline-none focus:border-[#0078B8] transition-colors"
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleInsertPauseTag}
              title="Sisipkan jeda napas 1 detik ([jeda]) di posisi kursor"
              className="px-2 py-0.5 rounded border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-[11px] font-medium text-slate-700 transition-colors"
            >
              + Jeda 1 dtk
            </button>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              {ttsText.length}/1200
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-500">Karakter Suara</span>
            <select
              aria-label="Pilih karakter suara AI"
              value={ttsVoice}
              onChange={(e) => setTtsVoice(e.target.value)}
              className="w-full h-8 px-2 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
            >
              {AI_VOICE_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-500">Gaya Intonasi</span>
            <select
              aria-label="Pilih gaya intonasi suara AI"
              value={ttsStyleId}
              onChange={(e) => setTtsStyleId(e.target.value)}
              className="w-full h-8 px-2 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
            >
              {AI_VOICE_STYLES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Speed & Pitch Controls */}
        <div className="pt-2.5 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500">Speed &amp; Pitch</span>
            {(ttsSpeed !== 1 || ttsPitch !== 0) && (
              <button
                type="button"
                onClick={() => {
                  setTtsSpeed(1);
                  setTtsPitch(0);
                }}
                className="text-[11px] font-medium text-[#0078B8] hover:underline"
              >
                Reset
              </button>
            )}
          </div>

          <label className="block space-y-1">
            <div className="flex items-center justify-between text-[11px]">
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

          <label className="block space-y-1">
            <div className="flex items-center justify-between text-[11px]">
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

        <div className="space-y-1.5">
          <button
            type="button"
            disabled={isGeneratingTts || ttsText.trim().length < 2}
            onClick={() => handleGenerateAiVoice(false)}
            className="w-full h-9 px-3 rounded-md bg-[#0078B8] hover:bg-[#0369A1] disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            {isGeneratingTts ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Menghasilkan Suara...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {targetMode === 'object' && onAddAudioObject
                    ? 'Tambah Suara AI sebagai Objek Baru'
                    : 'Buat Suara AI (.WAV)'}
                </span>
              </>
            )}
          </button>
          {onAddAudioObject && targetMode === 'track' && (
            <button
              type="button"
              disabled={isGeneratingTts || ttsText.trim().length < 2}
              onClick={() => handleGenerateAiVoice(true)}
              className="w-full h-8 px-3 rounded-md border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 text-emerald-800 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah sebagai Objek Suara AI Terpisah (Timpa)</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  const handleToggleObjectAudioPreview = (obj: CanvasElement) => {
    const safe = sanitizeSafeAudioSrc(obj.src);
    if (!safe) return;
    if (playingObjectId === obj.id) {
      objAudioPreviewRef.current?.pause();
      setPlayingObjectId(null);
      return;
    }
    if (!objAudioPreviewRef.current) {
      objAudioPreviewRef.current = new Audio();
    }
    const a = objAudioPreviewRef.current;
    a.pause();
    a.src = safe;
    a.volume = obj.audioMuted ? 0 : clampVolume(obj.audioVolume ?? 0.9);
    a.onended = () => setPlayingObjectId(null);
    a.play()
      .then(() => setPlayingObjectId(obj.id))
      .catch(() => setPlayingObjectId(null));
  };

  return (
    <div ref={sectionRef} className="bg-white">
      {/* Compact Header Strip */}
      <div className="px-3 py-2 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="min-w-0 flex items-center gap-1.5">
          {isMusicTarget ? (
            <Music className="w-3.5 h-3.5 text-violet-600 shrink-0" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-[#0078B8] shrink-0" />
          )}
          <span className="text-[11px] font-semibold text-slate-800 truncate">
            {/^(Musik|Scene|Slide)\b/i.test(slideLabel.trim()) ? slideLabel : `Slide ${slideLabel}`}
          </span>
        </div>
        {audio && (
          <button
            type="button"
            onClick={() => onChangeAudio(undefined)}
            aria-label="Hapus audio slide"
            title="Hapus audio dari target ini"
            className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Unggah file audio slide"
      />
      <input
        ref={fileObjectInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileAsObjectChange}
        className="hidden"
        aria-label="Unggah file audio eksternal sebagai objek terpisah"
      />

      {/* Multi-Track Audio Mode & Overlapping Audio Objects Section */}
      {onAddAudioObject && (
        <div className="px-3 py-2 bg-slate-50/40 border-b border-slate-200 space-y-2 text-[11px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold text-slate-700 flex items-center gap-1 min-w-0 truncate">
              <Layers className="w-3 h-3 text-emerald-600 shrink-0" />
              <span className="truncate">Multi-Suara ({audioObjects.length})</span>
            </span>
            <button
              type="button"
              onClick={() => fileObjectInputRef.current?.click()}
              title="Unggah file audio tambahan sebagai objek terpisah di Timeline"
              className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold flex items-center gap-1 shrink-0 whitespace-nowrap transition-colors"
            >
              <Upload className="w-2.5 h-2.5" />
              <span>+ File</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setTargetMode('track')}
              className={`h-6 rounded text-[10.5px] font-semibold transition-colors ${
                targetMode === 'track'
                  ? 'bg-[#0078B8] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white/70'
              }`}
            >
              Track Utama
            </button>
            <button
              type="button"
              onClick={() => {
                setTargetMode('object');
                setShowTtsPanel(true);
              }}
              className={`h-6 rounded text-[10.5px] font-semibold transition-colors ${
                targetMode === 'object'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white/70'
              }`}
            >
              + Objek Baru
            </button>
          </div>
          <p className="text-[10px] text-slate-500 leading-snug">
            {targetMode === 'object'
              ? 'Suara baru ditambahkan sebagai objek terpisah untuk ditimpa di Timeline.'
              : 'Gunakan + Objek Baru untuk menimpa beberapa suara AI/file di slide ini.'}
          </p>

          {audioObjects.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {audioObjects.map((obj) => {
                const isObjPlaying = playingObjectId === obj.id;
                const isObjSelected = selectedElementId === obj.id;
                const isAi = obj.audioSourceType === 'ai' || /AI Voice/i.test(obj.name);
                return (
                  <div
                    key={obj.id}
                    data-testid={`audio-object-row-${obj.id}`}
                    className={`p-2 rounded-lg border flex items-center gap-2 transition-colors ${
                      isObjSelected
                        ? 'bg-emerald-100/70 border-emerald-400'
                        : 'bg-white border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleObjectAudioPreview(obj)}
                      aria-label={isObjPlaying ? `Jeda ${obj.name}` : `Putar ${obj.name}`}
                      className="w-6 h-6 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shrink-0"
                    >
                      {isObjPlaying ? (
                        <Pause className="w-3 h-3" />
                      ) : (
                        <Play className="w-3 h-3 ml-0.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectAudioObject?.(obj.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-1">
                        <span
                          className={`px-1 rounded text-[9px] font-bold uppercase shrink-0 ${
                            isAi
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-teal-100 text-teal-800'
                          }`}
                        >
                          {isAi ? 'AI' : 'File'}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-800 truncate">
                          {obj.name}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                        Mulai {obj.startTime.toFixed(1)}s ·{' '}
                        {formatAudioDuration(obj.audioDurationSeconds ?? obj.duration)}
                      </div>
                    </button>
                    {onUpdateAudioObject && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateAudioObject(obj.id, { audioMuted: !obj.audioMuted })
                        }
                        aria-label={obj.audioMuted ? `Aktifkan ${obj.name}` : `Bisukan ${obj.name}`}
                        className={`p-1 rounded ${
                          obj.audioMuted
                            ? 'text-red-600 bg-red-50'
                            : 'text-slate-400 hover:text-slate-700'
                        }`}
                      >
                        {obj.audioMuted ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                    {onDeleteAudioObject && (
                      <button
                        type="button"
                        onClick={() => onDeleteAudioObject(obj.id)}
                        aria-label={`Hapus objek audio ${obj.name}`}
                        className="p-1 rounded text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {audio && safeSrc ? (
        <div className="divide-y divide-slate-200 text-xs">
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

          {/* Active Audio Player Strip */}
          <div className="px-4 py-3.5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleTogglePreviewPlay}
                aria-label={isPlayingPreview ? 'Jeda pratinjau audio' : 'Putar pratinjau audio'}
                className="w-8 h-8 rounded-full bg-[#0078B8] hover:bg-[#0369A1] text-white flex items-center justify-center shrink-0 transition-colors"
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
                <div className="text-[11px] font-mono text-slate-500 tabular-nums mt-0.5">
                  {audio.durationSeconds ? formatAudioDuration(audio.durationSeconds) : 'Siap diputar'}
                  {audio.autostart ? ' · Autostart' : ' · Manual'}
                </div>
              </div>
            </div>

            {/* Playback Progress Bar */}
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0078B8] transition-all duration-150"
                style={{ width: `${Math.min(100, Math.max(0, previewProgress))}%` }}
              />
            </div>
          </div>

          {/* Volume & Playback Behavior */}
          <div className="px-4 py-3.5 space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-600">Volume Audio</span>
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  {audio.muted ? '0% (Bisu)' : `${volumePercent}%`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeAudio({ ...audio, muted: !audio.muted })}
                  aria-label={audio.muted ? 'Aktifkan suara audio slide' : 'Bisukan audio slide'}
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
                  aria-label="Volume audio slide"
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
                  className="flex-1 accent-[#0078B8] cursor-pointer h-1.5"
                />
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer">
                <span className="flex items-center gap-2 text-xs text-slate-700">
                  <Zap className="w-3.5 h-3.5 text-slate-400" />
                  <span>Autostart saat slide dibuka</span>
                </span>
                <input
                  type="checkbox"
                  checked={audio.autostart}
                  onChange={(e) => onChangeAudio({ ...audio, autostart: e.target.checked })}
                  className="accent-[#0078B8] w-3.5 h-3.5"
                />
              </label>

              <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer">
                <span className="flex items-center gap-2 text-xs text-slate-700">
                  <Repeat className="w-3.5 h-3.5 text-slate-400" />
                  <span>Putar berulang (Loop)</span>
                </span>
                <input
                  type="checkbox"
                  checked={audio.loop}
                  onChange={(e) => onChangeAudio({ ...audio, loop: e.target.checked })}
                  className="accent-[#0078B8] w-3.5 h-3.5"
                />
              </label>

              {isMusicTarget && (
                <>
                  <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer">
                    <span className="flex items-center gap-2 text-xs text-slate-700">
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
                  <div className="flex items-center gap-1 pt-1">
                    <span className="text-[10px] text-slate-500 mr-1">Preset:</span>
                    {[
                      { label: '15% Halus', val: 0.15 },
                      { label: '25% Ideal', val: 0.25 },
                      { label: '40% Jelas', val: 0.4 },
                    ].map((preset) => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() =>
                          onChangeAudio({ ...audio, muted: false, volume: preset.val })
                        }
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
                </>
              )}
            </div>
          </div>

          {/* Direct Audio Waveform, Trim, Fade-In/Fade-Out & Split Clip Editor */}
          <div className="px-4 py-3.5 space-y-2.5 bg-slate-50/40">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5">
                <Scissors className="w-3.5 h-3.5 text-emerald-600" />
                <span>Waveform, Potong &amp; Fade</span>
              </span>
              {((audio.startTime ?? 0) > 0 ||
                (audio.trimStart ?? 0) > 0 ||
                (audio.fadeInSec ?? 0) > 0 ||
                (audio.fadeOutSec ?? 0) > 0 ||
                (audio.trimEnd !== undefined &&
                  audio.durationSeconds !== undefined &&
                  audio.trimEnd < audio.durationSeconds - 0.1)) && (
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
                  className="text-[11px] text-amber-700 hover:underline flex items-center gap-1 font-medium"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Real Decoded Waveform Visualizer with Trim Mask & Split Cursor */}
            {waveformPeaks.length > 0 && (() => {
              const totalDur = Math.max(0.5, audio.durationSeconds ?? 5);
              const trimS = Math.max(0, audio.trimStart ?? 0);
              const trimE = Math.min(totalDur, audio.trimEnd ?? totalDur);
              const leftPct = (trimS / totalDur) * 100;
              const rightPct = (trimE / totalDur) * 100;
              const splitPct = Math.max(leftPct, Math.min(rightPct, (splitAtSec / totalDur) * 100));
              return (
                <div
                  className="relative h-14 rounded-lg border border-slate-200 bg-slate-900 px-1.5 py-2 flex items-center gap-[2px] overflow-hidden cursor-crosshair select-none"
                  title="Klik pada gelombang untuk memilih titik belah (split) atau preview"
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
                        className="flex-1 rounded-full transition-colors"
                        style={{
                          height: `${Math.max(14, Math.round(pk * 100))}%`,
                          backgroundColor: inTrim ? '#34D399' : '#334155',
                        }}
                      />
                    );
                  })}
                  {/* Shaded trimmed-out areas */}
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
                  {/* Split cursor indicator */}
                  <div
                    className="absolute inset-y-0 w-0.5 bg-sky-400 pointer-events-none"
                    style={{ left: `${splitPct}%` }}
                  />
                </div>
              );
            })()}

            <div className="grid grid-cols-3 gap-1.5">
              <label className="space-y-1">
                <span className="text-[10px] text-slate-500 block">Mulai (dtk)</span>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  aria-label="Waktu mulai audio di timeline"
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
                  className="w-full h-7 px-1.5 rounded border border-slate-200 bg-white font-mono text-[11px] text-slate-800"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-slate-500 block">Potong Awal</span>
                <input
                  type="number"
                  min={0}
                  max={Math.max(0, (audio.trimEnd ?? audio.durationSeconds ?? 10) - 0.4)}
                  step={0.1}
                  aria-label="Potong awal audio"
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
              <label className="space-y-1">
                <span className="text-[10px] text-slate-500 block">Potong Akhir</span>
                <input
                  type="number"
                  min={(audio.trimStart ?? 0) + 0.4}
                  max={audio.durationSeconds ?? 60}
                  step={0.1}
                  aria-label="Potong akhir audio"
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

            {/* Fade-In / Fade-Out Controls */}
            <div className="grid grid-cols-2 gap-1.5">
              <label className="space-y-1">
                <span className="text-[10px] text-slate-500 block">Fade-In (dtk)</span>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step={0.1}
                  aria-label="Durasi fade-in audio"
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
              <label className="space-y-1">
                <span className="text-[10px] text-slate-500 block">Fade-Out (dtk)</span>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step={0.1}
                  aria-label="Durasi fade-out audio"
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

            {/* Split Clip Action (Belah Klip) */}
            {onAddAudioObject && (
              <div className="flex items-center gap-1.5 pt-1">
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
              </div>
            )}
          </div>

          {/* Closed Captions (CC) Subtitle Editor — Voice-Synced with Tempo Nudge */}
          <div className="px-3 py-2.5 space-y-2">
            <input
              ref={vttInputRef}
              type="file"
              accept=".vtt,.srt,text/vtt"
              onChange={handleImportVtt}
              className="hidden"
              aria-label="Impor file subtitle VTT atau SRT"
            />
            <div className="flex items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={() => setShowCaptionsEditor((v) => !v)}
                className="flex items-center gap-1 text-[11px] font-semibold text-slate-800 hover:text-[#0078B8] transition-colors min-w-0"
              >
                <Subtitles className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Subtitle / CC</span>
                <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                  ({audio.captions?.length ?? 0})
                </span>
              </button>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={isGeneratingCaptions}
                  onClick={handleGenerateVoiceSyncedCaptions}
                  title="Analisis gelombang suara AI/audio & sinkronkan tempo subtitle secara akurat"
                  className="px-1.5 py-0.5 rounded border border-sky-200 bg-sky-50 hover:bg-sky-100 disabled:opacity-50 text-[#0078B8] text-[10px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap"
                >
                  {isGeneratingCaptions ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>{isGeneratingCaptions ? 'Sinkron...' : 'Sync Suara'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => vttInputRef.current?.click()}
                  className="px-1.5 py-0.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[10px] font-medium transition-colors"
                >
                  .VTT
                </button>
              </div>
            </div>

            {audio.captions && audio.captions.length > 0 && (
              <div className="flex items-center justify-between gap-1.5 px-2 py-1 rounded bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500">Geser Tempo CC</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateCaptions(shiftCaptionCuesByOffset(audio.captions ?? [], -0.2))}
                    title="Majukan semua subtitle 0.2 detik lebih cepat"
                    className="px-1.5 py-0.5 rounded border border-slate-200 bg-white hover:bg-slate-100 text-[10px] font-mono text-slate-700"
                  >
                    −0.2s
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCaptions(shiftCaptionCuesByOffset(audio.captions ?? [], 0.2))}
                    title="Mundurkan semua subtitle 0.2 detik lebih lambat"
                    className="px-1.5 py-0.5 rounded border border-slate-200 bg-white hover:bg-slate-100 text-[10px] font-mono text-slate-700"
                  >
                    +0.2s
                  </button>
                </div>
              </div>
            )}

            {/* Subtitle Visual Theme Picker (Non-Glassmorphism Default) */}
            {(() => {
              const currentVisualId = audio.captionStyle ?? DEFAULT_CAPTION_VISUAL_STYLE;
              const currentVisualOpt =
                CAPTION_VISUAL_STYLE_OPTIONS.find((opt) => opt.id === currentVisualId) ??
                CAPTION_VISUAL_STYLE_OPTIONS[0];
              return (
                <div className="space-y-1.5">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-slate-500">
                      Gaya Tampilan Subtitle
                    </span>
                    <select
                      aria-label="Pilih gaya tampilan subtitle"
                      value={currentVisualId}
                      onChange={(e) =>
                        onChangeAudio({
                          ...audio,
                          captionStyle: e.target.value as CaptionVisualStyle,
                        })
                      }
                      className="w-full h-8 px-2 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
                    >
                      {CAPTION_VISUAL_STYLE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-md bg-slate-100/90 border border-slate-200">
                    <span className="text-[10.5px] text-slate-600 leading-tight">
                      {currentVisualOpt.description}
                    </span>
                    <span
                      className="shrink-0 px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        background:
                          currentVisualOpt.previewBg === 'transparent'
                            ? '#334155'
                            : currentVisualOpt.previewBg,
                        color: currentVisualOpt.previewText,
                        border: `1px solid ${currentVisualOpt.previewBorder}`,
                        borderLeft:
                          currentVisualOpt.id === 'accent-strip'
                            ? `3px solid ${currentVisualOpt.previewBorder}`
                            : `1px solid ${currentVisualOpt.previewBorder}`,
                        borderRadius:
                          currentVisualOpt.id === 'glass'
                            ? '9999px'
                            : currentVisualOpt.id === 'broadcast-classic'
                            ? '3px'
                            : '6px',
                      }}
                    >
                      Cc Contoh
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Subtitle Animation Style Picker */}
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-slate-500">
                Efek Animasi Subtitle
              </span>
              <select
                aria-label="Pilih efek animasi subtitle"
                value={audio.captionAnimation ?? 'karaoke-pop'}
                onChange={(e) =>
                  onChangeAudio({
                    ...audio,
                    captionAnimation: e.target.value as CaptionAnimationStyle,
                  })
                }
                className="w-full h-8 px-2 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
              >
                {CAPTION_ANIMATION_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label} — {opt.description}
                  </option>
                ))}
              </select>
            </label>

            {(!audio.captions || audio.captions.length === 0) && !showCaptionsEditor && (
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Subtitle tidak dipasang otomatis. Klik <strong className="text-slate-700">Sync Suara → CC</strong> untuk menyinkronkan subtitle merata sesuai audio.
              </p>
            )}

            {showCaptionsEditor && (
              <div className="space-y-2 max-h-52 overflow-y-auto pt-1">
                {(audio.captions ?? []).map((cue, idx) => (
                  <div
                    key={cue.id}
                    className="p-2 rounded-md bg-slate-50/70 border border-slate-200 space-y-1.5"
                  >
                    <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        aria-label={`Mulai CC ${idx + 1}`}
                        value={cue.startSec}
                        onChange={(e) => {
                          const next = [...(audio.captions ?? [])];
                          next[idx] = { ...cue, startSec: Math.max(0, Number(e.target.value)) };
                          updateCaptions(next);
                        }}
                        className="w-13 px-1.5 py-0.5 rounded border border-slate-200 bg-white text-slate-800"
                      />
                      <span className="text-slate-400">–</span>
                      <input
                        type="number"
                        step="0.5"
                        min={0.5}
                        aria-label={`Selesai CC ${idx + 1}`}
                        value={cue.endSec}
                        onChange={(e) => {
                          const next = [...(audio.captions ?? [])];
                          next[idx] = { ...cue, endSec: Math.max(0.5, Number(e.target.value)) };
                          updateCaptions(next);
                        }}
                        className="w-13 px-1.5 py-0.5 rounded border border-slate-200 bg-white text-slate-800"
                      />
                      <span className="text-slate-400">dtk</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCaptions((audio.captions ?? []).filter((c) => c.id !== cue.id))
                        }
                        aria-label={`Hapus baris CC ${idx + 1}`}
                        className="ml-auto text-slate-400 hover:text-red-600 p-0.5"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={cue.text}
                      onChange={(e) => {
                        const next = [...(audio.captions ?? [])];
                        next[idx] = { ...cue, text: e.target.value };
                        updateCaptions(next);
                      }}
                      placeholder="Teks subtitle..."
                      className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const list = audio.captions ?? [];
                    const lastEnd = list.length > 0 ? list[list.length - 1].endSec : 0;
                    updateCaptions([
                      ...list,
                      {
                        id: `cc-${Date.now().toString(36)}`,
                        startSec: lastEnd,
                        endSec: Number((lastEnd + 2.5).toFixed(1)),
                        text: 'Teks subtitle baru...',
                      },
                    ]);
                  }}
                  className="w-full py-1.5 rounded-md border border-dashed border-slate-300 text-slate-600 hover:border-[#0078B8] hover:text-[#0078B8] text-[11px] font-medium flex items-center justify-center gap-1 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>Tambah Baris Subtitle</span>
                </button>
              </div>
            )}
          </div>

          {/* Replace or Stack Additional AI Voice Below Existing Audio */}
          <div className="px-4 py-3.5 space-y-3">
            {onAddAudioObject && !isMusicTarget && (
              <button
                type="button"
                data-testid="add-another-ai-voice-btn"
                onClick={() => {
                  setTargetMode('object');
                  setShowTtsPanel(true);
                  window.requestAnimationFrame(() => {
                    ttsTextareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    ttsTextareaRef.current?.focus();
                  });
                }}
                className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11.5px] font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Suara AI Lagi di Bawah (Multi-Suara)</span>
              </button>
            )}

            {isMusicTarget && (
              <div className="space-y-2">
                <button
                  type="button"
                  data-testid="toggle-music-gallery-btn"
                  onClick={() => setShowMusicGalleryWhenActive((v) => !v)}
                  className="w-full py-2 px-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-[11.5px] font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                >
                  <Music className="w-3.5 h-3.5" />
                  <span>
                    {showMusicGalleryWhenActive
                      ? 'Tutup Galeri Musik Pembelajaran'
                      : `Pilih dari Galeri Musik (${LEARNING_MUSIC_GALLERY.length} Trek)`}
                  </span>
                </button>
                {showMusicGalleryWhenActive && (
                  <div
                    data-testid="learning-music-gallery"
                    className="rounded-lg border border-violet-200 bg-violet-50/40 p-2.5 space-y-2"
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
                    <div className="max-h-[250px] overflow-y-auto space-y-1.5 pr-0.5">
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
                              title={isPreviewing ? 'Hentikan preview' : 'Dengarkan preview'}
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
                              <div className="text-[10px] text-slate-500 truncate">
                                {track.subtitle}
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
              </div>
            )}

            <div className="text-[11px] font-medium text-slate-500">
              {targetMode === 'object' && onAddAudioObject
                ? 'Tambah Suara Baru di Bawah Track Utama (Timpa di Timeline)'
                : isMusicTarget
                ? 'Atau Ganti dari File Lokal'
                : 'Ganti / Tambah Sumber Audio'}
            </div>
            <div className={`grid ${isMusicTarget ? 'grid-cols-1' : 'grid-cols-3'} gap-1.5`}>
              {!isMusicTarget && (
                <button
                  type="button"
                  onClick={() => setShowTtsPanel((v) => !v)}
                  className={`flex items-center justify-center gap-1 h-8 rounded-md border text-[11px] font-medium transition-colors ${
                    showTtsPanel
                      ? 'bg-sky-50 border-[#0078B8] text-[#0078B8]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>AI Voice</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-1 h-8 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-slate-500" />
                <span>{isMusicTarget ? 'Unggah File MP3 / WAV Sendiri' : 'File'}</span>
              </button>
              {!isMusicTarget && (
                <button
                  type="button"
                  onClick={handleToggleRecording}
                  className={`flex items-center justify-center gap-1 h-8 rounded-md border text-[11px] font-medium transition-colors ${
                    isRecording
                      ? 'bg-red-600 border-red-700 text-white'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span className="font-mono tabular-nums">{recordSeconds}s</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-red-500" />
                      <span>Rekam</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {showTtsPanel && !isMusicTarget && (
              <div className="pt-3 border-t border-slate-100">{renderTtsForm()}</div>
            )}
          </div>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 text-xs">
          {/* Built-in 15-Track Learning Music Gallery when configuring Course / Scene Background Music */}
          {isMusicTarget && (
            <div className="px-4 py-3.5 space-y-3 bg-violet-50/40">
              <div>
                <div className="text-xs font-bold text-violet-950 flex items-center justify-between gap-1.5">
                  <span className="flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-violet-600" />
                    <span>Galeri Musik Pembelajaran ({LEARNING_MUSIC_GALLERY.length} Trek)</span>
                  </span>
                  <span className="text-[10px] font-semibold text-violet-700">
                    Siap Pakai & Offline
                  </span>
                </div>
                <p className="text-[10.5px] text-violet-900/80 leading-snug mt-0.5">
                  Klik tombol Putar untuk preview suara musiknya, lalu klik <strong>Pakai</strong>. Otomatis Loop, volume 25%, dan meredup saat narasi berbicara.
                </p>
              </div>

              {/* Category Filter Chips */}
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

              {/* Scrollable 15-Track Gallery List with Live Preview */}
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
                        title={isPreviewing ? 'Hentikan preview' : 'Putar preview musik'}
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
                          {isPreviewing && (
                            <span className="text-[9.5px] font-semibold text-violet-700 shrink-0">
                              Diputar...
                            </span>
                          )}
                        </div>
                        <div className="text-[9.5px] font-semibold text-violet-700 truncate mt-0.5">
                          {track.useCase} · {track.bpm} BPM
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {track.subtitle}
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

              {/* Upload Own File or Optional Online Link */}
              <div className="pt-2 border-t border-violet-200/70 space-y-2">
                <div className="text-[10.5px] font-semibold text-slate-600">
                  Atau Gunakan Musik Sendiri
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="upload-bg-music-btn"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-md bg-white border border-violet-300 hover:bg-violet-50 text-violet-900 text-[11px] font-semibold transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5 text-violet-600" />
                    <span>Unggah File MP3</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUrlInput((v) => !v)}
                    className="flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium transition-colors"
                  >
                    <Link2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Link URL (Opsional)</span>
                  </button>
                </div>
                {showUrlInput && (
                  <div className="space-y-1.5 pt-0.5">
                    <p className="text-[10px] text-slate-500 leading-snug">
                      Opsional: tempel tautan langsung ke file audio online (.mp3 / .wav) jika musik Anda tersimpan di server web.
                    </p>
                    <form onSubmit={handleApplyUrl} className="flex gap-1.5">
                      <input
                        type="url"
                        value={urlDraft}
                        onChange={(e) => setUrlDraft(e.target.value)}
                        placeholder="https://contoh.com/musik-latar.mp3"
                        className="flex-1 min-w-0 h-8 px-2.5 rounded-md border border-violet-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-violet-600"
                      />
                      <button
                        type="submit"
                        className="px-3 h-8 rounded-md bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold shrink-0 transition-colors"
                      >
                        Pasang
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* AI Voice Generator Section (for Slide / Layer narration) */}
          {!isMusicTarget && <div className="px-4 py-3.5">{renderTtsForm()}</div>}

          {/* Alternative Audio Sources */}
          {!isMusicTarget && (
            <div className="px-4 py-3.5 space-y-3">
              <div className="text-[11px] font-medium text-slate-500">Atau Gunakan Sumber Lain</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 text-slate-500" />
                  <span>Unggah Audio</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleRecording}
                  className={`flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-md border text-xs font-medium transition-colors ${
                    isRecording
                      ? 'bg-red-600 border-red-700 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span className="font-mono tabular-nums">Stop {recordSeconds}s</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-red-500" />
                      <span>Rekam Mic</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] text-slate-500 flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>100 SFX ada di tab Properti</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowUrlInput((v) => !v)}
                  className="text-[11px] text-[#0078B8] hover:underline flex items-center gap-1 shrink-0 font-medium"
                >
                  <Link2 className="w-3 h-3" />
                  <span>URL Audio</span>
                </button>
              </div>

              {showUrlInput && (
                <form onSubmit={handleApplyUrl} className="flex gap-1.5">
                  <input
                    type="url"
                    value={urlDraft}
                    onChange={(e) => setUrlDraft(e.target.value)}
                    placeholder="https://.../narasi.mp3"
                    className="flex-1 min-w-0 h-8 px-2.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
                  />
                  <button
                    type="submit"
                    className="px-3 h-8 rounded-md bg-slate-800 hover:bg-slate-900 text-white text-xs font-medium shrink-0 transition-colors"
                  >
                    Pasang
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="mx-4 mb-3 p-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
          {errorMsg}
        </div>
      )}
    </div>
  );
};
