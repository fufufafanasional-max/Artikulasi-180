import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSlideFromLayoutTemplate,
  resolveActiveThemeTokens,
  SLIDE_LAYOUT_TEMPLATES,
} from './slideLayoutTemplates';
import { applyAllQcAutoFixes, runCourseQcAudit } from './studioProTools';
import { buildFormatPainterPatch, extractElementStyle } from './canvasTransform';
import { createDefaultCourse } from '../data/defaultCourse';
import { DEFAULT_SLIDE_MASTER } from '../data/designSystem';
import { CanvasElement, Course } from '../types/course';

const initialCourse = createDefaultCourse();

test('All 24 Slide Layout Templates generate themed slides with elements strictly inside 960x540 bounds', () => {
  assert.equal(SLIDE_LAYOUT_TEMPLATES.length, 24);
  const customTheme = resolveActiveThemeTokens({
    ...initialCourse,
    slideMaster: {
      ...DEFAULT_SLIDE_MASTER,
      ...initialCourse.slideMaster,
      enabled: true,
      primaryColor: '#E11D48',
      secondaryColor: '#0F766E',
      headingColor: '#1E293B',
      bodyColor: '#475569',
      cardBgColor: '#FFF1F2',
      headingFont: 'poppins',
      bodyFont: 'manrope',
    },
  });

  for (const tpl of SLIDE_LAYOUT_TEMPLATES) {
    const slide = buildSlideFromLayoutTemplate(tpl.id, 'scene-1', '1.9', customTheme);
    assert.ok(slide, `Template ${tpl.id} should return a valid slide`);
    assert.equal(slide.layoutType, 'content');
    assert.equal(slide.layers.length, 1);
    const elements = slide.layers[0].elements;
    assert.ok(elements.length >= 4, `Template ${tpl.id} should have at least 4 elements`);

    for (const el of elements) {
      assert.ok(el.x >= 0 && el.y >= 0, `${tpl.id}/${el.name} must not have negative coords`);
      assert.ok(
        el.x + el.width <= 960 && el.y + el.height <= 540,
        `${tpl.id}/${el.name} exceeds 960x540 canvas (${el.x + el.width}x${el.y + el.height})`
      );
    }

    const usesPrimary = elements.some(
      (el) => el.bgColor === '#E11D48' || el.textColor === '#E11D48' || el.borderColor === '#E11D48'
    );
    assert.ok(usesPrimary, `Template ${tpl.id} should adopt active theme primaryColor`);
  }
});

test('runCourseQcAudit detects broken slide/layer/state triggers, off-canvas objects, empty media, and missing quiz keys', () => {
  const brokenCourse: Course = {
    ...initialCourse,
    title: 'Modul Audit Uji',
    slides: [
      {
        ...initialCourse.slides[0],
        id: 's-1',
        numberLabel: '1.1',
        layers: [
          {
            id: 'l-base',
            name: 'Base Layer',
            kind: 'base',
            elements: [
              {
                id: 'el-off',
                type: 'shape',
                name: 'Kartu Terpotong',
                x: 880,
                y: 490,
                width: 200,
                height: 120,
                startTime: 0,
                duration: 10,
                animation: { entrance: 'none', durationMs: 0, delayMs: 0 },
              },
              {
                id: 'el-empty-img',
                type: 'image',
                name: 'Foto Kosong',
                x: 40,
                y: 40,
                width: 200,
                height: 120,
                src: '',
                startTime: 0,
                duration: 10,
                animation: { entrance: 'none', durationMs: 0, delayMs: 0 },
              },
            ],
          },
        ],
        triggers: [
          {
            id: 't-bad-slide',
            sourceElementId: 'el-off',
            event: 'click',
            action: 'jump-slide',
            targetId: 'slide-does-not-exist',
          },
          {
            id: 't-bad-layer',
            sourceElementId: 'el-off',
            event: 'click',
            action: 'show-layer',
            targetId: 'layer-deleted',
          },
          {
            id: 't-bad-state',
            sourceElementId: 'el-off',
            event: 'click',
            action: 'change-state',
            targetId: 'el-deleted',
            targetState: 'visited',
          },
        ],
      },
      {
        ...initialCourse.slides[0],
        id: 's-quiz',
        numberLabel: '1.2',
        layoutType: 'quiz',
        layers: [{ id: 'l-q', name: 'Base Layer', kind: 'base', elements: [] }],
        triggers: [],
        quiz: {
          quizType: 'true-false',
          question: 'Apakah ergonomi penting?',
          points: 20,
          attemptsAllowed: 2,
          shuffleOptions: false,
          options: [
            { id: 'o1', text: 'Benar', isCorrect: false },
            { id: 'o2', text: 'Salah', isCorrect: false },
          ],
        },
      },
    ],
  };

  const report = runCourseQcAudit(brokenCourse);
  const ids = report.issues.map((i) => i.id);
  assert.ok(ids.includes('qc-trg-slide-t-bad-slide'), 'Should detect broken jump-slide trigger');
  assert.ok(ids.includes('qc-trg-layer-t-bad-layer'), 'Should detect broken show-layer trigger');
  assert.ok(ids.includes('qc-trg-state-t-bad-state'), 'Should detect broken change-state trigger');
  assert.ok(ids.includes('qc-offcanvas-s-1-el-off'), 'Should detect off-canvas element');
  assert.ok(ids.includes('qc-media-empty-s-1-el-empty-img'), 'Should detect empty image src');
  assert.ok(ids.includes('qc-quiz-key-s-quiz'), 'Should detect true-false quiz missing answer key');

  const offIssue = report.issues.find((i) => i.id === 'qc-offcanvas-s-1-el-off');
  assert.equal(offIssue?.autoFixKind, 'clamp-to-stage');

  // Batch 1-click Auto-Fix should resolve all 5 auto-fixable issues in one pass
  const batch = applyAllQcAutoFixes(brokenCourse, report.issues);
  assert.equal(batch.fixedCount, 5);
  const afterReport = runCourseQcAudit(batch.course);
  assert.equal(
    afterReport.issues.filter((i) => Boolean(i.autoFixKind)).length,
    0,
    'Zero auto-fixable issues should remain after batch auto-fix'
  );
  assert.ok(afterReport.score > report.score, 'QC readiness score should improve after batch fix');
});

test('Format Painter extracts visual styling and builds safe target patch without clobbering geometry/text', () => {
  const source: CanvasElement = {
    id: 'src-1',
    type: 'button',
    name: 'Tombol Biru',
    x: 50,
    y: 50,
    width: 200,
    height: 48,
    text: 'Mulai',
    bgColor: '#0284C7',
    textColor: '#FFFFFF',
    borderRadius: 14,
    shadow: 'lg',
    fontFamily: 'poppins',
    fontSize: 16,
    fontWeight: 'bold',
    opacity: 0.95,
    startTime: 0,
    duration: 10,
    animation: { entrance: 'fade', durationMs: 400, delayMs: 0 },
  };
  const extracted = extractElementStyle(source);
  const patch = buildFormatPainterPatch(extracted);

  assert.equal(patch.bgColor, '#0284C7');
  assert.equal(patch.textColor, '#FFFFFF');
  assert.equal(patch.borderRadius, 14);
  assert.equal(patch.shadow, 'lg');
  assert.equal(patch.fontFamily, 'poppins');
  assert.equal('text' in patch, false);
  assert.equal('x' in patch, false);
  assert.equal('id' in patch, false);
});
