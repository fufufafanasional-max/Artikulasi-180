import React, { useEffect, useMemo, useState } from 'react';
import { Search, Replace, X, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Course } from '../types/course';
import { findTextMatchesInCourse } from '../utils/courseUtilities';

interface FindReplaceModalProps {
  course: Course;
  onJumpToSlide: (slideId: string) => void;
  onReplaceAll: (query: string, replacement: string, matchCase: boolean) => number;
  onClose: () => void;
}

export const FindReplaceModal: React.FC<FindReplaceModalProps> = ({
  course,
  onJumpToSlide,
  onReplaceAll,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [lastReplacedCount, setLastReplacedCount] = useState<number | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const matches = useMemo(
    () => findTextMatchesInCourse(course, query, matchCase),
    [course, query, matchCase]
  );

  const totalOccurrences = useMemo(
    () => matches.reduce((sum, m) => sum + m.occurrences, 0),
    [matches]
  );

  const handleReplace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    const count = onReplaceAll(query, replacement, matchCase);
    setLastReplacedCount(count);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cari dan Ganti Teks Massal"
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white rounded-xl border border-slate-300 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
      >
        <div className="px-5 py-3.5 bg-[#1E2329] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Replace className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-display font-semibold">
              Cari & Ganti Teks di Seluruh Slide (Ctrl+H)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog Cari dan Ganti"
            className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleReplace} className="p-4 border-b border-slate-200 bg-slate-50 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="fr-query" className="block text-[11px] font-semibold text-slate-700 mb-1">
                Cari Kata / Frasa
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  id="fr-query"
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setLastReplacedCount(null);
                  }}
                  placeholder="Contoh: phishing, PT Maju..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-md border border-slate-300 bg-white text-xs focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>
            <div>
              <label htmlFor="fr-replace" className="block text-[11px] font-semibold text-slate-700 mb-1">
                Ganti Dengan
              </label>
              <input
                id="fr-replace"
                type="text"
                value={replacement}
                onChange={(e) => setReplacement(e.target.value)}
                placeholder="Teks pengganti baru..."
                className="w-full px-3 py-1.5 rounded-md border border-slate-300 bg-white text-xs focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={matchCase}
                onChange={(e) => setMatchCase(e.target.checked)}
                className="accent-[#0078B8]"
              />
              <span>Cocokkan huruf besar/kecil (Case Sensitive)</span>
            </label>

            <div className="flex items-center gap-2">
              {query.trim() && (
                <span className="text-[11px] font-mono text-slate-600">
                  {totalOccurrences} cocok di {matches.length} lokasi
                </span>
              )}
              <button
                type="submit"
                disabled={!query.trim() || totalOccurrences === 0}
                className="px-3.5 py-1.5 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white text-xs font-semibold disabled:opacity-40 flex items-center gap-1.5"
              >
                <Replace className="w-3.5 h-3.5" />
                <span>Ganti Semua ({totalOccurrences})</span>
              </button>
            </div>
          </div>

          {lastReplacedCount !== null && (
            <div className="px-3 py-2 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Berhasil mengganti <strong>{lastReplacedCount}</strong> kemunculan teks. Tekan <strong>Ctrl+Z</strong> jika ingin membatalkan.
              </span>
            </div>
          )}
        </form>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 min-h-[160px]">
          {!query.trim() ? (
            <div className="text-center py-8 text-xs text-slate-500">
              Ketik kata yang ingin dicari di seluruh judul slide, teks kanvas, catatan narator, marker, dan soal kuis.
            </div>
          ) : matches.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              Tidak ditemukan teks yang cocok dengan &ldquo;{query}&rdquo;.
            </div>
          ) : (
            matches.map((m, idx) => (
              <button
                key={`${m.slideId}-${idx}`}
                type="button"
                onClick={() => {
                  onJumpToSlide(m.slideId);
                  onClose();
                }}
                className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:border-sky-400 hover:bg-sky-50/50 transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-[#0078B8]">
                      {m.slideNumber}
                    </span>
                    <span className="font-semibold text-slate-800 truncate">
                      {m.slideTitle}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                      {m.locationLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 truncate">
                    {m.snippet}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 text-[11px] font-semibold text-sky-700">
                  <span>{m.occurrences}×</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
