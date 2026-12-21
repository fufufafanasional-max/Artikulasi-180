import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  FolderOpen,
  HardDrive,
  Link2,
  Loader2,
  Music2,
  PlayCircle,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import {
  computeDynamicVideoCanvasBox,
  extractGoogleDriveFileId,
  extractTikTokVideoId,
  extractYouTubeVideoId,
} from '../utils/storylineFeatures';

export interface VideoInsertPayload {
  src: string;
  name: string;
  sourceType: 'youtube' | 'tiktok' | 'google-drive' | 'local';
  width: number;
  height: number;
  aspectRatio: number;
  autoplay: boolean;
  muted: boolean;
  loop: boolean;
  controls: boolean;
  durationSeconds?: number;
}

interface VideoInsertModalProps {
  onInsertVideo: (payload: VideoInsertPayload) => void;
  onClose: () => void;
}

type VideoTab = 'youtube' | 'tiktok' | 'google-drive' | 'local';

const ASPECT_PRESETS: { id: string; label: string; ratio: number | 'auto' }[] = [
  { id: 'auto', label: 'Otomatis', ratio: 'auto' },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '9:16', label: '9:16', ratio: 9 / 16 },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
];

export const VideoInsertModal: React.FC<VideoInsertModalProps> = ({
  onInsertVideo,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<VideoTab>('youtube');
  const [ytInput, setYtInput] = useState('');
  const [tiktokInput, setTiktokInput] = useState('');
  const [gdriveInput, setGdriveInput] = useState('');
  const [aspectPreset, setAspectPreset] = useState<string>('auto');
  const [autoplay, setAutoplay] = useState(true);
  const [loop, setLoop] = useState(false);
  const [isLoadingMeta, setIsLoadingMeta] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const ytParsed = extractYouTubeVideoId(ytInput);
  const ttParsed = extractTikTokVideoId(tiktokInput);
  const gdriveId = extractGoogleDriveFileId(gdriveInput);

  const resolveAspectRatio = (detectedRatio: number): number => {
    const preset = ASPECT_PRESETS.find((p) => p.id === aspectPreset);
    if (preset && preset.ratio !== 'auto') return preset.ratio;
    return detectedRatio;
  };

  const handleInsertYouTube = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsed = extractYouTubeVideoId(ytInput);
    if (!parsed) {
      setErrorMsg(
        'Masukkan tautan YouTube yang valid (youtube.com/watch?v=..., youtu.be/..., atau Shorts).'
      );
      return;
    }

    let detectedRatio = parsed.isShort ? 9 / 16 : 16 / 9;
    let videoTitle = `Video YouTube (${parsed.id})`;

    setIsLoadingMeta(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2000);
    try {
      const res = await fetch(
        `/api/video/oembed?url=${encodeURIComponent(
          `https://www.youtube.com/watch?v=${parsed.id}`
        )}`,
        { signal: controller.signal }
      );
      if (res.ok) {
        const meta = (await res.json()) as {
          width?: number;
          height?: number;
          title?: string;
        };
        if (meta.width && meta.height && meta.width > 0 && meta.height > 0 && !parsed.isShort) {
          detectedRatio = meta.width / meta.height;
        }
        if (meta.title) videoTitle = meta.title.slice(0, 60);
      }
    } catch {
      // Fallback to default ratio if offline or timed out
    } finally {
      window.clearTimeout(timer);
      setIsLoadingMeta(false);
    }

    const finalRatio = resolveAspectRatio(detectedRatio);
    const box = computeDynamicVideoCanvasBox(finalRatio);
    onInsertVideo({
      src: `https://www.youtube.com/watch?v=${parsed.id}`,
      name: videoTitle,
      sourceType: 'youtube',
      width: box.width,
      height: box.height,
      aspectRatio: finalRatio,
      autoplay,
      muted: false,
      loop,
      controls: false,
    });
    onClose();
  };

  const handleInsertTikTok = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsed = extractTikTokVideoId(tiktokInput);
    if (!parsed) {
      setErrorMsg(
        'Masukkan tautan TikTok yang valid (contoh: https://www.tiktok.com/@akun/video/7123456789012345678 atau vt.tiktok.com/...).'
      );
      return;
    }

    let resolvedVideoId = parsed.isShortlink ? '' : parsed.id;
    let detectedRatio = 9 / 16;
    let videoTitle = resolvedVideoId ? `Video TikTok (${resolvedVideoId.slice(-6)})` : 'Video TikTok';

    const lookupUrl = /^https?:\/\//i.test(tiktokInput.trim())
      ? tiktokInput.trim()
      : `https://www.tiktok.com/@tiktok/video/${parsed.id}`;

    setIsLoadingMeta(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3200);
    try {
      const res = await fetch(
        `/api/video/oembed?url=${encodeURIComponent(lookupUrl)}`,
        { signal: controller.signal }
      );
      if (res.ok) {
        const meta = (await res.json()) as {
          width?: number;
          height?: number;
          title?: string;
          videoId?: string;
        };
        if (meta.videoId) resolvedVideoId = meta.videoId;
        if (meta.width && meta.height && meta.width > 0 && meta.height > 0) {
          detectedRatio = meta.width / meta.height;
        }
        if (meta.title) videoTitle = meta.title.slice(0, 60);
      }
    } catch {
      // Fallback gracefully
    } finally {
      window.clearTimeout(timer);
      setIsLoadingMeta(false);
    }

    if (!resolvedVideoId) {
      setErrorMsg(
        'Tautan pendek TikTok tidak dapat dibuka otomatis. Buka link di browser lalu salin URL lengkap yang memuat /video/ANGKA.'
      );
      return;
    }

    const finalRatio = resolveAspectRatio(detectedRatio);
    const box = computeDynamicVideoCanvasBox(finalRatio);
    onInsertVideo({
      src: `https://www.tiktok.com/@tiktok/video/${resolvedVideoId}`,
      name: videoTitle,
      sourceType: 'tiktok',
      width: box.width,
      height: box.height,
      aspectRatio: finalRatio,
      autoplay,
      muted: false,
      loop,
      controls: false,
    });
    onClose();
  };

  const handleInsertGoogleDrive = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const fileId = extractGoogleDriveFileId(gdriveInput);
    if (!fileId) {
      setErrorMsg(
        'Masukkan tautan berbagi Google Drive yang valid (contoh: https://drive.google.com/file/d/.../view).'
      );
      return;
    }
    const finalRatio = resolveAspectRatio(16 / 9);
    const box = computeDynamicVideoCanvasBox(finalRatio);
    onInsertVideo({
      src: `https://drive.google.com/file/d/${fileId}/preview`,
      name: `Video Google Drive`,
      sourceType: 'google-drive',
      width: box.width,
      height: box.height,
      aspectRatio: finalRatio,
      autoplay,
      muted: false,
      loop,
      controls: false,
    });
    onClose();
  };

  const handleLocalFileSelected = (file: File | null) => {
    if (!file) return;
    setErrorMsg(null);
    if (!file.type.startsWith('video/')) {
      setErrorMsg('Pilih file video berformat MP4, WebM, atau OGG.');
      return;
    }
    setIsLoadingMeta(true);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        setIsLoadingMeta(false);
        setErrorMsg('Gagal membaca file video lokal.');
        return;
      }
      const probe = document.createElement('video');
      probe.preload = 'metadata';
      const finalize = (ratio: number, duration?: number) => {
        setIsLoadingMeta(false);
        const finalRatio = resolveAspectRatio(ratio);
        const box = computeDynamicVideoCanvasBox(finalRatio);
        onInsertVideo({
          src: dataUrl,
          name: file.name.replace(/\.[^.]+$/, ''),
          sourceType: 'local',
          width: box.width,
          height: box.height,
          aspectRatio: finalRatio,
          autoplay,
          muted: false,
          loop,
          controls: false,
          durationSeconds: duration,
        });
        onClose();
      };
      let done = false;
      probe.onloadedmetadata = () => {
        if (done) return;
        done = true;
        const ratio =
          probe.videoWidth > 0 && probe.videoHeight > 0
            ? probe.videoWidth / probe.videoHeight
            : 16 / 9;
        const dur =
          Number.isFinite(probe.duration) && probe.duration > 0 ? probe.duration : undefined;
        finalize(ratio, dur);
      };
      probe.onerror = () => {
        if (done) return;
        done = true;
        finalize(16 / 9);
      };
      probe.src = dataUrl;
      window.setTimeout(() => {
        if (!done) {
          done = true;
          finalize(16 / 9);
        }
      }, 2500);
    };
    reader.onerror = () => {
      setIsLoadingMeta(false);
      setErrorMsg('Gagal membaca file video.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sisipkan Video ke Slide"
      data-testid="video-insert-modal"
      className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl glass-modal-card rounded-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-3.5 glass-modal-header text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Video className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="font-display font-bold text-sm">Sisipkan Video Interaktif</h2>
              <p className="text-[11px] text-slate-400">
                Player bersih tanpa tombol/watermark · Autoplay dengan suara menyala otomatis
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog video"
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Clear Source Cards */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            data-testid="video-source-youtube"
            onClick={() => {
              setActiveTab('youtube');
              setErrorMsg(null);
            }}
            className={`p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1 ${
              activeTab === 'youtube'
                ? 'bg-white border-[#0078B8] ring-2 ring-[#0078B8]/25 shadow-xs'
                : 'bg-white/70 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="w-7 h-7 rounded-md bg-rose-100 text-rose-600 flex items-center justify-center">
                <PlayCircle className="w-4 h-4" />
              </span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-50 text-[#0078B8]">
                Bersih
              </span>
            </div>
            <div className="text-xs font-bold text-slate-900">Embed YouTube</div>
            <p className="text-[10px] text-slate-500 leading-snug">
              Autoplay, suara aktif, tanpa tombol &amp; logo
            </p>
          </button>

          <button
            type="button"
            data-testid="video-source-tiktok"
            onClick={() => {
              setActiveTab('tiktok');
              setErrorMsg(null);
            }}
            className={`p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1 ${
              activeTab === 'tiktok'
                ? 'bg-white border-rose-500 ring-2 ring-rose-500/20 shadow-xs'
                : 'bg-white/70 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="w-7 h-7 rounded-md bg-slate-900 text-white flex items-center justify-center">
                <Music2 className="w-4 h-4" />
              </span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-600">
                9:16
              </span>
            </div>
            <div className="text-xs font-bold text-slate-900">Embed TikTok</div>
            <p className="text-[10px] text-slate-500 leading-snug">
              Autoplay, suara aktif &amp; player bersih
            </p>
          </button>

          <button
            type="button"
            data-testid="video-source-gdrive"
            onClick={() => {
              setActiveTab('google-drive');
              setErrorMsg(null);
            }}
            className={`p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1 ${
              activeTab === 'google-drive'
                ? 'bg-white border-[#0078B8] ring-2 ring-[#0078B8]/25 shadow-xs'
                : 'bg-white/70 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="w-7 h-7 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <HardDrive className="w-4 h-4" />
              </span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                Autoplay
              </span>
            </div>
            <div className="text-xs font-bold text-slate-900">Google Drive</div>
            <p className="text-[10px] text-slate-500 leading-snug">
              Tempel link Drive &amp; putar otomatis
            </p>
          </button>

          <button
            type="button"
            data-testid="video-source-local"
            onClick={() => {
              setActiveTab('local');
              setErrorMsg(null);
              fileInputRef.current?.click();
            }}
            className={`p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1 ${
              activeTab === 'local'
                ? 'bg-white border-[#0078B8] ring-2 ring-[#0078B8]/25 shadow-xs'
                : 'bg-white/70 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="w-7 h-7 rounded-md bg-sky-100 text-[#0078B8] flex items-center justify-center">
                <FolderOpen className="w-4 h-4" />
              </span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                MP4
              </span>
            </div>
            <div className="text-xs font-bold text-slate-900">File Explorer</div>
            <p className="text-[10px] text-slate-500 leading-snug">
              Unggah file lokal &amp; deteksi rasio asli
            </p>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/webm,video/ogg"
          className="hidden"
          onChange={(e) => {
            handleLocalFileSelected(e.target.files?.[0] ?? null);
            e.target.value = '';
          }}
        />

        {/* Body Form */}
        <div className="p-5 space-y-4">
          {activeTab === 'youtube' && (
            <form onSubmit={handleInsertYouTube} className="space-y-3.5">
              <div>
                <label
                  htmlFor="yt-url-input"
                  className="block text-xs font-semibold text-slate-800 mb-1"
                >
                  Tautan atau ID Video YouTube
                </label>
                <div className="relative">
                  <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="yt-url-input"
                    type="text"
                    autoFocus
                    value={ytInput}
                    onChange={(e) => setYtInput(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... atau https://youtube.com/shorts/..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#0078B8] focus:ring-2 focus:ring-sky-100"
                  />
                </div>
                {ytParsed && (
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      ID terdeteksi: <code className="font-mono">{ytParsed.id}</code> (
                      {ytParsed.isShort ? 'Shorts 9:16' : 'Rasio otomatis'} · Tanpa tombol &amp; watermark)
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-semibold text-slate-600 mr-1">Rasio:</span>
                  {ASPECT_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setAspectPreset(p.id)}
                      className={`px-2 py-1 rounded text-[11px] font-semibold border transition-colors ${
                        aspectPreset === p.id
                          ? 'bg-[#0078B8] border-[#0078B8] text-white'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-700">
                  <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={autoplay}
                      onChange={(e) => setAutoplay(e.target.checked)}
                      className="accent-[#0078B8]"
                    />
                    <span>Autoplay + Suara</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={loop}
                      onChange={(e) => setLoop(e.target.checked)}
                      className="accent-[#0078B8]"
                    />
                    <span>Loop</span>
                  </label>
                </div>
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {errorMsg}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isLoadingMeta}
                  className="px-4 py-2 rounded-lg bg-[#0078B8] hover:bg-[#0369A1] text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isLoadingMeta ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Sisipkan YouTube</span>
                </button>
              </div>
            </form>
          )}

          {activeTab === 'tiktok' && (
            <form onSubmit={handleInsertTikTok} className="space-y-3.5">
              <div>
                <label
                  htmlFor="tiktok-url-input"
                  className="block text-xs font-semibold text-slate-800 mb-1"
                >
                  Tautan atau ID Video TikTok
                </label>
                <div className="relative">
                  <Music2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="tiktok-url-input"
                    type="text"
                    autoFocus
                    value={tiktokInput}
                    onChange={(e) => setTiktokInput(e.target.value)}
                    placeholder="https://www.tiktok.com/@username/video/7123456789012345678 atau vt.tiktok.com/..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                  />
                </div>
                {ttParsed && (
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {ttParsed.isShortlink
                        ? 'Tautan pendek TikTok terdeteksi · Akan dikonversi otomatis ke video ID'
                        : `ID TikTok terdeteksi: ${ttParsed.id} · Player bersih tanpa tombol & suara otomatis menyala`}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-semibold text-slate-600 mr-1">Rasio:</span>
                  {ASPECT_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setAspectPreset(p.id)}
                      className={`px-2 py-1 rounded text-[11px] font-semibold border transition-colors ${
                        aspectPreset === p.id
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-700">
                  <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={autoplay}
                      onChange={(e) => setAutoplay(e.target.checked)}
                      className="accent-slate-900"
                    />
                    <span>Autoplay + Suara</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={loop}
                      onChange={(e) => setLoop(e.target.checked)}
                      className="accent-slate-900"
                    />
                    <span>Loop</span>
                  </label>
                </div>
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {errorMsg}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isLoadingMeta}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isLoadingMeta ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Music2 className="w-3.5 h-3.5" />
                  )}
                  <span>Sisipkan TikTok</span>
                </button>
              </div>
            </form>
          )}

          {activeTab === 'google-drive' && (
            <form onSubmit={handleInsertGoogleDrive} className="space-y-3.5">
              <div>
                <label
                  htmlFor="gdrive-url-input"
                  className="block text-xs font-semibold text-slate-800 mb-1"
                >
                  Tautan Berbagi Video Google Drive
                </label>
                <div className="relative">
                  <HardDrive className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="gdrive-url-input"
                    type="text"
                    autoFocus
                    value={gdriveInput}
                    onChange={(e) => setGdriveInput(e.target.value)}
                    placeholder="https://drive.google.com/file/d/FILE_ID/view?usp=sharing"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#0078B8] focus:ring-2 focus:ring-sky-100"
                  />
                </div>
                <p className="mt-1 text-[10.5px] text-slate-500">
                  Pastikan akses file Google Drive disetel ke{' '}
                  <strong>Siapa saja yang memiliki link (Viewer)</strong>.
                </p>
                {gdriveId && (
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>File ID Drive valid · Otomatis dikonversi ke mode embed Autoplay</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-semibold text-slate-600 mr-1">Rasio Kanvas:</span>
                  {ASPECT_PRESETS.filter((p) => p.id !== 'auto').map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setAspectPreset(p.id)}
                      className={`px-2 py-1 rounded text-[11px] font-semibold border transition-colors ${
                        (aspectPreset === 'auto' ? '16:9' : aspectPreset) === p.id
                          ? 'bg-[#0078B8] border-[#0078B8] text-white'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={autoplay}
                    onChange={(e) => setAutoplay(e.target.checked)}
                    className="accent-[#0078B8]"
                  />
                  <span>Autoplay saat tampil</span>
                </label>
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {errorMsg}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>Sisipkan Google Drive</span>
                </button>
              </div>
            </form>
          )}

          {activeTab === 'local' && (
            <div className="space-y-3">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-sky-300 hover:border-[#0078B8] bg-sky-50/40 rounded-xl p-7 text-center cursor-pointer transition-colors"
              >
                {isLoadingMeta ? (
                  <div className="flex flex-col items-center gap-2 text-[#0078B8]">
                    <Loader2 className="w-7 h-7 animate-spin" />
                    <span className="text-xs font-semibold">
                      Membaca resolusi &amp; rasio asli video...
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <FolderOpen className="w-8 h-8 text-[#0078B8]" />
                    <div className="text-xs font-bold text-slate-900">
                      Klik untuk Membuka File Explorer
                    </div>
                    <p className="text-[11px] text-slate-500 max-w-sm">
                      Mendukung MP4, WebM, dan OGG. Rasio 16:9, 9:16, 1:1, atau 4:3 akan dideteksi
                      otomatis agar pas di kanvas.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-700">
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={autoplay}
                      onChange={(e) => setAutoplay(e.target.checked)}
                      className="accent-[#0078B8]"
                    />
                    <span>Autoplay + Suara</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={loop}
                      onChange={(e) => setLoop(e.target.checked)}
                      className="accent-[#0078B8]"
                    />
                    <span>Loop</span>
                  </label>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {errorMsg}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
