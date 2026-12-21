import React, { useState } from 'react';
import {
  Plus,
  Copy,
  Trash2,
  FileUp,
  FolderOpen,
  HelpCircle,
  Layers,
  ArrowUp,
  ArrowDown,
  Pencil,
  Check,
  Search,
  X,
  Volume2,
} from 'lucide-react';
import { Scene, Slide } from '../types/course';
import { sanitizeSafeImageSrc } from '../utils/courseLogic';
import { filterSlidesForSearch, SlideFilterType } from '../utils/courseUtilities';

interface ScenesPanelProps {
  scenes: Scene[];
  slides: Slide[];
  activeSlideId: string;
  onSelectSlide: (slideId: string) => void;
  onAddSlide: (sceneId: string) => void;
  onDuplicateSlide: (slideId: string) => void;
  onDeleteSlide: (slideId: string) => void;
  onMoveSlide?: (slideId: string, direction: 'up' | 'down') => void;
  onAddScene: () => void;
  onRenameScene?: (sceneId: string, title: string) => void;
  onDeleteScene?: (sceneId: string) => void;
  onOpenSceneAudio?: (sceneId: string) => void;
  onOpenSlideAudio?: (slideId: string) => void;
  onOpenPptxImport: () => void;
}

export const ScenesPanel: React.FC<ScenesPanelProps> = ({
  scenes,
  slides,
  activeSlideId,
  onSelectSlide,
  onAddSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onMoveSlide,
  onAddScene,
  onRenameScene,
  onDeleteScene,
  onOpenSceneAudio,
  onOpenSlideAudio,
  onOpenPptxImport,
}) => {
  const [editingSceneId, setEditingSceneId] = useState<string | null>(null);
  const [editingSceneTitle, setEditingSceneTitle] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<SlideFilterType>('all');

  const commitSceneRename = (sceneId: string) => {
    const trimmed = editingSceneTitle.trim();
    if (trimmed && onRenameScene) {
      onRenameScene(sceneId, trimmed);
    }
    setEditingSceneId(null);
  };

  const filteredSlides = filterSlidesForSearch(slides, searchQuery, typeFilter);
  const isFiltering = Boolean(searchQuery.trim()) || typeFilter !== 'all';
  const activeSceneId =
    slides.find((s) => s.id === activeSlideId)?.sceneId ?? scenes[0]?.id ?? '';

  return (
    <aside
      aria-label="Daftar Scene dan Slide"
      className="w-60 bg-[#F8FAFC] border-r border-slate-300 flex flex-col shrink-0 min-h-0"
    >
      <div className="px-3 py-2.5 border-b border-slate-200 flex items-center justify-between bg-white">
        <span className="text-xs font-display font-semibold text-slate-800">
          Scenes & Slides
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onAddScene}
            title="Tambah Scene Baru"
            aria-label="Tambah Scene Baru"
            className="p-1 rounded hover:bg-slate-100 text-slate-600 hover:text-slate-900"
          >
            <FolderOpen className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenPptxImport}
            title="Import Slide dari PPTX"
            aria-label="Import Slide dari PPTX"
            className="p-1 rounded hover:bg-slate-100 text-slate-600 hover:text-slate-900"
          >
            <FileUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Slide Search & Type Filter */}
      <div className="px-2.5 py-2 border-b border-slate-200 bg-slate-50/90 space-y-1.5">
        <div className="relative">
          <Search className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            aria-label="Cari slide"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari slide (judul / nomor)..."
            className="w-full pl-6 pr-6 py-1 rounded border border-slate-200 bg-white text-[11px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian slide"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 gap-1">
          {(
            [
              ['all', 'Semua'],
              ['quiz', 'Kuis'],
              ['hotspot', 'Hotspot'],
              ['scenario', 'Skenario'],
            ] as [SlideFilterType, string][]
          ).map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              onClick={() => setTypeFilter(val)}
              className={`py-0.5 rounded text-[10px] font-medium border transition-colors ${
                typeFilter === val
                  ? 'bg-[#0078B8] border-[#0078B8] text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
        {isFiltering && filteredSlides.length === 0 && (
          <div className="p-3 rounded border border-dashed border-slate-300 bg-white text-center text-[11px] text-slate-500">
            Tidak ada slide yang cocok.
          </div>
        )}
        {scenes.map((scene) => {
          const sceneSlides = filteredSlides.filter((s) => s.sceneId === scene.id);
          if (isFiltering && sceneSlides.length === 0) return null;
          const isEditingThisScene = editingSceneId === scene.id;

          return (
            <div key={scene.id} className="space-y-2">
              <div className="flex items-center justify-between gap-1 px-1">
                {isEditingThisScene ? (
                  <div className="flex items-center gap-1 flex-1 min-w-0">
                    <input
                      autoFocus
                      type="text"
                      aria-label="Nama Scene"
                      value={editingSceneTitle}
                      onChange={(e) => setEditingSceneTitle(e.target.value)}
                      onBlur={() => commitSceneRename(scene.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitSceneRename(scene.id);
                        if (e.key === 'Escape') setEditingSceneId(null);
                      }}
                      className="flex-1 min-w-0 px-1.5 py-0.5 text-xs bg-white border border-sky-400 rounded focus:outline-none text-slate-900"
                    />
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => commitSceneRename(scene.id)}
                      aria-label="Simpan nama scene"
                      className="p-1 rounded bg-sky-100 text-sky-700 hover:bg-sky-200 shrink-0"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span
                      onDoubleClick={() => {
                        if (!onRenameScene) return;
                        setEditingSceneId(scene.id);
                        setEditingSceneTitle(scene.title);
                      }}
                      title={`${scene.title} (Klik dua kali untuk ganti nama)`}
                      className="text-xs font-semibold text-slate-700 truncate flex-1 cursor-text"
                    >
                      {scene.title}
                    </span>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {onOpenSceneAudio && (
                        <button
                          type="button"
                          onClick={() => onOpenSceneAudio(scene.id)}
                          aria-label={
                            scene.audio?.src
                              ? `Edit audio scene ${scene.title}`
                              : `Tambah audio scene ${scene.title}`
                          }
                          title={
                            scene.audio?.src
                              ? `Audio Scene Aktif: ${scene.audio.name}`
                              : 'Tambah Audio Scene (Lintas Slide)'
                          }
                          className={`p-1 rounded transition-colors ${
                            scene.audio?.src
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'text-slate-400 hover:bg-slate-200 hover:text-slate-800'
                          }`}
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      )}
                      {onRenameScene && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSceneId(scene.id);
                            setEditingSceneTitle(scene.title);
                          }}
                          aria-label={`Ubah nama scene ${scene.title}`}
                          title="Ganti Nama Scene"
                          className="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-slate-800"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      )}
                      {onDeleteScene && scenes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteScene(scene.id)}
                          aria-label={`Hapus scene ${scene.title}`}
                          title="Hapus Scene"
                          className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onAddSlide(scene.id)}
                        aria-label={`Tambah slide di ${scene.title}`}
                        title="Tambah Slide"
                        className="p-1 rounded hover:bg-slate-200 text-slate-600"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-2">
                {sceneSlides.map((slide, slideIdxInScene) => {
                  const isActive = slide.id === activeSlideId;
                  const baseElements =
                    slide.layers.find((l) => l.kind === 'base')?.elements ?? [];
                  const safeBgImg = sanitizeSafeImageSrc(slide.backgroundImage);

                  return (
                    <div
                      key={slide.id}
                      className={`group rounded-md border transition-colors ${
                        isActive
                          ? 'border-[#0284C7] bg-sky-50/70 ring-1 ring-[#0284C7]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSlide(slide.id)}
                        className="w-full text-left p-2 block focus:outline-none"
                      >
                        {/* Mini 16:9 Thumbnail Preview */}
                        <div
                          className="w-full aspect-video rounded border border-slate-200/80 relative overflow-hidden mb-1.5"
                          style={{
                            background:
                              slide.backgroundGradient || slide.backgroundColor || '#FFFFFF',
                          }}
                        >
                          {safeBgImg && (
                            <img
                              src={safeBgImg}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="absolute inset-0 w-full h-full object-cover"
                            />
                          )}
                          {baseElements.slice(0, 5).map((el) => (
                            <div
                              key={el.id}
                              style={{
                                position: 'absolute',
                                left: `${(el.x / 960) * 100}%`,
                                top: `${(el.y / 540) * 100}%`,
                                width: `${(el.width / 960) * 100}%`,
                                height: `${(el.height / 540) * 100}%`,
                                backgroundColor:
                                  el.type === 'image'
                                    ? '#CBD5E1'
                                    : el.bgColor ||
                                      (el.type === 'heading'
                                        ? 'rgba(148,163,184,0.35)'
                                        : 'transparent'),
                                borderRadius: el.type === 'hotspot' ? '999px' : '2px',
                              }}
                            >
                              {el.type === 'image' && el.src && (
                                <img
                                  src={el.src}
                                  alt=""
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              )}
                            </div>
                          ))}
                          {slide.quiz && (
                            <div className="absolute inset-2 bg-white/95 rounded border border-sky-200 flex items-center justify-center">
                              <HelpCircle className="w-4 h-4 text-sky-600" />
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-mono font-semibold text-sky-700 shrink-0">
                            {slide.numberLabel}
                          </span>
                          <span className="text-xs font-medium text-slate-800 truncate flex-1">
                            {slide.title}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 flex-wrap">
                          <span>
                            {slide.quiz
                              ? 'Kuis'
                              : slide.layoutType === 'hotspot'
                              ? 'Hotspot'
                              : slide.layoutType === 'scenario'
                              ? 'Skenario'
                              : 'Konten'}
                          </span>
                          {slide.layers.length > 1 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-0.5">
                                <Layers className="w-2.5 h-2.5" />
                                {slide.layers.length}
                              </span>
                            </>
                          )}
                          {(() => {
                            const layerAudioCount = slide.layers.filter(
                              (l) => l.kind !== 'base' && Boolean(l.audio?.src)
                            ).length;
                            const slideAudioCount = (slide.audio?.src ? 1 : 0) + layerAudioCount;
                            if (slideAudioCount === 0) return null;
                            return (
                              <>
                                <span aria-hidden="true">·</span>
                                <span
                                  title={`${slide.audio?.src ? 'Audio Slide aktif' : ''}${
                                    slide.audio?.src && layerAudioCount > 0 ? ' + ' : ''
                                  }${layerAudioCount > 0 ? `${layerAudioCount} Audio Layer` : ''}`}
                                  className="inline-flex items-center gap-0.5 text-emerald-700 font-medium"
                                >
                                  <Volume2 className="w-2.5 h-2.5" />
                                  {slideAudioCount > 1 ? slideAudioCount : 'Audio'}
                                </span>
                              </>
                            );
                          })()}
                        </div>
                      </button>

                      {/* Quick Slide Controls: Audio, Reorder Up/Down, Duplicate, Delete */}
                      <div className="px-2 pb-1.5 flex items-center justify-between gap-1 border-t border-slate-100 pt-1">
                        <div className="flex items-center gap-0.5">
                          {onMoveSlide && (
                            <>
                              <button
                                type="button"
                                onClick={() => onMoveSlide(slide.id, 'up')}
                                disabled={slideIdxInScene === 0}
                                aria-label={`Naikkan urutan slide ${slide.title}`}
                                title="Pindah Slide ke Atas"
                                className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-25"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onMoveSlide(slide.id, 'down')}
                                disabled={slideIdxInScene === sceneSlides.length - 1}
                                aria-label={`Turunkan urutan slide ${slide.title}`}
                                title="Pindah Slide ke Bawah"
                                className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-25"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-0.5">
                          {onOpenSlideAudio && (
                            <button
                              type="button"
                              onClick={() => onOpenSlideAudio(slide.id)}
                              aria-label={`Atur audio slide ${slide.title}`}
                              title={
                                slide.audio?.src
                                  ? `Edit Audio Slide: ${slide.audio.name}`
                                  : 'Tambah Audio ke Slide / Layer'
                              }
                              className={`p-1 rounded transition-colors ${
                                slide.audio?.src
                                  ? 'text-emerald-600 hover:bg-emerald-50'
                                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <Volume2 className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDuplicateSlide(slide.id)}
                            aria-label={`Duplikat slide ${slide.title}`}
                            title="Duplikat Slide"
                            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSlide(slide.id)}
                            disabled={slides.length <= 1}
                            aria-label={`Hapus slide ${slide.title}`}
                            title="Hapus Slide"
                            className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sticky Bottom Quick Add Bar (+ Slide & + Scene) */}
      <div className="shrink-0 px-2.5 py-2 border-t border-slate-200 bg-white grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => {
            if (activeSceneId) onAddSlide(activeSceneId);
          }}
          disabled={!activeSceneId}
          title="Tambah Slide Baru di Scene Aktif"
          aria-label="Tambah Slide Baru"
          className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white text-[11px] font-semibold transition-colors shadow-2xs disabled:opacity-40"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Slide</span>
        </button>
        <button
          type="button"
          onClick={onAddScene}
          title="Tambah Scene Baru"
          aria-label="Tambah Scene Baru di Bawah"
          className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-300 text-[11px] font-semibold transition-colors"
        >
          <FolderOpen className="w-3.5 h-3.5 text-slate-600" />
          <span>+ Scene</span>
        </button>
      </div>
    </aside>
  );
};
