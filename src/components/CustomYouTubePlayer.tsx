import React, { useEffect, useId, useRef, useState } from 'react';
import { Music2, Play } from 'lucide-react';

interface YTPlayerInstance {
  playVideo?: () => void;
  pauseVideo?: () => void;
  mute?: () => void;
  unMute?: () => void;
  isMuted?: () => boolean;
  setVolume?: (v: number) => void;
  seekTo?: (sec: number, allowSeekAhead?: boolean) => void;
  getCurrentTime?: () => number;
  getDuration?: () => number;
  getPlayerState?: () => number;
  destroy?: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: Record<string, unknown>
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
    __artikulasiYtApiPromise?: Promise<void>;
  }
}

function loadYouTubeIframeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (window.__artikulasiYtApiPromise) return window.__artikulasiYtApiPromise;

  window.__artikulasiYtApiPromise = new Promise<void>((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      resolve();
    };
    const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
    const poll = window.setInterval(() => {
      if (window.YT?.Player) {
        window.clearInterval(poll);
        resolve();
      }
    }, 150);
    window.setTimeout(() => {
      window.clearInterval(poll);
      resolve();
    }, 6000);
  });
  return window.__artikulasiYtApiPromise;
}

interface CustomYouTubePlayerProps {
  videoId: string;
  title?: string;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  showControls?: boolean;
  masterVolume?: number;
  borderRadius?: number;
  interactive?: boolean;
  cropTop?: number;
  cropRight?: number;
  cropBottom?: number;
  cropLeft?: number;
}

/**
 * Pure chromeless YouTube player: zero controls, zero pause icon, zero title bar,
 * zero YouTube watermark/logo, automatic unmuted playback, and full video crop support.
 */
export const CustomYouTubePlayer: React.FC<CustomYouTubePlayerProps> = ({
  videoId,
  title = 'Video YouTube',
  autoplay = true,
  muted = false,
  loop = false,
  masterVolume = 1,
  borderRadius = 10,
  interactive = true,
  cropTop = 0,
  cropRight = 0,
  cropBottom = 0,
  cropLeft = 0,
}) => {
  const reactId = useId().replace(/:/g, '');
  const mountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const [ready, setReady] = useState(false);
  const [isPlayingVisible, setIsPlayingVisible] = useState(false);

  useEffect(() => {
    let destroyed = false;
    let fallbackTimer: number | null = null;
    let revealTimer: number | null = null;
    setReady(false);
    setIsPlayingVisible(false);

    if (!interactive) return;

    const unlockSoundOnGesture = () => {
      const p = playerRef.current;
      if (!p) return;
      try {
        if (!muted) {
          p.unMute?.();
          p.setVolume?.(Math.round(Math.max(0, Math.min(1, masterVolume)) * 100));
        }
        if (autoplay && p.getPlayerState?.() !== 1) {
          p.playVideo?.();
        }
      } catch {
        // ignore
      }
    };

    window.addEventListener('pointerdown', unlockSoundOnGesture, { once: true, capture: true });
    window.addEventListener('keydown', unlockSoundOnGesture, { once: true, capture: true });

    // Safety fallback so video always becomes visible even on slow networks
    revealTimer = window.setTimeout(() => {
      if (!destroyed) setIsPlayingVisible(true);
    }, 2400);

    loadYouTubeIframeApi().then(() => {
      if (destroyed || !mountRef.current || !window.YT?.Player) return;
      mountRef.current.innerHTML = '';
      const hostEl = document.createElement('div');
      hostEl.id = `yt-host-${reactId}-${videoId}`;
      hostEl.style.width = '100%';
      hostEl.style.height = '100%';
      mountRef.current.appendChild(hostEl);

      const player = new window.YT.Player(hostEl, {
        host: 'https://www.youtube-nocookie.com',
        videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: autoplay ? 1 : 0,
          mute: muted ? 1 : 0,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          iv_load_policy: 3,
          fs: 0,
          disablekb: 1,
          playsinline: 1,
          ...(loop ? { loop: 1, playlist: videoId } : {}),
        },
        events: {
          onReady: (ev: { target: YTPlayerInstance }) => {
            if (destroyed) return;
            playerRef.current = ev.target;
            setReady(true);
            const targetVol = Math.round(Math.max(0, Math.min(1, masterVolume)) * 100);
            ev.target.setVolume?.(targetVol);
            if (muted) {
              ev.target.mute?.();
              if (autoplay) ev.target.playVideo?.();
            } else {
              ev.target.unMute?.();
              ev.target.setVolume?.(targetVol);
              if (autoplay) {
                ev.target.playVideo?.();
                fallbackTimer = window.setTimeout(() => {
                  if (destroyed) return;
                  const state = ev.target.getPlayerState?.();
                  if (state !== 1 && state !== 3) {
                    ev.target.mute?.();
                    ev.target.playVideo?.();
                  }
                }, 750);
              }
            }
          },
          onStateChange: (ev: { data: number; target: YTPlayerInstance }) => {
            if (destroyed) return;
            if (ev.data === 1) {
              setIsPlayingVisible(true);
            } else if (ev.data === 2 && autoplay) {
              // Immediately resume so YouTube's pause icon & title bar never surface
              ev.target.playVideo?.();
            } else if (ev.data === 0 && loop) {
              ev.target.seekTo?.(0, true);
              ev.target.playVideo?.();
            }
          },
        },
      });
      playerRef.current = player;
    });

    return () => {
      destroyed = true;
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
      if (revealTimer !== null) window.clearTimeout(revealTimer);
      window.removeEventListener('pointerdown', unlockSoundOnGesture, true);
      window.removeEventListener('keydown', unlockSoundOnGesture, true);
      try {
        playerRef.current?.destroy?.();
      } catch {
        // ignore destroy errors
      }
      playerRef.current = null;
    };
  }, [videoId, autoplay, loop, interactive, reactId]);

  useEffect(() => {
    const p = playerRef.current;
    if (!p || !ready) return;
    p.setVolume?.(Math.round(Math.max(0, Math.min(1, masterVolume)) * 100));
    if (muted) {
      p.mute?.();
    } else {
      p.unMute?.();
    }
  }, [muted, masterVolume, ready]);

  const cropVisW = Math.max(0.25, (100 - cropLeft - cropRight) / 100);
  const cropVisH = Math.max(0.25, (100 - cropTop - cropBottom) / 100);
  const cropBoxStyle: React.CSSProperties =
    cropTop > 0 || cropRight > 0 || cropBottom > 0 || cropLeft > 0
      ? {
          position: 'absolute',
          top: `${(-(cropTop / cropVisH)).toFixed(3)}%`,
          left: `${(-(cropLeft / cropVisW)).toFixed(3)}%`,
          width: `${(100 / cropVisW).toFixed(3)}%`,
          height: `${(100 / cropVisH).toFixed(3)}%`,
        }
      : { position: 'absolute', inset: 0 };

  // Non-interactive studio canvas thumbnail preview (clean, zero YouTube watermark)
  if (!interactive) {
    return (
      <div
        className="relative w-full h-full overflow-hidden bg-slate-950 select-none"
        style={{ borderRadius }}
      >
        <div style={cropBoxStyle}>
          <img
            src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt={title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-90"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/20 pointer-events-none" />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-12 h-12 rounded-full bg-[#0284C7]/95 text-white shadow-xl border-2 border-white/80 flex items-center justify-center">
            <Play className="w-5 h-5 ml-0.5 fill-current" />
          </div>
        </div>
        <div className="absolute bottom-2 inset-x-2.5 flex items-center justify-between text-[10px] text-white/95 font-medium pointer-events-none">
          <span className="px-2 py-0.5 rounded bg-slate-950/75 backdrop-blur-xs border border-white/15 truncate max-w-[70%]">
            YouTube Bersih · {title}
          </span>
          {autoplay && (
            <span className="px-1.5 py-0.5 rounded bg-emerald-600/90 text-white font-semibold">
              Autoplay + Suara
            </span>
          )}
        </div>
      </div>
    );
  }

  const handleShieldInteract = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    const p = playerRef.current;
    if (!p) return;
    try {
      if (!muted) {
        p.unMute?.();
        p.setVolume?.(Math.round(Math.max(0, Math.min(1, masterVolume)) * 100));
      }
      if (autoplay && p.getPlayerState?.() !== 1) {
        p.playVideo?.();
      }
    } catch {
      // ignore
    }
  };

  return (
    <div
      data-testid={`custom-yt-player-${videoId}`}
      onPointerDown={handleShieldInteract}
      onClick={handleShieldInteract}
      className="relative w-full h-full overflow-hidden bg-black select-none"
      style={{ borderRadius }}
    >
      <div style={cropBoxStyle} className="overflow-hidden">
        {/* Wide horizontal + subtle vertical overscan hides YouTube top title bar, @account, Like, Share & logo */}
        <div
          ref={mountRef}
          className="absolute pointer-events-none transition-opacity duration-200"
          style={{
            top: '-3%',
            height: '106%',
            left: '50%',
            width: 'max(360%, calc(100% + 760px))',
            transform: 'translateX(-50%)',
            opacity: isPlayingVisible ? 1 : 0,
          }}
        />
      </div>
      {/* Active transparent click-shield so hover/click NEVER pauses YouTube or triggers title/pause overlays */}
      <div
        className="absolute inset-0 z-10 pointer-events-auto"
        onPointerDown={handleShieldInteract}
        onClick={handleShieldInteract}
        aria-hidden="true"
      />
    </div>
  );
};

interface CustomTikTokPlayerProps {
  videoId: string;
  title?: string;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  borderRadius?: number;
  interactive?: boolean;
  cropTop?: number;
  cropRight?: number;
  cropBottom?: number;
  cropLeft?: number;
}

/**
 * Pure chromeless TikTok video player:
 * 1) Primarily streams the clean watermark-free MP4 via /api/video/tiktok-stream (zero TikTok logo,
 *    zero loading icon, zero account avatar/username, zero Like/Comment/Share buttons).
 * 2) Automatically falls back to a 4-edge-cropped Player v1 iframe behind a loading veil (hiding the
 *    initial center TikTok logo until playback starts) if direct streaming is unavailable.
 */
export const CustomTikTokPlayer: React.FC<CustomTikTokPlayerProps> = ({
  videoId,
  title = 'Video TikTok',
  autoplay = true,
  muted = false,
  loop = true,
  borderRadius = 10,
  interactive = true,
  cropTop = 0,
  cropRight = 0,
  cropBottom = 0,
  cropLeft = 0,
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [streamMode, setStreamMode] = useState<'native' | 'iframe'>('native');
  const [nativeReady, setNativeReady] = useState(false);
  const [iframePlaying, setIframePlaying] = useState(false);

  // Reset stream attempt when videoId changes
  useEffect(() => {
    setStreamMode('native');
    setNativeReady(false);
    setIframePlaying(false);
  }, [videoId]);

  const postTikTokCommand = (type: string, value?: unknown) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type, value, 'x-tiktok-player': true },
        '*'
      );
    } catch {
      // ignore cross-origin postMessage errors
    }
  };

  // Native HTML5 clean stream autoplay + automatic unmute
  useEffect(() => {
    if (!interactive || streamMode !== 'native') return;
    const v = videoRef.current;
    if (!v) return;
    v.muted = muted;
    v.loop = loop;
    if (!autoplay) return;

    let cleanupGesture: (() => void) | null = null;
    const startPlay = () => {
      const p = v.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Autoplay with audio blocked -> start muted and unmute on first user gesture
          if (!muted) {
            v.muted = true;
            v.play().catch(() => {});
            const unlock = () => {
              v.muted = false;
              v.play().catch(() => {});
            };
            window.addEventListener('pointerdown', unlock, { once: true, capture: true });
            window.addEventListener('keydown', unlock, { once: true, capture: true });
            cleanupGesture = () => {
              window.removeEventListener('pointerdown', unlock, true);
              window.removeEventListener('keydown', unlock, true);
            };
          }
        });
      }
    };
    startPlay();
    return () => {
      if (cleanupGesture) cleanupGesture();
    };
  }, [videoId, interactive, streamMode, autoplay, muted, loop]);

  // Fallback iframe postMessage bridge + center-logo loading veil dismissal
  useEffect(() => {
    if (!interactive || streamMode !== 'iframe') return;

    const handleMessage = (ev: MessageEvent) => {
      const data = ev.data;
      if (data && typeof data === 'object' && data['x-tiktok-player']) {
        if (data.type === 'onPlayerReady') {
          if (muted) {
            postTikTokCommand('mute');
          } else {
            postTikTokCommand('unMute');
          }
          if (autoplay) {
            postTikTokCommand('play');
          }
        } else if (data.type === 'onStateChange') {
          if (data.value === 1) {
            setIframePlaying(true);
          } else if (data.value === 2 && autoplay) {
            postTikTokCommand('play');
          }
        }
      }
    };

    const unlockGesture = () => {
      if (!muted) postTikTokCommand('unMute');
      if (autoplay) postTikTokCommand('play');
    };

    window.addEventListener('message', handleMessage);
    window.addEventListener('pointerdown', unlockGesture, { once: true, capture: true });

    const kickTimer = window.setTimeout(() => {
      if (!muted) postTikTokCommand('unMute');
      if (autoplay) postTikTokCommand('play');
    }, 850);

    // Safety reveal after 2.6s in case browser blocks postMessage state events
    const revealTimer = window.setTimeout(() => {
      setIframePlaying(true);
    }, 2600);

    return () => {
      window.clearTimeout(kickTimer);
      window.clearTimeout(revealTimer);
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('pointerdown', unlockGesture, true);
    };
  }, [videoId, autoplay, muted, interactive, streamMode]);

  const cropVisW = Math.max(0.15, (100 - cropLeft - cropRight) / 100);
  const cropVisH = Math.max(0.15, (100 - cropTop - cropBottom) / 100);
  const cropBoxStyle: React.CSSProperties =
    cropTop > 0 || cropRight > 0 || cropBottom > 0 || cropLeft > 0
      ? {
          position: 'absolute',
          top: `${(-(cropTop / cropVisH)).toFixed(3)}%`,
          left: `${(-(cropLeft / cropVisW)).toFixed(3)}%`,
          width: `${(100 / cropVisW).toFixed(3)}%`,
          height: `${(100 / cropVisH).toFixed(3)}%`,
        }
      : { position: 'absolute', inset: 0 };

  const cleanStreamUrl = `/api/video/tiktok-stream?id=${encodeURIComponent(videoId)}`;

  if (!interactive) {
    return (
      <div
        className="relative w-full h-full overflow-hidden bg-slate-950 select-none"
        style={{ borderRadius }}
      >
        <div style={cropBoxStyle} className="overflow-hidden">
          {streamMode === 'native' && (
            <video
              src={cleanStreamUrl}
              muted
              playsInline
              preload="metadata"
              onLoadedData={() => setNativeReady(true)}
              onError={() => setStreamMode('iframe')}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                nativeReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
          {!nativeReady && (
            <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-zinc-900 to-rose-950 flex flex-col items-center justify-center p-4 text-center">
              <div className="w-11 h-11 rounded-2xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center mb-2 shadow-lg">
                <Music2 className="w-5 h-5 text-rose-300" />
              </div>
              <span className="text-[12px] font-bold text-white truncate max-w-[90%]">{title}</span>
              <span className="mt-1 px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/30 text-[10px] font-semibold text-rose-200">
                Video Bersih · Tanpa Watermark
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  const params = new URLSearchParams({
    controls: '0',
    progress_bar: '0',
    play_button: '0',
    volume_control: '0',
    fullscreen_button: '0',
    timestamp: '0',
    music_info: '0',
    description: '0',
    rel: '0',
    native_context_menu: '0',
    closed_caption: '0',
    autoplay: autoplay ? '1' : '0',
    loop: loop ? '1' : '0',
  });

  const handleShieldInteract = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    if (streamMode === 'native' && videoRef.current) {
      if (!muted) videoRef.current.muted = false;
      if (autoplay && videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
      }
      return;
    }
    if (!muted) postTikTokCommand('unMute');
    if (autoplay) postTikTokCommand('play');
  };

  return (
    <div
      data-testid={`custom-tiktok-player-${videoId}`}
      data-stream-mode={streamMode}
      onPointerDown={handleShieldInteract}
      onClick={handleShieldInteract}
      className="relative w-full h-full overflow-hidden bg-black select-none"
      style={{ borderRadius }}
    >
      <div style={cropBoxStyle} className="overflow-hidden">
        {streamMode === 'native' ? (
          <>
            <video
              ref={videoRef}
              src={cleanStreamUrl}
              autoPlay={autoplay}
              muted={muted}
              loop={loop}
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              onLoadedData={() => setNativeReady(true)}
              onCanPlay={() => setNativeReady(true)}
              onError={() => setStreamMode('iframe')}
              className="w-full h-full object-cover"
            />
            {!nativeReady && (
              <div className="absolute inset-0 bg-slate-950 flex items-center justify-center pointer-events-none">
                <div className="w-7 h-7 rounded-full border-2 border-white/20 border-t-white/75 animate-spin" />
              </div>
            )}
          </>
        ) : (
          <>
            {/* Aggressive 4-side overscan trims TikTok top avatar/logo bar, bottom chrome, and right Like/Comment/Share column */}
            <iframe
              ref={iframeRef}
              src={`https://www.tiktok.com/player/v1/${videoId}?${params.toString()}`}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture"
              className="absolute border-0 pointer-events-none transition-opacity duration-300"
              style={{
                top: '-18%',
                height: '136%',
                left: '-4%',
                width: '126%',
                opacity: iframePlaying ? 1 : 0,
              }}
            />
            {!iframePlaying && (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-slate-950 flex items-center justify-center pointer-events-none"
              >
                <div className="w-7 h-7 rounded-full border-2 border-white/20 border-t-white/75 animate-spin" />
              </div>
            )}
          </>
        )}
      </div>
      {/* Active click-shield prevents hover/click from exposing TikTok pause/social overlays */}
      <div
        className="absolute inset-0 z-10 pointer-events-auto"
        onPointerDown={handleShieldInteract}
        onClick={handleShieldInteract}
        aria-hidden="true"
      />
    </div>
  );
};
