import { Course, Slide } from '../types/course';
import { stripRichTextToPlain } from './richText';

export type SlideFilterType = 'all' | 'quiz' | 'hotspot' | 'scenario';

export interface CourseReadingStats {
  totalWords: number;
  estimatedMinutes: number;
  slideCount: number;
  quizCount: number;
}

export interface GradientPreset {
  id: string;
  label: string;
  value: string;
  css: string;
  fallbackHex: string;
}

export const SLIDE_GRADIENT_PRESETS: GradientPreset[] = [
  { id: 'sky-glow', label: 'Biru Awan', value: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)', css: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)', fallbackHex: '#0284C7' },
  { id: 'emerald-pro', label: 'Teal K3', value: 'linear-gradient(135deg, #059669 0%, #0F766E 100%)', css: 'linear-gradient(135deg, #059669 0%, #0F766E 100%)', fallbackHex: '#059669' },
  { id: 'ice-clean', label: 'Putih Salju', value: 'linear-gradient(135deg, #E0F2FE 0%, #FFFFFF 100%)', css: 'linear-gradient(135deg, #E0F2FE 0%, #FFFFFF 100%)', fallbackHex: '#E0F2FE' },
  { id: 'warm-cream', label: 'Krem Hangat', value: 'linear-gradient(135deg, #FEF3C7 0%, #FFFFFF 100%)', css: 'linear-gradient(135deg, #FEF3C7 0%, #FFFFFF 100%)', fallbackHex: '#FEF3C7' },
  { id: 'royal-indigo', label: 'Indigo Gelap', value: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)', css: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)', fallbackHex: '#1E1B4B' },
  { id: 'sunset-amber', label: 'Oranye Dinamis', value: 'linear-gradient(135deg, #EA580C 0%, #F59E0B 100%)', css: 'linear-gradient(135deg, #EA580C 0%, #F59E0B 100%)', fallbackHex: '#EA580C' },
];

export const ELEMENT_GRADIENT_PRESETS: GradientPreset[] = SLIDE_GRADIENT_PRESETS;

export function filterSlidesForSearch(
  slides: Slide[],
  query: string,
  filter: SlideFilterType = 'all'
): Slide[] {
  const q = query.trim().toLowerCase();
  return slides.filter((s) => {
    if (filter === 'quiz' && !s.quiz && s.layoutType !== 'quiz') return false;
    if (filter === 'hotspot' && s.layoutType !== 'hotspot') return false;
    if (filter === 'scenario' && s.layoutType !== 'scenario') return false;
    if (!q) return true;
    return (
      s.title.toLowerCase().includes(q) ||
      s.numberLabel.toLowerCase().includes(q) ||
      (s.notes || '').toLowerCase().includes(q)
    );
  });
}

export interface TextMatchItem {
  slideId: string;
  slideNumber: string;
  slideTitle: string;
  location: string;
  locationLabel: string;
  elementId?: string;
  snippet: string;
  occurrences: number;
}

export function findTextMatchesInCourse(
  course: Course,
  query: string,
  caseSensitive = false
): TextMatchItem[] {
  const q = query.trim();
  if (!q) return [];
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(escaped, caseSensitive ? 'g' : 'gi');
  const matches: TextMatchItem[] = [];

  const countIn = (txt?: string) => {
    if (!txt) return 0;
    const found = txt.match(re);
    return found ? found.length : 0;
  };

  for (const s of course.slides) {
    const cTitle = countIn(s.title);
    if (cTitle > 0) {
      matches.push({ slideId: s.id, slideNumber: s.numberLabel, slideTitle: s.title, location: 'Judul Slide', locationLabel: 'Judul Slide', snippet: s.title, occurrences: cTitle });
    }
    const cNotes = countIn(s.notes);
    if (cNotes > 0) {
      matches.push({ slideId: s.id, slideNumber: s.numberLabel, slideTitle: s.title, location: 'Catatan Narasi', locationLabel: 'Catatan Narasi', snippet: s.notes.slice(0, 120), occurrences: cNotes });
    }
    if (s.quiz) {
      const cQ = countIn(s.quiz.question);
      if (cQ > 0) {
        matches.push({ slideId: s.id, slideNumber: s.numberLabel, slideTitle: s.title, location: 'Pertanyaan Kuis', locationLabel: 'Pertanyaan Kuis', snippet: s.quiz.question.slice(0, 120), occurrences: cQ });
      }
    }
    for (const l of s.layers) {
      for (const el of l.elements) {
        const plain = el.text || stripRichTextToPlain(el.richHtml || el.richTextHtml);
        const cEl = countIn(plain);
        if (cEl > 0) {
          const loc = `${l.name} · ${el.name}`;
          matches.push({
            slideId: s.id,
            slideNumber: s.numberLabel,
            slideTitle: s.title,
            location: loc,
            locationLabel: loc,
            elementId: el.id,
            snippet: plain.slice(0, 120),
            occurrences: cEl,
          });
        }
      }
    }
  }
  return matches;
}

export function replaceTextInCourse(
  course: Course,
  findStr: string,
  replaceStr: string,
  caseSensitive = false
): { course: Course; replacements: number; replacedCount: number } {
  const q = findStr.trim();
  if (!q) return { course, replacements: 0, replacedCount: 0 };
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(escaped, caseSensitive ? 'g' : 'gi');
  let count = 0;

  const swap = (txt?: string): string | undefined => {
    if (!txt) return txt;
    return txt.replace(re, () => {
      count++;
      return replaceStr;
    });
  };

  const slides = course.slides.map((s) => ({
    ...s,
    title: swap(s.title) || s.title,
    notes: swap(s.notes) || '',
    quiz: s.quiz
      ? {
          ...s.quiz,
          question: swap(s.quiz.question) || s.quiz.question,
          options: s.quiz.options.map((o) => ({ ...o, text: swap(o.text) || o.text })),
        }
      : undefined,
    layers: s.layers.map((l) => ({
      ...l,
      elements: l.elements.map((el) => ({
        ...el,
        text: swap(el.text),
        markerTitle: swap(el.markerTitle),
        markerBody: swap(el.markerBody),
      })),
    })),
  }));

  return {
    course: { ...course, slides, updatedAt: new Date().toISOString() },
    replacements: count,
    replacedCount: count,
  };
}

export function computeCourseReadingStats(course: Course): CourseReadingStats {
  let words = 0;
  let quizCount = 0;
  const countWords = (txt?: string) => {
    if (!txt) return 0;
    return txt.trim().split(/\s+/).filter(Boolean).length;
  };

  for (const s of course.slides) {
    words += countWords(s.title) + countWords(s.notes);
    if (s.quiz) {
      quizCount++;
      words += countWords(s.quiz.question);
      for (const o of s.quiz.options) words += countWords(o.text);
    }
    for (const l of s.layers) {
      for (const el of l.elements) {
        words += countWords(el.text) + countWords(el.markerTitle) + countWords(el.markerBody);
      }
    }
  }

  return {
    totalWords: words,
    estimatedMinutes: Math.max(1, Math.ceil(words / 130) + quizCount),
    slideCount: course.slides.length,
    quizCount,
  };
}

export function extractCourseColorSwatches(
  course: Course,
  recentColors: string[] = []
): string[] {
  const colors = new Set<string>();
  const add = (c?: string) => {
    if (c && /^#[0-9a-fA-F]{6}$/.test(c.trim())) {
      colors.add(c.trim().toUpperCase());
    }
  };
  for (const rc of recentColors) add(rc);
  add(course.settings.themeColor);
  add(course.slideMaster?.primaryColor);
  add(course.slideMaster?.secondaryColor);
  add(course.slideMaster?.headingColor);
  for (const s of course.slides) {
    add(s.backgroundColor);
    for (const l of s.layers) {
      for (const el of l.elements) {
        add(el.bgColor);
        add(el.textColor);
        add(el.borderColor);
      }
    }
  }
  const fallback = ['#0284C7', '#0F172A', '#10B981', '#F59E0B', '#DC2626', '#7C3AED'];
  for (const f of fallback) colors.add(f);
  return Array.from(colors).slice(0, 12);
}

export function computeFittedAspectSize(
  naturalW: number,
  naturalH: number,
  maxW = 540,
  maxH = 340,
  fallbackW = 420,
  fallbackH = 240
): { width: number; height: number } {
  if (!naturalW || !naturalH) return { width: fallbackW, height: fallbackH };
  const scale = Math.min(1, maxW / naturalW, maxH / naturalH);
  return {
    width: Math.max(80, Math.round(naturalW * scale)),
    height: Math.max(60, Math.round(naturalH * scale)),
  };
}

export function probeVideoMetadata(
  src: string
): Promise<{ width: number; height: number; duration: number }> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') {
      resolve({ width: 480, height: 270, duration: 15 });
      return;
    }
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.onloadedmetadata = () => {
      resolve({
        width: video.videoWidth || 480,
        height: video.videoHeight || 270,
        duration: Number.isFinite(video.duration) && video.duration > 0 ? Math.ceil(video.duration) : 15,
      });
    };
    video.onerror = () => resolve({ width: 480, height: 270, duration: 15 });
    video.src = src;
  });
}
