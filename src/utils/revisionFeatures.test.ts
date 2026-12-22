import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {
  extractYouTubeVideoId,
  extractGoogleDriveFileId,
  extractTikTokVideoId,
  parseVideoSource,
  computeDynamicVideoCanvasBox,
  normalizeVideoCrop,
  hasVideoCrop,
  computeVideoCropInnerStyle,
  getFullUncroppedVideoRect,
  applyVideoCropUpdate,
  computeVideoCropDrag,
} from './storylineFeatures';
import {
  detectAlphaTransparencyFromRgba,
  chooseOptimizedImageMime,
} from './mediaOptimizer';
import {
  buildUnifiedAudioTrackList,
  computeNextAudioStartTime,
  getAudioTrackBadge,
} from './audioTrackHelpers';
import {
  MODERN_3D_BUTTON_PRESETS,
  MODERN_CLICK_ARROW_PRESETS,
  COLORFUL_CLICK_CURSORS,
  getButtonPresetById,
  buildElementPatchFromButtonPreset,
  resolveButtonBoxShadow,
} from '../data/buttonPresets';
import { SHAPE_CATALOG, buildShapeSvgMarkup } from '../data/shapes';
import {
  applyColorOpacity,
  getShapeShadowDropFilter,
  LINE_DASH_OPTIONS,
  LINE_ARROW_OPTIONS,
  LINE_SKETCHED_OPTIONS,
  resolveShapeRenderParams,
} from './shapeEffects';
import { buildLucideIconSvgDataUrl } from './iconLibrary';
import {
  resolveElementShadowCss,
  computeMultiAlign,
  computeMultiDistribute,
  computeMultiMatchSize,
  normalizeMarqueeBox,
  computeMarqueeIntersectingIds,
  shouldActivateDrag,
  isValidMarqueeDrag,
  computeHandleHitScale,
  clampMasterLogoRect,
  computeMasterLogoSnapPosition,
  resolveSlideMasterLogoRect,
} from './canvasTransform';
import { computeSceneFlowLayout } from './storyFlow';
import {
  gradeQuizQuestion,
  applySlideTheme,
  applyColorPaletteToSlide,
  applyGlobalSlideMaster,
  resetSlideDesign,
  evaluateBottomNavDock,
  evaluateTouchSwipeNavigation,
  shouldShowTriggerPressEffect,
} from './courseLogic';
import { createDefaultCourse, createBlankCourse } from '../data/defaultCourse';
import { parseRichTextLines } from './richText';
import {
  parseThemeColorScheme,
  resolvePptxColor,
  parsePptxGradientFill,
  parsePptxBuffer,
} from './pptxImporter';
import { buildStoryboardHtml } from './storyboardExporter';
import { buildCourseExportZip } from './scormExporter';
import {
  computeEffectiveMusicVolume,
  resolveActiveBackgroundMusic,
  slideHasActiveUnmutedVideo,
} from './audioUtils';
import {
  buildMotionPathKeyframes,
  buildMotionPathSvgGeometry,
  createMotionPathFromPreset,
  evaluateMotionPathAtTime,
  hasActiveMotionPath,
  MOTION_PATH_PRESETS,
  sampleMotionPathOffset,
} from './motionPaths';
import {
  SLIDE_THEMES,
  SLIDE_BG_PATTERNS,
  BRAND_MASTER_PRESETS,
  DEFAULT_SLIDE_MASTER,
  FONT_FAMILY_OPTIONS,
  THEME_FONT_PAIRINGS,
  SLIDE_TRANSITIONS,
  SLIDE_TRANSITION_GROUPS,
  ENTRANCE_ANIMATIONS,
  ENTRANCE_ANIMATION_GROUPS,
  EMPHASIS_ANIMATIONS,
  EMPHASIS_ANIMATION_GROUPS,
  EXIT_ANIMATIONS,
  EXIT_ANIMATION_GROUPS,
  getFontFamilyCss,
  getSlidePatternCss,
  getSlideThemeDecorDataUri,
} from '../data/designSystem';
import {
  LEARNING_MUSIC_GALLERY,
  LEARNING_MUSIC_CATEGORIES,
  generateLearningMusicDataUrl,
} from './learningMusicLibrary';
import {
  computeEdgeCropDrag,
  computeResetEdgeCrop,
  computeDeltaRotationDeg,
  getFullUncroppedImageRect,
  getImageCropImgStyle,
  getUncroppedGhostFrame,
} from './studioProTools';
import {
  SOUND_EFFECT_CATALOG,
  SOUND_EFFECT_CATEGORIES,
  resolveSoundEffectId,
  synthesizeSoundEffectStereoPcm,
  getSoundEffectWavDataUrl,
  collectUsedSoundEffectWavMap,
} from './soundEffects';
import { findUnusedMediaAssets } from './mediaOptimizer';
import { resolveQuizVisualTheme } from './quizTheme';
import { LAYER_TEMPLATE_OPTIONS, buildLayerFromTemplate } from './interactiveOverlays';
import type { CanvasElement, QuizData } from '../types/course';

test('extractYouTubeVideoId & parseVideoSource detect watch, shortlink, shorts, embed with watermark-free autoplay', () => {
  assert.deepEqual(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), {
    id: 'dQw4w9WgXcQ',
    isShort: false,
  });
  assert.deepEqual(extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ?si=abc'), {
    id: 'dQw4w9WgXcQ',
    isShort: false,
  });
  assert.deepEqual(extractYouTubeVideoId('https://www.youtube.com/shorts/abcDEF12345'), {
    id: 'abcDEF12345',
    isShort: true,
  });

  const parsed = parseVideoSource('https://www.youtube.com/watch?v=dQw4w9WgXcQ', { autoplay: true });
  assert.equal(parsed.provider, 'youtube');
  assert.equal(parsed.videoId, 'dQw4w9WgXcQ');
  assert.ok(parsed.embedUrl?.includes('youtube-nocookie.com/embed/dQw4w9WgXcQ'));
  assert.ok(parsed.embedUrl?.includes('controls=0'));
  assert.ok(parsed.embedUrl?.includes('modestbranding=1'));
  assert.ok(parsed.embedUrl?.includes('autoplay=1'));

  const shortParsed = parseVideoSource('https://www.youtube.com/shorts/abcDEF12345', { autoplay: true });
  assert.equal(shortParsed.isShort, true);
  assert.ok(Math.abs(shortParsed.defaultAspectRatio - 9 / 16) < 0.01);
});

test('extractGoogleDriveFileId & parseVideoSource convert Drive links to autoplay preview embed', () => {
  assert.equal(
    extractGoogleDriveFileId('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view?usp=sharing'),
    '1AbCdEfGhIjKlMnOpQrStUvWxYz'
  );
  assert.equal(
    extractGoogleDriveFileId('https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUvWxYz'),
    '1AbCdEfGhIjKlMnOpQrStUvWxYz'
  );

  const parsed = parseVideoSource(
    'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view',
    { autoplay: true }
  );
  assert.equal(parsed.provider, 'google-drive');
  assert.equal(
    parsed.embedUrl,
    'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/preview?autoplay=1&rm=minimal'
  );
});

test('computeDynamicVideoCanvasBox matches 16:9, 1:1, 9:16, and 4:3 aspect ratios accurately', () => {
  const box16x9 = computeDynamicVideoCanvasBox(16 / 9);
  assert.ok(Math.abs(box16x9.width / box16x9.height - 16 / 9) < 0.04);

  const box1x1 = computeDynamicVideoCanvasBox(1);
  assert.equal(box1x1.width, box1x1.height);

  const box9x16 = computeDynamicVideoCanvasBox(9 / 16);
  assert.ok(box9x16.height > box9x16.width);
  assert.ok(Math.abs(box9x16.width / box9x16.height - 9 / 16) < 0.04);

  const box4x3 = computeDynamicVideoCanvasBox(4 / 3);
  assert.ok(Math.abs(box4x3.width / box4x3.height - 4 / 3) < 0.04);
});

test('10 modern 3D button presets and 10 modern click arrow presets are complete and resolve shadows', () => {
  assert.equal(MODERN_3D_BUTTON_PRESETS.length, 10);
  assert.equal(MODERN_CLICK_ARROW_PRESETS.length, 10);

  for (const preset of [...MODERN_3D_BUTTON_PRESETS, ...MODERN_CLICK_ARROW_PRESETS]) {
    assert.ok(getButtonPresetById(preset.id), `Missing preset lookup for ${preset.id}`);
    const patch = buildElementPatchFromButtonPreset(preset);
    assert.equal(patch.buttonPresetId, preset.id);
    assert.ok(typeof patch.bgColor === 'string' && patch.bgColor.length > 0);
    const shadow = resolveButtonBoxShadow({ type: 'button', buttonPresetId: preset.id });
    assert.ok(typeof shadow === 'string' && shadow.length > 0);
  }
});

test('computeSceneFlowLayout produces centered compact cards with zero left-edge clipping', () => {
  const course = createDefaultCourse();
  for (const scene of course.scenes) {
    const layout = computeSceneFlowLayout(scene, course.scenes, course.slides);
    assert.ok(layout.nodes.length > 0);
    for (const node of layout.nodes) {
      assert.ok(node.width <= 160, `Expected compact card width <= 160, got ${node.width}`);
      assert.ok(node.x - node.width / 2 >= 20, `Card left edge clipped: x=${node.x}, w=${node.width}`);
      assert.ok(node.x + node.width / 2 <= layout.width, `Card right edge overflowed canvas width`);
    }
  }
});

test('gradeQuizQuestion supports drag-drop multi-item dropZone categories and matchTarget', () => {
  const dragDropQuiz: QuizData = {
    quizType: 'drag-drop',
    question: 'Kelompokkan kebiasaan kerja',
    points: 20,
    attemptsAllowed: 2,
    shuffleOptions: false,
    correctFeedback: 'Benar!',
    incorrectFeedback: 'Coba lagi.',
    options: [
      { id: 'd1', text: 'Monitor sejajar mata', isCorrect: true, dropZone: 'Aman (Ergonomis)' },
      { id: 'd2', text: 'Jeda 20-20-20', isCorrect: true, dropZone: 'Aman (Ergonomis)' },
      { id: 'd3', text: 'Duduk membungkuk', isCorrect: true, dropZone: 'Berisiko' },
    ],
  };

  const correctRes = gradeQuizQuestion(dragDropQuiz, {
    dragDropPlacements: {
      d1: 'Aman (Ergonomis)',
      d2: 'Aman (Ergonomis)',
      d3: 'Berisiko',
    },
  });
  assert.equal(correctRes.isCorrect, true);
  assert.equal(correctRes.earnedPoints, 20);

  const wrongRes = gradeQuizQuestion(dragDropQuiz, {
    dragDropPlacements: {
      d1: 'Berisiko',
      d2: 'Aman (Ergonomis)',
      d3: 'Berisiko',
    },
  });
  assert.equal(wrongRes.isCorrect, false);
  assert.equal(wrongRes.earnedPoints, 0);
});

test('createBlankCourse produces clean chromeless 1-scene 1-slide project', () => {
  const blank = createBlankCourse('Proyek Baru Uji');
  assert.equal(blank.title, 'Proyek Baru Uji');
  assert.equal(blank.scenes.length, 1);
  assert.equal(blank.slides.length, 1);
  assert.equal(blank.settings.chromelessPlayer, true);
  assert.equal(blank.settings.showSidebarMenu, false);
  assert.equal(blank.settings.showSeekbar, false);
});

test('SCORM 1.2 and xAPI export generate chromeless LMS packages with full score recording', async () => {
  const course = createDefaultCourse();
  assert.equal(course.settings.chromelessPlayer, true);

  const { blob: scormBlob, files: scormFiles } = await buildCourseExportZip(course, 'scorm12');
  assert.ok(scormFiles.includes('imsmanifest.xml'));
  const scormZip = await JSZip.loadAsync(await scormBlob.arrayBuffer());

  assert.ok(scormZip.file('imsmanifest.xml'), 'SCORM 1.2 zip must contain imsmanifest.xml');
  assert.ok(scormZip.file('index.html'), 'SCORM 1.2 zip must contain index.html');
  assert.ok(scormZip.file('scormdriver.js'), 'SCORM 1.2 zip must contain scormdriver.js');

  const manifest = await scormZip.file('imsmanifest.xml')!.async('string');
  assert.ok(manifest.includes('ADL SCORM'));
  assert.ok(manifest.includes('1.2'));

  const driver = await scormZip.file('scormdriver.js')!.async('string');
  assert.ok(driver.includes('LMSInitialize'));
  assert.ok(driver.includes('cmi.core.score.raw'));
  assert.ok(driver.includes('cmi.core.lesson_status'));
  assert.ok(driver.includes('cmi.interactions.'));
  assert.ok(driver.includes('LMSCommit'));
  assert.ok(driver.includes('LMSFinish'));

  const html = await scormZip.file('index.html')!.async('string');
  assert.ok(html.includes('data-chromeless="true"'), 'Default export must run in chromeless mode');
  assert.ok(html.includes('chromeless-progress'), 'Chromeless export must include subtle top reading progress bar');
  assert.ok(html.includes('ArrowRight'), 'Exported learner player must support ArrowRight keyboard slide navigation');
  assert.ok(!html.includes('id="btnPrev"'), 'Chromeless export must omit Prev/Next navigation buttons');
  assert.ok(!html.includes('class="sidebar"'), 'Chromeless export must omit LMS sidebar');

  const { blob: xapiBlob } = await buildCourseExportZip(course, 'xapi');
  const xapiZip = await JSZip.loadAsync(await xapiBlob.arrayBuffer());
  assert.ok(xapiZip.file('tincan.xml'), 'xAPI zip must contain tincan.xml');
  const xapiDriver = await xapiZip.file('scormdriver.js')!.async('string');
  assert.ok(xapiDriver.includes('http://adlnet.gov/expapi/verbs/passed'));
  assert.ok(xapiDriver.includes('http://adlnet.gov/expapi/verbs/answered'));
});

test('extractTikTokVideoId & parseVideoSource build zero-controls Player v1 embed with 9:16 default aspect', () => {
  assert.deepEqual(
    extractTikTokVideoId('https://www.tiktok.com/@artikulasi360/video/7351234567890123456'),
    { id: '7351234567890123456' }
  );
  assert.deepEqual(
    extractTikTokVideoId('https://www.tiktok.com/player/v1/7351234567890123456?autoplay=1'),
    { id: '7351234567890123456' }
  );

  const parsed = parseVideoSource('https://www.tiktok.com/@user/video/7351234567890123456', {
    autoplay: true,
    muted: false,
  });
  assert.equal(parsed.provider, 'tiktok');
  assert.equal(parsed.videoId, '7351234567890123456');
  assert.ok(parsed.embedUrl?.includes('tiktok.com/player/v1/7351234567890123456'));
  assert.ok(parsed.embedUrl?.includes('controls=0'));
  assert.ok(parsed.embedUrl?.includes('progress_bar=0'));
  assert.ok(parsed.embedUrl?.includes('play_button=0'));
  assert.ok(parsed.embedUrl?.includes('volume_control=0'));
  assert.ok(parsed.embedUrl?.includes('fullscreen_button=0'));
  assert.ok(parsed.embedUrl?.includes('timestamp=0'));
  assert.ok(parsed.embedUrl?.includes('autoplay=1'));
  assert.ok(Math.abs(parsed.defaultAspectRatio - 9 / 16) < 0.01);
});

test('Exported SCORM/HTML5 player has zero video controls, supports TikTok embed & continuous course background music', async () => {
  const course = createDefaultCourse();
  course.backgroundMusic = {
    id: 'bgm-course-1',
    name: 'musik-latar-kursus.wav',
    src: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=',
    durationSeconds: 45,
    autostart: true,
    loop: true,
    volume: 0.25,
    duckOnNarration: true,
  };

  // Add independent duration and cue points to an overlay layer
  const slide0 = course.slides[0];
  const overlayLayer = slide0.layers.find((l) => l.kind !== 'base');
  if (overlayLayer) {
    overlayLayer.duration = 24;
    overlayLayer.cuePoints = [{ id: 'cp-layer-1', timeSec: 5, label: 'Highlight Layer' }];
  }

  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');

  // Zero-controls video player assertions
  assert.ok(!html.includes('class="yt-bar"'), 'Exported player must not render YouTube control bar');
  assert.ok(!html.includes('Aktifkan Suara'), 'Exported player must not show Aktifkan Suara pill overlay');
  assert.ok(!html.includes('v.controls = true'), 'Exported local video must not enable native controls');

  // TikTok & background music assertions
  assert.ok(html.includes('mountCustomTikTok'), 'Exported player must include TikTok zero-controls mount helper');
  assert.ok(html.includes('syncBackgroundMusic'), 'Exported player must include continuous background music controller');
  assert.ok(html.includes('musik-latar-kursus.wav'), 'Exported course data must serialize course.backgroundMusic');

  // Independent layer timeline assertions
  if (overlayLayer) {
    assert.notEqual(overlayLayer.duration, slide0.duration);
    assert.equal(overlayLayer.cuePoints?.length, 1);
  }
});

test('Design gallery provides 100 curated themes across 5 categories (20 each), 20+ corak patterns, 16 slide patterns, and 24+ fonts', () => {
  assert.equal(SLIDE_THEMES.length, 100, 'Expected exactly 100 slide themes');
  for (const cat of ['Korporat', 'Pinterest Editorial', 'Edukasi & Kreatif', 'Gelap', 'Bercorak'] as const) {
    const count = SLIDE_THEMES.filter((t) => t.category === cat).length;
    assert.equal(count, 20, `Expected exactly 20 themes in category ${cat}, got ${count}`);
  }
  const patternedThemes = SLIDE_THEMES.filter(
    (t) => t.backgroundPattern && t.backgroundPattern !== 'none'
  );
  assert.ok(
    patternedThemes.length >= 20,
    `Expected at least 20 patterned themes, got ${patternedThemes.length}`
  );

  assert.equal(SLIDE_BG_PATTERNS.length, 16, 'Expected 16 slide background patterns');
  for (const pat of SLIDE_BG_PATTERNS) {
    const css = getSlidePatternCss(pat.id, false);
    if (pat.id === 'none') {
      assert.equal(Object.keys(css).length, 0);
    } else {
      assert.ok(
        typeof css.backgroundImage === 'string' && css.backgroundImage.length > 10,
        `Pattern ${pat.id} must produce valid backgroundImage CSS`
      );
    }
  }

  assert.ok(FONT_FAMILY_OPTIONS.length >= 24, `Expected >=24 fonts, got ${FONT_FAMILY_OPTIONS.length}`);
  assert.ok(THEME_FONT_PAIRINGS.length >= 12, `Expected >=12 font pairings, got ${THEME_FONT_PAIRINGS.length}`);
  for (const font of FONT_FAMILY_OPTIONS) {
    const css = getFontFamilyCss(font.id);
    assert.ok(css.length > 0 && css.includes(','), `Font ${font.id} must resolve to valid CSS font stack`);
  }

  // Applying patterned theme sets backgroundPattern; applying plain theme resets it to 'none'
  const course = createDefaultCourse();
  const baseSlide = course.slides[0];
  const batikTheme = SLIDE_THEMES.find((t) => t.backgroundPattern === 'batik-kawung');
  const plainTheme = SLIDE_THEMES.find((t) => !t.backgroundPattern || t.backgroundPattern === 'none');
  assert.ok(batikTheme, 'Expected a Batik Kawung theme');
  assert.ok(plainTheme, 'Expected a plain non-patterned theme');

  const withBatik = applySlideTheme(baseSlide, batikTheme);
  assert.equal(withBatik.backgroundPattern, 'batik-kawung');
  const clearedPlain = applySlideTheme(withBatik, plainTheme);
  assert.equal(clearedPlain.backgroundPattern, 'none');
});

test('Learning music gallery provides the 10 interactive background music concepts with exact BPMs and 22050Hz WAV data URLs', () => {
  assert.equal(LEARNING_MUSIC_GALLERY.length, 10, 'Expected exactly 10 interactive background music tracks');
  assert.equal(LEARNING_MUSIC_CATEGORIES.length, 5, 'Expected Semua + 4 interactive categories');
  assert.deepEqual(LEARNING_MUSIC_CATEGORIES, [
    'Semua',
    'Kuis & Interaksi',
    'Fokus & Materi',
    'Cerita & Refleksi',
    'Ceria & Selebrasi',
  ]);

  const expectedSpecs: Array<[string, string, number]> = [
    ['modern-quiz-groove', 'Modern Quiz Groove', 124],
    ['warm-lofi-focus', 'Warm Lo-Fi Focus', 80],
    ['tech-minimalist-plucks', 'Tech Minimalist Plucks', 110],
    ['upbeat-nu-disco', 'Upbeat Nu-Disco / Funk Lite', 118],
    ['high-energy-countdown', 'High-Energy Countdown', 132],
    ['playful-pizzicato-marimba', 'Playful Pizzicato & Marimba', 112],
    ['deep-ambient-pad', 'Deep Ambient Pad', 70],
    ['energetic-corporate-pop', 'Energetic Corporate Pop', 120],
    ['warm-acoustic-storytelling', 'Warm Acoustic Storytelling', 95],
    ['triumphant-victory-loop', 'Triumphant Victory Loop', 122],
  ];

  expectedSpecs.forEach(([id, title, bpm], idx) => {
    const track = LEARNING_MUSIC_GALLERY[idx];
    assert.equal(track.id, id);
    assert.equal(track.title, title);
    assert.equal(track.bpm, bpm);
    assert.ok(track.useCase.length > 0, `Track ${id} must include useCase`);
  });

  const usedCategories = new Set(LEARNING_MUSIC_GALLERY.map((t) => t.category));
  assert.equal(usedCategories.size, 4, 'All 4 interactive categories should have tracks');

  for (const track of LEARNING_MUSIC_GALLERY) {
    const dataUrl = generateLearningMusicDataUrl(track.id);
    assert.ok(dataUrl.startsWith('data:audio/wav;base64,'), `Track ${track.id} must return WAV data URL`);
    const base64 = dataUrl.slice('data:audio/wav;base64,'.length);
    const buf = Buffer.from(base64, 'base64');
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF');
    assert.equal(buf.subarray(8, 12).toString('ascii'), 'WAVE');
    assert.equal(buf.readUInt32LE(24), 22050, `Track ${track.id} must be synthesized at 22050 Hz`);
    assert.ok(buf.length > 100000, `Track ${track.id} 8-bar WAV payload should contain rich samples`);
  }
});

test('Redesigned quiz visual theme & SCORM export include Shorts overlay cropping, Google Fonts, patterns, and tonal quiz tiles', async () => {
  const course = createDefaultCourse();
  const quizSlide = course.slides.find((s) => Boolean(s.quiz));
  assert.ok(quizSlide, 'Default course must include a quiz slide');

  const theme = resolveQuizVisualTheme(course, quizSlide);
  assert.ok(theme.tileAccents && theme.tileAccents.length >= 4, 'Quiz theme must expose distinct A/B/C/D tile accents');
  assert.ok(theme.topBarGradient.includes('linear-gradient'), 'Quiz theme must expose luminous top bar gradient');
  assert.equal(theme.optionBg, '#FFFFFF', 'Light quiz theme should use crisp white elevated option cards');

  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');

  assert.ok(
    html.includes('max(360%,calc(100% + 760px))'),
    'Exported YouTube player must use horizontal overscan to hide Shorts @account/Like/Share overlays'
  );
  assert.ok(html.includes('fonts.googleapis.com/css2'), 'Exported HTML must load curated Google Fonts');
  assert.ok(html.includes('.stage-pattern'), 'Exported HTML must support slide corak patterns');
  assert.ok(html.includes('.quiz-tile'), 'Exported HTML must render upgraded quiz letter tiles');
});

test('Video crop helpers clamp insets safely and compute accurate inner CSS positioning', () => {
  const zero = normalizeVideoCrop({});
  assert.deepEqual(zero, { top: 0, right: 0, bottom: 0, left: 0 });
  assert.equal(hasVideoCrop(zero), false);

  const clamped = normalizeVideoCrop({ top: 60, bottom: 50, left: -10, right: 20 });
  assert.equal(clamped.left, 0);
  assert.equal(clamped.right, 20);
  assert.ok(clamped.top + clamped.bottom <= 85, 'Vertical crop must keep at least 15% visible');
  assert.equal(hasVideoCrop(clamped), true);

  const style = computeVideoCropInnerStyle({ top: 10, bottom: 10, left: 20, right: 0 });
  assert.equal(style.width, '125.000%');
  assert.equal(style.height, '125.000%');
  assert.equal(style.left, '-25.000%');
  assert.equal(style.top, '-12.500%');
});

test('Shape catalog & galleries include 19 flow lines, 27+ block arrows, 15+ symbols, and 16 colorful click cursors', () => {
  const lines = SHAPE_CATALOG.filter((s) => s.category === 'Lines & Arrows');
  const arrows = SHAPE_CATALOG.filter((s) => s.category === 'Block Arrows');
  const symbols = SHAPE_CATALOG.filter((s) => s.category === 'Symbols');
  assert.ok(lines.length >= 19, `Expected >=19 flow lines, got ${lines.length}`);
  assert.ok(arrows.length >= 27, `Expected >=27 block arrows, got ${arrows.length}`);
  assert.ok(symbols.length >= 15, `Expected >=15 symbols, got ${symbols.length}`);
  assert.equal(COLORFUL_CLICK_CURSORS.length, 16, 'Expected 16 colorful click cursors');

  for (const c of COLORFUL_CLICK_CURSORS) {
    const svg = buildShapeSvgMarkup(c.shapeId, c.fill, c.stroke, 3, false);
    assert.ok(svg.length > 20, `Click cursor ${c.id} must produce valid SVG markup`);
  }
});

test('Flow line sketched filter, stealth arrowheads, 7 dash styles, and medium/strong shadow presets work accurately', () => {
  assert.equal(LINE_DASH_OPTIONS.length, 7);
  assert.ok(LINE_ARROW_OPTIONS.some((a) => a.id === 'stealth'));
  assert.equal(LINE_SKETCHED_OPTIONS.length, 4);

  const sketchedSvg = buildShapeSvgMarkup('line-arrow', 'transparent', '#0284C7', 4, {
    width: 220,
    height: 60,
    strokeDashArray: '18 7',
    lineStartArrow: 'none',
    lineEndArrow: 'stealth',
    lineSketched: 'freehand',
  });
  assert.ok(sketchedSvg.includes('feTurbulence'), 'Sketched line should include SVG displacement filter');
  assert.ok(sketchedSvg.includes('marker-end="url(#'), 'Arrow line should attach arrowhead marker');

  assert.ok(resolveElementShadowCss('medium'), 'medium shadow preset must resolve to valid CSS');
  assert.ok(resolveElementShadowCss('strong'), 'strong shadow preset must resolve to valid CSS');
  assert.ok(getShapeShadowDropFilter('strong'), 'SVG shape strong shadow must resolve to drop-shadow');
});

test('True non-stretching video crop trims bounding box while keeping full uncropped media geometry constant', () => {
  const initialBox = { x: 100, y: 80, width: 480, height: 270 };
  const fullBefore = getFullUncroppedVideoRect(initialBox, {});
  assert.deepEqual(fullBefore, initialBox);

  // Apply 25% left crop and 20% bottom crop -> visible width should shrink by 25%, x shifts right by 120px, height shrinks by 20%
  const updated = applyVideoCropUpdate(initialBox, {}, { left: 25, bottom: 20 });
  assert.equal(updated.x, 220);
  assert.equal(updated.y, 80);
  assert.equal(updated.width, 360);
  assert.equal(updated.height, 216);

  // Full uncropped rect MUST stay identical (zero stretching/resizing!)
  const fullAfter = getFullUncroppedVideoRect(updated, {
    top: updated.videoCropTop,
    right: updated.videoCropRight,
    bottom: updated.videoCropBottom,
    left: updated.videoCropLeft,
  });
  assert.ok(Math.abs(fullAfter.x - fullBefore.x) <= 1);
  assert.ok(Math.abs(fullAfter.y - fullBefore.y) <= 1);
  assert.ok(Math.abs(fullAfter.width - fullBefore.width) <= 1);
  assert.ok(Math.abs(fullAfter.height - fullBefore.height) <= 1);

  // Dragging right handle inward by -96px (20% of 480px) trims right edge cleanly
  const dragged = computeVideoCropDrag('e', initialBox, {}, -96, 0);
  assert.equal(dragged.x, 100);
  assert.equal(dragged.width, 384);
  assert.equal(dragged.videoCropRight, 20);
});

test('Slide Master 1-click apply updates gradient/pattern/image/colors/fonts immediately and persists when Slide 1 is deleted', () => {
  assert.equal(DEFAULT_SLIDE_MASTER.hideOnFirstSlide, false, 'Default Slide Master must not hide on Slide 1');
  const hexaPreset = BRAND_MASTER_PRESETS.find((p) => p.id === 'hexa-science' || p.name.includes('Hexa'));
  assert.ok(hexaPreset, 'BRAND_MASTER_PRESETS should include Hexa Sains Lab');
  assert.equal(hexaPreset.backgroundPattern, 'hexagons', 'Preset must preserve backgroundPattern');

  const course = createDefaultCourse();
  // Give slide 0 a stale gradient and richTextHtml color to ensure Slide Master overrides both cleanly
  course.slides[0].backgroundGradient = 'linear-gradient(135deg, #000000 0%, #111111 100%)';
  const headingEl = course.slides[0].layers[0].elements.find((e) => e.type === 'heading');
  if (headingEl) {
    headingEl.richTextHtml = '<span style="color: #ff0000; font-family: Arial">Judul</span>';
  }

  const masterWithBg = {
    ...DEFAULT_SLIDE_MASTER,
    enabled: true,
    primaryColor: hexaPreset.primaryColor,
    secondaryColor: hexaPreset.secondaryColor,
    headingColor: hexaPreset.headingColor,
    bodyColor: hexaPreset.bodyColor,
    cardBgColor: hexaPreset.cardBgColor,
    backgroundColor: '#F0FDFA',
    backgroundPattern: hexaPreset.backgroundPattern,
    backgroundImage: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    backgroundOverlayColor: '#0F172A',
    backgroundOverlayOpacity: 0.3,
    headingFont: hexaPreset.headingFont,
    bodyFont: hexaPreset.bodyFont,
  };

  const applied = applyGlobalSlideMaster(course, masterWithBg, {
    applyColors: true,
    applyBackground: true,
    applyFonts: true,
    syncQuizTheme: true,
  });

  // Stale gradient cleared, solid color + pattern + custom image applied across ALL slides
  for (const sl of applied.slides) {
    assert.equal(sl.backgroundGradient, undefined, 'Stale backgroundGradient must be cleared for solid master');
    assert.equal(sl.backgroundColor, '#F0FDFA');
    assert.equal(sl.backgroundPattern, 'hexagons');
    assert.equal(sl.backgroundImage, masterWithBg.backgroundImage);
    assert.equal(sl.backgroundOverlayOpacity, 0.3);
  }
  const updatedHeading = applied.slides[0].layers[0].elements.find((e) => e.type === 'heading');
  assert.equal(updatedHeading?.textColor, hexaPreset.headingColor);
  assert.equal(updatedHeading?.fontFamily, hexaPreset.headingFont);
  assert.ok(!updatedHeading?.richTextHtml?.includes('#ff0000'), 'Conflicting inline color must be stripped');

  // Deleting Slide 1 preserves Slide Master completely
  const afterDeleteSlide1 = { ...applied, slides: applied.slides.slice(1) };
  assert.equal(afterDeleteSlide1.slideMaster?.enabled, true);
  assert.equal(afterDeleteSlide1.slideMaster?.backgroundImage, masterWithBg.backgroundImage);
  assert.equal(afterDeleteSlide1.slideMaster?.hideOnFirstSlide, false);
});

test('SCORM export includes clean TikTok loading veil + 4-edge crop, Reference-3 Poll Results chart, and video crop wrapper', async () => {
  const course = createDefaultCourse();
  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');

  assert.ok(html.includes('wrapWithVideoCrop'), 'Exported player must support video cropping');
  assert.ok(html.includes('yt-pending'), 'Exported YouTube player must hide title/pause HUD until playing');
  assert.ok(
    html.includes('top:-18%;height:136%;left:-4%;width:126%') && html.includes('tt-ready'),
    'Exported TikTok player must veil initial TikTok logo and clip all 4 edge overlays'
  );
  assert.ok(
    html.includes('poll-ref-tab') &&
      html.includes('poll-ref-pill') &&
      html.includes('backdrop-filter:blur(22px)'),
    'Exported SCORM player must include frosted-glass poll results card'
  );
});

test('PowerPoint-style corner video crop handles (nw/ne/sw/se) trim two edges simultaneously without stretching', () => {
  const initialBox = { x: 100, y: 80, width: 400, height: 240 };
  const fullBefore = getFullUncroppedVideoRect(initialBox, {});

  // Dragging top-left corner inward by (+80px, +60px) trims 20% left and 25% top
  const nw = computeVideoCropDrag('nw', initialBox, {}, 80, 60);
  assert.equal(nw.x, 180);
  assert.equal(nw.y, 140);
  assert.equal(nw.width, 320);
  assert.equal(nw.height, 180);
  assert.equal(nw.videoCropLeft, 20);
  assert.equal(nw.videoCropTop, 25);

  const fullAfter = getFullUncroppedVideoRect(nw, {
    top: nw.videoCropTop,
    right: nw.videoCropRight,
    bottom: nw.videoCropBottom,
    left: nw.videoCropLeft,
  });
  assert.ok(Math.abs(fullAfter.x - fullBefore.x) <= 1);
  assert.ok(Math.abs(fullAfter.y - fullBefore.y) <= 1);
  assert.ok(Math.abs(fullAfter.width - fullBefore.width) <= 1);
  assert.ok(Math.abs(fullAfter.height - fullBefore.height) <= 1);
});

test('Image crop trims bounding box tightly (zero blank margin) and resets back to full uncropped dimensions', () => {
  const baseImage: CanvasElement = {
    id: 'img-crop-test',
    type: 'image',
    name: 'Foto Kantor',
    x: 100,
    y: 50,
    width: 400,
    height: 300,
    src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    startTime: 0,
    duration: 10,
    animation: { entrance: 'none', durationMs: 400, delayMs: 0 },
  };

  // Drag left crop edge inward by 100px (25% of 400px)
  const croppedPatch = computeEdgeCropDrag(
    'w',
    baseImage,
    { top: 0, right: 0, bottom: 0, left: 0 },
    100,
    0
  );
  assert.equal(croppedPatch.x, 200, 'Bounding box x must shift right to flush crop edge');
  assert.equal(croppedPatch.width, 300, 'Bounding box width must shrink tightly with zero blank left space');
  assert.equal(croppedPatch.imageCrop?.left, 25);

  const croppedEl: CanvasElement = { ...baseImage, ...croppedPatch };

  // Full uncropped geometry stays intact (no image squishing!)
  const fullRect = getFullUncroppedImageRect(croppedEl, croppedEl.imageCrop);
  assert.ok(Math.abs(fullRect.x - 100) <= 1);
  assert.ok(Math.abs(fullRect.width - 400) <= 1);

  // Inner <img> style expands to 133.33% shifted left by -33.33% so pixels stay 1:1
  const imgStyle = getImageCropImgStyle(croppedEl);
  assert.equal(imgStyle.position, 'absolute');
  assert.equal(imgStyle.width, '133.333%');
  assert.equal(imgStyle.left, '-33.333%');

  // Ghost frame offset matches exact cropped-out left strip
  const ghost = getUncroppedGhostFrame(croppedEl);
  assert.ok(Math.abs(ghost.left + 100) <= 1);
  assert.ok(Math.abs(ghost.width - 400) <= 1);

  // Reset restores exact original x, y, width, height
  const resetPatch = computeResetEdgeCrop(croppedEl);
  assert.ok(Math.abs((resetPatch.x ?? 0) - 100) <= 1);
  assert.ok(Math.abs((resetPatch.y ?? 0) - 50) <= 1);
  assert.ok(Math.abs((resetPatch.width ?? 0) - 400) <= 1);
  assert.ok(Math.abs((resetPatch.height ?? 0) - 300) <= 1);
});

test('Expanded Entrance, Emphasis, and Exit animation catalogs have zero hidden/orphan groups', () => {
  assert.ok(ENTRANCE_ANIMATIONS.length >= 50, `Expected >=50 entrance animations, got ${ENTRANCE_ANIMATIONS.length}`);
  assert.ok(EMPHASIS_ANIMATIONS.length >= 42, `Expected >=42 emphasis animations, got ${EMPHASIS_ANIMATIONS.length}`);
  assert.ok(EXIT_ANIMATIONS.length >= 28, `Expected >=28 exit animations, got ${EXIT_ANIMATIONS.length}`);

  const entranceGroupSet = new Set<string>(ENTRANCE_ANIMATION_GROUPS);
  for (const a of ENTRANCE_ANIMATIONS) {
    assert.ok(entranceGroupSet.has(a.group), `Entrance animation "${a.id}" has orphan group "${a.group}"`);
  }
  const emphasisGroupSet = new Set<string>(EMPHASIS_ANIMATION_GROUPS);
  for (const e of EMPHASIS_ANIMATIONS) {
    assert.ok(emphasisGroupSet.has(e.group), `Emphasis animation "${e.id}" has orphan group "${e.group}"`);
  }
  const exitGroupSet = new Set<string>(EXIT_ANIMATION_GROUPS);
  for (const x of EXIT_ANIMATIONS) {
    assert.ok(exitGroupSet.has(x.group), `Exit animation "${x.id}" has orphan group "${x.group}"`);
  }
});

test('Per-slide background music overrides global/scene music in SCORM export and is preserved by media optimizer', async () => {
  const course = createDefaultCourse();
  const globalMusicSrc = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  const slideSpecificSrc = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAA';

  course.backgroundMusic = {
    id: 'bgm-global',
    name: 'musik-global.wav',
    src: globalMusicSrc,
    durationSeconds: 30,
    autostart: true,
    loop: true,
    volume: 0.25,
    duckOnNarration: true,
  };
  course.slides[0].backgroundMusic = {
    id: 'bgm-slide-1',
    name: 'musik-khusus-slide-1.wav',
    src: slideSpecificSrc,
    durationSeconds: 20,
    autostart: true,
    loop: true,
    volume: 0.3,
    duckOnNarration: true,
  };
  course.mediaLibrary = [
    { id: 'ml-global', kind: 'audio', name: 'musik-global.wav', src: globalMusicSrc, addedAt: new Date().toISOString() },
    { id: 'ml-slide-1', kind: 'audio', name: 'musik-khusus-slide-1.wav', src: slideSpecificSrc, addedAt: new Date().toISOString() },
  ];

  // Media optimizer must recognize both global and per-slide background music as USED
  const unusedReport = findUnusedMediaAssets(course);
  assert.equal(unusedReport.unusedCount, 0, 'Per-slide and global background music must not be marked unused');

  // Exported SCORM player must check slide.backgroundMusic BEFORE activeScene.audio and COURSE.backgroundMusic
  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');
  assert.ok(html.includes('slide.backgroundMusic && slide.backgroundMusic.src'), 'SCORM syncBackgroundMusic must prioritize slide.backgroundMusic');
  assert.ok(html.includes('musik-khusus-slide-1.wav'), 'SCORM export must serialize per-slide backgroundMusic');
  assert.ok(html.includes('fadeAudioTo'), 'SCORM export must include smooth crossfade helper');
  assert.ok(html.includes('slideHasUnmutedVideo'), 'SCORM export must auto-silence music on unmuted video slides');
  assert.ok(html.includes('slide.muteGlobalMusic'), 'SCORM export must honor per-slide muteGlobalMusic toggle');
  assert.ok(html.includes('el.motionPath'), 'SCORM export must render Motion Path runtime playback');
});

test('Background music resolution precedence and unmuted video auto-silence logic', () => {
  const course = createDefaultCourse();
  const globalSrc = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  const sceneSrc = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAA';
  const slideSrc = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQQAAAAA';

  course.backgroundMusic = {
    id: 'g1',
    name: 'Global',
    src: globalSrc,
    durationSeconds: 30,
    autostart: true,
    loop: true,
    volume: 0.4,
    duckOnNarration: true,
  };
  const slide = course.slides[0];
  const scene = course.scenes[0];

  assert.equal(resolveActiveBackgroundMusic(course, slide, scene).scope, 'course');

  scene.audio = { ...course.backgroundMusic, id: 'sc1', src: sceneSrc };
  assert.equal(resolveActiveBackgroundMusic(course, slide, scene).scope, 'scene');

  slide.backgroundMusic = { ...course.backgroundMusic, id: 'sl1', src: slideSrc };
  assert.equal(resolveActiveBackgroundMusic(course, slide, scene).scope, 'slide');

  slide.muteGlobalMusic = true;
  const mutedRes = resolveActiveBackgroundMusic(course, slide, scene);
  assert.equal(mutedRes.scope, 'muted');
  assert.equal(mutedRes.audio, null);
  slide.muteGlobalMusic = false;

  assert.equal(slideHasActiveUnmutedVideo(slide), false);
  const videoEl: CanvasElement = {
    id: 'vid-unmuted',
    type: 'video',
    name: 'Video Demo',
    x: 100,
    y: 80,
    width: 480,
    height: 270,
    src: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoMuted: false,
    startTime: 0,
    duration: 10,
    animation: { entrance: 'none', durationMs: 400, delayMs: 0 },
  };
  slide.layers[0].elements.push(videoEl);
  assert.equal(slideHasActiveUnmutedVideo(slide), true);
  assert.equal(
    computeEffectiveMusicVolume(course.backgroundMusic, {
      isVideoActive: true,
      silenceOnVideo: true,
    }),
    0
  );

  videoEl.videoMuted = true;
  assert.equal(slideHasActiveUnmutedVideo(slide), false);
  assert.ok(
    Math.abs(
      computeEffectiveMusicVolume(course.backgroundMusic, {
        isNarrationSpeaking: true,
        isVideoActive: false,
        silenceOnVideo: true,
      }) - 0.12
    ) < 0.001
  );
});

test('Shift-lock aspect ratio preserves exact W/H ratio during corner image and video crops', () => {
  const videoRes = computeVideoCropDrag(
    'se',
    { x: 100, y: 100, width: 480, height: 270 },
    { top: 0, right: 0, bottom: 0, left: 0 },
    -120,
    -10,
    true
  );
  const expectedRatio = 480 / 270;
  const videoRatio = videoRes.width / videoRes.height;
  assert.ok(
    Math.abs(videoRatio - expectedRatio) < 0.03,
    `Expected locked video crop ratio ~${expectedRatio.toFixed(3)}, got ${videoRatio.toFixed(3)}`
  );

  const imageRes = computeEdgeCropDrag(
    'nw',
    { x: 80, y: 60, width: 400, height: 300 },
    { top: 0, right: 0, bottom: 0, left: 0 },
    80,
    15,
    28,
    28,
    true
  );
  const imgExpectedRatio = 400 / 300;
  assert.ok(imageRes.width !== undefined && imageRes.height !== undefined);
  const imgRatio = imageRes.width / imageRes.height;
  assert.ok(
    Math.abs(imgRatio - imgExpectedRatio) < 0.03,
    `Expected locked image crop ratio ~${imgExpectedRatio.toFixed(3)}, got ${imgRatio.toFixed(3)}`
  );
});

test('Motion Path presets, SVG geometry, timeline interpolation, and WAAPI keyframes work accurately', () => {
  assert.ok(MOTION_PATH_PRESETS.length >= 7);
  assert.equal(createMotionPathFromPreset('none'), undefined);

  const arcPath = createMotionPathFromPreset('arc-up');
  assert.ok(arcPath && hasActiveMotionPath(arcPath));
  assert.equal(arcPath.type, 'arc-up');

  const startOff = sampleMotionPathOffset(arcPath, 0);
  const midOff = sampleMotionPathOffset(arcPath, 0.5);
  const endOff = sampleMotionPathOffset(arcPath, 1);
  assert.equal(startOff.x, 0);
  assert.equal(startOff.y, 0);
  assert.ok(midOff.y < 0, 'arc-up must curve upward (negative Y) at midpoint');
  assert.ok(Math.abs(endOff.x - arcPath.dx) < 0.01);
  assert.ok(Math.abs(endOff.y - arcPath.dy) < 0.01);

  const before = evaluateMotionPathAtTime(arcPath, 2.0, 1.0);
  assert.deepEqual(before, { x: 0, y: 0 });
  const after = evaluateMotionPathAtTime(arcPath, 2.0, 10.0);
  assert.ok(Math.abs(after.x - arcPath.dx) < 0.01);

  const geom = buildMotionPathSvgGeometry({ x: 100, y: 120, width: 160, height: 80 }, arcPath);
  assert.equal(geom.startX, 180);
  assert.equal(geom.startY, 160);
  assert.equal(geom.endX, 180 + arcPath.dx);
  assert.ok(geom.d.startsWith('M 180 160'));

  const keyframes = buildMotionPathKeyframes(arcPath, 16);
  assert.equal(keyframes.length, 17);
  assert.equal(keyframes[0].transform, 'translate3d(0.0px, 0.0px, 0)');
});

test('Executive slide theme decors generate crisp SVG data URIs, apply/reset cleanly, and export into SCORM HTML5', async () => {
  const crimson = SLIDE_THEMES.find((t) => t.id === 'korporat-crimson-banner');
  const geometri = SLIDE_THEMES.find((t) => t.id === 'onboarding-geometri-merah');
  assert.ok(crimson, 'Expected flagship Korporat Crimson theme');
  assert.ok(geometri, 'Expected flagship Onboarding Geometri theme');
  assert.equal(crimson.themeDecor, 'crimson-banner-footer');
  assert.equal(geometri.themeDecor, 'geometric-split-diamond');

  assert.equal(getSlideThemeDecorDataUri('none', '#DC2626', '#991B1B', false), null);
  assert.equal(getSlideThemeDecorDataUri(undefined, '#DC2626', '#991B1B', false), null);

  const allDecors = [
    'crimson-banner-footer',
    'geometric-split-diamond',
    'diagonal-corporate-wave',
    'executive-ribbon-left',
    'emerald-curve-header',
    'split-hero-arch',
    'editorial-frame-badge',
    'minimal-swiss-grid',
    'organic-blobs-fresh',
    'tech-mesh-prism',
    'duotone-chevron-right',
    'midnight-gold-luxe',
    'luminous-aurora-glass',
    'bento-modular-grid',
    'swiss-editorial-serif',
    'keynote-spotlight-glow',
    'pitch-diagonal-glass',
    'organic-botanical-arch',
    'neo-brutal-studio',
    'horizon-gradient-band',
    'isometric-glass-cards',
    'atelier-luxury-border',
    'kinetic-stripes-modern',
    'blueprint-hud-frame',
  ] as const;

  for (const decor of allDecors) {
    const uri = getSlideThemeDecorDataUri(decor, '#DC2626', '#1E293B', false);
    assert.ok(
      typeof uri === 'string' && uri.startsWith('data:image/svg+xml,'),
      `Decor ${decor} must return valid SVG data URI`
    );
    const decoded = decodeURIComponent(uri.slice('data:image/svg+xml,'.length));
    assert.ok(decoded.includes("viewBox='0 0 960 540'"), `Decor ${decor} must target 960x540 stage`);
  }

  // Every single one of the 100 curated themes must have a unique ID, valid hue, non-none decor, and valid SVG URI
  const uniqueIds = new Set(SLIDE_THEMES.map((t) => t.id));
  assert.equal(uniqueIds.size, 100, 'All 100 curated themes must have unique IDs');
  const pinterestDecors = [
    'pinterest-liquid-wave',
    'pinterest-cloud-scallop',
    'pinterest-pill-cutout',
    'pinterest-noir-split',
    'pinterest-diagonal-slash',
    'pinterest-agency-bold',
    'pinterest-envelope-fold',
    'pinterest-bauhaus-arc',
    'pinterest-magazine-frame',
    'pinterest-mesh-halo',
    'pinterest-ribbon-diagonal',
    'pinterest-donut-infographic',
  ] as const;
  for (const decor of pinterestDecors) {
    const uri = getSlideThemeDecorDataUri(decor, '#1D4ED8', '#60A5FA', false);
    assert.ok(
      typeof uri === 'string' && uri.startsWith('data:image/svg+xml,'),
      `Pinterest decor ${decor} must return valid SVG data URI`
    );
    const decoded = decodeURIComponent(uri.slice('data:image/svg+xml,'.length));
    assert.ok(decoded.includes("viewBox='0 0 960 540'"), `Pinterest decor ${decor} must target 960x540 stage`);
  }
  for (const theme of SLIDE_THEMES) {
    assert.ok(theme.themeDecor && theme.themeDecor !== 'none', `Theme ${theme.id} must define a vector decor`);
    assert.ok(theme.hue, `Theme ${theme.id} must define a brand color hue`);
    const uri = getSlideThemeDecorDataUri(
      theme.themeDecor,
      theme.primaryColor,
      theme.secondaryColor,
      Boolean(theme.isDark)
    );
    assert.ok(uri && uri.startsWith('data:image/svg+xml,'), `Theme ${theme.id} decor must generate valid SVG URI`);
  }

  const course = createDefaultCourse();
  const styledSlide = applySlideTheme(course.slides[0], crimson);
  assert.equal(styledSlide.themeDecor, 'crimson-banner-footer');
  assert.equal(styledSlide.themeDecorPrimary, crimson.accentColor);

  const resetSlide = resetSlideDesign(styledSlide);
  assert.equal(resetSlide.themeDecor, 'none');

  course.slides[0] = styledSlide;
  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');
  assert.ok(html.includes('_exportedDecorUri'), 'SCORM export must render _exportedDecorUri graphic overlay');
  assert.ok(html.includes('decorImg.src = slide._exportedDecorUri'), 'SCORM export must mount decorImg overlay on stage');
});






test('parseRichTextLines parses bold, italic, underline, strikethrough, inline hex colors, and line breaks for MP4 canvas renderer', () => {
  const lines = parseRichTextLines(
    '<p>Halo <b>Tebal</b> dan <span style="color:#E11D48"><i>Merah Miring</i></span><br/><u>Garis Bawah</u> <s>Coret</s></p>',
    { color: '#0F172A', bold: false, italic: false }
  );
  assert.equal(lines.length, 2, 'Expected 2 lines split at <br/>');
  const boldRun = lines[0].find((r) => r.text.includes('Tebal'));
  assert.ok(boldRun && boldRun.bold === true);
  const redItalicRun = lines[0].find((r) => r.text.includes('Merah Miring'));
  assert.ok(redItalicRun && redItalicRun.italic === true && redItalicRun.color === '#E11D48');
  const underlineRun = lines[1].find((r) => r.text.includes('Garis Bawah'));
  assert.ok(underlineRun && underlineRun.underline === true);
  const strikeRun = lines[1].find((r) => r.text.includes('Coret'));
  assert.ok(strikeRun && strikeRun.strikethrough === true);
});

test('PPTX importer resolves theme scheme colors, color transforms, linear gradients, and nested <p:grpSp> coordinates', async () => {
  const themeXml = `<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
    <a:themeElements><a:clrScheme name="Corp">
      <a:dk1><a:srgbClr val="112233"/></a:dk1>
      <a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>
      <a:accent1><a:srgbClr val="D61F26"/></a:accent1>
      <a:accent2><a:srgbClr val="0284C7"/></a:accent2>
    </a:clrScheme></a:themeElements>
  </a:theme>`;

  const scheme = parseThemeColorScheme(themeXml);
  assert.equal(scheme.accent1, '#D61F26');
  assert.equal(scheme.tx1, '#112233');

  assert.equal(resolvePptxColor('<a:schemeClr val="accent1"/>', scheme), '#D61F26');
  const shaded = resolvePptxColor(
    '<a:schemeClr val="accent2"><a:shade val="50000"/></a:schemeClr>',
    scheme
  );
  assert.ok(shaded && shaded !== '#0284C7', 'Shade transform should darken accent2');

  const grad = parsePptxGradientFill(
    `<a:gradFill><a:gsLst>
      <a:gs pos="0"><a:schemeClr val="accent1"/></a:gs>
      <a:gs pos="100000"><a:schemeClr val="accent2"/></a:gs>
    </a:gsLst><a:lin ang="5400000"/></a:gradFill>`,
    scheme
  );
  assert.ok(grad && grad.cssGradient.includes('#D61F26 0%') && grad.cssGradient.includes('#0284C7 100%'));

  const zip = new JSZip();
  zip.file('ppt/theme/theme1.xml', themeXml);
  zip.file(
    'ppt/slides/slide1.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
    <p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
      <p:cSld>
        <p:bg><p:bgPr><a:gradFill><a:gsLst>
          <a:gs pos="0"><a:srgbClr val="0F172A"/></a:gs>
          <a:gs pos="100000"><a:schemeClr val="accent2"/></a:gs>
        </a:gsLst><a:lin ang="2700000"/></a:gradFill></p:bgPr></p:bg>
        <p:spTree>
          <p:grpSp>
            <p:grpSpPr><a:xfrm>
              <a:off x="914400" y="514350"/><a:ext cx="4572000" cy="2571750"/>
              <a:chOff x="0" y="0"/><a:chExt cx="4572000" cy="2571750"/>
            </a:xfrm></p:grpSpPr>
            <p:sp>
              <p:spPr>
                <a:xfrm><a:off x="914400" y="514350"/><a:ext cx="1828800" cy="1028700"/></a:xfrm>
                <a:prstGeom prst="roundRect"/>
                <a:solidFill><a:schemeClr val="accent1"/></a:solidFill>
              </p:spPr>
              <p:txBody><a:p><a:r><a:t>Kartu Grup</a:t></a:r></a:p></p:txBody>
            </p:sp>
          </p:grpSp>
        </p:spTree>
      </p:cSld>
    </p:sld>`
  );

  const buf = await zip.generateAsync({ type: 'uint8array' });
  const imported = await parsePptxBuffer(buf, 'UjiGrup.pptx');
  assert.equal(imported.slides.length, 1);
  assert.ok(imported.slides[0].backgroundGradient?.includes('linear-gradient'));
  const grpShape = imported.slides[0].layers[0].elements.find((e) => e.text === 'Kartu Grup');
  assert.ok(grpShape, 'Grouped shape must be extracted from <p:grpSp>');
  // Group offset (96, 54) + child offset (96, 54) = (192, 108)
  assert.equal(grpShape.x, 192);
  assert.equal(grpShape.y, 108);
  assert.equal(grpShape.bgColor, '#D61F26');
});

test('Multi-select Align, Distribute, Match-Size and Design Palette ThemeDecor syncing work accurately', () => {
  const mkEl = (id: string, x: number, y: number, width: number, height: number): CanvasElement => ({
    id,
    type: 'shape',
    shapeVariant: 'rectangle',
    name: id,
    x,
    y,
    width,
    height,
    startTime: 0,
    duration: 10,
    animation: { entrance: 'none', durationMs: 300, delayMs: 0 },
  });

  const els = [mkEl('a', 40, 50, 120, 60), mkEl('b', 220, 140, 80, 90), mkEl('c', 500, 90, 100, 70)];
  const alignedLeft = computeMultiAlign(els, 'left');
  assert.equal(alignedLeft.b.x, 40);
  assert.equal(alignedLeft.c.x, 40);

  const distH = computeMultiDistribute(els, 'horizontal');
  assert.equal(distH.b.x, 290);

  const matchedW = computeMultiMatchSize(els, 'width');
  assert.equal(matchedW.b.width, 120);
  assert.equal(matchedW.c.width, 120);
  assert.equal(matchedW.a, undefined);

  const course = createDefaultCourse();
  const crimson = SLIDE_THEMES.find((t) => t.id === 'korporat-crimson-banner')!;
  const decorated = applySlideTheme(course.slides[0], crimson);
  const recolored = applyColorPaletteToSlide(decorated, ['#0F172A', '#059669', '#064E3B', '#334155', '#F8FAFC', '#FFFFFF']);
  assert.equal(recolored.themeDecorPrimary, '#059669');
  assert.equal(recolored.themeDecorSecondary, '#064E3B');
});

test('buildStoryboardHtml outputs print-ready A4 landscape handout with snapshots, notes, triggers, and toggleable quiz answer keys', () => {
  const course = createDefaultCourse();
  const quizSlide = course.slides.find((s) => Boolean(s.quiz))!;
  const snapshots = { [course.slides[0].id]: 'data:image/jpeg;base64,/9j/4AAQ' };

  const withKeys = buildStoryboardHtml(course, snapshots, {
    courseTitle: 'Modul K3 Uji',
    includeNotes: true,
    includeQuizAnswerKeys: true,
    includeTriggers: true,
  });
  assert.ok(withKeys.includes('size: A4 landscape'));
  assert.ok(withKeys.includes('Modul K3 Uji'));
  assert.ok(withKeys.includes('data:image/jpeg;base64,/9j/4AAQ'));
  assert.ok(withKeys.includes(quizSlide.quiz!.question));
  assert.ok(withKeys.includes('✓ Kunci'), 'Quiz answer key badge must render when includeQuizAnswerKeys is true');

  const withoutKeys = buildStoryboardHtml(course, snapshots, {
    includeQuizAnswerKeys: false,
  });
  assert.ok(!withoutKeys.includes('✓ Kunci'), 'Quiz answer key badge must be omitted when includeQuizAnswerKeys is false');
});

test('Smart Auto-Hide evaluateBottomNavDock hides dock on interactive/quiz slides and shows on plain reading slides', async () => {
  const course = createDefaultCourse();
  const coverSlide = course.slides[0]; // has next-slide trigger
  const quizSlide = course.slides.find((s) => Boolean(s.quiz))!;
  const readingSlide = {
    ...coverSlide,
    id: 'slide-plain-reading',
    quiz: undefined,
    triggers: [],
  };

  // Smart mode: hides on slides with nav triggers or quizzes, shows on plain reading slides
  const onCover = evaluateBottomNavDock(coverSlide, 'smart', 4);
  assert.equal(onCover.showDock, false);
  assert.equal(onCover.allowArrowKeys, false);
  assert.equal(onCover.reason, 'slide-has-nav');

  const onQuiz = evaluateBottomNavDock(quizSlide, 'smart', 4);
  assert.equal(onQuiz.showDock, false);
  assert.equal(onQuiz.allowArrowKeys, false);
  assert.equal(onQuiz.reason, 'slide-is-quiz');

  const onReading = evaluateBottomNavDock(readingSlide, 'smart', 4);
  assert.equal(onReading.showDock, true);
  assert.equal(onReading.allowArrowKeys, true);
  assert.equal(onReading.reason, 'reading-slide');

  // Always & Hidden overrides + single-slide guard
  assert.equal(evaluateBottomNavDock(coverSlide, 'always', 4).showDock, true);
  assert.equal(evaluateBottomNavDock(readingSlide, 'hidden', 4).showDock, false);
  assert.equal(evaluateBottomNavDock(readingSlide, 'always', 1).showDock, false);

  // SCORM export includes smart dock runtime helper
  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');
  assert.ok(html.includes('shouldShowChromelessDock'), 'Exported HTML must include Smart Auto-Hide evaluator');
  assert.ok(html.includes('id="chromelessDock"'), 'Exported chromeless HTML must include adaptive dock element');
});

test('Curated slide transitions (34 active after +14 new / -10 redundant), Original Prisma Waktu, Original Signature animations, and frosted Quiz tokens are complete and valid', async () => {
  const { evaluateSlideTransitionState } = await import('./videoAnimationMath');
  const activeTransitions = SLIDE_TRANSITIONS.filter((t) => t.id !== 'none');
  assert.equal(activeTransitions.length, 34, 'Must provide exactly 34 active slide transitions');
  assert.equal(new Set(SLIDE_TRANSITIONS.map((t) => t.id)).size, SLIDE_TRANSITIONS.length, 'Transition IDs must be unique');

  const originalTr = SLIDE_TRANSITIONS.find((t) => t.id === 'prism-fold');
  assert.ok(originalTr && originalTr.isOriginal && originalTr.label === 'Prisma Waktu');

  for (const tr of SLIDE_TRANSITIONS) {
    assert.ok(
      (SLIDE_TRANSITION_GROUPS as readonly string[]).includes(tr.category),
      `Transition ${tr.id} must belong to a known category`
    );
    const frame = evaluateSlideTransitionState(tr.id, 0.5, 960, 540);
    assert.ok(Number.isFinite(frame.toAlpha) && frame.toAlpha >= 0 && frame.toAlpha <= 1);
  }

  assert.ok(ENTRANCE_ANIMATIONS.some((a) => a.id === 'gravity-prism' && a.isOriginal));
  assert.ok(EMPHASIS_ANIMATIONS.some((a) => a.id === 'aurora-pulse' && a.isOriginal));
  assert.ok(EXIT_ANIMATIONS.some((a) => a.id === 'prism-dissolve' && a.isOriginal));

  const course = createDefaultCourse();
  const quizSlide = course.slides.find((s) => Boolean(s.quiz))!;
  const qt = resolveQuizVisualTheme(course, quizSlide);
  assert.ok(qt.glassCardBg && qt.editorialHeaderBg && qt.optionSelectedRing && qt.accentRgb);
});

test('Triggered image/button/shape tactile press effect (no pulsing glow), hardened Smart Next dock, and red pulsing Lanjut in SCORM', async () => {
  const sampleTriggers = [
    {
      id: 'trg-img',
      sourceElementId: 'el-img',
      event: 'click' as const,
      action: 'show-layer' as const,
      targetLayerId: 'layer-1',
    },
    {
      id: 'trg-btn',
      sourceElementId: 'el-btn',
      event: 'click' as const,
      action: 'next-slide' as const,
    },
    {
      id: 'trg-shape',
      sourceElementId: 'el-shape',
      event: 'click' as const,
      action: 'jump-slide' as const,
      targetSlideId: 's2',
    },
    {
      id: 'trg-text',
      sourceElementId: 'el-text',
      event: 'click' as const,
      action: 'next-slide' as const,
    },
  ];

  // Image, button, and shape with triggers get the tactile press effect
  assert.equal(shouldShowTriggerPressEffect({ id: 'el-img', type: 'image' }, sampleTriggers, false), true);
  assert.equal(shouldShowTriggerPressEffect({ id: 'el-btn', type: 'button' }, sampleTriggers, false), true);
  assert.equal(shouldShowTriggerPressEffect({ id: 'el-shape', type: 'shape' }, sampleTriggers, false), true);

  // Disabled, untriggered, or non-target types do NOT get the tactile press effect
  assert.equal(shouldShowTriggerPressEffect({ id: 'el-btn', type: 'button' }, sampleTriggers, true), false);
  assert.equal(shouldShowTriggerPressEffect({ id: 'el-untriggered', type: 'image' }, sampleTriggers, false), false);
  assert.equal(shouldShowTriggerPressEffect({ id: 'el-text', type: 'text' }, sampleTriggers, false), false);
  assert.equal(shouldShowTriggerPressEffect({ id: 'el-img', type: 'image' }, [], false), false);

  // Smart Auto-Hide Next dock MUST appear when a slide has orphan triggers, hidden element triggers, or prev-slide only
  const course = createDefaultCourse();
  const baseSlide = course.slides[0];
  const orphanTriggerSlide = {
    ...baseSlide,
    id: 'slide-orphan-trigger',
    quiz: undefined,
    layers: [{ ...baseSlide.layers[0], elements: [] }],
    triggers: [
      { id: 'trg-orphan', event: 'click' as const, sourceElementId: 'deleted-btn-id', action: 'next-slide' as const },
    ],
  };
  assert.equal(evaluateBottomNavDock(orphanTriggerSlide, 'smart', 4).showDock, true, 'Orphan next-slide trigger must NOT hide Next dock');

  const prevOnlySlide = {
    ...baseSlide,
    id: 'slide-prev-only',
    quiz: undefined,
    triggers: [
      { id: 'trg-prev', event: 'click' as const, sourceElementId: baseSlide.layers[0].elements[0].id, action: 'prev-slide' as const },
    ],
  };
  assert.equal(evaluateBottomNavDock(prevOnlySlide, 'smart', 4).showDock, true, 'Slide with only prev-slide trigger must still show Next dock');

  const layerOnlySlide = {
    ...baseSlide,
    id: 'slide-layer-only',
    quiz: undefined,
    triggers: [
      { id: 'trg-layer', event: 'click' as const, sourceElementId: baseSlide.layers[0].elements[0].id, action: 'show-layer' as const, targetId: 'layer-1' },
    ],
  };
  assert.equal(evaluateBottomNavDock(layerOnlySlide, 'smart', 4).showDock, true, 'Slide with only show-layer trigger (no forward nav) must show Next dock');

  // SCORM export includes tactile press effect, zero pulsing glow, and keeps red pulsing Lanjut on Quiz + Polling
  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');
  assert.ok(html.includes('.trigger-tactile-press'), 'SCORM HTML must include .trigger-tactile-press styling');
  assert.ok(html.includes("pressWrap.classList.add('trigger-tactile-press')"), 'SCORM HTML must apply trigger-tactile-press to triggered image/button/shape');
  assert.ok(!html.includes('slTriggerPulseGlow'), 'SCORM HTML must NOT include cancelled pulsing glow');
  assert.ok(!html.includes('trigger-pulse-glow'), 'SCORM HTML must NOT include cancelled trigger-pulse-glow class');
  assert.ok(html.includes('slLanjutRedPulse'), 'SCORM HTML must keep slLanjutRedPulse for Quiz & Polling');
  assert.ok(html.includes("pollNext.className = 'btn btn-lanjut-pulse'"), 'SCORM HTML must keep red pulsing Lanjut button on Polling results');
  assert.ok(html.includes("cont.className = 'btn btn-lanjut-pulse'"), 'SCORM HTML must keep red pulsing Lanjut button on Quiz results');
});

test('SCORM/HTML5 parity: all 30 slide transitions & object animations, top-right Mute/Replay controls, theme Poll icons, Final Score Summary, and Touch Swipe', async () => {
  // 1. Touch swipe pure logic tests
  assert.equal(
    evaluateTouchSwipeNavigation({ startX: 300, startY: 200, endX: 180, endY: 205, elapsedMs: 220, allowSwipe: true }),
    'next',
    'Left swipe on plain reading slide must navigate next'
  );
  assert.equal(
    evaluateTouchSwipeNavigation({ startX: 120, startY: 200, endX: 240, endY: 210, elapsedMs: 220, allowSwipe: true }),
    'prev',
    'Right swipe on plain reading slide must navigate prev'
  );
  assert.equal(
    evaluateTouchSwipeNavigation({ startX: 200, startY: 300, endX: 180, endY: 120, elapsedMs: 220, allowSwipe: true }),
    null,
    'Vertical scroll gesture must not trigger horizontal swipe navigation'
  );
  assert.equal(
    evaluateTouchSwipeNavigation({ startX: 200, startY: 200, endX: 170, endY: 200, elapsedMs: 200, allowSwipe: true }),
    null,
    'Short horizontal jitter below threshold must be ignored'
  );
  assert.equal(
    evaluateTouchSwipeNavigation({ startX: 300, startY: 200, endX: 150, endY: 200, elapsedMs: 200, allowSwipe: false }),
    null,
    'Interactive/quiz slides (allowSwipe: false) must ignore swipe gestures'
  );
  assert.equal(
    evaluateTouchSwipeNavigation({ startX: 300, startY: 200, endX: 150, endY: 200, elapsedMs: 200, allowSwipe: true, isInteractiveTarget: true }),
    null,
    'Touches starting on buttons/inputs must not trigger swipe navigation'
  );

  // 2. SCORM/HTML5 export parity checks
  const course = createDefaultCourse();
  course.settings.themeColor = '#7C3AED';
  course.slides[0].transition = 'prism-fold';
  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');

  // All 30 active slide transitions + original signature object animations present in exported CSS
  for (const tr of SLIDE_TRANSITIONS.filter((t) => t.id !== 'none')) {
    assert.ok(html.includes(`.trans-${tr.id}`), `SCORM CSS must include transition class .trans-${tr.id}`);
  }
  assert.ok(html.includes('.trans-prism-fold::after'), 'SCORM CSS must include Prisma Waktu specular beam');
  assert.ok(html.includes('.anim-gravity-prism'), 'SCORM CSS must include original entrance .anim-gravity-prism');
  assert.ok(html.includes('.emph-aurora-pulse'), 'SCORM CSS must include original emphasis .emph-aurora-pulse');
  assert.ok(html.includes('.exit-prism-dissolve'), 'SCORM CSS must include original exit .exit-prism-dissolve');
  assert.ok(html.includes("' trans-' + slide.transition"), 'SCORM runtime must apply slide.transition on slideScene');
  assert.ok(html.includes("'anim-' + entranceType"), 'SCORM runtime must apply entrance animations to elements');
  assert.ok(html.includes("' emph-' + anim.emphasis"), 'SCORM runtime must apply emphasis animations to elements');
  assert.ok(html.includes("'exit-' + exitType"), 'SCORM runtime must schedule exit animations on elements');

  // Top-right circular Mute/Unmute & Replay controls in chromeless mode
  assert.ok(html.includes('id="chromelessControls"'), 'SCORM chromeless export must include top-right controls container');
  assert.ok(html.includes('id="scormMuteBtn"'), 'SCORM export must include circular Mute/Unmute button');
  assert.ok(html.includes('id="scormReplayBtn"'), 'SCORM export must include circular Replay Slide button');
  assert.ok(html.includes('syncMuteUiAndMedia'), 'SCORM export must wire master mute across audio & video');

  // Theme-harmonized Poll SVG icons (using active theme accent #7C3AED, zero legacy olive green)
  assert.ok(!html.includes('#CBE296'), 'SCORM Poll icons must NOT use legacy olive-green #CBE296');
  assert.ok(!html.includes('#7EB26E'), 'SCORM Poll icons must NOT use legacy olive-green #7EB26E');
  assert.ok(!html.includes('#2C6E49'), 'SCORM Poll icons must NOT use legacy olive-green #2C6E49');
  assert.ok(html.includes('rgba(124, 58, 237, 0.16)'), 'SCORM Poll icons must harmonize tint fill with active theme color #7C3AED');

  // Final Score Summary Screen with LULUS / BELUM LULUS and Ulangi Kursus
  assert.ok(html.includes('renderSummaryScreen'), 'SCORM export must include Final Score Summary Screen');
  assert.ok(html.includes('scormSummaryScreen'), 'SCORM Summary Screen must render dedicated summary overlay');
  assert.ok(html.includes('BELUM LULUS') && html.includes('LULUS'), 'SCORM Summary Screen must display LULUS / BELUM LULUS status');
  assert.ok(html.includes('Ulangi Kursus') && html.includes('restartCourse'), 'SCORM Summary Screen must include working Ulangi Kursus button');

  // Touch swipe handler in SCORM
  assert.ok(html.includes('bindTouchSwipe') && html.includes("stageOuter.addEventListener('touchstart'"), 'SCORM export must wire touch swipe navigation on reading slides');
});

test('Canvas drag/resize helpers: 3px activation deadzone, 14px marquee guard, 4-direction marquee intersection, and zoom-compensated handle scaling', () => {
  assert.equal(shouldActivateDrag(100, 100, 101, 101), false, '1px click tremor must not start dragging');
  assert.equal(shouldActivateDrag(100, 100, 103, 100), true, '>=3px drag must activate move');

  assert.equal(isValidMarqueeDrag(200, 200, 208, 205), false, 'Tiny slip near a resize handle must not trigger marquee multi-select');
  assert.equal(isValidMarqueeDrag(200, 200, 218, 204), true, 'Intentional drag >=14px must trigger marquee selection');

  const norm = normalizeMarqueeBox({ x: 300, y: 250, width: -120, height: -80 });
  assert.deepEqual(norm, { x: 180, y: 170, width: 120, height: 80 });

  const baseCourse = createDefaultCourse();
  const sampleEl = baseCourse.slides[0].layers[0].elements[0];
  const items = [
    { ...sampleEl, id: 'a', x: 200, y: 180, width: 80, height: 50, hidden: false, locked: false },
    { ...sampleEl, id: 'b', x: 500, y: 400, width: 80, height: 50, hidden: false, locked: false },
  ];
  assert.deepEqual(
    computeMarqueeIntersectingIds(items, { x: 300, y: 250, width: -120, height: -80 }),
    ['a'],
    'Right-to-left / bottom-to-top marquee must select only intersecting element'
  );

  // At 61% zoom (user screenshot), handles scale up cleanly for easy grabbing
  const scaleAt61 = computeHandleHitScale(0.61);
  assert.ok(scaleAt61 > 1.5 && scaleAt61 <= 2.1, `Expected zoom-compensated handle scale >1.5 at 61% zoom, got ${scaleAt61}`);
  assert.equal(computeHandleHitScale(1), 1);
  assert.ok(computeHandleHitScale(2) >= 0.75, 'Handle hit scale must stay clamped at high zoom');
});

test('SCORM 1.2 visual fidelity (backgroundImage, overlay, richTextHtml, bgGradient, numeric fontWeight) and safe deferred last-slide completion', async () => {
  const course = createDefaultCourse();
  const tinyPngDataUrl = 'data:image/png;base64,' + 'A'.repeat(2400);
  course.slides[0].backgroundImage = tinyPngDataUrl;
  course.slides[0].backgroundOverlayColor = '#0F172A';
  course.slides[0].backgroundOverlayOpacity = 0.25;
  const baseEl = course.slides[0].layers[0].elements[0];
  baseEl.text = 'T.A.L.K';
  baseEl.textColor = '#0F172A';
  baseEl.richTextHtml = '<span style="color:#FFFFFF;font-weight:800">T.A.L.K</span>';
  baseEl.fontWeight = 'semibold';
  baseEl.bgGradient = 'linear-gradient(135deg, #10B981, #059669)';
  baseEl.buttonStyle = '3d';

  const lastSlide = course.slides[course.slides.length - 1];
  lastSlide.quiz = undefined;
  lastSlide.triggers = [];

  const { blob, files } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');
  const driverJs = await zip.file('scormdriver.js')!.async('string');
  const manifestXml = await zip.file('imsmanifest.xml')!.async('string');

  assert.ok(files.some((f) => f.startsWith('media/asset-') && f.endsWith('.png')), 'backgroundImage data URL must be extracted into media/asset-*.png');
  assert.ok(manifestXml.includes('media/asset-'), 'imsmanifest.xml must list extracted backgroundImage asset');
  assert.ok(html.includes('slide.backgroundImage'), 'SCORM player must render slide.backgroundImage');
  assert.ok(html.includes('slide.backgroundOverlayOpacity'), 'SCORM player must render slide background overlay');
  assert.ok(html.includes('_exportedRichHtml'), 'SCORM player must bake and render richTextHtml');
  assert.ok(html.includes('color:#FFFFFF;font-weight:800'), 'Sanitized richTextHtml white span must be preserved in SCORM payload');
  assert.ok(html.includes('linear-gradient(135deg, #10B981, #059669)'), 'bgGradient must be preserved in SCORM payload');
  assert.ok(html.includes('"_exportedFontWeight":"600"'), 'semibold fontWeight must be mapped to valid CSS numeric 600');
  assert.ok(html.includes('.el-anim-wrap{position:absolute;z-index:2}'), 'Elements must layer cleanly above z-index:0 background image');

  assert.ok(
    html.includes('setProgress(slide.numberLabel, pct, false)'),
    'Entering any slide (including the last slide) must NOT prematurely mark SCORM completed'
  );
  assert.ok(driverJs.includes('reportCompletion:'), 'scormdriver.js must expose explicit reportCompletion');

  const cmiStore: Record<string, string> = {};
  const mockWindow: Record<string, unknown> = {
    location: { search: '' },
    API: {
      LMSInitialize: () => 'true',
      LMSGetValue: (k: string) => cmiStore[k] || '',
      LMSSetValue: (k: string, v: string) => {
        cmiStore[k] = String(v);
        return 'true';
      },
      LMSCommit: () => 'true',
      LMSFinish: () => 'true',
    },
  };
  const runDriver = new Function('window', 'localStorage', driverJs);
  runDriver(mockWindow, { getItem: () => '', setItem: () => {}, removeItem: () => {} });
  const lms = mockWindow.ArtikulasiLMS as {
    init: () => void;
    setProgress: (label: string, pct: number, allowComplete?: boolean) => void;
    reportScore: (pct: number, passed: boolean, finalize?: boolean) => void;
    reportCompletion: (pct: number, passed: boolean, hasQuizzes: boolean) => void;
  };
  lms.init();
  assert.equal(cmiStore['cmi.core.lesson_status'], 'incomplete');

  lms.setProgress('1.3', 100, false);
  assert.equal(cmiStore['cmi.core.lesson_location'], '1.3');
  assert.equal(
    cmiStore['cmi.core.lesson_status'],
    'incomplete',
    'Entering the last video slide must keep lesson_status as incomplete so LMS never auto-closes it after 1s'
  );

  lms.reportScore(80, true, false);
  assert.equal(cmiStore['cmi.core.score.raw'], '80');
  assert.equal(cmiStore['cmi.core.lesson_status'], 'incomplete');

  lms.reportCompletion(100, true, false);
  assert.equal(cmiStore['cmi.core.lesson_status'], 'completed');
});

test('Roulette animation, Slide Master free logo geometry, and top-right SCORM chromeless dock work accurately', async () => {
  assert.ok(
    ENTRANCE_ANIMATIONS.some((a) => a.id === 'roulette' && a.label.includes('Roulette')),
    'Entrance animations must include Roulette Spin'
  );
  assert.ok(
    EMPHASIS_ANIMATIONS.some((a) => a.id === 'roulette' && a.label.includes('Roulette')),
    'Emphasis animations must include Roulette Wheel'
  );

  // Slide Master logo geometry math
  const clamped = clampMasterLogoRect({ x: -30, y: 600, width: 140, height: 60 });
  assert.equal(clamped.x, 0);
  assert.equal(clamped.y, 480);
  assert.equal(clamped.width, 140);
  assert.equal(clamped.height, 60);

  const snapBR = computeMasterLogoSnapPosition('bottom-right', 160, 50);
  assert.equal(snapBR.x, 960 - 160 - 20);
  assert.equal(snapBR.y, 540 - 50 - 22);

  const customRect = resolveSlideMasterLogoRect({
    logoPosition: 'top-right',
    logoX: 120,
    logoY: 85,
    logoWidth: 210,
    logoHeight: 72,
  });
  assert.equal(customRect.isCustom, true);
  assert.deepEqual(
    { x: customRect.x, y: customRect.y, width: customRect.width, height: customRect.height },
    { x: 120, y: 85, width: 210, height: 72 }
  );

  const legacyRect = resolveSlideMasterLogoRect({ logoPosition: 'top-left', logoHeight: 40 });
  assert.equal(legacyRect.isCustom, false);
  assert.equal(legacyRect.x, 20);
  assert.equal(legacyRect.y, 16);

  // SCORM export includes Roulette CSS, custom Slide Master logo coords, and top-right dock next to mute button
  const course = createDefaultCourse();
  course.slideMaster = {
    ...(course.slideMaster ?? {
      enabled: true,
      brandName: 'Demo',
      footerText: '',
      showSlideNumber: false,
      accentColor: '#0284C7',
      backgroundColor: '#FFFFFF',
      headingFont: 'sans',
      bodyFont: 'sans',
    }),
    enabled: true,
    logoSrc: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40"><rect width="120" height="40" fill="%230284C7"/></svg>',
    logoX: 144,
    logoY: 28,
    logoWidth: 180,
    logoHeight: 54,
  };
  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');

  assert.ok(html.includes('.anim-roulette'), 'SCORM CSS must include .anim-roulette');
  assert.ok(html.includes('.emph-roulette'), 'SCORM CSS must include .emph-roulette');
  assert.ok(html.includes('@keyframes slRouletteIn'), 'SCORM CSS must include @keyframes slRouletteIn');
  assert.ok(html.includes('@keyframes slRouletteLoop'), 'SCORM CSS must include @keyframes slRouletteLoop');
  assert.ok(
    html.includes('typeof sm.logoX === \'number\'') && html.includes('"logoX":144') && html.includes('"logoWidth":180'),
    'SCORM export must preserve and render custom Slide Master logoX/logoY/logoWidth/logoHeight'
  );
  const controlsIdx = html.indexOf('id="chromelessControls"');
  const dockIdx = html.indexOf('id="chromelessDock"');
  const muteIdx = html.indexOf('id="scormMuteBtn"');
  assert.ok(
    controlsIdx > 0 && dockIdx > controlsIdx && muteIdx > dockIdx,
    'SCORM chromelessDock must sit inside chromelessControls right beside scormMuteBtn at top-right'
  );
});

test('All advanced Entrance, Emphasis, Exit & Slide Transition presets are synced across Studio CSS, SCORM CSS, and MP4 math with zero basic from/to keyframes', async () => {
  const fs = await import('node:fs');
  const { SCORM_MOTION_CSS } = await import('./scormMotionCss');
  const { evaluateElementVideoTransform, evaluateSlideTransitionState } = await import('./videoAnimationMath');

  const indexCss = fs.readFileSync('src/index.css', 'utf8');

  // 1. Every single active preset must exist in BOTH src/index.css and SCORM_MOTION_CSS
  const activeEntrances = ENTRANCE_ANIMATIONS.filter((a) => a.id !== 'none');
  const activeEmphases = EMPHASIS_ANIMATIONS.filter((a) => a.id !== 'none');
  const activeExits = EXIT_ANIMATIONS.filter((a) => a.id !== 'none');
  const activeTransitions = SLIDE_TRANSITIONS.filter((t) => t.id !== 'none');

  assert.equal(activeEntrances.length, 74, `Expected 74 active entrances, got ${activeEntrances.length}`);
  assert.equal(activeEmphases.length, 43, `Expected 43 active emphases, got ${activeEmphases.length}`);
  assert.ok(activeExits.length >= 30, `Expected >=30 active exits, got ${activeExits.length}`);
  assert.equal(activeTransitions.length, 34, 'Expected 34 active transitions');

  for (const a of activeEntrances) {
    assert.ok(SCORM_MOTION_CSS.includes(`.anim-${a.id} {`), `SCORM_MOTION_CSS missing .anim-${a.id}`);
    assert.ok(indexCss.includes(`.anim-${a.id} {`), `src/index.css missing .anim-${a.id}`);
  }
  for (const e of activeEmphases) {
    assert.ok(SCORM_MOTION_CSS.includes(`.emph-${e.id} {`), `SCORM_MOTION_CSS missing .emph-${e.id}`);
    assert.ok(indexCss.includes(`.emph-${e.id} {`), `src/index.css missing .emph-${e.id}`);
  }
  for (const x of activeExits) {
    assert.ok(SCORM_MOTION_CSS.includes(`.exit-${x.id} {`), `SCORM_MOTION_CSS missing .exit-${x.id}`);
    assert.ok(indexCss.includes(`.exit-${x.id} {`), `src/index.css missing .exit-${x.id}`);
  }
  for (const tr of activeTransitions) {
    assert.ok(SCORM_MOTION_CSS.includes(`.trans-${tr.id} {`), `SCORM_MOTION_CSS missing .trans-${tr.id}`);
    assert.ok(indexCss.includes(`.trans-${tr.id} {`), `src/index.css missing .trans-${tr.id}`);
  }

  // 2. Zero basic 2-step `from {` / `to {` keyframes remain in SCORM_MOTION_CSS
  assert.ok(!/\bfrom\s*\{/.test(SCORM_MOTION_CSS), 'SCORM_MOTION_CSS must use multi-stage percentage keyframes instead of basic from/to');
  assert.ok(!/\bto\s*\{/.test(SCORM_MOTION_CSS), 'SCORM_MOTION_CSS must use multi-stage percentage keyframes instead of basic from/to');

  // 3. Every transition ::after optical shader must have pointer-events: none, and .trans-fade must remain free of ::after
  const afterBlocks = SCORM_MOTION_CSS.match(/\.trans-[a-z0-9-]+::after\s*\{[^}]+\}/g) ?? [];
  assert.ok(afterBlocks.length >= 20, `Expected >=20 optical shader ::after transitions, got ${afterBlocks.length}`);
  for (const block of afterBlocks) {
    assert.ok(block.includes('pointer-events: none'), `Transition shader block must set pointer-events: none -> ${block.slice(0, 60)}`);
  }
  assert.ok(!SCORM_MOTION_CSS.includes('.trans-fade::after'), '.trans-fade must NOT define ::after so modal backdrops stay clean');

  // 4. MP4 videoAnimationMath returns finite transforms & valid [0,1] opacity across every preset & time slice
  const sampleEl: CanvasElement = {
    id: 'el-motion-test',
    type: 'shape',
    shapeVariant: 'rounded-rect',
    name: 'Test Card',
    x: 100,
    y: 100,
    width: 240,
    height: 120,
    startTime: 0,
    duration: 4,
    animation: { entrance: 'fade', durationMs: 600, delayMs: 0, easing: 'smooth' },
  };
  for (const a of activeEntrances) {
    for (const sec of [0.05, 0.2, 0.35, 0.55, 1.0]) {
      const tf = evaluateElementVideoTransform(
        { ...sampleEl, animation: { entrance: a.id, durationMs: 600, delayMs: 0, easing: 'smooth' } },
        sec,
        5
      );
      assert.ok(Number.isFinite(tf.opacity) && tf.opacity >= 0 && tf.opacity <= 1, `Entrance ${a.id} invalid opacity at ${sec}s`);
      assert.ok(Number.isFinite(tf.translateX) && Number.isFinite(tf.translateY), `Entrance ${a.id} NaN translate`);
      assert.ok(Number.isFinite(tf.scaleX) && Number.isFinite(tf.scaleY) && tf.scaleX > 0 && tf.scaleY > 0, `Entrance ${a.id} invalid scale`);
      assert.ok(Number.isFinite(tf.rotationDeg) && Number.isFinite(tf.blurPx) && tf.blurPx >= 0, `Entrance ${a.id} invalid rot/blur`);
    }
  }
  for (const e of activeEmphases) {
    for (const sec of [0.9, 1.5, 2.4, 3.2]) {
      const tf = evaluateElementVideoTransform(
        { ...sampleEl, animation: { entrance: 'none', emphasis: e.id, durationMs: 500, delayMs: 0 } },
        sec,
        5
      );
      assert.ok(Number.isFinite(tf.opacity) && tf.opacity >= 0 && tf.opacity <= 1, `Emphasis ${e.id} invalid opacity`);
      assert.ok(Number.isFinite(tf.scaleX) && tf.scaleX > 0 && Number.isFinite(tf.rotationDeg), `Emphasis ${e.id} invalid transform`);
    }
  }
  for (const x of activeExits) {
    for (const sec of [3.55, 3.7, 3.85, 3.98]) {
      const tf = evaluateElementVideoTransform(
        { ...sampleEl, animation: { entrance: 'none', exit: x.id, exitDurationMs: 500, durationMs: 500, delayMs: 0 } },
        sec,
        5
      );
      assert.ok(Number.isFinite(tf.opacity) && tf.opacity >= 0 && tf.opacity <= 1, `Exit ${x.id} invalid opacity`);
      assert.ok(Number.isFinite(tf.scaleX) && tf.scaleX > 0 && Number.isFinite(tf.blurPx), `Exit ${x.id} invalid transform`);
    }
  }
  for (const tr of activeTransitions) {
    for (const p of [0, 0.15, 0.5, 0.85, 1]) {
      const st = evaluateSlideTransitionState(tr.id, p, 960, 540);
      assert.ok(Number.isFinite(st.fromAlpha) && st.fromAlpha >= 0 && st.fromAlpha <= 1, `Transition ${tr.id} invalid fromAlpha`);
      assert.ok(Number.isFinite(st.toAlpha) && st.toAlpha >= 0 && st.toAlpha <= 1, `Transition ${tr.id} invalid toAlpha`);
      assert.ok(Number.isFinite(st.fromScale) && st.fromScale > 0 && Number.isFinite(st.toScale) && st.toScale > 0, `Transition ${tr.id} invalid scale`);
      assert.ok(Number.isFinite(st.fromBlurPx) && st.fromBlurPx >= 0 && Number.isFinite(st.toBlurPx) && st.toBlurPx >= 0, `Transition ${tr.id} invalid blur`);
    }
  }
});

test('Unified shape & icon render helpers preserve bgOpacity, transparent fills, line defaults, and Lucide SVGs', () => {
  assert.equal(applyColorOpacity('#7C2D12', 0), 'transparent');
  assert.equal(applyColorOpacity('#7C2D12', 0.25), 'rgba(124, 45, 18, 0.25)');
  assert.equal(applyColorOpacity('#f0a', 0.5), 'rgba(255, 0, 170, 0.50)');
  assert.equal(applyColorOpacity('rgb(10, 20, 30)', 0.4), 'rgba(10, 20, 30, 0.40)');
  assert.equal(applyColorOpacity('rgba(10, 20, 30, 0.5)', 0.5), 'rgba(10, 20, 30, 0.25)');

  const translucentBox = resolveShapeRenderParams({
    variant: 'rectangle',
    fill: '#7C2D12',
    fillOpacity: 0.25,
    stroke: '#FFFFFF',
    strokeWidth: 2,
  });
  assert.equal(translucentBox.resolvedFill, 'rgba(124, 45, 18, 0.25)');
  assert.equal(translucentBox.resolvedStroke, '#FFFFFF');
  assert.equal(translucentBox.resolvedStrokeWidth, 2);

  const outlineOnly = resolveShapeRenderParams({
    variant: 'rounded-rect',
    fill: '#7C2D12',
    fillOpacity: 0,
    stroke: '#EF4444',
    strokeWidth: 3,
  });
  assert.equal(outlineOnly.resolvedFill, 'transparent');
  assert.equal(outlineOnly.resolvedStroke, '#EF4444');

  const flowLine = resolveShapeRenderParams({
    variant: 'line-arrow',
    stroke: undefined,
    strokeWidth: undefined,
  });
  assert.equal(flowLine.isLine, true);
  assert.equal(flowLine.resolvedFill, 'none');
  assert.equal(flowLine.resolvedStroke, '#0284C7');
  assert.ok(flowLine.resolvedStrokeWidth >= 3, 'Flow lines must default to visible stroke width');

  const iconUrl = buildLucideIconSvgDataUrl('Award', '#F59E0B', 2.2);
  assert.ok(iconUrl && iconUrl.startsWith('data:image/svg+xml;charset=utf-8,'));
  const decodedIcon = decodeURIComponent(iconUrl.split(',')[1]);
  assert.ok(decodedIcon.includes('<svg') && decodedIcon.includes('#F59E0B'));
});

test('SCORM publish matches Editor/Preview for translucent shapes, icons, opacity/rotation isolation, timeline auto-hide, image crop, markers, and triggers', async () => {
  const course = createDefaultCourse();
  course.variables = { nama: 'Budi', skor: 90 };
  course.slideMaster = {
    ...DEFAULT_SLIDE_MASTER,
    enabled: true,
    hideOnFirstSlide: false,
    brandName: 'LOTTE ACADEMY',
    headerBarEnabled: true,
    accentBarPosition: 'top',
    accentBarColor: '#E11D48',
    showSlideNumber: true,
    footerText: 'Confidential',
  };
  const slide = course.slides[0];
  slide.backgroundColor = '#0F172A';
  slide.duration = 20;
  slide.layers[0].elements = [
    {
      id: 'el-translucent-brown',
      type: 'shape',
      shapeVariant: 'rectangle',
      name: 'Highlight Chart',
      x: 500,
      y: 380,
      width: 240,
      height: 44,
      bgColor: '#7C2D12',
      bgOpacity: 0.25,
      opacity: 0.4,
      rotation: 12,
      flipX: true,
      startTime: 0.5,
      duration: 3,
      animation: { entrance: 'fade', emphasis: 'pulse', exit: 'none', durationMs: 500, delayMs: 0 },
    },
    {
      id: 'el-outline-box',
      type: 'shape',
      shapeVariant: 'rounded-rect',
      name: 'Kotak Outline',
      x: 100,
      y: 120,
      width: 180,
      height: 80,
      bgColor: '#7C2D12',
      bgOpacity: 0,
      borderColor: '#EF4444',
      borderWidth: 3,
      startTime: 0,
      duration: 20,
      animation: { entrance: 'none', durationMs: 400, delayMs: 0 },
    },
    {
      id: 'el-flow-line',
      type: 'shape',
      shapeVariant: 'line-arrow',
      name: 'Panah Alur',
      x: 120,
      y: 250,
      width: 180,
      height: 40,
      startTime: 0,
      duration: 20,
      animation: { entrance: 'none', durationMs: 400, delayMs: 0 },
    },
    {
      id: 'el-lucide-icon',
      type: 'shape',
      iconName: 'Award',
      iconBgShape: 'circle',
      iconStrokeWidth: 2,
      name: 'Ikon Penghargaan',
      x: 340,
      y: 120,
      width: 64,
      height: 64,
      bgColor: '#FEF3C7',
      bgOpacity: 0.85,
      textColor: '#D97706',
      startTime: 0,
      duration: 20,
      animation: { entrance: 'none', durationMs: 400, delayMs: 0 },
    },
    {
      id: 'el-cropped-img',
      type: 'image',
      name: 'Foto Fokus',
      x: 440,
      y: 100,
      width: 220,
      height: 140,
      src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      imageCropX: 25,
      imageCropY: 75,
      imageCropZoom: 1.5,
      startTime: 0,
      duration: 20,
      animation: { entrance: 'none', durationMs: 400, delayMs: 0 },
    },
    {
      id: 'el-marker-info',
      type: 'marker',
      name: 'Info Penting',
      x: 700,
      y: 120,
      width: 36,
      height: 36,
      bgColor: '#0284C7',
      textColor: '#FFFFFF',
      markerIcon: 'lightbulb',
      markerPulse: 'ripple',
      markerTitle: 'Halo %nama%',
      markerBody: 'Skor Anda {{skor}}',
      startTime: 0,
      duration: 20,
      animation: { entrance: 'none', durationMs: 400, delayMs: 0 },
    },
  ];

  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');

  const courseMatch = html.match(/const COURSE = (\{[\s\S]*?\});\n/);
  assert.ok(courseMatch, 'Exported HTML must embed serialized COURSE JSON');
  const exportedCourse = JSON.parse(courseMatch[1]);
  const exportedSlide = exportedCourse.slides[0];
  assert.equal(exportedSlide._isDarkSlide, true, 'Dark slide must bake _isDarkSlide for Slide Master contrast');

  const elems: Record<string, any> = {};
  for (const e of exportedSlide.layers[0].elements) {
    elems[e.id] = e;
  }

  // 1. Translucent brown shape uses rgba(124, 45, 18, 0.25) instead of solid opaque #7C2D12
  const brownSvgDecoded = decodeURIComponent(elems['el-translucent-brown']._exportedShapeSvg.split(',')[1]);
  assert.ok(
    brownSvgDecoded.includes('rgba(124, 45, 18, 0.25)'),
    `Expected translucent rgba fill in shape SVG, got: ${brownSvgDecoded}`
  );
  assert.ok(!brownSvgDecoded.includes('fill="#7C2D12"'), 'Must not bake opaque #7C2D12 when bgOpacity is 0.25');

  // 2. Transparent-fill outline shape uses fill="transparent"
  const outlineSvgDecoded = decodeURIComponent(elems['el-outline-box']._exportedShapeSvg.split(',')[1]);
  assert.ok(outlineSvgDecoded.includes('fill="transparent"'), 'bgOpacity: 0 must export fill="transparent"');
  assert.ok(outlineSvgDecoded.includes('stroke="#EF4444"'), 'Outline stroke color must be preserved');

  // 3. Flow line exports visible stroke width & default #0284C7
  const lineSvgDecoded = decodeURIComponent(elems['el-flow-line']._exportedShapeSvg.split(',')[1]);
  assert.ok(lineSvgDecoded.includes('#0284C7') && !lineSvgDecoded.includes('stroke-width="0"'));

  // 4. Lucide icon shape exports _exportedIconSvg and NOT rectangular _exportedShapeSvg
  assert.ok(elems['el-lucide-icon']._exportedIconSvg, 'Icon shape must export _exportedIconSvg');
  assert.equal(elems['el-lucide-icon']._exportedShapeSvg, undefined, 'Icon shape must NOT fall back to rectangle SVG');

  // 5. Marker bakes SVG icon markup
  assert.ok(elems['el-marker-info']._exportedMarkerIconSvg, 'Marker must bake _exportedMarkerIconSvg');

  // 6. Runtime HTML separates poseWrap, motionWrap, and pressWrap; supports timeline auto-hide, %var%, jump-scene, imageCropZoom
  assert.ok(html.includes('el-pose-wrap'), 'SCORM runtime must isolate opacity/rotation on el-pose-wrap');
  assert.ok(html.includes('el-motion-wrap'), 'SCORM runtime must isolate WAAPI motionPath on el-motion-wrap');
  assert.ok(html.includes('el-press-wrap'), 'SCORM runtime must isolate tactile press on el-press-wrap');
  assert.ok(html.includes('exitsBeforeSlideEnd'), 'SCORM runtime must hide timed elements before slide end even when exit is none');
  assert.ok(html.includes('imageCropZoom'), 'SCORM runtime must apply imageCropX/imageCropY/imageCropZoom');
  assert.ok(html.includes("t.action === 'jump-scene'"), 'SCORM runtime must support jump-scene triggers');
  assert.ok(html.includes("t.event === 'timeline-start'"), 'SCORM runtime must execute timeline-start triggers');
  assert.ok(html.includes('.replace(/%([a-zA-Z0-9_]+)%/g'), 'SCORM runtime must interpolate %varName% tokens');
});

test('Curated transitions (+14 new, -10 redundant), deduplicated entrance/emphasis catalogs, J-Cut/L-Cut audio mix, and Favorites/Recommended motion ranking', async () => {
  const {
    createEmptyMotionPreferences,
    getMotionUsageCount,
    getRecommendedMotionItems,
    isMotionFavorite,
    loadMotionPreferences,
    recordMotionUsage,
    saveMotionPreferences,
    toggleMotionFavorite,
  } = await import('./motionPreferences');
  const { computeVideoAudioMixPlan } = await import('./videoAnimationMath');

  // 1. Verify all 14 new transitions exist & all 10 removed redundant transitions are gone
  const trIds = new Set<string>(SLIDE_TRANSITIONS.map((t) => t.id));
  const expectedNewTransitions = [
    'morph',
    'parallax-slide',
    'directional-blur',
    'match-cut',
    'match-action',
    'j-cut',
    'l-cut',
    'speed-ramp',
    'whip-zoom-bw',
    'kinetic-type-wipe',
    'color-wash',
    'canvas-zoom',
    'depth-push',
    'spin-swirl',
  ];
  for (const id of expectedNewTransitions) {
    assert.ok(trIds.has(id), `Expected new transition "${id}" in SLIDE_TRANSITIONS`);
  }
  const removedTransitions = [
    'blur-morph',
    'cross-glow',
    'soft-drift',
    'film-flash',
    'horizon-mist',
    'depth-focus',
    'push-up',
    'push-down',
    'diamond-bloom',
    'rotate-zoom',
  ];
  for (const id of removedTransitions) {
    assert.ok(!trIds.has(id), `Removed redundant transition "${id}" must not appear in SLIDE_TRANSITIONS`);
  }

  // 2. Verify all 21 new entrance animations exist & IDs are unique
  const entIds = new Set<string>(ENTRANCE_ANIMATIONS.map((a) => a.id));
  assert.equal(entIds.size, ENTRANCE_ANIMATIONS.length, 'Entrance animation IDs must be unique');
  for (const id of [
    'mask-reveal-up',
    'typewriter-cursor',
    'text-scramble',
    'word-pop',
    'highlighter-swipe',
    'ken-burns',
    'polaroid-drop',
    'tilt-card-3d',
    'color-wash-shift',
    'trim-paths',
    'liquid-blob',
    'counter-rollup',
    'stagger-cascade',
    'chart-grow',
    'radial-burst',
    'pendulum-swing',
    'magnetic-snap',
    'glitch-jitter',
    'stop-motion-boil',
    'neon-flicker',
    'liquid-fill',
  ]) {
    assert.ok(entIds.has(id), `Expected new entrance animation "${id}"`);
  }

  // 3. Verify emphasis deduplication & 3 new emphasis effects
  const empIds = new Set<string>(EMPHASIS_ANIMATIONS.map((e) => e.id));
  assert.equal(empIds.size, EMPHASIS_ANIMATIONS.length, 'Emphasis IDs must be unique');
  for (const id of ['float-loop', 'shimmer', 'breathing-glow', 'sway', 'hand-drawn-boil', 'aggressive-rumble']) {
    assert.ok(empIds.has(id), `Expected emphasis effect "${id}"`);
  }
  for (const dup of ['levitate', 'bob-soft', 'teeter', 'vibrate', 'tilt-shake']) {
    assert.ok(!empIds.has(dup), `Duplicate emphasis "${dup}" should be merged/removed`);
  }

  // 4. Motion preferences ranking: Favorites > Frequently Used > Curated Defaults
  let prefs = createEmptyMotionPreferences();
  const initialTop = getRecommendedMotionItems(SLIDE_TRANSITIONS, prefs, 'transition', 6);
  assert.equal(initialTop.length, 6);
  assert.equal(initialTop[0].reason, 'recommended');
  assert.ok(!initialTop.some((r) => r.item.id === 'none'));

  // Use speed-ramp 3 times -> rises to top of frequent items
  prefs = recordMotionUsage(prefs, 'transition', 'speed-ramp');
  prefs = recordMotionUsage(prefs, 'transition', 'speed-ramp');
  prefs = recordMotionUsage(prefs, 'transition', 'speed-ramp');
  // Favorite j-cut -> rises ABOVE frequent items!
  prefs = toggleMotionFavorite(prefs, 'transition', 'j-cut');
  assert.equal(isMotionFavorite(prefs, 'transition', 'j-cut'), true);

  const ranked = getRecommendedMotionItems(SLIDE_TRANSITIONS, prefs, 'transition', 6);
  assert.equal(ranked[0].item.id, 'j-cut', 'Favorited transition must pin at #1');
  assert.equal(ranked[0].reason, 'favorite');
  assert.equal(ranked[1].item.id, 'speed-ramp', 'Most-frequently used transition must rank right after favorites');
  assert.equal(ranked[1].reason, 'frequent');
  assert.equal(ranked[1].usageCount, 3);

  // Save/load round-trip with mock Storage
  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };
  saveMotionPreferences(prefs, mockStorage);
  const loaded = loadMotionPreferences(mockStorage);
  assert.equal(isMotionFavorite(loaded, 'transition', 'j-cut'), true);
  assert.equal(getMotionUsageCount(loaded, 'transition', 'speed-ramp'), 3);

  // 5. J-Cut / L-Cut audio timing in computeVideoAudioMixPlan
  const course = createDefaultCourse();
  const wav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  course.slides[0].audio = {
    id: 'aud-1',
    name: 's1.wav',
    src: wav,
    durationSeconds: 5,
    startTime: 0,
    volume: 0.9,
    autostart: true,
    loop: false,
  };
  course.slides[1].audio = {
    id: 'aud-2',
    name: 's2.wav',
    src: wav,
    durationSeconds: 5,
    startTime: 0,
    volume: 0.9,
    autostart: true,
    loop: false,
  };
  const plan = [
    {
      slideId: course.slides[0].id,
      slideIndex: 0,
      numberLabel: '1.1',
      title: 'S1',
      startSec: 0,
      durationSec: 5,
      transition: 'none' as const,
      transitionDurationSec: 0.6,
    },
    {
      slideId: course.slides[1].id,
      slideIndex: 1,
      numberLabel: '1.2',
      title: 'S2',
      startSec: 5,
      durationSec: 5,
      transition: 'j-cut' as const,
      transitionDurationSec: 0.6,
    },
  ];
  const segments = computeVideoAudioMixPlan(course, plan, true);
  const seg2 = segments.find((s) => s.id === `narration-${course.slides[1].id}`);
  assert.ok(seg2 && seg2.startSec < 5, `J-Cut must start slide 2 audio before 5s, got ${seg2?.startSec}`);
});

test('computeDeltaRotationDeg rotates smoothly with zero 180-degree jump from both top and bottom handles', () => {
  const cx = 400;
  const cy = 300;
  // Top handle at (400, 220), original rotation 0°: immediate pointerDown yields 0° (no jump!)
  assert.equal(computeDeltaRotationDeg(cx, cy, 400, 220, 400, 220, 0, false), 0);
  // Bottom handle at (400, 380), original rotation 0°: immediate pointerDown ALSO yields 0° (zero 180° flip!)
  assert.equal(computeDeltaRotationDeg(cx, cy, 400, 380, 400, 380, 0, false), 0);

  // Dragging top handle 45° clockwise to (480, 220) rotates from 0° to +45°
  assert.equal(computeDeltaRotationDeg(cx, cy, 400, 220, 480, 220, 0, false), 45);
  // Dragging top handle 45° counter-clockwise to (320, 220) normalizes smoothly to 315°
  assert.equal(computeDeltaRotationDeg(cx, cy, 400, 220, 320, 220, 0, false), 315);

  // Starting from an already-rotated object (origRotation = 170°), dragging +20° clockwise gives 190°
  const startRad = -Math.PI / 2;
  const nextRad = startRad + (20 * Math.PI) / 180;
  const wrapped = computeDeltaRotationDeg(
    cx,
    cy,
    cx + Math.cos(startRad) * 80,
    cy + Math.sin(startRad) * 80,
    cx + Math.cos(nextRad) * 80,
    cy + Math.sin(nextRad) * 80,
    170,
    false
  );
  assert.equal(wrapped, 190);

  // Shift key snaps cleanly to 15° increments
  const shiftRad = startRad + (22 * Math.PI) / 180;
  const snapped = computeDeltaRotationDeg(
    cx,
    cy,
    cx + Math.cos(startRad) * 80,
    cy + Math.sin(startRad) * 80,
    cx + Math.cos(shiftRad) * 80,
    cy + Math.sin(shiftRad) * 80,
    0,
    true
  );
  assert.equal(snapped, 15);
});

test('11 studio Sound Effects catalog, stereo WAV synthesis, L->R whoosh panning, legacy aliasing, and SCORM embedding', async () => {
  assert.equal(SOUND_EFFECT_CATALOG.length, 11, 'Expected exactly 11 studio SFX presets');
  assert.deepEqual(
    SOUND_EFFECT_CATALOG.map((s) => s.id),
    [
      'soft-whoosh',
      'bubble-pop',
      'tactile-click',
      'cinematic-riser',
      'crisp-chime',
      'camera-shutter',
      'paper-flip',
      'digital-glitch',
      'punchy-thud',
      'record-scratch',
      'soft-glass-tap',
    ]
  );
  assert.ok(SOUND_EFFECT_CATEGORIES.length >= 4);

  // Legacy alias resolution keeps old saved projects working
  assert.equal(resolveSoundEffectId('ui-pop-soft'), 'bubble-pop');
  assert.equal(resolveSoundEffectId('trans-whoosh'), 'soft-whoosh');
  assert.equal(resolveSoundEffectId('non-existent-sfx'), undefined);

  // All 11 presets synthesize valid non-silent finite stereo PCM and stereo WAV headers
  for (const sfx of SOUND_EFFECT_CATALOG) {
    const pcm = synthesizeSoundEffectStereoPcm(sfx.id, 22050);
    assert.ok(pcm.left.length > 500, `${sfx.id} PCM too short`);
    assert.equal(pcm.left.length, pcm.right.length);
    let maxAmp = 0;
    for (let i = 0; i < pcm.left.length; i++) {
      assert.ok(Number.isFinite(pcm.left[i]) && Number.isFinite(pcm.right[i]), `${sfx.id} has NaN/Inf sample`);
      maxAmp = Math.max(maxAmp, Math.abs(pcm.left[i]), Math.abs(pcm.right[i]));
    }
    assert.ok(maxAmp > 0.25 && maxAmp <= 1, `${sfx.id} peak amplitude out of range: ${maxAmp}`);

    const wavUrl = getSoundEffectWavDataUrl(sfx.id);
    assert.ok(wavUrl.startsWith('data:audio/wav;base64,'));
    const buf = Buffer.from(wavUrl.slice('data:audio/wav;base64,'.length), 'base64');
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF');
    assert.equal(buf.subarray(8, 12).toString('ascii'), 'WAVE');
    assert.equal(buf.readUInt16LE(22), 2, `${sfx.id} WAV must be stereo (2 channels)`);
    assert.equal(buf.readUInt32LE(24), 22050, `${sfx.id} WAV must be 22050 Hz`);
  }

  // Soft Whoosh must pan smoothly Left -> Right
  const whoosh = synthesizeSoundEffectStereoPcm('soft-whoosh', 22050);
  const q1End = Math.floor(whoosh.left.length * 0.3);
  const q4Start = Math.floor(whoosh.left.length * 0.7);
  let earlyL = 0, earlyR = 0, lateL = 0, lateR = 0;
  for (let i = 0; i < q1End; i++) {
    earlyL += whoosh.left[i] * whoosh.left[i];
    earlyR += whoosh.right[i] * whoosh.right[i];
  }
  for (let i = q4Start; i < whoosh.left.length; i++) {
    lateL += whoosh.left[i] * whoosh.left[i];
    lateR += whoosh.right[i] * whoosh.right[i];
  }
  assert.ok(earlyL > earlyR, 'soft-whoosh should start panned to the left channel');
  assert.ok(lateR > lateL, 'soft-whoosh should finish panned to the right channel');

  // SCORM export embeds only referenced SFX WAVs and supports manual timeline cues + trigger play-sfx
  const course = createDefaultCourse();
  course.slides[0].sfxCues = [
    { id: 'cue-sfx-1', sfxId: 'soft-whoosh', timeSec: 1.5, volume: 0.85, label: 'Soft Whoosh' },
  ];
  course.slides[0].triggers.push({
    id: 'trg-sfx-1',
    sourceElementId: '',
    event: 'timeline-start',
    action: 'play-sfx',
    sfxId: 'crisp-chime',
    sfxVolume: 0.8,
  });
  const usedMap = collectUsedSoundEffectWavMap(course);
  assert.ok(usedMap['soft-whoosh'], 'Used manual timeline SFX must be collected');
  assert.ok(usedMap['crisp-chime'], 'Used trigger SFX must be collected');
  assert.ok(!usedMap['record-scratch'], 'Unused SFX should not bloat SCORM export');

  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');
  assert.ok(html.includes('const SFX_MAP ='), 'SCORM export must inject SFX_MAP');
  assert.ok(html.includes('function playSfx('), 'SCORM export must include playSfx runtime helper');
  assert.ok(html.includes('slide.sfxCues'), 'SCORM export must schedule manual timeline sfxCues');
  assert.ok(html.includes("t.action === 'play-sfx'"), 'SCORM export must execute play-sfx triggers');
});

test('3 new layer templates (Kartu Bertahap Carousel, Kartu Kaca Glassmorphism, Lightbox Media) build & export cleanly', async () => {
  const newIds = ['carousel-card', 'glass-card', 'lightbox-media'] as const;
  for (const id of newIds) {
    const opt = LAYER_TEMPLATE_OPTIONS.find((t) => t.id === id);
    assert.ok(opt, `Missing layer template option ${id}`);
    assert.equal(opt.isNew, true, `Template ${id} should be tagged isNew: true`);
  }

  const carousel = buildLayerFromTemplate('carousel-card', 1);
  assert.equal(carousel.layer.templateType, 'carousel-card');
  assert.ok(carousel.layer.carouselConfig, 'Carousel layer must include carouselConfig');
  assert.equal(carousel.layer.carouselConfig.steps.length, 4, 'Default carousel should include 4 steps');
  assert.ok(carousel.layer.carouselConfig.steps[0].heading.length > 0);
  assert.ok(carousel.layer.carouselConfig.steps[0].tip && carousel.layer.carouselConfig.steps[0].tip.length > 0);

  const glass = buildLayerFromTemplate('glass-card', 1);
  assert.equal(glass.layer.templateType, 'glass-card');
  assert.ok((glass.layer.backdropBlurPx ?? 0) >= 4, 'Glass card layer should blur base backdrop');
  assert.ok(
    glass.layer.elements.some((e) => e.glassmorphism === true),
    'Glass card layer must include a glassmorphism card element'
  );
  assert.ok(glass.triggers.length >= 1, 'Glass card should include close trigger');

  const lightbox = buildLayerFromTemplate('lightbox-media', 1);
  assert.equal(lightbox.layer.templateType, 'lightbox-media');
  assert.ok(lightbox.layer.lightboxConfig, 'Lightbox layer must include lightboxConfig');
  assert.equal(lightbox.layer.lightboxConfig.allowZoom, true);
  assert.ok(
    lightbox.layer.lightboxConfig.src.startsWith('data:image/svg+xml'),
    'Lightbox default src should be an inline SVG infographic data URI'
  );

  // SCORM HTML5 export must serialize and support all 3 new layer types
  const course = createDefaultCourse();
  course.slides[0].layers.push(carousel.layer, glass.layer, lightbox.layer);
  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');
  assert.ok(html.includes('ov.carouselConfig'), 'SCORM export must render interactive carousel layer');
  assert.ok(html.includes('ov.lightboxConfig'), 'SCORM export must render interactive lightbox zoom layer');
  assert.ok(html.includes('el.glassmorphism'), 'SCORM export must style glassmorphism frosted cards');
});

test('All 16 Kursor & Klik icons animate ONLY fingertip/pointer-tip accents while keeping cursor bodies static', () => {
  assert.equal(COLORFUL_CLICK_CURSORS.length, 16);
  for (const cursor of COLORFUL_CLICK_CURSORS) {
    assert.equal(
      cursor.emphasis,
      'none',
      `Cursor ${cursor.id} body must stay static (emphasis: 'none'), got '${cursor.emphasis}'`
    );
    const svg = buildShapeSvgMarkup(cursor.shapeId, cursor.fill, cursor.stroke, 3, false);
    assert.ok(
      svg.includes('@keyframes akClickRipple') && svg.includes('@keyframes akClickSpark'),
      `Cursor ${cursor.id} SVG must embed looping tip-accent keyframes`
    );
    assert.ok(
      svg.includes('class="ak-ripple-1"') || svg.includes('class="ak-spark"'),
      `Cursor ${cursor.id} must wrap fingertip/cursor-tip accents in animated group`
    );
    assert.ok(svg.includes('overflow="visible"'), `Cursor ${cursor.id} SVG must allow ripple expansion without clipping`);
    assert.ok(
      svg.includes('<path ') || svg.includes('<polygon ') || svg.includes('<polyline '),
      `Cursor ${cursor.id} must render static hand/cursor body geometry`
    );
  }
});

test('Transparent PNG/WebP pixel alpha detection prevents JPEG conversion (no black background)', () => {
  // 2x2 fully opaque image -> no alpha transparency -> safe to compress as JPEG
  const opaqueRgba = new Uint8ClampedArray([
    255, 0, 0, 255,
    0, 255, 0, 255,
    0, 0, 255, 255,
    255, 255, 255, 255,
  ]);
  assert.equal(detectAlphaTransparencyFromRgba(opaqueRgba), false);
  assert.equal(
    chooseOptimizedImageMime('data:image/png;base64,AAA', false, false, true),
    'image/jpeg'
  );

  // 2x2 transparent cutout PNG (alpha=0 corner pixel) -> MUST detect alpha and NEVER encode JPEG
  const transparentRgba = new Uint8ClampedArray([
    0, 0, 0, 0,
    20, 120, 220, 255,
    20, 120, 220, 255,
    0, 0, 0, 0,
  ]);
  assert.equal(detectAlphaTransparencyFromRgba(transparentRgba), true);
  assert.equal(
    chooseOptimizedImageMime('data:image/png;base64,AAA', true, false, true),
    'preserve',
    'Unresized transparent PNG must be preserved losslessly without converting to JPEG'
  );
  assert.equal(
    chooseOptimizedImageMime('data:image/png;base64,AAA', true, true, true),
    'image/webp',
    'Resized transparent PNG with WebP support should use alpha-preserving WebP'
  );
  assert.equal(
    chooseOptimizedImageMime('data:image/png;base64,AAA', true, true, false),
    'image/png',
    'Resized transparent PNG without WebP support must fall back to PNG (never JPEG)'
  );
  assert.equal(
    chooseOptimizedImageMime('data:image/svg+xml;base64,AAA', false, true, true),
    'preserve'
  );
});

test('Multi-audio track switcher numbers #1 Utama, #2, #3 distinctly and computes non-colliding start times', async () => {
  const mainAudio = {
    id: 'aud-1',
    name: 'AI Voice (Puck).wav',
    src: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=',
    volume: 0.9,
    autostart: true,
    loop: false,
    muted: false,
    startTime: 0,
    durationSeconds: 6.5,
  };
  const secondObj = {
    id: 'el-aud-2',
    type: 'audio' as const,
    name: 'AI Kore — Dialog 2.wav',
    x: 28,
    y: 460,
    width: 244,
    height: 54,
    src: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=',
    audioVolume: 0.85,
    audioAutostart: true,
    audioLoop: false,
    audioMuted: false,
    audioDurationSeconds: 4.2,
    audioSourceType: 'ai' as const,
    startTime: 6.5,
    duration: 4.2,
    animation: { entrance: 'none' as const, durationMs: 0, delayMs: 0 },
  };
  const thirdObj = {
    ...secondObj,
    id: 'el-aud-3',
    name: 'efek-narasi.mp3',
    audioSourceType: 'upload' as const,
    startTime: 10.7,
    duration: 3.0,
    audioDurationSeconds: 3.0,
  };

  const unified = buildUnifiedAudioTrackList(mainAudio, [secondObj, thirdObj]);
  assert.equal(unified.length, 3);
  assert.equal(unified[0].badge.shortLabel, '#1 Utama');
  assert.equal(unified[1].badge.shortLabel, '#2');
  assert.equal(unified[2].badge.shortLabel, '#3');
  assert.notEqual(unified[0].badge.accentHex, unified[1].badge.accentHex);
  assert.notEqual(unified[1].badge.accentHex, unified[2].badge.accentHex);
  assert.equal(getAudioTrackBadge(0, true).numberLabel, '#1');
  assert.equal(getAudioTrackBadge(1, false).numberLabel, '#2');

  // Next audio defaults cleanly right after the latest track finishes
  assert.equal(computeNextAudioStartTime(mainAudio, [secondObj], 0), 10.7);
  // Respects user playhead when scrubbed > 0.2s
  assert.equal(computeNextAudioStartTime(mainAudio, [secondObj], 3.4), 3.4);
  // Respects explicit startTime when provided
  assert.equal(computeNextAudioStartTime(mainAudio, [secondObj], 0, 2.5), 2.5);

  // SCORM export must schedule multi-audio tracks with trimStart, stop timer, and autoplay unlock
  const course = createDefaultCourse();
  course.slides[0].audio = mainAudio;
  course.slides[0].layers[0].elements.push(secondObj);
  const { blob } = await buildCourseExportZip(course, 'scorm12');
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const html = await zip.file('index.html')!.async('string');
  assert.ok(html.includes('audioTrimStart'), 'SCORM export must respect audioTrimStart on multi-audio objects');
  assert.ok(html.includes('unlockObj'), 'SCORM export must attach autoplay-unlock fallback on multi-audio objects');
});








