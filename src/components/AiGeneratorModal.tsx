import React, { useState } from 'react';
import { X, Sparkles, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { AnimationType, Slide } from '../types/course';
import { formatApiErrorMessage, resolveApiUrl } from '../utils/apiBase';

interface AiGeneratorModalProps {
  targetSceneId: string;
  onClose: () => void;
  onInsertGeneratedSlides: (
    slides: Slide[],
    courseMeta?: { title: string; subtitle: string }
  ) => void;
}

interface GeneratedSlideDto {
  title: string;
  layoutType: string;
  summary: string;
  keyPoints: string[];
  calloutTip?: string;
  animation?: string;
  notes: string;
  quiz?: {
    question: string;
    points?: number;
    options?: { text: string; isCorrect: boolean }[];
    correctFeedback?: string;
    incorrectFeedback?: string;
  };
}

const VALID_ANIMS: AnimationType[] = ['none', 'fade', 'fly-left', 'fly-bottom', 'zoom', 'float'];

export const AiGeneratorModal: React.FC<AiGeneratorModalProps> = ({
  targetSceneId,
  onClose,
  onInsertGeneratedSlides,
}) => {
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('Karyawan & Profesional');
  const [slideCount, setSlideCount] = useState(4);
  const [includeQuiz, setIncludeQuiz] = useState(true);
  const [language, setLanguage] = useState<'id' | 'en'>('id');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewResult, setPreviewResult] = useState<{
    courseTitle: string;
    courseSubtitle: string;
    slides: Slide[];
  } | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim().length < 3) {
      setErrorMsg('Masukkan topik materi minimal 3 karakter.');
      return;
    }
    setErrorMsg(null);
    setIsLoading(true);
    setPreviewResult(null);

    try {
      const res = await fetch(resolveApiUrl('/api/ai/generate-course'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          audience: audience.trim(),
          slideCount,
          includeQuiz,
          language,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(formatApiErrorMessage(res, data.error, 'Generator Materi AI'));
      }

      const rawSlides: GeneratedSlideDto[] = Array.isArray(data.slides) ? data.slides : [];
      if (rawSlides.length === 0) {
        throw new Error('AI tidak menghasilkan slide. Coba perjelas topik Anda.');
      }

      const nowId = Date.now().toString(36);
      const converted: Slide[] = rawSlides.map((dto, idx) => {
        const anim: AnimationType = VALID_ANIMS.includes(dto.animation as AnimationType)
          ? (dto.animation as AnimationType)
          : 'fly-left';
        const isQuiz = dto.layoutType === 'quiz' && dto.quiz && Array.isArray(dto.quiz.options) && dto.quiz.options.length >= 2;
        const slideId = `ai-slide-${nowId}-${idx}`;

        if (isQuiz && dto.quiz) {
          return {
            id: slideId,
            sceneId: targetSceneId,
            numberLabel: `AI.${idx + 1}`,
            title: dto.title || `Kuis AI ${idx + 1}`,
            layoutType: 'quiz',
            backgroundColor: '#F8FAFC',
            duration: 10,
            notes: dto.notes || '',
            layers: [
              {
                id: `ai-base-${nowId}-${idx}`,
                name: 'Base Layer',
                kind: 'base',
                elements: [],
              },
            ],
            triggers: [],
            quiz: {
              quizType: 'multiple-choice',
              question: dto.quiz.question,
              instruction: 'Pilih satu jawaban paling tepat lalu klik Kirim Jawaban.',
              points: dto.quiz.points ?? 25,
              attemptsAllowed: 1,
              shuffleOptions: false,
              options: dto.quiz.options!.map((o, oi) => ({
                id: `ai-opt-${nowId}-${idx}-${oi}`,
                text: o.text,
                isCorrect: Boolean(o.isCorrect),
              })),
              correctFeedback: dto.quiz.correctFeedback || 'Benar! Pemahaman Anda sangat baik.',
              incorrectFeedback: dto.quiz.incorrectFeedback || 'Belum tepat. Silakan ulas kembali materi sebelumnya.',
            },
          };
        }

        const pointsText = (dto.keyPoints || [])
          .slice(0, 4)
          .map((pt, pIdx) => `${pIdx + 1}. ${pt}`)
          .join('\n\n');

        return {
          id: slideId,
          sceneId: targetSceneId,
          numberLabel: `AI.${idx + 1}`,
          title: dto.title || `Slide Materi ${idx + 1}`,
          layoutType: dto.layoutType === 'scenario' ? 'scenario' : 'content',
          backgroundColor: idx === 0 ? '#0F172A' : '#FFFFFF',
          duration: 10,
          notes: dto.notes || '',
          layers: [
            {
              id: `ai-base-${nowId}-${idx}`,
              name: 'Base Layer',
              kind: 'base',
              elements: [
                {
                  id: `ai-title-${nowId}-${idx}`,
                  type: 'heading',
                  name: 'Judul Slide',
                  x: 52,
                  y: 44,
                  width: 856,
                  height: 62,
                  text: dto.title,
                  textColor: idx === 0 ? '#F8FAFC' : '#0F172A',
                  fontSize: 28,
                  fontWeight: 'bold',
                  textAlign: 'left',
                  startTime: 0,
                  duration: 10,
                  animation: { entrance: anim, durationMs: 480, delayMs: 0 },
                },
                {
                  id: `ai-summary-${nowId}-${idx}`,
                  type: 'text',
                  name: 'Ringkasan Materi',
                  x: 52,
                  y: 114,
                  width: 856,
                  height: 68,
                  text: dto.summary,
                  textColor: idx === 0 ? '#CBD5E1' : '#475569',
                  fontSize: 15,
                  fontWeight: 'normal',
                  textAlign: 'left',
                  startTime: 0.3,
                  duration: 9.7,
                  animation: { entrance: 'fade', durationMs: 450, delayMs: 120 },
                },
                {
                  id: `ai-points-${nowId}-${idx}`,
                  type: 'callout',
                  name: 'Poin Utama',
                  x: 52,
                  y: 196,
                  width: 540,
                  height: 290,
                  text: pointsText || dto.summary,
                  bgColor: idx === 0 ? '#1E293B' : '#F8FAFC',
                  textColor: idx === 0 ? '#F1F5F9' : '#1E293B',
                  borderColor: idx === 0 ? '#334155' : '#CBD5E1',
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 'normal',
                  textAlign: 'left',
                  startTime: 0.6,
                  duration: 9.4,
                  animation: { entrance: 'float', durationMs: 500, delayMs: 240 },
                },
                {
                  id: `ai-tip-${nowId}-${idx}`,
                  type: 'callout',
                  name: 'Catatan Interaktif',
                  x: 616,
                  y: 196,
                  width: 292,
                  height: 214,
                  text: `Tips Praktis:\n\n${dto.calloutTip || 'Terapkan poin kunci ini dalam simulasi kerja harian Anda.'}`,
                  bgColor: '#EFF6FF',
                  textColor: '#0F172A',
                  borderColor: '#0284C7',
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 'medium',
                  textAlign: 'left',
                  startTime: 0.9,
                  duration: 9.1,
                  animation: { entrance: 'zoom', durationMs: 450, delayMs: 360 },
                },
                {
                  id: `ai-next-${nowId}-${idx}`,
                  type: 'button',
                  name: 'Tombol Lanjut',
                  x: 616,
                  y: 432,
                  width: 292,
                  height: 48,
                  text: 'Lanjut ke Slide Berikutnya',
                  bgColor: '#0284C7',
                  textColor: '#FFFFFF',
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 'semibold',
                  textAlign: 'center',
                  startTime: 1.2,
                  duration: 8.8,
                  animation: { entrance: 'fade', durationMs: 400, delayMs: 440 },
                },
              ],
            },
          ],
          triggers: [
            {
              id: `ai-trg-${nowId}-${idx}`,
              sourceElementId: `ai-next-${nowId}-${idx}`,
              event: 'click',
              action: 'next-slide',
              description: 'Jump to Next Slide when user clicks Tombol Lanjut',
            },
          ],
        };
      });

      setPreviewResult({
        courseTitle: data.courseTitle || topic.trim(),
        courseSubtitle: data.courseSubtitle || 'Modul E-Learning Interaktif',
        slides: converted,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan saat generate AI.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI Course & Quiz Generator"
      className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-4"
    >
      <div className="glass-modal-card rounded-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 glass-modal-header text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="font-display font-bold text-base">
                AI Course & Quiz Generator
              </h2>
              <p className="text-xs text-slate-400">
                Susun slide materi interaktif, animasi masuk, catatan narator, dan kuis berpenilaian secara otomatis
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog AI Generator"
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleGenerate} className="p-5 overflow-y-auto space-y-4">
          <div>
            <label htmlFor="ai-topic" className="block text-xs font-semibold text-slate-700 mb-1">
              Topik Pelatihan / Mata Pelajaran
            </label>
            <input
              id="ai-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Contoh: Keselamatan Kerja K3 Pabrik, Layanan Prima Perbankan, atau Dasar Python"
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="ai-audience" className="block text-xs font-semibold text-slate-700 mb-1">
                Target Peserta
              </label>
              <input
                id="ai-audience"
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label htmlFor="ai-count" className="block text-xs font-semibold text-slate-700 mb-1">
                Jumlah Slide (2–6)
              </label>
              <select
                id="ai-count"
                value={slideCount}
                onChange={(e) => setSlideCount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm bg-white"
              >
                <option value={2}>2 Slide</option>
                <option value={3}>3 Slide</option>
                <option value={4}>4 Slide</option>
                <option value={5}>5 Slide</option>
                <option value={6}>6 Slide</option>
              </select>
            </div>

            <div>
              <label htmlFor="ai-lang" className="block text-xs font-semibold text-slate-700 mb-1">
                Bahasa Materi
              </label>
              <select
                id="ai-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'id' | 'en')}
                className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm bg-white"
              >
                <option value="id">Bahasa Indonesia</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeQuiz}
              onChange={(e) => setIncludeQuiz(e.target.checked)}
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span>Sertakan slide kuis pilihan ganda interaktif beserta kunci jawaban & feedback</span>
          </label>

          {errorMsg && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {previewResult && (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-2.5">
              <div className="flex items-center gap-2 text-emerald-900 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>
                  Berhasil menyusun {previewResult.slides.length} slide: {previewResult.courseTitle}
                </span>
              </div>
              <ul className="space-y-1 text-xs text-emerald-900">
                {previewResult.slides.map((s, i) => (
                  <li key={s.id}>
                    {i + 1}. {s.title} ({s.quiz ? 'Kuis Interaktif' : 'Slide Materi'})
                  </li>
                ))}
              </ul>
              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onInsertGeneratedSlides(previewResult.slides);
                    onClose();
                  }}
                  className="px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  Tambahkan ke Scene Aktif
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onInsertGeneratedSlides(previewResult.slides, {
                      title: previewResult.courseTitle,
                      subtitle: previewResult.courseSubtitle,
                    });
                    onClose();
                  }}
                  className="px-4 py-2 rounded-md border border-emerald-600 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold"
                >
                  Terapkan + Perbarui Judul Kursus
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Tutup
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 px-5 py-2 rounded-md bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyusun Materi AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Materi Otomatis</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
