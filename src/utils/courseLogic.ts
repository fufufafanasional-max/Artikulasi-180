import {
  CanvasElement,
  Course,
  ElementFontFamily,
  QuizData,
  Slide,
  SlideMasterConfig,
  SlideTrigger,
  TriggerCondition,
} from '../types/course';
import { SlideThemePreset } from '../data/designSystem';

export interface QuizGradeResult {
  isCorrect: boolean;
  isPoll?: boolean;
  earnedPoints: number;
  maxPoints: number;
  feedback: string;
  correctOptionIds: string[];
}

export interface GlobalSlideMasterApplyOptions {
  applyColors?: boolean;
  applyBackground?: boolean;
  applyFonts?: boolean;
  syncQuizTheme?: boolean;
  preserveCoverBackground?: boolean;
}

export function sanitizeSafeImageSrc(src?: string | null): string {
  if (!src || typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return '';
}

export function reindexSlides(course: Course): Slide[] {
  const sceneCounts = new Map<string, number>();
  const sceneOrder = new Map<string, number>();
  course.scenes.forEach((sc, idx) => sceneOrder.set(sc.id, idx + 1));

  return course.slides.map((sl) => {
    const scNum = sceneOrder.get(sl.sceneId) ?? 1;
    const nextIdx = (sceneCounts.get(sl.sceneId) ?? 0) + 1;
    sceneCounts.set(sl.sceneId, nextIdx);
    return {
      ...sl,
      numberLabel: `${scNum}.${nextIdx}`,
    };
  });
}

export function interpolateVariables(
  text: string | undefined | null,
  variables: Record<string, string | number | boolean>
): string {
  if (!text) return '';
  return text.replace(/%([a-zA-Z0-9_]+)%/g, (match, key) => {
    if (Object.prototype.hasOwnProperty.call(variables, key)) {
      return String(variables[key]);
    }
    return match;
  });
}

export function applyVariableOperation(
  currentValue: string | number | boolean | undefined,
  op: 'set' | 'add' | 'subtract' | 'toggle' | 'set-variable' | 'add-variable' | 'toggle-variable',
  value?: string | number | boolean
): string | number | boolean {
  if (op === 'toggle' || op === 'toggle-variable') {
    return !Boolean(currentValue);
  }
  if (op === 'add' || op === 'add-variable') {
    const delta = Number(value ?? 1);
    const base = Number(currentValue ?? 0);
    return Number.isFinite(base + delta) ? base + delta : base;
  }
  if (op === 'subtract') {
    const delta = Number(value ?? 1);
    const base = Number(currentValue ?? 0);
    return Number.isFinite(base - delta) ? base - delta : base;
  }
  return value ?? '';
}

export function evaluateTriggerCondition(
  condition: TriggerCondition | undefined,
  variables: Record<string, string | number | boolean>
): boolean {
  if (!condition || !condition.variableName) return true;
  const actual = variables[condition.variableName];
  const expected = condition.value;

  switch (condition.operator) {
    case '==':
    case 'eq':
      return String(actual) === String(expected);
    case '!=':
    case 'neq':
      return String(actual) !== String(expected);
    case '>':
    case 'gt':
      return Number(actual) > Number(expected);
    case '>=':
    case 'gte':
      return Number(actual) >= Number(expected);
    case '<':
    case 'lt':
      return Number(actual) < Number(expected);
    case '<=':
    case 'lte':
      return Number(actual) <= Number(expected);
    case 'contains':
      return String(actual ?? '').toLowerCase().includes(String(expected ?? '').toLowerCase());
    default:
      return true;
  }
}

export function evaluateTriggersForElement(
  triggers: SlideTrigger[],
  sourceElementId: string,
  event: SlideTrigger['event'],
  variables: Record<string, string | number | boolean> = {}
): SlideTrigger[] {
  return triggers.filter(
    (t) =>
      t.sourceElementId === sourceElementId &&
      t.event === event &&
      evaluateTriggerCondition(t.condition, variables)
  );
}

const TRIGGER_PRESS_ELEMENT_TYPES = new Set<CanvasElement['type']>([
  'image',
  'button',
  'shape',
]);

/**
 * Determines whether an element should display a tactile press/depress visual cue
 * when hovered or clicked, indicating that it has an interactive trigger.
 */
export function shouldShowTriggerPressEffect(
  el: Pick<CanvasElement, 'id' | 'type'>,
  triggers: SlideTrigger[] | undefined,
  isDisabled = false
): boolean {
  if (isDisabled) return false;
  if (!TRIGGER_PRESS_ELEMENT_TYPES.has(el.type)) return false;
  if (!triggers || triggers.length === 0) return false;
  return triggers.some((t) => t.sourceElementId === el.id);
}

export function gradeQuizQuestion(
  quiz: QuizData,
  submission: {
    selectedOptionId?: string | null;
    selectedOptionIds?: string[];
    matchMap?: Record<string, string>;
    matchingPairs?: Record<string, string>;
    dropMap?: Record<string, string>;
    dragDropPlacements?: Record<string, string>;
    sequenceIds?: string[];
    sequenceOrder?: string[];
    textAnswer?: string;
    numericAnswer?: number;
    numericValue?: number;
  }
): QuizGradeResult {
  const isPoll = quiz.quizType === 'poll';
  const maxPoints = isPoll ? 0 : Math.max(0, quiz.points ?? 25);
  const correctOptionIds = quiz.options.filter((o) => o.isCorrect).map((o) => o.id);
  const mergedSelectedIds =
    submission.selectedOptionIds && submission.selectedOptionIds.length > 0
      ? submission.selectedOptionIds
      : submission.selectedOptionId
      ? [submission.selectedOptionId]
      : [];
  let isCorrect = false;

  switch (quiz.quizType) {
    case 'multiple-choice':
    case 'true-false': {
      isCorrect = mergedSelectedIds.length === 1 && correctOptionIds.includes(mergedSelectedIds[0]);
      break;
    }
    case 'multi-select': {
      const sel = new Set(mergedSelectedIds);
      isCorrect =
        sel.size === correctOptionIds.length &&
        correctOptionIds.every((id) => sel.has(id));
      break;
    }
    case 'matching': {
      const map = submission.matchingPairs ?? submission.matchMap ?? {};
      isCorrect =
        quiz.options.length > 0 &&
        quiz.options.every((opt) => (map[opt.id] ?? '').trim() === (opt.matchTarget ?? '').trim());
      break;
    }
    case 'drag-drop': {
      const map = submission.dragDropPlacements ?? submission.dropMap ?? {};
      isCorrect =
        quiz.options.length > 0 &&
        quiz.options.every(
          (opt) =>
            (map[opt.id] ?? '').trim() ===
            ((opt.dropZone || opt.matchTarget) ?? '').trim()
        );
      break;
    }
    case 'sequence': {
      const expectedOrder = [...quiz.options]
        .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
        .map((o) => o.id);
      const actual = submission.sequenceOrder ?? submission.sequenceIds ?? [];
      isCorrect =
        actual.length === expectedOrder.length &&
        expectedOrder.every((id, idx) => actual[idx] === id);
      break;
    }
    case 'fill-blank': {
      const raw = (submission.textAnswer ?? '').trim();
      const fromCsv = (quiz.acceptedAnswer || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const accepted = (
        quiz.acceptedAnswers && quiz.acceptedAnswers.length > 0
          ? quiz.acceptedAnswers
          : fromCsv.length > 0
          ? fromCsv
          : quiz.options.filter((o) => o.isCorrect).map((o) => o.text)
      ).filter(Boolean);
      isCorrect = accepted.some((ans) =>
        quiz.caseSensitive ? raw === ans.trim() : raw.toLowerCase() === ans.trim().toLowerCase()
      );
      break;
    }
    case 'numeric-scale': {
      const val = Number(submission.numericValue ?? submission.numericAnswer);
      if (
        quiz.correctNumberMin !== undefined &&
        quiz.correctNumberMax !== undefined
      ) {
        isCorrect =
          Number.isFinite(val) &&
          val >= quiz.correctNumberMin &&
          val <= quiz.correctNumberMax;
      } else {
        const expected = quiz.expectedNumericAnswer;
        const tol = quiz.numericTolerance ?? 0;
        isCorrect =
          expected === undefined
            ? Number.isFinite(val)
            : Number.isFinite(val) && Math.abs(val - expected) <= tol;
      }
      break;
    }
    case 'poll': {
      isCorrect = mergedSelectedIds.length > 0;
      break;
    }
    default:
      isCorrect = false;
  }

  return {
    isCorrect,
    isPoll,
    earnedPoints: isCorrect ? maxPoints : 0,
    maxPoints,
    feedback: isCorrect
      ? quiz.correctFeedback || 'Jawaban Anda benar! Kerja bagus.'
      : quiz.incorrectFeedback || 'Jawaban belum tepat. Silakan periksa kembali materi.',
    correctOptionIds,
  };
}

export function calculateCourseScore(
  slides: Slide[],
  resultsBySlideId: Record<string, QuizGradeResult>,
  passingScore = 70
): {
  earnedPoints: number;
  totalPoints: number;
  maxPoints: number;
  scorePercent: number;
  percentage: number;
  passed: boolean;
  answeredCount: number;
  totalQuizzes: number;
} {
  const gradedSlides = slides.filter(
    (s) => s.quiz && s.quiz.quizType !== 'poll'
  );
  const totalPoints = gradedSlides.reduce((sum, s) => sum + (s.quiz?.points ?? 0), 0);
  let earnedPoints = 0;
  let answeredCount = 0;

  for (const s of gradedSlides) {
    const res = resultsBySlideId[s.id];
    if (res) {
      answeredCount++;
      earnedPoints += res.earnedPoints;
    }
  }

  const scorePercent =
    totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 100;

  return {
    earnedPoints,
    totalPoints,
    maxPoints: totalPoints,
    scorePercent,
    percentage: scorePercent,
    passed: scorePercent >= passingScore,
    answeredCount,
    totalQuizzes: gradedSlides.length,
  };
}

type PaletteInput =
  | readonly string[]
  | { primary: string; secondary: string; bg: string; heading: string; body: string; card: string };

function normalizePaletteInput(palette: PaletteInput): {
  primary: string;
  secondary: string;
  bg: string;
  heading: string;
  body: string;
  card: string;
} {
  if (Array.isArray(palette)) {
    const arr = palette as readonly string[];
    return {
      heading: arr[0] || '#0F172A',
      primary: arr[1] || arr[0] || '#0284C7',
      secondary: arr[2] || arr[1] || '#0EA5E9',
      body: arr[3] || '#334155',
      card: arr[4] || '#F8FAFC',
      bg: arr[5] || '#FFFFFF',
    };
  }
  return palette as {
    primary: string;
    secondary: string;
    bg: string;
    heading: string;
    body: string;
    card: string;
  };
}

function isDarkOrSaturatedHex(color?: string): boolean {
  if (!color) return false;
  const match = color.match(/^#([0-9a-f]{6})$/i);
  if (!match) return false;
  const hex = match[1];
  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.45;
}

function isOverDarkShape(el: CanvasElement, index: number, siblings: CanvasElement[]): boolean {
  const cx = el.x + el.width / 2;
  const cy = el.y + el.height / 2;
  for (let i = index - 1; i >= 0; i -= 1) {
    const bg = siblings[i];
    if (bg.type !== 'shape' || !bg.bgColor || (bg.opacity !== undefined && bg.opacity < 0.55)) {
      continue;
    }
    if (cx >= bg.x && cx <= bg.x + bg.width && cy >= bg.y && cy <= bg.y + bg.height) {
      return isDarkOrSaturatedHex(bg.bgColor);
    }
  }
  return false;
}

export function applySlideTheme(slide: Slide, theme: SlideThemePreset): Slide {
  return {
    ...slide,
    backgroundColor: theme.backgroundColor,
    backgroundPattern: theme.backgroundPattern ?? 'none',
    themeDecor: theme.themeDecor ?? 'none',
    themeDecorPrimary: theme.primaryColor,
    themeDecorSecondary: theme.secondaryColor,
    themeDecorDark: Boolean(theme.isDark),
    layers: slide.layers.map((layer) => ({
      ...layer,
      elements: layer.elements.map((el, idx, allEls) => {
        if (el.type === 'heading') {
          const onDarkCard = isOverDarkShape(el, idx, allEls);
          return {
            ...el,
            textColor: onDarkCard ? '#FFFFFF' : theme.headingColor,
            fontFamily: theme.headingFont,
          };
        }
        if (el.type === 'text') {
          const onDarkCard = isOverDarkShape(el, idx, allEls);
          return {
            ...el,
            textColor: onDarkCard ? '#E2E8F0' : theme.bodyColor,
            fontFamily: theme.bodyFont,
          };
        }
        if (el.type === 'button') {
          return { ...el, bgColor: theme.primaryColor, textColor: '#FFFFFF' };
        }
        if (el.type === 'callout') {
          return {
            ...el,
            bgColor: theme.cardBgColor,
            borderColor: theme.primaryColor,
            textColor: theme.headingColor,
          };
        }
        return el;
      }),
    })),
  };
}

export function applyThemeToAllSlides(course: Course, theme: SlideThemePreset): Course {
  return {
    ...course,
    settings: {
      ...course.settings,
      themeColor: theme.primaryColor,
      fontHeading: theme.headingFont,
      fontBody: theme.bodyFont,
    },
    slides: course.slides.map((s) => applySlideTheme(s, theme)),
  };
}

export function applyColorPaletteToSlide(slide: Slide, paletteInput: PaletteInput): Slide {
  const palette = normalizePaletteInput(paletteInput);
  return {
    ...slide,
    backgroundColor: palette.bg,
    ...(slide.themeDecor && slide.themeDecor !== 'none'
      ? {
          themeDecorPrimary: palette.primary,
          themeDecorSecondary: palette.secondary || palette.heading,
        }
      : {}),
    layers: slide.layers.map((l) => ({
      ...l,
      elements: l.elements.map((el) => {
        if (el.type === 'heading') return { ...el, textColor: palette.heading };
        if (el.type === 'text') return { ...el, textColor: palette.body };
        if (el.type === 'button') return { ...el, bgColor: palette.primary };
        if (el.type === 'callout') {
          return { ...el, bgColor: palette.card, borderColor: palette.primary, textColor: palette.heading };
        }
        return el;
      }),
    })),
  };
}

export function applyColorPaletteToCourse(course: Course, paletteInput: PaletteInput): Course {
  const palette = normalizePaletteInput(paletteInput);
  return {
    ...course,
    settings: { ...course.settings, themeColor: palette.primary },
    slides: course.slides.map((s) => applyColorPaletteToSlide(s, palette)),
  };
}

export function applyFontPairingToSlide(
  slide: Slide,
  headingFont: ElementFontFamily,
  bodyFont: ElementFontFamily
): Slide {
  return {
    ...slide,
    layers: slide.layers.map((l) => ({
      ...l,
      elements: l.elements.map((el) => {
        if (el.type === 'heading') return { ...el, fontFamily: headingFont };
        if (el.type === 'text' || el.type === 'callout' || el.type === 'button') {
          return { ...el, fontFamily: bodyFont };
        }
        return el;
      }),
    })),
  };
}

export function applyFontPairingToCourse(
  course: Course,
  headingFont: ElementFontFamily,
  bodyFont: ElementFontFamily
): Course {
  return {
    ...course,
    settings: { ...course.settings, fontHeading: headingFont, fontBody: bodyFont },
    slides: course.slides.map((s) => applyFontPairingToSlide(s, headingFont, bodyFont)),
  };
}

function stripInlineCssProp(html: string | undefined, propName: 'color' | 'font-family'): string | undefined {
  if (!html) return html;
  const re =
    propName === 'color'
      ? /(?:^|;)\s*color\s*:[^;"]+;?/gi
      : /(?:^|;)\s*font-family\s*:[^;"]+;?/gi;
  return html.replace(/style="([^"]*)"/gi, (_m, styleContent: string) => {
    const cleaned = styleContent.replace(re, ';').replace(/^;+|;+$/g, '').trim();
    return cleaned ? `style="${cleaned}"` : '';
  });
}

export function applyGlobalSlideMasterToSlide(
  slide: Slide,
  master: SlideMasterConfig,
  options: GlobalSlideMasterApplyOptions = {},
  isFirstSlide = false
): Slide {
  const {
    applyColors = true,
    applyBackground = true,
    applyFonts = true,
    syncQuizTheme = true,
    preserveCoverBackground = false,
  } = options;

  const shouldUpdateBg = applyBackground && !(preserveCoverBackground && isFirstSlide);
  const rawMasterBg = master.backgroundGradient || master.backgroundColor || '#FFFFFF';
  const masterBgIsGrad = rawMasterBg.includes('gradient');

  const nextBackgroundColor = shouldUpdateBg
    ? masterBgIsGrad
      ? '#0F172A'
      : rawMasterBg
    : slide.backgroundColor;
  const nextBackgroundGradient = shouldUpdateBg
    ? masterBgIsGrad
      ? rawMasterBg
      : undefined
    : slide.backgroundGradient;
  const nextBackgroundPattern = shouldUpdateBg
    ? master.backgroundPattern ?? 'none'
    : slide.backgroundPattern;
  const nextBackgroundImage = shouldUpdateBg
    ? master.backgroundImage || undefined
    : slide.backgroundImage;
  const nextBackgroundOverlayColor = shouldUpdateBg
    ? master.backgroundOverlayColor || '#0F172A'
    : slide.backgroundOverlayColor;
  const nextBackgroundOverlayOpacity = shouldUpdateBg
    ? master.backgroundImage
      ? master.backgroundOverlayOpacity ?? 0.25
      : 0
    : slide.backgroundOverlayOpacity;

  const primary = master.primaryColor || master.accentColor || '#0284C7';
  const secondary = master.secondaryColor || primary;
  const headingCol = master.headingColor || '#0F172A';
  const bodyCol = master.bodyColor || '#334155';
  const cardBg = master.cardBgColor || '#F8FAFC';

  return {
    ...slide,
    backgroundColor: nextBackgroundColor,
    backgroundGradient: nextBackgroundGradient,
    backgroundPattern: nextBackgroundPattern,
    backgroundImage: nextBackgroundImage,
    backgroundOverlayColor: nextBackgroundOverlayColor,
    backgroundOverlayOpacity: nextBackgroundOverlayOpacity,
    layers: slide.layers.map((l) => ({
      ...l,
      elements: l.elements.map((el) => {
        const nextEl = { ...el };
        if (applyFonts) {
          if (el.type === 'heading') {
            nextEl.fontFamily = master.headingFont;
            nextEl.richTextHtml = stripInlineCssProp(nextEl.richTextHtml, 'font-family');
          } else if (
            el.type === 'text' ||
            el.type === 'callout' ||
            el.type === 'button' ||
            el.type === 'shape' ||
            el.type === 'input-field' ||
            el.type === 'slider'
          ) {
            nextEl.fontFamily = master.bodyFont;
            nextEl.richTextHtml = stripInlineCssProp(nextEl.richTextHtml, 'font-family');
          }
        }
        if (applyColors) {
          if (el.type === 'heading') {
            nextEl.textColor = headingCol;
            nextEl.richTextHtml = stripInlineCssProp(nextEl.richTextHtml, 'color');
          } else if (el.type === 'text') {
            nextEl.textColor = bodyCol;
            nextEl.richTextHtml = stripInlineCssProp(nextEl.richTextHtml, 'color');
          } else if (el.type === 'button') {
            nextEl.backgroundGradient = undefined;
            const isOutline = !el.bgColor || el.bgColor === 'transparent' || el.bgColor === '#FFFFFF' || el.bgColor === '#ffffff';
            if (isOutline && el.borderColor) {
              nextEl.borderColor = primary;
              nextEl.textColor = primary;
            } else {
              nextEl.bgColor = primary;
              nextEl.borderColor = primary;
              nextEl.textColor = '#FFFFFF';
            }
          } else if (el.type === 'callout') {
            nextEl.bgColor = cardBg;
            nextEl.borderColor = primary;
            nextEl.textColor = headingCol;
            nextEl.richTextHtml = stripInlineCssProp(nextEl.richTextHtml, 'color');
          } else if (el.type === 'shape') {
            const isFlowLine =
              el.shapeVariant?.startsWith('line') || el.shapeVariant?.startsWith('flow-');
            if (isFlowLine) {
              nextEl.borderColor = primary;
            } else if (el.bgColor && el.bgColor !== 'transparent') {
              nextEl.bgColor = cardBg;
              nextEl.borderColor = primary;
              nextEl.textColor = headingCol;
            } else if (el.borderColor) {
              nextEl.borderColor = secondary;
            }
          } else if (el.type === 'marker') {
            nextEl.bgColor = primary;
            nextEl.textColor = '#FFFFFF';
          } else if (el.type === 'slider') {
            nextEl.sliderTrackColor = primary;
            nextEl.textColor = headingCol;
          } else if (el.type === 'input-field') {
            nextEl.bgColor = cardBg;
            nextEl.borderColor = primary;
            nextEl.textColor = headingCol;
          }
        }
        return nextEl;
      }),
    })),
    quiz:
      slide.quiz && syncQuizTheme
        ? {
            ...slide.quiz,
            followDesignTheme: true,
            customAccentColor: undefined,
            customSecondaryColor: undefined,
            themeOverride: {
              cardBg,
              accentColor: primary,
              textColor: headingCol,
            },
          }
        : slide.quiz,
  };
}

export function applyGlobalSlideMaster(
  course: Course,
  master: SlideMasterConfig,
  options: GlobalSlideMasterApplyOptions = {}
): Course {
  const normalizedMaster: SlideMasterConfig = {
    ...master,
    accentColor: master.primaryColor || master.accentColor || '#0284C7',
    accentBarColor: master.accentBarColor || master.primaryColor || '#0284C7',
  };
  return {
    ...course,
    updatedAt: new Date().toISOString(),
    slideMaster: normalizedMaster,
    settings: {
      ...course.settings,
      themeColor: normalizedMaster.primaryColor || normalizedMaster.accentColor || course.settings.themeColor,
      fontHeading: normalizedMaster.headingFont,
      fontBody: normalizedMaster.bodyFont,
    },
    slides: course.slides.map((s, idx) =>
      applyGlobalSlideMasterToSlide(s, normalizedMaster, options, idx === 0)
    ),
  };
}

export function resetSlideDesign(slide: Slide): Slide {
  return {
    ...slide,
    backgroundColor: '#FFFFFF',
    backgroundGradient: undefined,
    backgroundImage: undefined,
    backgroundPattern: 'none',
    themeDecor: 'none',
    themeDecorPrimary: undefined,
    themeDecorSecondary: undefined,
    themeDecorDark: undefined,
    layers: slide.layers.map((l) => ({
      ...l,
      elements: l.elements.map((el) => ({
        ...el,
        fontFamily: el.type === 'heading' ? 'display' : 'sans',
        textColor:
          el.type === 'button' || el.type === 'marker'
            ? '#FFFFFF'
            : el.type === 'heading'
            ? '#0F172A'
            : '#334155',
      })),
    })),
  };
}

export interface BottomNavDockDecision {
  showDock: boolean;
  allowArrowKeys: boolean;
  hasOwnInteractiveNav: boolean;
  reason:
    | 'single-slide'
    | 'user-hidden'
    | 'user-always'
    | 'slide-is-quiz'
    | 'slide-has-nav'
    | 'reading-slide';
}

const SLIDE_FORWARD_NAV_TRIGGER_ACTIONS = new Set<SlideTrigger['action']>([
  'next-slide',
  'jump-slide',
  'jump-scene',
  'complete-course',
]);

/**
 * Smart Auto-Hide evaluator for the floating bottom learner dock in chromeless / focus mode.
 * - 'smart' (default): hides the bottom dock on slides that already have a quiz or an active
 *   forward navigation trigger (next-slide / jump-slide / jump-scene / complete-course) bound
 *   to an existing, visible, non-disabled element (or slide timeline event) so learners engage
 *   with interactive slide buttons instead of skipping past them.
 *   Automatically appears on any slide that has no interactive forward-navigation button of its own.
 * - 'always': always shows the bottom dock (on multi-slide courses).
 * - 'hidden': never shows the bottom dock.
 */
export function evaluateBottomNavDock(
  slide: Slide | undefined,
  mode: 'smart' | 'always' | 'hidden' = 'smart',
  totalSlides: number = 1
): BottomNavDockDecision {
  if (!slide || totalSlides <= 1) {
    return {
      showDock: false,
      allowArrowKeys: false,
      hasOwnInteractiveNav: false,
      reason: 'single-slide',
    };
  }

  const isQuiz = Boolean(slide.quiz);
  const activeElementIds = new Set<string>();
  for (const layer of slide.layers ?? []) {
    for (const el of layer.elements ?? []) {
      if (!el.hidden && el.initialState !== 'hidden' && el.initialState !== 'disabled') {
        activeElementIds.add(el.id);
      }
    }
  }
  const hasNavTrigger = (slide.triggers ?? []).some((t) => {
    if (!SLIDE_FORWARD_NAV_TRIGGER_ACTIONS.has(t.action)) return false;
    if (t.event === 'timeline-end' || t.event === 'timeline-start') return true;
    return Boolean(t.sourceElementId && activeElementIds.has(t.sourceElementId));
  });
  const hasOwnInteractiveNav = isQuiz || hasNavTrigger;

  if (mode === 'hidden') {
    return {
      showDock: false,
      allowArrowKeys: false,
      hasOwnInteractiveNav,
      reason: 'user-hidden',
    };
  }

  if (mode === 'always') {
    return {
      showDock: true,
      allowArrowKeys: true,
      hasOwnInteractiveNav,
      reason: 'user-always',
    };
  }

  if (isQuiz) {
    return {
      showDock: false,
      allowArrowKeys: false,
      hasOwnInteractiveNav: true,
      reason: 'slide-is-quiz',
    };
  }

  if (hasNavTrigger) {
    return {
      showDock: false,
      allowArrowKeys: false,
      hasOwnInteractiveNav: true,
      reason: 'slide-has-nav',
    };
  }

  return {
    showDock: true,
    allowArrowKeys: true,
    hasOwnInteractiveNav: false,
    reason: 'reading-slide',
  };
}

export interface TouchSwipeInput {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  elapsedMs?: number;
  allowSwipe: boolean;
  isInteractiveTarget?: boolean;
  minDistancePx?: number;
}

/**
 * Evaluates horizontal touch swipe gestures for mobile/tablet slide navigation.
 * Only activates when `allowSwipe` is true (plain reading slides without custom forward nav),
 * rejects vertical scroll gestures and touches starting on interactive controls.
 */
export function evaluateTouchSwipeNavigation(
  input: TouchSwipeInput
): 'next' | 'prev' | null {
  if (!input.allowSwipe || input.isInteractiveTarget) return null;
  if (
    !Number.isFinite(input.startX) ||
    !Number.isFinite(input.startY) ||
    !Number.isFinite(input.endX) ||
    !Number.isFinite(input.endY)
  ) {
    return null;
  }
  if (typeof input.elapsedMs === 'number' && input.elapsedMs > 900) {
    return null;
  }
  const dx = input.endX - input.startX;
  const dy = input.endY - input.startY;
  const threshold = input.minDistancePx ?? 52;
  if (Math.abs(dx) < threshold) return null;
  if (Math.abs(dx) < Math.abs(dy) * 1.4) return null;
  return dx < 0 ? 'next' : 'prev';
}

export function isSwipeIgnoredElement(target: EventTarget | null): boolean {
  if (!target || typeof (target as HTMLElement).closest !== 'function') return false;
  const el = target as HTMLElement;
  return Boolean(
    el.closest(
      'button, a, input, textarea, select, [role="button"], [contenteditable="true"], .trigger-tactile-press'
    )
  );
}


