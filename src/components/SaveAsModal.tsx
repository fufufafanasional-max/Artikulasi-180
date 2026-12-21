import React, { useEffect, useState } from 'react';
import { FolderOpen, Download, Save, X, FileArchive, Info } from 'lucide-react';
import { buildProjectFilename, formatBytes } from '../utils/projectFile';

interface SaveAsModalProps {
  defaultTitle: string;
  estimatedBytes?: number;
  supportsNativePicker: boolean;
  iframeRestricted: boolean;
  onClose: () => void;
  onTryNativePicker: (suggestedFilename: string) => Promise<boolean>;
  onDownloadWithFilename: (filename: string, alsoSaveSnapshot: boolean) => Promise<void>;
}

function normalizeStoryFilename(raw: string, fallbackTitle: string): string {
  const trimmed = raw.trim().replace(/[<>:"/\\|?*\x00-\x1F]/g, '').trim();
  const base = trimmed || buildProjectFilename(fallbackTitle);
  return base.toLowerCase().endsWith('.story') ? base : `${base}.story`;
}

export const SaveAsModal: React.FC<SaveAsModalProps> = ({
  defaultTitle,
  estimatedBytes,
  supportsNativePicker,
  iframeRestricted,
  onClose,
  onTryNativePicker,
  onDownloadWithFilename,
}) => {
  const [fileNameInput, setFileNameInput] = useState(() =>
    buildProjectFilename(defaultTitle).replace(/\.story$/i, '')
  );
  const [alsoSaveLocal, setAlsoSaveLocal] = useState(true);
  const [busyMode, setBusyMode] = useState<'picker' | 'download' | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busyMode) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busyMode, onClose]);

  const finalFilename = normalizeStoryFilename(fileNameInput, defaultTitle);

  const handleNativeFolderPick = async () => {
    setBusyMode('picker');
    setStatusMessage(null);
    try {
      const saved = await onTryNativePicker(finalFilename);
      if (saved) {
        onClose();
      } else {
        setStatusMessage(
          'Dialog folder dibatalkan atau dibatasi oleh mode preview tertanam. Anda dapat menyimpan lewat tombol Unduh di bawah.'
        );
      }
    } catch {
      setStatusMessage(
        'Browser membatasi dialog folder pada mode embed/iframe. Gunakan tombol Simpan & Unduh di bawah atau buka aplikasi di tab penuh.'
      );
    } finally {
      setBusyMode(null);
    }
  };

  const handleConfirmDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyMode('download');
    setStatusMessage(null);
    try {
      await onDownloadWithFilename(finalFilename, alsoSaveLocal);
      onClose();
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Simpan Proyek Sebagai (Save As)"
      data-testid="save-as-modal"
      className="fixed inset-0 z-[120] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => {
        if (!busyMode) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#0F172A] to-[#1E3A5F] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-400/35 flex items-center justify-center">
              <FolderOpen className="w-4 h-4 text-sky-300" />
            </div>
            <div>
              <h2 className="text-sm font-bold leading-tight">Simpan Sebagai (Save As)</h2>
              <p className="text-[11px] text-slate-300">
                Atur nama berkas &amp; pilih folder tujuan penyimpanan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={Boolean(busyMode)}
            aria-label="Tutup dialog Simpan Sebagai"
            className="w-7 h-7 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirmDownload} className="p-5 space-y-4">
          <div>
            <label
              htmlFor="save-as-filename"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nama Berkas Proyek
            </label>
            <div className="flex items-center rounded-xl border border-slate-300 focus-within:border-[#0284C7] focus-within:ring-2 focus-within:ring-sky-500/20 bg-white overflow-hidden">
              <div className="pl-3 text-slate-400">
                <FileArchive className="w-4 h-4" />
              </div>
              <input
                id="save-as-filename"
                data-testid="save-as-filename-input"
                type="text"
                value={fileNameInput}
                onChange={(e) => setFileNameInput(e.target.value)}
                placeholder="Nama proyek..."
                autoFocus
                className="flex-1 px-2.5 py-2 text-sm text-slate-900 outline-none bg-transparent"
              />
              <span className="px-3 py-2 text-xs font-mono font-semibold text-slate-500 bg-slate-50 border-l border-slate-200">
                .story
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
              <span className="truncate">Output: {finalFilename}</span>
              {typeof estimatedBytes === 'number' && estimatedBytes > 0 && (
                <span className="shrink-0 font-mono text-slate-600">
                  ~{formatBytes(estimatedBytes)}
                </span>
              )}
            </div>
          </div>

          {supportsNativePicker && !iframeRestricted && (
            <button
              type="button"
              data-testid="save-as-native-folder-btn"
              disabled={Boolean(busyMode)}
              onClick={handleNativeFolderPick}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <FolderOpen className="w-4 h-4" />
              <span>
                {busyMode === 'picker'
                  ? 'Membuka Folder Komputer...'
                  : 'Buka Folder & Pilih Lokasi Simpan...'}
              </span>
            </button>
          )}

          {iframeRestricted && (
            <div className="rounded-xl bg-amber-50 border border-amber-200/80 p-3 flex items-start gap-2.5 text-[11.5px] text-amber-900">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1 leading-relaxed">
                <p className="font-semibold">Mode Pratinjau Tertanam (Iframe)</p>
                <p className="text-amber-800">
                  Browser memblokir jendela <strong>Pilih Folder OS</strong> di dalam bingkai pratinjau.
                  Jika Anda membuka aplikasi di tab browser penuh (atau mengaktifkan opsi{' '}
                  <em>&ldquo;Tanyakan lokasi penyimpanan sebelum mengunduh&rdquo;</em> di setelan Chrome/Edge),
                  folder tujuan akan terbuka otomatis.
                </p>
              </div>
            </div>
          )}

          {statusMessage && (
            <div className="rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-[11.5px] text-slate-700">
              {statusMessage}
            </div>
          )}

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={alsoSaveLocal}
              onChange={(e) => setAlsoSaveLocal(e.target.checked)}
              className="accent-[#0284C7] rounded"
            />
            <span>Sekaligus simpan salinan riwayat di Proyek Lokal</span>
          </label>

          <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={Boolean(busyMode)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              data-testid="save-as-confirm-btn"
              disabled={Boolean(busyMode)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors ${
                supportsNativePicker && !iframeRestricted
                  ? 'bg-slate-900 hover:bg-slate-800 text-white'
                  : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
              }`}
            >
              {supportsNativePicker && !iframeRestricted ? (
                <Download className="w-3.5 h-3.5" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>
                {busyMode === 'download' ? 'Menyimpan...' : 'Simpan File (.story)'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
