import { Course } from '../types/course';
import { plainTextToRichHtml, stripRichTextToPlain } from './richText';

export interface TranslatableEntry {
  key: string;
  context: string;
  source: string;
  target: string;
}

/**
 * Extracts all human-readable translatable strings from a Course into structured keyed entries.
 */
export function extractTranslatableEntries(course: Course): TranslatableEntry[] {
  const entries: TranslatableEntry[] = [];
  const push = (key: string, context: string, val?: string) => {
    const clean = (val ?? '').trim();
    if (!clean) return;
    entries.push({ key, context, source: clean, target: clean });
  };

  push('course.title', 'Judul Kursus', course.title);
  push('course.subtitle', 'Subjudul Kursus', course.subtitle);

  course.scenes.forEach((sc, idx) => {
    push(`scene.${sc.id}.title`, `Scene ${idx + 1}`, sc.title);
  });

  course.slides.forEach((slide) => {
    const prefix = `Slide ${slide.numberLabel}`;
    push(`slide.${slide.id}.title`, `${prefix} · Judul`, slide.title);
    push(`slide.${slide.id}.notes`, `${prefix} · Catatan Narator`, slide.notes);

    if (slide.audio?.captions?.length) {
      slide.audio.captions.forEach((cue) => {
        push(`slide.${slide.id}.caption.${cue.id}`, `${prefix} · Subtitle CC`, cue.text);
      });
    }

    slide.layers.forEach((layer) => {
      layer.elements.forEach((el) => {
        const plain = el.richHtml
          ? stripRichTextToPlain(el.richHtml)
          : el.richTextHtml
          ? stripRichTextToPlain(el.richTextHtml)
          : el.text || '';
        push(`el.${slide.id}.${layer.id}.${el.id}.text`, `${prefix} · ${el.name}`, plain);
        if (el.markerTitle) {
          push(`el.${slide.id}.${layer.id}.${el.id}.markerTitle`, `${prefix} · Marker Judul`, el.markerTitle);
        }
        if (el.markerBody) {
          push(`el.${slide.id}.${layer.id}.${el.id}.markerBody`, `${prefix} · Marker Isi`, el.markerBody);
        }
        if (el.alt) {
          push(`el.${slide.id}.${layer.id}.${el.id}.alt`, `${prefix} · Alt Text`, el.alt);
        }
      });
    });

    if (slide.quiz) {
      push(`quiz.${slide.id}.question`, `${prefix} · Pertanyaan Kuis`, slide.quiz.question);
      push(`quiz.${slide.id}.instruction`, `${prefix} · Instruksi Kuis`, slide.quiz.instruction);
      push(`quiz.${slide.id}.correctFeedback`, `${prefix} · Umpan Balik Benar`, slide.quiz.correctFeedback);
      push(`quiz.${slide.id}.incorrectFeedback`, `${prefix} · Umpan Balik Salah`, slide.quiz.incorrectFeedback);
      slide.quiz.options.forEach((opt, oi) => {
        push(`quiz.${slide.id}.opt.${opt.id}.text`, `${prefix} · Opsi ${oi + 1}`, opt.text);
        if (opt.matchTarget) {
          push(`quiz.${slide.id}.opt.${opt.id}.match`, `${prefix} · Pasangan ${oi + 1}`, opt.matchTarget);
        }
      });
    }
  });

  return entries;
}

function escapeCsvCell(val: string): string {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportCourseToTranslationCsv(course: Course): string {
  const entries = extractTranslatableEntries(course);
  const header = ['ID', 'Konteks', 'Teks Asli (Sumber)', 'Terjemahan (Target)'].join(',');
  const rows = entries.map((e) =>
    [e.key, e.context, e.source, e.target].map(escapeCsvCell).join(',')
  );
  return `\uFEFF${header}\n${rows.join('\n')}`;
}

function escapeXml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function unescapeXml(str: string): string {
  return String(str ?? '')
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

export function exportCourseToXliff(
  course: Course,
  sourceLang = 'id-ID',
  targetLang = 'en-US'
): string {
  const entries = extractTranslatableEntries(course);
  const units = entries
    .map(
      (e) =>
        `      <trans-unit id="${escapeXml(e.key)}">\n` +
        `        <source>${escapeXml(e.source)}</source>\n` +
        `        <target>${escapeXml(e.target)}</target>\n` +
        `        <note>${escapeXml(e.context)}</note>\n` +
        `      </trans-unit>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<xliff version="1.2" xmlns="urn:oasis:names:tc:xliff:document:1.2">
  <file original="${escapeXml(course.id)}" source-language="${escapeXml(sourceLang)}" target-language="${escapeXml(targetLang)}" datatype="plaintext">
    <body>
${units}
    </body>
  </file>
</xliff>`;
}

/**
 * RFC-4180 compliant CSV parser for imported translation sheets.
 */
export function parseTranslationCsv(csvText: string): Record<string, string> {
  const clean = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((c) => c.trim().length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((c) => c.trim().length > 0)) rows.push(row);
  }

  const map: Record<string, string> = {};
  for (let r = 1; r < rows.length; r++) {
    const key = (rows[r][0] || '').trim();
    const target = (rows[r][3] ?? rows[r][2] ?? '').trim();
    if (key && target) map[key] = target;
  }
  return map;
}

export function parseTranslationXliff(xmlText: string): Record<string, string> {
  const map: Record<string, string> = {};
  const unitRegex = /<trans-unit\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/trans-unit>/gi;
  let match: RegExpExecArray | null;
  while ((match = unitRegex.exec(xmlText)) !== null) {
    const key = unescapeXml(match[1]).trim();
    const body = match[2];
    const targetMatch = body.match(/<target[^>]*>([\s\S]*?)<\/target>/i);
    const sourceMatch = body.match(/<source[^>]*>([\s\S]*?)<\/source>/i);
    const rawVal = targetMatch ? targetMatch[1] : sourceMatch ? sourceMatch[1] : '';
    const val = unescapeXml(rawVal).trim();
    if (key && val) map[key] = val;
  }
  return map;
}

/**
 * Applies a translation dictionary onto a Course immutably and reports how many fields changed.
 */
export function applyTranslationEntriesToCourse(
  course: Course,
  translations: Record<string, string>
): { course: Course; updatedCount: number } {
  let updatedCount = 0;
  const pick = (key: string, current?: string): string | undefined => {
    const next = translations[key];
    if (typeof next === 'string' && next.trim() && next.trim() !== (current ?? '').trim()) {
      updatedCount++;
      return next.trim();
    }
    return current;
  };

  const nextCourse: Course = {
    ...course,
    updatedAt: new Date().toISOString(),
    title: pick('course.title', course.title) ?? course.title,
    subtitle: pick('course.subtitle', course.subtitle) ?? course.subtitle,
    scenes: course.scenes.map((sc) => ({
      ...sc,
      title: pick(`scene.${sc.id}.title`, sc.title) ?? sc.title,
    })),
    slides: course.slides.map((slide) => {
      const nextAudio = slide.audio
        ? {
            ...slide.audio,
            captions: slide.audio.captions?.map((cue) => ({
              ...cue,
              text: pick(`slide.${slide.id}.caption.${cue.id}`, cue.text) ?? cue.text,
            })),
          }
        : undefined;

      const nextQuiz = slide.quiz
        ? {
            ...slide.quiz,
            question: pick(`quiz.${slide.id}.question`, slide.quiz.question) ?? slide.quiz.question,
            instruction: pick(`quiz.${slide.id}.instruction`, slide.quiz.instruction),
            correctFeedback: pick(`quiz.${slide.id}.correctFeedback`, slide.quiz.correctFeedback),
            incorrectFeedback: pick(`quiz.${slide.id}.incorrectFeedback`, slide.quiz.incorrectFeedback),
            options: slide.quiz.options.map((opt) => ({
              ...opt,
              text: pick(`quiz.${slide.id}.opt.${opt.id}.text`, opt.text) ?? opt.text,
              matchTarget: pick(`quiz.${slide.id}.opt.${opt.id}.match`, opt.matchTarget),
            })),
          }
        : undefined;

      return {
        ...slide,
        title: pick(`slide.${slide.id}.title`, slide.title) ?? slide.title,
        notes: pick(`slide.${slide.id}.notes`, slide.notes) ?? slide.notes,
        audio: nextAudio,
        quiz: nextQuiz,
        layers: slide.layers.map((layer) => ({
          ...layer,
          elements: layer.elements.map((el) => {
            const textKey = `el.${slide.id}.${layer.id}.${el.id}.text`;
            const curPlain = el.richHtml
              ? stripRichTextToPlain(el.richHtml)
              : el.richTextHtml
              ? stripRichTextToPlain(el.richTextHtml)
              : el.text || '';
            const nextText = pick(textKey, curPlain);
            const changedText = nextText !== undefined && nextText !== curPlain;

            return {
              ...el,
              ...(changedText
                ? {
                    text: nextText,
                    richHtml: el.richHtml ? plainTextToRichHtml(nextText) : el.richHtml,
                    richTextHtml: el.richTextHtml ? plainTextToRichHtml(nextText) : el.richTextHtml,
                  }
                : {}),
              markerTitle: pick(`el.${slide.id}.${layer.id}.${el.id}.markerTitle`, el.markerTitle),
              markerBody: pick(`el.${slide.id}.${layer.id}.${el.id}.markerBody`, el.markerBody),
              alt: pick(`el.${slide.id}.${layer.id}.${el.id}.alt`, el.alt),
            };
          }),
        })),
      };
    }),
  };

  return { course: nextCourse, updatedCount };
}
