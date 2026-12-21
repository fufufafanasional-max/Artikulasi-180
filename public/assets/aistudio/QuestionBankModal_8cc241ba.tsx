import React, { useState } from 'react';
import {
  X,
  Database,
  Shuffle,
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2,
  GripVertical,
} from 'lucide-react';
import { QuestionBank, QuestionBankItem, QuizType, Slide } from '../types/course';
import { buildSlidesFromQuestionBankDraw } from '../utils/storylineFeatures';
import { createDefaultQuizData, GRADED_QUIZ_TYPES } from '../utils/quizTheme';

interface QuestionBankModalProps {
  banks: QuestionBank[];
  targetSceneId: string;
  activeSlideQuiz?: Slide;
  onUpdateBanks: (banks: QuestionBank[]) => void;
  onInsertDrawnSlides: (slides: Slide[]) => void;
  onClose: () => void;
}

export const QuestionBankModal: React.FC<QuestionBankModalProps> = ({
  banks,
  targetSceneId,
  activeSlideQuiz,
  onUpdateBanks,
  onInsertDrawnSlides,
  onClose,
}) => {
  const [selectedBankId, setSelectedBankId] = useState(banks[0]?.id ?? '');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Umum');
  const [newType, setNewType] = useState<QuizType>('drag-drop');
  const [newQuestion, setNewQuestion] = useState('');
  const [newPoints, setNewPoints] = useState(25);

  const activeBank = banks.find((b) => b.id === selectedBankId) ?? banks[0];

  const updateActiveBank = (updater: (bank: QuestionBank) => QuestionBank) => {
    if (!activeBank) return;
    onUpdateBanks(banks.map((b) => (b.id === activeBank.id ? updater(b) : b)));
  };

  const handleAddBank = () => {
    const id = `qb-${Date.now().toString(36)}`;
    const next: QuestionBank = {
      id,
      name: `Bank Soal ${banks.length + 1}`,
      drawCount: 2,
      shuffle: true,
      items: [],
    };
    onUpdateBanks([...banks, next]);
    setSelectedBankId(id);
  };

  const handleAddItemToBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBank || !newQuestion.trim()) return;

    const baseId = `qbi-${Date.now().toString(36)}`;
    const baseQuiz = createDefaultQuizData(newType, baseId);
    const item: QuestionBankItem = {
      id: baseId,
      title: newTitle.trim() || newQuestion.trim().slice(0, 36),
      category: newCategory.trim() || 'Umum',
      quiz: {
        ...baseQuiz,
        question: newQuestion.trim(),
        points: newType === 'poll' ? 0 : newPoints,
      },
    };

    updateActiveBank((b) => ({ ...b, items: [...b.items, item] }));
    setNewTitle('');
    setNewQuestion('');
    setShowAddForm(false);
  };

  const handleImportCurrentQuizSlide = () => {
    if (!activeBank || !activeSlideQuiz?.quiz) return;
    const item: QuestionBankItem = {
      id: `qbi-slide-${Date.now().toString(36)}`,
      title: activeSlideQuiz.title,
      category: 'Dari Slide',
      quiz: JSON.parse(JSON.stringify(activeSlideQuiz.quiz)),
    };
    updateActiveBank((b) => ({ ...b, items: [...b.items, item] }));
  };

  const handleDrawToCourse = () => {
    if (!activeBank || activeBank.items.length === 0) return;
    const slides = buildSlidesFromQuestionBankDraw(activeBank, targetSceneId, activeBank.drawCount);
    onInsertDrawnSlides(slides);
    onClose();
  };

  const quizTypeLabel: Record<QuizType, string> = {
    'multiple-choice': 'Pilihan Ganda',
    'multi-select': 'Multi Jawaban',
    'true-false': 'Benar / Salah',
    'drag-drop': 'Drag & Drop',
    matching: 'Pencocokan',
    sequence: 'Urutkan Langkah',
    'fill-blank': 'Isian Singkat',
    'numeric-scale': 'Skala Angka',
    poll: 'Polling',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Question Bank Manager"
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-xl border border-slate-300 shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 bg-[#1E242B] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="font-display font-bold text-base">
                Question Bank (Bank Soal Acak Storyline 360)
              </h2>
              <p className="text-xs text-slate-400">
                Kelola kumpulan soal evaluasi termasuk Freeform Drag & Drop, lalu tarik soal secara acak ke kursus
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Question Bank"
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Left Bank List */}
          <aside className="w-56 bg-slate-50 border-r border-slate-200 p-3 flex flex-col gap-2 overflow-y-auto shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Daftar Bank
              </span>
              <button
                type="button"
                onClick={handleAddBank}
                aria-label="Buat Bank Soal Baru"
                className="p-1 rounded bg-sky-100 text-sky-800 hover:bg-sky-200"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            {banks.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBankId(b.id)}
                className={`text-left p-2.5 rounded-lg border text-xs transition-colors ${
                  b.id === activeBank?.id
                    ? 'bg-sky-50 border-[#0078B8] text-sky-950 font-semibold'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="truncate">{b.name}</div>
                <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                  {b.items.length} soal · Tarik {b.drawCount}
                </div>
              </button>
            ))}
          </aside>

          {/* Right Active Bank Editor */}
          {activeBank && (
            <div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-5 space-y-4">
              {/* Draw Config Bar */}
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Nama Bank Soal
                  </label>
                  <input
                    type="text"
                    value={activeBank.name}
                    onChange={(e) => updateActiveBank((b) => ({ ...b, name: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Jumlah Soal Ditarik (Draw)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, activeBank.items.length)}
                    value={activeBank.drawCount}
                    onChange={(e) =>
                      updateActiveBank((b) => ({
                        ...b,
                        drawCount: Math.max(
                          1,
                          Math.min(Math.max(1, b.items.length), Number(e.target.value) || 1)
                        ),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs font-mono tabular-nums"
                  />
                </div>
                <label className="flex items-center justify-between gap-2 px-3 py-1.5 rounded border border-slate-300 bg-white cursor-pointer h-[32px]">
                  <span className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                    <Shuffle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Acak Soal</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={activeBank.shuffle}
                    onChange={(e) => updateActiveBank((b) => ({ ...b, shuffle: e.target.checked }))}
                    className="accent-[#0078B8]"
                  />
                </label>
              </div>

              {/* Actions Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-slate-700">
                  Isi Bank Soal ({activeBank.items.length} item)
                </div>
                <div className="flex items-center gap-2">
                  {activeSlideQuiz?.quiz && (
                    <button
                      type="button"
                      onClick={handleImportCurrentQuizSlide}
                      className="px-2.5 py-1.5 rounded border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-900 text-xs font-semibold"
                    >
                      + Simpan Slide Kuis Aktif
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowAddForm((v) => !v)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Soal Baru</span>
                  </button>
                </div>
              </div>

              {showAddForm && (
                <form
                  onSubmit={handleAddItemToBank}
                  className="p-3.5 rounded-lg bg-sky-50/70 border border-sky-200 space-y-3 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Judul singkat soal"
                      className="px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                    />
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as QuizType)}
                      className="px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                    >
                      {GRADED_QUIZ_TYPES.map((qt) => (
                        <option key={qt.id} value={qt.id}>
                          {qt.shortLabel}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder="Kategori"
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                      />
                      <input
                        type="number"
                        min={5}
                        max={100}
                        value={newPoints}
                        onChange={(e) => setNewPoints(Number(e.target.value) || 20)}
                        className="w-16 px-2 py-1.5 rounded border border-slate-300 bg-white font-mono"
                        title="Poin"
                      />
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    required
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    placeholder="Tulis pertanyaan kuis untuk dimasukkan ke Bank Soal..."
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-3 py-1 rounded text-slate-600 hover:bg-slate-200"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1 rounded bg-[#0078B8] text-white font-semibold"
                    >
                      Simpan ke Bank
                    </button>
                  </div>
                </form>
              )}

              {/* Question Bank Items List */}
              <div className="space-y-2">
                {activeBank.items.length === 0 ? (
                  <div className="p-8 text-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-500">
                    Bank soal ini masih kosong. Klik "Tambah Soal Baru" untuk mulai mengisi soal.
                  </div>
                ) : (
                  activeBank.items.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-lg border border-slate-200 bg-white flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <GripVertical className="w-4 h-4 text-slate-300 mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-900">{item.title}</span>
                            <span
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                item.quiz.quizType === 'drag-drop'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-sky-100 text-sky-800'
                              }`}
                            >
                              {quizTypeLabel[item.quiz.quizType]}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">
                              {item.category} · {item.quiz.points} poin
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                            {item.quiz.question}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveBank((b) => ({
                            ...b,
                            items: b.items.filter((x) => x.id !== item.id),
                          }))
                        }
                        aria-label={`Hapus ${item.title}`}
                        className="p-1 rounded text-slate-400 hover:text-red-600 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-600 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>
              Akan menarik <strong>{activeBank?.drawCount ?? 0}</strong> soal{' '}
              {activeBank?.shuffle ? 'secara acak' : 'berurutan'} menjadi slide kuis baru.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Tutup
            </button>
            <button
              type="button"
              disabled={!activeBank || activeBank.items.length === 0}
              onClick={handleDrawToCourse}
              className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-40"
            >
              <Sparkles className="w-4 h-4" />
              <span>Tarik {activeBank?.drawCount ?? 0} Soal ke Kursus</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
