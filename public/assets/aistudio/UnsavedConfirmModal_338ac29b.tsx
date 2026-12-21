import React from 'react';
import { AlertTriangle, Save, ArrowRight, X } from 'lucide-react';

interface UnsavedConfirmModalProps {
  actionLabel: string;
  courseTitle: string;
  onSaveAndContinue: () => Promise<void> | void;
  onContinueWithoutSaving: () => void;
  onCancel: () => void;
}

export const UnsavedConfirmModal: React.FC<UnsavedConfirmModalProps> = ({
  actionLabel,
  courseTitle,
  onSaveAndContinue,
  onContinueWithoutSaving,
  onCancel,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Konfirmasi Perubahan Belum Disimpan"
      className="fixed inset-0 z-[60] bg-slate-950/60 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-md overflow-hidden">
        <div className="px-5 py-3.5 bg-amber-50 border-b border-amber-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <h2 className="font-display font-bold text-sm">
              Perubahan Belum Disimpan
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Batal"
            className="p-1 rounded text-amber-800/70 hover:text-amber-950 hover:bg-amber-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs text-slate-700 leading-relaxed">
          <p>
            Proyek <strong className="text-slate-900">"{courseTitle}"</strong> masih memiliki
            perubahan yang belum disimpan ke file <code className="font-mono">.story</code>.
          </p>
          <p className="text-slate-600">
            Apakah Anda ingin menyimpan file <code className="font-mono">.story</code> terlebih
            dahulu sebelum <strong>{actionLabel}</strong>? (Cadangan otomatis tetap tersimpan di
            Riwayat Versi lokal.)
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-3 py-2 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onContinueWithoutSaving}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold"
            >
              <span>Lanjut Tanpa Simpan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => void onSaveAndContinue()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan .story & Lanjut</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
