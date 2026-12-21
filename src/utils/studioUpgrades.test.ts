import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { createDefaultCourse } from '../data/defaultCourse';
import {
  computeVideoAudioMixPlan,
  evaluateElementVideoTransform,
  evaluateSlideTransitionState,
  parseCssLinearGradient,
  wrapCanvasTextLines,
} from './videoAnimationMath';
import {
  buildCourseExportZip,
  generateScorm2004Manifest,
} from './scormExporter';
import {
  deduplicateCourseMedia,
  extractDataUrlsForZip,
} from './mediaOptimizer';
import {
  computeWaveformPeaksFromSamples,
  generateDeterministicFallbackPeaks,
  splitAudioTimingAtTime,
} from './audioWaveform';
import { sanitizeHrefUrl, sanitizeRichTextHtml } from './richText';
import { parsePptxBuffer } from './pptxImporter';
import {
  computeWcagContrastRatio,
  resolveSlideFocusOrder,
  runSlideAccessibilityAudit,
  suggestAccessibleTextColor,
} from './accessibilityAudit';
import {
  applyTranslationEntriesToCourse,
  exportCourseToTranslationCsv,
  exportCourseToXliff,
  parseTranslationCsv,
  parseTranslationXliff,
} from './translationExchange';

test('1. WYSIWYG Video Math: gradient parser, animations, transitions, audio mix & wrapping', () => {
  const grad = parseCssLinearGradient('linear-gradient(135deg, #0F172A 0%, #0284C7 100%)');
  assert.ok(grad);
  assert.equal(grad.angleDeg, 135);
  assert.equal(grad.stops.length, 2);
  assert.equal(grad.stops[0].color, '#0F172A');

  const el = createDefaultCourse().slides[0].layers[0].elements[0];
  const beforeStart = evaluateElementVideoTransform(
    { ...el, startTime: 2, duration: 4, animation: { entrance: 'fade', durationMs: 500, delayMs: 0 } },
    0.5,
    8
  );
  assert.equal(beforeStart.visible, false);

  const activeFrame = evaluateElementVideoTransform(
    { ...el, startTime: 0, duration: 5, animation: { entrance: 'fly-bottom', durationMs: 600, delayMs: 0 } },
    1.5,
    8
  );
  assert.equal(activeFrame.visible, true);
  assert.ok(activeFrame.opacity > 0.9);

  const tr = evaluateSlideTransitionState('push-left', 0.5, 1280, 720);
  assert.ok(tr.fromDx < 0);
  assert.ok(tr.toDx > 0);

  const course = createDefaultCourse();
  const plan = computeVideoAudioMixPlan(
    course,
    [
      {
        slideIndex: 0,
        slideId: course.slides[0].id,
        numberLabel: course.slides[0].numberLabel,
        title: course.slides[0].title,
        startSec: 0,
        durationSec: 4,
        transition: 'none',
        transitionDurationSec: 0,
      },
    ],
    true
  );
  assert.ok(Array.isArray(plan));

  const lines = wrapCanvasTextLines(
    'Selamat datang di pelatihan keselamatan kerja modern untuk seluruh tim.',
    180,
    (txt) => txt.length * 8
  );
  assert.ok(lines.length >= 2);
});

test('2 & 3 & 6. SCORM 2004 manifest, ZIP export, Resume suspend_data, Player parity & media/ externalization', async () => {
  const course = createDefaultCourse();
  const tinyPngDataUrl =
    'data:image/png;base64,' +
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='.repeat(
      36
    );

  // Place identical data URL on 2 elements to test deduplication + ZIP externalization
  const s0 = course.slides[0];
  s0.layers[0].elements.push(
    {
      id: 'img-dup-1',
      type: 'image',
      name: 'Foto A',
      x: 10,
      y: 10,
      width: 120,
      height: 80,
      src: tinyPngDataUrl,
      alt: 'Foto A',
      startTime: 0,
      duration: 10,
      animation: { entrance: 'none', durationMs: 300, delayMs: 0 },
    },
    {
      id: 'img-dup-2',
      type: 'image',
      name: 'Foto B',
      x: 150,
      y: 10,
      width: 120,
      height: 80,
      src: tinyPngDataUrl,
      alt: 'Foto B',
      startTime: 0,
      duration: 10,
      animation: { entrance: 'none', durationMs: 300, delayMs: 0 },
    }
  );

  // Deduplication check on mediaLibrary
  course.mediaLibrary = [
    { id: 'm1', name: 'A', kind: 'image', src: tinyPngDataUrl, sizeBytes: 500, addedAt: '' },
    { id: 'm2', name: 'B', kind: 'image', src: tinyPngDataUrl, sizeBytes: 500, addedAt: '' },
  ];
  const dedup = deduplicateCourseMedia(course);
  assert.equal(dedup.duplicateCount, 1);
  assert.equal(dedup.course.mediaLibrary?.length, 1);

  // Extract data URLs for ZIP
  const ext = extractDataUrlsForZip(course, 100);
  assert.equal(ext.mediaFiles.length, 1);
  assert.ok(ext.mediaFiles[0].path.startsWith('media/asset-1.'));

  // SCORM 2004 manifest check
  const manifest2004 = generateScorm2004Manifest(course, {
    format: 'scorm2004',
    courseTitle: course.title,
    identifier: 'ART-2004-TEST',
    passingScore: 80,
    trackingMode: 'quiz-result',
  });
  assert.ok(manifest2004.includes('2004 4th Edition'));
  assert.ok(manifest2004.includes('adlcp:scormType="sco"'));
  assert.ok(manifest2004.includes('0.80'));

  // Full ZIP package inspection
  const zipRes = await buildCourseExportZip(course, {
    format: 'scorm2004',
    courseTitle: course.title,
    identifier: 'ART-2004-TEST',
    passingScore: 80,
    trackingMode: 'quiz-result',
  });
  assert.ok(zipRes.files.includes('imsmanifest.xml'));
  assert.ok(zipRes.files.includes('scormdriver.js'));
  assert.ok(zipRes.files.includes('index.html'));
  assert.ok(zipRes.files.some((f) => f.startsWith('media/asset-')));

  const loadedZip = await JSZip.loadAsync(zipRes.blob);
  const driverJs = await loadedZip.file('scormdriver.js')!.async('string');
  assert.ok(driverJs.includes('API_1484_11'));
  assert.ok(driverJs.includes('saveSuspendData'));
  assert.ok(driverJs.includes('cmi.suspend_data'));

  const indexHtml = await loadedZip.file('index.html')!.async('string');
  assert.ok(indexHtml.includes('Lanjutkan Belajar?'));
  assert.ok(indexHtml.includes('executeTriggers'));
  assert.ok(indexHtml.includes('numeric-scale'));
  assert.ok(indexHtml.includes('sequence'));
});

test('4. Audio Waveform peaks & clip splitting', () => {
  const samples = new Float32Array(1000);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.sin((i / samples.length) * Math.PI * 10);
  }
  const peaks = computeWaveformPeaksFromSamples(samples, 32);
  assert.equal(peaks.length, 32);
  assert.ok(peaks.every((p) => p >= 0 && p <= 1));
  assert.ok(Math.max(...peaks) > 0.5);

  const fallback = generateDeterministicFallbackPeaks('narasi-1', 48);
  assert.equal(fallback.length, 48);

  const split = splitAudioTimingAtTime(
    {
      id: 'aud-1',
      name: 'Narasi Slide 1',
      src: 'data:audio/wav;base64,AAAA',
      durationSeconds: 10,
      volume: 0.9,
      muted: false,
      loop: false,
      autostart: true,
      trimStart: 1,
      trimEnd: 9,
      startTime: 0,
    },
    5
  );
  assert.ok(split);
  assert.equal(split.first.trimStart, 1);
  assert.equal(split.first.trimEnd, 5);
  assert.equal(split.second.trimStart, 5);
  assert.equal(split.second.trimEnd, 9);
});

test('7. Rich Text sanitization allows safe links, lists, sup/sub and blocks XSS', () => {
  assert.equal(sanitizeHrefUrl('https://artikulasi.id/docs'), 'https://artikulasi.id/docs');
  assert.equal(sanitizeHrefUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeHrefUrl('data:text/html,<script>alert(1)</script>'), '');

  const cleaned = sanitizeRichTextHtml(
    '<ul><li>H<sub>2</sub>O dan E=mc<sup>2</sup></li></ul><a href="https://example.com" onclick="alert(1)">Link</a><a href="javascript:evil()">Bad</a>'
  );
  assert.ok(cleaned.includes('<ul>'));
  assert.ok(cleaned.includes('<sub>2</sub>'));
  assert.ok(cleaned.includes('<sup>2</sup>'));
  assert.ok(cleaned.includes('https://example.com'));
  assert.ok(!cleaned.includes('javascript:'));
  assert.ok(!cleaned.includes('onclick'));
});

test('8. PPTX Importer parses native shapes, tables, and embedded audio/video media', async () => {
  const zip = new JSZip();
  zip.file(
    'ppt/slides/slide1.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
    <p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
           xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
           xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
      <p:cSld>
        <p:spTree>
          <p:sp>
            <p:nvSpPr><p:cNvPr id="2" name="RoundBox"/></p:nvSpPr>
            <p:spPr>
              <a:xfrm><a:off x="914400" y="914400"/><a:ext cx="2743200" cy="1371600"/></a:xfrm>
              <a:prstGeom prst="roundRect"/>
              <a:solidFill><a:srgbClr val="0284C7"/></a:solidFill>
            </p:spPr>
            <p:txBody><a:p><a:r><a:t>Kotak Penting</a:t></a:r></a:p></p:txBody>
          </p:sp>
          <p:graphicFrame>
            <p:xfrm><a:off x="914400" y="2743200"/><a:ext cx="5486400" cy="1828800"/></p:xfrm>
            <a:graphic><a:graphicData>
              <a:tbl>
                <a:tr><a:tc><a:txBody><a:p><a:r><a:t>Kolom A</a:t></a:r></a:p></a:txBody></a:tc><a:tc><a:txBody><a:p><a:r><a:t>Kolom B</a:t></a:r></a:p></a:txBody></a:tc></a:tr>
                <a:tr><a:tc><a:txBody><a:p><a:r><a:t>Nilai 1</a:t></a:r></a:p></a:txBody></a:tc><a:tc><a:txBody><a:p><a:r><a:t>Nilai 2</a:t></a:r></a:p></a:txBody></a:tc></a:tr>
              </a:tbl>
            </a:graphicData></a:graphic>
          </p:graphicFrame>
        </p:spTree>
      </p:cSld>
    </p:sld>`
  );
  zip.file(
    'ppt/slides/_rels/slide1.xml.rels',
    `<?xml version="1.0" encoding="UTF-8"?>
    <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
      <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/audio" Target="../media/voice.mp3"/>
      <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/video" Target="../media/demo.mp4"/>
    </Relationships>`
  );
  zip.file('ppt/media/voice.mp3', new Uint8Array([0x49, 0x44, 0x33, 0x03]));
  zip.file('ppt/media/demo.mp4', new Uint8Array([0x00, 0x00, 0x00, 0x18]));

  const buf = await zip.generateAsync({ type: 'arraybuffer' });
  const parsed = await parsePptxBuffer(buf, 'scene-1', '1', 1);
  assert.equal(parsed.slides.length, 1);
  const importedSlide = parsed.slides[0];
  const elements = importedSlide.layers[0].elements;
  assert.ok(elements.some((el) => el.type === 'shape' && el.bgColor === '#0284C7'));
  assert.ok(elements.some((el) => (el.text || '').includes('Kolom A') || (el.text || '').includes('Nilai 1')));
  assert.ok(importedSlide.audio?.src?.startsWith('data:audio/'));
  assert.ok(elements.some((el) => el.type === 'video' && el.src?.startsWith('data:video/')));
});

test('11. Accessibility WCAG 2.1 contrast checker, auto-fix & focus order', () => {
  const ratioHigh = computeWcagContrastRatio('#0F172A', '#FFFFFF');
  assert.ok(ratioHigh !== null && ratioHigh > 15);
  const ratioLow = computeWcagContrastRatio('#94A3B8', '#FFFFFF');
  assert.ok(ratioLow !== null && ratioLow < 4.5);

  assert.equal(suggestAccessibleTextColor('#0F172A'), '#FFFFFF');
  assert.equal(suggestAccessibleTextColor('#FFFFFF'), '#0F172A');

  const slide = createDefaultCourse().slides[0];
  slide.backgroundColor = '#FFFFFF';
  slide.layers[0].elements.push(
    {
      id: 'low-contrast-txt',
      type: 'text',
      name: 'Teks Pudar',
      x: 20,
      y: 20,
      width: 200,
      height: 40,
      text: 'Sulit dibaca',
      textColor: '#CBD5E1',
      startTime: 0,
      duration: 5,
      animation: { entrance: 'none', durationMs: 300, delayMs: 0 },
    },
    {
      id: 'missing-alt-img',
      type: 'image',
      name: 'Gambar Tanpa Alt',
      x: 20,
      y: 80,
      width: 120,
      height: 80,
      src: 'data:image/png;base64,AAAA',
      alt: '',
      startTime: 0,
      duration: 5,
      animation: { entrance: 'none', durationMs: 300, delayMs: 0 },
    }
  );
  const issues = runSlideAccessibilityAudit(slide);
  assert.ok(issues.some((i) => i.elementId === 'low-contrast-txt' && i.category === 'contrast'));
  assert.ok(issues.some((i) => i.elementId === 'missing-alt-img' && i.category === 'alt-text'));

  slide.focusOrder = ['missing-alt-img', 'low-contrast-txt'];
  const ordered = resolveSlideFocusOrder(slide);
  assert.equal(ordered[0].id, 'missing-alt-img');
  assert.equal(ordered[1].id, 'low-contrast-txt');
});

test('12. Translation CSV & XLIFF 1.2 export, parse & apply roundtrip', () => {
  const course = createDefaultCourse();
  const csv = exportCourseToTranslationCsv(course);
  assert.ok(csv.includes('course.title'));

  // Replace Target column for course.title
  const lines = csv.split('\n');
  const translatedLines = lines.map((line) => {
    if (line.startsWith('"course.title"') || line.startsWith('course.title,')) {
      return `"course.title","Judul Kursus","${course.title.replace(/"/g, '""')}","Safety Onboarding Course EN"`;
    }
    return line;
  });
  const parsedCsv = parseTranslationCsv(translatedLines.join('\n'));
  assert.equal(parsedCsv['course.title'], 'Safety Onboarding Course EN');

  const appliedCsv = applyTranslationEntriesToCourse(course, parsedCsv);
  assert.equal(appliedCsv.course.title, 'Safety Onboarding Course EN');
  assert.ok(appliedCsv.updatedCount >= 1);

  const xliff = exportCourseToXliff(course, 'id-ID', 'en-US');
  assert.ok(xliff.includes('<xliff version="1.2"'));
  const modifiedXliff = xliff.replace(
    /<trans-unit id="course\.title">[\s\S]*?<\/trans-unit>/,
    `<trans-unit id="course.title"><source>Old</source><target>Workplace Safety 101</target></trans-unit>`
  );
  const parsedXliff = parseTranslationXliff(modifiedXliff);
  assert.equal(parsedXliff['course.title'], 'Workplace Safety 101');
  const appliedXliff = applyTranslationEntriesToCourse(course, parsedXliff);
  assert.equal(appliedXliff.course.title, 'Workplace Safety 101');
});

test('13. Full-screen Review helpers: symmetrical stage scale, pin clamping & share URL', async () => {
  const {
    buildReviewShareUrl,
    computeReviewPinPercent,
    computeSymmetricStageScale,
  } = await import('./reviewHelpers');

  // Full 1440x848 review area scales 960x540 cleanly with equal padding
  const scaleFull = computeSymmetricStageScale(1440, 848, { paddingX: 28, paddingY: 20 });
  assert.ok(scaleFull > 1.3 && scaleFull < 1.5, `Expected ~1.44, got ${scaleFull}`);
  assert.ok(960 * scaleFull <= 1440 - 56 + 0.01);
  assert.ok(540 * scaleFull <= 848 - 40 + 0.01);

  // Split view with 340px drawer open still fits symmetrically
  const scaleSplit = computeSymmetricStageScale(1100, 848, { paddingX: 28, paddingY: 20 });
  assert.ok(scaleSplit > 1.0 && scaleSplit < 1.15);
  assert.ok(960 * scaleSplit <= 1100 - 56 + 0.01);

  // Pin coordinate calculation & clamping
  const centerPin = computeReviewPinPercent(500, 300, { left: 100, top: 100, width: 800, height: 400 });
  assert.deepEqual(centerPin, { xPercent: 50, yPercent: 50 });

  const edgePin = computeReviewPinPercent(0, 9999, { left: 100, top: 100, width: 800, height: 400 });
  assert.deepEqual(edgePin, { xPercent: 2, yPercent: 98 });

  assert.equal(computeReviewPinPercent(10, 10, { left: 0, top: 0, width: 0, height: 400 }), null);

  // Share URL generation
  const shareUrl = buildReviewShareUrl('https://studio.example.com/?foo=1', 'course-abc', 'slide-2');
  assert.ok(shareUrl.includes('review=course-abc'));
  assert.ok(shareUrl.includes('slide=slide-2'));
});

