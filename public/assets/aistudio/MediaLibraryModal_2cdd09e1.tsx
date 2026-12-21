import React, { useMemo, useRef, useState } from 'react';
import {
  X,
  Image as ImageIcon,
  Volume2,
  Film,
  Upload,
  Search,
  Plus,
  Play,
  Pause,
  RefreshCw,
  FolderOpen,
  Sparkles,
  Trash2,
  Loader2,
} from 'lucide-react';
import { Course } from '../types/course';
import {
  extractCourseMediaLibrary,
  ProjectMediaAsset,
} from '../utils/studioProTools';
import { formatAudioDuration } from '../utils/audioUtils';
import { findUnusedMediaAssets } from '../utils/mediaOptimizer';
import { formatBytes } from '../utils/projectFile';

interface MediaLibraryModalProps {
  course: Course;
  hasSelectedImage?: boolean;
  onClose: () => void;
  onInsertImage: (src: string, name: string) => void;
  onReplaceSelectedImage?: (src: string, name: string) => void;
  onAttachSlideAudio: (src: string, name: string, durationSeconds?: number) => void;
  onInsertVideo: (src: string, name: string) => void;
  onUploadFilesToLibrary: (files: File[]) => void;
  onPurgeUnusedMedia?: () => void;
  onOptimizeAllImages?: () => Promise<void> | void;
}

export const MediaLibraryModal: React.FC<MediaLibraryModalProps> = ({
  course,
  hasSelectedImage = false,
  onClose,
  onInsertImage,
  onReplaceSelectedImage,
  onAttachSlideAudio,
  onInsertVideo,
  onUploadFilesToLibrary,
  onPurgeUnusedMedia,
  onOptimizeAllImages,
}) => {
  const [filter, setFilter] = useState<'all' | 'image' | 'audio' | 'video'>('all');
  const [search, setSearch] = useState('');
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const audioPreviewRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allAssets = useMemo(() => extractCourseMediaLibrary(course), [course]);
  const unusedReport = useMemo(() => findUnusedMediaAssets(course), [course]);

  const counts = useMemo(
    () => ({
      all: allAssets.length,
      image: allAssets.filter((a) => a.kind === 'image').length,
      audio: allAssets.filter((a) => a.kind === 'audio').length,
      video: allAssets.filter((a) => a.kind === 'video').length,
    }),
    [allAssets]
  );

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allAssets.filter((asset) => {
      if (filter !== 'all' && asset.kind !== filter) return false;
      if (q && !asset.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allAssets, filter, search]);

  const handleToggleAudioPreview = (asset: ProjectMediaAsset) => {
    if (playingAudioId === asset.id) {
      audioPreviewRef.current?.pause();
      setPlayingAudioId(null);
      return;
    }
    if (audioPreviewRef.current) {
      audioPreviewRef.current.pause();
    }
    const audio = new Audio(asset.src);
    audioPreviewRef.current = audio;
    audio.onended = () => setPlayingAudioId(null);
    audio
      .play()
      .then(() => setPlayingAudioId(asset.id))
      .catch(() => setPlayingAudioId(null));
  };

  const handleClose = () => {
    audioPreviewRef.current?.pause();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pustaka Media Proyek"
      onClick={handleClose}
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('Files')) {
            e.preventDefault();
            setIsDraggingOver(true);
          }
        }}
        onDragLeave={(e) => {
          if (e.currentTarget.contains(e.relatedTarget as Node)) return;
          setIsDraggingOver(false);
        }}
        onDrop={(e) => {
          setIsDraggingOver(false);
          const files = Array.from(e.dataTransfer.files || []);
          if (files.length > 0) {
            e.preventDefault();
            onUploadFilesToLibrary(files);
          }
        }}
        className="bg-white rounded-xl border border-slate-300 shadow-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden relative"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#1E242B] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="font-display font-bold text-base">Pustaka Media Proyek</h2>
              <p className="text-xs text-slate-400">
                Pakai ulang semua gambar, audio narasi, dan video dari seluruh slide tanpa unggah berulang
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,audio/*,video/mp4,video/webm"
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                e.target.value = '';
                if (files.length > 0) onUploadFilesToLibrary(files);
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Unggah Aset</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup Pustaka Media"
              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/75">
            {(
              [
                { id: 'all', label: 'Semua', count: counts.all },
                { id: 'image', label: 'Gambar', count: counts.image },
                { id: 'audio', label: 'Audio', count: counts.audio },
                { id: 'video', label: 'Video', count: counts.video },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama file media..."
              className="w-full h-8 pl-8 pr-3 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0078B8]"
            />
          </div>
        </div>

        {/* Media Compression & Unused Asset Cleaner Bar */}
        {(onOptimizeAllImages || onPurgeUnusedMedia) && (
          <div className="px-5 py-2.5 bg-sky-50/70 border-b border-sky-200/80 flex flex-wrap items-center justify-between gap-2.5">
            <div className="text-[11px] text-slate-700">
              <span className="font-semibold text-slate-900">Optimasi Ukuran Proyek & SCORM:</span>{' '}
              {unusedReport.unusedCount > 0 ? (
                <span>
                  Ditemukan{' '}
                  <strong className="text-amber-700">{unusedReport.unusedCount} aset tidak terpakai</strong>{' '}
                  (hemat ~{formatBytes(unusedReport.reclaimableBytes)})
                </span>
              ) : (
                <span className="text-emerald-700 font-medium">
                  Semua aset pustaka aktif terpakai di slide
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {onOptimizeAllImages && counts.image > 0 && (
                <button
                  type="button"
                  disabled={isOptimizing}
                  onClick={async () => {
                    setIsOptimizing(true);
                    try {
                      await onOptimizeAllImages();
                    } finally {
                      setIsOptimizing(false);
                    }
                  }}
                  className="px-2.5 py-1 rounded-md border border-sky-300 bg-white hover:bg-sky-50 text-[#0078B8] text-[11px] font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {isOptimizing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{isOptimizing ? 'Mengompres...' : 'Kompres Semua Foto'}</span>
                </button>
              )}
              {onPurgeUnusedMedia && unusedReport.unusedCount > 0 && (
                <button
                  type="button"
                  onClick={onPurgeUnusedMedia}
                  className="px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Bersihkan {unusedReport.unusedCount} Tidak Terpakai</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Asset Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {filteredAssets.length === 0 ? (
            <div className="py-16 text-center space-y-2 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
              <FolderOpen className="w-10 h-10 text-slate-300 mx-auto" />
              <div className="text-sm font-semibold text-slate-700">
                Belum ada aset media yang cocok
              </div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Seret file PNG, JPG, MP3, WAV, atau MP4 langsung ke jendela ini (atau ke kanvas editor) untuk menyimpannya di Pustaka Media proyek.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
                >
                  {/* Preview Header */}
                  <div className="h-32 bg-slate-100 relative flex items-center justify-center overflow-hidden border-b border-slate-100">
                    {asset.kind === 'image' ? (
                      <img
                        src={asset.src}
                        alt={asset.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain p-1.5"
                      />
                    ) : asset.kind === 'video' ? (
                      <video
                        src={asset.src}
                        muted
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-emerald-700">
                        <button
                          type="button"
                          onClick={() => handleToggleAudioPreview(asset)}
                          aria-label={
                            playingAudioId === asset.id
                              ? `Jeda ${asset.name}`
                              : `Putar ${asset.name}`
                          }
                          className="w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-sm transition-colors"
                        >
                          {playingAudioId === asset.id ? (
                            <Pause className="w-5 h-5" />
                          ) : (
                            <Play className="w-5 h-5 ml-0.5" />
                          )}
                        </button>
                        <span className="text-[11px] font-mono text-slate-600 tabular-nums">
                          {asset.durationSeconds
                            ? formatAudioDuration(asset.durationSeconds)
                            : 'Audio Track'}
                        </span>
                      </div>
                    )}

                    <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-slate-900/75 text-white text-[10px] font-medium flex items-center gap-1">
                      {asset.kind === 'image' ? (
                        <ImageIcon className="w-2.5 h-2.5" />
                      ) : asset.kind === 'audio' ? (
                        <Volume2 className="w-2.5 h-2.5" />
                      ) : (
                        <Film className="w-2.5 h-2.5" />
                      )}
                      <span>
                        {asset.kind === 'image'
                          ? 'Gambar'
                          : asset.kind === 'audio'
                          ? 'Audio'
                          : 'Video'}
                      </span>
                    </span>
                  </div>

                  {/* Metadata & Actions */}
                  <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
                    <div className="min-w-0">
                      <div
                        className="text-xs font-semibold text-slate-800 truncate"
                        title={asset.name}
                      >
                        {asset.name}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {asset.usedOnSlides.length > 0
                          ? `Dipakai di slide: ${asset.usedOnSlides.join(', ')}`
                          : 'Tersimpan di pustaka proyek'}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {asset.kind === 'image' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onInsertImage(asset.src, asset.name);
                              handleClose();
                            }}
                            className="flex-1 h-7 px-2 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Sisipkan</span>
                          </button>
                          {hasSelectedImage && onReplaceSelectedImage && (
                            <button
                              type="button"
                              onClick={() => {
                                onReplaceSelectedImage(asset.src, asset.name);
                                handleClose();
                              }}
                              title="Ganti gambar yang sedang dipilih dengan aset ini"
                              className="h-7 px-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium flex items-center gap-1"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Ganti</span>
                            </button>
                          )}
                        </>
                      )}

                      {asset.kind === 'audio' && (
                        <button
                          type="button"
                          onClick={() => {
                            onAttachSlideAudio(asset.src, asset.name, asset.durationSeconds);
                            handleClose();
                          }}
                          className="flex-1 h-7 px-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Pasang ke Slide Ini</span>
                        </button>
                      )}

                      {asset.kind === 'video' && (
                        <button
                          type="button"
                          onClick={() => {
                            onInsertVideo(asset.src, asset.name);
                            handleClose();
                          }}
                          className="flex-1 h-7 px-2 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Sisipkan Video</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drag Drop Overlay */}
        {isDraggingOver && (
          <div className="absolute inset-3 z-50 rounded-xl border-2 border-dashed border-[#0078B8] bg-sky-50/92 flex flex-col items-center justify-center text-[#0369A1] pointer-events-none">
            <Upload className="w-10 h-10 mb-2" />
            <div className="text-sm font-bold">Lepaskan File untuk Menambahkan ke Pustaka Media</div>
            <div className="text-xs text-sky-700 mt-0.5">Mendukung PNG, JPG, SVG, MP3, WAV, MP4, WebM</div>
          </div>
        )}
      </div>
    </div>
  );
};
