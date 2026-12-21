import React from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  CheckSquare,
  Square,
  Eye,
  ArrowUp,
  ArrowDown,
  BarChart3,
  Palette,
  Sparkles,
} from 'lucide-react';
import { Course, QuizData, QuizOption, QuizType, Slide } from '../types/course';
import {
  createDefaultQuizData,
  getQuizTypeMeta,
  QUIZ_TYPE_CATALOG,
  resolveQuizVisualTheme,
} from '../utils/quizTheme';

interface QuizFormViewProps {
  course: Course;
  slide: Slide;
  onUpdateQuiz: (quiz: QuizData) => void;
  onSwitchToSlideView: () => void;
  onDeleteQuiz?: () => void;
}

const DEFAULT_QUIZ: QuizData = createDefaultQuizData('multiple-choice', 'q-opt');

export const QuizFormView: React.FC<QuizFormViewProps> = ({
  course,
  slide,
  onUpdateQuiz,
  onSwitchToSlideView,
  onDeleteQuiz,
}) => {
  const quiz = slide.quiz ?? DEFAULT_QUIZ;
  const isPoll = quiz.quizType === 'poll';
  const meta = getQuizTypeMeta(quiz.quizType);
  const visualTheme = resolveQuizVisualTheme(course, slide);

  const updateField = <K extends keyof QuizData>(key: K, value: QuizData[K]) => {
    onUpdateQuiz({ ...quiz, [key]: value });
  };

  const handleTypeChange = (nextType: QuizType) => {
    if (nextType === quiz.quizType) return;
    const preset = createDefaultQuizData(nextType);
    const keepQuestion =
      quiz.question &&
      !quiz.question.startsWith('Tulis pertanyaan') &&
      !quiz.question.startsWith('Seret setiap kartu') &&
      !quiz.question.startsWith('Bagaimana pendapat');

    onUpdateQuiz({
      ...preset,
      question: keepQuestion ? quiz.question : preset.question,
      points: nextType === 'poll' ? 0 : quiz.points > 0 ? quiz.points : preset.points,
      followDesignTheme: quiz.followDesignTheme !== false,
      customAccentColor: quiz.customAccentColor,
      customSecondaryColor: quiz.customSecondaryColor,
    });
  };

  const updateOption = (optId: string, patch: Partial<QuizOption>) => {
    const next = quiz.options.map((opt) => {
      if (
        patch.isCorrect === true &&
        (quiz.quizType === 'multiple-choice' || quiz.quizType === 'true-false')
      ) {
        return opt.id === optId
          ? { ...opt, ...patch, isCorrect: true }
          : { ...opt, isCorrect: false };
      }
      return opt.id === optId ? { ...opt, ...patch } : opt;
    });
    updateField('options', next);
  };

  const addOption = () => {
    const isPaired = quiz.quizType === 'matching' || quiz.quizType === 'drag-drop';
    const idx = quiz.options.length + 1;
    const newOpt: QuizOption = {
      id: `opt-${Date.now().toString(36)}`,
      text:
        quiz.quizType === 'drag-drop'
          ? `Kartu Seret ${idx}`
          : quiz.quizType === 'sequence'
          ? `Langkah ${idx}`
          : quiz.quizType === 'poll'
          ? `Opsi Polling ${idx}`
          : `Pilihan ${idx}`,
      isCorrect: isPaired || quiz.quizType === 'sequence' || quiz.quizType === 'poll',
      matchTarget: isPaired
        ? quiz.quizType === 'drag-drop'
          ? `Zona Target ${idx}`
          : `Pasangan ${idx}`
        : undefined,
      ...(quiz.quizType === 'poll' ? { initialVotes: 0 } : {}),
    };
    updateField('options', [...quiz.options, newOpt]);
  };

  const removeOption = (optId: string) => {
    if (quiz.options.length <= 2) return;
    updateField(
      'options',
      quiz.options.filter((o) => o.id !== optId)
    );
  };

  const moveSequenceOption = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= quiz.options.length) return;
    const next = [...quiz.options];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateField('options', next);
  };

  return (
    <main className="flex-1 bg-[#F1F5F9] overflow-y-auto p-5 sm:p-6">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Form View Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-300 rounded-xl p-4 shadow-2xs">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-semibold" style={{ color: visualTheme.accentColor }}>
              <span>Slide {slide.numberLabel}</span>
              <span>·</span>
              <span>{isPoll ? 'Polling Editor' : 'Quiz Form View'}</span>
              <span
                className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold"
                style={{
                  backgroundColor: visualTheme.badgeBg,
                  color: visualTheme.badgeText,
                }}
              >
                {meta.badge}
              </span>
            </div>
            <h1 className="font-display font-bold text-lg text-slate-900 mt-0.5">
              {isPoll ? 'Editor Polling Interaktif' : 'Editor Kuis Interaktif'} — {slide.title}
            </h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onDeleteQuiz && (
              <button
                type="button"
                onClick={onDeleteQuiz}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isPoll ? 'Hapus Polling' : 'Hapus Kuis'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onSwitchToSlideView}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 shadow-xs transition-opacity hover:opacity-90"
              style={{
                backgroundColor: visualTheme.accentColor,
                color: visualTheme.accentText,
              }}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Kembali ke Slide View</span>
            </button>
          </div>
        </div>

        {/* 8 Graded Quiz Formats + 1 Live Polling Visual Selector */}
        <section className="bg-white border border-slate-300 rounded-xl p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-display font-bold uppercase tracking-wider text-slate-700">
                Pilih Bentuk Kuis (8 Jenis) atau Polling Interaktif
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Klik jenis interaksi yang diinginkan — seluruh tata letak dan penilaian otomatis menyesuaikan.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-slate-500">
              8 Kuis Berpenilaian + 1 Polling
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {QUIZ_TYPE_CATALOG.map((item) => {
              const active = quiz.quizType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTypeChange(item.id)}
                  className={`text-left p-3 rounded-lg border transition-all ${
                    active
                      ? 'shadow-xs ring-1'
                      : 'border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-300'
                  }`}
                  style={
                    active
                      ? {
                          borderColor: visualTheme.accentColor,
                          backgroundColor: visualTheme.badgeBg,
                          boxShadow: `0 0 0 1px ${visualTheme.accentColor}`,
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-bold flex items-center gap-1.5"
                      style={active ? { color: visualTheme.badgeText } : { color: '#0F172A' }}
                    >
                      {item.isPoll && <BarChart3 className="w-3.5 h-3.5 shrink-0" />}
                      <span>{item.shortLabel}</span>
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                        item.isPoll
                          ? 'bg-amber-100 text-amber-800'
                          : active
                          ? 'bg-white/80 text-slate-800'
                          : 'bg-slate-200/70 text-slate-600'
                      }`}
                    >
                      {item.isPoll ? 'Polling' : 'Kuis'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Adaptive Theme Sync + Scoring / Polling Settings */}
        <section className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50/80">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 shadow-2xs"
                style={{
                  background: visualTheme.topBarGradient,
                  color: visualTheme.accentText,
                  borderColor: visualTheme.cardBorder,
                }}
              >
                <Palette className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: visualTheme.accentColor }} />
                  <span>Tema 2 Warna Otomatis Mengikuti Desain Materi</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5 flex flex-wrap items-center gap-1.5">
                  <span>
                    Sumber aktif: <strong>{visualTheme.sourceLabel}</strong>
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-xs border border-black/15"
                      style={{ backgroundColor: visualTheme.accentColor }}
                    />
                    {visualTheme.accentColor}
                  </span>
                  <span>+</span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-xs border border-black/15"
                      style={{ backgroundColor: visualTheme.secondaryColor }}
                    />
                    {visualTheme.secondaryColor}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={quiz.followDesignTheme !== false}
                  onChange={(e) => updateField('followDesignTheme', e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Ikuti Desain Materi</span>
              </label>
              {quiz.followDesignTheme === false && (
                <div className="flex items-center gap-2.5">
                  <label className="flex items-center gap-1.5 text-xs text-slate-600">
                    <span>Tema &amp; Opsi:</span>
                    <input
                      type="color"
                      value={quiz.customAccentColor || visualTheme.accentColor}
                      onChange={(e) => updateField('customAccentColor', e.target.value)}
                      className="w-7 h-7 rounded border border-slate-300 cursor-pointer bg-white"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-slate-600">
                    <span>Warna Dipilih:</span>
                    <input
                      type="color"
                      value={quiz.customSecondaryColor || visualTheme.secondaryColor}
                      onChange={(e) => updateField('customSecondaryColor', e.target.value)}
                      className="w-7 h-7 rounded border border-slate-300 cursor-pointer bg-white"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {!isPoll ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="quiz-points" className="block text-xs font-semibold text-slate-700 mb-1">
                  Bobot Poin
                </label>
                <input
                  id="quiz-points"
                  type="number"
                  min={5}
                  max={100}
                  value={quiz.points}
                  onChange={(e) => updateField('points', Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="quiz-attempts" className="block text-xs font-semibold text-slate-700 mb-1">
                  Maks Percobaan <span className="font-normal text-slate-500">(1 = sekali kirim)</span>
                </label>
                <input
                  id="quiz-attempts"
                  type="number"
                  min={1}
                  max={5}
                  value={quiz.attemptsAllowed}
                  onChange={(e) => updateField('attemptsAllowed', Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm font-mono tabular-nums"
                />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(quiz.shuffleOptions)}
                    onChange={(e) => updateField('shuffleOptions', e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Acak urutan opsi saat tampil</span>
                </label>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(quiz.pollAllowMultiple)}
                  onChange={(e) => updateField('pollAllowMultiple', e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Izinkan peserta memilih lebih dari 1 opsi (Multi-Vote)</span>
              </label>
              <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={quiz.pollShowResults !== false}
                  onChange={(e) => updateField('pollShowResults', e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Tampilkan grafik hasil & persentase setelah vote</span>
              </label>
            </div>
          )}
        </section>

        {/* Question, Instruction & Type-Specific Options */}
        <section className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
          <div>
            <label htmlFor="quiz-question" className="block text-xs font-semibold text-slate-700 mb-1">
              {isPoll ? 'Pertanyaan Polling' : 'Pertanyaan Kuis'}
            </label>
            <textarea
              id="quiz-question"
              rows={2}
              value={quiz.question}
              onChange={(e) => updateField('question', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label htmlFor="quiz-instruction" className="block text-xs font-semibold text-slate-700 mb-1">
              Instruksi Peserta
            </label>
            <input
              id="quiz-instruction"
              type="text"
              value={quiz.instruction}
              onChange={(e) => updateField('instruction', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Type-specific Answer Config */}
          {quiz.quizType === 'fill-blank' ? (
            <div>
              <label htmlFor="quiz-accepted" className="block text-xs font-semibold text-slate-700 mb-1">
                Kata / Frasa Jawaban Benar (pisahkan variasi dengan koma, tidak peka huruf besar/kecil)
              </label>
              <input
                id="quiz-accepted"
                type="text"
                value={quiz.acceptedAnswer ?? ''}
                onChange={(e) => updateField('acceptedAnswer', e.target.value)}
                placeholder="Contoh: SCORM, SCORM 1.2"
                className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm font-mono"
              />
            </div>
          ) : quiz.quizType === 'numeric-scale' ? (
            <div className="space-y-4 p-4 rounded-lg border border-slate-200 bg-slate-50/70">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Skala Min</label>
                  <input
                    type="number"
                    value={quiz.scaleMin ?? 1}
                    onChange={(e) => updateField('scaleMin', Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Skala Maks</label>
                  <input
                    type="number"
                    value={quiz.scaleMax ?? 5}
                    onChange={(e) => updateField('scaleMax', Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Langkah (Step)</label>
                  <input
                    type="number"
                    min={1}
                    value={quiz.scaleStep ?? 1}
                    onChange={(e) => updateField('scaleStep', Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-emerald-700 mb-1">Kunci Min</label>
                  <input
                    type="number"
                    value={quiz.correctNumberMin ?? 4}
                    onChange={(e) => updateField('correctNumberMin', Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded border border-emerald-400 bg-white text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-emerald-700 mb-1">Kunci Maks</label>
                  <input
                    type="number"
                    value={quiz.correctNumberMax ?? 5}
                    onChange={(e) => updateField('correctNumberMax', Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded border border-emerald-400 bg-white text-sm font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Label Ujung Kiri</label>
                  <input
                    type="text"
                    value={quiz.scaleMinLabel ?? ''}
                    onChange={(e) => updateField('scaleMinLabel', e.target.value)}
                    placeholder="Contoh: 1 · Sangat Rendah"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Label Ujung Kanan</label>
                  <input
                    type="text"
                    value={quiz.scaleMaxLabel ?? ''}
                    onChange={(e) => updateField('scaleMaxLabel', e.target.value)}
                    placeholder="Contoh: 5 · Sangat Tinggi"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white text-sm"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  {quiz.quizType === 'drag-drop'
                    ? 'Objek Seret (Drag Item) → Zona Target (Drop Target)'
                    : quiz.quizType === 'matching'
                    ? 'Pasangan Item & Target Pencocokan'
                    : quiz.quizType === 'sequence'
                    ? 'Susun Urutan Benar dari Atas (No. 1) ke Bawah (Peserta akan melihatnya teracak)'
                    : quiz.quizType === 'multi-select'
                    ? 'Daftar Pilihan — Centang SEMUA Jawaban yang Benar'
                    : quiz.quizType === 'poll'
                    ? 'Daftar Opsi Polling & Suara Awal (Opsional)'
                    : 'Daftar Pilihan & Kunci Jawaban'}
                </span>
                {quiz.quizType !== 'true-false' && (
                  <button
                    type="button"
                    onClick={addOption}
                    className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: visualTheme.badgeBg,
                      color: visualTheme.badgeText,
                    }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {quiz.quizType === 'drag-drop'
                        ? 'Tambah Item Seret'
                        : quiz.quizType === 'sequence'
                        ? 'Tambah Langkah'
                        : quiz.quizType === 'poll'
                        ? 'Tambah Opsi Poll'
                        : 'Tambah Pilihan'}
                    </span>
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {quiz.options.map((opt, idx) => (
                  <div
                    key={opt.id}
                    className="flex items-center gap-2.5 p-2.5 rounded-md border border-slate-200 bg-slate-50/60"
                  >
                    {/* Left Control per Quiz Type */}
                    {(quiz.quizType === 'multiple-choice' || quiz.quizType === 'true-false') && (
                      <button
                        type="button"
                        onClick={() => updateOption(opt.id, { isCorrect: true })}
                        aria-label={`Tandai pilihan ${idx + 1} sebagai jawaban benar`}
                        className={`p-1.5 rounded-full transition-colors ${
                          opt.isCorrect
                            ? 'text-emerald-600 bg-emerald-100'
                            : 'text-slate-300 hover:text-slate-500'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    )}

                    {quiz.quizType === 'multi-select' && (
                      <button
                        type="button"
                        onClick={() => updateOption(opt.id, { isCorrect: !opt.isCorrect })}
                        aria-label={`Toggle pilihan benar ${idx + 1}`}
                        className={`p-1.5 rounded transition-colors ${
                          opt.isCorrect
                            ? 'text-emerald-700 bg-emerald-100'
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        {opt.isCorrect ? (
                          <CheckSquare className="w-4 h-4" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    )}

                    {quiz.quizType === 'sequence' && (
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className="w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center"
                          style={{
                            backgroundColor: visualTheme.accentColor,
                            color: visualTheme.accentText,
                          }}
                        >
                          {idx + 1}
                        </span>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveSequenceOption(idx, -1)}
                          title="Geser ke atas"
                          className="p-1 rounded hover:bg-slate-200 text-slate-600 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === quiz.options.length - 1}
                          onClick={() => moveSequenceOption(idx, 1)}
                          title="Geser ke bawah"
                          className="p-1 rounded hover:bg-slate-200 text-slate-600 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {quiz.quizType === 'poll' && (
                      <span
                        className="w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: visualTheme.badgeBg,
                          color: visualTheme.badgeText,
                        }}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                    )}

                    <input
                      type="text"
                      aria-label={`Teks pilihan ${idx + 1}`}
                      value={opt.text}
                      onChange={(e) => updateOption(opt.id, { text: e.target.value })}
                      className="flex-1 px-3 py-1.5 rounded border border-slate-300 bg-white text-sm"
                    />

                    {(quiz.quizType === 'matching' || quiz.quizType === 'drag-drop') && (
                      <>
                        <span className="text-slate-400 text-xs font-bold">
                          {quiz.quizType === 'drag-drop' ? '→' : '↔'}
                        </span>
                        <input
                          type="text"
                          aria-label={`Target pilihan ${idx + 1}`}
                          value={
                            quiz.quizType === 'drag-drop'
                              ? opt.dropZone ?? opt.matchTarget ?? ''
                              : opt.matchTarget ?? ''
                          }
                          onChange={(e) =>
                            updateOption(
                              opt.id,
                              quiz.quizType === 'drag-drop'
                                ? { dropZone: e.target.value, matchTarget: e.target.value }
                                : { matchTarget: e.target.value }
                            )
                          }
                          placeholder={
                            quiz.quizType === 'drag-drop'
                              ? 'Nama Zona Drop Target...'
                              : 'Target pasangan...'
                          }
                          className="flex-1 px-3 py-1.5 rounded border border-emerald-300 bg-white text-sm"
                        />
                      </>
                    )}

                    {quiz.quizType === 'poll' && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] text-slate-500">Suara awal:</span>
                        <input
                          type="number"
                          min={0}
                          max={9999}
                          aria-label={`Suara awal opsi ${idx + 1}`}
                          value={opt.initialVotes ?? 0}
                          onChange={(e) =>
                            updateOption(opt.id, {
                              initialVotes: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-16 px-2 py-1.5 rounded border border-slate-300 bg-white text-xs font-mono tabular-nums"
                        />
                      </div>
                    )}

                    {quiz.quizType !== 'true-false' && (
                      <button
                        type="button"
                        onClick={() => removeOption(opt.id)}
                        disabled={quiz.options.length <= 2}
                        aria-label={`Hapus pilihan ${idx + 1}`}
                        className="p-1.5 rounded text-slate-400 hover:text-red-600 disabled:opacity-30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Feedback Layers */}
        {isPoll ? (
          <section className="bg-white border border-slate-300 rounded-xl p-5">
            <label htmlFor="fb-correct" className="block text-xs font-semibold text-slate-800 mb-1">
              Pesan Terima Kasih Setelah Peserta Memilih (Vote)
            </label>
            <textarea
              id="fb-correct"
              rows={2}
              value={quiz.correctFeedback}
              onChange={(e) => updateField('correctFeedback', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 bg-slate-50/40 text-sm focus:outline-none focus:border-sky-500"
            />
          </section>
        ) : (
          <section className="bg-white border border-slate-300 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="fb-correct" className="block text-xs font-semibold text-emerald-800 mb-1">
                Umpan Balik Jawaban Benar (Correct Layer)
              </label>
              <textarea
                id="fb-correct"
                rows={3}
                value={quiz.correctFeedback}
                onChange={(e) => updateField('correctFeedback', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-emerald-300 bg-emerald-50/30 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label htmlFor="fb-incorrect" className="block text-xs font-semibold text-red-800 mb-1">
                Umpan Balik Jawaban Salah (Incorrect Layer)
              </label>
              <textarea
                id="fb-incorrect"
                rows={3}
                value={quiz.incorrectFeedback}
                onChange={(e) => updateField('incorrectFeedback', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-red-300 bg-red-50/30 text-sm focus:outline-none focus:border-red-500"
              />
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
