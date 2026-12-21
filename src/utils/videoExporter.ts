import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { Course, Slide, SlideTransitionType } from '../types/course';
import {
  computeVideoAudioMixPlan,
  VideoAudioTrackSegment,
  VideoTimelineSlidePlan,
} from './videoAnimationMath';
import {
  compositeSlideTransition,
  CourseVideoAssetCache,
  preloadCourseVideoAssets,
  renderSlideFrameToCanvas,
  syncLocalVideosForSlide,
} from './videoCanvasRenderer';

export type VideoResolution = '720p' | '1080p';

export interface Mp4ExportProgress {
  phase: 'preparing' | 'rendering' | 'muxing' | 'finalizing' | 'done';
  percent: number;
  currentSlideIndex: number;
  totalSlides: number;
  message: string;
}

export interface VideoExportOptions {
  courseTitle?: string;
  resolution?: VideoResolution;
  fps?: number;
  slideDurationSec?: number;
  useSlideDuration?: boolean;
  transitionDurationSec?: number;
  transitionMode?: 'slide-setting' | 'slide' | SlideTransitionType;
  includeAudio?: boolean;
  includeCaptions?: boolean;
  signal?: AbortSignal;
  onProgress?: (p: Mp4ExportProgress) => void;
}

export interface VideoTimelinePlan {
  totalDurationSec: number;
  totalFrames: number;
  width: number;
  height: number;
  fps: number;
  slides: VideoTimelineSlidePlan[];
}

function resolveSlideTransition(
  slide: Slide,
  mode: VideoExportOptions['transitionMode']
): SlideTransitionType {
  if (!mode || mode === 'slide-setting' || mode === 'slide') {
    return slide.transition && slide.transition !== 'none' ? slide.transition : 'fade';
  }
  return mode;
}

export function computeVideoTimelinePlan(
  courseOrSlides: Course | Slide[],
  options: VideoExportOptions = {}
): VideoTimelinePlan {
  const slideList = Array.isArray(courseOrSlides) ? courseOrSlides : courseOrSlides.slides;
  const res = options.resolution ?? '720p';
  const width = res === '1080p' ? 1920 : 1280;
  const height = res === '1080p' ? 1080 : 720;
  const fps = options.fps ?? 30;
  const baseTransDur = Math.max(0, Math.min(1.5, options.transitionDurationSec ?? 0.65));

  let cursor = 0;
  const slides: VideoTimelineSlidePlan[] = slideList.map((s, idx) => {
    let dur: number;
    if (options.useSlideDuration) {
      const audioDur = options.includeAudio !== false && s.audio?.src && !s.audio.muted
        ? s.audio.durationSeconds || 0
        : 0;
      dur = Math.max(2, Math.min(90, Math.max(s.duration || 6, audioDur)));
    } else {
      const configured = Math.max(1.5, Math.min(30, options.slideDurationSec ?? 4));
      const audioDur =
        options.includeAudio !== false && s.audio?.src && !s.audio.muted
          ? Math.min(45, s.audio.durationSeconds || 0)
          : 0;
      dur = Math.max(configured, audioDur);
    }

    const transition = idx === 0 ? 'none' : resolveSlideTransition(s, options.transitionMode);
    const transitionDurationSec =
      idx === 0 || transition === 'none'
        ? 0
        : Math.min(baseTransDur, dur * 0.4, idx > 0 ? Math.max(0.25, dur * 0.4) : 0);

    const entry: VideoTimelineSlidePlan = {
      slideId: s.id,
      slideIndex: idx,
      numberLabel: s.numberLabel || `${idx + 1}`,
      title: s.title,
      startSec: cursor,
      durationSec: dur,
      transition,
      transitionDurationSec,
    };
    cursor += dur;
    return entry;
  });

  const totalDurationSec = Math.max(0.5, cursor);
  return {
    totalDurationSec,
    totalFrames: Math.max(1, Math.round(totalDurationSec * fps)),
    width,
    height,
    fps,
    slides,
  };
}

/**
 * Renders a single WYSIWYG slide preview directly onto a target <canvas>
 * (used in the Publish MP4 modal so users immediately see how their slide looks in the exported video).
 */
export async function renderCourseSlidePreviewToCanvas(
  course: Course,
  slideIndex: number,
  canvas: HTMLCanvasElement,
  options: { includeCaptions?: boolean; previewTimeSec?: number } = {}
): Promise<void> {
  const slide = course.slides[slideIndex] ?? course.slides[0];
  if (!slide) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const assets = await preloadCourseVideoAssets(course);
  try {
    const dur = Math.max(3, slide.duration || 6);
    const previewT = options.previewTimeSec ?? Math.min(dur * 0.6, 2.6);
    await syncLocalVideosForSlide(slide, previewT, assets);
    renderSlideFrameToCanvas(ctx, course, slide, slideIndex, previewT, dur, assets, {
      width: canvas.width,
      height: canvas.height,
      includeCaptions: options.includeCaptions ?? true,
    });
  } finally {
    assets.dispose();
  }
}

async function decodeAudioSrcToBuffer(
  ctx: BaseAudioContext,
  src: string
): Promise<AudioBuffer | null> {
  try {
    const response = await fetch(src);
    if (!response.ok) return null;
    const arrayBuf = await response.arrayBuffer();
    return await ctx.decodeAudioData(arrayBuf.slice(0));
  } catch {
    return null;
  }
}

async function mixCourseAudioToBuffer(
  segments: VideoAudioTrackSegment[],
  totalDurationSec: number,
  sampleRate = 48000
): Promise<AudioBuffer | null> {
  if (segments.length === 0) return null;
  const OfflineCtx =
    typeof window !== 'undefined'
      ? window.OfflineAudioContext ||
        (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
          .webkitOfflineAudioContext
      : undefined;
  if (!OfflineCtx) return null;

  const lengthFrames = Math.max(1, Math.ceil((totalDurationSec + 0.15) * sampleRate));
  const offline = new OfflineCtx(2, lengthFrames, sampleRate);

  // Decode unique audio URLs once
  const uniqueUrls = [...new Set(segments.map((s) => s.src))];
  const decodedMap = new Map<string, AudioBuffer>();
  await Promise.all(
    uniqueUrls.map(async (url) => {
      const buf = await decodeAudioSrcToBuffer(offline, url);
      if (buf) decodedMap.set(url, buf);
    })
  );

  if (decodedMap.size === 0) return null;

  let scheduledAny = false;
  for (const seg of segments) {
    const buffer = decodedMap.get(seg.src);
    if (!buffer || buffer.duration <= 0.02) continue;

    const segDur = Math.max(0.05, seg.endSec - seg.startSec);
    const srcNode = offline.createBufferSource();
    srcNode.buffer = buffer;
    srcNode.loop = seg.loop;

    const gainNode = offline.createGain();
    const targetGain = Math.max(0.0001, Math.min(1, seg.gain));
    const fadeIn = Math.min(seg.fadeInSec, segDur * 0.45);
    const fadeOut = Math.min(seg.fadeOutSec, segDur * 0.45);

    if (fadeIn > 0.01) {
      gainNode.gain.setValueAtTime(0.0001, seg.startSec);
      gainNode.gain.linearRampToValueAtTime(targetGain, seg.startSec + fadeIn);
    } else {
      gainNode.gain.setValueAtTime(targetGain, seg.startSec);
    }

    if (fadeOut > 0.01) {
      gainNode.gain.setValueAtTime(targetGain, Math.max(seg.startSec + fadeIn, seg.endSec - fadeOut));
      gainNode.gain.linearRampToValueAtTime(0.0001, seg.endSec);
    }

    srcNode.connect(gainNode);
    gainNode.connect(offline.destination);

    const offset = Math.min(Math.max(0, seg.trimStartSec), Math.max(0, buffer.duration - 0.05));
    if (seg.loop) {
      srcNode.start(seg.startSec, offset);
      srcNode.stop(seg.endSec);
    } else {
      const playableDur = Math.min(segDur, Math.max(0.05, buffer.duration - offset));
      srcNode.start(seg.startSec, offset, playableDur);
    }
    scheduledAny = true;
  }

  if (!scheduledAny) return null;
  try {
    return await offline.startRendering();
  } catch {
    return null;
  }
}

function findPlanSlideAtTime(
  plan: VideoTimelinePlan,
  globalTimeSec: number
): { current: VideoTimelineSlidePlan; prev: VideoTimelineSlidePlan | null; localTimeSec: number } {
  for (let i = 0; i < plan.slides.length; i++) {
    const cur = plan.slides[i];
    if (globalTimeSec < cur.startSec + cur.durationSec || i === plan.slides.length - 1) {
      return {
        current: cur,
        prev: i > 0 ? plan.slides[i - 1] : null,
        localTimeSec: Math.max(0, globalTimeSec - cur.startSec),
      };
    }
  }
  const last = plan.slides[plan.slides.length - 1];
  return { current: last, prev: null, localTimeSec: last.durationSec };
}

async function renderCompositeFrameAtTime(
  outCtx: CanvasRenderingContext2D,
  fromCanvas: HTMLCanvasElement,
  toCanvas: HTMLCanvasElement,
  course: Course,
  plan: VideoTimelinePlan,
  globalTimeSec: number,
  assets: CourseVideoAssetCache,
  includeCaptions: boolean
): Promise<number> {
  const { current, prev, localTimeSec } = findPlanSlideAtTime(plan, globalTimeSec);
  const curSlide = course.slides[current.slideIndex];
  const { width, height } = plan;

  if (!curSlide) return 0;
  await syncLocalVideosForSlide(curSlide, localTimeSec, assets);

  if (
    prev &&
    current.transition !== 'none' &&
    current.transitionDurationSec > 0.02 &&
    localTimeSec < current.transitionDurationSec
  ) {
    const prevSlide = course.slides[prev.slideIndex];
    const fromCtx = fromCanvas.getContext('2d');
    const toCtx = toCanvas.getContext('2d');
    if (prevSlide && fromCtx && toCtx) {
      renderSlideFrameToCanvas(
        fromCtx,
        course,
        prevSlide,
        prev.slideIndex,
        prev.durationSec,
        prev.durationSec,
        assets,
        { width, height, includeCaptions }
      );
      renderSlideFrameToCanvas(
        toCtx,
        course,
        curSlide,
        current.slideIndex,
        localTimeSec,
        current.durationSec,
        assets,
        { width, height, includeCaptions }
      );
      const transP = localTimeSec / current.transitionDurationSec;
      compositeSlideTransition(outCtx, fromCanvas, toCanvas, current.transition, transP, width, height);
      return current.slideIndex;
    }
  }

  renderSlideFrameToCanvas(
    outCtx,
    course,
    curSlide,
    current.slideIndex,
    localTimeSec,
    current.durationSec,
    assets,
    { width, height, includeCaptions }
  );
  return current.slideIndex;
}

function mirrorToPreviewCanvas(
  sourceCanvas: HTMLCanvasElement,
  previewCanvas?: HTMLCanvasElement | null
): void {
  if (!previewCanvas) return;
  const pCtx = previewCanvas.getContext('2d');
  if (!pCtx) return;
  pCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
  pCtx.drawImage(sourceCanvas, 0, 0, previewCanvas.width, previewCanvas.height);
}

async function detectWebCodecsH264Config(
  width: number,
  height: number,
  fps: number
): Promise<VideoEncoderConfig | null> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return null;
  }
  const bitrate = width >= 1920 ? 6_500_000 : 3_800_000;
  const candidates = ['avc1.4d002a', 'avc1.420028', 'avc1.42001f', 'avc1.640028'];
  for (const codec of candidates) {
    try {
      const cfg: VideoEncoderConfig = {
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
      };
      const support = await VideoEncoder.isConfigSupported(cfg);
      if (support?.supported) return cfg;
    } catch {
      // try next codec profile
    }
  }
  return null;
}

async function detectWebCodecsAacConfig(
  sampleRate: number,
  numberOfChannels: number
): Promise<AudioEncoderConfig | null> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return null;
  }
  try {
    const cfg: AudioEncoderConfig = {
      codec: 'mp4a.40.2',
      sampleRate,
      numberOfChannels,
      bitrate: 128_000,
    };
    const support = await AudioEncoder.isConfigSupported(cfg);
    if (support?.supported) return cfg;
  } catch {
    // AAC WebCodecs unavailable
  }
  return null;
}

async function encodeViaWebCodecsMp4(
  course: Course,
  plan: VideoTimelinePlan,
  assets: CourseVideoAssetCache,
  mixedAudio: AudioBuffer | null,
  videoConfig: VideoEncoderConfig,
  options: VideoExportOptions,
  onProgress?: (p: Mp4ExportProgress) => void,
  previewCanvas?: HTMLCanvasElement | null
): Promise<{ blob: Blob; ext: 'mp4'; encoderLabel: string }> {
  const { width, height, fps, totalFrames } = plan;
  const includeCaptions = options.includeCaptions ?? true;

  const aacConfig = mixedAudio
    ? await detectWebCodecsAacConfig(mixedAudio.sampleRate, mixedAudio.numberOfChannels)
    : null;

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: 'avc',
      width,
      height,
    },
    ...(aacConfig && mixedAudio
      ? {
          audio: {
            codec: 'aac',
            numberOfChannels: mixedAudio.numberOfChannels,
            sampleRate: mixedAudio.sampleRate,
          },
        }
      : {}),
    fastStart: 'in-memory',
  });

  let encodeError: Error | null = null;
  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encodeError = err instanceof Error ? err : new Error(String(err));
    },
  });
  videoEncoder.configure(videoConfig);

  let audioEncoder: AudioEncoder | null = null;
  if (aacConfig && mixedAudio) {
    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => {
        encodeError = err instanceof Error ? err : new Error(String(err));
      },
    });
    audioEncoder.configure(aacConfig);
  }

  const renderCanvas = document.createElement('canvas');
  renderCanvas.width = width;
  renderCanvas.height = height;
  const outCtx = renderCanvas.getContext('2d');
  if (!outCtx) throw new Error('Canvas 2D tidak tersedia untuk render video.');

  const fromCanvas = document.createElement('canvas');
  fromCanvas.width = width;
  fromCanvas.height = height;
  const toCanvas = document.createElement('canvas');
  toCanvas.width = width;
  toCanvas.height = height;

  const frameDurationUs = Math.round(1_000_000 / fps);
  const keyFrameInterval = Math.max(15, fps * 2);

  for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
    if (options.signal?.aborted) {
      try {
        videoEncoder.close();
        audioEncoder?.close();
      } catch {
        // ignore
      }
      throw new Error('Ekspor video MP4 dibatalkan oleh pengguna.');
    }
    if (encodeError) throw encodeError;

    const globalTimeSec = frameIdx / fps;
    const activeSlideIdx = await renderCompositeFrameAtTime(
      outCtx,
      fromCanvas,
      toCanvas,
      course,
      plan,
      globalTimeSec,
      assets,
      includeCaptions
    );

    // Update visible modal preview smoothly every 3 frames
    if (frameIdx % 3 === 0 || frameIdx === totalFrames - 1) {
      mirrorToPreviewCanvas(renderCanvas, previewCanvas);
    }

    const frame = new VideoFrame(renderCanvas, {
      timestamp: frameIdx * frameDurationUs,
      duration: frameDurationUs,
    });
    videoEncoder.encode(frame, { keyFrame: frameIdx % keyFrameInterval === 0 });
    frame.close();

    // Backpressure + UI breathing room
    if (videoEncoder.encodeQueueSize > 8 || frameIdx % 6 === 0) {
      const pct = Math.min(86, 10 + Math.round(((frameIdx + 1) / totalFrames) * 76));
      const slideObj = course.slides[activeSlideIdx];
      onProgress?.({
        phase: 'rendering',
        percent: pct,
        currentSlideIndex: activeSlideIdx,
        totalSlides: course.slides.length,
        message: `Merender Slide ${slideObj?.numberLabel || activeSlideIdx + 1} (frame ${frameIdx + 1}/${totalFrames})...`,
      });
      await new Promise((r) => window.setTimeout(r, 0));
    }
  }

  // Encode mixed stereo audio buffer into AAC frames
  if (audioEncoder && mixedAudio) {
    onProgress?.({
      phase: 'muxing',
      percent: 90,
      currentSlideIndex: Math.max(0, course.slides.length - 1),
      totalSlides: course.slides.length,
      message: 'Mencampur narasi & musik latar (AAC 48kHz)...',
    });

    const numChannels = mixedAudio.numberOfChannels;
    const sampleRate = mixedAudio.sampleRate;
    const chunkSize = 4096;
    const totalSamples = mixedAudio.length;
    const channels = Array.from({ length: numChannels }, (_, c) => mixedAudio.getChannelData(c));

    for (let offset = 0; offset < totalSamples; offset += chunkSize) {
      if (encodeError) throw encodeError;
      const framesInChunk = Math.min(chunkSize, totalSamples - offset);
      const planar = new Float32Array(framesInChunk * numChannels);
      for (let c = 0; c < numChannels; c++) {
        planar.set(channels[c].subarray(offset, offset + framesInChunk), c * framesInChunk);
      }
      const audioData = new AudioData({
        format: 'f32-planar',
        sampleRate,
        numberOfFrames: framesInChunk,
        numberOfChannels: numChannels,
        timestamp: Math.round((offset / sampleRate) * 1_000_000),
        data: planar,
      });
      audioEncoder.encode(audioData);
      audioData.close();
      if (offset % (chunkSize * 12) === 0) {
        await new Promise((r) => window.setTimeout(r, 0));
      }
    }
    await audioEncoder.flush();
    audioEncoder.close();
  }

  onProgress?.({
    phase: 'finalizing',
    percent: 96,
    currentSlideIndex: Math.max(0, course.slides.length - 1),
    totalSlides: course.slides.length,
    message: 'Mengemas file video MP4 (H.264)...',
  });

  await videoEncoder.flush();
  videoEncoder.close();
  if (encodeError) throw encodeError;

  muxer.finalize();
  const blob = new Blob([target.buffer], { type: 'video/mp4' });
  const encoderLabel = aacConfig && mixedAudio ? 'H.264 + AAC (MP4 WYSIWYG)' : 'H.264 (MP4 WYSIWYG)';
  return { blob, ext: 'mp4', encoderLabel };
}

async function encodeViaMediaRecorderFallback(
  course: Course,
  plan: VideoTimelinePlan,
  assets: CourseVideoAssetCache,
  mixedAudio: AudioBuffer | null,
  options: VideoExportOptions,
  onProgress?: (p: Mp4ExportProgress) => void,
  previewCanvas?: HTMLCanvasElement | null
): Promise<{ blob: Blob; ext: 'mp4' | 'webm'; encoderLabel: string }> {
  const { width, height, fps, totalDurationSec } = plan;
  const includeCaptions = options.includeCaptions ?? true;

  const renderCanvas = document.createElement('canvas');
  renderCanvas.width = width;
  renderCanvas.height = height;
  const outCtx = renderCanvas.getContext('2d');
  if (!outCtx) throw new Error('Canvas 2D tidak tersedia untuk ekspor video.');

  const fromCanvas = document.createElement('canvas');
  fromCanvas.width = width;
  fromCanvas.height = height;
  const toCanvas = document.createElement('canvas');
  toCanvas.width = width;
  toCanvas.height = height;

  // Render first frame before starting captureStream
  await renderCompositeFrameAtTime(outCtx, fromCanvas, toCanvas, course, plan, 0, assets, includeCaptions);
  mirrorToPreviewCanvas(renderCanvas, previewCanvas);

  const canvasStream = renderCanvas.captureStream(fps);
  const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

  let liveAudioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;

  if (mixedAudio && typeof AudioContext !== 'undefined') {
    try {
      liveAudioCtx = new AudioContext({ sampleRate: mixedAudio.sampleRate });
      const dest = liveAudioCtx.createMediaStreamDestination();
      audioSource = liveAudioCtx.createBufferSource();
      audioSource.buffer = mixedAudio;
      audioSource.connect(dest);
      dest.stream.getAudioTracks().forEach((t) => combinedTracks.push(t));
    } catch {
      liveAudioCtx = null;
      audioSource = null;
    }
  }

  const combinedStream = new MediaStream(combinedTracks);
  const mimeCandidates = [
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4;codecs=avc1',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const mimeType =
    mimeCandidates.find((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) ||
    'video/webm';

  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: width >= 1920 ? 6_000_000 : 3_800_000,
  });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const stopPromise = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });

  recorder.start(200);
  if (audioSource && liveAudioCtx) {
    try {
      await liveAudioCtx.resume();
      audioSource.start(0);
    } catch {
      // continue video-only if audio context resume is blocked
    }
  }

  const startWall = performance.now();
  const frameStepMs = Math.max(16, Math.round(1000 / fps));

  try {
    let elapsedSec = 0;
    while (elapsedSec < totalDurationSec) {
      if (options.signal?.aborted) {
        throw new Error('Ekspor video dibatalkan oleh pengguna.');
      }
      elapsedSec = (performance.now() - startWall) / 1000;
      const clampedT = Math.min(totalDurationSec, elapsedSec);

      const activeSlideIdx = await renderCompositeFrameAtTime(
        outCtx,
        fromCanvas,
        toCanvas,
        course,
        plan,
        clampedT,
        assets,
        includeCaptions
      );
      mirrorToPreviewCanvas(renderCanvas, previewCanvas);

      const pct = Math.min(93, 12 + Math.round((clampedT / totalDurationSec) * 80));
      const slideObj = course.slides[activeSlideIdx];
      onProgress?.({
        phase: 'rendering',
        percent: pct,
        currentSlideIndex: activeSlideIdx,
        totalSlides: course.slides.length,
        message: `Merekam Slide ${slideObj?.numberLabel || activeSlideIdx + 1} (${clampedT.toFixed(1)}s / ${totalDurationSec.toFixed(1)}s)...`,
      });

      await new Promise((r) => window.setTimeout(r, frameStepMs));
    }
  } finally {
    try {
      audioSource?.stop();
    } catch {
      // ignore
    }
    try {
      await liveAudioCtx?.close();
    } catch {
      // ignore
    }
    if (recorder.state !== 'inactive') {
      recorder.stop();
    }
    combinedTracks.forEach((t) => t.stop());
  }

  onProgress?.({
    phase: 'finalizing',
    percent: 97,
    currentSlideIndex: Math.max(0, course.slides.length - 1),
    totalSlides: course.slides.length,
    message: 'Menyelesaikan berkas video WYSIWYG...',
  });

  const blob = await stopPromise;
  const isMp4 = mimeType.includes('mp4');
  const encoderLabel = isMp4
    ? 'H.264 MP4 (WYSIWYG)'
    : mimeType.includes('vp9')
    ? 'VP9 WebM (WYSIWYG)'
    : 'WebM (WYSIWYG)';
  return { blob, ext: isMp4 ? 'mp4' : 'webm', encoderLabel };
}

export async function exportCourseToMp4(
  course: Course,
  options: VideoExportOptions = {},
  onProgressArg?: (p: Mp4ExportProgress) => void,
  previewCanvas?: HTMLCanvasElement | null
): Promise<{
  blob: Blob;
  filename: string;
  durationSec: number;
  width: number;
  height: number;
  encoderLabel: string;
}> {
  const onProgress = onProgressArg ?? options.onProgress;
  const res = options.resolution ?? '720p';
  const plan = computeVideoTimelinePlan(course, options);

  onProgress?.({
    phase: 'preparing',
    percent: 4,
    currentSlideIndex: 0,
    totalSlides: course.slides.length,
    message: 'Memuat gambar, bentuk vektor, font, dan aset slide...',
  });

  const assets = await preloadCourseVideoAssets(course);

  try {
    if (options.signal?.aborted) {
      throw new Error('Ekspor video dibatalkan oleh pengguna.');
    }

    // Build and mix audio soundtrack (narration + object audio + background music with ducking & crossfade)
    let mixedAudio: AudioBuffer | null = null;
    const includeAudio = options.includeAudio !== false;
    if (includeAudio) {
      const audioSegments = computeVideoAudioMixPlan(course, plan.slides, true);
      if (audioSegments.length > 0) {
        onProgress?.({
          phase: 'preparing',
          percent: 8,
          currentSlideIndex: 0,
          totalSlides: course.slides.length,
          message: `Menyiapkan campuran audio (${audioSegments.length} trek narasi/musik)...`,
        });
        mixedAudio = await mixCourseAudioToBuffer(audioSegments, plan.totalDurationSec, 48000);
      }
    }

    // Prefer fast deterministic H.264 + AAC WebCodecs MP4 encoder; fallback to realtime MediaRecorder WYSIWYG
    const webCodecsVideoCfg = await detectWebCodecsH264Config(plan.width, plan.height, plan.fps);
    let encoded: { blob: Blob; ext: 'mp4' | 'webm'; encoderLabel: string };

    if (webCodecsVideoCfg) {
      try {
        encoded = await encodeViaWebCodecsMp4(
          course,
          plan,
          assets,
          mixedAudio,
          webCodecsVideoCfg,
          options,
          onProgress,
          previewCanvas
        );
      } catch (err) {
        if (options.signal?.aborted) throw err;
        // Graceful automatic fallback if hardware H.264 encoder rejects at runtime
        encoded = await encodeViaMediaRecorderFallback(
          course,
          plan,
          assets,
          mixedAudio,
          options,
          onProgress,
          previewCanvas
        );
      }
    } else {
      encoded = await encodeViaMediaRecorderFallback(
        course,
        plan,
        assets,
        mixedAudio,
        options,
        onProgress,
        previewCanvas
      );
    }

    onProgress?.({
      phase: 'done',
      percent: 100,
      currentSlideIndex: Math.max(0, course.slides.length - 1),
      totalSlides: course.slides.length,
      message: 'Ekspor video WYSIWYG selesai!',
    });

    const slug = (options.courseTitle || course.title || 'artikulasi-360')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 44) || 'artikulasi-360';

    return {
      blob: encoded.blob,
      filename: `${slug}-${res}.${encoded.ext}`,
      durationSec: plan.totalDurationSec,
      width: plan.width,
      height: plan.height,
      encoderLabel: encoded.encoderLabel,
    };
  } finally {
    assets.dispose();
  }
}
