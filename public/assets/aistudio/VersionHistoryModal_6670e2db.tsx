import React, { useState } from 'react';
import {
  X,
  History,
  RotateCcw,
  Trash2,
  HardDrive,
  Download,
  BookmarkPlus,
  Image as ImageIcon,
  Volume2,
  FileCode2,
  CheckCircle2,
} from 'lucide-react';
import { Course } from '../types/course';
import { ProjectSnapshot } from '../utils/localStorageDb';
import {
  buildProjectArchiveBlob,
  buildProjectFilename,
  CourseStorageBreakdown,
  formatBytes,
} from '../utils/projectFile';

interface VersionHistoryModalProps {
  course: Course;
  storageBreakdown: CourseStorageBreakdown;
  lastAutoSavedAt: string | null;
  autoSaveStatus: 'idle' | 'saving' | 'saved' | 'error';
  snapshots: ProjectSnapshot[];
  onCreateManualSnapshot: (note: string) => Promise<void>;
  onRestoreSnapshot: (snapshot: ProjectSnapshot) => void;
  onDeleteSnapshot: (id: string) => Promise<void>;
  onClose: () => void;
}

function formatDateTimeId(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({
  course,
  storageBreakdown,
  lastAutoSavedAt,
  autoSaveStatus,
  snapshots,
  onCreateManualSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
  onClose,
}) => {
  const [noteInput, setNoteInput] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [confirmRestoreId, setConfirmRestoreId] = useState<string | null>(null);

  const handleSaveSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      await onCreateManualSnapshot(noteInput.trim() || `Cadangan ${course.slides.length} slide`);
      setNoteInput('');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDownloadSnapshot = async (snap: ProjectSnapshot) => {
    setDownloadingId(snap.id);
    try {
      const { blob } = await buildProjectArchiveBlob(snap.course);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = buildProjectFilename(`${snap.title}_backup`);
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Riwayat Versi dan Penyimpanan Lokal"
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-2xl max-h-[86vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[#1E242B] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="font-display font-bold text-sm">
                Riwayat Versi & Penyimpanan Lokal (IndexedDB)
              </h2>
              <p className="text-[11px] text-slate-400">
                Draft proyek tersimpan otomatis tanpa batas 5 MB, lengkap dengan titik pemulihan versi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup riwayat versi"
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Storage Diagnostics Card */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-sky-600" />
                <span className="font-semibold text-xs text-slate-800">
                  Ukuran Proyek Saat Ini: {storageBreakdown.formattedTotal}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px]">
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${
                    autoSaveStatus === 'error'
                      ? 'text-rose-500'
                      : autoSaveStatus === 'saving'
                      ? 'text-amber-500'
                      : 'text-emerald-600'
                  }`}
                />
                <span className="text-slate-600">
                  {autoSaveStatus === 'saving'
                    ? 'Menyimpan draft...'
                    : autoSaveStatus === 'error'
                    ? 'Gagal menyimpan otomatis'
                    : lastAutoSavedAt
                    ? `Tersimpan lokal ${formatDateTimeId(lastAutoSavedAt)}`
                    : 'Draft lokal aktif'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="p-2.5 rounded bg-white border border-slate-200 flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-slate-500 shrink-0" />
                <div className="min-w-0">
                  <div className="text-slate-500">Struktur & Teks</div>
                  <div className="font-mono font-semibold text-slate-800">
                    {formatBytes(storageBreakdown.structureBytes)}
                  </div>
                </div>
              </div>
              <div className="p-2.5 rounded bg-white border border-slate-200 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-sky-600 shrink-0" />
                <div className="min-w-0">
                  <div className="text-slate-500">
                    Gambar ({storageBreakdown.imageCount})
                  </div>
                  <div className="font-mono font-semibold text-slate-800">
                    {formatBytes(storageBreakdown.imageBytes)}
                  </div>
                </div>
              </div>
              <div className="p-2.5 rounded bg-white border border-slate-200 flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <div className="min-w-0">
                  <div className="text-slate-500">
                    Audio / Video ({storageBreakdown.audioCount + storageBreakdown.videoCount})
                  </div>
                  <div className="font-mono font-semibold text-slate-800">
                    {formatBytes(storageBreakdown.audioBytes + storageBreakdown.videoBytes)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Create Manual Snapshot Form */}
          <form onSubmit={handleSaveSnapshot} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Catatan versi (contoh: Sebelum ganti tema atau revisi kuis)..."
              maxLength={100}
              className="flex-1 px-3 py-2 rounded-md border border-slate-300 text-xs focus:outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              disabled={isCreating}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>{isCreating ? 'Menyimpan...' : 'Simpan Titik Cadangan'}</span>
            </button>
          </form>

          {/* Snapshots List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-700">
                Daftar Titik Cadangan ({snapshots.length})
              </h3>
              <span className="text-[11px] text-slate-500">
                Menyimpan hingga 10 cadangan otomatis + cadangan manual
              </span>
            </div>

            {snapshots.length === 0 ? (
              <div className="p-6 rounded-lg border border-dashed border-slate-300 text-center text-xs text-slate-500">
                Belum ada titik cadangan versi. Sistem akan membuat cadangan otomatis secara berkala atau klik{' '}
                <strong className="text-slate-700">Simpan Titik Cadangan</strong> di atas.
              </div>
            ) : (
              <div className="space-y-2">
                {snapshots.map((snap) => {
                  const isConfirming = confirmRestoreId === snap.id;
                  return (
                    <div
                      key={snap.id}
                      className="p-3 rounded-lg border border-slate-200 bg-white hover:border-sky-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wide ${
                              snap.kind === 'manual'
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {snap.kind === 'manual' ? 'Manual' : 'Otomatis'}
                          </span>
                          <span className="font-semibold text-xs text-slate-900 truncate">
                            {snap.note}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2">
                          <span>{formatDateTimeId(snap.savedAt)}</span>
                          <span>·</span>
                          <span className="truncate max-w-[200px]">{snap.title}</span>
                          <span>·</span>
                          <span>{snap.slidesCount} slide</span>
                          <span>·</span>
                          <span className="font-mono">{formatBytes(snap.sizeBytes)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                onRestoreSnapshot(snap);
                                setConfirmRestoreId(null);
                                onClose();
                              }}
                              className="px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold"
                            >
                              Ya, Pulihkan
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRestoreId(null)}
                              className="px-2 py-1.5 rounded border border-slate-300 text-slate-600 hover:bg-slate-50 text-[11px]"
                            >
                              Batal
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setConfirmRestoreId(snap.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-[11px] font-semibold"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Pulihkan</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDownloadSnapshot(snap)}
                              disabled={downloadingId === snap.id}
                              title="Unduh versi ini sebagai file .story terkompresi"
                              className="p-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void onDeleteSnapshot(snap.id)}
                              title="Hapus titik cadangan ini"
                              className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
