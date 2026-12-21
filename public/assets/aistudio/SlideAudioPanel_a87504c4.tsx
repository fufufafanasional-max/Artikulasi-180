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
} from 'lucide-react';
import {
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
} from '../utils/subtitleEngine';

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
}) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recTimerRef = useRef<number | null>(null);

  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewProgress, setPreviewProgress] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [showCaptionsEditor, setShowCaptionsEditor] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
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

  const handleGenerateAiVoice = async () => {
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
      const pitchTag = ttsPitch === 0 ? '' : ` ${ttsPitch > 0 ? `+${ttsPitch}` : ttsPitch}st`;
      const speedTag = ttsSpeed === 1 ? '' : ` ${ttsSpeed.toFixed(2)}x`;
      const targetDisplayLabel = /^(Scene|Slide)\b/i.test(slideLabel.trim())
        ? slideLabel.trim()
        : `Slide ${slideLabel}`;
      onChangeAudio({
        id: `aud-tts-${Date.now().toString(36)}`,
        name: `AI Voice (${ttsVoice}${speedTag}${pitchTag}) — ${targetDisplayLabel}.wav`,
        src: data.audioDataUrl,
        volume: audio ? clampVolume(audio.volume) : 0.9,
        autostart: true,
        loop: false,
        muted: false,
        durationSeconds: dur,
        startTime: 0,
        trimStart: 0,
        trimEnd: dur,
        transcript: captionCleanScript,
        captionAnimation: audio?.captionAnimation ?? 'karaoke-pop',
        captionStyle: audio?.captionStyle ?? DEFAULT_CAPTION_VISUAL_STYLE,
        captions: undefined,
      });
      setShowTtsPanel(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal membuat suara AI dari teks.'
      );
    } finally {
      setIsGeneratingTts(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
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
      onChangeAudio({
        id: `aud-${Date.now().toString(36)}`,
        name: file.name,
        src: dataUrl,
        volume: audio ? clampVolume(audio.volume) : 0.8,
        autostart: audio ? audio.autostart : true,
        loop: audio ? audio.loop : false,
        muted: false,
        durationSeconds: dur,
        captionAnimation: audio?.captionAnimation,
        captionStyle: audio?.captionStyle ?? DEFAULT_CAPTION_VISUAL_STYLE,
      });
    };
    reader.onerror = () => setErrorMsg('Gagal membaca file audio.');
    reader.readAsDataURL(file);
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

      if (safeSrc.startsWith('data:audio/')) {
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

        if (Array.isArray(data.cues) && data.cues.length > 0) {
          // Filter/shift cues relative to trimStart..trimEnd, then add startOffset
          const rawShifted = data.cues
            .map((c: { startSec?: number; endSec?: number; text?: string }) => {
              const s = Number(c.startSec ?? 0);
              const e = Number(c.endSec ?? s + 1.5);
              return {
                startSec: Math.max(0, s - trimStart),
                endSec: Math.max(0.2, Math.min(trimEnd - trimStart, e - trimStart)),
                text: String(c.text || '').trim(),
              };
            })
            .filter((c: { startSec: number; endSec: number; text: string }) => c.text && c.endSec > c.startSec + 0.15);

          finalCues = normalizeAndBalanceCaptionCues(
            rawShifted,
            Math.max(1, trimEnd - trimStart),
            startOffset
          );
        } else if (detectedTranscript) {
          const segments = await detectSpeechSegmentsFromAudioSrc(safeSrc, fullDur);
          const clippedSegments = segments
            .map((seg) => ({
              startSec: Math.max(0, seg.startSec - trimStart),
              endSec: Math.min(trimEnd - trimStart, seg.endSec - trimStart),
            }))
            .filter((seg) => seg.endSec > seg.startSec + 0.15);
          finalCues = alignTranscriptToSpeechSegments(
            detectedTranscript,
            Math.max(1, trimEnd - trimStart),
            clippedSegments,
            startOffset
          );
        }
      } else {
        if (!transcriptHint) {
          throw new Error(
            'Audio eksternal URL tidak dapat dianalisis langsung. Tulis teks narasi di kolom AI Voice atau Notes Slide terlebih dahulu.'
          );
        }
        const segments = await detectSpeechSegmentsFromAudioSrc(safeSrc, fullDur);
        finalCues = alignTranscriptToSpeechSegments(
          transcriptHint,
          Math.max(1, trimEnd - trimStart),
          segments,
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
    onChangeAudio({
      id: `aud-${Date.now().toString(36)}`,
      name: nameGuess,
      src: safe,
      volume: audio ? clampVolume(audio.volume) : 0.8,
      autostart: audio ? audio.autostart : true,
      loop: audio ? audio.loop : false,
      muted: false,
    });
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
          onChangeAudio({
            id: `aud-rec-${Date.now().toString(36)}`,
            name: `Narasi Slide ${slideLabel}.webm`,
            src: dataUrl,
            volume: audio ? clampVolume(audio.volume) : 0.9,
            autostart: true,
            loop: false,
            muted: false,
            durationSeconds: dur ?? Math.max(1, recordSeconds),
          });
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

        <button
          type="button"
          disabled={isGeneratingTts || ttsText.trim().length < 2}
          onClick={handleGenerateAiVoice}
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
              <span>Buat Suara AI (.WAV)</span>
            </>
          )}
        </button>
      </div>
    );
  };

  return (
    <div ref={sectionRef} className="bg-white">
      {/* Header Strip */}
      <div className="px-4 py-3 bg-slate-50/50 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-[#0078B8] shrink-0" />
            <span>Audio &amp; Narasi</span>
          </div>
          <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
            Slide {slideLabel}
          </div>
        </div>
        {audio && (
          <button
            type="button"
            onClick={() => onChangeAudio(undefined)}
            aria-label="Hapus audio slide"
            title="Hapus audio dari slide ini"
            className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Unggah file audio slide"
      />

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
            </div>
          </div>

          {/* Direct Audio Timing & Trim Editor */}
          <div className="px-4 py-3.5 space-y-2.5 bg-slate-50/40">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5">
                <Scissors className="w-3.5 h-3.5 text-emerald-600" />
                <span>Posisi &amp; Potong Audio</span>
              </span>
              {((audio.startTime ?? 0) > 0 ||
                (audio.trimStart ?? 0) > 0 ||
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
                    })
                  }
                  className="text-[11px] text-amber-700 hover:underline flex items-center gap-1 font-medium"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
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
            <p className="text-[10px] text-slate-400">
              Tip: Geser &amp; potong klip suara langsung pada gelombang hijau di Timeline.
            </p>
          </div>

          {/* Closed Captions (CC) Subtitle Editor — Voice-Synced Only On Demand */}
          <div className="px-4 py-3.5 space-y-2.5">
            <input
              ref={vttInputRef}
              type="file"
              accept=".vtt,.srt,text/vtt"
              onChange={handleImportVtt}
              className="hidden"
              aria-label="Impor file subtitle VTT atau SRT"
            />
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowCaptionsEditor((v) => !v)}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-[#0078B8] transition-colors"
              >
                <Subtitles className="w-3.5 h-3.5 text-slate-400" />
                <span>Subtitle / CC</span>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                  ({audio.captions?.length ?? 0})
                </span>
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isGeneratingCaptions}
                  onClick={handleGenerateVoiceSyncedCaptions}
                  title="Analisis suara audio dan buat subtitle merata dengan timing tepat"
                  className="px-2 py-0.5 rounded border border-sky-200 bg-sky-50 hover:bg-sky-100 disabled:opacity-50 text-[#0078B8] text-[11px] font-semibold flex items-center gap-1 transition-colors"
                >
                  {isGeneratingCaptions ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>{isGeneratingCaptions ? 'Sinkron...' : 'Sync Suara → CC'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => vttInputRef.current?.click()}
                  className="px-2 py-0.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium transition-colors"
                >
                  .VTT
                </button>
              </div>
            </div>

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

          {/* Replace Source Actions */}
          <div className="px-4 py-3.5 space-y-3">
            <div className="text-[11px] font-medium text-slate-500">Ganti Sumber Audio</div>
            <div className="grid grid-cols-3 gap-1.5">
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
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-1 h-8 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-slate-500" />
                <span>File</span>
              </button>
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
            </div>

            {showTtsPanel && (
              <div className="pt-3 border-t border-slate-100">{renderTtsForm()}</div>
            )}
          </div>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 text-xs">
          {/* AI Voice Generator Section */}
          <div className="px-4 py-3.5">{renderTtsForm()}</div>

          {/* Alternative Audio Sources */}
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
