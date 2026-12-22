import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
  AnimationType,
  CanvasElement,
  ElementFontFamily,
  ElementType,
  EmphasisAnimationType,
  ExitAnimationType,
  Slide,
  SlideLayer,
  SlideMasterConfig,
} from '../types/course';
import { sanitizeSafeImageSrc } from '../utils/courseLogic';
import {
  applyVideoCropUpdate,
  computeVideoCropDrag,
  computeVideoCropInnerStyle,
  getActiveCaptionCue,
  getFullUncroppedVideoRect,
  hasVideoCrop,
  normalizeVideoCrop,
  parseVideoSource,
  sanitizeSafeVideoSrc,
  VideoCropHandleDir,
} from '../utils/storylineFeatures';
import { CustomTikTokPlayer, CustomYouTubePlayer } from './CustomYouTubePlayer';
import { PollResultsCard, buildPreviewPollRows } from './PollResultsCard';
import { CarouselLayerOverlay, LightboxMediaOverlay } from './InteractiveLayerCard';
import { resolveButtonBoxShadow } from '../data/buttonPresets';
import {
  clampVolume,
  formatAudioDuration,
  sanitizeSafeAudioSrc,
} from '../utils/audioUtils';
import {
  computeKaraokeWordIndex,
  getSingleLineCaptionWindow,
  resolveCaptionVisualStyleClass,
} from '../utils/subtitleEngine';
import { buildCharacterSvgDataUrl } from '../data/characters';
import { getEasingCss, getSlidePatternCss, getSlideThemeDecorDataUri } from '../data/designSystem';
import { playSoundEffect } from '../utils/soundEffects';
import {
  Lock,
  Unlock,
  SlidersHorizontal,
  Image as ImageIcon,
  Film,
  Trash2,
  Copy,
  ClipboardPaste,
  FlipHorizontal2,
  ArrowUpToLine,
  ArrowDownToLine,
  EyeOff,
  Paintbrush,
  Sparkles,
  RotateCw,
  Crop,
  Group,
  Ungroup,
  Check,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Highlighter,
  RemoveFormatting,
  AlignHorizontalSpaceAround,
  AlignVerticalSpaceAround,
  Maximize2,
  PanelLeft,
  PanelRight,
  PanelBottom,
  Layers,
  Crosshair,
  Volume2,
  Eye,
  Plus,
  Minus,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Pencil,
  ExternalLink,
  X,
  Play,
  Pause,
  VolumeX,
  Upload,
  AlertCircle,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignCenterHorizontal,
  AlignEndHorizontal,
  Link2,
  Zap,
  Type,
  FileText,
  LayoutTemplate,
  Repeat,
  CheckSquare,
} from 'lucide-react';
import { ShapeGraphic } from './ShapeGalleryPopover';
import {
  computeSmartMarkerPopupOffset,
  getLinkedShowLayerId,
  getMarkerCardClasses,
  getMarkerIconOption,
} from '../utils/interactiveOverlays';
import {
  applyColorOpacity,
  getCssBorderStyle,
  resolveShapeEffectStyles,
} from '../utils/shapeEffects';
import {
  buildElementTransformCss,
  computeCtrlClickSelection,
  computeFitInsideStage,
  computeHandleHitScale,
  computeMarqueeIntersectingIds,
  computeMultiAlign,
  computeMultiDistribute,
  computeMultiMatchSize,
  computeMultiResizePatches,
  computeResizeFromHandle,
  computeSelectionBounds as computeBoxSelectionBounds,
  computeSmartGuides,
  computeSmartResizeSnap,
  EqualGapGuide,
  isElementOutsideStage,
  isValidMarqueeDrag,
  LayerArrangeAction,
  MatchSizeMode,
  MultiResizeItemOrigin,
  ResizeHandleDir,
  resolveElementShadowCss,
  resolveFontFamilyCss,
  resolveSlideMasterLogoRect,
  SameSizeGuide,
  shouldActivateDrag,
  SmartGuideLine,
  StageAlignAction,
} from '../utils/canvasTransform';
import {
  computeEdgeCropDrag,
  computeDeltaRotationDeg,
  computeResetEdgeCrop,
  expandSelectionWithGroups,
  getGroupMemberIds,
  getImageCropImgStyle,
  getImageEdgeCropInsets,
  getImageMaskContainerStyle,
  getSelectionGroupId,
  getUncroppedGhostFrame,
  IMAGE_MASK_PRESETS,
  ImageCropInsets,
} from '../utils/studioProTools';
import { getLucideIconComponent } from '../utils/iconLibrary';
import {
  buildMotionPathKeyframes,
  buildMotionPathSvgGeometry,
  evaluateMotionPathAtTime,
  hasActiveMotionPath,
} from '../utils/motionPaths';
import {
  plainTextToRichHtml,
  sanitizeHrefUrl,
  sanitizeRichTextHtml,
  stripInlineColorFromRichHtml,
  stripRichTextToPlain,
} from '../utils/richText';

import {
  getQuizTypeMeta,
  getRelativeLuminance,
  isLegacyQuizHeaderElement,
  parseCssColorToRgb,
  QuizVisualTheme,
} from '../utils/quizTheme';
import { FONT_FAMILY_OPTIONS } from '../data/designSystem';

const POPUP_FONT_OPTIONS = FONT_FAMILY_OPTIONS;

interface CanvasVideoElementProps {
  el: CanvasElement;
  interactive: boolean;
  isPlayingTimeline: boolean;
  playheadTime: number;
  onUpdateElement: (elementId: string, patch: Partial<CanvasElement>) => void;
  onSelectElement: (elementId: string) => void;
}

const CanvasVideoElement: React.FC<CanvasVideoElementProps> = React.memo(({
  el,
  interactive,
  isPlayingTimeline,
  playheadTime,
  onUpdateElement,
  onSelectElement,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const embedIframeRef = useRef<HTMLIFrameElement | null>(null);
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const [isPlayingLocal, setIsPlayingLocal] = useState(false);
  const [embedPlaying, setEmbedPlaying] = useState(false);
  const [embedReloadNonce, setEmbedReloadNonce] = useState(0);
  const [isMutedLocal, setIsMutedLocal] = useState(Boolean(el.videoMuted));
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [videoError, setVideoError] = useState<string | null>(null);

  const safeSrc = sanitizeSafeVideoSrc(el.src);
  const parsedVideo = parseVideoSource(safeSrc, {
    autoplay: embedPlaying,
    muted: isMutedLocal,
    loop: Boolean(el.videoLoop),
  });
  const embedUrl = parsedVideo.embedUrl;

  useEffect(() => {
    setIsMutedLocal(Boolean(el.videoMuted));
    if (videoRef.current) {
      videoRef.current.muted = Boolean(el.videoMuted);
    }
  }, [el.videoMuted]);

  useEffect(() => {
    setVideoError(null);
    setIsPlayingLocal(false);
    setEmbedPlaying(false);
    setEmbedReloadNonce(0);
    setCurrentTimeSec(0);
    setDurationSec(0);
  }, [safeSrc]);

  // Sync HTML5 video playback with Timeline Play / Pause & Playhead!
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !safeSrc || embedUrl) return;
    if (!isPlayingTimeline) {
      return;
    }
    const localOffset = playheadTime - (el.startTime || 0);
    const inWindow = localOffset >= -0.05 && localOffset <= (el.duration || 10) + 0.05;
    if (inWindow) {
      const targetTime = Math.max(0, localOffset);
      if (
        Number.isFinite(vid.duration) &&
        vid.duration > 0 &&
        Math.abs(vid.currentTime - Math.min(targetTime, vid.duration - 0.05)) > 0.6
      ) {
        try {
          vid.currentTime = Math.min(targetTime, Math.max(0, vid.duration - 0.05));
        } catch {
          // ignore seek before metadata
        }
      }
      if (vid.paused) {
        vid.play().catch(() => {
          vid.muted = true;
          setIsMutedLocal(true);
          vid.play().catch(() => {});
        });
      }
    } else if (!vid.paused) {
      vid.pause();
    }
  }, [isPlayingTimeline, playheadTime, el.startTime, el.duration, safeSrc, embedUrl]);

  // Pause video cleanly when timeline stops playing (only if timeline had been driving it)
  const prevTimelinePlayingRef = useRef(isPlayingTimeline);
  useEffect(() => {
    if (prevTimelinePlayingRef.current && !isPlayingTimeline) {
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      }
    }
    prevTimelinePlayingRef.current = isPlayingTimeline;
  }, [isPlayingTimeline]);

  const handleTogglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    setVideoError(null);
    if (vid.paused || vid.ended) {
      if (vid.ended) vid.currentTime = 0;
      vid.muted = isMutedLocal;
      vid.play().catch(() => {
        // Fallback to muted playback if browser blocks unmuted play before gesture
        vid.muted = true;
        setIsMutedLocal(true);
        vid.play().catch(() => {
          setVideoError('Format codec video tidak didukung browser. Gunakan MP4 (H.264/AAC) atau WebM.');
        });
      });
    } else {
      vid.pause();
    }
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isMutedLocal;
    setIsMutedLocal(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const nextSec = Number(e.target.value);
    if (videoRef.current && Number.isFinite(nextSec)) {
      videoRef.current.currentTime = nextSec;
      setCurrentTimeSec(nextSec);
    }
  };

  const handleDirectUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size <= 6 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onUpdateElement(el.id, {
            src: reader.result,
            name: file.name,
            videoControls: true,
            lockAspectRatio: true,
          });
        }
      };
      reader.readAsDataURL(file);
    } else {
      const blobUrl = URL.createObjectURL(file);
      onUpdateElement(el.id, {
        src: blobUrl,
        name: file.name,
        videoControls: true,
        lockAspectRatio: true,
      });
    }
  };

  const fmtTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const handleToggleEmbedPlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !embedPlaying;
    setEmbedPlaying(next);
    if (parsedVideo.provider === 'vimeo') {
      try {
        embedIframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ method: next ? 'play' : 'pause' }),
          '*'
        );
      } catch {
        // fallback reload
      }
    } else if (parsedVideo.provider === 'google-drive') {
      setEmbedReloadNonce((n) => n + 1);
    }
  };

  const handleToggleEmbedMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isMutedLocal;
    setIsMutedLocal(nextMuted);
    if (parsedVideo.provider === 'vimeo') {
      try {
        embedIframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ method: 'setVolume', value: nextMuted ? 0 : 1 }),
          '*'
        );
      } catch {
        // ignore
      }
    }
  };

  const isEmbedVideo = Boolean(
    (parsedVideo.provider === 'youtube' && parsedVideo.videoId) ||
      (parsedVideo.provider === 'tiktok' && parsedVideo.videoId) ||
      embedUrl
  );

  const embedProviderLabel =
    parsedVideo.provider === 'youtube'
      ? 'YouTube'
      : parsedVideo.provider === 'tiktok'
      ? 'TikTok'
      : parsedVideo.provider === 'google-drive'
      ? 'Google Drive'
      : parsedVideo.provider === 'vimeo'
      ? 'Vimeo'
      : 'Embed';

  return (
    <div
      data-testid={`canvas-video-${el.id}`}
      data-embed-playing={isEmbedVideo ? String(embedPlaying) : undefined}
      className="w-full h-full bg-slate-950 border border-slate-700 overflow-hidden relative flex flex-col items-center justify-center text-slate-200 group/vid"
      style={{ borderRadius: el.borderRadius ?? 10 }}
    >
      <input
        ref={uploadRef}
        type="file"
        accept="video/mp4,video/webm,video/ogg"
        onChange={handleDirectUpload}
        className="hidden"
        aria-label={`Unggah file video untuk ${el.name}`}
      />

      {parsedVideo.provider === 'youtube' && parsedVideo.videoId ? (
        <div className="w-full h-full relative pointer-events-none select-none">
          <CustomYouTubePlayer
            videoId={parsedVideo.videoId}
            title={el.name}
            borderRadius={el.borderRadius ?? 10}
            interactive={false}
            canvasMode={interactive}
            isPlaying={embedPlaying}
            onPlayingChange={setEmbedPlaying}
            muted={isMutedLocal}
            loop={Boolean(el.videoLoop)}
            cropTop={el.videoCropTop}
            cropRight={el.videoCropRight}
            cropBottom={el.videoCropBottom}
            cropLeft={el.videoCropLeft}
          />
        </div>
      ) : parsedVideo.provider === 'tiktok' && parsedVideo.videoId ? (
        <div className="w-full h-full relative pointer-events-none select-none">
          <CustomTikTokPlayer
            videoId={parsedVideo.videoId}
            title={el.name}
            borderRadius={el.borderRadius ?? 10}
            interactive={false}
            canvasMode={interactive}
            isPlaying={embedPlaying}
            onPlayingChange={setEmbedPlaying}
            muted={isMutedLocal}
            loop={Boolean(el.videoLoop)}
            cropTop={el.videoCropTop}
            cropRight={el.videoCropRight}
            cropBottom={el.videoCropBottom}
            cropLeft={el.videoCropLeft}
          />
        </div>
      ) : embedUrl ? (
        <div className="w-full h-full relative overflow-hidden pointer-events-none select-none bg-slate-950">
          <div
            style={computeVideoCropInnerStyle({
              top: el.videoCropTop,
              right: el.videoCropRight,
              bottom: el.videoCropBottom,
              left: el.videoCropLeft,
            })}
          >
            <iframe
              key={`${parsedVideo.provider}-${embedReloadNonce}`}
              ref={embedIframeRef}
              src={embedUrl}
              title={el.name}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0 pointer-events-none"
            />
          </div>
        </div>
      ) : safeSrc ? (
        <>
          <div
            style={computeVideoCropInnerStyle({
              top: el.videoCropTop,
              right: el.videoCropRight,
              bottom: el.videoCropBottom,
              left: el.videoCropLeft,
            })}
          >
            <video
              ref={videoRef}
              src={safeSrc}
              loop={Boolean(el.videoLoop)}
              muted={isMutedLocal}
              playsInline
              preload="metadata"
              onPlay={() => setIsPlayingLocal(true)}
              onPause={() => setIsPlayingLocal(false)}
              onEnded={() => setIsPlayingLocal(false)}
              onLoadedMetadata={(e) => {
                const d = e.currentTarget.duration;
                if (Number.isFinite(d) && d > 0) setDurationSec(d);
                const trimS = Math.max(0, Number(el.videoTrimStart ?? 0));
                if (trimS > 0 && trimS < d) {
                  e.currentTarget.currentTime = trimS;
                }
              }}
              onTimeUpdate={(e) => {
                const t = e.currentTarget.currentTime;
                const trimS = Math.max(0, Number(el.videoTrimStart ?? 0));
                const trimE = Number(el.videoTrimEnd ?? 0);
                if (trimE > trimS && t >= trimE) {
                  if (el.videoLoop) {
                    e.currentTarget.currentTime = trimS;
                    e.currentTarget.play().catch(() => {});
                  } else {
                    e.currentTarget.pause();
                    e.currentTarget.currentTime = trimS;
                  }
                }
                setCurrentTimeSec(e.currentTarget.currentTime);
              }}
              onError={() =>
                setVideoError('Video tidak dapat diputar. Pastikan format MP4 (H.264/AAC), WebM, atau URL langsung yang valid.')
              }
              className="w-full h-full object-cover bg-slate-950 pointer-events-none"
            />
          </div>

          {/* Center Play Button Overlay when paused (interactive, does not hijack box drag outside button) */}
          {interactive && !isPlayingLocal && !videoError && (
            <button
              type="button"
              aria-label={`Putar video ${el.name}`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={handleTogglePlay}
              className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-[#0284C7]/90 hover:bg-[#0369A1] text-white shadow-xl border-2 border-white/80 flex items-center justify-center transition-transform hover:scale-105 z-20 cursor-pointer"
            >
              <Play className="w-6 h-6 ml-0.5 fill-current" />
            </button>
          )}

          {/* Error Notice */}
          {videoError && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute inset-x-3 bottom-12 z-30 rounded-lg bg-red-950/90 border border-red-400/50 px-3 py-2 text-[11px] text-red-100 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
              <span>{videoError}</span>
            </div>
          )}

          {/* Compact Interactive Bottom Transport Controls */}
          {interactive && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-x-0 bottom-0 z-20 px-2.5 py-1.5 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent flex items-center gap-2 text-white"
            >
              <button
                type="button"
                aria-label={isPlayingLocal ? `Jeda video ${el.name}` : `Putar video ${el.name}`}
                onClick={handleTogglePlay}
                className="w-6 h-6 rounded-full bg-white/15 hover:bg-[#0284C7] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                {isPlayingLocal ? (
                  <Pause className="w-3 h-3 fill-current" />
                ) : (
                  <Play className="w-3 h-3 ml-0.5 fill-current" />
                )}
              </button>
              <span className="text-[10px] font-mono tabular-nums text-slate-200 shrink-0">
                {fmtTime(currentTimeSec)} / {fmtTime(durationSec)}
              </span>
              <input
                type="range"
                aria-label={`Posisi putar video ${el.name}`}
                min={0}
                max={Math.max(0.1, durationSec || 1)}
                step={0.1}
                value={Math.min(currentTimeSec, durationSec || 1)}
                onChange={handleSeekChange}
                className="flex-1 h-1 accent-sky-400 cursor-pointer min-w-0"
              />
              <button
                type="button"
                aria-label={isMutedLocal ? `Aktifkan suara video ${el.name}` : `Bisukan video ${el.name}`}
                onClick={handleToggleMute}
                className="w-6 h-6 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                {isMutedLocal ? <VolumeX className="w-3 h-3 text-amber-300" /> : <Volume2 className="w-3 h-3" />}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 px-4 text-center">
          <Film className="w-8 h-8 text-sky-400" />
          <span className="text-xs font-semibold text-white">{el.name}</span>
          <span className="text-[10px] text-slate-400 leading-snug max-w-[260px]">
            Unggah file MP4/WebM langsung di sini atau tempel URL video / YouTube di panel kanan
          </span>
          {interactive && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onSelectElement(el.id);
                uploadRef.current?.click();
              }}
              className="mt-1 px-3 py-1.5 rounded-md bg-[#0284C7] hover:bg-[#0369A1] text-white text-[11px] font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Unggah Video MP4/WebM</span>
            </button>
          )}
        </div>
      )}

      {/* On-Canvas Play / Pause & Mute Controls for Embedded Videos (YouTube, TikTok, Vimeo, Drive) */}
      {interactive && isEmbedVideo && (
        <>
          {!embedPlaying && (
            <button
              type="button"
              data-testid={`canvas-embed-play-center-${el.id}`}
              aria-label={`Putar video embed ${el.name}`}
              title="Putar video langsung di kanvas"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
              onClick={handleToggleEmbedPlay}
              className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-[#0284C7]/90 hover:bg-[#0369A1] text-white shadow-xl border-2 border-white/85 flex items-center justify-center transition-transform hover:scale-105 z-20 cursor-pointer"
            >
              <Play className="w-5 h-5 ml-0.5 fill-current" />
            </button>
          )}
          <div
            data-testid={`canvas-embed-controls-${el.id}`}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-0 bottom-0 z-20 px-2.5 py-1.5 bg-gradient-to-t from-slate-950/92 via-slate-950/75 to-transparent flex items-center justify-between gap-2 text-white"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                data-testid={`canvas-embed-toggle-play-${el.id}`}
                aria-label={
                  embedPlaying ? `Jeda video embed ${el.name}` : `Putar video embed ${el.name}`
                }
                onClick={handleToggleEmbedPlay}
                className={`h-6 px-2.5 rounded-full text-[10.5px] font-semibold flex items-center gap-1 shrink-0 transition-colors cursor-pointer ${
                  embedPlaying
                    ? 'bg-rose-600/90 hover:bg-rose-500 text-white'
                    : 'bg-[#0284C7] hover:bg-[#0EA5E9] text-white'
                }`}
              >
                {embedPlaying ? (
                  <>
                    <Pause className="w-3 h-3 fill-current" />
                    <span>Jeda</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    <span>Putar</span>
                  </>
                )}
              </button>
              <span className="text-[10px] font-medium text-slate-200/90 truncate">
                {embedProviderLabel}
                {embedPlaying ? ' · Memutar' : ''}
              </span>
            </div>
            <button
              type="button"
              data-testid={`canvas-embed-toggle-mute-${el.id}`}
              aria-label={
                isMutedLocal ? `Aktifkan suara video ${el.name}` : `Bisukan video ${el.name}`
              }
              title={isMutedLocal ? 'Aktifkan suara' : 'Bisukan suara'}
              onClick={handleToggleEmbedMute}
              className="w-6 h-6 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              {isMutedLocal ? (
                <VolumeX className="w-3 h-3 text-amber-300" />
              ) : (
                <Volume2 className="w-3 h-3" />
              )}
            </button>
          </div>
        </>
      )}

      <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/75 text-[10px] font-mono text-sky-300 flex items-center gap-1 pointer-events-none z-10">
        <Film className="w-3 h-3" />
        <span>
          {embedUrl ? 'EMBED' : 'VIDEO'}
          {el.videoAutoplay ? ' · AUTO' : ''}
        </span>
      </div>
    </div>
  );
});

interface CanvasAudioElementProps {
  el: CanvasElement;
  interactive: boolean;
}

const CanvasAudioElement: React.FC<CanvasAudioElementProps> = ({ el, interactive }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const safeSrc = sanitizeSafeAudioSrc(el.src);
  const isAi = el.audioSourceType === 'ai' || /AI Voice/i.test(el.name);
  const durLabel = formatAudioDuration(el.audioDurationSeconds ?? el.duration ?? 0);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = el.audioMuted ? 0 : clampVolume(el.audioVolume ?? 0.9);
    a.loop = Boolean(el.audioLoop);
  }, [el.audioVolume, el.audioMuted, el.audioLoop]);

  const handleTogglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const a = audioRef.current;
    if (!a || !safeSrc) return;
    if (isPlaying) {
      a.pause();
      setIsPlaying(false);
    } else {
      a.currentTime = Math.max(0, el.audioTrimStart ?? 0);
      a.volume = el.audioMuted ? 0 : clampVolume(el.audioVolume ?? 0.9);
      a.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  return (
    <div
      data-testid={`canvas-audio-${el.id}`}
      className={`w-full h-full rounded-xl border-2 px-2.5 py-1.5 flex items-center gap-2 shadow-sm overflow-hidden ${
        el.audioMuted
          ? 'bg-slate-100 border-slate-300 text-slate-500'
          : isAi
          ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
          : 'bg-teal-50 border-teal-500 text-teal-950'
      }`}
    >
      {safeSrc && (
        <audio
          ref={audioRef}
          src={safeSrc}
          onEnded={() => setIsPlaying(false)}
          onPause={() => setIsPlaying(false)}
          className="hidden"
        />
      )}
      <button
        type="button"
        disabled={!safeSrc || !interactive}
        aria-label={isPlaying ? `Jeda audio ${el.name}` : `Putar audio ${el.name}`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={handleTogglePlay}
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
          safeSrc && interactive
            ? isAi
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
              : 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer'
            : 'bg-slate-300 text-slate-500'
        }`}
      >
        {el.audioMuted ? (
          <VolumeX className="w-4 h-4" />
        ) : isPlaying ? (
          <Pause className="w-3.5 h-3.5 fill-current" />
        ) : (
          <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1">
          <span
            className={`px-1 py-0.2 rounded text-[9px] font-bold uppercase tracking-wide shrink-0 ${
              isAi ? 'bg-emerald-200/80 text-emerald-900' : 'bg-teal-200/80 text-teal-900'
            }`}
          >
            {isAi ? 'AI Voice' : 'Audio'}
          </span>
          <span className="text-[11px] font-semibold truncate">{el.name}</span>
        </div>
        <div className="flex items-center gap-1.5 mt-0.5 text-[10px] font-mono opacity-75">
          <span>{el.startTime.toFixed(1)}s</span>
          <span>·</span>
          <span>{durLabel}</span>
          {el.audioLoop && <span>· Loop</span>}
        </div>
      </div>
    </div>
  );
};

interface SlideCanvasProps {
  slide: Slide;
  slideIndex?: number;
  totalSlides?: number;
  slideMaster?: SlideMasterConfig;
  quizTheme?: QuizVisualTheme;
  activeLayer: SlideLayer;
  selectedElementId: string | null;
  selectedElementIds: string[];
  onSelectElement: (elementId: string | null) => void;
  onSelectElements: (elementIds: string[]) => void;
  onUpdateElement: (elementId: string, patch: Partial<CanvasElement>) => void;
  onUpdateElementsBatch?: (patches: Record<string, Partial<CanvasElement>>) => void;
  onDeleteElement: (elementId: string) => void;
  onDeleteElements?: (elementIds: string[]) => void;
  onDuplicateElement?: (elementId: string) => void;
  onDuplicateElements?: (elementIds: string[]) => void;
  onGroupSelected?: () => void;
  onUngroupSelected?: () => void;
  onCopyElement?: (elementId: string) => void;
  onPasteElement?: () => void;
  hasCopiedElement?: boolean;
  onArrangeElement?: (elementId: string, action: LayerArrangeAction) => void;
  onCopyStyle?: (elementId: string) => void;
  onApplyCopiedStyle?: (elementId: string) => void;
  hasCopiedStyle?: boolean;
  isFormatPainterActive?: boolean;
  isFormatPainterLocked?: boolean;
  onToggleFormatPainterLock?: () => void;
  copiedStylePreview?: { bgColor?: string; textColor?: string; fontFamily?: string } | null;
  onCancelFormatPainter?: () => void;
  isAnimationPainterActive?: boolean;
  onApplyCopiedAnimation?: (elementId: string) => void;
  onCancelAnimationPainter?: () => void;
  onDropFileToCanvas?: (file: File, coords: { x: number; y: number }) => void;
  onZoomChange?: (nextZoom: number | null) => void;
  zoomOverride: number | null;
  onComputedScaleChange?: (fitScale: number) => void;
  playheadTime: number;
  isPlayingTimeline: boolean;
  animationKey: number;
  previewExitTrigger?: { elementId: string; nonce: number } | null;
  hoverAnimationPreview?: {
    elementId: string;
    entrance?: AnimationType;
    emphasis?: EmphasisAnimationType;
    exit?: ExitAnimationType;
    nonce: number;
  } | null;
  motionPathPreview?: { elementId: string; nonce: number } | null;
  onOpenQuizForm?: () => void;
  onDeleteQuiz?: () => void;
  showLeftPanel?: boolean;
  onToggleLeftPanel?: () => void;
  showRightPanel?: boolean;
  onToggleRightPanel?: () => void;
  isTimelineCollapsed?: boolean;
  onToggleTimelineCollapsed?: () => void;
  onSelectLayer?: (layerId: string) => void;
  onAddLayer?: () => void;
  onOpenTriggerWizard?: () => void;
  onAddElement?: (type: ElementType) => void;
  onOpenSlideLayouts?: () => void;
}

const STAGE_W = 960;
const STAGE_H = 540;

type DragMode =
  | 'move'
  | 'resize-nw'
  | 'resize-n'
  | 'resize-ne'
  | 'resize-e'
  | 'resize-se'
  | 'resize-s'
  | 'resize-sw'
  | 'resize-w'
  | 'multi-resize-nw'
  | 'multi-resize-n'
  | 'multi-resize-ne'
  | 'multi-resize-e'
  | 'multi-resize-se'
  | 'multi-resize-s'
  | 'multi-resize-sw'
  | 'multi-resize-w'
  | 'crop-nw'
  | 'crop-n'
  | 'crop-ne'
  | 'crop-e'
  | 'crop-se'
  | 'crop-s'
  | 'crop-sw'
  | 'crop-w'
  | 'marker-popup'
  | 'rotate'
  | 'image-crop-pan'
  | 'corner-radius'
  | 'video-crop-nw'
  | 'video-crop-n'
  | 'video-crop-ne'
  | 'video-crop-e'
  | 'video-crop-se'
  | 'video-crop-s'
  | 'video-crop-sw'
  | 'video-crop-w'
  | 'motion-path-end';

export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  slide,
  slideIndex = 0,
  totalSlides = 1,
  slideMaster,
  quizTheme,
  activeLayer,
  selectedElementId,
  selectedElementIds,
  onSelectElement,
  onSelectElements,
  onUpdateElement,
  onUpdateElementsBatch,
  onDeleteElement,
  onDeleteElements,
  onDuplicateElement,
  onDuplicateElements,
  onGroupSelected,
  onUngroupSelected,
  onCopyElement,
  onPasteElement,
  hasCopiedElement,
  onArrangeElement,
  onCopyStyle,
  onApplyCopiedStyle,
  hasCopiedStyle,
  isFormatPainterActive,
  isFormatPainterLocked = false,
  onToggleFormatPainterLock,
  copiedStylePreview,
  onCancelFormatPainter,
  isAnimationPainterActive,
  onApplyCopiedAnimation,
  onCancelAnimationPainter,
  onDropFileToCanvas,
  onZoomChange,
  zoomOverride,
  onComputedScaleChange,
  playheadTime,
  isPlayingTimeline,
  animationKey,
  previewExitTrigger,
  hoverAnimationPreview,
  motionPathPreview,
  onOpenQuizForm,
  onDeleteQuiz,
  showLeftPanel = true,
  onToggleLeftPanel,
  showRightPanel = true,
  onToggleRightPanel,
  isTimelineCollapsed = false,
  onToggleTimelineCollapsed,
  onSelectLayer,
  onAddLayer,
  onOpenTriggerWizard,
  onAddElement,
  onOpenSlideLayouts,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(0.75);
  const scale = zoomOverride ?? fitScale;
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [showLinkPopover, setShowLinkPopover] = useState(false);
  const [linkUrlDraft, setLinkUrlDraft] = useState('https://');
  const [showSymbolPopover, setShowSymbolPopover] = useState(false);
  const savedSelectionRangeRef = useRef<Range | null>(null);
  const [croppingImageId, setCroppingImageId] = useState<string | null>(null);
  const [croppingVideoId, setCroppingVideoId] = useState<string | null>(null);
  const [baseGhostMode, setBaseGhostMode] = useState<'auto' | 'half' | 'subtle' | 'hidden'>('auto');
  const [activeGuides, setActiveGuides] = useState<SmartGuideLine[]>([]);
  const [activeSameSizeGuides, setActiveSameSizeGuides] = useState<SameSizeGuide[]>([]);
  const [activeEqualGapGuides, setActiveEqualGapGuides] = useState<EqualGapGuide[]>([]);
  const [isDraggingFileOver, setIsDraggingFileOver] = useState(false);
  const [activeExitPreviewElId, setActiveExitPreviewElId] = useState<string | null>(null);
  // Middle-mouse drag 2D canvas panning (Spacebar is dedicated to Timeline Play/Pause)
  const [panDrag, setPanDrag] = useState<{
    startClientX: number;
    startClientY: number;
    startScrollLeft: number;
    startScrollTop: number;
  } | null>(null);
  const prevScaleRef = useRef(scale);
  const pendingClickActionRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    mode: 'edit-text' | 'ctrl-toggle-off' | 'collapse-to-single';
    altKey?: boolean;
  } | null>(null);

  useEffect(() => {
    if (!previewExitTrigger || !previewExitTrigger.elementId) return;
    const targetEl = activeLayer.elements.find((e) => e.id === previewExitTrigger.elementId);
    const durMs = targetEl?.animation.exitDurationMs ?? 420;
    setActiveExitPreviewElId(previewExitTrigger.elementId);
    const timer = window.setTimeout(() => {
      setActiveExitPreviewElId((prev) =>
        prev === previewExitTrigger.elementId ? null : prev
      );
    }, durMs + 280);
    return () => window.clearTimeout(timer);
  }, [previewExitTrigger?.nonce]);
  const [marqueeBox, setMarqueeBox] = useState<{
    startX: number;
    startY: number;
    currX: number;
    currY: number;
    additive?: boolean;
    baseIds?: string[];
  } | null>(null);
  const marqueeBoxRef = useRef<{
    startX: number;
    startY: number;
    currX: number;
    currY: number;
    additive?: boolean;
    baseIds?: string[];
  } | null>(null);
  const richEditorRef = useRef<HTMLDivElement | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    elementId: string;
    x: number;
    y: number;
  } | null>(null);
  const [blankContextMenu, setBlankContextMenu] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const contextMenuOpenedAtRef = useRef<number>(0);
  const [dragState, setDragState] = useState<{
    id: string;
    mode: DragMode;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    centerClientX?: number;
    centerClientY?: number;
    origRotation?: number;
    lockAspectRatio?: boolean;
    groupOrigins?: Record<string, { x: number; y: number }>;
    multiResizeOrigins?: MultiResizeItemOrigin[];
    origCropInsets?: ImageCropInsets;
    origCornerRadius?: number;
    origVideoCrop?: { top: number; right: number; bottom: number; left: number };
    origMotionDx?: number;
    origMotionDy?: number;
    origMotionPath?: CanvasElement['motionPath'];
  } | null>(null);
  const [transientPatches, setTransientPatches] = useState<
    Record<string, Partial<CanvasElement>>
  >({});
  const transientPatchesRef = useRef<Record<string, Partial<CanvasElement>>>({});
  const dragRafRef = useRef<number | null>(null);
  const firedTimelineSfxRef = useRef<Set<string>>(new Set());

  const dragCtxRef = useRef({
    elements: activeLayer.elements,
    scale,
    selectedElementId,
    selectedElementIds,
    onSelectElements,
    onUpdateElement,
    onUpdateElementsBatch,
  });
  dragCtxRef.current = {
    elements: activeLayer.elements,
    scale,
    selectedElementId,
    selectedElementIds,
    onSelectElements,
    onUpdateElement,
    onUpdateElementsBatch,
  };

  const renderedActiveElements = useMemo(() => {
    const keys = Object.keys(transientPatches);
    if (keys.length === 0) return activeLayer.elements;
    return activeLayer.elements.map((el) =>
      transientPatches[el.id] ? { ...el, ...transientPatches[el.id] } : el
    );
  }, [activeLayer.elements, transientPatches]);

  // Initialize contentEditable innerHTML once when entering rich text edit mode
  useEffect(() => {
    if (!editingTextId) return;
    const target = activeLayer.elements.find((e) => e.id === editingTextId);
    if (!target || !richEditorRef.current) return;
    const isRichEligible =
      target.type === 'heading' || target.type === 'text' || target.type === 'callout';
    if (!isRichEligible) return;
    const initialHtml = target.richTextHtml
      ? sanitizeRichTextHtml(target.richTextHtml)
      : plainTextToRichHtml(target.text);
    richEditorRef.current.innerHTML = initialHtml;
    richEditorRef.current.focus();
  }, [editingTextId]);

  // Spacebar is dedicated to Timeline Play/Pause in App.tsx (middle-mouse drag still pans the canvas)

  // Window pointer tracking for Middle-Mouse 2D canvas panning (with release/blur guards)
  useEffect(() => {
    if (!panDrag) return;
    const onMove = (e: PointerEvent) => {
      if (e.buttons === 0) {
        setPanDrag(null);
        return;
      }
      const vp = containerRef.current;
      if (!vp) return;
      vp.scrollLeft = panDrag.startScrollLeft - (e.clientX - panDrag.startClientX);
      vp.scrollTop = panDrag.startScrollTop - (e.clientY - panDrag.startClientY);
    };
    const onUp = () => setPanDrag(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('blur', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('blur', onUp);
    };
  }, [panDrag]);

  // Window pointer tracking for Marquee Selection drag rectangle (with release/blur guards)
  const isMarqueeActive = marqueeBox !== null;
  useEffect(() => {
    if (!isMarqueeActive) return;
    let marqueeRaf: number | null = null;
    const onUp = () => {
      if (marqueeRaf !== null) {
        cancelAnimationFrame(marqueeRaf);
        marqueeRaf = null;
      }
      const box = marqueeBoxRef.current;
      marqueeBoxRef.current = null;
      setMarqueeBox(null);
      if (!box) return;
      const w = box.currX - box.startX;
      const h = box.currY - box.startY;
      if (isValidMarqueeDrag(box.startX, box.startY, box.currX, box.currY, 14)) {
        const ctx = dragCtxRef.current;
        const hit = computeMarqueeIntersectingIds(ctx.elements, {
          x: box.startX,
          y: box.startY,
          width: w,
          height: h,
        });
        if (hit.length > 0) {
          const expanded = expandSelectionWithGroups(ctx.elements, hit);
          const finalIds = box.additive && box.baseIds
            ? Array.from(new Set([...box.baseIds, ...expanded]))
            : expanded;
          ctx.onSelectElements(finalIds);
        }
      }
    };
    const onMove = (e: PointerEvent) => {
      if ((e.buttons & 1) === 0) {
        onUp();
        return;
      }
      if (!stageRef.current || !marqueeBoxRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const s = dragCtxRef.current.scale;
      const x = Math.max(0, Math.min(STAGE_W, (e.clientX - rect.left) / s));
      const y = Math.max(0, Math.min(STAGE_H, (e.clientY - rect.top) / s));
      marqueeBoxRef.current = { ...marqueeBoxRef.current, currX: x, currY: y };
      if (marqueeRaf === null) {
        marqueeRaf = requestAnimationFrame(() => {
          marqueeRaf = null;
          if (marqueeBoxRef.current) setMarqueeBox({ ...marqueeBoxRef.current });
        });
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('blur', onUp);
    return () => {
      if (marqueeRaf !== null) cancelAnimationFrame(marqueeRaf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('blur', onUp);
    };
  }, [isMarqueeActive]);

  const applyRichFormat = (elId: string, cmd: string, value?: string) => {
    if (!richEditorRef.current) return;
    richEditorRef.current.focus();
    try {
      document.execCommand(cmd, false, value);
    } catch {
      // ignore unsupported execCommand in synthetic environments
    }
    const cleanHtml = sanitizeRichTextHtml(richEditorRef.current.innerHTML);
    const plain = stripRichTextToPlain(cleanHtml);
    onUpdateElement(elId, { richTextHtml: cleanHtml, text: plain });
  };

  const handleMultiAlign = (align: StageAlignAction) => {
    const chosen = activeLayer.elements.filter((e) => selectedElementIds.includes(e.id));
    if (chosen.length < 2) return;
    const patches = computeMultiAlign(chosen, align);
    if (onUpdateElementsBatch) {
      onUpdateElementsBatch(patches);
    } else {
      Object.entries(patches).forEach(([id, p]) => onUpdateElement(id, p));
    }
  };

  const handleMultiDistribute = (axis: 'horizontal' | 'vertical') => {
    const chosen = activeLayer.elements.filter((e) => selectedElementIds.includes(e.id));
    if (chosen.length < 3) return;
    const patches = computeMultiDistribute(chosen, axis);
    if (onUpdateElementsBatch) {
      onUpdateElementsBatch(patches);
    } else {
      Object.entries(patches).forEach(([id, p]) => onUpdateElement(id, p));
    }
  };

  const handleMultiMatchSize = (mode: MatchSizeMode) => {
    const chosen = selectedElementIds
      .map((id) => activeLayer.elements.find((e) => e.id === id))
      .filter((e): e is CanvasElement => Boolean(e));
    if (chosen.length < 2) return;
    const patches = computeMultiMatchSize(chosen, mode);
    if (onUpdateElementsBatch) {
      onUpdateElementsBatch(patches);
    } else {
      Object.entries(patches).forEach(([id, p]) => onUpdateElement(id, p));
    }
  };

  // Reset fired timeline SFX when playback stops or restarts
  useEffect(() => {
    if (!isPlayingTimeline || playheadTime <= 0.05) {
      firedTimelineSfxRef.current.clear();
    }
  }, [isPlayingTimeline, playheadTime, slide.id, animationKey]);

  // Play per-object on-appear SFX AND manual timeline SFX cues when playhead crosses their timestamps
  useEffect(() => {
    if (!isPlayingTimeline) return;
    for (const el of activeLayer.elements) {
      const sfx = el.soundEffect;
      if (!sfx?.sfxId) continue;
      if (sfx.trigger !== 'on-appear' && sfx.trigger !== 'both') continue;
      const startSec = Math.max(
        el.startTime || 0,
        Number(((el.animation.delayMs || 0) / 1000).toFixed(2))
      );
      const key = `${slide.id}:${el.id}`;
      if (playheadTime >= startSec && !firedTimelineSfxRef.current.has(key)) {
        firedTimelineSfxRef.current.add(key);
        playSoundEffect(sfx.sfxId, sfx.volume ?? 0.75);
      }
    }
    const activeManualCues =
      activeLayer.kind !== 'base' ? (activeLayer.sfxCues ?? []) : (slide.sfxCues ?? []);
    for (const cue of activeManualCues) {
      const cueKey = `${slide.id}:cue:${cue.id}`;
      if (playheadTime >= cue.timeSec && !firedTimelineSfxRef.current.has(cueKey)) {
        firedTimelineSfxRef.current.add(cueKey);
        playSoundEffect(cue.sfxId, cue.volume ?? 0.8);
      }
    }
  }, [isPlayingTimeline, playheadTime, activeLayer.elements, activeLayer.kind, activeLayer.sfxCues, slide.sfxCues, slide.id]);

  // Close context menu on outside click or user wheel scroll (ignore reflow scroll events right after open)
  useEffect(() => {
    if (!contextMenu && !blankContextMenu) return;
    const handleOutsidePointerDown = (ev: PointerEvent) => {
      if (ev.button === 2) return;
      if (performance.now() - contextMenuOpenedAtRef.current < 120) return;
      setContextMenu(null);
      setBlankContextMenu(null);
    };
    const handleWheel = () => {
      if (performance.now() - contextMenuOpenedAtRef.current < 150) return;
      setContextMenu(null);
      setBlankContextMenu(null);
    };
    window.addEventListener('pointerdown', handleOutsidePointerDown);
    window.addEventListener('wheel', handleWheel, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleOutsidePointerDown);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [contextMenu, blankContextMenu]);

  // Responsive stage fitting inside the center viewport (scales above 100% on wide/focused workspaces)
  // Uses offsetWidth/offsetHeight + matched padding + hysteresis so scrollbar toggling never causes canvas shake
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let lastScale = -1;
    const updateScale = () => {
      const boxW = el.offsetWidth;
      const boxH = el.offsetHeight;
      if (boxW <= 0 || boxH <= 0) return;
      const padX = boxW < 500 ? 28 : 56;
      const padY = boxH < 300 ? 36 : 58;
      const availW = Math.max(280, boxW - padX);
      const availH = Math.max(160, boxH - padY);
      const next = Number(Math.min(1.65, availW / STAGE_W, availH / STAGE_H).toFixed(3));
      if (lastScale >= 0 && Math.abs(next - lastScale) <= 0.004) return;
      lastScale = next;
      setFitScale(next);
      onComputedScaleChange?.(next);
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [onComputedScaleChange]);

  // Keep viewport centered around the user's focal point when zooming in/out
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const prevScale = prevScaleRef.current;
    if (Math.abs(prevScale - scale) > 0.001 && prevScale > 0) {
      const ratio = scale / prevScale;
      const centerX = el.scrollLeft + el.clientWidth / 2;
      const centerY = el.scrollTop + el.clientHeight / 2;
      requestAnimationFrame(() => {
        if (!containerRef.current) return;
        containerRef.current.scrollLeft = Math.max(
          0,
          centerX * ratio - containerRef.current.clientWidth / 2
        );
        containerRef.current.scrollTop = Math.max(
          0,
          centerY * ratio - containerRef.current.clientHeight / 2
        );
      });
    }
    prevScaleRef.current = scale;
  }, [scale]);

  // Ctrl + Mouse Wheel smooth zoom on stage viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !onZoomChange) return;
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      const next = Number(Math.max(0.35, Math.min(2.0, scale + delta)).toFixed(2));
      onZoomChange(next);
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [scale, onZoomChange]);

  // Keyboard shortcuts: Ctrl+A Select All, Delete, Arrow Nudge, Ctrl+D Duplicate, Ctrl+C/V Copy-Paste, Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (editingTextId) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const isMod = e.ctrlKey || e.metaKey;
      const lowerKey = e.key.toLowerCase();

      if (isMod && lowerKey === 'a') {
        e.preventDefault();
        const selectable = activeLayer.elements
          .filter((el) => !el.hidden && !el.locked)
          .map((el) => el.id);
        onSelectElements(selectable);
        return;
      }

      if (isMod && lowerKey === 'g') {
        if (e.shiftKey) {
          if (onUngroupSelected) {
            e.preventDefault();
            onUngroupSelected();
            return;
          }
        } else if (selectedElementIds.length >= 2 && onGroupSelected) {
          e.preventDefault();
          onGroupSelected();
          return;
        }
      }

      if (isMod && lowerKey === 'd') {
        if (selectedElementIds.length > 1 && onDuplicateElements) {
          e.preventDefault();
          onDuplicateElements(selectedElementIds);
          return;
        }
        if (selectedElementId && onDuplicateElement) {
          e.preventDefault();
          onDuplicateElement(selectedElementId);
          return;
        }
      }
      if (isMod && lowerKey === 'c' && selectedElementId && onCopyElement) {
        e.preventDefault();
        onCopyElement(selectedElementId);
        return;
      }
      if (isMod && lowerKey === 'v' && hasCopiedElement && onPasteElement) {
        // Only intercept Ctrl+V for internal object paste when an internal element was copied;
        // otherwise let native paste event fire so image screenshots from clipboard can be pasted!
        e.preventDefault();
        onPasteElement();
        return;
      }
      if (e.key === 'Enter' && (croppingImageId || croppingVideoId)) {
        e.preventDefault();
        setCroppingImageId(null);
        setCroppingVideoId(null);
        return;
      }
      if (e.key === 'Enter' && !isMod && selectedElementId && selectedElementIds.length <= 1) {
        const selEl = activeLayer.elements.find((item) => item.id === selectedElementId);
        if (
          selEl &&
          !selEl.locked &&
          (selEl.type === 'heading' ||
            selEl.type === 'text' ||
            selEl.type === 'callout' ||
            selEl.type === 'button' ||
            (selEl.type === 'shape' && !selEl.iconName))
        ) {
          e.preventDefault();
          setEditingTextId(selEl.id);
          return;
        }
      }
      if (e.key === 'Escape') {
        if (croppingImageId || croppingVideoId) {
          setCroppingImageId(null);
          setCroppingVideoId(null);
          return;
        }
        if (contextMenu || blankContextMenu) {
          setContextMenu(null);
          setBlankContextMenu(null);
          return;
        }
        if (isFormatPainterActive && onCancelFormatPainter) {
          onCancelFormatPainter();
          return;
        }
        if (isAnimationPainterActive && onCancelAnimationPainter) {
          onCancelAnimationPainter();
          return;
        }
        if (selectedElementIds.length > 0 || selectedElementId) {
          onSelectElements([]);
        }
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedElementIds.length > 1 && onDeleteElements) {
          e.preventDefault();
          onDeleteElements(selectedElementIds);
          return;
        }
        if (selectedElementId) {
          e.preventDefault();
          onDeleteElement(selectedElementId);
          return;
        }
      }

      if (
        (selectedElementIds.length > 0 || selectedElementId) &&
        (e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight')
      ) {
        const idsToMove =
          selectedElementIds.length > 0
            ? selectedElementIds
            : selectedElementId
            ? [selectedElementId]
            : [];
        const movable = activeLayer.elements.filter(
          (item) => idsToMove.includes(item.id) && !item.locked
        );
        if (movable.length === 0) return;
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        if (movable.length > 1 && onUpdateElementsBatch) {
          const patches: Record<string, Partial<CanvasElement>> = {};
          for (const el of movable) {
            patches[el.id] = {
              x: Math.max(-200, Math.min(STAGE_W - 20, Math.round(el.x + dx))),
              y: Math.max(-200, Math.min(STAGE_H - 20, Math.round(el.y + dy))),
            };
          }
          onUpdateElementsBatch(patches);
        } else {
          const el = movable[0];
          onUpdateElement(el.id, {
            x: Math.max(-200, Math.min(STAGE_W - 20, Math.round(el.x + dx))),
            y: Math.max(-200, Math.min(STAGE_H - 20, Math.round(el.y + dy))),
          });
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    selectedElementId,
    selectedElementIds,
    editingTextId,
    croppingImageId,
    contextMenu,
    isFormatPainterActive,
    isAnimationPainterActive,
    hasCopiedElement,
    activeLayer.elements,
    onDeleteElement,
    onDeleteElements,
    onDuplicateElement,
    onDuplicateElements,
    onGroupSelected,
    onUngroupSelected,
    onCopyElement,
    onPasteElement,
    onSelectElements,
    onUpdateElement,
    onUpdateElementsBatch,
    onCancelFormatPainter,
    onCancelAnimationPainter,
  ]);

  // 60fps Drag / Resize / Multi-Select / Rotate / Crop tracking with rAF coalescing & sticky-cursor immunity
  useEffect(() => {
    if (!dragState) return;
    let released = false;
    let dragActivated = dragState.mode !== 'move';
    let pendingGuides: SmartGuideLine[] = [];
    let pendingSameSize: SameSizeGuide[] = [];
    let pendingEqualGap: EqualGapGuide[] = [];

    const flushFrame = () => {
      dragRafRef.current = null;
      if (released) return;
      setTransientPatches({ ...transientPatchesRef.current });
      setActiveGuides(pendingGuides);
      setActiveSameSizeGuides(pendingSameSize);
      setActiveEqualGapGuides(pendingEqualGap);
    };

    const scheduleFrame = () => {
      if (dragRafRef.current === null) {
        dragRafRef.current = requestAnimationFrame(flushFrame);
      }
    };

    const commitAndRelease = (upEvent?: PointerEvent) => {
      if (released) return;
      released = true;
      if (dragRafRef.current !== null) {
        cancelAnimationFrame(dragRafRef.current);
        dragRafRef.current = null;
      }
      const ctx = dragCtxRef.current;
      const patches = transientPatchesRef.current;
      transientPatchesRef.current = {};
      setTransientPatches({});

      const patchKeys = Object.keys(patches);
      if (patchKeys.length > 1 && ctx.onUpdateElementsBatch) {
        ctx.onUpdateElementsBatch(patches);
      } else if (patchKeys.length === 1) {
        const onlyId = patchKeys[0];
        ctx.onUpdateElement(onlyId, patches[onlyId]);
      } else if (patchKeys.length > 1) {
        for (const id of patchKeys) {
          ctx.onUpdateElement(id, patches[id]);
        }
      }

      const pending = pendingClickActionRef.current;
      pendingClickActionRef.current = null;
      if (
        upEvent &&
        pending &&
        Math.hypot(upEvent.clientX - pending.startX, upEvent.clientY - pending.startY) < 4
      ) {
        if (pending.mode === 'ctrl-toggle-off') {
          const baseIds =
            ctx.selectedElementIds.length > 0
              ? ctx.selectedElementIds
              : ctx.selectedElementId
              ? [ctx.selectedElementId]
              : [];
          const { nextSelectedIds } = computeCtrlClickSelection(
            ctx.elements,
            baseIds,
            pending.id,
            Boolean(pending.altKey)
          );
          ctx.onSelectElements(nextSelectedIds);
        } else if (pending.mode === 'collapse-to-single') {
          ctx.onSelectElements([pending.id]);
        } else if (pending.mode === 'edit-text') {
          setEditingTextId(pending.id);
        }
      }

      setDragState(null);
      setActiveGuides([]);
      setActiveSameSizeGuides([]);
      setActiveEqualGapGuides([]);
    };

    const handleMove = (e: PointerEvent) => {
      if (released) return;
      // Sticky-cursor immunity: if primary mouse button is no longer held, immediately commit & release!
      if ((e.buttons & 1) === 0) {
        commitAndRelease(e);
        return;
      }

      const ctx = dragCtxRef.current;
      const dx = (e.clientX - dragState.startClientX) / ctx.scale;
      const dy = (e.clientY - dragState.startClientY) / ctx.scale;

      if (dragState.mode === 'move') {
        if (!dragActivated) {
          if (!shouldActivateDrag(dragState.startClientX, dragState.startClientY, e.clientX, e.clientY, 3)) {
            return;
          }
          dragActivated = true;
        }
        const rawX = Math.round(dragState.origX + dx);
        const rawY = Math.round(dragState.origY + dy);

        const groupIds = dragState.groupOrigins
          ? new Set(Object.keys(dragState.groupOrigins))
          : undefined;

        let targetX = rawX;
        let targetY = rawY;
        if (!e.altKey) {
          const smart = computeSmartGuides(
            {
              id: dragState.id,
              x: rawX,
              y: rawY,
              width: dragState.origW,
              height: dragState.origH,
            },
            ctx.elements,
            5,
            groupIds
          );
          pendingGuides = smart.guides;
          pendingEqualGap = smart.equalGapGuides;
          pendingSameSize = [];
          targetX = smart.snappedX;
          targetY = smart.snappedY;
        } else {
          pendingGuides = [];
          pendingEqualGap = [];
          pendingSameSize = [];
        }

        const minMoveX = Math.min(-40, -Math.round(dragState.origW) + 40);
        const minMoveY = Math.min(-20, -Math.round(dragState.origH) + 40);
        const clampedX = Math.max(minMoveX, Math.min(STAGE_W - 24, targetX));
        const clampedY = Math.max(minMoveY, Math.min(STAGE_H - 24, targetY));

        if (dragState.groupOrigins && Object.keys(dragState.groupOrigins).length > 1) {
          const deltaX = clampedX - dragState.origX;
          const deltaY = clampedY - dragState.origY;
          const patches: Record<string, Partial<CanvasElement>> = {};
          for (const [id, origin] of Object.entries(dragState.groupOrigins)) {
            patches[id] = {
              x: Math.max(-400, Math.min(STAGE_W - 24, Math.round(origin.x + deltaX))),
              y: Math.max(-300, Math.min(STAGE_H - 24, Math.round(origin.y + deltaY))),
            };
          }
          transientPatchesRef.current = patches;
        } else {
          transientPatchesRef.current = {
            [dragState.id]: { x: clampedX, y: clampedY },
          };
        }
        scheduleFrame();
      } else if (dragState.mode.startsWith('resize-')) {
        const handleDir = dragState.mode.slice(7) as ResizeHandleDir;
        const origBox = {
          x: dragState.origX,
          y: dragState.origY,
          width: dragState.origW,
          height: dragState.origH,
        };
        const lockRatio = Boolean(dragState.lockAspectRatio || e.shiftKey);
        const rawResized = computeResizeFromHandle(
          handleDir,
          origBox,
          dx,
          dy,
          lockRatio,
          32,
          28
        );
        if (!e.altKey) {
          const snapped = computeSmartResizeSnap(
            handleDir,
            rawResized,
            origBox,
            ctx.elements,
            lockRatio,
            4,
            new Set([dragState.id]),
            32,
            28
          );
          pendingGuides = snapped.guides;
          pendingSameSize = snapped.sameSizeGuides;
          pendingEqualGap = [];
          transientPatchesRef.current = { [dragState.id]: snapped.box };
        } else {
          pendingGuides = [];
          pendingSameSize = [];
          pendingEqualGap = [];
          transientPatchesRef.current = { [dragState.id]: rawResized };
        }
        scheduleFrame();
      } else if (
        dragState.mode.startsWith('multi-resize-') &&
        dragState.multiResizeOrigins &&
        dragState.multiResizeOrigins.length > 1
      ) {
        const handleDir = dragState.mode.slice(13) as ResizeHandleDir;
        const lockRatio = !e.shiftKey;
        const result = computeMultiResizePatches(
          handleDir,
          {
            x: dragState.origX,
            y: dragState.origY,
            width: dragState.origW,
            height: dragState.origH,
          },
          dragState.multiResizeOrigins,
          dx,
          dy,
          lockRatio,
          ctx.elements,
          e.altKey ? 0 : 6,
          40
        );
        pendingGuides = result.guides;
        pendingSameSize = result.sameSizeGuides;
        pendingEqualGap = [];
        transientPatchesRef.current = result.patches;
        scheduleFrame();
      } else if (dragState.mode.startsWith('crop-') && dragState.origCropInsets) {
        const handleDir = dragState.mode.slice(5) as ResizeHandleDir;
        const cropped = computeEdgeCropDrag(
          handleDir,
          {
            x: dragState.origX,
            y: dragState.origY,
            width: dragState.origW,
            height: dragState.origH,
          },
          dragState.origCropInsets,
          dx,
          dy,
          28,
          28,
          e.shiftKey
        );
        transientPatchesRef.current = { [dragState.id]: cropped };
        scheduleFrame();
      } else if (dragState.mode === 'marker-popup') {
        const nextOffX = Math.max(-520, Math.min(520, Math.round(dragState.origX + dx)));
        const nextOffY = Math.max(-380, Math.min(380, Math.round(dragState.origY + dy)));
        transientPatchesRef.current = {
          [dragState.id]: {
            markerPopupOffsetX: nextOffX,
            markerPopupOffsetY: nextOffY,
          },
        };
        scheduleFrame();
      } else if (
        dragState.mode === 'rotate' &&
        dragState.centerClientX !== undefined &&
        dragState.centerClientY !== undefined
      ) {
        const angle = computeDeltaRotationDeg(
          dragState.centerClientX,
          dragState.centerClientY,
          dragState.startClientX,
          dragState.startClientY,
          e.clientX,
          e.clientY,
          dragState.origRotation ?? 0,
          e.shiftKey
        );
        transientPatchesRef.current = { [dragState.id]: { rotation: angle } };
        scheduleFrame();
      } else if (dragState.mode === 'image-crop-pan') {
        const pctDx = (dx / Math.max(40, dragState.origW)) * 100;
        const pctDy = (dy / Math.max(40, dragState.origH)) * 100;
        const nextCropX = Math.max(0, Math.min(100, Math.round(dragState.origX - pctDx)));
        const nextCropY = Math.max(0, Math.min(100, Math.round(dragState.origY - pctDy)));
        transientPatchesRef.current = {
          [dragState.id]: {
            imageCropX: nextCropX,
            imageCropY: nextCropY,
          },
        };
        scheduleFrame();
      } else if (dragState.mode === 'corner-radius') {
        const maxR = Math.max(0, Math.floor(Math.min(dragState.origW, dragState.origH) / 2));
        const baseR = dragState.origCornerRadius ?? 0;
        const nextR = Math.max(0, Math.min(maxR, Math.round(baseR + dx)));
        transientPatchesRef.current = {
          [dragState.id]: {
            borderRadius: nextR,
          },
        };
        scheduleFrame();
      } else if (dragState.mode.startsWith('video-crop-') && dragState.origVideoCrop) {
        const edge = dragState.mode.slice(11) as VideoCropHandleDir;
        const cropped = computeVideoCropDrag(
          edge,
          {
            x: dragState.origX,
            y: dragState.origY,
            width: dragState.origW,
            height: dragState.origH,
          },
          dragState.origVideoCrop,
          dx,
          dy,
          e.shiftKey
        );
        transientPatchesRef.current = {
          [dragState.id]: cropped,
        };
        scheduleFrame();
      } else if (dragState.mode === 'motion-path-end' && dragState.origMotionPath) {
        const nextDx = Math.round((dragState.origMotionDx ?? 0) + dx);
        const nextDy = Math.round((dragState.origMotionDy ?? 0) + dy);
        transientPatchesRef.current = {
          [dragState.id]: {
            motionPath: {
              ...dragState.origMotionPath,
              dx: Math.max(-720, Math.min(720, nextDx)),
              dy: Math.max(-440, Math.min(440, nextDy)),
            },
          },
        };
        scheduleFrame();
      }
    };

    const handleUp = (upEvent: PointerEvent) => commitAndRelease(upEvent);
    const handleCancelOrBlur = () => commitAndRelease();

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancelOrBlur);
    window.addEventListener('blur', handleCancelOrBlur);
    return () => {
      if (dragRafRef.current !== null) {
        cancelAnimationFrame(dragRafRef.current);
        dragRafRef.current = null;
      }
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancelOrBlur);
      window.removeEventListener('blur', handleCancelOrBlur);
    };
  }, [dragState]);

  const baseLayer = slide.layers.find((l) => l.kind === 'base') ?? slide.layers[0];
  const isOverlayLayer = activeLayer.id !== baseLayer.id;
  const safeSlideBgImage = sanitizeSafeImageSrc(slide.backgroundImage);

  const renderElementNode = (el: CanvasElement, interactive: boolean) => {
    if (el.hidden) return null;
    const effectiveStartSec = Math.max(
      el.startTime || 0,
      Number(((el.animation.delayMs || 0) / 1000).toFixed(2))
    );
    if (
      isPlayingTimeline &&
      (playheadTime < effectiveStartSec || playheadTime > effectiveStartSec + el.duration)
    ) {
      return null;
    }

    const isPrimarySelected = interactive && selectedElementId === el.id;
    const isInMultiSelection = interactive && selectedElementIds.includes(el.id);
    const isSelected = isPrimarySelected || isInMultiSelection;
    const isEditing = interactive && editingTextId === el.id;
    const exitType = el.animation.exit && el.animation.exit !== 'none' ? el.animation.exit : null;
    const exitDurMs = el.animation.exitDurationMs ?? 420;
    const exitDurSec = exitDurMs / 1000;
    const elementEndSec = effectiveStartSec + (el.duration || 0);
    const isManualExitPreview =
      interactive && activeExitPreviewElId === el.id && Boolean(exitType);
    const isExitingNow =
      Boolean(exitType) &&
      (isManualExitPreview ||
        (isPlayingTimeline &&
          el.duration > 0 &&
          playheadTime >= Math.max(effectiveStartSec + 0.15, elementEndSec - exitDurSec)));

    const isHoverPreview =
      interactive &&
      Boolean(hoverAnimationPreview) &&
      hoverAnimationPreview?.elementId === el.id;
    const hoverEntrance = isHoverPreview ? hoverAnimationPreview?.entrance : undefined;
    const hoverExit = isHoverPreview ? hoverAnimationPreview?.exit : undefined;
    const hoverEmphasis = isHoverPreview ? hoverAnimationPreview?.emphasis : undefined;

    const hasDelayFallback = !isPlayingTimeline && effectiveStartSec > 0 && el.animation.entrance === 'none';
    const animClass = hoverExit
      ? `exit-${hoverExit}`
      : hoverEntrance
      ? `anim-${hoverEntrance}`
      : isExitingNow && exitType
      ? `exit-${exitType}`
      : el.animation.entrance !== 'none'
      ? `anim-${el.animation.entrance}`
      : hasDelayFallback
      ? 'anim-fade'
      : '';
    const emphasisClass = hoverEmphasis
      ? `emph-${hoverEmphasis}`
      : !isExitingNow &&
        !isSelected &&
        !isEditing &&
        el.animation.emphasis &&
        el.animation.emphasis !== 'none'
      ? `emph-${el.animation.emphasis}`
      : '';

    const motionOffset =
      hasActiveMotionPath(el.motionPath) && (isPlayingTimeline || playheadTime > 0)
        ? evaluateMotionPathAtTime(el.motionPath, effectiveStartSec, playheadTime)
        : { x: 0, y: 0 };

    const safeImgSrc = el.type === 'image' ? sanitizeSafeImageSrc(el.src) : '';
    const fontFamilyCss = resolveFontFamilyCss(el.fontFamily);
    const shadowCss = resolveElementShadowCss(el.shadow, el.bgColor || el.borderColor);
    const borderW = el.borderWidth ?? 1;

    return (
      <div
        key={
          isHoverPreview && (hoverEntrance || hoverExit)
            ? `${el.id}-${animationKey}-hover-${hoverAnimationPreview?.nonce ?? 0}`
            : isManualExitPreview
            ? `${el.id}-${animationKey}-exit-${previewExitTrigger?.nonce ?? 0}`
            : `${el.id}-${animationKey}`
        }
        ref={(node) => {
          if (
            !node ||
            !interactive ||
            !motionPathPreview ||
            motionPathPreview.elementId !== el.id ||
            !hasActiveMotionPath(el.motionPath) ||
            !el.motionPath
          ) {
            return;
          }
          const keyStr = `${el.id}-${motionPathPreview.nonce}`;
          if (node.dataset.mpPreviewRan === keyStr) return;
          node.dataset.mpPreviewRan = keyStr;
          try {
            node.animate(buildMotionPathKeyframes(el.motionPath, 28), {
              duration: Math.max(300, el.motionPath.durationMs || 1600),
              iterations: 1,
              direction: el.motionPath.autoReverse ? 'alternate' : 'normal',
              easing: 'linear',
            });
          } catch {
            // ignore WAAPI fallback
          }
        }}
        data-testid={`canvas-el-${el.id}`}
        data-hover-anim={hoverEntrance || hoverExit || hoverEmphasis || undefined}
        onPointerDown={(e) => {
          if (!interactive || e.button === 2) return;
          // Allow Space+Drag or middle-mouse button to pan the zoomed canvas smoothly even over elements
          if (e.button === 1) return;
          e.stopPropagation();
          if (!isEditing) {
            e.preventDefault();
          }
          setContextMenu(null);
          if (isFormatPainterActive && onApplyCopiedStyle) {
            onApplyCopiedStyle(el.id);
            onSelectElement(el.id);
            return;
          }
          if (isAnimationPainterActive && onApplyCopiedAnimation) {
            onApplyCopiedAnimation(el.id);
            onSelectElement(el.id);
            return;
          }

          const baseSelection =
            selectedElementIds.length > 0
              ? selectedElementIds
              : selectedElementId
              ? [selectedElementId]
              : [];
          const isMultiModifier = e.ctrlKey || e.metaKey || e.shiftKey;

          if (isMultiModifier) {
            const { nextSelectedIds, wasAlreadySelected } = computeCtrlClickSelection(
              activeLayer.elements,
              baseSelection,
              el.id,
              e.altKey
            );
            if (!wasAlreadySelected) {
              onSelectElements(nextSelectedIds);
              if (!el.locked && !isEditing) {
                const groupOrigins = Object.fromEntries(
                  activeLayer.elements
                    .filter((item) => nextSelectedIds.includes(item.id) && !item.locked)
                    .map((item) => [item.id, { x: item.x, y: item.y }])
                );
                setDragState({
                  id: el.id,
                  mode: 'move',
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  origX: el.x,
                  origY: el.y,
                  origW: el.width,
                  origH: el.height,
                  lockAspectRatio: el.lockAspectRatio,
                  groupOrigins: Object.keys(groupOrigins).length > 1 ? groupOrigins : undefined,
                });
              }
            } else {
              // Already selected: toggle off only if released without dragging; if dragged, drag group cleanly
              pendingClickActionRef.current = {
                id: el.id,
                startX: e.clientX,
                startY: e.clientY,
                mode: 'ctrl-toggle-off',
                altKey: e.altKey,
              };
              if (!el.locked && !isEditing) {
                const groupOrigins = Object.fromEntries(
                  activeLayer.elements
                    .filter((item) => baseSelection.includes(item.id) && !item.locked)
                    .map((item) => [item.id, { x: item.x, y: item.y }])
                );
                setDragState({
                  id: el.id,
                  mode: 'move',
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  origX: el.x,
                  origY: el.y,
                  origW: el.width,
                  origH: el.height,
                  lockAspectRatio: el.lockAspectRatio,
                  groupOrigins: Object.keys(groupOrigins).length > 1 ? groupOrigins : undefined,
                });
              }
            }
            return;
          }

          // If currently cropping this image, drag pans crop focal point instead of moving box
          if (croppingImageId === el.id && el.type === 'image' && !el.locked) {
            setDragState({
              id: el.id,
              mode: 'image-crop-pan',
              startClientX: e.clientX,
              startClientY: e.clientY,
              origX: el.imageCropX ?? 50,
              origY: el.imageCropY ?? 50,
              origW: el.width,
              origH: el.height,
            });
            return;
          }
          if (croppingImageId && croppingImageId !== el.id) {
            setCroppingImageId(null);
          }
          if (croppingVideoId && croppingVideoId !== el.id) {
            setCroppingVideoId(null);
          }

          const wasSingleSelectedBefore =
            selectedElementId === el.id && selectedElementIds.length <= 1;

          // Alt+Click selects single item even if inside a group
          const memberIds =
            !e.altKey && el.groupId
              ? getGroupMemberIds(activeLayer.elements, el.groupId)
              : [el.id];

          const alreadyInMulti =
            selectedElementIds.length > 1 && selectedElementIds.includes(el.id);

          let activeDragIds = selectedElementIds;
          if (!alreadyInMulti) {
            if (memberIds.length > 1) {
              onSelectElements(memberIds);
              activeDragIds = memberIds;
            } else {
              onSelectElement(el.id);
              activeDragIds = [el.id];
            }
          }
          if (el.locked || isEditing) return;

          // Google Slides style: clicking an already-selected text element without dragging enters Edit Mode!
          const isTextCapable =
            el.type === 'heading' ||
            el.type === 'text' ||
            el.type === 'callout' ||
            el.type === 'button' ||
            (el.type === 'shape' && !el.iconName);
          if (alreadyInMulti) {
            // Clicking an element inside a multi-selection without dragging collapses selection to just that element (Figma/Slides style)
            pendingClickActionRef.current = {
              id: el.id,
              startX: e.clientX,
              startY: e.clientY,
              mode: 'collapse-to-single',
            };
          } else if (wasSingleSelectedBefore && isTextCapable) {
            pendingClickActionRef.current = {
              id: el.id,
              startX: e.clientX,
              startY: e.clientY,
              mode: 'edit-text',
            };
          } else {
            pendingClickActionRef.current = null;
          }

          const groupOrigins: Record<string, { x: number; y: number }> | undefined =
            activeDragIds.length > 1
              ? Object.fromEntries(
                  activeLayer.elements
                    .filter((item) => activeDragIds.includes(item.id) && !item.locked)
                    .map((item) => [item.id, { x: item.x, y: item.y }])
                )
              : undefined;

          setDragState({
            id: el.id,
            mode: 'move',
            startClientX: e.clientX,
            startClientY: e.clientY,
            origX: el.x,
            origY: el.y,
            origW: el.width,
            origH: el.height,
            lockAspectRatio: el.lockAspectRatio,
            groupOrigins,
          });
        }}
        onContextMenu={(e) => {
          if (!interactive) return;
          if (e.ctrlKey) {
            e.preventDefault();
            return;
          }
          e.preventDefault();
          e.stopPropagation();
          if (!selectedElementIds.includes(el.id)) {
            const memberIds = el.groupId
              ? getGroupMemberIds(activeLayer.elements, el.groupId)
              : [el.id];
            if (memberIds.length > 1) onSelectElements(memberIds);
            else onSelectElement(el.id);
          }
          setBlankContextMenu(null);
          contextMenuOpenedAtRef.current = performance.now();
          const menuW = 240;
          const menuH = 440;
          const clampedX = Math.min(e.clientX, window.innerWidth - menuW - 12);
          const clampedY = Math.min(e.clientY, window.innerHeight - menuH - 12);
          setContextMenu({
            elementId: el.id,
            x: Math.max(8, clampedX),
            y: Math.max(8, clampedY),
          });
        }}
        onDoubleClick={(e) => {
          if (
            !interactive ||
            el.locked ||
            el.type === 'character' ||
            el.type === 'audio' ||
            (el.type === 'shape' && el.iconName)
          ) {
            return;
          }
          e.stopPropagation();
          pendingClickActionRef.current = null;
          if (el.type === 'video') {
            onSelectElement(el.id);
            setCroppingImageId(null);
            setCroppingVideoId((prev) => (prev === el.id ? null : el.id));
            return;
          }
          if (el.type === 'image') {
            onSelectElement(el.id);
            setCroppingVideoId(null);
            setCroppingImageId((prev) => (prev === el.id ? null : el.id));
            return;
          }
          setEditingTextId(el.id);
        }}
        className={`absolute select-none touch-none ${animClass} ${
          interactive && (isFormatPainterActive || isAnimationPainterActive)
            ? 'cursor-crosshair'
            : interactive && !el.locked
            ? 'cursor-move'
            : ''
        } ${
          isPrimarySelected
            ? 'z-30'
            : isInMultiSelection
            ? 'z-25'
            : 'z-10'
        }`}
        style={
          {
            left: el.x + motionOffset.x,
            top: el.y + motionOffset.y,
            width: el.width,
            height: el.height,
            '--anim-dur': `${hasDelayFallback && !hoverEntrance ? 150 : el.animation.durationMs}ms`,
            '--anim-delay':
              isPlayingTimeline || isManualExitPreview || isHoverPreview
                ? '0ms'
                : `${Math.round(effectiveStartSec * 1000)}ms`,
            '--anim-ease': getEasingCss(el.animation.easing),
            '--exit-dur': `${exitDurMs}ms`,
            '--exit-delay': '0ms',
          } as React.CSSProperties
        }
      >
        <div
          className={`w-full h-full ${isInMultiSelection ? 'ring-2 ring-sky-400 ring-dashed' : ''}`}
          style={{
            opacity: el.opacity ?? 1,
            transform: buildElementTransformCss(el),
          }}
        >
        <div className={`w-full h-full ${emphasisClass}`}>
          {el.type === 'image' ? (
            <div className="relative w-full h-full">
              {safeImgSrc ? (
                <div
                  className={`relative w-full h-full overflow-hidden ${
                    croppingImageId === el.id ? 'cursor-grab active:cursor-grabbing' : ''
                  }`}
                  style={getImageMaskContainerStyle(el, shadowCss)}
                >
                  <img
                    src={safeImgSrc}
                    alt={el.alt || el.name}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="pointer-events-none block"
                    style={getImageCropImgStyle(el)}
                  />
                </div>
              ) : (
                <div
                  className="w-full h-full bg-slate-200 border border-dashed border-slate-400 flex flex-col items-center justify-center text-slate-600 text-xs gap-1"
                  style={{ borderRadius: el.borderRadius ?? 8 }}
                >
                  <ImageIcon className="w-6 h-6" />
                  <span>{el.name}</span>
                </div>
              )}
              {interactive &&
                slide.triggers.some(
                  (t) => t.sourceElementId === el.id && t.event === 'click'
                ) && (
                  <span
                    title="Gambar ini punya Trigger Klik — di Preview & SCORM akan memunculkan efek tekan tombol"
                    className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-amber-500/95 text-white text-[9px] font-bold shadow-xs pointer-events-none flex items-center gap-0.5"
                  >
                    ⚡ Klik
                  </span>
                )}
            </div>
          ) : el.type === 'character' ? (
            <img
              src={buildCharacterSvgDataUrl(
                el.characterId ?? 'nadia',
                el.characterExpression ?? 'happy',
                el.characterPose ?? 'greeting'
              )}
              alt={el.name}
              draggable={false}
              className="w-full h-full object-contain pointer-events-none drop-shadow-sm"
            />
          ) : el.type === 'video' ? (
            <CanvasVideoElement
              el={el}
              interactive={interactive}
              isPlayingTimeline={isPlayingTimeline}
              playheadTime={playheadTime}
              onUpdateElement={onUpdateElement}
              onSelectElement={(id) => onSelectElement(id)}
            />
          ) : el.type === 'audio' ? (
            <CanvasAudioElement el={el} interactive={interactive} />
          ) : el.type === 'marker' ? (() => {
            const iconOpt = getMarkerIconOption(el.markerIcon);
            const pulseStyle = el.markerPulse ?? 'pulse';
            const cardTheme = getMarkerCardClasses(el.markerCardTheme ?? 'light');
            const smartPos = computeSmartMarkerPopupOffset(el, 260, STAGE_W, STAGE_H);
            const safeMarkerMedia = sanitizeSafeImageSrc(el.markerMediaSrc);
            const pulseClass =
              pulseStyle === 'ripple'
                ? 'anim-marker-ripple'
                : pulseStyle === 'pulse'
                ? 'anim-pulse-hotspot'
                : '';

            return (
              <div className="w-full h-full relative flex items-center justify-center">
                <div
                  className={`relative w-full h-full rounded-full border-2 border-white shadow-md flex items-center justify-center font-bold ${pulseClass}`}
                  style={{
                    backgroundColor: el.bgColor || '#0284C7',
                    color: el.textColor || '#FFFFFF',
                    fontSize: el.fontSize ?? 16,
                    fontFamily: fontFamilyCss,
                  }}
                >
                  {iconOpt.id === 'number' || !iconOpt.svgInner ? (
                    <span>{el.text || '1'}</span>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      className="w-[62%] h-[62%]"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={{ __html: iconOpt.svgInner }}
                    />
                  )}
                </div>

                {isSelected && (
                  <div
                    data-marker-popup="true"
                    onPointerDown={(e) => e.stopPropagation()}
                    style={{
                      left: smartPos.left,
                      top: smartPos.top,
                    }}
                    className={`absolute w-[260px] rounded-xl text-left z-40 pointer-events-auto overflow-hidden ${cardTheme.cardClass}`}
                  >
                    <div
                      onPointerDown={(e) => {
                        if (!interactive) return;
                        e.stopPropagation();
                        setDragState({
                          id: el.id,
                          mode: 'marker-popup',
                          startClientX: e.clientX,
                          startClientY: e.clientY,
                          origX: smartPos.left,
                          origY: smartPos.top,
                          origW: 260,
                          origH: safeMarkerMedia ? 210 : 124,
                        });
                      }}
                      title="Tarik header ini untuk memindahkan posisi pop-up marker"
                      className={`px-3 py-1.5 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none ${cardTheme.headerClass}`}
                    >
                      <input
                        type="text"
                        aria-label="Edit judul pop-up marker"
                        value={el.markerTitle ?? ''}
                        placeholder="Judul Marker..."
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => onUpdateElement(el.id, { markerTitle: e.target.value })}
                        className={`bg-transparent text-[11px] font-bold flex-1 min-w-0 focus:outline-none focus:underline placeholder:opacity-60 ${cardTheme.titleClass}`}
                      />
                      <span className="text-[9px] font-mono opacity-75 shrink-0 select-none">
                        ⋮⋮ Geser
                      </span>
                    </div>
                    {safeMarkerMedia && (
                      <div className="w-full h-24 bg-slate-900/10 overflow-hidden border-b border-black/10">
                        <img
                          src={safeMarkerMedia}
                          alt={el.markerTitle || 'Gambar Marker'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-2.5 space-y-1.5">
                      <textarea
                        rows={2}
                        aria-label="Edit isi pop-up marker"
                        value={el.markerBody ?? ''}
                        placeholder="Ketik penjelasan marker langsung di sini..."
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => onUpdateElement(el.id, { markerBody: e.target.value })}
                        className={`w-full bg-transparent text-[10.5px] leading-snug resize-none focus:outline-none placeholder:opacity-60 ${cardTheme.bodyClass}`}
                      />
                      <div className="flex items-center justify-between text-[9.5px] opacity-75 pt-0.5 border-t border-current/10">
                        <span>
                          {el.markerTrigger === 'hover' ? 'Buka saat Hover' : 'Buka saat Klik'}
                        </span>
                        {el.markerAudioSrc && (
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Volume2 className="w-3 h-3" /> Audio
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })() : el.type === 'hotspot' ? (() => {
            const isInvisible = el.hotspotInvisible !== false;
            const hsShape = el.hotspotShape ?? (isInvisible ? 'rect' : 'oval');
            const hsStyle = el.hotspotStyle ?? 'radar-cyan';
            const linkedLayerId = getLinkedShowLayerId(slide.triggers, el.id);
            const linkedLayer = linkedLayerId
              ? slide.layers.find((l) => l.id === linkedLayerId)
              : undefined;
            const shapeRadius =
              hsShape === 'oval' || hsShape === 'pin'
                ? '9999px'
                : hsShape === 'rounded'
                ? `${el.borderRadius ?? 14}px`
                : `${el.borderRadius ?? 12}px`;

            const palette =
              hsStyle === 'glow-emerald'
                ? {
                    accent: '#10B981',
                    bg: 'radial-gradient(circle at center, rgba(16,185,129,0.28) 0%, rgba(16,185,129,0.06) 72%, rgba(16,185,129,0.16) 100%)',
                    border: 'rgba(16,185,129,0.92)',
                    glow: '0 0 18px rgba(16,185,129,0.34), inset 0 0 14px rgba(16,185,129,0.18)',
                    dot: '#10B981',
                    ring: 'rgba(16,185,129,0.38)',
                    pillBg: 'rgba(6,78,59,0.88)',
                  }
                : hsStyle === 'pulse-amber'
                ? {
                    accent: '#F59E0B',
                    bg: 'radial-gradient(circle at center, rgba(245,158,11,0.28) 0%, rgba(245,158,11,0.06) 72%, rgba(245,158,11,0.16) 100%)',
                    border: 'rgba(245,158,11,0.94)',
                    glow: '0 0 18px rgba(245,158,11,0.36), inset 0 0 14px rgba(245,158,11,0.18)',
                    dot: '#F59E0B',
                    ring: 'rgba(245,158,11,0.4)',
                    pillBg: 'rgba(120,53,15,0.9)',
                  }
                : hsStyle === 'ring-violet'
                ? {
                    accent: '#8B5CF6',
                    bg: 'radial-gradient(circle at center, rgba(139,92,246,0.28) 0%, rgba(99,102,241,0.07) 72%, rgba(139,92,246,0.18) 100%)',
                    border: 'rgba(139,92,246,0.92)',
                    glow: '0 0 18px rgba(139,92,246,0.36), inset 0 0 14px rgba(139,92,246,0.18)',
                    dot: '#8B5CF6',
                    ring: 'rgba(139,92,246,0.4)',
                    pillBg: 'rgba(46,16,101,0.88)',
                  }
                : {
                    accent: '#06B6D4',
                    bg: 'radial-gradient(circle at center, rgba(6,182,212,0.28) 0%, rgba(14,165,233,0.07) 72%, rgba(6,182,212,0.18) 100%)',
                    border: 'rgba(6,182,212,0.94)',
                    glow: '0 0 20px rgba(6,182,212,0.36), inset 0 0 14px rgba(56,189,248,0.18)',
                    dot: '#06B6D4',
                    ring: 'rgba(6,182,212,0.42)',
                    pillBg: 'rgba(12,74,110,0.9)',
                  };

            if (isInvisible) {
              return (
                <div
                  data-testid={`hotspot-zone-${el.id}`}
                  className="relative w-full h-full flex flex-col items-center justify-center transition-all group backdrop-blur-[1px]"
                  style={{
                    background: palette.bg,
                    border: `2px solid ${palette.border}`,
                    boxShadow: palette.glow,
                    borderRadius: shapeRadius,
                  }}
                >
                  {/* Modern glowing radar center beacon (zero diagonal arsir!) */}
                  <div className="relative flex items-center justify-center pointer-events-none">
                    <span
                      className="w-7 h-7 rounded-full animate-ping absolute opacity-45"
                      style={{ backgroundColor: palette.ring }}
                    />
                    <span
                      className="relative w-6 h-6 rounded-full border-2 border-white shadow-md flex items-center justify-center"
                      style={{
                        background: `linear-gradient(135deg, ${palette.dot}, ${palette.accent})`,
                      }}
                    >
                      <span className="w-2 h-2 rounded-full bg-white" />
                    </span>
                  </div>
                  {el.width >= 82 && el.height >= 48 && (
                    <span
                      className="mt-1.5 px-2 py-0.5 rounded-full text-white text-[9.5px] font-bold leading-none max-w-[90%] truncate shadow-xs pointer-events-none"
                      style={{ backgroundColor: palette.pillBg }}
                    >
                      {linkedLayer ? `→ ${linkedLayer.name}` : el.hotspotTooltip || 'Zona Hotspot'}
                    </span>
                  )}
                  {isSelected && (
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1 whitespace-nowrap z-40 pointer-events-auto"
                    >
                      <span className="px-2 py-0.5 rounded-full bg-slate-900/90 text-cyan-300 text-[9px] font-semibold shadow-sm">
                        Hotspot Bening saat Play · Klik untuk Aksi
                      </span>
                      {linkedLayer && onSelectLayer && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectLayer(linkedLayer.id);
                          }}
                          className="px-2 py-0.5 rounded-full bg-[#0078B8] hover:bg-[#0369A1] text-white text-[9px] font-semibold inline-flex items-center gap-0.5 shadow-sm"
                        >
                          <span>Edit {linkedLayer.name}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            }

            const resolvedHsBg =
              el.backgroundGradient || applyColorOpacity(el.bgColor || palette.accent, el.bgOpacity);
            return (
              <div
                data-testid={`hotspot-zone-${el.id}`}
                className="relative w-full h-full flex items-center justify-center border-2 border-white shadow-lg"
                style={{
                  background: resolvedHsBg,
                  color: el.textColor || '#FFFFFF',
                  borderRadius: shapeRadius,
                  boxShadow: palette.glow,
                  fontSize: el.fontSize ?? 14,
                  fontWeight: el.fontWeight ?? 'bold',
                  fontFamily: fontFamilyCss,
                }}
              >
                {hsShape === 'pin' ? (
                  <span className="w-3.5 h-3.5 rounded-full bg-white shadow-sm ring-4 ring-white/35" />
                ) : (
                  <span className="truncate px-2">{el.text || el.hotspotLabel || 'Klik'}</span>
                )}
                {isSelected && linkedLayer && onSelectLayer && (
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectLayer(linkedLayer.id);
                    }}
                    className="absolute -bottom-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#0078B8] hover:bg-[#0369A1] text-white text-[9.5px] font-semibold whitespace-nowrap inline-flex items-center gap-1 shadow-sm z-40 pointer-events-auto"
                  >
                    <span>Edit {linkedLayer.name}</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            );
          })() : el.type === 'slider' ? (() => {
            const trackCol = el.sliderTrackColor || '#0284C7';
            const minV = el.sliderMin ?? 0;
            const maxV = el.sliderMax ?? 100;
            const midV = Math.round((minV + maxV) / 2);
            const unit = el.sliderUnit ?? '%';
            return (
              <div
                className="w-full h-full px-4 py-2.5 flex flex-col justify-center gap-2 shadow-sm"
                style={{
                  backgroundColor: el.bgColor || '#FFFFFF',
                  border: `${Math.max(1, borderW)}px solid ${el.borderColor || '#CBD5E1'}`,
                  borderRadius: el.borderRadius ?? 12,
                  color: el.textColor || '#0F172A',
                  fontFamily: fontFamilyCss,
                }}
              >
                <div className="flex items-center justify-between gap-2 text-[12px] font-bold">
                  <span className="truncate">{el.text || el.name}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white shadow-2xs"
                      style={{ backgroundColor: trackCol }}
                    >
                      {midV}{unit} · {el.sliderMidLabel || 'Sedang'}
                    </span>
                    <span className="font-mono text-[9.5px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                      %{el.variableName || 'sliderVal'}%
                    </span>
                  </div>
                </div>
                <div className="relative h-2.5 bg-slate-200/90 rounded-full flex items-center">
                  <div
                    className="h-full w-1/2 rounded-full"
                    style={{
                      background: `linear-gradient(90deg, ${trackCol}99, ${trackCol})`,
                    }}
                  />
                  <div
                    className="w-5 h-5 rounded-full bg-white border-[2.5px] shadow-md -ml-2.5"
                    style={{ borderColor: trackCol }}
                  />
                </div>
                <div className="flex items-center justify-between text-[9.5px] font-semibold text-slate-500">
                  <span>{minV}{unit} · {el.sliderLowLabel || 'Rendah'}</span>
                  <span className="text-slate-400 font-mono">Step {el.sliderStep ?? 5}</span>
                  <span>{maxV}{unit} · {el.sliderHighLabel || 'Tinggi'}</span>
                </div>
              </div>
            );
          })() : el.type === 'input-field' ? (
            <div
              className="w-full h-full px-3.5 py-2 flex flex-col justify-center gap-1.5 shadow-sm"
              style={{
                backgroundColor: el.bgColor || '#FFFFFF',
                border: `${el.borderWidth ?? 1.5}px solid ${el.borderColor || '#94A3B8'}`,
                borderRadius: el.borderRadius ?? 10,
                color: el.textColor || '#0F172A',
                fontFamily: fontFamilyCss,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-700 truncate">
                  {el.inputLabel || el.name || 'Isian Peserta'}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  {el.inputExpectedAnswer?.trim() && (
                    <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">
                      ✓ Auto-Cek
                    </span>
                  )}
                  <span className="font-mono text-[9.5px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                    %{el.variableName || 'inputVar'}%
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-[12px] text-slate-400 truncate">
                  {el.placeholder || 'Ketik jawaban peserta di sini...'}
                </span>
                {el.inputExpectedAnswer?.trim() && (
                  <span className="px-2 py-0.5 rounded bg-[#0284C7] text-white text-[9.5px] font-bold shrink-0">
                    Cek
                  </span>
                )}
              </div>
            </div>
          ) : isEditing && (el.type === 'heading' || el.type === 'text' || el.type === 'callout') ? (
            (() => {
              const flipToolbarBelow = el.y < 96;
              const alignToolbarRight = el.x > 460;
              const currentFontSize = Math.round(el.fontSize ?? (el.type === 'heading' ? 28 : 16));
              const resolvedEditBg =
                el.backgroundGradient ||
                (el.bgColor && el.bgColor !== 'transparent'
                  ? applyColorOpacity(el.bgColor, el.bgOpacity)
                  : undefined);
              return (
                <div
                  className="relative w-full h-full"
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  {/* Upgraded Floating Rich-Text Editor Popup (Font Family + Size + Align + Format) */}
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className={`absolute ${flipToolbarBelow ? 'top-[calc(100%+10px)]' : 'bottom-[calc(100%+10px)]'} ${
                      alignToolbarRight ? 'right-0' : 'left-0'
                    } z-50 flex flex-col gap-1 p-1.5 rounded-xl bg-[#161B22] text-white border border-slate-600/90 shadow-2xl whitespace-nowrap`}
                  >
                    {/* Row 1: Font Family, Font Size stepper, Align, OK */}
                    <div className="flex items-center gap-1">
                      <select
                        aria-label="Jenis Font"
                        title="Ganti Jenis Huruf (Font)"
                        value={el.fontFamily ?? 'sans'}
                        onChange={(e) => {
                          onUpdateElement(el.id, {
                            fontFamily: e.target.value as ElementFontFamily,
                          });
                          richEditorRef.current?.focus();
                        }}
                        className="h-6 max-w-[138px] px-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-medium text-white focus:outline-none focus:border-sky-400 cursor-pointer"
                        style={{ fontFamily: fontFamilyCss }}
                      >
                        {POPUP_FONT_OPTIONS.map((f) => (
                          <option
                            key={f.id}
                            value={f.id}
                            style={{ fontFamily: f.css, backgroundColor: '#1E2329', color: '#FFFFFF' }}
                          >
                            {f.label}
                          </option>
                        ))}
                      </select>

                      {/* Quick Font Size Stepper + Direct Input */}
                      <div
                        onMouseDown={(e) => {
                          if ((e.target as HTMLElement).tagName !== 'INPUT') {
                            e.preventDefault();
                          }
                        }}
                        className="flex items-center bg-slate-800 border border-slate-600 rounded-md overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateElement(el.id, {
                              fontSize: Math.max(9, currentFontSize - 2),
                            })
                          }
                          title="Perkecil Ukuran Font (-2px)"
                          className="px-1.5 h-6 hover:bg-slate-700 text-slate-200 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          aria-label="Ukuran Font"
                          min={9}
                          max={120}
                          value={currentFontSize}
                          onChange={(e) => {
                            const v = Math.max(9, Math.min(120, Number(e.target.value) || 16));
                            onUpdateElement(el.id, { fontSize: v });
                          }}
                          className="w-9 h-6 bg-transparent text-center text-[11px] font-mono font-semibold tabular-nums text-sky-200 focus:outline-none focus:bg-slate-700 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateElement(el.id, {
                              fontSize: Math.min(120, currentFontSize + 2),
                            })
                          }
                          title="Perbesar Ukuran Font (+2px)"
                          className="px-1.5 h-6 hover:bg-slate-700 text-slate-200 flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="w-px h-4 bg-slate-600 mx-0.5" />

                      {/* Text Alignment */}
                      <div onMouseDown={(e) => e.preventDefault()} className="flex items-center gap-0.5">
                        {(
                          [
                            ['left', AlignLeft, 'Rata Kiri'],
                            ['center', AlignCenter, 'Rata Tengah'],
                            ['right', AlignRight, 'Rata Kanan'],
                          ] as const
                        ).map(([al, IconComp, ttl]) => (
                          <button
                            key={al}
                            type="button"
                            onClick={() => onUpdateElement(el.id, { textAlign: al })}
                            title={ttl}
                            className={`p-1 rounded transition-colors ${
                              (el.textAlign ?? 'left') === al
                                ? 'bg-sky-600 text-white'
                                : 'hover:bg-slate-700 text-slate-300'
                            }`}
                          >
                            <IconComp className="w-3.5 h-3.5" />
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setEditingTextId(null)}
                        title="Selesai Edit Teks (Esc / Ctrl+Enter)"
                        className="ml-auto px-2.5 h-6 rounded-md bg-[#0284C7] hover:bg-[#0EA5E9] text-[11px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <Check className="w-3 h-3" />
                        <span>Selesai</span>
                      </button>
                    </div>

                    {/* Row 2: Inline Rich Formatting (B/I/U/S, List, Colors, Stabilo, Clear) */}
                    <div
                      onMouseDown={(e) => {
                        if ((e.target as HTMLElement).tagName !== 'INPUT') {
                          e.preventDefault();
                        }
                      }}
                      className="flex items-center gap-0.5 pt-1 border-t border-slate-700/80"
                    >
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'bold')}
                        title="Tebal (Ctrl+B)"
                        className="p-1 rounded hover:bg-slate-700"
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'italic')}
                        title="Miring (Ctrl+I)"
                        className="p-1 rounded hover:bg-slate-700"
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'underline')}
                        title="Garis Bawah (Ctrl+U)"
                        className="p-1 rounded hover:bg-slate-700"
                      >
                        <Underline className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'strikeThrough')}
                        title="Coret"
                        className="p-1 rounded hover:bg-slate-700"
                      >
                        <Strikethrough className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-px h-4 bg-slate-600 mx-0.5" />
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'insertUnorderedList')}
                        title="Daftar Poin (Bullet)"
                        className="p-1 rounded hover:bg-slate-700"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'insertOrderedList')}
                        title="Daftar Nomor (Numbering)"
                        className="p-1 rounded hover:bg-slate-700"
                      >
                        <ListOrdered className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'superscript')}
                        title="Pangkat Atas / Superscript (x²)"
                        className="px-1.5 py-0.5 rounded hover:bg-slate-700 text-[11px] font-bold leading-none"
                      >
                        x²
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'subscript')}
                        title="Indeks Bawah / Subscript (H₂)"
                        className="px-1.5 py-0.5 rounded hover:bg-slate-700 text-[11px] font-bold leading-none"
                      >
                        H₂
                      </button>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => {
                            const selObj = window.getSelection();
                            if (selObj && selObj.rangeCount > 0) {
                              savedSelectionRangeRef.current = selObj.getRangeAt(0).cloneRange();
                            }
                            setShowSymbolPopover(false);
                            setShowLinkPopover((v) => !v);
                          }}
                          title="Sisipkan Tautan (Hyperlink)"
                          className={`p-1 rounded hover:bg-slate-700 ${showLinkPopover ? 'bg-sky-600 text-white' : ''}`}
                        >
                          <Link2 className="w-3.5 h-3.5" />
                        </button>
                        {showLinkPopover && (
                          <div
                            onMouseDown={(ev) => ev.stopPropagation()}
                            className="absolute left-0 top-full mt-1.5 z-50 w-60 p-2 rounded-lg bg-[#1E2329] border border-slate-600 shadow-2xl flex items-center gap-1"
                          >
                            <input
                              type="url"
                              value={linkUrlDraft}
                              onChange={(ev) => setLinkUrlDraft(ev.target.value)}
                              placeholder="https://contoh.com"
                              className="flex-1 min-w-0 h-7 px-2 rounded bg-slate-800 border border-slate-600 text-[11px] text-white focus:outline-none focus:border-sky-400"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const safe = sanitizeHrefUrl(linkUrlDraft);
                                if (safe) {
                                  richEditorRef.current?.focus();
                                  const selObj = window.getSelection();
                                  if (selObj && savedSelectionRangeRef.current) {
                                    selObj.removeAllRanges();
                                    selObj.addRange(savedSelectionRangeRef.current);
                                  }
                                  applyRichFormat(el.id, 'createLink', safe);
                                }
                                setShowLinkPopover(false);
                              }}
                              className="px-2 h-7 rounded bg-sky-600 hover:bg-sky-500 text-[10.5px] font-bold text-white"
                            >
                              Pasang
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => {
                            setShowLinkPopover(false);
                            setShowSymbolPopover((v) => !v);
                          }}
                          title="Sisipkan Simbol Matematika & Khusus"
                          className={`px-1.5 py-0.5 rounded hover:bg-slate-700 text-[11px] font-bold leading-none ${showSymbolPopover ? 'bg-sky-600 text-white' : ''}`}
                        >
                          Ω
                        </button>
                        {showSymbolPopover && (
                          <div
                            onMouseDown={(ev) => {
                              ev.preventDefault();
                              ev.stopPropagation();
                            }}
                            className="absolute left-0 top-full mt-1.5 z-50 w-56 p-1.5 rounded-lg bg-[#1E2329] border border-slate-600 shadow-2xl grid grid-cols-7 gap-1"
                          >
                            {['±', '×', '÷', '≤', '≥', '≠', '≈', '∞', 'π', '√', '∑', '°', '©', '®', '™', '→', '←', '↑', '↓', '✓', '✗'].map((sym) => (
                              <button
                                key={sym}
                                type="button"
                                onClick={() => {
                                  applyRichFormat(el.id, 'insertText', sym);
                                  setShowSymbolPopover(false);
                                }}
                                className="h-6 rounded bg-slate-800 hover:bg-sky-600 text-xs font-semibold text-white flex items-center justify-center"
                              >
                                {sym}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <span className="w-px h-4 bg-slate-600 mx-0.5" />
                      {/* Quick Text Color Swatches + Custom Color Picker */}
                      {['#FFFFFF', '#0F172A', '#38BDF8', '#EF4444', '#10B981', '#F59E0B'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => {
                            const selObj = window.getSelection();
                            if (selObj && !selObj.isCollapsed && selObj.toString().length > 0) {
                              applyRichFormat(el.id, 'foreColor', c);
                            } else {
                              const cleanedHtml = stripInlineColorFromRichHtml(
                                richEditorRef.current?.innerHTML ?? el.richTextHtml
                              );
                              if (richEditorRef.current && cleanedHtml !== undefined) {
                                richEditorRef.current.innerHTML = cleanedHtml;
                              }
                              onUpdateElement(el.id, {
                                textColor: c,
                                ...(cleanedHtml !== undefined ? { richTextHtml: cleanedHtml } : {}),
                              });
                            }
                          }}
                          title={`Warna teks: ${c}`}
                          className="w-4 h-4 rounded-full border border-slate-400 hover:scale-110 transition-transform"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                      <label
                        title="Pilih Warna Teks Kustom"
                        className="w-5 h-5 rounded-md border border-slate-500 overflow-hidden cursor-pointer ml-0.5 flex items-center justify-center bg-slate-800 hover:border-sky-400"
                      >
                        <input
                          type="color"
                          value={el.textColor && /^#[0-9a-f]{6}$/i.test(el.textColor) ? el.textColor : '#0F172A'}
                          onChange={(e) => {
                            const nextCol = e.target.value;
                            const cleanedHtml = stripInlineColorFromRichHtml(
                              richEditorRef.current?.innerHTML ?? el.richTextHtml
                            );
                            if (richEditorRef.current && cleanedHtml !== undefined) {
                              richEditorRef.current.innerHTML = cleanedHtml;
                            }
                            onUpdateElement(el.id, {
                              textColor: nextCol,
                              ...(cleanedHtml !== undefined ? { richTextHtml: cleanedHtml } : {}),
                            });
                          }}
                          className="w-6 h-6 cursor-pointer border-0 bg-transparent p-0"
                        />
                      </label>
                      <span className="w-px h-4 bg-slate-600 mx-0.5" />
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'hiliteColor', '#FEF08A')}
                        title="Stabilo Kuning"
                        className="p-1 rounded hover:bg-slate-700 text-amber-300"
                      >
                        <Highlighter className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat(el.id, 'hiliteColor', 'transparent')}
                        title="Hapus Stabilo"
                        className="px-1 py-0.5 text-[9px] rounded hover:bg-slate-700 text-slate-300"
                      >
                        ✕HL
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const plain = stripRichTextToPlain(richEditorRef.current?.innerHTML || el.text || '');
                          if (richEditorRef.current) richEditorRef.current.innerHTML = plainTextToRichHtml(plain);
                          onUpdateElement(el.id, { richTextHtml: undefined, text: plain });
                        }}
                        title="Reset ke Teks Polos"
                        className="p-1 rounded hover:bg-slate-700 text-slate-300"
                      >
                        <RemoveFormatting className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div
                    ref={richEditorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={(e) => {
                      const cleanHtml = sanitizeRichTextHtml(e.currentTarget.innerHTML);
                      const plain = stripRichTextToPlain(cleanHtml);
                      const patch: Partial<CanvasElement> = { richTextHtml: cleanHtml, text: plain };
                      if (
                        (el.type === 'heading' || el.type === 'text') &&
                        e.currentTarget.scrollHeight > el.height + 2
                      ) {
                        patch.height = Math.min(
                          Math.max(el.height, STAGE_H - el.y + 40),
                          Math.ceil(e.currentTarget.scrollHeight + 6)
                        );
                      }
                      onUpdateElement(el.id, patch);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) {
                        e.preventDefault();
                        e.stopPropagation();
                        setEditingTextId(null);
                      }
                    }}
                    className="w-full h-full overflow-auto rt-content rounded border-2 border-sky-400 focus:outline-none select-text shadow-[0_0_0_2px_rgba(56,189,248,0.28)]"
                    style={{
                      background: resolvedEditBg || 'transparent',
                      color: el.textColor || '#0F172A',
                      borderRadius: el.borderRadius ?? 4,
                      fontSize: el.fontSize ?? 16,
                      fontWeight: el.fontWeight ?? 'normal',
                      fontStyle: el.fontStyle ?? 'normal',
                      textDecoration: el.textDecoration ?? 'none',
                      fontFamily: fontFamilyCss,
                      textAlign: el.textAlign ?? 'left',
                      lineHeight: el.lineHeight ?? 1.38,
                      padding: el.padding !== undefined ? el.padding : el.type === 'callout' ? 16 : 6,
                    }}
                  />
                </div>
              );
            })()
          ) : isEditing ? (
            (() => {
              const flipToolbarBelow = el.y < 64;
              const alignToolbarRight = el.x > 460;
              const currentFontSize = Math.round(el.fontSize ?? 16);
              return (
                <div className="relative w-full h-full" onPointerDown={(e) => e.stopPropagation()}>
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    onMouseDown={(e) => {
                      const tag = (e.target as HTMLElement).tagName;
                      if (tag !== 'INPUT' && tag !== 'SELECT') {
                        e.preventDefault();
                      }
                    }}
                    className={`absolute ${flipToolbarBelow ? 'top-[calc(100%+8px)]' : 'bottom-[calc(100%+8px)]'} ${
                      alignToolbarRight ? 'right-0' : 'left-0'
                    } z-50 flex items-center gap-1 p-1.5 rounded-xl bg-[#161B22] text-white border border-slate-600 shadow-2xl whitespace-nowrap`}
                  >
                    <select
                      aria-label="Jenis Font"
                      value={el.fontFamily ?? 'sans'}
                      onChange={(e) =>
                        onUpdateElement(el.id, { fontFamily: e.target.value as ElementFontFamily })
                      }
                      className="h-6 max-w-[128px] px-1.5 rounded bg-slate-800 border border-slate-600 text-[11px] text-white cursor-pointer"
                      style={{ fontFamily: fontFamilyCss }}
                    >
                      {POPUP_FONT_OPTIONS.map((f) => (
                        <option key={f.id} value={f.id} style={{ fontFamily: f.css, backgroundColor: '#1E2329' }}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center bg-slate-800 border border-slate-600 rounded overflow-hidden">
                      <button
                        type="button"
                        onClick={() => onUpdateElement(el.id, { fontSize: Math.max(9, currentFontSize - 2) })}
                        className="px-1.5 h-6 hover:bg-slate-700 text-xs"
                        title="Perkecil Font (-2px)"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        aria-label="Ukuran Font"
                        min={9}
                        max={120}
                        value={currentFontSize}
                        onChange={(e) =>
                          onUpdateElement(el.id, {
                            fontSize: Math.max(9, Math.min(120, Number(e.target.value) || 16)),
                          })
                        }
                        className="w-8 h-6 bg-transparent text-center text-[11px] font-mono tabular-nums text-sky-200 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateElement(el.id, { fontSize: Math.min(120, currentFontSize + 2) })}
                        className="px-1.5 h-6 hover:bg-slate-700 text-xs"
                        title="Perbesar Font (+2px)"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateElement(el.id, {
                          fontWeight: el.fontWeight === 'bold' ? 'normal' : 'bold',
                        })
                      }
                      title="Tebal"
                      className={`p-1 rounded ${el.fontWeight === 'bold' ? 'bg-sky-600' : 'hover:bg-slate-700'}`}
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateElement(el.id, {
                          fontStyle: el.fontStyle === 'italic' ? 'normal' : 'italic',
                        })
                      }
                      title="Miring"
                      className={`p-1 rounded ${el.fontStyle === 'italic' ? 'bg-sky-600' : 'hover:bg-slate-700'}`}
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateElement(el.id, {
                          textDecoration: el.textDecoration === 'underline' ? 'none' : 'underline',
                        })
                      }
                      title="Garis Bawah"
                      className={`p-1 rounded ${el.textDecoration === 'underline' ? 'bg-sky-600' : 'hover:bg-slate-700'}`}
                    >
                      <Underline className="w-3.5 h-3.5" />
                    </button>
                    {(
                      [
                        ['left', AlignLeft, 'Rata Kiri'],
                        ['center', AlignCenter, 'Rata Tengah'],
                        ['right', AlignRight, 'Rata Kanan'],
                      ] as const
                    ).map(([al, IconComp, ttl]) => (
                      <button
                        key={al}
                        type="button"
                        onClick={() => onUpdateElement(el.id, { textAlign: al })}
                        title={ttl}
                        className={`p-1 rounded ${(el.textAlign ?? 'center') === al ? 'bg-sky-600' : 'hover:bg-slate-700'}`}
                      >
                        <IconComp className="w-3.5 h-3.5" />
                      </button>
                    ))}
                    <label
                      title="Warna Teks"
                      className="w-5 h-5 rounded border border-slate-500 overflow-hidden cursor-pointer flex items-center justify-center bg-slate-800"
                    >
                      <input
                        type="color"
                        value={el.textColor && /^#[0-9a-f]{6}$/i.test(el.textColor) ? el.textColor : '#FFFFFF'}
                        onChange={(e) => onUpdateElement(el.id, { textColor: e.target.value })}
                        className="w-6 h-6 cursor-pointer border-0 bg-transparent p-0"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setEditingTextId(null)}
                      className="px-2.5 h-6 rounded bg-[#0284C7] hover:bg-[#0EA5E9] text-[11px] font-bold flex items-center gap-0.5"
                    >
                      <Check className="w-3 h-3" />
                      <span>Selesai</span>
                    </button>
                  </div>
                  <textarea
                    autoFocus
                    value={el.text ?? ''}
                    onChange={(e) => onUpdateElement(el.id, { text: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) {
                        e.preventDefault();
                        setEditingTextId(null);
                      }
                    }}
                    className="w-full h-full resize-none rounded border-2 border-sky-400 focus:outline-none p-2"
                    style={{
                      background:
                        el.backgroundGradient ||
                        (el.bgColor && el.bgColor !== 'transparent'
                          ? applyColorOpacity(el.bgColor, el.bgOpacity)
                          : '#FFFFFF'),
                      color: el.textColor || '#0F172A',
                      borderRadius: el.borderRadius ?? 6,
                      fontSize: el.fontSize ?? 16,
                      fontWeight: el.fontWeight ?? 'normal',
                      fontStyle: el.fontStyle ?? 'normal',
                      textDecoration: el.textDecoration ?? 'none',
                      fontFamily: fontFamilyCss,
                      textAlign: el.textAlign ?? 'center',
                    }}
                  />
                </div>
              );
            })()
          ) : el.type === 'shape' && el.iconName ? (
            (() => {
              const IconComp = getLucideIconComponent(el.iconName);
              const bgShape = el.iconBgShape ?? 'none';
              const hasBg = bgShape !== 'none' && el.bgColor && el.bgColor !== 'transparent';
              const badgeRadius =
                bgShape === 'circle' ? '9999px' : bgShape === 'rounded' ? '22%' : '4px';
              const strokeCol = el.textColor || '#0284C7';
              return (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    backgroundColor: hasBg ? el.bgColor : 'transparent',
                    borderRadius: bgShape !== 'none' ? badgeRadius : undefined,
                    border:
                      bgShape !== 'none' && el.borderColor && (el.borderWidth ?? 0) > 0
                        ? `${el.borderWidth}px solid ${el.borderColor}`
                        : undefined,
                    boxShadow: shadowCss,
                  }}
                >
                  {IconComp && (
                    <IconComp
                      color={strokeCol}
                      strokeWidth={el.iconStrokeWidth ?? 2}
                      style={{
                        width: hasBg ? '58%' : '88%',
                        height: hasBg ? '58%' : '88%',
                      }}
                    />
                  )}
                </div>
              );
            })()
          ) : el.type === 'shape' && el.shapeVariant ? (
            <ShapeGraphic
              variant={el.shapeVariant}
              width={el.width}
              height={el.height}
              fill={el.bgColor}
              backgroundGradient={el.backgroundGradient}
              fillOpacity={el.bgOpacity}
              borderRadius={el.borderRadius}
              stroke={el.borderColor}
              strokeWidth={el.borderWidth}
              borderStyle={el.borderStyle}
              lineStartArrow={el.lineStartArrow}
              lineEndArrow={el.lineEndArrow}
              lineSketched={el.lineSketched}
              shapeEffect={el.shapeEffect}
              shadow={el.shadow}
              text={el.text}
              textColor={el.textColor || '#FFFFFF'}
              fontSize={el.fontSize ?? 14}
              fontWeight={el.fontWeight ?? 'semibold'}
              fontFamily={fontFamilyCss}
              textAlign={el.textAlign ?? 'center'}
            />
          ) : (() => {
            const fx = resolveShapeEffectStyles(el.shapeEffect);
            const presetShadow = el.type === 'button' ? resolveButtonBoxShadow(el) : undefined;
            const baseBoxShadow =
              presetShadow ||
              (el.type === 'button' && el.buttonStyle === '3d'
                ? '0 6px 0 rgba(15, 23, 42, 0.36), 0 10px 18px rgba(15, 23, 42, 0.22), inset 0 2px 0 rgba(255, 255, 255, 0.36)'
                : shadowCss ??
                  (el.type === 'button' ? '0 1px 3px rgba(15,23,42,0.12)' : undefined));
            const combinedBoxShadow = [baseBoxShadow, fx.boxShadowCss, fx.bevelBoxShadow]
              .filter(Boolean)
              .join(', ') || undefined;
            const resolvedBoxBg =
              el.backgroundGradient || applyColorOpacity(el.bgColor, el.bgOpacity);
            const vAlignFlexClass =
              el.type === 'button'
                ? 'flex items-center justify-center'
                : el.verticalAlign === 'middle'
                ? 'flex flex-col justify-center'
                : el.verticalAlign === 'bottom'
                ? 'flex flex-col justify-end'
                : '';
            const isTextBox =
              el.type === 'text' || el.type === 'heading' || el.type === 'callout';
            const isClippedText = isTextBox && el.textOverflowMode === 'clip';
            return (
              <div
                className={`relative w-full h-full ${
                  isClippedText
                    ? 'overflow-hidden'
                    : isTextBox
                    ? 'overflow-visible'
                    : 'overflow-hidden'
                } whitespace-pre-wrap rt-content ${vAlignFlexClass} ${
                  el.type === 'button' && el.buttonStyle === '3d' ? 'btn-3d-pushable' : ''
                }`}
                style={{
                  background: resolvedBoxBg,
                  color: el.textColor || '#0F172A',
                  border:
                    el.borderColor && borderW > 0
                      ? `${borderW}px ${getCssBorderStyle(el.borderStyle)} ${el.borderColor}`
                      : undefined,
                  borderRadius: el.borderRadius ?? 0,
                  boxShadow: combinedBoxShadow,
                  filter: fx.filterCss,
                  transform: fx.transform3dCss,
                  transformStyle: fx.transform3dCss ? 'preserve-3d' : undefined,
                  fontSize: el.fontSize ?? 15,
                  fontWeight: el.fontWeight ?? 'normal',
                  fontStyle: el.fontStyle ?? 'normal',
                  textDecoration: el.textDecoration ?? 'none',
                  fontFamily: fontFamilyCss,
                  textAlign: el.textAlign ?? 'left',
                  lineHeight: el.lineHeight ?? 1.38,
                  letterSpacing:
                    el.letterSpacing !== undefined ? `${el.letterSpacing}px` : undefined,
                  padding:
                    el.padding !== undefined
                      ? el.padding
                      : el.type === 'button'
                      ? '0 16px'
                      : el.type === 'callout'
                      ? 16
                      : 4,
                  ...(el.glassmorphism
                    ? {
                        background:
                          'linear-gradient(135deg, rgba(255,255,255,0.78) 0%, rgba(241,245,249,0.54) 100%)',
                        backdropFilter: 'blur(18px) saturate(165%)',
                        WebkitBackdropFilter: 'blur(18px) saturate(165%)',
                        border: '1.5px solid rgba(255,255,255,0.88)',
                        boxShadow:
                          '0 24px 48px -12px rgba(15,23,42,0.28), inset 0 1px 0 rgba(255,255,255,0.92)',
                      }
                    : {}),
                }}
              >
                {fx.bevelHighlightGradient && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: fx.bevelHighlightGradient,
                      borderRadius: el.borderRadius ?? 0,
                    }}
                  />
                )}
                {el.richTextHtml ? (
                  <div
                    className="relative z-10 w-full"
                    dangerouslySetInnerHTML={{ __html: sanitizeRichTextHtml(el.richTextHtml) }}
                  />
                ) : (
                  <span className="relative z-10">{el.text}</span>
                )}
              </div>
            );
          })()}
        </div>
        </div>

        {/* Selection handles now render in the non-clipped Pasteboard Selection Overlay above the stage */}

        {isSelected && el.locked && (
          <div className="absolute -top-6 left-0 bg-slate-700 text-white text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1">
            <Lock className="w-2.5 h-2.5" />
            <span>Terkunci</span>
          </div>
        )}
      </div>
    );
  };

  const slideTransitionClass =
    slide.transition && slide.transition !== 'none' ? `trans-${slide.transition}` : '';

  const contextEl = contextMenu
    ? activeLayer.elements.find((el) => el.id === contextMenu.elementId) ?? null
    : null;

  return (
    <div className="flex-1 rounded-xl bg-white/25 border border-white/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] studio-canvas-dots flex flex-col overflow-hidden min-w-0 min-h-0 relative">
      {/* Format Painter Active Banner — Frosted Glass + Continuous Mode */}
      {isFormatPainterActive && (
        <div
          data-testid="format-painter-banner"
          className="bg-amber-50/90 backdrop-blur-md border-b border-amber-300/75 px-3.5 py-1.5 flex items-center justify-between gap-2 text-xs text-amber-950 shrink-0 z-20"
        >
          <div className="flex items-center gap-2 font-medium min-w-0">
            <Paintbrush className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            {copiedStylePreview && (copiedStylePreview.bgColor || copiedStylePreview.textColor) && (
              <span
                className="w-4 h-4 rounded-md border border-amber-400/80 shadow-2xs shrink-0 flex items-center justify-center text-[9px] font-bold"
                style={{
                  backgroundColor: copiedStylePreview.bgColor || '#FFFFFF',
                  color: copiedStylePreview.textColor || '#0F172A',
                }}
                title="Pratinjau warna gaya yang disalin"
              >
                A
              </span>
            )}
            <span className="truncate">
              <strong>Salin Gaya</strong> aktif — klik objek lain di kanvas untuk menempel gaya
              {isFormatPainterLocked ? ' (mode berulang aktif).' : '.'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onToggleFormatPainterLock && (
              <button
                type="button"
                data-testid="toggle-format-painter-lock"
                onClick={onToggleFormatPainterLock}
                className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
                  isFormatPainterLocked
                    ? 'bg-amber-500 text-white border-amber-600 shadow-2xs'
                    : 'bg-white/90 text-amber-900 border-amber-300 hover:bg-amber-100'
                }`}
                title="Aktifkan agar kuas tetap menyala setelah menempel gaya ke beberapa objek sekaligus"
              >
                <Repeat className="w-3 h-3" />
                <span>{isFormatPainterLocked ? 'Kuas Terkunci' : 'Tempel Berulang'}</span>
              </button>
            )}
            {onCancelFormatPainter && (
              <button
                type="button"
                onClick={onCancelFormatPainter}
                className="px-2 py-0.5 rounded-md bg-white/90 border border-amber-300 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap"
              >
                Selesai (Esc)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Animation Painter Active Banner */}
      {isAnimationPainterActive && !isFormatPainterActive && (
        <div className="bg-violet-50 border-b border-violet-300 px-3 py-1.5 flex items-center justify-between gap-2 text-xs text-violet-950 shrink-0 z-20">
          <div className="flex items-center gap-2 font-medium">
            <span className="text-violet-600 font-bold">✦</span>
            <span>
              Mode <strong>Salin Animasi (Animation Painter)</strong> aktif — klik objek lain di kanvas untuk menempel efek animasi.
            </span>
          </div>
          {onCancelAnimationPainter && (
            <button
              type="button"
              onClick={onCancelAnimationPainter}
              className="px-2 py-0.5 rounded bg-white border border-violet-300 text-[11px] font-semibold text-violet-900 hover:bg-violet-100"
            >
              Batal (Esc)
            </button>
          )}
        </div>
      )}

      {/* Google Slides-Style Contextual Text Formatting Bar (appears whenever a single text/button/shape is selected or edited) */}
      {(() => {
        const activeTextId =
          editingTextId || (selectedElementIds.length <= 1 ? selectedElementId : null);
        const textEl =
          activeTextId && !isFormatPainterActive && !isAnimationPainterActive
            ? activeLayer.elements.find(
                (item) =>
                  item.id === activeTextId &&
                  !item.hidden &&
                  !item.locked &&
                  (item.type === 'heading' ||
                    item.type === 'text' ||
                    item.type === 'callout' ||
                    item.type === 'button' ||
                    (item.type === 'shape' && !item.iconName))
              ) ?? null
            : null;
        if (!textEl) return null;
        const isEditingNow = editingTextId === textEl.id;
        const isRichType =
          textEl.type === 'heading' || textEl.type === 'text' || textEl.type === 'callout';
        const curSize = Math.round(
          textEl.fontSize ?? (textEl.type === 'heading' ? 28 : textEl.type === 'button' ? 15 : 16)
        );
        const curFontCss = resolveFontFamilyCss(textEl.fontFamily);
        const applyBoxTextColor = (hex: string) => {
          const selObj = window.getSelection();
          if (
            isEditingNow &&
            isRichType &&
            selObj &&
            !selObj.isCollapsed &&
            selObj.toString().length > 0
          ) {
            applyRichFormat(textEl.id, 'foreColor', hex);
            return;
          }
          const cleanedHtml = stripInlineColorFromRichHtml(
            isEditingNow && richEditorRef.current
              ? richEditorRef.current.innerHTML
              : textEl.richTextHtml
          );
          if (isEditingNow && richEditorRef.current && cleanedHtml !== undefined) {
            richEditorRef.current.innerHTML = cleanedHtml;
          }
          onUpdateElement(textEl.id, {
            textColor: hex,
            ...(cleanedHtml !== undefined ? { richTextHtml: cleanedHtml } : {}),
          });
        };
        const toggleBoxStyle = (
          cmd: 'bold' | 'italic' | 'underline',
          fallbackPatch: Partial<CanvasElement>,
          isActiveFlag: boolean
        ) => {
          const selObj = window.getSelection();
          if (
            isEditingNow &&
            isRichType &&
            selObj &&
            !selObj.isCollapsed &&
            selObj.toString().length > 0
          ) {
            applyRichFormat(textEl.id, cmd);
            return;
          }
          onUpdateElement(textEl.id, fallbackPatch);
          if (isEditingNow && isRichType && !isActiveFlag) {
            richEditorRef.current?.focus();
          }
        };

        return (
          <div
            data-testid="google-slides-text-toolbar"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => {
              const tag = (e.target as HTMLElement).tagName;
              if (tag !== 'INPUT' && tag !== 'SELECT') {
                e.preventDefault();
              }
            }}
            className="glass-ribbon border-b border-white/75 px-3 py-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-800 shrink-0 z-20"
          >
            <button
              type="button"
              onClick={() => setEditingTextId(isEditingNow ? null : textEl.id)}
              title={isEditingNow ? 'Selesai Mengedit Teks (Esc)' : 'Mulai Edit Isi Teks (Enter / Klik 2×)'}
              className={`px-2 py-1 rounded-md font-semibold flex items-center gap-1 transition-colors shrink-0 ${
                isEditingNow
                  ? 'bg-[#0078B8] text-white hover:bg-[#0369A1]'
                  : 'bg-sky-50 text-[#0078B8] border border-sky-200 hover:bg-sky-100'
              }`}
            >
              {isEditingNow ? <Check className="w-3 h-3" /> : <Pencil className="w-3 h-3" />}
              <span>{isEditingNow ? 'Selesai Edit' : 'Edit Teks'}</span>
            </button>

            <span className="h-4 w-px bg-slate-200" />

            {/* Font Family */}
            <select
              aria-label="Jenis Font Teks"
              title="Pilih Jenis Huruf (Font)"
              value={textEl.fontFamily ?? 'sans'}
              onChange={(e) => {
                onUpdateElement(textEl.id, { fontFamily: e.target.value as ElementFontFamily });
                if (isEditingNow) richEditorRef.current?.focus();
              }}
              style={{ fontFamily: curFontCss }}
              className="h-7 max-w-[148px] px-2 rounded border border-slate-300 bg-slate-50 hover:bg-white text-[11px] font-medium text-slate-800 focus:outline-none focus:border-[#0078B8] cursor-pointer"
            >
              {POPUP_FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id} style={{ fontFamily: f.css }}>
                  {f.label}
                </option>
              ))}
            </select>

            {/* Font Size Stepper + Direct Input */}
            <div className="flex items-center border border-slate-300 rounded bg-slate-50 overflow-hidden">
              <button
                type="button"
                onClick={() => onUpdateElement(textEl.id, { fontSize: Math.max(9, curSize - 2) })}
                title="Perkecil Ukuran Font (-2px)"
                className="px-1.5 h-7 hover:bg-slate-200/70 text-slate-700"
              >
                <Minus className="w-3 h-3" />
              </button>
              <input
                type="number"
                aria-label="Ukuran Font Teks"
                min={9}
                max={120}
                value={curSize}
                onChange={(e) =>
                  onUpdateElement(textEl.id, {
                    fontSize: Math.max(9, Math.min(120, Number(e.target.value) || 16)),
                  })
                }
                className="w-10 h-7 bg-white border-x border-slate-200 text-center text-[11px] font-mono font-semibold text-slate-800 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button
                type="button"
                onClick={() => onUpdateElement(textEl.id, { fontSize: Math.min(120, curSize + 2) })}
                title="Perbesar Ukuran Font (+2px)"
                className="px-1.5 h-7 hover:bg-slate-200/70 text-slate-700"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            <span className="h-4 w-px bg-slate-200" />

            {/* Bold / Italic / Underline */}
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() =>
                  toggleBoxStyle(
                    'bold',
                    { fontWeight: textEl.fontWeight === 'bold' ? 'normal' : 'bold' },
                    textEl.fontWeight === 'bold'
                  )
                }
                title="Tebal (Bold)"
                className={`p-1.5 rounded transition-colors ${
                  textEl.fontWeight === 'bold'
                    ? 'bg-sky-100 text-[#0078B8] font-bold'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  toggleBoxStyle(
                    'italic',
                    { fontStyle: textEl.fontStyle === 'italic' ? 'normal' : 'italic' },
                    textEl.fontStyle === 'italic'
                  )
                }
                title="Miring (Italic)"
                className={`p-1.5 rounded transition-colors ${
                  textEl.fontStyle === 'italic'
                    ? 'bg-sky-100 text-[#0078B8]'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  toggleBoxStyle(
                    'underline',
                    { textDecoration: textEl.textDecoration === 'underline' ? 'none' : 'underline' },
                    textEl.textDecoration === 'underline'
                  )
                }
                title="Garis Bawah (Underline)"
                className={`p-1.5 rounded transition-colors ${
                  textEl.textDecoration === 'underline'
                    ? 'bg-sky-100 text-[#0078B8]'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Underline className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="h-4 w-px bg-slate-200" />

            {/* Quick Text Colors + Custom Picker */}
            <div className="flex items-center gap-1">
              {['#0F172A', '#FFFFFF', '#0284C7', '#DC2626', '#059669', '#D97706'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => applyBoxTextColor(c)}
                  title={`Warna Teks ${c}`}
                  className={`w-4 h-4 rounded-full border transition-transform hover:scale-110 ${
                    (textEl.textColor || '').toUpperCase() === c
                      ? 'border-[#0078B8] ring-1 ring-[#0078B8]'
                      : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <label
                title="Pilih Warna Teks Kustom"
                className="w-6 h-6 rounded border border-slate-300 overflow-hidden cursor-pointer flex items-center justify-center bg-slate-50 hover:border-[#0078B8]"
              >
                <input
                  type="color"
                  aria-label="Warna teks kustom"
                  value={
                    textEl.textColor && /^#[0-9a-f]{6}$/i.test(textEl.textColor)
                      ? textEl.textColor
                      : '#0F172A'
                  }
                  onChange={(e) => applyBoxTextColor(e.target.value)}
                  className="w-7 h-7 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>

            <span className="h-4 w-px bg-slate-200" />

            {/* Horizontal Align */}
            <div className="flex items-center gap-0.5">
              {(
                [
                  ['left', AlignLeft, 'Rata Kiri'],
                  ['center', AlignCenter, 'Rata Tengah'],
                  ['right', AlignRight, 'Rata Kanan'],
                ] as const
              ).map(([al, IconComp, ttl]) => {
                const activeAlign =
                  (textEl.textAlign ??
                    (textEl.type === 'button' || textEl.type === 'shape' ? 'center' : 'left')) ===
                  al;
                return (
                  <button
                    key={al}
                    type="button"
                    onClick={() => onUpdateElement(textEl.id, { textAlign: al })}
                    title={ttl}
                    className={`p-1.5 rounded transition-colors ${
                      activeAlign
                        ? 'bg-sky-100 text-[#0078B8]'
                        : 'hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>

            {/* Vertical Align & Line Height for Text/Heading/Callout */}
            {isRichType && (
              <>
                <span className="h-4 w-px bg-slate-200" />
                <div className="hidden md:flex items-center gap-0.5 bg-slate-50 border border-slate-200 rounded px-1 py-0.5">
                  {(
                    [
                      ['top', 'Atas'],
                      ['middle', 'Tengah'],
                      ['bottom', 'Bawah'],
                    ] as const
                  ).map(([va, lbl]) => (
                    <button
                      key={va}
                      type="button"
                      onClick={() => onUpdateElement(textEl.id, { verticalAlign: va })}
                      title={`Perataan Vertikal: ${lbl}`}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                        (textEl.verticalAlign ?? 'top') === va
                          ? 'bg-[#0078B8] text-white'
                          : 'text-slate-600 hover:bg-slate-200/70'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <select
                  aria-label="Spasi Baris Teks"
                  title="Jarak Antar Baris (Line Spacing)"
                  value={String(textEl.lineHeight ?? 1.38)}
                  onChange={(e) =>
                    onUpdateElement(textEl.id, { lineHeight: Number(e.target.value) || 1.38 })
                  }
                  className="hidden lg:block h-7 px-1.5 rounded border border-slate-300 bg-slate-50 text-[10.5px] font-mono text-slate-700 cursor-pointer"
                >
                  <option value="1.1">Spasi 1.1</option>
                  <option value="1.25">Spasi 1.25</option>
                  <option value="1.38">Spasi 1.4</option>
                  <option value="1.6">Spasi 1.6</option>
                  <option value="2">Spasi 2.0</option>
                </select>
              </>
            )}

            <span className="hidden xl:inline text-[10px] text-slate-400 ml-auto">
              Ctrl+Klik untuk pilih beberapa objek · Klik teks terpilih untuk langsung ketik
            </span>
          </div>
        );
      })()}

      <div className="flex-1 flex min-w-0 min-h-0 overflow-hidden">
        {/* Fixed Viewport Shell (keeps floating controls & drag-drop overlay pinned while inner container scrolls smoothly in X & Y) */}
        <div className="flex-1 relative flex flex-col min-w-0 min-h-0 overflow-hidden">
          {/* Floating Quick Workspace Panel Toggles */}
          {!croppingImageId &&
            (onToggleLeftPanel || onToggleRightPanel || onToggleTimelineCollapsed) && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-2.5 right-3 z-30 flex items-center gap-0.5 rounded-xl glass-floating px-1.5 py-1 text-[10px] select-none"
            >
              {onToggleLeftPanel && (
                <button
                  type="button"
                  onClick={onToggleLeftPanel}
                  title={showLeftPanel ? 'Sembunyikan Panel Slide Kiri' : 'Tampilkan Panel Slide Kiri'}
                  aria-label={showLeftPanel ? 'Sembunyikan Panel Slide Kiri' : 'Tampilkan Panel Slide Kiri'}
                  className={`hidden md:flex items-center justify-center p-1 rounded transition-colors ${
                    showLeftPanel
                      ? 'bg-sky-100 text-[#0078B8]'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <PanelLeft className="w-3 h-3" />
                </button>
              )}
              {onToggleTimelineCollapsed && (
                <button
                  type="button"
                  onClick={onToggleTimelineCollapsed}
                  title={isTimelineCollapsed ? 'Perluas Timeline Bawah' : 'Perkecil Timeline Bawah agar kanvas lebih besar'}
                  aria-label={isTimelineCollapsed ? 'Perluas Timeline Bawah' : 'Perkecil Timeline Bawah'}
                  className={`flex items-center justify-center p-1 rounded transition-colors ${
                    !isTimelineCollapsed
                      ? 'bg-sky-100 text-[#0078B8]'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <PanelBottom className="w-3 h-3" />
                </button>
              )}
              {onToggleRightPanel && (
                <button
                  type="button"
                  data-testid="toggle-right-panel-btn"
                  onClick={onToggleRightPanel}
                  title={showRightPanel ? 'Sembunyikan Panel Properti Kanan' : 'Tampilkan Panel Properti Kanan'}
                  aria-label={showRightPanel ? 'Sembunyikan Panel Properti Kanan' : 'Tampilkan Panel Properti Kanan'}
                  className={`flex items-center justify-center p-1 rounded transition-colors ${
                    showRightPanel
                      ? 'bg-sky-100 text-[#0078B8]'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <PanelRight className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {/* Quick Floating Layer Switcher & Base-Guide ("Panduan Base") Bar — compact top-left */}
          {slide.layers.length > 1 && onSelectLayer && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-2.5 left-3 z-30 flex items-center gap-1.5 glass-floating rounded-xl px-2 py-1 text-[10px] max-w-[calc(100%-220px)]"
            >
              <Layers className="w-3 h-3 text-[#0284C7] shrink-0" />
              <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar">
                {slide.layers.map((layer) => {
                  const active = layer.id === activeLayer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => onSelectLayer(layer.id)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-medium whitespace-nowrap transition-all ${
                        active
                          ? 'bg-gradient-to-r from-[#0284C7] to-[#2563EB] text-white font-semibold shadow-xs'
                          : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                      }`}
                    >
                      {layer.name}
                    </button>
                  );
                })}
              </div>
              {onAddLayer && (
                <button
                  type="button"
                  onClick={onAddLayer}
                  title="Tambah Slide Layer Baru"
                  className="p-0.5 rounded text-slate-500 hover:text-[#0078B8] hover:bg-sky-50 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              )}
              {isOverlayLayer && (
                <>
                  <span className="h-3.5 w-px bg-slate-200 mx-0.5 shrink-0" />
                  <button
                    type="button"
                    onClick={() =>
                      setBaseGhostMode((prev) =>
                        prev === 'auto'
                          ? 'half'
                          : prev === 'half'
                          ? 'subtle'
                          : prev === 'subtle'
                          ? 'hidden'
                          : 'auto'
                      )
                    }
                    title="Ubah transparansi panduan Base Layer saat menyusun objek di Layer ini"
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-medium whitespace-nowrap shrink-0"
                  >
                    <Eye className="w-3 h-3 text-slate-500" />
                    <span>
                      Base:{' '}
                      {baseGhostMode === 'auto'
                        ? activeLayer.hideBaseLayer
                          ? 'Sembunyi'
                          : activeLayer.dimBaseLayer
                          ? 'Redup'
                          : 'Jelas'
                        : baseGhostMode === 'half'
                        ? '50%'
                        : baseGhostMode === 'subtle'
                        ? '20%'
                        : '0%'}
                    </span>
                  </button>
                </>
              )}
            </div>
          )}

          {isDraggingFileOver && (
            <div className="absolute inset-3 z-50 rounded-xl border-2 border-dashed border-[#0078B8] bg-sky-50/90 backdrop-blur-xs flex flex-col items-center justify-center text-[#0369A1] pointer-events-none">
              <ImageIcon className="w-9 h-9 mb-2" />
              <div className="text-sm font-bold">
                Lepaskan File Gambar, Audio, atau Video MP4 di Sini
              </div>
              <div className="text-xs text-sky-700 mt-0.5">
                PNG/JPG &amp; MP4 langsung masuk kanvas · MP3/WAV langsung terpasang sebagai audio slide
              </div>
            </div>
          )}


          {/* Scrollable 2D Canvas Viewport (uses margin:auto inside max-content flex wrapper so top/left edges NEVER clip on zoom!) */}
          <div
            ref={containerRef}
            data-testid="canvas-scroll-viewport"
            onPointerDown={(e) => {
              setContextMenu(null);
              if (e.button === 1 && containerRef.current) {
                e.preventDefault();
                setPanDrag({
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  startScrollLeft: containerRef.current.scrollLeft,
                  startScrollTop: containerRef.current.scrollTop,
                });
                return;
              }
              const isAdditiveMarquee = e.ctrlKey || e.metaKey || e.shiftKey;
              if (!isAdditiveMarquee) {
                onSelectElements([]);
              }
              setEditingTextId(null);
              setCroppingImageId(null);
              setCroppingVideoId(null);
              if (e.button === 0 && stageRef.current) {
                const rect = stageRef.current.getBoundingClientRect();
                const sx = Math.max(0, Math.min(STAGE_W, (e.clientX - rect.left) / scale));
                const sy = Math.max(0, Math.min(STAGE_H, (e.clientY - rect.top) / scale));
                const nextBox = {
                  startX: sx,
                  startY: sy,
                  currX: sx,
                  currY: sy,
                  additive: isAdditiveMarquee,
                  baseIds: isAdditiveMarquee ? selectedElementIds : undefined,
                };
                marqueeBoxRef.current = nextBox;
                setMarqueeBox(nextBox);
              }
            }}
            onDragOver={(e) => {
              if (!onDropFileToCanvas) return;
              if (e.dataTransfer.types.includes('Files')) {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'copy';
                if (!isDraggingFileOver) setIsDraggingFileOver(true);
              }
            }}
            onDragLeave={(e) => {
              if (e.currentTarget.contains(e.relatedTarget as Node)) return;
              setIsDraggingFileOver(false);
            }}
            onDrop={(e) => {
              setIsDraggingFileOver(false);
              if (!onDropFileToCanvas) return;
              const files = Array.from(e.dataTransfer.files || []);
              if (files.length === 0) return;
              e.preventDefault();
              let baseCoords = { x: 240, y: 120 };
              if (stageRef.current) {
                const rect = stageRef.current.getBoundingClientRect();
                baseCoords = {
                  x: Math.max(20, Math.min(STAGE_W - 220, Math.round((e.clientX - rect.left) / scale - 110))),
                  y: Math.max(20, Math.min(STAGE_H - 160, Math.round((e.clientY - rect.top) / scale - 80))),
                };
              }
              files.forEach((file, idx) => {
                onDropFileToCanvas(file, {
                  x: Math.min(STAGE_W - 140, baseCoords.x + idx * 24),
                  y: Math.min(STAGE_H - 120, baseCoords.y + idx * 24),
                });
              });
            }}
            className={`flex-1 relative min-w-0 min-h-0 ${
              zoomOverride === null ? 'overflow-hidden' : 'overflow-auto canvas-scrollbars'
            } ${panDrag ? 'cursor-grabbing select-none' : ''}`}
          >
            <div
              className="min-w-full min-h-full flex"
              style={{
                width: zoomOverride === null ? '100%' : 'max-content',
                height: zoomOverride === null ? '100%' : 'max-content',
                padding: '24px 24px 18px 24px',
              }}
            >
              {/* Scaled 16:9 Authoring Stage (scale on outer scaler so 3D transition transforms never conflict!) */}
              <div
                style={{
                  width: STAGE_W * scale,
                  height: STAGE_H * scale,
                }}
                className="relative shrink-0 m-auto"
              >
            <div
              style={{
                width: STAGE_W,
                height: STAGE_H,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
                perspective: '1400px',
              }}
              className="relative"
            >
              <div
                key={`${slide.id}-${animationKey}-stage`}
                ref={stageRef}
                data-testid="storyline-stage"
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenu(null);
                  contextMenuOpenedAtRef.current = performance.now();
                  const menuW = 224;
                  const menuH = 240;
                  const clampedX = Math.min(e.clientX, window.innerWidth - menuW - 12);
                  const clampedY = Math.min(e.clientY, window.innerHeight - menuH - 12);
                  setBlankContextMenu({
                    x: Math.max(8, clampedX),
                    y: Math.max(8, clampedY),
                  });
                }}
                style={{
                  width: STAGE_W,
                  height: STAGE_H,
                  background: slide.backgroundGradient || slide.backgroundColor || '#FFFFFF',
                }}
                className={`relative rounded-[4px] shadow-[0_24px_60px_-14px_rgba(15,23,42,0.20),0_4px_16px_rgba(15,23,42,0.06)] ring-1 ring-white/90 overflow-hidden ${slideTransitionClass}`}
              >
                {/* Optional Slide Background Image */}
                {safeSlideBgImage && (
                  <img
                    src={safeSlideBgImage}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0"
                  />
                )}

                {/* Optional Background Overlay (for readability over photos/images) */}
                {(slide.backgroundOverlayOpacity ?? 0) > 0 && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none z-0"
                    style={{
                      backgroundColor: slide.backgroundOverlayColor || '#0F172A',
                      opacity: Math.max(0, Math.min(0.85, slide.backgroundOverlayOpacity ?? 0)),
                    }}
                  />
                )}

                {/* Optional Subtle Background Pattern */}
                {(() => {
                  const bgRgb = parseCssColorToRgb(
                    slide.backgroundGradient || slide.backgroundColor
                  );
                  const isDarkBg = bgRgb ? getRelativeLuminance(bgRgb) < 0.36 : false;
                  const pat = getSlidePatternCss(slide.backgroundPattern, isDarkBg);
                  if (!pat) return null;
                  return (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none z-0"
                      style={pat}
                    />
                  );
                })()}

                {/* Executive Design Theme Graphic Decor Layer */}
                {(() => {
                  const decorUri = getSlideThemeDecorDataUri(
                    slide.themeDecor,
                    slide.themeDecorPrimary,
                    slide.themeDecorSecondary,
                    slide.themeDecorDark
                  );
                  if (!decorUri) return null;
                  return (
                    <img
                      src={decorUri}
                      alt=""
                      aria-hidden="true"
                      data-testid="slide-theme-decor"
                      className="absolute inset-0 w-full h-full object-fill pointer-events-none z-0 select-none"
                    />
                  );
                })()}

                {/* Slide Master Overlay (Logo, Footer, Slide Number, Accent Bar) */}
                {slideMaster?.enabled && !slide.excludeFromMaster && !(slideMaster.hideOnFirstSlide && slideIndex === 0) && (() => {
                  const bgRgb = parseCssColorToRgb(
                    slide.backgroundGradient || slide.backgroundColor
                  );
                  const isDarkBg = bgRgb ? getRelativeLuminance(bgRgb) < 0.36 : false;
                  const masterFg = slideMaster.textColor || (isDarkBg ? 'rgba(241,245,249,0.78)' : 'rgba(51,65,85,0.78)');
                  const safeLogo = sanitizeSafeImageSrc(slideMaster.logoSrc);
                  const logoPosClass =
                    slideMaster.logoPosition === 'top-left'
                      ? 'top-4 left-5'
                      : slideMaster.logoPosition === 'bottom-left'
                      ? 'bottom-5 left-5'
                      : slideMaster.logoPosition === 'bottom-right'
                      ? 'bottom-5 right-5'
                      : 'top-4 right-5';
                  return (
                    <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-[1]">
                      {slideMaster.headerBarEnabled && (
                        <div
                          className="absolute top-0 left-0 right-0 h-14 border-b"
                          style={{
                            backgroundColor:
                              slideMaster.headerBgColor ||
                              (isDarkBg ? 'rgba(15,23,42,0.52)' : 'rgba(255,255,255,0.78)'),
                            borderColor: isDarkBg
                              ? 'rgba(255,255,255,0.12)'
                              : 'rgba(15,23,42,0.08)',
                          }}
                        />
                      )}
                      {slideMaster.accentBarPosition !== 'none' && (
                        <div
                          className={`absolute left-0 right-0 h-1.5 ${
                            slideMaster.accentBarPosition === 'top' ? 'top-0' : 'bottom-0'
                          }`}
                          style={{ backgroundColor: slideMaster.accentBarColor || '#0078B8' }}
                        />
                      )}
                      {slideMaster.brandName && (
                        <div
                          style={{
                            color: masterFg,
                            fontFamily: resolveFontFamilyCss(slideMaster.headingFont),
                          }}
                          className={`absolute top-4 text-xs font-bold tracking-wide uppercase truncate max-w-[56%] ${
                            slideMaster.logoPosition === 'top-left'
                              ? 'right-6 text-right'
                              : 'left-6 text-left'
                          }`}
                        >
                          {slideMaster.brandName}
                        </div>
                      )}
                      {safeLogo && (() => {
                        const logoRect = resolveSlideMasterLogoRect(slideMaster);
                        return logoRect.isCustom ? (
                          <img
                            src={safeLogo}
                            alt=""
                            style={{
                              left: logoRect.x,
                              top: logoRect.y,
                              width: logoRect.width,
                              height: logoRect.height,
                            }}
                            className="absolute object-contain opacity-95"
                          />
                        ) : (
                          <img
                            src={safeLogo}
                            alt=""
                            style={{ height: Math.max(20, Math.min(180, slideMaster.logoHeight || 32)) }}
                            className={`absolute ${logoPosClass} max-w-[220px] object-contain opacity-95`}
                          />
                        );
                      })()}
                      {(slideMaster.footerText || slideMaster.showSlideNumber) && (
                        <div
                          style={{
                            color: masterFg,
                            fontFamily: resolveFontFamilyCss(slideMaster.bodyFont),
                          }}
                          className="absolute bottom-2.5 left-6 right-6 flex items-center justify-between text-[11px] font-medium"
                        >
                          <span className="truncate max-w-[70%]">{slideMaster.footerText}</span>
                          {slideMaster.showSlideNumber && (
                            <span className="font-mono tabular-nums font-semibold">
                              {slideIndex + 1} / {totalSlides}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Base Layer (ghost/onion-skin guide while editing an overlay layer) */}
                {isOverlayLayer && (() => {
                  const effectiveHidden =
                    baseGhostMode === 'hidden' ||
                    (baseGhostMode === 'auto' && Boolean(activeLayer.hideBaseLayer));
                  if (effectiveHidden) return null;
                  const ghostOpacityClass =
                    baseGhostMode === 'half'
                      ? 'opacity-50'
                      : baseGhostMode === 'subtle'
                      ? 'opacity-20'
                      : activeLayer.dimBaseLayer
                      ? 'opacity-35'
                      : 'opacity-65';
                  return (
                    <div className={`${ghostOpacityClass} pointer-events-none transition-opacity`}>
                      {baseLayer.elements
                        .filter((el) => !(slide.quiz && isLegacyQuizHeaderElement(el)))
                        .map((el) => renderElementNode(el, false))}
                    </div>
                  );
                })()}

                {/* Optional Overlay Layer Backdrop Dim / Frosted Blur (Glassmorphism / Carousel / Lightbox) */}
                {isOverlayLayer &&
                  (activeLayer.backdropBlurPx ||
                    activeLayer.templateType === 'lightbox-media' ||
                    activeLayer.templateType === 'carousel-card' ||
                    activeLayer.templateType === 'glass-card') && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none z-10"
                      style={{
                        backgroundColor:
                          activeLayer.templateType === 'lightbox-media'
                            ? 'rgba(15, 23, 42, 0.72)'
                            : activeLayer.templateType === 'glass-card'
                            ? 'rgba(15, 23, 42, 0.14)'
                            : activeLayer.dimBaseLayer
                            ? 'rgba(15, 23, 42, 0.45)'
                            : 'transparent',
                        backdropFilter: activeLayer.backdropBlurPx
                          ? `blur(${activeLayer.backdropBlurPx}px)`
                          : undefined,
                        WebkitBackdropFilter: activeLayer.backdropBlurPx
                          ? `blur(${activeLayer.backdropBlurPx}px)`
                          : undefined,
                      }}
                    />
                  )}

                {/* Active Editable Layer (uses 60fps transient rAF patches while dragging) */}
                {renderedActiveElements
                  .filter((el) => !(slide.quiz && !isOverlayLayer && isLegacyQuizHeaderElement(el)))
                  .map((el) => renderElementNode(el, true))}

                {/* Interactive Built-In Layer Templates: Kartu Bertahap (Mini Carousel) & Lightbox Media */}
                {isOverlayLayer && activeLayer.carouselConfig && (
                  <div className="absolute inset-0 z-25 pointer-events-none">
                    <CarouselLayerOverlay
                      config={activeLayer.carouselConfig}
                      studioMode
                      onClose={() => onSelectLayer?.(baseLayer.id)}
                    />
                  </div>
                )}
                {isOverlayLayer && activeLayer.lightboxConfig && (
                  <div className="absolute inset-0 z-25 pointer-events-none">
                    <LightboxMediaOverlay
                      config={activeLayer.lightboxConfig}
                      studioMode
                      onClose={() => onSelectLayer?.(baseLayer.id)}
                    />
                  </div>
                )}

                {/* Subtle Editor Guide Preview for Automatic Layer Close Button (✕) */}
                {isOverlayLayer &&
                  activeLayer.showCloseButton &&
                  !activeLayer.carouselConfig &&
                  !activeLayer.lightboxConfig && (
                    <div
                      aria-hidden="true"
                      title="Tombol Tutup (✕) otomatis akan muncul di sini saat diputar"
                      className="absolute top-3 right-3 z-35 w-8 h-8 rounded-full bg-slate-900/75 text-white border border-white/30 flex items-center justify-center pointer-events-none shadow-md"
                    >
                      <X className="w-4 h-4" />
                    </div>
                  )}

                {/* Marquee Rubber-Band Selection Box */}
                {marqueeBox &&
                  isValidMarqueeDrag(
                    marqueeBox.startX,
                    marqueeBox.startY,
                    marqueeBox.currX,
                    marqueeBox.currY,
                    10
                  ) && (
                    <div
                      aria-hidden="true"
                      data-testid="marquee-selection-box"
                      style={{
                        left: Math.min(marqueeBox.startX, marqueeBox.currX),
                        top: Math.min(marqueeBox.startY, marqueeBox.currY),
                        width: Math.abs(marqueeBox.currX - marqueeBox.startX),
                        height: Math.abs(marqueeBox.currY - marqueeBox.startY),
                      }}
                      className="absolute border-2 border-[#0078B8] bg-sky-400/15 rounded-[2px] pointer-events-none z-45"
                    />
                  )}

                {/* Smart Guides Overlay (Alignment Lines, Equal-Size Dimension Brackets & Equal-Gap Guides) */}
                {activeGuides.map((g, idx) =>
                  g.orientation === 'vertical' ? (
                    <div
                      key={`vg-${idx}`}
                      data-testid="smart-guide-line"
                      aria-hidden="true"
                      style={{
                        left: g.position,
                        top: g.isStageCenter ? 0 : Math.max(0, (g.start ?? 0) - 8),
                        height: g.isStageCenter
                          ? STAGE_H
                          : Math.min(STAGE_H, (g.end ?? STAGE_H) - (g.start ?? 0) + 16),
                      }}
                      className={`absolute w-px pointer-events-none z-45 ${
                        g.isStageCenter
                          ? 'border-l border-dashed border-sky-500'
                          : 'bg-rose-500 shadow-[0_0_2px_rgba(225,29,72,0.5)]'
                      }`}
                    />
                  ) : (
                    <div
                      key={`hg-${idx}`}
                      data-testid="smart-guide-line"
                      aria-hidden="true"
                      style={{
                        top: g.position,
                        left: g.isStageCenter ? 0 : Math.max(0, (g.start ?? 0) - 8),
                        width: g.isStageCenter
                          ? STAGE_W
                          : Math.min(STAGE_W, (g.end ?? STAGE_W) - (g.start ?? 0) + 16),
                      }}
                      className={`absolute h-px pointer-events-none z-45 ${
                        g.isStageCenter
                          ? 'border-t border-dashed border-sky-500'
                          : 'bg-rose-500 shadow-[0_0_2px_rgba(225,29,72,0.5)]'
                      }`}
                    />
                  )
                )}

                {/* Equal Width / Equal Height Guides (Google Slides style dimension brackets) */}
                {activeSameSizeGuides.map((sg, sIdx) =>
                  sg.axis === 'width'
                    ? sg.rects.map((r, rIdx) => (
                        <div
                          key={`sw-${sIdx}-${rIdx}`}
                          data-testid="same-size-guide-width"
                          aria-hidden="true"
                          style={{
                            left: r.x,
                            top: Math.min(STAGE_H - 16, r.y + r.height + 6),
                            width: r.width,
                          }}
                          className="absolute h-3 flex items-center pointer-events-none z-50"
                        >
                          <div className="w-[1.5px] h-2.5 bg-[#0284C7] shrink-0" />
                          <div className="flex-1 h-[1.5px] bg-[#0284C7] relative flex items-center justify-center">
                            <span className="px-1 py-0 rounded bg-[#0284C7] text-white text-[9px] font-mono font-bold leading-tight shadow-xs whitespace-nowrap">
                              ↔ {sg.value}
                            </span>
                          </div>
                          <div className="w-[1.5px] h-2.5 bg-[#0284C7] shrink-0" />
                        </div>
                      ))
                    : sg.rects.map((r, rIdx) => (
                        <div
                          key={`sh-${sIdx}-${rIdx}`}
                          data-testid="same-size-guide-height"
                          aria-hidden="true"
                          style={{
                            left: Math.min(STAGE_W - 36, r.x + r.width + 6),
                            top: r.y,
                            height: r.height,
                          }}
                          className="absolute w-3 flex flex-col items-center pointer-events-none z-50"
                        >
                          <div className="h-[1.5px] w-2.5 bg-[#0284C7] shrink-0" />
                          <div className="flex-1 w-[1.5px] bg-[#0284C7] relative flex items-center justify-center">
                            <span className="px-1 py-0 rounded bg-[#0284C7] text-white text-[9px] font-mono font-bold leading-tight shadow-xs whitespace-nowrap">
                              ↕ {sg.value}
                            </span>
                          </div>
                          <div className="h-[1.5px] w-2.5 bg-[#0284C7] shrink-0" />
                        </div>
                      ))
                )}

                {/* Equal Spacing (Distribution) Guides while dragging */}
                {activeEqualGapGuides.map((eg, eIdx) =>
                  eg.axis === 'horizontal'
                    ? eg.segments.map((seg, segIdx) => (
                        <div
                          key={`egh-${eIdx}-${segIdx}`}
                          data-testid="equal-gap-guide"
                          aria-hidden="true"
                          style={{
                            left: seg.from,
                            top: seg.crossPos - 6,
                            width: Math.max(4, seg.to - seg.from),
                          }}
                          className="absolute h-3 flex items-center pointer-events-none z-50"
                        >
                          <div className="w-[1.5px] h-2.5 bg-rose-500 shrink-0" />
                          <div className="flex-1 h-[1.5px] bg-rose-500 relative flex items-center justify-center">
                            <span className="px-1 rounded bg-rose-500 text-white text-[9px] font-mono font-bold leading-tight shadow-xs whitespace-nowrap">
                              {eg.gap}
                            </span>
                          </div>
                          <div className="w-[1.5px] h-2.5 bg-rose-500 shrink-0" />
                        </div>
                      ))
                    : eg.segments.map((seg, segIdx) => (
                        <div
                          key={`egv-${eIdx}-${segIdx}`}
                          data-testid="equal-gap-guide"
                          aria-hidden="true"
                          style={{
                            left: seg.crossPos - 6,
                            top: seg.from,
                            height: Math.max(4, seg.to - seg.from),
                          }}
                          className="absolute w-3 flex flex-col items-center pointer-events-none z-50"
                        >
                          <div className="h-[1.5px] w-2.5 bg-rose-500 shrink-0" />
                          <div className="flex-1 w-[1.5px] bg-rose-500 relative flex items-center justify-center">
                            <span className="px-1 rounded bg-rose-500 text-white text-[9px] font-mono font-bold leading-tight shadow-xs whitespace-nowrap">
                              {eg.gap}
                            </span>
                          </div>
                          <div className="h-[1.5px] w-2.5 bg-rose-500 shrink-0" />
                        </div>
                      ))
                )}

                {/* Interactive Quiz / Polling Block Visual Representation (Full-Frame Duo-Tone Executive) */}
                {slide.quiz && !isOverlayLayer && (() => {
                  const qt: QuizVisualTheme = quizTheme ?? {
                    isDarkSurface: false,
                    isDarkCard: true,
                    accentColor: '#0284C7',
                    accentSecondary: '#14B8A6',
                    accentLip: '#0369A1',
                    accentText: '#FFFFFF',
                    secondaryColor: '#14B8A6',
                    secondaryLip: '#0F766E',
                    secondaryText: '#FFFFFF',
                    primaryTone: {
                      solid: '#0284C7',
                      lip: '#0369A1',
                      onSolid: '#FFFFFF',
                      softBg: '#132238',
                      softBorder: '#1E4E75',
                      softText: '#7DD3FC',
                    },
                    secondaryTone: {
                      solid: '#14B8A6',
                      lip: '#0F766E',
                      onSolid: '#FFFFFF',
                      softBg: '#11292B',
                      softBorder: '#1E5B58',
                      softText: '#5EEAD4',
                    },
                    headerGradient: 'linear-gradient(118deg, #0B3A5E 0%, #026AA2 56%, #0F6B64 100%)',
                    headerText: '#FFFFFF',
                    headerMutedText: 'rgba(255,255,255,0.84)',
                    headerStatBg: 'rgba(255,255,255,0.13)',
                    headerStatBorder: 'rgba(255,255,255,0.22)',
                    ctaGradient: 'linear-gradient(135deg, #0284C7 0%, #14B8A6 100%)',
                    footerBg: '#0B1120',
                    cardBg: '#111827',
                    bannerBg: '#0B1120',
                    cardBorder: '#1F2937',
                    cardText: '#F8FAFC',
                    mutedText: '#94A3B8',
                    optionBg: '#1E293B',
                    optionBorder: '#334155',
                    optionLip: '#0B1120',
                    optionText: '#F8FAFC',
                    optionSelectedBg: '#0284C7',
                    optionSelectedBorder: '#0284C7',
                    optionSelectedText: '#FFFFFF',
                    badgeBg: '#132238',
                    badgeText: '#7DD3FC',
                    inputBg: '#1E293B',
                    inputBorder: '#475569',
                    pollTrackBg: '#334155',
                    topBarGradient: 'linear-gradient(90deg, #0284C7 0%, #14B8A6 100%)',
                    tileAccents: ['#0284C7', '#14B8A6', '#14B8A6', '#0284C7', '#0284C7', '#14B8A6'],
                    sourceLabel: 'Tema Desain Materi',
                  };
                  const q = slide.quiz;
                  const meta = getQuizTypeMeta(q.quizType);
                  const isPoll = q.quizType === 'poll';

                  if (isPoll) {
                    const previewRows = buildPreviewPollRows(q.options);
                    return (
                      <div
                        data-testid="canvas-quiz-card"
                        onPointerDown={(e) => e.stopPropagation()}
                        className="absolute inset-x-[38px] top-[38px] bottom-[30px] flex flex-col justify-center z-20"
                      >
                        <PollResultsCard
                          title={q.question || 'HASIL POLLING'}
                          subtitle={q.instruction}
                          rows={previewRows}
                          isPreviewSample
                          compact={q.options.length > 5}
                          accentColor={qt.accentColor}
                          secondaryColor={qt.secondaryColor}
                          isDark={qt.isDarkCard}
                          className="max-h-full"
                          headerRight={
                            <div className="flex items-center gap-1.5">
                              {onOpenQuizForm && (
                                <button
                                  type="button"
                                  onClick={onOpenQuizForm}
                                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-slate-200/90 hover:bg-slate-50 text-slate-800 text-[11px] font-bold shadow-xs transition-colors"
                                >
                                  <SlidersHorizontal className="w-3.5 h-3.5 text-sky-600" />
                                  <span>Edit Polling</span>
                                </button>
                              )}
                              {onDeleteQuiz && (
                                <button
                                  type="button"
                                  onClick={onDeleteQuiz}
                                  title="Hapus polling dari slide ini"
                                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/95 border border-rose-200 hover:bg-rose-50 text-rose-600 text-[11px] font-semibold shadow-xs transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Hapus</span>
                                </button>
                              )}
                            </div>
                          }
                        />
                      </div>
                    );
                  }

                  return (
                    <div
                      data-testid="canvas-quiz-card"
                      onPointerDown={(e) => e.stopPropagation()}
                      style={{
                        background: qt.glassCardBg ?? qt.cardBg,
                        borderColor: qt.glassCardBorder ?? qt.cardBorder,
                        color: qt.cardText,
                        fontFamily: qt.bodyFontCss,
                        boxShadow: qt.isDarkCard
                          ? '0 28px 60px -12px rgba(0, 0, 0, 0.50), inset 0 1px 0 rgba(255,255,255,0.08)'
                          : '0 24px 56px -14px rgba(15, 23, 42, 0.15), 0 4px 16px rgba(15, 23, 42, 0.05), inset 0 1px 0 rgba(255,255,255,0.9)',
                      }}
                      className="absolute inset-x-[34px] top-[30px] bottom-[26px] flex flex-col border rounded-[24px] overflow-hidden backdrop-blur-2xl z-20"
                    >
                      {/* Top Luminous Hairline Accent */}
                      <div style={{ background: qt.topBarGradient }} className="h-[3px] w-full shrink-0" />
                      {/* Airy Frosted Editorial Header */}
                      <div
                        style={{
                          background: qt.editorialHeaderBg,
                          borderBottomColor: qt.editorialHeaderBorder ?? qt.cardBorder,
                        }}
                        className="shrink-0 px-7 py-5 border-b flex items-center justify-between gap-4 relative overflow-hidden"
                      >
                        <div className="min-w-0 flex-1 relative z-10">
                          <div
                            style={{ color: qt.editorialHeaderMuted ?? qt.mutedText }}
                            className="flex items-center gap-2 mb-1.5 text-[11px] font-semibold tracking-wide"
                          >
                            <span
                              style={{ color: qt.accentColor }}
                              className="font-extrabold uppercase tracking-[0.12em]"
                            >
                              {meta.badge}
                            </span>
                            <span aria-hidden="true" className="opacity-45">·</span>
                            <span>
                              {isPoll
                                ? q.pollAllowMultiple
                                  ? 'Multi-Pilihan'
                                  : 'Satu Pilihan'
                                : `${q.points} poin · Maks ${q.attemptsAllowed} percobaan`}
                            </span>
                          </div>
                          <h2
                            style={{
                              color: qt.editorialHeaderText ?? qt.cardText,
                              fontFamily: qt.headingFontCss,
                              textWrap: 'balance',
                            }}
                            className="font-bold text-[20px] leading-[1.3] tracking-[-0.02em]"
                          >
                            {q.question}
                          </h2>
                          {q.instruction && (
                            <p
                              style={{ color: qt.editorialHeaderMuted ?? qt.mutedText }}
                              className="text-xs mt-1.5 font-medium"
                            >
                              {q.instruction}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0 relative z-10">
                          {onOpenQuizForm && (
                            <button
                              type="button"
                              onClick={onOpenQuizForm}
                              style={{
                                backgroundColor: qt.isDarkCard ? 'rgba(255,255,255,0.12)' : '#FFFFFF',
                                borderColor: qt.glassStatBorder ?? qt.cardBorder,
                                color: qt.isDarkCard ? '#F8FAFC' : '#0F172A',
                              }}
                              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 hover:brightness-95 transition-all shadow-2xs"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: qt.accentColor }} />
                              <span>{isPoll ? 'Edit Polling' : 'Edit Soal'}</span>
                            </button>
                          )}
                          {onDeleteQuiz && (
                            <button
                              type="button"
                              onClick={onDeleteQuiz}
                              title="Hapus kuis/polling dari slide ini"
                              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                                qt.isDarkCard
                                  ? 'bg-rose-950/45 border-rose-500/35 text-rose-200 hover:bg-rose-600/80'
                                  : 'bg-white/90 border-rose-200 text-rose-600 hover:bg-rose-50'
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Middle Workspace — Vertically Balanced */}
                      <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 flex flex-col justify-center">
                        {q.quizType === 'drag-drop' ? (
                          <div className="space-y-2.5">
                            <div className="grid grid-cols-[1fr_auto_1fr] gap-3 text-[11px] font-bold uppercase tracking-wider px-1">
                              <span style={{ color: qt.primaryTone.softText }}>Kartu Jawaban</span>
                              <span />
                              <span style={{ color: qt.secondaryTone.softText }}>Zona Target</span>
                            </div>
                            {q.options.map((opt, idx) => (
                              <div key={opt.id} className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center">
                                <div
                                  style={{
                                    backgroundColor: qt.optionBg,
                                    borderColor: qt.optionBorder,
                                    color: qt.optionText,
                                  }}
                                  className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5"
                                >
                                  <span
                                    style={{
                                      backgroundColor: qt.primaryTone.solid,
                                      color: qt.primaryTone.onSolid,
                                    }}
                                    className="w-6 h-6 rounded-md font-mono text-[11px] font-bold flex items-center justify-center shrink-0"
                                  >
                                    {String(idx + 1).padStart(2, '0')}
                                  </span>
                                  <span className="truncate">{opt.text}</span>
                                </div>
                                <span style={{ color: qt.mutedText }} className="font-bold text-sm select-none">
                                  →
                                </span>
                                <div
                                  style={{
                                    backgroundColor: qt.bannerBg,
                                    borderColor: qt.optionBorder,
                                    color: qt.cardText,
                                  }}
                                  className="px-3.5 py-2.5 rounded-xl border border-dashed text-xs font-semibold flex items-center gap-2"
                                >
                                  <span
                                    style={{
                                      backgroundColor: qt.secondaryTone.solid,
                                      color: qt.secondaryTone.onSolid,
                                    }}
                                    className="px-1.5 py-0.5 rounded font-mono font-bold text-[10px] shrink-0"
                                  >
                                    #{idx + 1}
                                  </span>
                                  <span className="truncate">
                                    {opt.dropZone || opt.matchTarget || '(Target belum diisi)'}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : q.quizType === 'matching' ? (
                          <div className="space-y-2.5">
                            {q.options.map((opt, idx) => (
                              <div key={opt.id} className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center">
                                <div
                                  style={{
                                    backgroundColor: qt.optionBg,
                                    borderColor: qt.optionBorder,
                                    color: qt.optionText,
                                  }}
                                  className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5"
                                >
                                  <span
                                    style={{
                                      backgroundColor: qt.primaryTone.solid,
                                      color: qt.primaryTone.onSolid,
                                    }}
                                    className="w-6 h-6 rounded-md font-mono text-[11px] font-bold flex items-center justify-center shrink-0"
                                  >
                                    {String(idx + 1).padStart(2, '0')}
                                  </span>
                                  <span className="truncate">{opt.text}</span>
                                </div>
                                <span style={{ color: qt.secondaryTone.softText }} className="font-bold text-sm">
                                  →
                                </span>
                                <div
                                  style={{
                                    backgroundColor: qt.bannerBg,
                                    borderColor: qt.optionBorder,
                                    color: qt.cardText,
                                  }}
                                  className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold truncate"
                                >
                                  {opt.matchTarget || '(Pasangan belum diisi)'}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : q.quizType === 'sequence' ? (
                          <div className="space-y-2.5">
                            {q.options.map((opt, idx) => (
                              <div
                                key={opt.id}
                                style={{
                                  backgroundColor: qt.optionBg,
                                  borderColor: qt.optionBorder,
                                  borderBottomColor: qt.optionLip,
                                  color: qt.optionText,
                                }}
                                className="px-4 py-3 rounded-xl border border-b-[3px] text-sm font-semibold flex items-center gap-3"
                              >
                                <span
                                  style={{
                                    backgroundColor: qt.primaryTone.solid,
                                    color: qt.primaryTone.onSolid,
                                  }}
                                  className="w-7 h-7 rounded-lg font-mono text-xs font-extrabold flex items-center justify-center shrink-0"
                                >
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span className="flex-1 truncate">{opt.text}</span>
                                <span
                                  style={{ color: qt.mutedText }}
                                  className="text-[11px] font-mono font-bold shrink-0"
                                >
                                  Langkah {idx + 1}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : q.quizType === 'fill-blank' ? (
                          <div
                            style={{
                              backgroundColor: qt.bannerBg,
                              borderColor: qt.cardBorder,
                              color: qt.cardText,
                            }}
                            className="p-6 rounded-2xl border text-sm flex items-center justify-between gap-4"
                          >
                            <span style={{ color: qt.mutedText }} className="font-semibold">
                              Kata kunci jawaban diterima:
                            </span>
                            <span
                              style={{
                                backgroundColor: qt.secondaryTone.solid,
                                color: qt.secondaryTone.onSolid,
                              }}
                              className="px-4 py-2 rounded-xl font-mono font-bold text-sm"
                            >
                              {q.acceptedAnswer || '(belum diatur)'}
                            </span>
                          </div>
                        ) : q.quizType === 'numeric-scale' ? (() => {
                          const sMin = q.scaleMin ?? 1;
                          const sMax = q.scaleMax ?? 5;
                          const sStep = Math.max(1, q.scaleStep ?? 1);
                          const cMin = q.correctNumberMin ?? sMin;
                          const cMax = q.correctNumberMax ?? cMin;
                          const steps: number[] = [];
                          for (let v = sMin; v <= sMax && steps.length < 12; v += sStep) {
                            steps.push(v);
                          }
                          return (
                            <div className="space-y-4">
                              <div className="flex flex-wrap gap-3">
                                {steps.map((val) => {
                                  const inKey = val >= Math.min(cMin, cMax) && val <= Math.max(cMin, cMax);
                                  return (
                                    <div
                                      key={val}
                                      style={{
                                        backgroundColor: inKey
                                          ? qt.secondaryTone.solid
                                          : qt.optionBg,
                                        borderColor: inKey
                                          ? qt.secondaryTone.solid
                                          : qt.optionBorder,
                                        borderBottomColor: inKey
                                          ? qt.secondaryTone.lip
                                          : qt.optionLip,
                                        color: inKey
                                          ? qt.secondaryTone.onSolid
                                          : qt.optionText,
                                      }}
                                      className="flex-1 min-w-[54px] h-20 px-3 rounded-2xl border border-b-[4px] font-mono font-extrabold text-xl tabular-nums flex items-center justify-center"
                                    >
                                      {val}
                                    </div>
                                  );
                                })}
                              </div>
                              <div className="flex items-center justify-between text-xs font-semibold">
                                <span style={{ color: qt.primaryTone.softText }}>
                                  {q.scaleMinLabel || `Min: ${sMin}`}
                                </span>
                                <span style={{ color: qt.cardText }} className="font-bold tabular-nums">
                                  Rentang Kunci: {Math.min(cMin, cMax)} – {Math.max(cMin, cMax)}
                                </span>
                                <span style={{ color: qt.primaryTone.softText }}>
                                  {q.scaleMaxLabel || `Maks: ${sMax}`}
                                </span>
                              </div>
                            </div>
                          );
                        })() : q.quizType === 'true-false' ? (
                          <div className="grid grid-cols-2 gap-4 h-full max-h-[240px]">
                            {q.options.map((opt, idx) => {
                              const isPositive = idx === 0;
                              return (
                                <div
                                  key={opt.id}
                                  style={{
                                    backgroundColor: opt.isCorrect
                                      ? qt.secondaryTone.solid
                                      : qt.optionBg,
                                    borderColor: opt.isCorrect
                                      ? qt.secondaryTone.solid
                                      : qt.optionBorder,
                                    borderBottomColor: opt.isCorrect
                                      ? qt.secondaryTone.lip
                                      : qt.optionLip,
                                    color: opt.isCorrect
                                      ? qt.secondaryTone.onSolid
                                      : qt.optionText,
                                  }}
                                  className="h-full px-6 py-6 rounded-2xl border border-b-[4px] flex flex-col items-center justify-center gap-3"
                                >
                                  <span
                                    style={{
                                      backgroundColor: opt.isCorrect
                                        ? 'rgba(255,255,255,0.22)'
                                        : qt.primaryTone.solid,
                                      color: opt.isCorrect
                                        ? qt.secondaryTone.onSolid
                                        : qt.primaryTone.onSolid,
                                    }}
                                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-extrabold"
                                  >
                                    {isPositive ? '✓' : '✕'}
                                  </span>
                                  <span className="font-display font-bold text-lg">{opt.text}</span>
                                  {opt.isCorrect && (
                                    <span
                                      style={{
                                        backgroundColor: 'rgba(255,255,255,0.22)',
                                        color: qt.secondaryTone.onSolid,
                                      }}
                                      className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider"
                                    >
                                      Jawaban Kunci
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : q.quizType === 'poll' ? (
                          /* Clean Frosted Pre-Vote Polling Preview */
                          <div className="grid grid-cols-2 gap-3.5 h-full max-h-[260px]">
                            {q.options.map((opt, idx) => {
                              const tileAccent =
                                qt.tileAccents?.[idx % (qt.tileAccents.length || 1)] ??
                                qt.accentColor;
                              return (
                                <div
                                  key={opt.id}
                                  style={{
                                    backgroundColor: qt.optionBg,
                                    borderColor: qt.optionBorder,
                                    color: qt.optionText,
                                    boxShadow: qt.isDarkCard
                                      ? '0 2px 10px rgba(0,0,0,0.22)'
                                      : '0 2px 10px rgba(15,23,42,0.04)',
                                  }}
                                  className="px-4 py-4 rounded-2xl border-[1.5px] flex items-center gap-3.5 min-h-[82px]"
                                >
                                  <span
                                    style={{
                                      backgroundColor: qt.isDarkCard
                                        ? `${tileAccent}28`
                                        : `${tileAccent}16`,
                                      color: tileAccent,
                                      borderColor: `${tileAccent}35`,
                                    }}
                                    className="w-10 h-10 rounded-xl border text-[13px] font-extrabold flex items-center justify-center shrink-0"
                                  >
                                    {String.fromCharCode(65 + idx)}
                                  </span>
                                  <span className="font-semibold text-sm leading-snug">
                                    {opt.text}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          /* Luminous Floating Editorial Option Cards with Clean Answer Key Highlight */
                          <div className="grid grid-cols-2 gap-3.5 h-full max-h-[268px]">
                            {q.options.map((opt, idx) => {
                              const tileAccent =
                                qt.tileAccents?.[idx % (qt.tileAccents.length || 1)] ??
                                qt.accentColor;
                              return (
                                <div
                                  key={opt.id}
                                  style={{
                                    backgroundColor: opt.isCorrect
                                      ? qt.optionSelectedBg ?? qt.primaryTone.softBg
                                      : qt.optionBg,
                                    borderColor: opt.isCorrect
                                      ? qt.accentColor
                                      : qt.optionBorder,
                                    color: qt.optionText,
                                    boxShadow: opt.isCorrect
                                      ? qt.optionSelectedRing ?? `0 0 0 3px ${qt.accentColor}22`
                                      : qt.isDarkCard
                                      ? '0 2px 10px rgba(0,0,0,0.22)'
                                      : '0 2px 10px rgba(15,23,42,0.04)',
                                  }}
                                  className="px-4 py-3.5 rounded-2xl border-[1.5px] text-[14px] font-semibold flex items-center justify-between gap-3"
                                >
                                  <span className="flex items-center gap-3.5 min-w-0">
                                    <span
                                      style={{
                                        backgroundColor: opt.isCorrect
                                          ? qt.accentColor
                                          : qt.isDarkCard
                                          ? `${tileAccent}28`
                                          : `${tileAccent}16`,
                                        color: opt.isCorrect ? '#FFFFFF' : tileAccent,
                                        borderColor: opt.isCorrect
                                          ? 'transparent'
                                          : `${tileAccent}35`,
                                      }}
                                      className="w-10 h-10 rounded-xl border text-[13px] font-extrabold flex items-center justify-center shrink-0"
                                    >
                                      {q.quizType === 'multi-select' && opt.isCorrect
                                        ? '✓'
                                        : String.fromCharCode(65 + idx)}
                                    </span>
                                    <span className="leading-snug">{opt.text}</span>
                                  </span>
                                  {opt.isCorrect ? (
                                    <span
                                      style={{ color: qt.accentColor }}
                                      className="text-[11px] font-extrabold tracking-wide shrink-0"
                                    >
                                      ✓ Kunci
                                    </span>
                                  ) : (
                                    <span
                                      style={{ borderColor: qt.optionBorder }}
                                      className="w-5 h-5 rounded-full border-2 shrink-0 opacity-65"
                                    />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Anchored Translucent Bottom Bar in Editor Preview */}
                      <div
                        style={{
                          backgroundColor: qt.glassFooterBg ?? qt.footerBg,
                          borderTopColor: qt.editorialHeaderBorder ?? qt.cardBorder,
                        }}
                        className="shrink-0 px-7 py-3.5 border-t backdrop-blur-md flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2 text-xs font-medium" style={{ color: qt.mutedText }}>
                          <span className="inline-flex items-center gap-1">
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-xs"
                              style={{ backgroundColor: qt.accentColor }}
                              title="Warna Tema & Opsi"
                            />
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-xs"
                              style={{ backgroundColor: qt.secondaryColor }}
                              title="Warna Pilihan Aktif"
                            />
                          </span>
                          <span>
                            {isPoll
                              ? 'Hasil suara & persentase muncul setelah peserta mengirim suara'
                              : `Gaya kuis selaras dengan ${qt.sourceLabel} · Klik Edit Soal untuk ubah konten`}
                          </span>
                        </div>
                        <span
                          style={{ background: qt.ctaGradient, color: '#FFFFFF' }}
                          className="px-4 py-1.5 rounded-lg text-xs font-bold opacity-90 select-none"
                        >
                          {isPoll ? 'Kirim Suara →' : 'Kirim Jawaban →'}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* Live Broadcast-Grade Closed Captions (CC) Preview during Timeline Playback */}
                {isPlayingTimeline &&
                  (() => {
                    const previewAudio =
                      activeLayer.kind !== 'base' && activeLayer.audio?.captions?.length
                        ? activeLayer.audio
                        : slide.audio;
                    if (!previewAudio?.captions || previewAudio.captions.length === 0) return null;
                    const rawActiveCue = getActiveCaptionCue(previewAudio.captions, playheadTime);
                    if (!rawActiveCue) return null;
                    const activeCue = getSingleLineCaptionWindow(rawActiveCue, playheadTime, 54, 9);
                    const animStyle = previewAudio.captionAnimation ?? 'karaoke-pop';
                    const visualStyleClass = resolveCaptionVisualStyleClass(previewAudio.captionStyle);
                    const words = activeCue.text.trim().split(/\s+/).filter(Boolean);
                    const activeWordIdx =
                      animStyle === 'karaoke-pop'
                        ? computeKaraokeWordIndex(activeCue, playheadTime)
                        : -1;
                    return (
                      <div
                        key={activeCue.id}
                        role="status"
                        aria-label="Pratinjau Subtitle Timeline"
                        className={`cc-bar-base ${visualStyleClass} cc-anim-${animStyle} absolute bottom-3.5 left-1/2 -translate-x-1/2 max-w-[82%] text-[14px] font-medium tracking-[0.01em] text-center z-50 pointer-events-none`}
                      >
                        {animStyle === 'karaoke-pop' ? (
                          <span className="inline-flex items-center justify-center flex-wrap gap-x-1.5 gap-y-0.5">
                            {words.map((word, wIdx) => (
                              <span
                                key={`${activeCue.id}-w-${wIdx}`}
                                className={`inline-block transition-all duration-150 ${
                                  wIdx === activeWordIdx
                                    ? 'cc-karaoke-active'
                                    : wIdx < activeWordIdx
                                    ? 'cc-word-past'
                                    : 'cc-word-future'
                                }`}
                              >
                                {word}
                              </span>
                            ))}
                          </span>
                        ) : animStyle === 'kinetic-wave' ? (
                          <span className="inline-flex items-center justify-center flex-wrap gap-x-1.5 gap-y-0.5">
                            {words.map((word, wIdx) => (
                              <span
                                key={`${activeCue.id}-kw-${wIdx}`}
                                className="cc-kinetic-word"
                                style={{ '--w-delay': `${wIdx * 55}ms` } as React.CSSProperties}
                              >
                                {word}
                              </span>
                            ))}
                          </span>
                        ) : (
                          <span>{activeCue.text}</span>
                        )}
                      </div>
                    );
                  })()}
              </div>

              {/* NON-CLIPPED PASTEBOARD SELECTION OVERLAY — SINGLE OBJECT (Direct Edge-Drag Crop OR 8 Resize Handles + Smart-Placed Rotate) */}
              {selectedElementIds.length <= 1 &&
                selectedElementId &&
                (() => {
                  const sel = renderedActiveElements.find((e) => e.id === selectedElementId);
                  if (!sel || sel.hidden || sel.locked || editingTextId === sel.id) return null;
                  const offStage = isElementOutsideStage(sel);
                  const isCroppingThis = sel.type === 'image' && croppingImageId === sel.id;
                  const isCroppingThisVideo = sel.type === 'video' && croppingVideoId === sel.id;
                  const supportsDirectCornerHandle =
                    !isCroppingThis &&
                    !isCroppingThisVideo &&
                    ((sel.type === 'shape' &&
                      (!sel.shapeVariant ||
                        sel.shapeVariant === 'rectangle' ||
                        sel.shapeVariant === 'rounded-rect' ||
                        sel.shapeVariant === 'rounded-rectangle' ||
                        sel.shapeVariant === 'pill' ||
                        sel.shapeVariant === 'flowchart-process')) ||
                      sel.type === 'button' ||
                      sel.type === 'image' ||
                      sel.type === 'video' ||
                      sel.type === 'callout' ||
                      sel.type === 'text');
                  const maxCornerR = Math.max(
                    0,
                    Math.floor(Math.min(sel.width, sel.height) / 2)
                  );
                  const currentCornerR =
                    sel.borderRadius !== undefined
                      ? Math.min(maxCornerR, Math.max(0, sel.borderRadius))
                      : sel.shapeVariant === 'rounded-rect' ||
                        sel.shapeVariant === 'rounded-rectangle'
                      ? Math.min(16, maxCornerR)
                      : sel.shapeVariant === 'pill'
                      ? maxCornerR
                      : sel.shapeVariant === 'flowchart-process'
                      ? Math.min(8, maxCornerR)
                      : sel.type === 'video'
                      ? Math.min(10, maxCornerR)
                      : 0;
                  const nearTopEdge = sel.y < 42;
                  const nearBottomEdge = sel.y + sel.height > STAGE_H - 120;
                  const handleHitScale = computeHandleHitScale(scale);
                  const startResize = (dir: ResizeHandleDir) => (e: React.PointerEvent) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setDragState({
                      id: sel.id,
                      mode: `resize-${dir}`,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      origX: sel.x,
                      origY: sel.y,
                      origW: sel.width,
                      origH: sel.height,
                      lockAspectRatio: sel.lockAspectRatio,
                    });
                  };
                  const startCropDrag = (dir: ResizeHandleDir) => (e: React.PointerEvent) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setDragState({
                      id: sel.id,
                      mode: `crop-${dir}`,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      origX: sel.x,
                      origY: sel.y,
                      origW: sel.width,
                      origH: sel.height,
                      origCropInsets: getImageEdgeCropInsets(sel),
                    });
                  };
                  const startVideoCropDrag = (edge: VideoCropHandleDir) => (e: React.PointerEvent) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setDragState({
                      id: sel.id,
                      mode: `video-crop-${edge}`,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      origX: sel.x,
                      origY: sel.y,
                      origW: sel.width,
                      origH: sel.height,
                      origVideoCrop: normalizeVideoCrop({
                        top: sel.videoCropTop,
                        right: sel.videoCropRight,
                        bottom: sel.videoCropBottom,
                        left: sel.videoCropLeft,
                      }),
                    });
                  };
                  const handleStyle = 'pointer-events-auto touch-none absolute flex items-center justify-center z-[60] group/hdl';
                  const handleDotStyle = 'bg-white border-2 border-[#0284C7] shadow-sm group-hover/hdl:bg-sky-100 group-hover/hdl:scale-110 transition-transform';
                  const safeGhostSrc = isCroppingThis ? sanitizeSafeImageSrc(sel.src) : '';
                  const ghostBox = isCroppingThis ? getUncroppedGhostFrame(sel) : null;

                  // Helper to render PowerPoint-style dark outer scrim around the active crop region
                  const renderDarkOuterScrim = (
                    outerLeft: number,
                    outerTop: number,
                    outerWidth: number,
                    outerHeight: number
                  ) => {
                    const topBandH = Math.max(0, -outerTop);
                    const leftBandW = Math.max(0, -outerLeft);
                    const rightBandW = Math.max(0, outerLeft + outerWidth - sel.width);
                    const bottomBandH = Math.max(0, outerTop + outerHeight - sel.height);
                    return (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-visible"
                      >
                        {/* Top outer dark scrim */}
                        {topBandH > 0.5 && (
                          <div
                            className="absolute bg-slate-950/55"
                            style={{
                              left: outerLeft,
                              top: outerTop,
                              width: outerWidth,
                              height: topBandH,
                            }}
                          />
                        )}
                        {/* Bottom outer dark scrim */}
                        {bottomBandH > 0.5 && (
                          <div
                            className="absolute bg-slate-950/55"
                            style={{
                              left: outerLeft,
                              top: sel.height,
                              width: outerWidth,
                              height: bottomBandH,
                            }}
                          />
                        )}
                        {/* Left outer dark scrim */}
                        {leftBandW > 0.5 && (
                          <div
                            className="absolute bg-slate-950/55"
                            style={{
                              left: outerLeft,
                              top: 0,
                              width: leftBandW,
                              height: sel.height,
                            }}
                          />
                        )}
                        {/* Right outer dark scrim */}
                        {rightBandW > 0.5 && (
                          <div
                            className="absolute bg-slate-950/55"
                            style={{
                              left: sel.width,
                              top: 0,
                              width: rightBandW,
                              height: sel.height,
                            }}
                          />
                        )}
                        {/* Crisp outer uncropped reference frame with subtle white circular markers (PowerPoint style) */}
                        <div
                          className="absolute border border-slate-700/75"
                          style={{
                            left: outerLeft,
                            top: outerTop,
                            width: outerWidth,
                            height: outerHeight,
                          }}
                        >
                          <span className="absolute -left-1.5 -top-1.5 w-3 h-3 rounded-full bg-white border-2 border-slate-500 shadow-xs" />
                          <span className="absolute -right-1.5 -top-1.5 w-3 h-3 rounded-full bg-white border-2 border-slate-500 shadow-xs" />
                          <span className="absolute -left-1.5 -bottom-1.5 w-3 h-3 rounded-full bg-white border-2 border-slate-500 shadow-xs" />
                          <span className="absolute -right-1.5 -bottom-1.5 w-3 h-3 rounded-full bg-white border-2 border-slate-500 shadow-xs" />
                          <span className="absolute left-1/2 -translate-x-1/2 -top-1.5 w-3 h-3 rounded-full bg-white border-2 border-slate-500 shadow-xs" />
                          <span className="absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-3 h-3 rounded-full bg-white border-2 border-slate-500 shadow-xs" />
                          <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-slate-500 shadow-xs" />
                          <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-slate-500 shadow-xs" />
                        </div>
                      </div>
                    );
                  };

                  // Reusable PowerPoint-style heavy black L-bracket corners & black edge bars
                  const renderPowerPointCropHandles = (
                    prefix: 'crop' | 'video-crop',
                    onStart: (dir: VideoCropHandleDir) => (e: React.PointerEvent) => void
                  ) => (
                    <>
                      {/* 4 Edge Black Crop Bars */}
                      <div
                        data-testid={`${prefix}-n-${sel.id}`}
                        onPointerDown={onStart('n')}
                        title="Tarik batas atas ke bawah untuk memangkas"
                        className="pointer-events-auto absolute -top-2.5 left-5 right-5 h-5 cursor-ns-resize flex items-center justify-center group z-20"
                      >
                        <div className="w-8 h-[5px] bg-black ring-[1.5px] ring-white shadow-md group-hover:bg-sky-600 transition-colors" />
                      </div>
                      <div
                        data-testid={`${prefix}-s-${sel.id}`}
                        onPointerDown={onStart('s')}
                        title="Tarik batas bawah ke atas untuk memangkas"
                        className="pointer-events-auto absolute -bottom-2.5 left-5 right-5 h-5 cursor-ns-resize flex items-center justify-center group z-20"
                      >
                        <div className="w-8 h-[5px] bg-black ring-[1.5px] ring-white shadow-md group-hover:bg-sky-600 transition-colors" />
                      </div>
                      <div
                        data-testid={`${prefix}-w-${sel.id}`}
                        onPointerDown={onStart('w')}
                        title="Tarik batas kiri ke kanan untuk memangkas"
                        className="pointer-events-auto absolute -left-2.5 top-5 bottom-5 w-5 cursor-ew-resize flex items-center justify-center group z-20"
                      >
                        <div className="h-8 w-[5px] bg-black ring-[1.5px] ring-white shadow-md group-hover:bg-sky-600 transition-colors" />
                      </div>
                      <div
                        data-testid={`${prefix}-e-${sel.id}`}
                        onPointerDown={onStart('e')}
                        title="Tarik batas kanan ke kiri untuk memangkas"
                        className="pointer-events-auto absolute -right-2.5 top-5 bottom-5 w-5 cursor-ew-resize flex items-center justify-center group z-20"
                      >
                        <div className="h-8 w-[5px] bg-black ring-[1.5px] ring-white shadow-md group-hover:bg-sky-600 transition-colors" />
                      </div>

                      {/* 4 PowerPoint Heavy Black L-Bracket Corner Crop Handles */}
                      <div
                        data-testid={`${prefix}-nw-${sel.id}`}
                        onPointerDown={onStart('nw')}
                        title="Tarik sudut kiri-atas untuk memangkas"
                        className="pointer-events-auto absolute -left-[3px] -top-[3px] w-5 h-5 cursor-nwse-resize z-30 group"
                      >
                        <div className="absolute left-0 top-0 w-5 h-[5px] bg-black ring-[1.5px] ring-white group-hover:bg-sky-600" />
                        <div className="absolute left-0 top-0 w-[5px] h-5 bg-black ring-[1.5px] ring-white group-hover:bg-sky-600" />
                        <div className="absolute left-[1px] top-[1px] w-4 h-[3px] bg-black group-hover:bg-sky-600" />
                        <div className="absolute left-[1px] top-[1px] w-[3px] h-4 bg-black group-hover:bg-sky-600" />
                      </div>
                      <div
                        data-testid={`${prefix}-ne-${sel.id}`}
                        onPointerDown={onStart('ne')}
                        title="Tarik sudut kanan-atas untuk memangkas"
                        className="pointer-events-auto absolute -right-[3px] -top-[3px] w-5 h-5 cursor-nesw-resize z-30 group"
                      >
                        <div className="absolute right-0 top-0 w-5 h-[5px] bg-black ring-[1.5px] ring-white group-hover:bg-sky-600" />
                        <div className="absolute right-0 top-0 w-[5px] h-5 bg-black ring-[1.5px] ring-white group-hover:bg-sky-600" />
                        <div className="absolute right-[1px] top-[1px] w-4 h-[3px] bg-black group-hover:bg-sky-600" />
                        <div className="absolute right-[1px] top-[1px] w-[3px] h-4 bg-black group-hover:bg-sky-600" />
                      </div>
                      <div
                        data-testid={`${prefix}-sw-${sel.id}`}
                        onPointerDown={onStart('sw')}
                        title="Tarik sudut kiri-bawah untuk memangkas"
                        className="pointer-events-auto absolute -left-[3px] -bottom-[3px] w-5 h-5 cursor-nesw-resize z-30 group"
                      >
                        <div className="absolute left-0 bottom-0 w-5 h-[5px] bg-black ring-[1.5px] ring-white group-hover:bg-sky-600" />
                        <div className="absolute left-0 bottom-0 w-[5px] h-5 bg-black ring-[1.5px] ring-white group-hover:bg-sky-600" />
                        <div className="absolute left-[1px] bottom-[1px] w-4 h-[3px] bg-black group-hover:bg-sky-600" />
                        <div className="absolute left-[1px] bottom-[1px] w-[3px] h-4 bg-black group-hover:bg-sky-600" />
                      </div>
                      <div
                        data-testid={`${prefix}-se-${sel.id}`}
                        onPointerDown={onStart('se')}
                        title="Tarik sudut kanan-bawah untuk memangkas"
                        className="pointer-events-auto absolute -right-[3px] -bottom-[3px] w-5 h-5 cursor-nwse-resize z-30 group"
                      >
                        <div className="absolute right-0 bottom-0 w-5 h-[5px] bg-black ring-[1.5px] ring-white group-hover:bg-sky-600" />
                        <div className="absolute right-0 bottom-0 w-[5px] h-5 bg-black ring-[1.5px] ring-white group-hover:bg-sky-600" />
                        <div className="absolute right-[1px] bottom-[1px] w-4 h-[3px] bg-black group-hover:bg-sky-600" />
                        <div className="absolute right-[1px] bottom-[1px] w-[3px] h-4 bg-black group-hover:bg-sky-600" />
                      </div>
                    </>
                  );

                  return (
                    <div className="absolute inset-0 pointer-events-none z-40 overflow-visible">
                      <div
                        style={{
                          left: sel.x,
                          top: sel.y,
                          width: sel.width,
                          height: sel.height,
                          transform: sel.rotation ? `rotate(${sel.rotation}deg)` : undefined,
                          transformOrigin: 'center center',
                        }}
                        className={`absolute pointer-events-none ${
                          isCroppingThis || isCroppingThisVideo
                            ? 'ring-1 ring-white shadow-[0_0_0_1px_rgba(15,23,42,0.55)]'
                            : offStage
                            ? 'ring-2 ring-dashed ring-[#0284C7]/90'
                            : 'ring-2 ring-[#0078B8]'
                        }`}
                      >
                        {/* PowerPoint-style Full Uncropped Image Preview + Dark Outer Scrim */}
                        {isCroppingThis && safeGhostSrc && ghostBox && (
                          <>
                            <img
                              src={safeGhostSrc}
                              alt=""
                              aria-hidden="true"
                              draggable={false}
                              referrerPolicy="no-referrer"
                              style={{
                                position: 'absolute',
                                left: ghostBox.left,
                                top: ghostBox.top,
                                width: ghostBox.width,
                                height: ghostBox.height,
                                maxWidth: 'none',
                                maxHeight: 'none',
                                objectFit: sel.imageFit === 'contain' ? 'contain' : sel.imageFit === 'fill' ? 'fill' : 'cover',
                                objectPosition: `${sel.imageCropX ?? 50}% ${sel.imageCropY ?? 50}%`,
                              }}
                              className="pointer-events-none -z-20 select-none opacity-85"
                            />
                            {renderDarkOuterScrim(
                              ghostBox.left,
                              ghostBox.top,
                              ghostBox.width,
                              ghostBox.height
                            )}
                          </>
                        )}

                        {/* Direct On-Canvas Corner Radius Handle (Gambar 10 — Storyline/PowerPoint golden handle) */}
                        {supportsDirectCornerHandle && sel.width >= 56 && sel.height >= 36 && (
                          <div
                            className="pointer-events-auto absolute z-40"
                            style={{
                              left: Math.min(Math.max(8, currentCornerR + 6), Math.max(8, sel.width - 18)),
                              top: 8,
                            }}
                          >
                            <button
                              type="button"
                              data-testid={`corner-radius-handle-${sel.id}`}
                              aria-label={`Atur sudut melengkung ${sel.name}`}
                              title={`Tarik ke kanan/kiri untuk mengatur sudut melengkung (${Math.round(currentCornerR)}px)`}
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                setDragState({
                                  id: sel.id,
                                  mode: 'corner-radius',
                                  startClientX: e.clientX,
                                  startClientY: e.clientY,
                                  origX: sel.x,
                                  origY: sel.y,
                                  origW: sel.width,
                                  origH: sel.height,
                                  origCornerRadius: currentCornerR,
                                });
                              }}
                              className={`w-3.5 h-3.5 rounded-full border-2 border-white shadow-md cursor-ew-resize transition-transform ${
                                dragState?.id === sel.id && dragState.mode === 'corner-radius'
                                  ? 'bg-amber-500 scale-125 ring-4 ring-amber-400/40'
                                  : 'bg-amber-400 hover:bg-amber-500 hover:scale-115'
                              }`}
                            />
                            {dragState?.id === sel.id && dragState.mode === 'corner-radius' && (
                              <span className="absolute left-5 -top-1 px-1.5 py-0.5 rounded bg-slate-900 text-amber-300 text-[10px] font-mono font-bold whitespace-nowrap shadow-md pointer-events-none">
                                Sudut: {Math.round(currentCornerR)}px
                              </span>
                            )}
                          </div>
                        )}

                        {/* Rotate Knob — standard TOP CENTER position (flips below only when too close to top edge), smooth relative delta-angle */}
                        {!isCroppingThis && !isCroppingThisVideo && (
                          <div
                            data-rotate-placement={nearTopEdge ? 'bottom' : 'top'}
                            className={`pointer-events-auto absolute left-1/2 -translate-x-1/2 flex flex-col items-center z-40 ${
                              nearTopEdge ? '-bottom-10 flex-col-reverse' : '-top-10'
                            }`}
                          >
                            <button
                              type="button"
                              data-testid={`rotate-handle-${sel.id}`}
                              aria-label={`Putar ${sel.name}`}
                              title="Tarik untuk memutar objek bebas (tahan Shift untuk snap kelipatan 15°)"
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                const stageRect = stageRef.current?.getBoundingClientRect();
                                if (!stageRect) return;
                                const effScaleX = stageRect.width / STAGE_W;
                                const effScaleY = stageRect.height / STAGE_H;
                                const centerClientX =
                                  stageRect.left + (sel.x + sel.width / 2) * effScaleX;
                                const centerClientY =
                                  stageRect.top + (sel.y + sel.height / 2) * effScaleY;
                                setDragState({
                                  id: sel.id,
                                  mode: 'rotate',
                                  startClientX: e.clientX,
                                  startClientY: e.clientY,
                                  origX: sel.x,
                                  origY: sel.y,
                                  origW: sel.width,
                                  origH: sel.height,
                                  origRotation: sel.rotation ?? 0,
                                  centerClientX,
                                  centerClientY,
                                });
                              }}
                              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shadow-sm transition-colors cursor-grab active:cursor-grabbing ${
                                dragState?.id === sel.id && dragState.mode === 'rotate'
                                  ? 'bg-[#0078B8] border-white text-white scale-110'
                                  : 'bg-white border-[#0284C7] text-[#0284C7] hover:bg-sky-50'
                              }`}
                            >
                              <RotateCw className="w-3 h-3" />
                            </button>
                            <div className="w-0.5 h-3 bg-[#0284C7] pointer-events-none" />
                            {dragState?.id === sel.id && dragState.mode === 'rotate' && (
                              <span
                                className={`absolute ${
                                  nearTopEdge ? '-bottom-6' : '-top-6'
                                } px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-mono font-semibold tabular-nums whitespace-nowrap pointer-events-none`}
                              >
                                {Math.round(sel.rotation ?? 0)}°
                              </span>
                            )}
                          </div>
                        )}

                        {/* Coordinates & Name Pill — positioned at bottom-left so top-center rotate knob has 100% clear space */}
                        <div
                          className={`absolute flex items-center gap-1 whitespace-nowrap z-30 ${
                            nearTopEdge
                              ? 'top-1.5 left-1.5'
                              : nearBottomEdge
                              ? 'bottom-1.5 left-1.5'
                              : '-bottom-8 left-0'
                          }`}
                        >
                          <span className="bg-[#0284C7]/95 text-white text-[10px] font-mono px-1.5 py-0.5 rounded shadow-xs pointer-events-none inline-flex items-center gap-1">
                            {isCroppingThis || isCroppingThisVideo ? <span>Mode Crop ·</span> : null}
                            <span className="max-w-[140px] truncate">{sel.name}</span>
                            <span>
                              · {Math.round(sel.width)}×{Math.round(sel.height)}
                              {sel.rotation ? ` · ${Math.round(sel.rotation)}°` : ''}
                            </span>
                          </span>
                          {!isCroppingThis &&
                            !isCroppingThisVideo &&
                            !sel.locked &&
                            (sel.type === 'heading' ||
                              sel.type === 'text' ||
                              sel.type === 'callout' ||
                              sel.type === 'button' ||
                              (sel.type === 'shape' && !sel.iconName)) && (
                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingTextId(sel.id);
                                }}
                                title="Edit Teks & Font (atau tekan Enter / klik 2×)"
                                className="pointer-events-auto px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-semibold shadow-sm inline-flex items-center gap-1 transition-colors"
                              >
                                <Pencil className="w-2.5 h-2.5 text-sky-300" />
                                <span>Edit Teks</span>
                              </button>
                            )}
                          {!isCroppingThis &&
                            !isCroppingThisVideo &&
                            !sel.locked &&
                            (sel.type === 'heading' ||
                              sel.type === 'text' ||
                              sel.type === 'callout') && (
                              <button
                                type="button"
                                data-testid={`quick-text-clip-btn-${sel.id}`}
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const nextMode =
                                    sel.textOverflowMode === 'clip' ? 'visible' : 'clip';
                                  onUpdateElement(sel.id, { textOverflowMode: nextMode });
                                }}
                                title="Potong teks sesuai ukuran kotak atau biarkan fleksibel"
                                className={`pointer-events-auto px-2 py-0.5 rounded text-[10px] font-semibold shadow-sm inline-flex items-center gap-1 transition-colors ${
                                  sel.textOverflowMode === 'clip'
                                    ? 'bg-[#0284C7] text-white'
                                    : 'bg-slate-800 hover:bg-slate-700 text-white'
                                }`}
                              >
                                <Crop className="w-2.5 h-2.5" />
                                <span>{sel.textOverflowMode === 'clip' ? 'Potong Aktif' : 'Potong Kotak'}</span>
                              </button>
                            )}
                          {!isCroppingThis && !sel.locked && sel.type === 'image' && (
                            <button
                              type="button"
                              data-testid={`quick-crop-btn-${sel.id}`}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                setCroppingImageId(sel.id);
                              }}
                              title="Potong / Crop gambar dengan mudah (tarik garis tepi atau pilih rasio)"
                              className="pointer-events-auto px-2 py-0.5 rounded bg-slate-900 hover:bg-[#0284C7] text-white text-[10px] font-semibold shadow-sm inline-flex items-center gap-1 transition-colors"
                            >
                              <Crop className="w-2.5 h-2.5 text-sky-300" />
                              <span>Potong Foto</span>
                            </button>
                          )}
                          {!sel.locked && sel.type === 'video' && (
                            <button
                              type="button"
                              data-testid={`quick-video-crop-btn-${sel.id}`}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                setCroppingVideoId((prev) => (prev === sel.id ? null : sel.id));
                              }}
                              title="Potong / Crop area video (Atas, Bawah, Kiri, Kanan) langsung di kanvas"
                              className={`pointer-events-auto px-2 py-0.5 rounded text-[10px] font-semibold shadow-sm inline-flex items-center gap-1 transition-colors ${
                                isCroppingThisVideo
                                  ? 'bg-cyan-600 text-white'
                                  : 'bg-slate-900 hover:bg-cyan-600 text-white'
                              }`}
                            >
                              <Crop className="w-2.5 h-2.5 text-cyan-300" />
                              <span>{isCroppingThisVideo ? 'Selesai Crop' : 'Potong Video'}</span>
                            </button>
                          )}
                          {offStage && !isCroppingThis && !isCroppingThisVideo && (
                            <button
                              type="button"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateElement(sel.id, computeFitInsideStage(sel, 20));
                              }}
                              title="Objek keluar dari batas kanvas — klik untuk otomatis menyesuaikan ukuran agar pas di dalam kanvas"
                              className="pointer-events-auto px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-semibold shadow-sm transition-colors"
                            >
                              Pas ke Kanvas
                            </button>
                          )}
                        </div>

                        {/* PowerPoint-Style 8-Handle Video Crop Overlay + Dimmed Outer Area (ALL video sources!) */}
                        {isCroppingThisVideo && (() => {
                          const curCrop = normalizeVideoCrop({
                            top: sel.videoCropTop,
                            right: sel.videoCropRight,
                            bottom: sel.videoCropBottom,
                            left: sel.videoCropLeft,
                          });
                          const fullRect = getFullUncroppedVideoRect(sel, curCrop);
                          const outerLeft = fullRect.x - sel.x;
                          const outerTop = fullRect.y - sel.y;
                          const parsedGhostVid = parseVideoSource(sel.src, { autoplay: false, muted: true });
                          const safeGhostVidSrc = sanitizeSafeVideoSrc(sel.src);
                          const applyCropNext = (nextCrop: {
                            top?: number;
                            right?: number;
                            bottom?: number;
                            left?: number;
                          }) => {
                            onUpdateElement(
                              sel.id,
                              applyVideoCropUpdate(sel, curCrop, {
                                ...curCrop,
                                ...nextCrop,
                              })
                            );
                          };
                          return (
                            <>
                              {/* Full uncropped video backdrop visible outside the cropped region */}
                              {hasVideoCrop(curCrop) && (
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute -z-20 overflow-hidden bg-slate-900/80"
                                  style={{
                                    left: outerLeft,
                                    top: outerTop,
                                    width: fullRect.width,
                                    height: fullRect.height,
                                    borderRadius: sel.borderRadius ?? 10,
                                  }}
                                >
                                  {parsedGhostVid.provider === 'youtube' && parsedGhostVid.videoId ? (
                                    <img
                                      src={`https://i.ytimg.com/vi/${parsedGhostVid.videoId}/hqdefault.jpg`}
                                      alt=""
                                      draggable={false}
                                      className="w-full h-full object-cover opacity-85"
                                    />
                                  ) : parsedGhostVid.provider === 'direct' && safeGhostVidSrc ? (
                                    <video
                                      src={safeGhostVidSrc}
                                      muted
                                      playsInline
                                      preload="metadata"
                                      className="w-full h-full object-cover opacity-85"
                                    />
                                  ) : (
                                    <div className="w-full h-full bg-slate-900/75" />
                                  )}
                                </div>
                              )}

                              {/* 4-Panel Semi-Transparent Dark Scrim + Uncropped Outer Markers */}
                              {renderDarkOuterScrim(
                                outerLeft,
                                outerTop,
                                fullRect.width,
                                fullRect.height
                              )}

                              {/* 8 PowerPoint-Style Bold Black Corner L-Brackets & Edge Bars */}
                              {renderPowerPointCropHandles('video-crop', startVideoCropDrag)}

                              <div
                                onPointerDown={(e) => e.stopPropagation()}
                                data-testid="canvas-video-crop-bar"
                                className={`pointer-events-auto absolute left-1/2 -translate-x-1/2 ${
                                  !nearBottomEdge
                                    ? '-bottom-[116px]'
                                    : sel.y >= 132
                                    ? '-top-[122px]'
                                    : 'bottom-2'
                                } z-[60] w-[360px] max-w-[92vw] bg-white/98 backdrop-blur-sm border border-slate-300 rounded-xl shadow-2xl p-2.5 space-y-2 text-[11px]`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                                    <Crop className="w-3.5 h-3.5 text-slate-900" />
                                    Tarik gagang hitam untuk pangkas video
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        applyCropNext({ top: 0, right: 0, bottom: 0, left: 0 })
                                      }
                                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold"
                                    >
                                      Reset
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setCroppingVideoId(null)}
                                      className="px-2.5 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold"
                                    >
                                      ✓ Selesai
                                    </button>
                                  </div>
                                </div>
                                <div className="grid grid-cols-4 gap-1.5 text-[10px]">
                                  {(
                                    [
                                      { key: 'top', label: 'Atas', val: curCrop.top },
                                      { key: 'bottom', label: 'Bawah', val: curCrop.bottom },
                                      { key: 'left', label: 'Kiri', val: curCrop.left },
                                      { key: 'right', label: 'Kanan', val: curCrop.right },
                                    ] as const
                                  ).map((side) => (
                                    <div key={side.key} className="bg-slate-50 border border-slate-200 rounded-md p-1">
                                      <div className="flex justify-between text-[9px] font-bold text-slate-600 mb-0.5">
                                        <span>{side.label}</span>
                                        <span className="font-mono text-slate-800">{side.val}%</span>
                                      </div>
                                      <input
                                        type="range"
                                        min={0}
                                        max={65}
                                        value={side.val}
                                        onChange={(e) =>
                                          applyCropNext({ [side.key]: Number(e.target.value) })
                                        }
                                        className="w-full h-1 accent-slate-900 cursor-pointer"
                                      />
                                    </div>
                                  ))}
                                </div>
                                <div className="flex items-center gap-1 flex-wrap">
                                  {[
                                    { label: 'Pangkas Atas 15%', patch: { top: 15 } },
                                    { label: 'Pangkas Bawah 15%', patch: { bottom: 15 } },
                                    { label: 'Pangkas Samping 12%', patch: { left: 12, right: 12 } },
                                    { label: 'Fokus Tengah', patch: { top: 10, bottom: 10, left: 10, right: 10 } },
                                  ].map((preset) => (
                                    <button
                                      key={preset.label}
                                      type="button"
                                      onClick={() => applyCropNext(preset.patch)}
                                      className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-[9.5px] font-semibold"
                                    >
                                      {preset.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </>
                          );
                        })()}

                        {/* Inline Crop & Mask Floating Toolbar on Canvas (smartly avoids top/bottom viewport clipping!) */}
                        {isCroppingThis && (
                          <div
                            onPointerDown={(e) => e.stopPropagation()}
                            data-testid="canvas-image-crop-bar"
                            className={`pointer-events-auto absolute left-1/2 -translate-x-1/2 ${
                              !nearBottomEdge
                                ? '-bottom-[118px]'
                                : sel.y >= 132
                                ? '-top-[122px]'
                                : 'bottom-2'
                            } z-[60] w-[352px] max-w-[92vw] bg-white/98 backdrop-blur-sm border border-slate-300 rounded-lg shadow-2xl ring-1 ring-slate-900/10 p-2 space-y-1.5 text-[11px]`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                                <Crop className="w-3.5 h-3.5 text-[#0078B8]" />
                                <span>Tarik garis tepi untuk potong foto</span>
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateElement(sel.id, computeResetEdgeCrop(sel))
                                  }
                                  className="text-[10px] text-slate-500 hover:text-slate-800 font-medium"
                                >
                                  Reset
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCroppingImageId(null)}
                                  className="px-2 py-0.5 rounded bg-[#0078B8] text-white text-[10px] font-semibold flex items-center gap-0.5"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>Selesai</span>
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-slate-500 shrink-0">Zoom</span>
                              <input
                                type="range"
                                aria-label="Zoom crop gambar"
                                min={1}
                                max={2.5}
                                step={0.05}
                                value={sel.imageCropZoom ?? 1}
                                onChange={(e) =>
                                  onUpdateElement(sel.id, {
                                    imageCropZoom: Number(e.target.value),
                                    imageFit: 'cover',
                                  })
                                }
                                className="flex-1 accent-[#0078B8] h-1.5 cursor-pointer"
                              />
                              <span className="font-mono text-[10px] text-slate-700 tabular-nums w-9 text-right">
                                {(sel.imageCropZoom ?? 1).toFixed(2)}x
                              </span>
                            </div>

                            {/* Quick 1-click Aspect Ratio Crop Presets */}
                            <div className="flex items-center gap-1 flex-wrap">
                              <span className="text-[10px] text-slate-500 font-semibold mr-0.5">Rasio:</span>
                              {(
                                [
                                  ['Bebas', null, null],
                                  ['16:9', 16 / 9, 'none'],
                                  ['1:1', 1, 'none'],
                                  ['4:3', 4 / 3, 'none'],
                                  ['Bulat', 1, 'circle'],
                                ] as const
                              ).map(([label, ratio, mask]) => (
                                <button
                                  key={label}
                                  type="button"
                                  onClick={() => {
                                    if (ratio === null) {
                                      onUpdateElement(sel.id, {
                                        ...computeResetEdgeCrop(sel),
                                        imageMask: 'none',
                                      });
                                      return;
                                    }
                                    const cx = sel.x + sel.width / 2;
                                    const cy = sel.y + sel.height / 2;
                                    const nextW = sel.width;
                                    const nextH = Math.max(40, Math.min(460, Math.round(nextW / ratio)));
                                    onUpdateElement(sel.id, {
                                      width: nextW,
                                      height: nextH,
                                      x: Math.max(0, Math.round(cx - nextW / 2)),
                                      y: Math.max(0, Math.round(cy - nextH / 2)),
                                      imageFit: 'cover',
                                      imageMask: mask ?? 'none',
                                    });
                                  }}
                                  className="px-2 py-0.5 rounded border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-[#0078B8] hover:text-[#0078B8] text-slate-700 text-[10px] font-semibold transition-colors"
                                >
                                  {label}
                                </button>
                              ))}
                            </div>

                            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                              {IMAGE_MASK_PRESETS.map((preset) => {
                                const active = (sel.imageMask ?? 'none') === preset.id;
                                return (
                                  <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() =>
                                      onUpdateElement(sel.id, {
                                        imageMask: preset.id,
                                        ...(preset.id !== 'none' ? { imageFit: 'cover' } : {}),
                                      })
                                    }
                                    className={`px-2 py-0.5 rounded border text-[10px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                                      active
                                        ? 'bg-sky-50 border-[#0078B8] text-[#0078B8] font-semibold'
                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                  >
                                    {preset.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {(isCroppingThis || isCroppingThisVideo) &&
                          dragState &&
                          (dragState.mode.startsWith('crop-') ||
                            dragState.mode.startsWith('video-crop-')) && (
                            <div
                              data-testid="crop-dimension-badge"
                              className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-8 z-[65] px-2.5 py-1 rounded-full bg-slate-900/95 text-white text-[10px] font-mono font-semibold whitespace-nowrap shadow-lg border border-white/15"
                            >
                              {Math.round(sel.width)} × {Math.round(sel.height)} px · Shift: Kunci Rasio
                            </div>
                          )}

                        {isCroppingThis ? (
                          renderPowerPointCropHandles('crop', startCropDrag)
                        ) : !isCroppingThisVideo ? (
                          <>
                            {/* 4 Corner Handles (NW, NE, SW, SE) — generous zoom-compensated hit zones */}
                            <div
                              data-testid={`resize-nw-${sel.id}`}
                              onPointerDown={startResize('nw')}
                              title="Tarik sudut kiri-atas untuk ubah ukuran (Shift = kunci rasio)"
                              style={{ transform: `translate(-50%, -50%) scale(${handleHitScale})` }}
                              className={`${handleStyle} left-0 top-0 w-7 h-7 cursor-nwse-resize`}
                            >
                              <span className={`${handleDotStyle} w-3.5 h-3.5 rounded-[3px]`} />
                            </div>
                            <div
                              data-testid={`resize-ne-${sel.id}`}
                              onPointerDown={startResize('ne')}
                              title="Tarik sudut kanan-atas untuk ubah ukuran (Shift = kunci rasio)"
                              style={{ transform: `translate(50%, -50%) scale(${handleHitScale})` }}
                              className={`${handleStyle} right-0 top-0 w-7 h-7 cursor-nesw-resize`}
                            >
                              <span className={`${handleDotStyle} w-3.5 h-3.5 rounded-[3px]`} />
                            </div>
                            <div
                              data-testid={`resize-sw-${sel.id}`}
                              onPointerDown={startResize('sw')}
                              title="Tarik sudut kiri-bawah untuk ubah ukuran (Shift = kunci rasio)"
                              style={{ transform: `translate(-50%, 50%) scale(${handleHitScale})` }}
                              className={`${handleStyle} left-0 bottom-0 w-7 h-7 cursor-nesw-resize`}
                            >
                              <span className={`${handleDotStyle} w-3.5 h-3.5 rounded-[3px]`} />
                            </div>
                            <div
                              data-testid={`resize-se-${sel.id}`}
                              onPointerDown={startResize('se')}
                              title="Tarik sudut kanan-bawah untuk ubah ukuran (Shift = kunci rasio)"
                              style={{ transform: `translate(50%, 50%) scale(${handleHitScale})` }}
                              className={`${handleStyle} right-0 bottom-0 w-7 h-7 cursor-nwse-resize`}
                            >
                              <span className={`${handleDotStyle} w-3.5 h-3.5 rounded-[3px]`} />
                            </div>

                            {/* 4 Edge Handles (N, S, W, E) — enlarged invisible grab area so edges never miss */}
                            <div
                              data-testid={`resize-n-${sel.id}`}
                              onPointerDown={startResize('n')}
                              title="Tarik sisi atas untuk ubah tinggi"
                              style={{ transform: `translate(-50%, -50%) scale(${handleHitScale})` }}
                              className={`${handleStyle} left-1/2 top-0 w-10 h-5 cursor-ns-resize`}
                            >
                              <span className={`${handleDotStyle} w-5 h-2.5 rounded-full`} />
                            </div>
                            <div
                              data-testid={`resize-s-${sel.id}`}
                              onPointerDown={startResize('s')}
                              title="Tarik sisi bawah untuk ubah tinggi"
                              style={{ transform: `translate(-50%, 50%) scale(${handleHitScale})` }}
                              className={`${handleStyle} left-1/2 bottom-0 w-10 h-5 cursor-ns-resize`}
                            >
                              <span className={`${handleDotStyle} w-5 h-2.5 rounded-full`} />
                            </div>
                            <div
                              data-testid={`resize-w-${sel.id}`}
                              onPointerDown={startResize('w')}
                              title="Tarik sisi kiri untuk ubah lebar"
                              style={{ transform: `translate(-50%, -50%) scale(${handleHitScale})` }}
                              className={`${handleStyle} left-0 top-1/2 w-5 h-10 cursor-ew-resize`}
                            >
                              <span className={`${handleDotStyle} w-2.5 h-5 rounded-full`} />
                            </div>
                            <div
                              data-testid={`resize-e-${sel.id}`}
                              onPointerDown={startResize('e')}
                              title="Tarik sisi kanan untuk ubah lebar"
                              style={{ transform: `translate(50%, -50%) scale(${handleHitScale})` }}
                              className={`${handleStyle} right-0 top-1/2 w-5 h-10 cursor-ew-resize`}
                            >
                              <span className={`${handleDotStyle} w-2.5 h-5 rounded-full`} />
                            </div>
                          </>
                        ) : null}
                      </div>

                      {/* Interactive Motion Path Trajectory Overlay + Draggable Red Endpoint */}
                      {hasActiveMotionPath(sel.motionPath) &&
                        sel.motionPath &&
                        (() => {
                          const geom = buildMotionPathSvgGeometry(sel, sel.motionPath);
                          const destX = sel.x + sel.motionPath.dx;
                          const destY = sel.y + sel.motionPath.dy;
                          return (
                            <div
                              data-testid="motion-path-overlay"
                              className="absolute inset-0 pointer-events-none z-45 overflow-visible"
                            >
                              {/* Ghost destination preview box */}
                              <div
                                style={{
                                  left: destX,
                                  top: destY,
                                  width: sel.width,
                                  height: sel.height,
                                }}
                                className="absolute rounded border-2 border-dashed border-sky-400/75 bg-sky-400/10 pointer-events-none"
                              />
                              <svg
                                width={STAGE_W}
                                height={STAGE_H}
                                viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
                                className="absolute inset-0 overflow-visible pointer-events-none"
                              >
                                <path
                                  d={geom.d}
                                  fill="none"
                                  stroke="#0284C7"
                                  strokeWidth="2.5"
                                  strokeDasharray="6 4"
                                  strokeLinecap="round"
                                />
                                {/* Green Start Anchor */}
                                <circle
                                  cx={geom.startX}
                                  cy={geom.startY}
                                  r="6"
                                  fill="#10B981"
                                  stroke="#FFFFFF"
                                  strokeWidth="2"
                                />
                              </svg>
                              {/* Draggable Red Target Endpoint Handle */}
                              <button
                                type="button"
                                data-testid="motion-path-end-handle"
                                aria-label="Tarik titik akhir jalur gerak"
                                title={`Titik akhir jalur gerak (${Math.round(sel.motionPath.dx)}px, ${Math.round(sel.motionPath.dy)}px) — tarik untuk ubah tujuan`}
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  setDragState({
                                    id: sel.id,
                                    mode: 'motion-path-end',
                                    startClientX: e.clientX,
                                    startClientY: e.clientY,
                                    origX: sel.x,
                                    origY: sel.y,
                                    origW: sel.width,
                                    origH: sel.height,
                                    origMotionDx: sel.motionPath?.dx ?? 0,
                                    origMotionDy: sel.motionPath?.dy ?? 0,
                                    origMotionPath: sel.motionPath,
                                  });
                                }}
                                style={{
                                  left: geom.endX - 10,
                                  top: geom.endY - 10,
                                }}
                                className="pointer-events-auto absolute w-5 h-5 rounded-full bg-rose-500 hover:bg-rose-600 border-2 border-white shadow-md cursor-grab active:cursor-grabbing flex items-center justify-center transition-transform hover:scale-110"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                              </button>
                            </div>
                          );
                        })()}
                    </div>
                  );
                })()}

              {/* NON-CLIPPED MULTI-SELECT PROPORTIONAL RESIZE OVERLAY (Google Slides Style!) */}
              {selectedElementIds.length > 1 &&
                onUpdateElementsBatch &&
                (() => {
                  const selectedItems = renderedActiveElements.filter(
                    (e) => selectedElementIds.includes(e.id) && !e.hidden && !e.locked
                  );
                  if (selectedItems.length < 2) return null;
                  const bounds = computeBoxSelectionBounds(selectedItems);
                  if (!bounds) return null;
                  const sharedGroupId = getSelectionGroupId(
                    renderedActiveElements,
                    selectedElementIds
                  );
                  const mHandleHitScale = computeHandleHitScale(scale);
                  const startMultiResize = (dir: ResizeHandleDir) => (e: React.PointerEvent) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setDragState({
                      id: selectedItems[0].id,
                      mode: `multi-resize-${dir}`,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      origX: bounds.x,
                      origY: bounds.y,
                      origW: bounds.width,
                      origH: bounds.height,
                      multiResizeOrigins: selectedItems.map((it) => ({
                        id: it.id,
                        x: it.x,
                        y: it.y,
                        width: it.width,
                        height: it.height,
                        fontSize: it.fontSize,
                      })),
                    });
                  };
                  const mHandleStyle =
                    'pointer-events-auto touch-none absolute flex items-center justify-center z-[60] group/mhdl';
                  const mHandleDotStyle =
                    'bg-white border-2 border-[#0284C7] shadow-sm group-hover/mhdl:bg-sky-100 group-hover/mhdl:scale-110 transition-transform';
                  return (
                    <div
                      data-testid="multi-select-resize-overlay"
                      className="absolute inset-0 pointer-events-none z-40 overflow-visible"
                    >
                      <div
                        style={{
                          left: bounds.x,
                          top: bounds.y,
                          width: bounds.width,
                          height: bounds.height,
                        }}
                        className={`absolute pointer-events-none ${
                          sharedGroupId
                            ? 'ring-2 ring-dashed ring-violet-500'
                            : 'ring-2 ring-[#0284C7]'
                        }`}
                      >
                        <div
                          className={`absolute ${
                            bounds.y < 52 ? 'top-1.5 left-1.5' : '-bottom-6 left-0'
                          } flex items-center gap-1 whitespace-nowrap`}
                        >
                          <span
                            className={`px-1.5 py-0.5 rounded text-white text-[10px] font-mono font-semibold shadow-xs ${
                              sharedGroupId ? 'bg-violet-600' : 'bg-[#0284C7]'
                            }`}
                          >
                            {sharedGroupId ? 'Grup' : `${selectedItems.length} Objek`} ·{' '}
                            {Math.round(bounds.width)}×{Math.round(bounds.height)}
                          </span>
                        </div>

                        {/* Floating Multi-Select Quick Alignment & Grouping Toolbar */}
                        {!dragState && (
                          <div
                            data-testid="multiselect-floating-toolbar"
                            onPointerDown={(e) => e.stopPropagation()}
                            className={`pointer-events-auto absolute left-1/2 -translate-x-1/2 ${
                              bounds.y < 52 ? '-bottom-12' : '-top-12'
                            } z-[55] flex items-center gap-0.5 px-2 py-1 rounded-xl glass-dark-floating text-white whitespace-nowrap`}
                          >
                            {(
                              [
                                ['left', 'Rata Kiri', AlignStartVertical],
                                ['center-h', 'Tengah Horizontal', AlignCenterVertical],
                                ['right', 'Rata Kanan', AlignEndVertical],
                                ['top', 'Rata Atas', AlignStartHorizontal],
                                ['center-v', 'Tengah Vertikal', AlignCenterHorizontal],
                                ['bottom', 'Rata Bawah', AlignEndHorizontal],
                              ] as const
                            ).map(([action, label, IconComp]) => (
                              <button
                                key={action}
                                type="button"
                                data-testid={`ms-align-${action}`}
                                aria-label={label}
                                title={label}
                                onClick={() => handleMultiAlign(action as StageAlignAction)}
                                className="p-1.5 rounded hover:bg-slate-700/90 text-slate-200 hover:text-white transition-colors"
                              >
                                <IconComp className="w-3.5 h-3.5" />
                              </button>
                            ))}

                            <span className="w-px h-4 bg-slate-700 mx-0.5" />
                            <button
                              type="button"
                              data-testid="ms-match-width"
                              aria-label="Samakan Lebar"
                              title="Samakan Lebar sesuai objek pertama"
                              onClick={() => handleMultiMatchSize('width')}
                              className="px-1.5 py-1 rounded hover:bg-emerald-600/80 text-emerald-200 hover:text-white text-[10px] font-semibold transition-colors"
                            >
                              = Lebar
                            </button>
                            <button
                              type="button"
                              data-testid="ms-match-height"
                              aria-label="Samakan Tinggi"
                              title="Samakan Tinggi sesuai objek pertama"
                              onClick={() => handleMultiMatchSize('height')}
                              className="px-1.5 py-1 rounded hover:bg-emerald-600/80 text-emerald-200 hover:text-white text-[10px] font-semibold transition-colors"
                            >
                              = Tinggi
                            </button>

                            {selectedItems.length >= 3 && (
                              <>
                                <span className="w-px h-4 bg-slate-700 mx-0.5" />
                                <button
                                  type="button"
                                  data-testid="ms-dist-h"
                                  aria-label="Sebar Horizontal Rata"
                                  title="Sebar Horizontal Rata"
                                  onClick={() => handleMultiDistribute('horizontal')}
                                  className="p-1.5 rounded hover:bg-slate-700/90 text-slate-200 hover:text-white transition-colors"
                                >
                                  <AlignHorizontalSpaceAround className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  data-testid="ms-dist-v"
                                  aria-label="Sebar Vertikal Rata"
                                  title="Sebar Vertikal Rata"
                                  onClick={() => handleMultiDistribute('vertical')}
                                  className="p-1.5 rounded hover:bg-slate-700/90 text-slate-200 hover:text-white transition-colors"
                                >
                                  <AlignVerticalSpaceAround className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}

                            {(onGroupSelected || onUngroupSelected) && (
                              <>
                                <span className="w-px h-4 bg-slate-700 mx-0.5" />
                                {sharedGroupId && onUngroupSelected ? (
                                  <button
                                    type="button"
                                    data-testid="ms-ungroup"
                                    aria-label="Pisah Grup"
                                    title="Pisah Grup (Ctrl+Shift+G)"
                                    onClick={onUngroupSelected}
                                    className="px-1.5 py-1 rounded hover:bg-violet-600/80 text-violet-200 hover:text-white text-[10.5px] font-semibold flex items-center gap-1 transition-colors"
                                  >
                                    <Ungroup className="w-3.5 h-3.5" />
                                    <span>Pisah</span>
                                  </button>
                                ) : onGroupSelected ? (
                                  <button
                                    type="button"
                                    data-testid="ms-group"
                                    aria-label="Gabung Grup"
                                    title="Gabung Grup (Ctrl+G)"
                                    onClick={onGroupSelected}
                                    className="px-1.5 py-1 rounded hover:bg-sky-600/80 text-sky-200 hover:text-white text-[10.5px] font-semibold flex items-center gap-1 transition-colors"
                                  >
                                    <Group className="w-3.5 h-3.5" />
                                    <span>Grup</span>
                                  </button>
                                ) : null}
                              </>
                            )}

                            {onDuplicateElements && (
                              <button
                                type="button"
                                data-testid="ms-duplicate"
                                aria-label="Duplikat Semua Terpilih"
                                title="Duplikat Semua Terpilih"
                                onClick={() =>
                                  onDuplicateElements(selectedItems.map((it) => it.id))
                                }
                                className="p-1.5 rounded hover:bg-slate-700/90 text-slate-200 hover:text-white transition-colors"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {onDeleteElements && (
                              <button
                                type="button"
                                data-testid="ms-delete"
                                aria-label="Hapus Semua Terpilih"
                                title="Hapus Semua Terpilih"
                                onClick={() =>
                                  onDeleteElements(selectedItems.map((it) => it.id))
                                }
                                className="p-1.5 rounded hover:bg-rose-600 text-rose-300 hover:text-white transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}

                        {/* 4 Corner Handles — proportional unison scaling (Google Slides style) */}
                        <div
                          data-testid="multi-resize-nw"
                          onPointerDown={startMultiResize('nw')}
                          title="Tarik sudut untuk ubah ukuran semua objek serentak & proporsional (tahan Shift untuk skala bebas)"
                          style={{ transform: `translate(-50%, -50%) scale(${mHandleHitScale})` }}
                          className={`${mHandleStyle} left-0 top-0 w-7 h-7 cursor-nwse-resize`}
                        >
                          <span className={`${mHandleDotStyle} w-3.5 h-3.5 rounded-[3px]`} />
                        </div>
                        <div
                          data-testid="multi-resize-ne"
                          onPointerDown={startMultiResize('ne')}
                          title="Tarik sudut untuk ubah ukuran semua objek serentak & proporsional (tahan Shift untuk skala bebas)"
                          style={{ transform: `translate(50%, -50%) scale(${mHandleHitScale})` }}
                          className={`${mHandleStyle} right-0 top-0 w-7 h-7 cursor-nesw-resize`}
                        >
                          <span className={`${mHandleDotStyle} w-3.5 h-3.5 rounded-[3px]`} />
                        </div>
                        <div
                          data-testid="multi-resize-sw"
                          onPointerDown={startMultiResize('sw')}
                          title="Tarik sudut untuk ubah ukuran semua objek serentak & proporsional (tahan Shift untuk skala bebas)"
                          style={{ transform: `translate(-50%, 50%) scale(${mHandleHitScale})` }}
                          className={`${mHandleStyle} left-0 bottom-0 w-7 h-7 cursor-nesw-resize`}
                        >
                          <span className={`${mHandleDotStyle} w-3.5 h-3.5 rounded-[3px]`} />
                        </div>
                        <div
                          data-testid="multi-resize-se"
                          onPointerDown={startMultiResize('se')}
                          title="Tarik sudut untuk ubah ukuran semua objek serentak & proporsional (tahan Shift untuk skala bebas)"
                          style={{ transform: `translate(50%, 50%) scale(${mHandleHitScale})` }}
                          className={`${mHandleStyle} right-0 bottom-0 w-7 h-7 cursor-nwse-resize`}
                        >
                          <span className={`${mHandleDotStyle} w-3.5 h-3.5 rounded-[3px]`} />
                        </div>

                        {/* 4 Edge Handles */}
                        <div
                          data-testid="multi-resize-n"
                          onPointerDown={startMultiResize('n')}
                          title="Tarik sisi atas untuk ubah tinggi semua objek serentak"
                          style={{ transform: `translate(-50%, -50%) scale(${mHandleHitScale})` }}
                          className={`${mHandleStyle} left-1/2 top-0 w-10 h-5 cursor-ns-resize`}
                        >
                          <span className={`${mHandleDotStyle} w-5 h-2.5 rounded-full`} />
                        </div>
                        <div
                          data-testid="multi-resize-s"
                          onPointerDown={startMultiResize('s')}
                          title="Tarik sisi bawah untuk ubah tinggi semua objek serentak"
                          style={{ transform: `translate(-50%, 50%) scale(${mHandleHitScale})` }}
                          className={`${mHandleStyle} left-1/2 bottom-0 w-10 h-5 cursor-ns-resize`}
                        >
                          <span className={`${mHandleDotStyle} w-5 h-2.5 rounded-full`} />
                        </div>
                        <div
                          data-testid="multi-resize-w"
                          onPointerDown={startMultiResize('w')}
                          title="Tarik sisi kiri untuk ubah lebar semua objek serentak"
                          style={{ transform: `translate(-50%, -50%) scale(${mHandleHitScale})` }}
                          className={`${mHandleStyle} left-0 top-1/2 w-5 h-10 cursor-ew-resize`}
                        >
                          <span className={`${mHandleDotStyle} w-2.5 h-5 rounded-full`} />
                        </div>
                        <div
                          data-testid="multi-resize-e"
                          onPointerDown={startMultiResize('e')}
                          title="Tarik sisi kanan untuk ubah lebar semua objek serentak"
                          style={{ transform: `translate(50%, -50%) scale(${mHandleHitScale})` }}
                          className={`${mHandleStyle} right-0 top-1/2 w-5 h-10 cursor-ew-resize`}
                        >
                          <span className={`${mHandleDotStyle} w-2.5 h-5 rounded-full`} />
                        </div>
                      </div>
                    </div>
                  );
                })()}
            </div>
          </div>
          </div>
          </div>
        </div>
      </div>

      {/* Full-Viewport Transparent Drag-Capture Shield: keeps 60fps pointer tracking & stops iframes/other elements from hijacking drag/resize */}
      {dragState && (
        <div
          data-testid="canvas-drag-shield"
          aria-hidden="true"
          className={`fixed inset-0 z-[9999] select-none touch-none ${
            dragState.mode === 'move' || dragState.mode === 'marker-popup'
              ? 'cursor-move'
              : dragState.mode === 'rotate'
              ? 'cursor-grabbing'
              : dragState.mode.endsWith('-nw') || dragState.mode.endsWith('-se')
              ? 'cursor-nwse-resize'
              : dragState.mode.endsWith('-ne') || dragState.mode.endsWith('-sw')
              ? 'cursor-nesw-resize'
              : dragState.mode.endsWith('-n') || dragState.mode.endsWith('-s')
              ? 'cursor-ns-resize'
              : dragState.mode.endsWith('-e') || dragState.mode.endsWith('-w')
              ? 'cursor-ew-resize'
              : 'cursor-grabbing'
          }`}
        />
      )}

      {/* Right-Click Canvas Object Context Menu — Frosted Glass */}
      {contextMenu && contextEl && (
        <div
          role="menu"
          data-testid="canvas-object-context-menu"
          aria-label="Menu klik kanan objek kanvas"
          onPointerDown={(e) => e.stopPropagation()}
          style={{ left: contextMenu.x, top: contextMenu.y }}
          className="fixed z-50 w-64 max-h-[calc(100vh-20px)] overflow-y-auto glass-popover text-slate-800 rounded-xl py-1.5 text-xs"
        >
          <div className="px-3 py-1.5 text-[10.5px] font-semibold text-slate-500 truncate border-b border-slate-200/70 mb-1 flex items-center justify-between gap-2">
            <span className="truncate">{contextEl.name}</span>
            <span className="font-mono text-[9.5px] text-slate-400 shrink-0 tabular-nums">
              {Math.round(contextEl.width)}×{Math.round(contextEl.height)}
            </span>
          </div>
          {onDuplicateElement && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onDuplicateElement(contextEl.id);
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                <span>Duplikat Objek</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Ctrl+D</span>
            </button>
          )}
          {onCopyElement && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onCopyElement(contextEl.id);
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <Copy className="w-3.5 h-3.5 text-sky-600" />
                <span>Salin Objek</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Ctrl+C</span>
            </button>
          )}
          {onPasteElement && hasCopiedElement && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onPasteElement();
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <ClipboardPaste className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tempel Objek</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Ctrl+V</span>
            </button>
          )}
          {!contextEl.locked && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onUpdateElement(contextEl.id, computeFitInsideStage(contextEl, 20));
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2 text-amber-700 font-medium"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Sesuaikan Pas ke Kanvas</span>
            </button>
          )}
          {contextEl.type === 'image' && !contextEl.locked && (
            <button
              type="button"
              role="menuitem"
              data-testid="ctx-crop-image"
              onClick={() => {
                onSelectElement(contextEl.id);
                setCroppingVideoId(null);
                setCroppingImageId(contextEl.id);
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2 text-[#0078B8] font-medium"
            >
              <Crop className="w-3.5 h-3.5" />
              <span>Crop / Potong Foto</span>
            </button>
          )}
          {contextEl.type === 'video' && !contextEl.locked && (
            <button
              type="button"
              role="menuitem"
              data-testid="ctx-crop-video"
              onClick={() => {
                onSelectElement(contextEl.id);
                setCroppingImageId(null);
                setCroppingVideoId(contextEl.id);
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2 text-[#0078B8] font-medium"
            >
              <Crop className="w-3.5 h-3.5" />
              <span>Crop / Potong Video</span>
            </button>
          )}
          {selectedElementIds.length >= 2 &&
            onGroupSelected &&
            !getSelectionGroupId(activeLayer.elements, selectedElementIds) && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onGroupSelected();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-violet-50 text-violet-800 font-medium flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2">
                  <Group className="w-3.5 h-3.5 text-violet-600" />
                  <span>Gabungkan Grup</span>
                </span>
                <span className="text-[10px] font-mono text-violet-400">Ctrl+G</span>
              </button>
            )}
          {(contextEl.groupId ||
            activeLayer.elements.some(
              (item) => selectedElementIds.includes(item.id) && Boolean(item.groupId)
            )) &&
            onUngroupSelected && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onUngroupSelected();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-violet-50 text-violet-800 font-medium flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2">
                  <Ungroup className="w-3.5 h-3.5 text-violet-600" />
                  <span>Pisahkan Grup</span>
                </span>
                <span className="text-[10px] font-mono text-violet-400">Ctrl+⇧+G</span>
              </button>
            )}
          {onCopyStyle && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onCopyStyle(contextEl.id);
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-amber-50 flex items-center gap-2"
            >
              <Paintbrush className="w-3.5 h-3.5 text-amber-600" />
              <span>Salin Gaya (Format Painter)</span>
            </button>
          )}
          {onApplyCopiedStyle && hasCopiedStyle && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onApplyCopiedStyle(contextEl.id);
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-amber-50/90 text-amber-900 font-medium flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Tempel Gaya ke Objek Ini</span>
            </button>
          )}
          {onOpenTriggerWizard && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onSelectElement(contextEl.id);
                onOpenTriggerWizard();
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-sky-50/90 text-sky-900 font-medium flex items-center gap-2"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Tambah Trigger / Interaksi</span>
            </button>
          )}

          <div className="my-1 border-t border-slate-200/70" />

          {!contextEl.locked && (
            <div className="px-2.5 py-1 flex items-center gap-1">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onUpdateElement(contextEl.id, {
                    x: Math.round((STAGE_W - contextEl.width) / 2),
                  });
                  setContextMenu(null);
                }}
                className="flex-1 py-1 px-1.5 rounded-md bg-slate-100/80 hover:bg-sky-100/80 text-[10.5px] font-medium text-slate-700 hover:text-sky-900 flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                title="Ratakan objek tepat di tengah horizontal kanvas"
              >
                <AlignCenterHorizontal className="w-3 h-3" />
                <span>Tengah H</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onUpdateElement(contextEl.id, {
                    y: Math.round((STAGE_H - contextEl.height) / 2),
                  });
                  setContextMenu(null);
                }}
                className="flex-1 py-1 px-1.5 rounded-md bg-slate-100/80 hover:bg-sky-100/80 text-[10.5px] font-medium text-slate-700 hover:text-sky-900 flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                title="Ratakan objek tepat di tengah vertikal kanvas"
              >
                <AlignCenterVertical className="w-3 h-3" />
                <span>Tengah V</span>
              </button>
            </div>
          )}

          {onArrangeElement && (
            <div className="px-2.5 py-1">
              <div className="text-[10px] font-medium text-slate-400 px-0.5 mb-1">
                Urutan Tumpukan (Z-Order)
              </div>
              <div className="grid grid-cols-4 gap-1">
                {(
                  [
                    { action: 'front', label: 'Depan' },
                    { action: 'forward', label: 'Maju' },
                    { action: 'backward', label: 'Mundur' },
                    { action: 'back', label: 'Belakang' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.action}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onArrangeElement(contextEl.id, item.action);
                      setContextMenu(null);
                    }}
                    className="py-1 px-1 rounded-md bg-slate-100/80 hover:bg-sky-100/80 text-[10px] font-semibold text-slate-700 hover:text-sky-900 transition-colors whitespace-nowrap"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onUpdateElement(contextEl.id, { flipX: !contextEl.flipX });
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2"
          >
            <FlipHorizontal2 className="w-3.5 h-3.5 text-slate-500" />
            <span>{contextEl.flipX ? 'Batalkan Balik Horizontal' : 'Balik Horizontal ↔'}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onUpdateElement(contextEl.id, { locked: !contextEl.locked });
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2"
          >
            {contextEl.locked ? (
              <Unlock className="w-3.5 h-3.5 text-slate-500" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-slate-500" />
            )}
            <span>{contextEl.locked ? 'Buka Kunci Objek' : 'Kunci Posisi Objek'}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onUpdateElement(contextEl.id, { hidden: true });
              onSelectElement(null);
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-sky-50 flex items-center gap-2"
          >
            <EyeOff className="w-3.5 h-3.5 text-slate-500" />
            <span>Sembunyikan Objek</span>
          </button>

          <div className="my-1 border-t border-slate-200" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onDeleteElement(contextEl.id);
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-red-50/90 text-red-600 font-medium flex items-center justify-between gap-2"
          >
            <span className="flex items-center gap-2">
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Objek</span>
            </span>
            <span className="text-[10px] font-mono text-red-400">Del</span>
          </button>
        </div>
      )}

      {/* Right-Click Empty Stage Context Menu — Frosted Glass */}
      {blankContextMenu && !contextMenu && (
        <div
          role="menu"
          data-testid="canvas-blank-context-menu"
          aria-label="Menu klik kanan area kanvas"
          onPointerDown={(e) => e.stopPropagation()}
          style={{ left: blankContextMenu.x, top: blankContextMenu.y }}
          className="fixed z-50 w-56 glass-popover text-slate-800 rounded-xl py-1.5 text-xs"
        >
          <div className="px-3 py-1.5 text-[10.5px] font-semibold text-slate-500 border-b border-slate-200/70 mb-1">
            Kanvas Slide ({slide.numberLabel})
          </div>
          {onPasteElement && hasCopiedElement && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onPasteElement();
                setBlankContextMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-emerald-50/90 text-emerald-800 font-medium flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <ClipboardPaste className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tempel Objek</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Ctrl+V</span>
            </button>
          )}
          {onAddElement && (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onAddElement('text');
                  setBlankContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-50/90 flex items-center gap-2"
              >
                <FileText className="w-3.5 h-3.5 text-slate-600" />
                <span>Tambah Text Box</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onAddElement('heading');
                  setBlankContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-50/90 flex items-center gap-2"
              >
                <Type className="w-3.5 h-3.5 text-slate-700" />
                <span>Tambah Heading</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onAddElement('image');
                  setBlankContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-50/90 flex items-center gap-2"
              >
                <ImageIcon className="w-3.5 h-3.5 text-sky-600" />
                <span>Tambah Gambar</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onAddElement('button');
                  setBlankContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-50/90 flex items-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Tambah Tombol Interaktif</span>
              </button>
            </>
          )}
          {activeLayer.elements.length > 0 && (
            <>
              <div className="my-1 border-t border-slate-200/70" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const visibleIds = activeLayer.elements
                    .filter((el) => !el.hidden)
                    .map((el) => el.id);
                  if (visibleIds.length > 0) onSelectElements(visibleIds);
                  setBlankContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-50/90 flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2">
                  <CheckSquare className="w-3.5 h-3.5 text-slate-600" />
                  <span>Pilih Semua Objek</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">Ctrl+A</span>
              </button>
            </>
          )}
          {(onOpenSlideLayouts || onAddLayer) && (
            <>
              <div className="my-1 border-t border-slate-200/70" />
              {onOpenSlideLayouts && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onOpenSlideLayouts();
                    setBlankContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-50/90 text-sky-900 font-medium flex items-center gap-2"
                >
                  <LayoutTemplate className="w-3.5 h-3.5 text-sky-600" />
                  <span>Template Tata Letak Slide...</span>
                </button>
              )}
              {onAddLayer && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onAddLayer();
                    setBlankContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-50/90 flex items-center gap-2"
                >
                  <Layers className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Tambah Slide Layer Baru</span>
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
