import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileVideo,
  Film,
  ListChecks,
  Loader2,
  Plus,
  Sparkles,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { Slide, VideoAnalysisResult } from '../types/course';
import { formatApiErrorMessage, resolveApiUrl } from '../utils/apiBase';

interface VideoAnalyzerModalProps {
  targetSceneId: string;
  existingVideos?: Array<{ name: string; src: string; slideLabel: string }>;
  onInsertAnalyzedSlides: (slides: Slide[], courseTitle?: string) => void;
  onClose: () => void;
}

function parseTimestampToSec(ts: string): number {
  const parts = String(ts || '0:00')
    .trim()
    .split(':')
    .map((n) => Number(n) || 0);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

export const VideoAnalyzerModal: React.FC<VideoAnalyzerModalProps> = ({
  targetSceneId,
  existingVideos = [],
  onInsertAnalyzedSlides,
  onClose,
}) => {
  const [videoName, setVideoName] = useState<string>('');
  const [videoDataUrl, setVideoDataUrl] = useState<string>('');
  const [videoMime, setVideoMime] = useState<string>('video/mp4');
  const [videoSizeMb, setVideoSizeMb] = useState<number>(0);
  const [focusPrompt, setFocusPrompt] = useState<string>(
    'Ekstrak poin utama pembelajaran, tahapan prosedur penting, penanda waktu (timestamp), serta 2 soal kuis pilihan ganda.'
  );
  const [language, setLanguage] = useState<'Bahasa Indonesia' | 'English'>('Bahasa Indonesia');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingSample, setIsGeneratingSample] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<VideoAnalysisResult | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleFilePick = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setErrorMsg('Pilih berkas video berformat MP4, WebM, atau MOV.');
      return;
    }
    if (file.size > 24 * 1024 * 1024) {
      setErrorMsg('Ukuran video maksimal 24 MB agar analisis berjalan cepat dan stabil.');
      return;
    }
    setErrorMsg(null);
    setResult(null);
    setVideoName(file.name);
    setVideoMime(file.type || 'video/mp4');
    setVideoSizeMb(Number((file.size / (1024 * 1024)).toFixed(2)));

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setVideoDataUrl(reader.result);
      }
    };
    reader.onerror = () => setErrorMsg('Gagal membaca berkas video.');
    reader.readAsDataURL(file);
  };

  const handleGenerateSampleVideo = async () => {
    setIsGeneratingSample(true);
    setErrorMsg(null);
    setResult(null);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas tidak tersedia.');

      const stream = canvas.captureStream(15);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
        ? 'video/webm;codecs=vp8'
        : 'video/webm';
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 600_000 });
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      rec.start(100);
      const scenes = [
        { bg: '#0F172A', title: 'Langkah 1: Cek Postur Duduk', sub: 'Tinggi monitor sejajar mata (50–70 cm)' },
        { bg: '#064E3B', title: 'Langkah 2: Aturan Mata 20-20-20', sub: 'Istirahat 20 detik setiap 20 menit menatap layar' },
        { bg: '#1E3A8A', title: 'Langkah 3: Peregangan Mikro', sub: 'Gerakkan bahu & pergelangan tangan setiap 1 jam' },
      ];
      for (const sc of scenes) {
        ctx.fillStyle = sc.bg;
        ctx.fillRect(0, 0, 640, 360);
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(42, 68, 96, 6);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText(sc.title, 42, 130);
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '18px sans-serif';
        ctx.fillText(sc.sub, 42, 178);
        await new Promise((r) => setTimeout(r, 750));
      }

      const blob = await new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
        rec.stop();
      });

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setVideoDataUrl(reader.result);
          setVideoName('demo-ergonomi-k3.webm');
          setVideoMime('video/webm');
          setVideoSizeMb(Number((blob.size / (1024 * 1024)).toFixed(2)));
        }
      };
      reader.readAsDataURL(blob);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membuat video sampel.');
    } finally {
      setIsGeneratingSample(false);
    }
  };

  const handleAnalyze = async () => {
    if (!videoDataUrl) {
      setErrorMsg('Unggah video terlebih dahulu atau gunakan Video Sampel.');
      return;
    }
    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const res = await fetch(resolveApiUrl('/api/ai/analyze-video'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoDataUrl,
          mimeType: videoMime,
          focusPrompt,
          language,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(formatApiErrorMessage(res, data.error, 'Analisis Video AI'));
      }
      setResult(data as VideoAnalysisResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan analisis video.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleConvertToSlides = () => {
    if (!result) return;
    const uid = Date.now().toString(36);
    const created: Slide[] = [];

    // 1. Overview & Video Summary Slide
    created.push({
      id: `vid-slide-overview-${uid}`,
      sceneId: targetSceneId,
      numberLabel: 'V.1',
      title: result.title || 'Ringkasan Video Pembelajaran',
      layoutType: 'content',
      backgroundColor: '#FFFFFF',
      transition: 'fade',
      duration: 14,
      notes: result.narrationSummary || result.overview,
      layers: [
        {
          id: `vid-base-ov-${uid}`,
          name: 'Base Layer',
          kind: 'base',
          elements: [
            {
              id: `vid-h-${uid}`,
              type: 'heading',
              name: 'Judul Analisis Video',
              x: 48,
              y: 36,
              width: 864,
              height: 48,
              text: result.title || 'Ringkasan Video',
              textColor: '#0F172A',
              fontSize: 26,
              fontFamily: 'display',
              fontWeight: 'bold',
              startTime: 0,
              duration: 14,
              animation: { entrance: 'fly-top', durationMs: 460, delayMs: 0 },
            },
            {
              id: `vid-media-${uid}`,
              type: 'video',
              name: videoName || 'Video Sumber',
              x: 48,
              y: 102,
              width: 460,
              height: 264,
              src: videoDataUrl,
              borderRadius: 10,
              videoControls: true,
              videoAutoplay: false,
              videoLoop: false,
              videoMuted: false,
              startTime: 0.2,
              duration: 13.8,
              animation: { entrance: 'fade', durationMs: 480, delayMs: 0 },
            },
            {
              id: `vid-takeaways-${uid}`,
              type: 'callout',
              name: 'Poin Kunci Video',
              x: 532,
              y: 102,
              width: 380,
              height: 368,
              text:
                'Informasi Kunci Video:\n\n' +
                (result.keyTakeaways || []).map((k, i) => `${i + 1}. ${k}`).join('\n\n'),
              bgColor: '#F0F9FF',
              borderColor: '#0284C7',
              borderWidth: 2,
              textColor: '#0F172A',
              borderRadius: 12,
              fontSize: 13,
              lineHeight: 1.5,
              startTime: 0.5,
              duration: 13.5,
              animation: { entrance: 'fly-right', durationMs: 520, delayMs: 0 },
            },
            {
              id: `vid-ov-${uid}`,
              type: 'text',
              name: 'Ringkasan Video',
              x: 48,
              y: 382,
              width: 460,
              height: 92,
              text: result.overview,
              textColor: '#334155',
              fontSize: 13,
              lineHeight: 1.5,
              startTime: 0.7,
              duration: 13.3,
              animation: { entrance: 'float', durationMs: 480, delayMs: 0 },
            },
          ],
        },
      ],
      triggers: [],
    });

    // 2. Chapter breakdown slides
    (result.chapters || []).slice(0, 4).forEach((ch, idx) => {
      created.push({
        id: `vid-ch-${uid}-${idx}`,
        sceneId: targetSceneId,
        numberLabel: `V.${idx + 2}`,
        title: `${ch.startTime} · ${ch.title}`,
        layoutType: 'content',
        backgroundColor: '#F8FAFC',
        transition: 'push-left',
        duration: 12,
        notes: `${ch.title} (${ch.startTime}–${ch.endTime}): ${ch.summary}`,
        layers: [
          {
            id: `vid-base-ch-${uid}-${idx}`,
            name: 'Base Layer',
            kind: 'base',
            elements: [
              {
                id: `vid-ch-badge-${uid}-${idx}`,
                type: 'shape',
                shapeVariant: 'rounded-rect',
                name: 'Timestamp Bab',
                x: 56,
                y: 44,
                width: 170,
                height: 30,
                text: `TIMESTAMP ${ch.startTime} – ${ch.endTime}`,
                bgColor: '#0284C7',
                textColor: '#FFFFFF',
                borderRadius: 6,
                fontSize: 11,
                fontWeight: 'bold',
                textAlign: 'center',
                startTime: 0,
                duration: 12,
                animation: { entrance: 'fade', durationMs: 400, delayMs: 0 },
              },
              {
                id: `vid-ch-h-${uid}-${idx}`,
                type: 'heading',
                name: 'Judul Bab',
                x: 56,
                y: 88,
                width: 848,
                height: 54,
                text: ch.title,
                textColor: '#0F172A',
                fontSize: 28,
                fontFamily: 'display',
                fontWeight: 'bold',
                startTime: 0.2,
                duration: 11.8,
                animation: { entrance: 'fly-left', durationMs: 480, delayMs: 0 },
              },
              {
                id: `vid-ch-sum-${uid}-${idx}`,
                type: 'text',
                name: 'Ringkasan Bab',
                x: 56,
                y: 152,
                width: 848,
                height: 92,
                text: ch.summary,
                textColor: '#334155',
                fontSize: 15,
                lineHeight: 1.55,
                startTime: 0.5,
                duration: 11.5,
                animation: { entrance: 'float', durationMs: 480, delayMs: 0 },
              },
              {
                id: `vid-ch-pts-${uid}-${idx}`,
                type: 'callout',
                name: 'Poin Utama Bab',
                x: 56,
                y: 256,
                width: 848,
                height: 220,
                text:
                  'Poin Penting:\n\n' +
                  (ch.keyPoints || []).map((p) => `• ${p}`).join('\n'),
                bgColor: '#FFFFFF',
                borderColor: '#0EA5E9',
                borderWidth: 2,
                textColor: '#0F172A',
                borderRadius: 12,
                fontSize: 14,
                lineHeight: 1.6,
                startTime: 0.8,
                duration: 11.2,
                animation: { entrance: 'fly-bottom', durationMs: 500, delayMs: 0 },
              },
            ],
          },
        ],
        triggers: [],
      });
    });

    // 3. Quiz slides from analyzed video
    (result.suggestedQuiz || []).slice(0, 3).forEach((q, qi) => {
      if (!q.question || !Array.isArray(q.options) || q.options.length < 2) return;
      created.push({
        id: `vid-quiz-${uid}-${qi}`,
        sceneId: targetSceneId,
        numberLabel: `VQ.${qi + 1}`,
        title: `Kuis Video ${qi + 1}`,
        layoutType: 'quiz',
        backgroundColor: '#F8FAFC',
        transition: 'uncover',
        duration: 10,
        notes: q.explanation || '',
        layers: [{ id: `vid-qbase-${uid}-${qi}`, name: 'Base Layer', kind: 'base', elements: [] }],
        triggers: [],
        quiz: {
          quizType: 'multiple-choice',
          question: q.question,
          instruction: 'Jawab berdasarkan informasi yang Anda pelajari dari video.',
          points: 25,
          attemptsAllowed: 2,
          shuffleOptions: false,
          options: q.options.map((opt, oi) => ({
            id: `vq-opt-${uid}-${qi}-${oi}`,
            text: opt.text,
            isCorrect: Boolean(opt.isCorrect),
          })),
          correctFeedback: q.explanation || 'Tepat sekali!',
          incorrectFeedback: q.explanation || 'Silakan tinjau kembali video pembelajaran.',
        },
      });
    });

    onInsertAnalyzedSlides(created, result.title);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Analisis Video AI ke Modul E-Learning"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-4"
    >
      <div className="glass-modal-card rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 glass-modal-header text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
              <Film className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base">
                Analisis Video AI — Ekstrak Materi &amp; Kuis Otomatis
              </h2>
              <p className="text-xs text-slate-400">
                Unggah video pelatihan (MP4/WebM) untuk mengekstrak poin kunci, bab ber-timestamp, dan soal evaluasi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Analisis Video"
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
          {/* Left Input Panel */}
          <div className="lg:col-span-5 border-r border-slate-200 bg-slate-50 p-4 overflow-y-auto space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              className="hidden"
              onChange={(e) => {
                handleFilePick(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFilePick(e.dataTransfer.files?.[0]);
              }}
              className="border-2 border-dashed border-slate-300 hover:border-sky-500 bg-white rounded-xl p-4 text-center transition-colors"
            >
              {videoDataUrl ? (
                <div className="space-y-2.5">
                  <video
                    ref={videoPreviewRef}
                    src={videoDataUrl}
                    controls
                    className="w-full aspect-video rounded-lg bg-slate-950 object-contain"
                  />
                  <div className="flex items-center justify-between text-xs text-slate-600 px-1">
                    <span className="font-semibold truncate max-w-[65%]">{videoName}</span>
                    <span className="font-mono text-slate-400">{videoSizeMb} MB</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-1.5 text-xs font-medium rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700"
                  >
                    Ganti Berkas Video
                  </button>
                </div>
              ) : (
                <div className="py-5 space-y-2.5">
                  <div className="w-11 h-11 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center mx-auto">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    Tarik &amp; lepas video MP4 / WebM di sini
                  </div>
                  <p className="text-xs text-slate-500">
                    Maksimal 24 MB · Mendukung video pelatihan, rekaman layar, atau presentasi
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold"
                    >
                      Pilih File Video
                    </button>
                    <button
                      type="button"
                      disabled={isGeneratingSample}
                      onClick={handleGenerateSampleVideo}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      {isGeneratingSample ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FileVideo className="w-3.5 h-3.5 text-sky-600" />
                      )}
                      Buat Video Sampel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {existingVideos.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Atau Pilih Video dari Slide Kursus
                </div>
                <div className="space-y-1">
                  {existingVideos.map((v, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setVideoName(v.name);
                        setVideoDataUrl(v.src);
                        setVideoMime('video/mp4');
                        setResult(null);
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-sky-400 text-left text-xs flex items-center justify-between"
                    >
                      <span className="font-medium text-slate-800 truncate">{v.name}</span>
                      <span className="text-[11px] text-slate-400 shrink-0 ml-2">Slide {v.slideLabel}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Instruksi Fokus Analisis
              </label>
              <textarea
                rows={3}
                value={focusPrompt}
                onChange={(e) => setFocusPrompt(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                placeholder="Misal: Fokus pada langkah SOP keselamatan dan buat 2 pertanyaan evaluasi..."
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="text-xs font-semibold text-slate-700">Bahasa Output</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'Bahasa Indonesia' | 'English')}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
              >
                <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                <option value="English">English</option>
              </select>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              disabled={isAnalyzing || !videoDataUrl}
              onClick={handleAnalyze}
              className="w-full py-2.5 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menganalisis Video secara Mendalam...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analisis Video Sekarang
                </>
              )}
            </button>
          </div>

          {/* Right Analysis Output Panel */}
          <div className="lg:col-span-7 p-5 overflow-y-auto bg-white">
            {!result && !isAnalyzing && (
              <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12 text-slate-500">
                <div className="w-14 h-14 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center mb-3">
                  <Wand2 className="w-7 h-7 text-sky-600" />
                </div>
                <h3 className="font-display font-bold text-base text-slate-800">
                  Ubah Video Menjadi Modul Interaktif dalam Hitungan Detik
                </h3>
                <p className="text-xs text-slate-500 max-w-md mt-1.5 leading-relaxed">
                  Setelah Anda mengunggah video dan menekan <strong>Analisis Video Sekarang</strong>, sistem akan mengekstrak ringkasan materi, daftar informasi kunci, segmen bab berpenanda waktu, serta soal kuis yang siap disisipkan ke kanvas kursus.
                </p>
              </div>
            )}

            {isAnalyzing && (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
                <Loader2 className="w-9 h-9 text-sky-600 animate-spin" />
                <div className="font-display font-bold text-sm text-slate-800">
                  Memproses frame visual &amp; informasi kunci video...
                </div>
                <p className="text-xs text-slate-500 max-w-sm">
                  Menyusun bab ber-timestamp, rangkuman narasi, dan pertanyaan evaluasi interaktif.
                </p>
              </div>
            )}

            {result && !isAnalyzing && (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-sky-50/80 border border-sky-200">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                        Hasil Ekstraksi Informasi Video
                      </div>
                      <h3 className="font-display font-bold text-lg text-slate-900 mt-0.5">
                        {result.title}
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-white border border-sky-200 text-[11px] font-mono font-semibold text-sky-800 shrink-0">
                      {result.estimatedDuration || 'Video'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 mt-2 leading-relaxed">{result.overview}</p>
                  <div className="text-[11px] text-slate-500 mt-2">
                    Target Audiens: <strong className="text-slate-700">{result.targetAudience}</strong>
                  </div>
                </div>

                {/* Key Takeaways */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Informasi Kunci ({result.keyTakeaways?.length || 0})
                  </h4>
                  <ul className="space-y-1.5">
                    {(result.keyTakeaways || []).map((pt, i) => (
                      <li
                        key={i}
                        className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 flex items-start gap-2"
                      >
                        <span className="font-mono font-bold text-sky-700 shrink-0">0{i + 1}</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Timestamped Chapters */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-sky-600" />
                    Segmen Bab &amp; Timestamp ({result.chapters?.length || 0})
                  </h4>
                  <div className="space-y-2">
                    {(result.chapters || []).map((ch, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-slate-200 hover:border-sky-300 bg-white transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">{ch.title}</span>
                          <button
                            type="button"
                            onClick={() => {
                              if (videoPreviewRef.current) {
                                videoPreviewRef.current.currentTime = parseTimestampToSec(ch.startTime);
                                void videoPreviewRef.current.play().catch(() => {});
                              }
                            }}
                            className="px-2 py-0.5 rounded bg-sky-50 hover:bg-sky-100 text-sky-700 font-mono text-[11px] font-semibold shrink-0"
                          >
                            {ch.startTime} – {ch.endTime}
                          </button>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">{ch.summary}</p>
                        {ch.keyPoints && ch.keyPoints.length > 0 && (
                          <ul className="mt-1.5 space-y-0.5 text-[11px] text-slate-500 list-disc pl-4">
                            {ch.keyPoints.map((kp, ki) => (
                              <li key={ki}>{kp}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Suggested Quiz */}
                {result.suggestedQuiz && result.suggestedQuiz.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 flex items-center gap-1.5">
                      <ListChecks className="w-4 h-4 text-violet-600" />
                      Usulan Kuis Evaluasi ({result.suggestedQuiz.length})
                    </h4>
                    <div className="space-y-2">
                      {result.suggestedQuiz.map((q, qi) => (
                        <div
                          key={qi}
                          className="p-3 rounded-lg border border-violet-200 bg-violet-50/40 text-xs space-y-1.5"
                        >
                          <div className="font-semibold text-slate-900">
                            {qi + 1}. {q.question}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                            {q.options.map((o, oi) => (
                              <div
                                key={oi}
                                className={`px-2 py-1 rounded border text-[11px] ${
                                  o.isCorrect
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                                    : 'bg-white border-slate-200 text-slate-600'
                                }`}
                              >
                                {o.isCorrect ? '✓ ' : '• '}
                                {o.text}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500">
            {result
              ? `Siap menghasilkan ${1 + (result.chapters?.length || 0) + (result.suggestedQuiz?.length || 0)} slide interaktif ke kursus aktif.`
              : 'Unggah video untuk memulai ekstraksi informasi kunci otomatis.'}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Tutup
            </button>
            <button
              type="button"
              disabled={!result}
              onClick={handleConvertToSlides}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Sisipkan ke Kursus (Slide + Kuis)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
