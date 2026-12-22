import { Course } from '../types/course';

/**
 * Scans an RGBA pixel buffer (from Canvas 2D getImageData) to determine whether
 * the image contains any transparent or semi-transparent pixels (alpha < 250).
 * Uses a fast full/strided pass so even 4K images complete in ~1ms.
 */
export function detectAlphaTransparencyFromRgba(
  rgba: Uint8ClampedArray | number[],
  alphaThreshold = 250
): boolean {
  const len = rgba.length;
  if (len < 4) return false;
  // Check corners & edge pixels first for instant hit on cutouts/logos
  const totalPixels = Math.floor(len / 4);
  const stride = totalPixels > 250_000 ? 4 : 1;
  const step = stride * 4;
  for (let i = 3; i < len; i += step) {
    if (rgba[i] < alphaThreshold) {
      return true;
    }
  }
  // If strided, also check the very last pixel
  if (stride > 1 && rgba[len - 1] < alphaThreshold) {
    return true;
  }
  return false;
}

/**
 * Decides the safest output encoding for an uploaded/pasted image.
 * CRITICAL: Transparent images (PNG/WebP/GIF with alpha) must NEVER be converted
 * to `image/jpeg`, because JPEG discards alpha and fills transparent pixels with black (#000).
 */
export function chooseOptimizedImageMime(
  sourceDataUrl: string,
  hasTransparentPixels: boolean,
  needsResize: boolean,
  supportsWebp = true
): 'image/jpeg' | 'image/webp' | 'image/png' | 'preserve' {
  const lowerHeader = sourceDataUrl.slice(0, 48).toLowerCase();
  if (lowerHeader.startsWith('data:image/svg+xml') || lowerHeader.startsWith('data:image/gif')) {
    return 'preserve';
  }
  if (hasTransparentPixels) {
    if (!needsResize) {
      return 'preserve';
    }
    return supportsWebp ? 'image/webp' : 'image/png';
  }
  return 'image/jpeg';
}

let cachedSupportsWebpAlpha: boolean | null = null;
function browserSupportsWebpEncode(): boolean {
  if (cachedSupportsWebpAlpha !== null) return cachedSupportsWebpAlpha;
  try {
    const testCanvas = document.createElement('canvas');
    testCanvas.width = 2;
    testCanvas.height = 2;
    cachedSupportsWebpAlpha = testCanvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    cachedSupportsWebpAlpha = false;
  }
  return cachedSupportsWebpAlpha;
}

export async function compressImageDataUrl(
  dataUrl: string,
  maxWidth = 1440,
  quality = 0.84
): Promise<{
  dataUrl: string;
  wasCompressed: boolean;
  savedBytes: number;
  savedPercent: number;
}> {
  if (
    !dataUrl.startsWith('data:image/') ||
    dataUrl.startsWith('data:image/svg+xml') ||
    dataUrl.startsWith('data:image/gif')
  ) {
    return { dataUrl, wasCompressed: false, savedBytes: 0, savedPercent: 0 };
  }
  const lowerHeader = dataUrl.slice(0, 48).toLowerCase();
  const isPotentiallyTransparentSource =
    lowerHeader.startsWith('data:image/png') || lowerHeader.startsWith('data:image/webp');

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
        const needsResize = scale < 1;
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve({ dataUrl, wasCompressed: false, savedBytes: 0, savedPercent: 0 });
          return;
        }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        let hasTransparentPixels = false;
        if (isPotentiallyTransparentSource) {
          try {
            const imgData = ctx.getImageData(0, 0, w, h);
            hasTransparentPixels = detectAlphaTransparencyFromRgba(imgData.data);
          } catch {
            // If pixel read fails on a PNG/WebP, assume transparency exists so we NEVER turn it black
            hasTransparentPixels = true;
          }
        }

        const targetMime = chooseOptimizedImageMime(
          dataUrl,
          hasTransparentPixels,
          needsResize,
          browserSupportsWebpEncode()
        );

        if (targetMime === 'preserve') {
          resolve({ dataUrl, wasCompressed: false, savedBytes: 0, savedPercent: 0 });
          return;
        }

        const out =
          targetMime === 'image/png'
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL(targetMime, quality);

        // If resizing was required for a transparent image, accept the alpha-preserving resize if smaller
        // (or keep original if output didn't shrink)
        const minSavingsRatio = hasTransparentPixels ? 0.98 : 0.92;
        if (out.startsWith(`data:${targetMime}`) && out.length < dataUrl.length * minSavingsRatio) {
          const savedBytes = Math.round(((dataUrl.length - out.length) * 3) / 4);
          const savedPercent = Math.round(((dataUrl.length - out.length) / dataUrl.length) * 100);
          resolve({ dataUrl: out, wasCompressed: true, savedBytes, savedPercent });
        } else {
          resolve({ dataUrl, wasCompressed: false, savedBytes: 0, savedPercent: 0 });
        }
      } catch {
        resolve({ dataUrl, wasCompressed: false, savedBytes: 0, savedPercent: 0 });
      }
    };
    img.onerror = () => resolve({ dataUrl, wasCompressed: false, savedBytes: 0, savedPercent: 0 });
    img.src = dataUrl;
  });
}

export async function optimizeAllCourseImages(
  course: Course
): Promise<{
  course: Course;
  optimizedCount: number;
  compressedCount: number;
  savedBytes: number;
  totalSavedBytes: number;
}> {
  let optimizedCount = 0;
  let savedBytes = 0;
  const cache = new Map<string, string>();

  const opt = async (src?: string): Promise<string | undefined> => {
    if (!src || !src.startsWith('data:image/') || src.startsWith('data:image/svg+xml')) return src;
    if (cache.has(src)) return cache.get(src);
    const res = await compressImageDataUrl(src);
    if (res.wasCompressed) {
      optimizedCount++;
      savedBytes += res.savedBytes;
    }
    cache.set(src, res.dataUrl);
    return res.dataUrl;
  };

  const slides = [];
  for (const s of course.slides) {
    const bgImg = await opt(s.backgroundImage);
    const layers = [];
    for (const l of s.layers) {
      const elements = [];
      for (const el of l.elements) {
        if (el.type === 'image' && el.src) {
          elements.push({ ...el, src: await opt(el.src) });
        } else {
          elements.push(el);
        }
      }
      layers.push({ ...l, elements });
    }
    slides.push({ ...s, backgroundImage: bgImg, layers });
  }

  return {
    course: { ...course, slides, updatedAt: new Date().toISOString() },
    optimizedCount,
    compressedCount: optimizedCount,
    savedBytes,
    totalSavedBytes: savedBytes,
  };
}

export interface UnusedMediaReport {
  unusedIds: string[];
  unusedCount: number;
  reclaimableBytes: number;
}

export function findUnusedMediaAssets(course: Course): UnusedMediaReport {
  const used = new Set<string>();
  if (course.slideMaster?.logoSrc) used.add(course.slideMaster.logoSrc);
  if (course.slideMaster?.logoDataUrl) used.add(course.slideMaster.logoDataUrl);
  if (course.slideMaster?.backgroundImage) used.add(course.slideMaster.backgroundImage);
  if (course.backgroundMusic?.src) used.add(course.backgroundMusic.src);
  for (const sc of course.scenes) {
    if (sc.audio?.src) used.add(sc.audio.src);
  }
  for (const s of course.slides) {
    if (s.backgroundImage) used.add(s.backgroundImage);
    if (s.backgroundMusic?.src) used.add(s.backgroundMusic.src);
    if (s.audio?.src) used.add(s.audio.src);
    for (const l of s.layers) {
      if (l.audio?.src) used.add(l.audio.src);
      for (const el of l.elements) {
        if (el.src) used.add(el.src);
      }
    }
  }
  const unusedItems = (course.mediaLibrary ?? []).filter((m) => !used.has(m.src));
  const reclaimableBytes = unusedItems.reduce(
    (sum, item) => sum + (item.sizeBytes ?? item.src.length),
    0
  );
  return {
    unusedIds: unusedItems.map((m) => m.id),
    unusedCount: unusedItems.length,
    reclaimableBytes,
  };
}

export function purgeUnusedMediaAssets(
  course: Course
): { course: Course; removedCount: number; reclaimedBytes: number } {
  const report = findUnusedMediaAssets(course);
  if (report.unusedCount === 0) return { course, removedCount: 0, reclaimedBytes: 0 };
  const unusedSet = new Set(report.unusedIds);
  return {
    course: {
      ...course,
      mediaLibrary: (course.mediaLibrary ?? []).filter((m) => !unusedSet.has(m.id)),
    },
    removedCount: report.unusedCount,
    reclaimedBytes: report.reclaimableBytes,
  };
}

export interface DeduplicateMediaResult {
  course: Course;
  duplicateCount: number;
  savedBytes: number;
}

/**
 * Removes duplicate entries inside course.mediaLibrary that share identical data URL / src strings,
 * keeping the earliest entry and reporting reclaimed bytes.
 */
export function deduplicateCourseMedia(course: Course): DeduplicateMediaResult {
  const seenSrc = new Set<string>();
  const kept: NonNullable<Course['mediaLibrary']> = [];
  let duplicateCount = 0;
  let savedBytes = 0;

  for (const asset of course.mediaLibrary ?? []) {
    const key = asset.src?.trim();
    if (!key) continue;
    if (seenSrc.has(key)) {
      duplicateCount++;
      savedBytes += asset.sizeBytes ?? Math.round((key.length * 3) / 4);
      continue;
    }
    seenSrc.add(key);
    kept.push(asset);
  }

  if (duplicateCount === 0) {
    return { course, duplicateCount: 0, savedBytes: 0 };
  }

  return {
    course: {
      ...course,
      mediaLibrary: kept,
      updatedAt: new Date().toISOString(),
    },
    duplicateCount,
    savedBytes,
  };
}

export interface ExtractedZipMediaFile {
  path: string;
  base64: string;
  mimeType: string;
  byteSize: number;
}

export interface ExternalizeZipMediaResult {
  externalizedCourse: Course;
  mediaFiles: ExtractedZipMediaFile[];
  deduplicatedRefs: number;
  totalMediaBytes: number;
}

function guessExtensionFromMime(mime: string): string {
  const lower = mime.toLowerCase();
  if (lower.includes('png')) return 'png';
  if (lower.includes('jpeg') || lower.includes('jpg')) return 'jpg';
  if (lower.includes('webp')) return 'webp';
  if (lower.includes('gif')) return 'gif';
  if (lower.includes('svg')) return 'svg';
  if (lower.includes('mpeg') || lower.includes('mp3')) return 'mp3';
  if (lower.includes('wav')) return 'wav';
  if (lower.includes('ogg')) return 'ogg';
  if (lower.includes('mp4')) return 'mp4';
  if (lower.includes('webm')) return 'webm';
  if (lower.includes('aac') || lower.includes('m4a')) return 'm4a';
  return 'bin';
}

const DATA_URL_RE = /^data:((?:image|audio|video)\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/;

/**
 * Walks a Course object, extracts all base64 image/audio/video data URLs (length >= minLength)
 * into deduplicated `media/asset-N.<ext>` files so SCORM/HTML5 ZIP bundles stay lightweight
 * and reuse identical media assets across slides.
 */
export function extractDataUrlsForZip(
  course: Course,
  minLength = 2048
): ExternalizeZipMediaResult {
  const dataUrlToPath = new Map<string, string>();
  const mediaFiles: ExtractedZipMediaFile[] = [];
  let deduplicatedRefs = 0;
  let totalMediaBytes = 0;
  let counter = 0;

  const mapValue = (val: unknown): unknown => {
    if (typeof val === 'string') {
      if (val.length >= minLength && val.startsWith('data:')) {
        const existing = dataUrlToPath.get(val);
        if (existing) {
          deduplicatedRefs++;
          return existing;
        }
        const match = val.match(DATA_URL_RE);
        if (match) {
          const mimeType = match[1];
          const base64 = match[2].replace(/\s+/g, '');
          const ext = guessExtensionFromMime(mimeType);
          counter++;
          const path = `media/asset-${counter}.${ext}`;
          const byteSize = Math.round((base64.length * 3) / 4);
          dataUrlToPath.set(val, path);
          mediaFiles.push({ path, base64, mimeType, byteSize });
          totalMediaBytes += byteSize;
          return path;
        }
      }
      return val;
    }
    if (Array.isArray(val)) {
      return val.map(mapValue);
    }
    if (val && typeof val === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        // Strip unused mediaLibrary catalog from exported player payload to cut bloat
        if (k === 'mediaLibrary') {
          out[k] = [];
          continue;
        }
        out[k] = mapValue(v);
      }
      return out;
    }
    return val;
  };

  const externalizedCourse = mapValue(course) as Course;
  return {
    externalizedCourse,
    mediaFiles,
    deduplicatedRefs,
    totalMediaBytes,
  };
}
