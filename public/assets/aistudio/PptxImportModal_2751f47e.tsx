import React, { useRef, useState } from 'react';
import { X, FileUp, CheckCircle2, AlertCircle, Download, Images } from 'lucide-react';
import { Slide } from '../types/course';
import {
  createSamplePptxBuffer,
  createSlidesFromImageDataUrls,
  ImportedPptxResult,
  parsePptxBuffer,
} from '../utils/pptxImporter';

interface PptxImportModalProps {
  targetSceneId: string;
  startingSlideNum: number;
  onClose: () => void;
  onImportSlides: (slides: Slide[]) => void;
}

export const PptxImportModal: React.FC<PptxImportModalProps> = ({
  targetSceneId,
  startingSlideNum,
  onClose,
  onImportSlides,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageSlidesInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'pptx' | 'images'>('pptx');
  const [isParsing, setIsParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ImportedPptxResult | null>(null);

  const processBuffer = async (buffer: ArrayBuffer | Uint8Array, name: string) => {
    setErrorMsg(null);
    setIsParsing(true);
    try {
      const result = await parsePptxBuffer(buffer, name, targetSceneId, startingSlideNum);
      setParsed(result);
    } catch (err) {
      setParsed(null);
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membaca berkas PPTX.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pptx')) {
      setErrorMsg('Pilih berkas PowerPoint berformat .pptx');
      return;
    }
    const buf = await file.arrayBuffer();
    await processBuffer(buf, file.name);
  };

  const handleImageSlidesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith('image/'));
    e.target.value = '';
    if (files.length === 0) {
      setErrorMsg('Pilih minimal 1 gambar slide berformat PNG atau JPG.');
      return;
    }
    setErrorMsg(null);
    setIsParsing(true);
    try {
      const items: { name: string; dataUrl: string }[] = [];
      for (const f of files.slice(0, 60)) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error(`Gagal membaca ${f.name}`));
          reader.readAsDataURL(f);
        });
        items.push({ name: f.name, dataUrl });
      }
      const slides = createSlidesFromImageDataUrls(items, targetSceneId, startingSlideNum);
      setParsed({
        fileName: `${items.length} Gambar Slide PPT`,
        slides,
        warnings: [],
      });
    } catch (err) {
      setParsed(null);
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membaca file gambar slide.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleLoadSamplePptx = async () => {
    const buf = await createSamplePptxBuffer();
    await processBuffer(buf, 'Contoh_Pelatihan_K3_Lab.pptx');
  };

  const handleDownloadSamplePptx = async () => {
    const buf = await createSamplePptxBuffer();
    const blob = new Blob([new Uint8Array(buf).buffer], {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Contoh_Pelatihan_K3_Lab.pptx';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Import PowerPoint (.pptx) atau Gambar Slide"
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-xl border border-slate-300 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="px-5 py-4 bg-[#1E242B] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileUp className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display font-bold text-base">
                Import Slide PowerPoint
              </h2>
              <p className="text-xs text-slate-400">
                Pilih mode impor objek editabel (.pptx) atau gambar slide utuh 100% mirip desain asli (PNG/JPG)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog Import PPTX"
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="px-5 pt-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('pptx');
              setErrorMsg(null);
            }}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              mode === 'pptx'
                ? 'border-[#0078B8] text-[#0078B8] bg-white rounded-t'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>File PowerPoint (.pptx — Bisa Diedit)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('images');
              setErrorMsg(null);
            }}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              mode === 'images'
                ? 'border-[#0078B8] text-[#0078B8] bg-white rounded-t'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Images className="w-3.5 h-3.5" />
            <span>Gambar Slide PNG/JPG (Desain 100% Utuh)</span>
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {mode === 'pptx' ? (
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center bg-slate-50 space-y-3">
              <FileUp className="w-8 h-8 text-slate-500 mx-auto" />
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Unggah berkas presentasi PowerPoint (.pptx)
                </p>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  Membaca <strong>Slide Master</strong> (background, logo & footer), <strong>warna Tema PowerPoint</strong>, rotasi objek, grup shape, ukuran slide asli, serta menyedot <strong>Speaker Notes</strong> otomatis ke Notes & Suara AI.
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isParsing}
                  className="px-4 py-2 rounded-md bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold"
                >
                  {isParsing ? 'Membaca arsip PPTX...' : 'Pilih Berkas .PPTX'}
                </button>
                <button
                  type="button"
                  onClick={handleLoadSamplePptx}
                  disabled={isParsing}
                  className="px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Uji Coba dengan Contoh .PPTX
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSamplePptx}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-md text-sky-700 hover:bg-sky-50 text-xs font-medium"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Contoh</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-sky-300 rounded-lg p-6 text-center bg-sky-50/50 space-y-3">
              <Images className="w-8 h-8 text-[#0078B8] mx-auto" />
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Impor Banyak Gambar Slide dari PowerPoint (PNG / JPG)
                </p>
                <p className="text-xs text-slate-600 mt-1 max-w-lg mx-auto leading-relaxed">
                  Di PowerPoint, klik <strong>File → Save As → PNG (All Slides)</strong>, lalu pilih semua gambar slide di sini sekaligus. Desain, font khusus, SmartArt & grafik tampil <strong>100% utuh</strong>, lalu tinggal tempel Tombol 3D, Marker, & Panah di atasnya!
                </p>
              </div>
              <input
                ref={imageSlidesInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={handleImageSlidesChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => imageSlidesInputRef.current?.click()}
                disabled={isParsing}
                className="px-4 py-2 rounded-md bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold"
              >
                {isParsing ? 'Memuat gambar slide...' : 'Pilih Semua Gambar Slide (PNG / JPG)'}
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {parsed && (
            <div className="border border-emerald-200 bg-emerald-50/70 rounded-lg p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>
                    {parsed.slides.length} slide siap diimpor dari {parsed.fileName}
                  </span>
                </div>
                {parsed.stats && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                    {parsed.stats.themeColorsLoaded > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-white border border-emerald-300 text-emerald-800">
                        Tema ({parsed.stats.themeColorsLoaded} warna)
                      </span>
                    )}
                    {parsed.stats.masterElementsCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-white border border-sky-300 text-sky-800">
                        Master ({parsed.stats.masterElementsCount} objek)
                      </span>
                    )}
                    {parsed.stats.rotatedCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-white border border-violet-300 text-violet-800">
                        Rotasi ({parsed.stats.rotatedCount})
                      </span>
                    )}
                    {parsed.stats.notesCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-white border border-amber-300 text-amber-800">
                        Speaker Notes ({parsed.stats.notesCount} slide → siap Suara AI)
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {parsed.slides.map((s, idx) => {
                  const hasRealNotes =
                    s.notes.trim().length > 0 &&
                    !/^Diimpor (?:dari|sebagai)/i.test(s.notes.trim());
                  return (
                    <div
                      key={s.id}
                      className="bg-white border border-emerald-200 rounded px-3 py-2 flex items-center justify-between text-xs gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-6 h-4 rounded-xs border border-slate-300 shrink-0 bg-cover bg-center"
                          style={{
                            backgroundColor: s.backgroundColor,
                            backgroundImage: s.backgroundImage
                              ? `url("${s.backgroundImage}")`
                              : s.backgroundGradient || undefined,
                          }}
                        />
                        <span className="font-medium text-slate-800 truncate">
                          {idx + 1}. {s.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {hasRealNotes && (
                          <span
                            title={s.notes}
                            className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-semibold text-amber-800"
                          >
                            Notes PPT
                          </span>
                        )}
                        <span className="font-mono text-[11px] text-slate-500">
                          {s.backgroundImage && (s.layers[0]?.elements.length ?? 0) === 0
                            ? 'Desain Utuh (BG)'
                            : `${s.layers[0]?.elements.length ?? 0} objek`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={!parsed}
              onClick={() => {
                if (!parsed) return;
                onImportSlides(parsed.slides);
                onClose();
              }}
              className="px-5 py-2 rounded-md bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold disabled:opacity-40"
            >
              Impor {parsed ? `${parsed.slides.length} Slide` : 'Slide'} ke Kursus
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
