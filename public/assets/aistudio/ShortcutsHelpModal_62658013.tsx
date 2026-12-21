import React, { useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';

interface ShortcutsHelpModalProps {
  onClose: () => void;
}

const SHORTCUT_GROUPS: {
  title: string;
  items: { keys: string; desc: string }[];
}[] = [
  {
    title: 'Proyek & Riwayat',
    items: [
      { keys: 'Ctrl + S', desc: 'Simpan file proyek (.story) terkompresi' },
      { keys: 'Ctrl + Shift + S', desc: 'Simpan Sebagai (Save As) file .story baru' },
      { keys: 'Ctrl + O', desc: 'Buka file proyek (.story) dari komputer' },
      { keys: 'Ctrl + Z', desc: 'Batalkan perubahan terakhir (Undo)' },
      { keys: 'Ctrl + Y', desc: 'Ulangi perubahan (Redo)' },
      { keys: 'Ctrl + H', desc: 'Cari & Ganti teks di seluruh slide' },
    ],
  },
  {
    title: 'Objek & Multi-Select Kanvas',
    items: [
      { keys: 'Shift + Klik', desc: 'Pilih / batalkan pilih banyak objek sekaligus' },
      { keys: 'Ctrl + A', desc: 'Pilih semua objek pada layer aktif' },
      { keys: 'Ctrl + D', desc: 'Duplikat objek terpilih' },
      { keys: 'Ctrl + C / V', desc: 'Salin objek, atau tempel screenshot langsung ke slide' },
      { keys: 'Ctrl + G / Shift+G', desc: 'Gabungkan objek jadi Grup / pisahkan Grup' },
      { keys: 'Alt + Klik Objek', desc: 'Pilih 1 anggota di dalam Grup tanpa ungroup' },
      { keys: 'Del / Backspace', desc: 'Hapus objek terpilih' },
      { keys: 'Panah / Shift+Panah', desc: 'Geser objek presisi 1px atau 10px' },
    ],
  },
  {
    title: 'Presisi, Zoom & Menu Cepat',
    items: [
      { keys: 'Spasi (Space)', desc: 'Putar / Jeda animasi & audio di Timeline' },
      { keys: 'Alt + Seret', desc: 'Geser bebas tanpa Smart Guides / Cue Point snap' },
      { keys: 'Shift + Resize / Putar', desc: 'Kunci rasio aspek atau putar kelipatan 15°' },
      { keys: 'Klik 2× Gambar', desc: 'Crop, geser fokus & masking bentuk langsung di kanvas' },
      { keys: 'Ctrl + Scroll', desc: 'Perbesar / perkecil zoom kanvas dengan mulus' },
      { keys: 'Ctrl + 0', desc: 'Reset zoom kanvas kembali ke Fit to Window' },
      { keys: 'Klik Kanan Objek', desc: 'Buka menu aksi cepat (Grup, Crop, Layer, Kunci)' },
    ],
  },
];

export const ShortcutsHelpModal: React.FC<ShortcutsHelpModalProps> = ({ onClose }) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Pintasan Keyboard KaryaLine 360"
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white rounded-xl border border-slate-300 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
      >
        <div className="px-5 py-3.5 bg-[#1E2329] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-display font-semibold">
              Panduan Pintasan Keyboard (Shortcuts)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan shortcut"
            className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#0078B8]">
                {group.title}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {group.items.map((item) => (
                  <div
                    key={item.keys}
                    className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <span className="text-xs text-slate-700 leading-snug">
                      {item.desc}
                    </span>
                    <kbd className="px-2 py-0.5 rounded bg-white border border-slate-300 text-[10px] font-mono font-semibold text-slate-800 whitespace-nowrap shrink-0 shadow-2xs">
                      {item.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Tip: Seret file gambar atau audio langsung dari File Explorer ke atas kanvas.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white font-semibold"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
};
