import React, { useState } from 'react';
import { X, Users, Copy, Check, Cloud, FolderOpen, RefreshCw, HardDrive } from 'lucide-react';
import { CollaboratorPresence, Course } from '../types/course';
import { CloudCourseSummary } from '../firebase';
import { CourseStorageBreakdown, formatBytes } from '../utils/projectFile';

interface CollaborationDrawerProps {
  roomCode: string;
  onJoinRoom: (roomCode: string, displayName: string) => void;
  displayName: string;
  wsConnected: boolean;
  collaborators: CollaboratorPresence[];
  userDisplayName: string | null;
  cloudCourses: CloudCourseSummary[];
  isLoadingCloud: boolean;
  isSavingCloud: boolean;
  storageBreakdown?: CourseStorageBreakdown;
  onSignIn: () => void;
  onSaveCloud: () => void;
  onRefreshCloud: () => void;
  onLoadCloudCourse: (course: Course, roomCode: string) => void;
  onClose: () => void;
}

export const CollaborationDrawer: React.FC<CollaborationDrawerProps> = ({
  roomCode,
  onJoinRoom,
  displayName,
  wsConnected,
  collaborators,
  userDisplayName,
  cloudCourses,
  isLoadingCloud,
  isSavingCloud,
  storageBreakdown,
  onSignIn,
  onSaveCloud,
  onRefreshCloud,
  onLoadCloudCourse,
  onClose,
}) => {
  const [roomInput, setRoomInput] = useState(roomCode);
  const [nameInput, setNameInput] = useState(displayName);
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kolaborasi Tim Multi-User & Cloud"
      className="fixed inset-0 z-50 bg-slate-950/50 flex justify-end"
    >
      <div className="bg-white w-full max-w-md h-full shadow-2xl border-l border-slate-300 flex flex-col">
        <div className="px-5 py-4 bg-[#1E242B] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="font-display font-bold text-sm">
                Kolaborasi Multi-User & Cloud
              </h2>
              <p className="text-[11px] text-slate-400">
                Edit kursus bersamaan secara real-time melalui WebSocket & Firestore
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel kolaborasi"
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* WebSocket Live Collaboration Room */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-xs text-slate-800">
                Ruang Kolaborasi Real-Time
              </h3>
              <span
                className={`text-[11px] font-mono font-semibold ${
                  wsConnected ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {wsConnected ? 'WebSocket Aktif' : 'Menyambungkan...'}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] text-slate-500">Kode Ruang Aktif</div>
                <div className="font-mono font-bold text-sm text-slate-900">
                  {roomCode}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Disalin' : 'Salin Kode'}</span>
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!roomInput.trim()) return;
                onJoinRoom(roomInput.trim().toUpperCase(), nameInput.trim() || 'Instruktur');
              }}
              className="space-y-2.5"
            >
              <div>
                <label htmlFor="collab-name" className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Nama Tampilan Anda
                </label>
                <input
                  id="collab-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full px-3 py-1.5 rounded border border-slate-300 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  aria-label="Masukkan kode ruang kolaborasi"
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                  placeholder="STUDIO-01"
                  className="flex-1 px-3 py-1.5 rounded border border-slate-300 text-xs font-mono uppercase"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  Gabung Ruang
                </button>
              </div>
            </form>

            {/* Active Collaborators List */}
            <div>
              <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                Anggota Tim Aktif ({collaborators.length})
              </div>
              <div className="space-y-1.5">
                {collaborators.map((c) => (
                  <div
                    key={c.clientId}
                    className="flex items-center justify-between px-3 py-2 rounded border border-slate-200 bg-white text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: c.color }}
                      >
                        {c.name.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="font-medium text-slate-800 truncate">{c.name}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500">
                      {c.slideId ? 'Menyunting' : 'Online'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <hr className="border-slate-200" />

          {/* Firebase Cloud Persistence Section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-xs text-slate-800 flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-sky-700" />
                <span>Penyimpanan Cloud (Firestore)</span>
              </h3>
              {userDisplayName && (
                <button
                  type="button"
                  onClick={onRefreshCloud}
                  aria-label="Muat ulang daftar kursus cloud"
                  className="p-1 rounded hover:bg-slate-100 text-slate-500"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingCloud ? 'animate-spin' : ''}`} />
                </button>
              )}
            </div>

            {!userDisplayName ? (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                <p className="text-slate-600 leading-relaxed">
                  Masuk dengan akun Google untuk menyimpan proyek kursus dan riwayat analitik peserta secara permanen di Firestore.
                </p>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="w-full py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                >
                  Masuk dengan Google
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs bg-sky-50 border border-sky-200 rounded-md px-3 py-2">
                  <span className="text-sky-900 font-medium truncate">
                    Akun: {userDisplayName}
                  </span>
                  <button
                    type="button"
                    onClick={onSaveCloud}
                    disabled={isSavingCloud}
                    className="px-2.5 py-1 rounded bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold shrink-0 disabled:opacity-50"
                  >
                    {isSavingCloud ? 'Mengoptimalkan...' : 'Simpan Kursus'}
                  </button>
                </div>

                {storageBreakdown && (
                  <div className="p-2.5 rounded-md bg-slate-50 border border-slate-200 text-[11px] space-y-1">
                    <div className="flex items-center justify-between text-slate-700 font-medium">
                      <span className="flex items-center gap-1.5">
                        <HardDrive className="w-3.5 h-3.5 text-slate-500" />
                        <span>Ukuran Proyek Aktif</span>
                      </span>
                      <span className="font-mono font-semibold text-slate-900">
                        {storageBreakdown.formattedTotal}
                      </span>
                    </div>
                    <p className="text-slate-500 leading-relaxed">
                      {storageBreakdown.totalBytes > 880_000
                        ? `Gambar (${formatBytes(storageBreakdown.imageBytes)}) akan dikompresi otomatis agar muat di Cloud (< 1 MB). Untuk audio kualitas penuh, simpan juga file .story lokal.`
                        : 'Ukuran proyek optimal untuk disimpan langsung ke Cloud Firestore.'}
                    </p>
                  </div>
                )}

                {cloudCourses.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada kursus tersimpan di akun Anda. Klik Simpan Kursus untuk menyimpan proyek ini.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {cloudCourses.map((cc) => (
                      <div
                        key={cc.id}
                        className="p-2.5 rounded border border-slate-200 bg-white flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-800 truncate">{cc.title}</div>
                          <div className="text-[11px] text-slate-500">
                            {cc.slidesCount} slide · Ruang {cc.roomCode}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onLoadCloudCourse(cc.course, cc.roomCode);
                            onClose();
                          }}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium shrink-0"
                        >
                          <FolderOpen className="w-3 h-3" />
                          <span>Buka</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
