import React, { useMemo, useRef, useState } from 'react';
import {
  X,
  Languages,
  Download,
  Upload,
  CheckCircle2,
  FileSpreadsheet,
  FileCode2,
} from 'lucide-react';
import { Course } from '../types/course';
import {
  applyTranslationEntriesToCourse,
  exportCourseToTranslationCsv,
  exportCourseToXliff,
  extractTranslatableEntries,
  parseTranslationCsv,
  parseTranslationXliff,
} from '../utils/translationExchange';

interface TranslationModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course;
  onApplyTranslatedCourse: (updatedCourse: Course, appliedCount: number) => void;
}

function triggerDownloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const TranslationModal: React.FC<TranslationModalProps> = ({
  isOpen,
  onClose,
  course,
  onApplyTranslatedCourse,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sourceLang, setSourceLang] = useState('id-ID');
  const [targetLang, setTargetLang] = useState('en-US');
  const [importedEntries, setImportedEntries] = useState<Record<string, string> | null>(null);
  const [importFileName, setImportFileName] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currentEntries = useMemo(() => extractTranslatableEntries(course), [course]);

  const diffPreview = useMemo(() => {
    if (!importedEntries) return [];
    const currentByKey = new Map(currentEntries.map((e) => [e.key, e]));
    return Object.entries(importedEntries)
      .map(([key, target]) => {
        const cur = currentByKey.get(key);
        const nextText = (target || '').trim();
        if (!cur || !nextText || nextText === cur.source.trim()) return null;
        return {
          key,
          context: cur.context,
          before: cur.source,
          after: nextText,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [importedEntries, currentEntries]);

  if (!isOpen) return null;

  const slug =
    (course.title || 'artikulasi-course')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'course';

  const handleExportCsv = () => {
    const csv = exportCourseToTranslationCsv(course);
    triggerDownloadText(`${slug}-terjemahan-${sourceLang}-${targetLang}.csv`, csv, 'text/csv;charset=utf-8');
  };

  const handleExportXliff = () => {
    const xliff = exportCourseToXliff(course, sourceLang, targetLang);
    triggerDownloadText(
      `${slug}-terjemahan-${sourceLang}-${targetLang}.xlf`,
      xliff,
      'application/xliff+xml;charset=utf-8'
    );
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const isXliff = /\.(xlf|xliff|xml)$/i.test(file.name) || content.trim().startsWith('<');
      const parsed = isXliff ? parseTranslationXliff(content) : parseTranslationCsv(content);
      if (Object.keys(parsed).length === 0) {
        setErrorMsg('Berkas tidak memiliki entri terjemahan CSV atau XLIFF 1.2 yang valid.');
        setImportedEntries(null);
        return;
      }
      setImportFileName(file.name);
      setImportedEntries(parsed);
    };
    reader.onerror = () => setErrorMsg('Gagal membaca berkas terjemahan.');
    reader.readAsText(file, 'utf-8');
  };

  const handleApply = () => {
    if (!importedEntries) return;
    const { course: updated, updatedCount } = applyTranslationEntriesToCourse(
      course,
      importedEntries
    );
    onApplyTranslatedCourse(updated, updatedCount);
    setImportedEntries(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Ekspor dan Impor Terjemahan Multi-Bahasa"
    >
      <div className="glass-modal-card rounded-2xl w-full max-w-3xl max-h-[86vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 glass-modal-header text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-500/20 border border-violet-400/30 flex items-center justify-center">
              <Languages className="w-5 h-5 text-violet-300" />
            </div>
            <div>
              <h2 className="text-base font-bold">Terjemahan Multi-Bahasa (CSV &amp; XLIFF 1.2)</h2>
              <p className="text-xs text-slate-300">
                {currentEntries.length} teks siap diterjemahkan (judul, elemen, catatan, kuis, dan opsi)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Terjemahan"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Step 1: Export */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                1. Ekspor Naskah Kursus
              </h3>
              <div className="flex items-center gap-2 text-xs">
                <select
                  aria-label="Bahasa sumber"
                  value={sourceLang}
                  onChange={(e) => setSourceLang(e.target.value)}
                  className="h-7 px-2 rounded-md border border-slate-200 bg-white text-slate-700"
                >
                  <option value="id-ID">Indonesia (id-ID)</option>
                  <option value="en-US">Inggris (en-US)</option>
                </select>
                <span className="text-slate-400">→</span>
                <select
                  aria-label="Bahasa target"
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="h-7 px-2 rounded-md border border-slate-200 bg-white text-slate-700"
                >
                  <option value="en-US">Inggris (en-US)</option>
                  <option value="id-ID">Indonesia (id-ID)</option>
                  <option value="ja-JP">Jepang (ja-JP)</option>
                  <option value="zh-CN">Mandarin (zh-CN)</option>
                  <option value="ms-MY">Melayu (ms-MY)</option>
                </select>
              </div>
            </div>
            <p className="text-xs text-slate-600">
              Unduh seluruh teks kursus untuk diterjemahkan di Excel/Google Sheets (.csv) atau perangkat lunak CAT profesional seperti Trados/Smartling (.xlf).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleExportCsv}
                className="h-10 px-4 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Ekspor ke CSV (Excel / Sheets)</span>
                <Download className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={handleExportXliff}
                className="h-10 px-4 rounded-xl bg-white hover:bg-violet-50 border border-slate-200 hover:border-violet-300 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <FileCode2 className="w-4 h-4 text-violet-600" />
                <span>Ekspor ke XLIFF 1.2 (.xlf)</span>
                <Download className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Step 2: Import */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              2. Impor Hasil Terjemahan
            </h3>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlf,.xliff,.xml,text/csv,application/xml"
              onChange={handleFileImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-5 rounded-xl border-2 border-dashed border-slate-300 hover:border-[#0284C7] hover:bg-sky-50/40 transition-colors flex flex-col items-center justify-center gap-1.5 text-xs text-slate-600"
            >
              <Upload className="w-5 h-5 text-[#0284C7]" />
              <span className="font-bold text-slate-800">
                {importFileName ? `Berkas dipilih: ${importFileName}` : 'Pilih berkas CSV atau XLIFF (.xlf) terjemahan'}
              </span>
              <span className="text-[11px] text-slate-500">
                Perubahan akan ditampilkan terlebih dahulu sebelum diterapkan ke seluruh slide
              </span>
            </button>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {errorMsg}
              </div>
            )}

            {importedEntries && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{diffPreview.length} teks siap diperbarui dari {importedEntries.length} baris</span>
                  </span>
                  <button
                    type="button"
                    disabled={diffPreview.length === 0}
                    onClick={handleApply}
                    className="px-4 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-40 text-white text-xs font-bold"
                  >
                    Terapkan Terjemahan ke Kursus
                  </button>
                </div>

                {diffPreview.length > 0 && (
                  <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100 text-[11px]">
                    {diffPreview.slice(0, 40).map((d) => (
                      <div key={d.key} className="p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="text-slate-500">
                          <div className="text-[10px] font-mono text-slate-400 mb-0.5">{d.context}</div>
                          <div className="line-through">{d.before}</div>
                        </div>
                        <div className="text-slate-900 font-semibold">{d.after}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
