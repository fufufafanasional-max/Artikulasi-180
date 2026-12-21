import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyVariableOperation,
  calculateCourseScore,
  evaluateTriggerCondition,
  gradeQuizQuestion,
  interpolateVariables,
} from './courseLogic';
import { createDefaultQuizData } from './quizTheme';
import { generateScorm12Manifest, generateTinCanXml } from './scormExporter';
import { createSamplePptxBuffer, parsePptxBuffer } from './pptxImporter';
import {
  computeCtrlClickSelection,
  computeResizeFromHandle,
  computeSmartGuides,
  computeStageAlignment,
} from './canvasTransform';
import { createDefaultCourse } from '../data/defaultCourse';
import { buildShapeSvgMarkup } from '../data/shapes';
import { getVideoEmbedUrl } from './storylineFeatures';
import { extractCourseMediaLibrary } from './studioProTools';
import {
  alignTranscriptToSpeechSegments,
  computeKaraokeWordIndex,
  shiftCaptionCuesByOffset,
} from './subtitleEngine';
import { buildLayerFromTemplate, LAYER_TEMPLATE_OPTIONS } from './interactiveOverlays';

test('gradeQuizQuestion handles all 9 quiz types accurately', () => {
  // 1. Multiple Choice
  const mc = createDefaultQuizData('multiple-choice', 'mc');
  const mcCorrect = mc.options.find((o) => o.isCorrect)!;
  const mcWrong = mc.options.find((o) => !o.isCorrect)!;
  assert.equal(gradeQuizQuestion(mc, { selectedOptionId: mcCorrect.id }).isCorrect, true);
  assert.equal(gradeQuizQuestion(mc, { selectedOptionId: mcCorrect.id }).earnedPoints, mc.points);
  assert.equal(gradeQuizQuestion(mc, { selectedOptionId: mcWrong.id }).isCorrect, false);

  // 2. Multi-Select
  const ms = createDefaultQuizData('multi-select', 'ms');
  const msCorrectIds = ms.options.filter((o) => o.isCorrect).map((o) => o.id);
  assert.equal(gradeQuizQuestion(ms, { selectedOptionIds: msCorrectIds }).isCorrect, true);
  assert.equal(gradeQuizQuestion(ms, { selectedOptionIds: [msCorrectIds[0]] }).isCorrect, false);

  // 3. True / False
  const tf = createDefaultQuizData('true-false', 'tf');
  assert.equal(gradeQuizQuestion(tf, { selectedOptionId: tf.options[0].id }).isCorrect, true);
  assert.equal(gradeQuizQuestion(tf, { selectedOptionId: tf.options[1].id }).isCorrect, false);

  // 4. Drag & Drop
  const dd = createDefaultQuizData('drag-drop', 'dd');
  const ddMap = Object.fromEntries(dd.options.map((o) => [o.id, o.dropZone || '']));
  assert.equal(gradeQuizQuestion(dd, { dragDropPlacements: ddMap }).isCorrect, true);
  assert.equal(gradeQuizQuestion(dd, { dragDropPlacements: { [dd.options[0].id]: 'Salah' } }).isCorrect, false);

  // 5. Matching
  const mt = createDefaultQuizData('matching', 'mt');
  const mtMap = Object.fromEntries(mt.options.map((o) => [o.id, o.matchTarget || '']));
  assert.equal(gradeQuizQuestion(mt, { matchingPairs: mtMap }).isCorrect, true);

  // 6. Sequence
  const sq = createDefaultQuizData('sequence', 'sq');
  const expectedSeq = [...sq.options].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)).map((o) => o.id);
  assert.equal(gradeQuizQuestion(sq, { sequenceOrder: expectedSeq }).isCorrect, true);
  assert.equal(gradeQuizQuestion(sq, { sequenceOrder: [...expectedSeq].reverse() }).isCorrect, false);

  // 7. Fill-in-the-blank
  const fb = createDefaultQuizData('fill-blank', 'fb');
  assert.equal(gradeQuizQuestion(fb, { textAnswer: 'scorm' }).isCorrect, true);
  assert.equal(gradeQuizQuestion(fb, { textAnswer: 'random' }).isCorrect, false);

  // 8. Numeric scale
  const ns = createDefaultQuizData('numeric-scale', 'ns');
  assert.equal(gradeQuizQuestion(ns, { numericValue: 60 }).isCorrect, true);
  assert.equal(gradeQuizQuestion(ns, { numericValue: 20 }).isCorrect, false);

  // 9. Live Poll (ungraded, 0 maxPoints)
  const poll = createDefaultQuizData('poll', 'pl');
  const pollRes = gradeQuizQuestion(poll, { selectedOptionIds: [poll.options[0].id] });
  assert.equal(pollRes.isPoll, true);
  assert.equal(pollRes.isCorrect, true);
  assert.equal(pollRes.maxPoints, 0);
  assert.equal(pollRes.earnedPoints, 0);
});

test('calculateCourseScore ignores poll slides and checks passing threshold', () => {
  const course = createDefaultCourse();
  const quizSlides = course.slides.filter((s) => s.quiz && s.quiz.quizType !== 'poll');
  const results: Record<string, ReturnType<typeof gradeQuizQuestion>> = {};
  for (const s of quizSlides) {
    results[s.id] = {
      isCorrect: true,
      earnedPoints: s.quiz!.points,
      maxPoints: s.quiz!.points,
      feedback: 'OK',
      correctOptionIds: [],
    };
  }
  const summary = calculateCourseScore(course.slides, results, 70);
  assert.equal(summary.scorePercent, 100);
  assert.equal(summary.passed, true);
  assert.equal(summary.answeredCount, quizSlides.length);
});

test('variables interpolation, operations, and trigger conditions work deterministically', () => {
  const vars = { learnerName: 'Budi', score: 80, passed: true };
  assert.equal(
    interpolateVariables('Halo %learnerName%, skor Anda %score%% (%unknown%)', vars),
    'Halo Budi, skor Anda 80% (%unknown%)'
  );
  assert.equal(applyVariableOperation(10, 'add', 5), 15);
  assert.equal(applyVariableOperation(10, 'subtract', 3), 7);
  assert.equal(applyVariableOperation(false, 'toggle'), true);
  assert.equal(
    evaluateTriggerCondition({ variableName: 'score', operator: '>=', value: 70 }, vars),
    true
  );
  assert.equal(
    evaluateTriggerCondition({ variableName: 'score', operator: '<', value: 50 }, vars),
    false
  );
});

test('SCORM 1.2 manifest and xAPI tincan.xml generate valid escaped XML', () => {
  const course = createDefaultCourse();
  course.title = 'K3 & Keamanan <Digital>';
  const scorm = generateScorm12Manifest(course, {
    format: 'scorm12',
    courseTitle: course.title,
    passingScore: 80,
  });
  assert.match(scorm, /<schemaversion>1\.2<\/schemaversion>/);
  assert.match(scorm, /K3 &amp; Keamanan &lt;Digital&gt;/);
  assert.match(scorm, /<adlcp:masteryscore>80<\/adlcp:masteryscore>/);

  const xapi = generateTinCanXml(course, {
    format: 'xapi',
    courseTitle: course.title,
  });
  assert.match(xapi, /<tincan xmlns="http:\/\/projecttincan\.com\/tincan\.xsd">/);
  assert.match(xapi, /<launch lang="id-ID">index\.html<\/launch>/);
});

test('PPTX sample buffer round-trips cleanly through parsePptxBuffer', async () => {
  const buf = await createSamplePptxBuffer();
  const parsed = await parsePptxBuffer(buf, 'contoh.pptx', 'scene-1', 1);
  assert.equal(parsed.fileName, 'contoh.pptx');
  assert.equal(parsed.slides.length, 3);
  assert.ok(parsed.slides[0].title.includes('Keamanan Informasi'));
  assert.ok((parsed.stats?.totalElements ?? 0) >= 6);
});

test('canvasTransform alignment, resize, smart guides, and ctrl-click selection', () => {
  const centered = computeStageAlignment({ x: 10, y: 10, width: 200, height: 100 }, 'center-x');
  assert.equal(centered.x, 380);

  const resized = computeResizeFromHandle('se', { x: 100, y: 100, width: 200, height: 100 }, 50, 20, false, 32, 28);
  assert.deepEqual(resized, { x: 100, y: 100, width: 250, height: 120 });

  const smart = computeSmartGuides({ id: 'a', x: 378, y: 219, width: 200, height: 100 }, [], 6);
  assert.equal(smart.snappedX, 380);
  assert.equal(smart.snappedY, 220);

  const course = createDefaultCourse();
  const els = course.slides[0].layers[0].elements;
  if (els.length >= 2) {
    const sel = computeCtrlClickSelection(els, [els[0].id], els[1].id, false);
    assert.equal(sel.wasAlreadySelected, false);
    assert.ok(sel.nextSelectedIds.includes(els[0].id));
    assert.ok(sel.nextSelectedIds.includes(els[1].id));
  }
});

test('buildShapeSvgMarkup adapts responsively to bounding box width and height without distortion', () => {
  const wideRounded = buildShapeSvgMarkup('rounded-rect', '#0284C7', '#0369A1', 2, {
    width: 360,
    height: 90,
    cornerRadius: 14,
  });
  assert.match(wideRounded, /viewBox="0 0 360 90"/);
  assert.match(wideRounded, /rx="14" ry="14"/);

  const gradOval = buildShapeSvgMarkup('oval', '#0284C7', '#0369A1', 2, {
    width: 300,
    height: 120,
    backgroundGradient: 'linear-gradient(135deg, #0284C7 0%, #7C3AED 100%)',
  });
  assert.match(gradOval, /viewBox="0 0 300 120"/);
  assert.match(gradOval, /<linearGradient/);

  const arrow = buildShapeSvgMarkup('arrow-right', '#10B981', '#047857', 2, {
    width: 400,
    height: 80,
  });
  assert.match(arrow, /preserveAspectRatio="none"/);
  assert.match(arrow, /vector-effect="non-scaling-stroke"/);
});

test('getVideoEmbedUrl resolves YouTube and Vimeo URLs and returns null for direct MP4/data videos', () => {
  const ytWatch = getVideoEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.ok(ytWatch && ytWatch.startsWith('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?'));
  assert.ok(ytWatch.includes('controls=0'));
  assert.ok(ytWatch.includes('modestbranding=1'));
  assert.ok(ytWatch.includes('autoplay=1'));

  const ytShort = getVideoEmbedUrl('https://youtu.be/dQw4w9WgXcQ');
  assert.ok(ytShort && ytShort.startsWith('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?'));

  const vimeo = getVideoEmbedUrl('https://vimeo.com/76979871');
  assert.ok(vimeo && vimeo.startsWith('https://player.vimeo.com/video/76979871'));

  assert.equal(getVideoEmbedUrl('https://cdn.example.com/lesson.mp4'), null);
  assert.equal(getVideoEmbedUrl('data:video/webm;base64,AAAA'), null);
});

test('multi-track overlapping audio objects are tracked independently in extractCourseMediaLibrary', () => {
  const course = createDefaultCourse();
  const baseLayer = course.slides[0].layers[0];
  baseLayer.elements.push(
    {
      id: 'aud-obj-1',
      type: 'audio',
      name: 'AI Voice (Kore).wav',
      x: 24,
      y: 450,
      width: 240,
      height: 54,
      src: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEA',
      audioVolume: 0.9,
      audioAutostart: true,
      audioSourceType: 'ai',
      startTime: 0,
      duration: 5,
      animation: { entrance: 'none', durationMs: 0, delayMs: 0 },
    },
    {
      id: 'aud-obj-2',
      type: 'audio',
      name: 'Musik Latar Eksternal.wav',
      x: 280,
      y: 450,
      width: 240,
      height: 54,
      src: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEB',
      audioVolume: 0.4,
      audioAutostart: true,
      audioSourceType: 'upload',
      startTime: 1.5,
      duration: 6,
      animation: { entrance: 'none', durationMs: 0, delayMs: 0 },
    }
  );
  const assets = extractCourseMediaLibrary(course);
  const audioAssets = assets.filter((a) => a.kind === 'audio');
  assert.ok(audioAssets.some((a) => a.name === 'AI Voice (Kore).wav'));
  assert.ok(audioAssets.some((a) => a.name === 'Musik Latar Eksternal.wav'));
});

test('alignTranscriptToSpeechSegments maps phrases strictly inside real speech windows with spoken-weight tempo', () => {
  // Audio has 1.2s leading silence, speech 1.2..4.4s, pause 4.4..5.6s, speech 5.6..9.6s
  const cues = alignTranscriptToSpeechSegments(
    'Halo. Selamat datang di modul keselamatan kerja digital modern untuk seluruh tim perusahaan.',
    10,
    [
      { startSec: 1.2, endSec: 4.4 },
      { startSec: 5.6, endSec: 9.6 },
    ],
    0
  );
  assert.ok(cues.length >= 2, 'should produce multiple natural phrase cues');
  assert.ok(cues[0].startSec >= 1.15, `first cue should skip leading silence, got ${cues[0].startSec}`);
  assert.ok(cues[cues.length - 1].endSec <= 9.65, 'last cue should not exceed trailing speech end');

  // Verify tempo shift offset helper
  const shifted = shiftCaptionCuesByOffset(cues, 0.4);
  assert.equal(Number((shifted[0].startSec - cues[0].startSec).toFixed(2)), 0.4);

  // Verify karaoke word weighting gives longer words proportionally more time
  const cue = { id: 'c1', startSec: 0, endSec: 4, text: 'Di keselamatan kerja' };
  // "Di" is short, "keselamatan" is long -> at t=1.5s we should still be on "keselamatan" (idx 1)
  assert.equal(computeKaraokeWordIndex(cue, 1.5), 1);
  assert.equal(computeKaraokeWordIndex(cue, 3.8), 2);
});

test('LAYER_TEMPLATE_OPTIONS has 6 balanced templates and buildLayerFromTemplate creates distinct layouts', () => {
  assert.equal(LAYER_TEMPLATE_OPTIONS.length, 6);
  const full = buildLayerFromTemplate('fullscreen-focus', 'Sorotan Utama');
  assert.equal(full.layer.pauseBaseTimeline, true);
  assert.equal(full.layer.dimBaseLayer, true);
  assert.equal(full.layer.elements[0].bgColor, '#0F172A');
  assert.equal(full.triggers.length, 1);

  const callout = buildLayerFromTemplate('hotspot-callout', 'Info Perangkat');
  assert.equal(callout.layer.dimBaseLayer, false);
  assert.equal(callout.layer.elements[0].borderColor, '#059669');
  assert.equal(callout.triggers[0].action, 'hide-layer');
});

