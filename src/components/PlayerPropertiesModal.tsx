import React, { useState } from 'react';
import {
  X,
  Sliders,
  Lock,
  Unlock,
  ShieldAlert,
  Subtitles,
  CheckCircle2,
  Maximize2,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';
import { BottomNavDockMode, CourseSettings, NavigationMode } from '../types/course';

interface PlayerPropertiesModalProps {
  settings: CourseSettings;
  onSave: (patch: Partial<CourseSettings>) => void;
  onClose: () => void;
}

const NAV_MODES: {
  id: NavigationMode;
  label: string;
  badge: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'free',
    label: 'Free (Bebas)',
    badge: 'Default',
    desc: 'Peserta bebas melompat ke slide mana saja lewat Menu maupun tombol Berikutnya kapan saja.',
    icon: <Unlock className="w-4 h-4 text-emerald-600" />,
  },
  {
    id: 'restricted',
    label: 'Restricted (Terbatas)',
    badge: 'Rekomendasi LMS',
    desc: 'Peserta wajib menyelesaikan slide (durasi minimum & kuis) sebelum tombol Berikutnya aktif. Slide yang sudah dikunjungi tetap bisa dibuka ulang di Menu.',
    icon: <ShieldAlert className="w-4 h-4 text-amber-600" />,
  },
  {
    id: 'locked',
    label: 'Locked (Terkunci Ketat)',
    badge: 'Kepatuhan / K3',
    desc: 'Menu samping dikunci penuh agar peserta hanya dapat maju secara berurutan setelah menyelesaikan setiap slide dan kuis.',
    icon: <Lock className="w-4 h-4 text-red-600" />,
  },
];

export const PlayerPropertiesModal: React.FC<PlayerPropertiesModalProps> = ({
  settings,
  onSave,
  onClose,
}) => {
  const [chromelessPlayer, setChromelessPlayer] = useState<boolean>(
    settings.chromelessPlayer !== false
  );
  const [bottomNavDockMode, setBottomNavDockMode] = useState<BottomNavDockMode>(
    settings.bottomNavDockMode ?? 'smart'
  );
  const [navigationMode, setNavigationMode] = useState<NavigationMode>(
    settings.navigationMode ?? 'free'
  );
  const [minSlideViewSeconds, setMinSlideViewSeconds] = useState<number>(
    settings.minSlideViewSeconds ?? 3
  );
  const [showCaptionsByDefault, setShowCaptionsByDefault] = useState<boolean>(
    settings.showCaptionsByDefault ?? true
  );
  const [passingScore, setPassingScore] = useState<number>(settings.passingScore ?? 70);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      chromelessPlayer,
      bottomNavDockMode,
      navigationMode,
      minSlideViewSeconds: Math.max(1, Math.min(30, minSlideViewSeconds)),
      showCaptionsByDefault,
      passingScore: Math.max(0, Math.min(100, passingScore)),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Player Properties Storyline 360"
      className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="glass-modal-card rounded-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-5 py-4 glass-modal-header text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="font-display font-bold text-base">
                Player Properties — Tampilan & Navigasi
              </h2>
              <p className="text-xs text-slate-400">
                Atur tampilan Full-Screen murni materi, mode navigasi, CC, dan batas kelulusan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Player Properties"
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Full-Screen Chromeless Toggle (Default ON) */}
          <label
            className={`p-3.5 rounded-lg border flex items-start justify-between gap-3 cursor-pointer transition-colors ${
              chromelessPlayer
                ? 'border-[#0078B8] bg-sky-50 ring-1 ring-[#0078B8]'
                : 'border-slate-200 bg-slate-50 hover:border-slate-300'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <Maximize2 className="w-4 h-4 text-[#0078B8] mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                  <span>Full-Screen Materi Saja (Tanpa Sidebar, Title, Topbar & Navbar)</span>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-100 text-sky-800">
                    Otomatis Aktif
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                  Menghilangkan otomatis seluruh panel luar di Preview maupun ekspor LMS (SCORM/xAPI/HTML5) sehingga peserta hanya melihat materi slide layar penuh dan bernavigasi melalui tombol interaktif di dalam slide.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={chromelessPlayer}
              onChange={(e) => setChromelessPlayer(e.target.checked)}
              className="accent-[#0078B8] w-4 h-4 mt-0.5 shrink-0"
            />
          </label>

          {/* Smart Auto-Hide Bottom Nav Dock (Active in Full-Screen Chromeless Mode) */}
          {chromelessPlayer && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-800">
                Dock Navigasi Bawah (Mode Layar Penuh)
              </div>
              <div className="grid grid-cols-1 gap-2">
                {(
                  [
                    {
                      id: 'smart' as BottomNavDockMode,
                      label: 'Otomatis Pintar (Smart Auto-Hide)',
                      badge: 'Rekomendasi',
                      desc: 'Otomatis sembunyi di slide yang punya tombol navigasi, interaksi, atau kuis sendiri — hanya muncul di slide bacaan biasa agar peserta tidak melewati tombol interaktif.',
                      icon: <Sparkles className="w-4 h-4 text-[#0078B8]" />,
                    },
                    {
                      id: 'always' as BottomNavDockMode,
                      label: 'Selalu Tampilkan',
                      badge: 'Semua Slide',
                      desc: 'Tampilkan dock navigasi bawah (Daftar Materi, panah geser, & tombol suara) di setiap slide.',
                      icon: <Eye className="w-4 h-4 text-emerald-600" />,
                    },
                    {
                      id: 'hidden' as BottomNavDockMode,
                      label: 'Sembunyikan Total',
                      badge: 'Murni Interaktif',
                      desc: 'Hilangkan dock navigasi bawah sepenuhnya. Peserta 100% bernavigasi melalui tombol interaktif di dalam slide.',
                      icon: <EyeOff className="w-4 h-4 text-slate-500" />,
                    },
                  ] as const
                ).map((opt) => {
                  const active = bottomNavDockMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`dock-mode-${opt.id}`}
                      onClick={() => setBottomNavDockMode(opt.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                        active
                          ? 'border-[#0078B8] bg-sky-50/90 ring-1 ring-[#0078B8]'
                          : 'border-slate-200 bg-white/85 hover:border-slate-300'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">{opt.icon}</div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-900">{opt.label}</span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                              opt.id === 'smart'
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {opt.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                          {opt.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Navigation Mode (Only relevant if classic player chrome is enabled) */}
          {!chromelessPlayer && (
          <>
          <div>
            <div className="text-xs font-bold text-slate-800 mb-2">
              Mode Navigasi Menu & Tombol Berikutnya
            </div>
            <div className="space-y-2">
              {NAV_MODES.map((m) => {
                const active = navigationMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setNavigationMode(m.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-all flex items-start gap-3 ${
                      active
                        ? 'border-[#0078B8] bg-sky-50 ring-1 ring-[#0078B8]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">{m.icon}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{m.label}</span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {m.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        {m.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Min Slide View Duration */}
          {navigationMode !== 'free' && (
            <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-200 space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="min-slide-view-sec"
                  className="text-xs font-bold text-amber-950"
                >
                  Durasi Minimum Menyelesaikan Slide
                </label>
                <span className="font-mono text-xs font-bold text-amber-800">
                  {minSlideViewSeconds} detik
                </span>
              </div>
              <input
                id="min-slide-view-sec"
                type="range"
                min={2}
                max={15}
                step={1}
                value={minSlideViewSeconds}
                onChange={(e) => setMinSlideViewSeconds(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <p className="text-[11px] text-amber-900/80">
                Tombol Berikutnya akan terkunci selama {minSlideViewSeconds} detik pada slide materi (dan sampai kuis dikirim pada slide evaluasi). Berlaku di Preview maupun paket SCORM/xAPI/HTML5.
              </p>
            </div>
          )}
          </>
          )}

          {/* Closed Captions & Passing Score */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-2 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Subtitles className="w-3.5 h-3.5 text-[#0078B8]" />
                  <span>Aktifkan Subtitle (CC)</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Tampilkan CC otomatis saat slide dibuka
                </p>
              </div>
              <input
                type="checkbox"
                checked={showCaptionsByDefault}
                onChange={(e) => setShowCaptionsByDefault(e.target.checked)}
                className="accent-[#0078B8] w-4 h-4"
              />
            </label>

            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
              <label
                htmlFor="player-passing-score"
                className="block text-xs font-bold text-slate-800 mb-1"
              >
                Batas Kelulusan Kuis (KKM %)
              </label>
              <input
                id="player-passing-score"
                type="number"
                min={0}
                max={100}
                value={passingScore}
                onChange={(e) => setPassingScore(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-1 rounded border border-slate-300 bg-white font-mono text-xs"
              />
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Batal
          </button>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-5 py-2 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white text-xs font-semibold"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Simpan Pengaturan Player</span>
          </button>
        </div>
      </form>
    </div>
  );
};
