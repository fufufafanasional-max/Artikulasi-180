import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  FolderOpen,
  Plus,
  Search,
  Copy,
  Trash2,
  Cloud,
  CloudUpload,
  CheckCircle2,
  FileEdit,
  Pencil,
  Check,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { Course } from '../types/course';
import {
  deleteLocalProject,
  duplicateLocalProject,
  listLocalProjects,
  LocalProjectEntry,
  saveLocalProject,
} from '../utils/localStorageDb';
import {
  CloudCourseSummary,
  deleteCloudCourse,
  loadUserCloudCourses,
  saveCourseToCloud,
} from '../firebase';

interface ProjectDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeCourse: Course;
  isSignedIn: boolean;
  roomCode: string;
  onOpenCourse: (course: Course) => void;
  onCreateNewProject: (title: string) => void;
  onRenameActiveCourse: (title: string) => void;
  onToggleActiveStatus: (status: 'draft' | 'published') => void;
  onSignIn?: () => void;
}

function formatBytesShort(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateId(iso: string): string {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const ProjectDashboardModal: React.FC<ProjectDashboardModalProps> = ({
  isOpen,
  onClose,
  activeCourse,
  isSignedIn,
  roomCode,
  onOpenCourse,
  onCreateNewProject,
  onRenameActiveCourse,
  onToggleActiveStatus,
  onSignIn,
}) => {
  const [localProjects, setLocalProjects] = useState<LocalProjectEntry[]>([]);
  const [cloudProjects, setCloudProjects] = useState<CloudCourseSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [sourceTab, setSourceTab] = useState<'local' | 'cloud'>('local');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const refreshProjects = async () => {
    setLoading(true);
    try {
      await saveLocalProject(activeCourse);
      const local = await listLocalProjects();
      setLocalProjects(local);
      if (isSignedIn) {
        const cloud = await loadUserCloudCourses().catch(() => []);
        setCloudProjects(cloud);
      } else {
        setCloudProjects([]);
      }
    } catch {
      // Fallback if IndexedDB unavailable
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setStatusMessage(null);
      setConfirmDeleteId(null);
      void refreshProjects();
    }
  }, [isOpen, isSignedIn]);

  const filteredLocal = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return localProjects.filter((p) => {
      if (statusFilter !== 'all' && p.projectStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q)
      );
    });
  }, [localProjects, statusFilter, searchQuery]);

  const filteredCloud = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cloudProjects.filter((p) => {
      const st = p.course?.projectStatus === 'published' ? 'published' : 'draft';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q)
      );
    });
  }, [cloudProjects, statusFilter, searchQuery]);

  if (!isOpen) return null;

  const handleDuplicate = async (course: Course) => {
    try {
      const dup = await duplicateLocalProject(course);
      setStatusMessage(`Proyek "${dup.title}" berhasil diduplikasi.`);
      await refreshProjects();
    } catch {
      setStatusMessage('Gagal menduplikasi proyek.');
    }
  };

  const handleDeleteLocal = async (id: string) => {
    if (id === activeCourse.id) {
      setStatusMessage('Buka proyek lain terlebih dahulu sebelum menghapus proyek yang sedang aktif.');
      setConfirmDeleteId(null);
      return;
    }
    try {
      await deleteLocalProject(id);
      setConfirmDeleteId(null);
      setStatusMessage('Proyek lokal berhasil dihapus.');
      await refreshProjects();
    } catch {
      setStatusMessage('Gagal menghapus proyek lokal.');
    }
  };

  const handleDeleteCloud = async (id: string) => {
    try {
      await deleteCloudCourse(id);
      setConfirmDeleteId(null);
      setStatusMessage('Proyek di Cloud berhasil dihapus.');
      await refreshProjects();
    } catch {
      setStatusMessage('Gagal menghapus proyek Cloud.');
    }
  };

  const handleSyncToCloud = async (course: Course) => {
    if (!isSignedIn) {
      setStatusMessage('Masuk dengan akun Google terlebih dahulu untuk menyinkronkan ke Cloud.');
      return;
    }
    setSyncingId(course.id);
    try {
      await saveCourseToCloud(course, roomCode);
      setStatusMessage(`"${course.title}" tersinkronisasi ke Cloud Firestore.`);
      await refreshProjects();
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Gagal menyinkronkan proyek ke Cloud.');
    } finally {
      setSyncingId(null);
    }
  };

  const handleSaveRename = async (entry: LocalProjectEntry) => {
    const clean = editingTitle.trim();
    if (!clean) {
      setEditingId(null);
      return;
    }
    const updated: Course = { ...entry.course, title: clean, updatedAt: new Date().toISOString() };
    await saveLocalProject(updated);
    if (entry.id === activeCourse.id) {
      onRenameActiveCourse(clean);
    }
    setEditingId(null);
    setStatusMessage(`Nama proyek diubah menjadi "${clean}".`);
    await refreshProjects();
  };

  const handleToggleStatus = async (entry: LocalProjectEntry) => {
    const nextStatus: 'draft' | 'published' =
      entry.projectStatus === 'published' ? 'draft' : 'published';
    const updated: Course = {
      ...entry.course,
      projectStatus: nextStatus,
      updatedAt: new Date().toISOString(),
    };
    await saveLocalProject(updated);
    if (entry.id === activeCourse.id) {
      onToggleActiveStatus(nextStatus);
    }
    await refreshProjects();
  };

  return (
    <div
      className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Dashboard Manajemen Multi-Proyek"
    >
      <div className="glass-modal-card rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 glass-modal-header text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center shrink-0">
              <FolderOpen className="w-5 h-5 text-sky-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold truncate">Dashboard Multi-Proyek</h2>
              <p className="text-xs text-slate-300 truncate">
                Kelola seluruh proyek kursus lokal &amp; sinkronisasi Cloud dalam satu tempat
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowNewForm((v) => !v)}
              className="px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Proyek Baru</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Dashboard Proyek"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Create New Project Inline Bar */}
        {showNewForm && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = newTitle.trim() || `Modul Pelatihan ${localProjects.length + 1}`;
              onCreateNewProject(clean);
              setNewTitle('');
              setShowNewForm(false);
              onClose();
            }}
            className="px-6 py-3 bg-sky-50 border-b border-sky-200 flex items-center gap-2"
          >
            <input
              type="text"
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Judul proyek kursus baru (mis. Onboarding Karyawan 2026)..."
              className="flex-1 h-9 px-3 rounded-lg border border-sky-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#0284C7]"
            />
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold"
            >
              Buat &amp; Buka
            </button>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-slate-600 text-xs font-medium"
            >
              Batal
            </button>
          </form>
        )}

        {/* Toolbar: Tabs + Search + Filter */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSourceTab('local')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                sourceTab === 'local'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Proyek Lokal ({localProjects.length})
            </button>
            <button
              type="button"
              onClick={() => setSourceTab('cloud')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                sourceTab === 'cloud'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>Cloud Firestore ({cloudProjects.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-2 flex-1 max-w-md justify-end">
            <div className="relative flex-1 min-w-[160px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari proyek..."
                className="w-full h-8 pl-8 pr-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0284C7]"
              />
            </div>
            <select
              aria-label="Filter status proyek"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'draft' | 'published')}
              className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
            >
              <option value="all">Semua Status</option>
              <option value="draft">Draft</option>
              <option value="published">Dipublikasi</option>
            </select>
            <button
              type="button"
              onClick={() => void refreshProjects()}
              title="Muat ulang daftar proyek"
              className="h-8 w-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="px-6 py-2 bg-emerald-50 border-b border-emerald-200 text-xs font-medium text-emerald-800 flex items-center justify-between">
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-emerald-600 hover:underline text-[11px]"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Project List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-slate-50/40">
          {sourceTab === 'local' ? (
            filteredLocal.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">
                Tidak ada proyek lokal yang cocok dengan pencarian Anda.
              </div>
            ) : (
              filteredLocal.map((entry) => {
                const isActive = entry.id === activeCourse.id;
                const isEditing = editingId === entry.id;
                return (
                  <div
                    key={entry.id}
                    className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-sky-50/60 border-sky-300 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5 flex-1">
                            <input
                              type="text"
                              autoFocus
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') void handleSaveRename(entry);
                                if (e.key === 'Escape') setEditingId(null);
                              }}
                              className="h-7 px-2 rounded border border-sky-400 bg-white text-xs font-bold text-slate-900 flex-1 max-w-sm"
                            />
                            <button
                              type="button"
                              onClick={() => void handleSaveRename(entry)}
                              className="p-1 rounded bg-emerald-600 text-white"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <span className="text-sm font-bold text-slate-900 truncate">
                              {entry.title}
                            </span>
                            {isActive && (
                              <span className="px-2 py-0.5 rounded bg-[#0284C7] text-white text-[10px] font-bold">
                                Aktif
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleToggleStatus(entry)}
                              title="Klik untuk ubah status Draft / Dipublikasi"
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 cursor-pointer ${
                                entry.projectStatus === 'published'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {entry.projectStatus === 'published' ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : (
                                <FileEdit className="w-3 h-3" />
                              )}
                              <span>
                                {entry.projectStatus === 'published' ? 'Dipublikasi' : 'Draft'}
                              </span>
                            </button>
                            {entry.openReviewPins > 0 && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-semibold flex items-center gap-1">
                                <MessageSquare className="w-3 h-3" />
                                <span>{entry.openReviewPins} pin review</span>
                              </span>
                            )}
                          </>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                        <span>{entry.slidesCount} slide</span>
                        <span>•</span>
                        <span>{formatBytesShort(entry.sizeBytes)}</span>
                        <span>•</span>
                        <span>Diubah {formatDateId(entry.updatedAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                      {!isActive && (
                        <button
                          type="button"
                          onClick={() => {
                            onOpenCourse(entry.course);
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold"
                        >
                          Buka
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(entry.id);
                          setEditingTitle(entry.title);
                        }}
                        title="Ubah nama proyek"
                        className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDuplicate(entry.course)}
                        title="Duplikasi proyek"
                        className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={syncingId === entry.id}
                        onClick={() => void handleSyncToCloud(entry.course)}
                        title="Sinkronkan ke Cloud Firestore"
                        className="px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-semibold flex items-center gap-1 disabled:opacity-50"
                      >
                        <CloudUpload className="w-3.5 h-3.5" />
                        <span>{syncingId === entry.id ? 'Menyimpan...' : 'Sync Cloud'}</span>
                      </button>
                      {!isActive && (
                        confirmDeleteId === entry.id ? (
                          <button
                            type="button"
                            onClick={() => void handleDeleteLocal(entry.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                          >
                            Yakin Hapus?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(entry.id)}
                            title="Hapus proyek lokal"
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )
                      )}
                    </div>
                  </div>
                );
              })
            )
          ) : !isSignedIn ? (
            <div className="text-center py-12 space-y-3">
              <Cloud className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                Masuk dengan akun Google untuk mengakses proyek Cloud Anda
              </p>
              {onSignIn && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="px-4 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold"
                >
                  Masuk dengan Google
                </button>
              )}
            </div>
          ) : filteredCloud.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              Belum ada proyek tersimpan di Cloud Firestore. Klik &ldquo;Sync Cloud&rdquo; pada proyek lokal Anda.
            </div>
          ) : (
            filteredCloud.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 truncate">{c.title}</span>
                    <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 text-[10px] font-semibold">
                      Cloud · {c.roomCode}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {c.slidesCount} slide · {c.authorName} · Diperbarui {formatDateId(c.updatedAt)}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenCourse(c.course);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold"
                  >
                    Buka dari Cloud
                  </button>
                  {confirmDeleteId === `cloud-${c.id}` ? (
                    <button
                      type="button"
                      onClick={() => void handleDeleteCloud(c.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
                    >
                      Hapus Cloud?
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(`cloud-${c.id}`)}
                      title="Hapus proyek dari Cloud"
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
