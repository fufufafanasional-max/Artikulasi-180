import { Course, Slide, SlideTrigger } from '../types/course';
import {
  preloadCourseVideoAssets,
  renderSlideFrameToCanvas,
  VIDEO_STAGE_H,
  VIDEO_STAGE_W,
} from './videoCanvasRenderer';

export interface StoryboardExportOptions {
  courseTitle?: string;
  includeNotes?: boolean;
  includeQuizAnswerKeys?: boolean;
  includeTriggers?: boolean;
  includeSlideLayers?: boolean;
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDurationSeconds(totalSec: number): string {
  const safe = Math.max(0, Math.round(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins <= 0) return `${secs} dtk`;
  return `${mins} mnt ${secs} dtk`;
}

function describeTrigger(trigger: SlideTrigger, slide: Slide, course: Course): string {
  const eventLabels: Record<string, string> = {
    click: 'Saat diklik',
    hover: 'Saat kursor di atas',
    'timeline-start': 'Saat slide dimulai',
    'timeline-end': 'Saat timeline selesai',
    'variable-change': 'Saat variabel berubah',
    keypress: 'Saat tombol ditekan',
    'quiz-submit': 'Saat kuis dikirim',
  };
  const actionLabels: Record<string, string> = {
    'jump-slide': 'Pindah ke slide',
    'jump-scene': 'Pindah ke scene',
    'next-slide': 'Slide berikutnya',
    'prev-slide': 'Slide sebelumnya',
    'show-layer': 'Tampilkan layer',
    'hide-layer': 'Sembunyikan layer',
    'change-state': 'Ubah state objek',
    'set-variable': 'Atur variabel',
    'play-sfx': 'Putar Sound Effect',
    'complete-course': 'Tandai kursus selesai',
  };

  const baseLayer = slide.layers.find((l) => l.kind === 'base') ?? slide.layers[0];
  const srcEl = trigger.sourceElementId
    ? baseLayer?.elements.find((e) => e.id === trigger.sourceElementId)?.name
    : undefined;

  let targetDesc = '';
  if (trigger.action === 'jump-slide' && trigger.targetId) {
    const tSlide = course.slides.find((s) => s.id === trigger.targetId);
    targetDesc = tSlide ? ` "${tSlide.numberLabel} ${tSlide.title}"` : '';
  } else if (trigger.action === 'jump-scene' && trigger.targetId) {
    const tScene = course.scenes.find((sc) => sc.id === trigger.targetId);
    targetDesc = tScene ? ` "${tScene.title}"` : '';
  } else if (
    (trigger.action === 'show-layer' || trigger.action === 'hide-layer') &&
    trigger.targetId
  ) {
    const tLayer = slide.layers.find((l) => l.id === trigger.targetId);
    targetDesc = tLayer ? ` "${tLayer.name}"` : '';
  } else if (trigger.action === 'set-variable' && trigger.variableName) {
    targetDesc = ` ${trigger.variableName} = ${String(trigger.variableValue ?? trigger.value ?? '')}`;
  } else if (trigger.action === 'play-sfx' && (trigger.sfxId || trigger.targetId)) {
    targetDesc = ` "${trigger.sfxId || trigger.targetId}"`;
  } else if (trigger.url) {
    targetDesc = ` (${trigger.url})`;
  }

  const ev = eventLabels[trigger.event] || trigger.event;
  const act = actionLabels[trigger.action] || trigger.action;
  return `${ev}${srcEl ? ` (${srcEl})` : ''} → ${act}${targetDesc}`;
}

function renderQuizSectionHtml(slide: Slide, includeAnswerKeys: boolean): string {
  const quiz = slide.quiz;
  if (!quiz) return '';

  const typeLabelMap: Record<string, string> = {
    'multiple-choice': 'Pilihan Ganda',
    'multi-select': 'Multi-Jawaban',
    'true-false': 'Benar / Salah',
    'fill-blank': 'Isian Singkat',
    'drag-drop': 'Tarik & Lepas',
    matching: 'Menjodohkan',
    sequence: 'Mengurutkan',
    'numeric-scale': 'Skala Numerik',
    poll: 'Polling Interaktif',
  };
  const quizTypeLabel = typeLabelMap[quiz.quizType] || quiz.quizType;

  let bodyHtml = '';
  if (quiz.quizType === 'fill-blank') {
    const accepted =
      quiz.acceptedAnswers && quiz.acceptedAnswers.length > 0
        ? quiz.acceptedAnswers
        : quiz.acceptedAnswer
        ? [quiz.acceptedAnswer]
        : [];
    bodyHtml =
      includeAnswerKeys && accepted.length > 0
        ? `<div class="kv-note"><strong>Jawaban Diterima:</strong> ${escapeHtml(
            accepted.join(' / ')
          )}</div>`
        : `<div class="kv-note"><em>Isian singkat peserta.</em></div>`;
  } else if (quiz.quizType === 'numeric-scale') {
    const rangeStr = `${quiz.scaleMin ?? 1} – ${quiz.scaleMax ?? 10}`;
    const keyStr =
      includeAnswerKeys && quiz.expectedNumericAnswer !== undefined
        ? ` · <strong>Target:</strong> ${quiz.expectedNumericAnswer}`
        : '';
    bodyHtml = `<div class="kv-note"><strong>Rentang Skala:</strong> ${escapeHtml(
      rangeStr
    )}${keyStr}</div>`;
  } else if (quiz.quizType === 'matching' && quiz.options.length > 0) {
    bodyHtml = `<ul class="quiz-list">${quiz.options
      .map(
        (opt) =>
          `<li class="quiz-choice">${escapeHtml(opt.text)} ${
            includeAnswerKeys && opt.matchTarget
              ? `→ <strong>${escapeHtml(opt.matchTarget)}</strong>`
              : '→ [ ... ]'
          }</li>`
      )
      .join('')}</ul>`;
  } else if (quiz.quizType === 'drag-drop' && quiz.options.length > 0) {
    bodyHtml = `<ul class="quiz-list">${quiz.options
      .map(
        (opt) =>
          `<li class="quiz-choice">${escapeHtml(opt.text)}${
            includeAnswerKeys && opt.dropZone
              ? ` → <strong>${escapeHtml(opt.dropZone)}</strong>`
              : ''
          }</li>`
      )
      .join('')}</ul>`;
  } else if (quiz.quizType === 'sequence' && quiz.options.length > 0) {
    const ordered = [...quiz.options].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
    bodyHtml = `<ol class="quiz-list">${ordered
      .map(
        (opt, i) =>
          `<li class="quiz-choice"><span class="choice-letter">${i + 1}.</span><span class="choice-text">${escapeHtml(
            opt.text
          )}</span></li>`
      )
      .join('')}</ol>`;
  } else if (quiz.options && quiz.options.length > 0) {
    const items = quiz.options
      .map((opt, idx) => {
        const letter = String.fromCharCode(65 + idx);
        const isCorrect = Boolean(opt.isCorrect);
        const badge =
          includeAnswerKeys && isCorrect && quiz.quizType !== 'poll'
            ? '<span class="key-badge">✓ Kunci</span>'
            : '';
        return `<li class="quiz-choice ${
          includeAnswerKeys && isCorrect && quiz.quizType !== 'poll' ? 'is-correct' : ''
        }">
          <span class="choice-letter">${letter}.</span>
          <span class="choice-text">${escapeHtml(opt.text)}</span>
          ${badge}
        </li>`;
      })
      .join('');
    bodyHtml = `<ul class="quiz-list">${items}</ul>`;
  }

  const feedbackHtml =
    includeAnswerKeys && (quiz.correctFeedback || quiz.incorrectFeedback)
      ? `<div class="feedback-box">
          ${
            quiz.correctFeedback
              ? `<div><strong>Umpan Balik Benar:</strong> ${escapeHtml(quiz.correctFeedback)}</div>`
              : ''
          }
          ${
            quiz.incorrectFeedback
              ? `<div><strong>Umpan Balik Salah:</strong> ${escapeHtml(quiz.incorrectFeedback)}</div>`
              : ''
          }
        </div>`
      : '';

  return `<div class="meta-block quiz-block">
    <div class="meta-label">Kuis Interaktif · ${escapeHtml(quizTypeLabel)} (${quiz.points ?? 10} poin)</div>
    <div class="quiz-prompt">${escapeHtml(quiz.question)}</div>
    ${bodyHtml}
    ${feedbackHtml}
  </div>`;
}

/**
 * Pure builder that constructs a print-ready A4 Landscape Storyboard & Handout HTML document.
 * Designed to print cleanly to PDF via browser print dialog (hidden iframe) or standalone download.
 */
export function buildStoryboardHtml(
  course: Course,
  slideSnapshots: Record<string, string>,
  options: StoryboardExportOptions = {}
): string {
  const {
    courseTitle = course.title,
    includeNotes = true,
    includeQuizAnswerKeys = true,
    includeTriggers = true,
    includeSlideLayers = true,
  } = options;

  const sceneMap = new Map(course.scenes.map((sc) => [sc.id, sc.title]));
  const totalSlides = course.slides.length;
  const quizSlidesCount = course.slides.filter((s) => Boolean(s.quiz)).length;
  const totalDurationSec = course.slides.reduce((acc, s) => acc + Math.max(3, s.duration || 10), 0);
  const generatedDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const brandColor = course.settings.themeColor || '#0284C7';

  const slideCardsHtml = course.slides
    .map((slide, idx) => {
      const sceneTitle = sceneMap.get(slide.sceneId) || 'Scene Utama';
      const snapshotUri = slideSnapshots[slide.id];
      const baseLayer = slide.layers.find((l) => l.kind === 'base') ?? slide.layers[0];
      const extraLayers = slide.layers.filter((l) => l.kind !== 'base');

      const previewHtml = snapshotUri
        ? `<img src="${snapshotUri}" alt="Pratinjau Slide ${escapeHtml(
            slide.numberLabel
          )}" class="slide-thumb" />`
        : `<div class="slide-thumb-fallback">
            <div class="fallback-title">${escapeHtml(slide.title)}</div>
            <div class="fallback-sub">${baseLayer?.elements.length ?? 0} objek kanvas</div>
          </div>`;

      const notesParts: string[] = [];
      if (slide.notes?.trim()) notesParts.push(slide.notes.trim());
      if (slide.audio?.captions?.length) {
        const ccText = slide.audio.captions
          .map((c) => c.text)
          .filter(Boolean)
          .join(' ');
        if (ccText && !notesParts.includes(ccText)) notesParts.push(`Subtitle: ${ccText}`);
      }
      const notesHtml = includeNotes
        ? `<div class="meta-block">
            <div class="meta-label">Catatan & Skrip Narasi${
              slide.audio?.name ? ` · Audio: ${escapeHtml(slide.audio.name)}` : ''
            }</div>
            <div class="meta-body">${
              notesParts.length > 0
                ? escapeHtml(notesParts.join('\n\n')).replace(/\n/g, '<br/>')
                : '<span class="muted">Tidak ada catatan narasi pada slide ini.</span>'
            }</div>
          </div>`
        : '';

      const quizHtml = renderQuizSectionHtml(slide, includeQuizAnswerKeys);

      const triggersHtml =
        includeTriggers && slide.triggers.length > 0
          ? `<div class="meta-block">
              <div class="meta-label">Interaksi & Trigger (${slide.triggers.length})</div>
              <ul class="trigger-list">${slide.triggers
                .map((tr) => `<li>${escapeHtml(describeTrigger(tr, slide, course))}</li>`)
                .join('')}</ul>
            </div>`
          : '';

      const layersHtml =
        includeSlideLayers && extraLayers.length > 0
          ? `<div class="meta-block">
              <div class="meta-label">Layer Tambahan (${extraLayers.length})</div>
              <div class="meta-body">${extraLayers
                .map((l) => `${escapeHtml(l.name)} (${l.elements.length} objek)`)
                .join(' · ')}</div>
            </div>`
          : '';

      return `<section class="slide-card">
        <header class="slide-card-head">
          <div class="slide-head-left">
            <span class="slide-badge">${escapeHtml(slide.numberLabel || String(idx + 1))}</span>
            <div>
              <div class="slide-title">${escapeHtml(slide.title)}</div>
              <div class="slide-scene">${escapeHtml(sceneTitle)}</div>
            </div>
          </div>
          <div class="slide-head-meta">
            <span>Durasi: ${Math.max(1, Math.round(slide.duration || 10))} dtk</span>
            <span>Transisi: ${escapeHtml(slide.transition || 'fade')}</span>
            <span>${baseLayer?.elements.length ?? 0} objek</span>
          </div>
        </header>
        <div class="slide-card-grid">
          <div class="slide-preview-col">
            ${previewHtml}
          </div>
          <div class="slide-meta-col">
            ${notesHtml}
            ${quizHtml}
            ${triggersHtml}
            ${layersHtml}
          </div>
        </div>
      </section>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Storyboard — ${escapeHtml(courseTitle)}</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 12mm;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 20px 24px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      color: #0F172A;
      background: #F8FAFC;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .doc-cover {
      background: #0F172A;
      color: #FFFFFF;
      border-radius: 12px;
      padding: 20px 24px;
      margin-bottom: 18px;
      border-top: 5px solid ${escapeHtml(brandColor)};
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 20px;
    }
    .doc-kicker {
      font-size: 10px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #94A3B8;
      font-weight: 700;
      margin-bottom: 6px;
    }
    .doc-title {
      font-size: 22px;
      font-weight: 800;
      margin: 0 0 6px 0;
      line-height: 1.2;
    }
    .doc-desc {
      font-size: 12px;
      color: #CBD5E1;
      margin: 0;
      max-width: 620px;
      line-height: 1.45;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(84px, auto));
      gap: 10px;
      shrink: 0;
    }
    .kpi-box {
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.14);
      border-radius: 8px;
      padding: 8px 12px;
      text-align: center;
    }
    .kpi-val {
      font-size: 16px;
      font-weight: 800;
      color: #FFFFFF;
    }
    .kpi-lbl {
      font-size: 10px;
      color: #94A3B8;
      margin-top: 2px;
    }
    .slide-card {
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      border-radius: 10px;
      overflow: hidden;
      margin-bottom: 16px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .slide-card-head {
      background: #F1F5F9;
      border-bottom: 1px solid #E2E8F0;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .slide-head-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .slide-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 34px;
      padding: 4px 8px;
      border-radius: 6px;
      background: ${escapeHtml(brandColor)};
      color: #FFFFFF;
      font-size: 11px;
      font-weight: 800;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .slide-title {
      font-size: 14px;
      font-weight: 700;
      color: #0F172A;
    }
    .slide-scene {
      font-size: 11px;
      color: #64748B;
    }
    .slide-head-meta {
      display: flex;
      gap: 12px;
      font-size: 11px;
      color: #475569;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      white-space: nowrap;
    }
    .slide-card-grid {
      display: grid;
      grid-template-columns: 56% 44%;
      gap: 16px;
      padding: 14px;
      align-items: start;
    }
    .slide-thumb {
      width: 100%;
      aspect-ratio: 16 / 9;
      object-fit: contain;
      border-radius: 6px;
      border: 1px solid #CBD5E1;
      background: #FFFFFF;
      display: block;
    }
    .slide-thumb-fallback {
      width: 100%;
      aspect-ratio: 16 / 9;
      border-radius: 6px;
      border: 1px dashed #CBD5E1;
      background: #F8FAFC;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 16px;
      text-align: center;
    }
    .fallback-title { font-size: 15px; font-weight: 700; color: #1E293B; }
    .fallback-sub { font-size: 11px; color: #64748B; margin-top: 4px; }
    .slide-meta-col {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .meta-block {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      padding: 9px 11px;
    }
    .quiz-block {
      background: #F0F9FF;
      border-color: #BAE6FD;
    }
    .meta-label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #475569;
      margin-bottom: 5px;
    }
    .meta-body {
      font-size: 12px;
      line-height: 1.5;
      color: #1E293B;
    }
    .muted { color: #94A3B8; font-style: italic; }
    .quiz-prompt {
      font-size: 12.5px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 6px;
    }
    .quiz-list {
      margin: 0;
      padding-left: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .quiz-choice {
      font-size: 11.5px;
      color: #1E293B;
      padding: 4px 7px;
      border-radius: 5px;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .quiz-choice.is-correct {
      background: #ECFDF5;
      border-color: #6EE7B7;
      color: #065F46;
      font-weight: 600;
    }
    .choice-letter { font-weight: 700; color: #64748B; }
    .choice-text { flex: 1; }
    .key-badge {
      font-size: 10px;
      font-weight: 700;
      background: #059669;
      color: #FFFFFF;
      padding: 1px 6px;
      border-radius: 4px;
    }
    .feedback-box {
      margin-top: 7px;
      padding-top: 6px;
      border-top: 1px dashed #BAE6FD;
      font-size: 11px;
      color: #334155;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .trigger-list {
      margin: 0;
      padding-left: 16px;
      font-size: 11.5px;
      line-height: 1.45;
      color: #334155;
    }
    .kv-note { font-size: 11.5px; color: #0F172A; }
    .doc-footer {
      text-align: center;
      font-size: 10.5px;
      color: #64748B;
      margin-top: 16px;
      padding-top: 10px;
      border-top: 1px solid #E2E8F0;
    }
    @media print {
      body { background: #FFFFFF; padding: 0; }
      .slide-card { box-shadow: none; }
    }
  </style>
</head>
<body>
  <header class="doc-cover">
    <div>
      <div class="doc-kicker">Storyboard &amp; Handout Kursus · Artikulasi 360</div>
      <h1 class="doc-title">${escapeHtml(courseTitle)}</h1>
      <p class="doc-desc">${escapeHtml(
        course.subtitle || `Disusun oleh ${course.author || 'Instruktur'} · ${generatedDate}`
      )}</p>
    </div>
    <div class="kpi-grid">
      <div class="kpi-box"><div class="kpi-val">${totalSlides}</div><div class="kpi-lbl">Total Slide</div></div>
      <div class="kpi-box"><div class="kpi-val">${quizSlidesCount}</div><div class="kpi-lbl">Slide Kuis</div></div>
      <div class="kpi-box"><div class="kpi-val">${course.settings.passingScore}%</div><div class="kpi-lbl">Skor KKM</div></div>
      <div class="kpi-box"><div class="kpi-val">${escapeHtml(formatDurationSeconds(totalDurationSec))}</div><div class="kpi-lbl">Est. Durasi</div></div>
    </div>
  </header>

  <main>
    ${slideCardsHtml}
  </main>

  <footer class="doc-footer">
    Artikulasi 360 · Storyboard &amp; Handout Resmi · Dicetak pada ${escapeHtml(generatedDate)} · Penulis: ${escapeHtml(course.author || 'Tim Pelatihan')}
  </footer>
</body>
</html>`;
}

/**
 * Renders every slide in the course to a crisp 16:9 JPEG data URL using the deterministic 2D WYSIWYG renderer.
 */
export async function renderCourseStoryboardSnapshots(
  course: Course,
  onProgress?: (done: number, total: number) => void
): Promise<Record<string, string>> {
  const snapshots: Record<string, string> = {};
  const total = course.slides.length;
  if (total === 0) return snapshots;

  const canvas = document.createElement('canvas');
  canvas.width = VIDEO_STAGE_W;
  canvas.height = VIDEO_STAGE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return snapshots;

  const assets = await preloadCourseVideoAssets(course);
  try {
    for (let i = 0; i < total; i++) {
      const slide = course.slides[i];
      const dur = Math.max(4, slide.duration || 10);
      const settledTime = Math.min(dur * 0.65, 3.0);
      renderSlideFrameToCanvas(ctx, course, slide, i, settledTime, dur, assets, {
        width: VIDEO_STAGE_W,
        height: VIDEO_STAGE_H,
        includeCaptions: false,
      });
      snapshots[slide.id] = canvas.toDataURL('image/jpeg', 0.9);
      onProgress?.(i + 1, total);
      // Yield briefly to keep UI responsive on large courses
      await new Promise((r) => window.setTimeout(r, 0));
    }
  } finally {
    assets.dispose();
  }
  return snapshots;
}

/**
 * Prints the print-ready Storyboard HTML directly via a hidden same-origin iframe
 * (without calling window.open or window.alert).
 */
export async function printStoryboardAsPdf(html: string): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';

    const cleanup = () => {
      window.setTimeout(() => {
        iframe.remove();
      }, 1200);
    };

    iframe.onload = () => {
      const win = iframe.contentWindow;
      if (!win) {
        cleanup();
        reject(new Error('Gagal menyiapkan jendela cetak Storyboard PDF.'));
        return;
      }
      const doPrint = () => {
        try {
          win.focus();
          win.print();
          cleanup();
          resolve();
        } catch (err) {
          cleanup();
          reject(err instanceof Error ? err : new Error('Gagal membuka dialog cetak PDF.'));
        }
      };

      const imgs = Array.from(iframe.contentDocument?.images ?? []);
      if (imgs.length === 0) {
        window.setTimeout(doPrint, 120);
      } else {
        let pending = imgs.length;
        const doneOne = () => {
          pending -= 1;
          if (pending <= 0) window.setTimeout(doPrint, 120);
        };
        imgs.forEach((img) => {
          if (img.complete) doneOne();
          else {
            img.addEventListener('load', doneOne, { once: true });
            img.addEventListener('error', doneOne, { once: true });
          }
        });
        window.setTimeout(() => {
          if (pending > 0) {
            pending = 0;
            doPrint();
          }
        }, 2500);
      }
    };

    document.body.appendChild(iframe);
    const doc = iframe.contentDocument;
    if (!doc) {
      cleanup();
      reject(new Error('Dokumen pratinjau cetak tidak tersedia.'));
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();
  });
}

export function createStoryboardHtmlBlob(html: string): Blob {
  return new Blob([html], { type: 'text/html;charset=utf-8' });
}
