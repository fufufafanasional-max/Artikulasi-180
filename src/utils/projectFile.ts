import JSZip from 'jszip';
import { Course } from '../types/course';

export interface CourseStorageBreakdown {
  totalBytes: number;
  formattedTotal: string;
  imagesBytes: number;
  imageBytes: number;
  audioBytes: number;
  videoBytes: number;
  structureBytes: number;
  imageCount: number;
  audioCount: number;
  videoCount: number;
}

export interface ProjectArchiveResult {
  blob: Blob;
  compressedBytes: number;
  uncompressedBytes: number;
  mediaCount: number;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function buildProjectFilename(title: string): string {
  const slug = (title || 'proyek-artikulasi-360')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return `${slug || 'artikulasi-360'}.story`;
}

export async function buildProjectArchiveBlob(course: Course): Promise<ProjectArchiveResult> {
  const breakdown = estimateCourseStorageBreakdown(course);
  const jsonStr = JSON.stringify(
    { version: 2, app: 'artikulasi-360', savedAt: new Date().toISOString(), course },
    null,
    2
  );
  const zip = new JSZip();
  zip.file('artikulasi-project.json', jsonStr);
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  return {
    blob,
    compressedBytes: blob.size,
    uncompressedBytes: jsonStr.length,
    mediaCount: breakdown.imageCount + breakdown.audioCount + breakdown.videoCount,
  };
}

export async function parseProjectArchiveInput(
  input: File | ArrayBuffer | Uint8Array | string
): Promise<Course> {
  if (typeof input === 'string') {
    const parsed = JSON.parse(input);
    const course = (parsed.course ?? parsed) as Course;
    if (!course || !Array.isArray(course.slides)) {
      throw new Error('Format JSON proyek tidak valid.');
    }
    return course;
  }

  let buf: ArrayBuffer;
  if (input instanceof ArrayBuffer) {
    buf = input;
  } else if (input instanceof Uint8Array) {
    buf = input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength) as ArrayBuffer;
  } else {
    buf = await input.arrayBuffer();
  }

  // Check if ZIP magic bytes PK\x03\x04
  const head = new Uint8Array(buf.slice(0, 4));
  const isZip = head[0] === 0x50 && head[1] === 0x4b;

  if (!isZip) {
    const text = new TextDecoder('utf-8').decode(buf);
    const parsed = JSON.parse(text);
    const course = (parsed.course ?? parsed) as Course;
    if (!course || !Array.isArray(course.slides)) {
      throw new Error('Format JSON proyek tidak valid.');
    }
    return course;
  }

  const zip = await JSZip.loadAsync(buf);
  const entry =
    zip.file('artikulasi-project.json') ??
    zip.file('karyaline-project.json') ??
    zip.file('project.json') ??
    zip.file('course-data.json');
  if (!entry) {
    throw new Error('Berkas arsip .story tidak mengandung data proyek JSON.');
  }
  const parsed = JSON.parse(await entry.async('string'));
  const course = (parsed.course ?? parsed) as Course;
  if (!course || !Array.isArray(course.slides)) {
    throw new Error('Struktur kursus di dalam arsip .story tidak valid.');
  }
  return course;
}

export function estimateCourseStorageBreakdown(course: Course): CourseStorageBreakdown {
  let imagesBytes = 0;
  let audioBytes = 0;
  let videoBytes = 0;
  let imageCount = 0;
  let audioCount = 0;
  let videoCount = 0;

  const measureData = (src?: string) => (src && src.startsWith('data:') ? src.length : 0);

  for (const s of course.slides) {
    if (s.backgroundImage) {
      imageCount++;
      imagesBytes += measureData(s.backgroundImage);
    }
    if (s.audio?.src) {
      audioCount++;
      audioBytes += measureData(s.audio.src);
    }
    for (const l of s.layers) {
      if (l.audio?.src) {
        audioCount++;
        audioBytes += measureData(l.audio.src);
      }
      for (const el of l.elements) {
        if (el.type === 'image' && el.src) {
          imageCount++;
          imagesBytes += measureData(el.src);
        } else if (el.type === 'video' && el.src) {
          videoCount++;
          videoBytes += measureData(el.src);
        }
      }
    }
  }

  const totalBytes = JSON.stringify(course).length;
  const structureBytes = Math.max(0, totalBytes - imagesBytes - audioBytes - videoBytes);
  return {
    totalBytes,
    formattedTotal: formatBytes(totalBytes),
    imagesBytes,
    imageBytes: imagesBytes,
    audioBytes,
    videoBytes,
    structureBytes,
    imageCount,
    audioCount,
    videoCount,
  };
}
