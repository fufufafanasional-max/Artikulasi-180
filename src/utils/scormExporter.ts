import JSZip from 'jszip';
import { Course, ExportFormat } from '../types/course';
import { resolveButtonBoxShadow } from '../data/buttonPresets';
import { getFontFamilyCss, getSlidePatternCss, getSlideThemeDecorDataUri } from '../data/designSystem';
import { buildShapeSvgDataUrl } from '../data/shapes';
import { buildCharacterSvgDataUrl } from '../data/characters';
import {
  applyColorOpacity,
  getCssBorderStyle,
  resolveShapeEffectStyles,
  resolveShapeRenderParams,
} from './shapeEffects';
import { buildLucideIconSvgDataUrl } from './iconLibrary';
import { getMarkerIconOption } from './interactiveOverlays';
import { resolveElementShadowCss } from './canvasTransform';
import { getImageMaskContainerStyle } from './studioProTools';
import { sanitizeRichTextHtml } from './richText';
import { getRelativeLuminance, isLegacyQuizHeaderElement, parseCssColorToRgb } from './quizTheme';
import { extractDataUrlsForZip } from './mediaOptimizer';
import { SCORM_MOTION_CSS } from './scormMotionCss';
import { collectUsedSoundEffectWavMap, resolveSoundEffectId } from './soundEffects';

export interface CourseExportOptions {
  format: ExportFormat;
  courseTitle?: string;
  identifier?: string;
  passingScore?: number;
  trackingMode?: 'quiz-result' | 'slides-viewed';
  lrsEndpoint?: string;
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateScorm12Manifest(
  course: Course,
  opts?: Partial<CourseExportOptions>,
  extraFiles: string[] = []
): string {
  const safeId = (
    opts?.identifier ||
    course.settings?.scormIdentifier ||
    course.id ||
    'artikulasi-course'
  ).replace(/[^a-zA-Z0-9_-]/g, '_');
  const title = escapeXml(opts?.courseTitle || course.title || 'Modul Artikulasi 360');
  const passing = Math.max(
    0,
    Math.min(100, opts?.passingScore ?? course.settings?.passingScore ?? 70)
  );
  const extraXml = extraFiles
    .map((f) => `\n      <file href="${escapeXml(f)}" />`)
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MANIFEST_${safeId}" version="1.2"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG_${safeId}">
    <organization identifier="ORG_${safeId}">
      <title>${title}</title>
      <item identifier="ITEM_${safeId}" identifierref="RES_${safeId}" isvisible="true">
        <title>${title}</title>
        <adlcp:masteryscore>${passing}</adlcp:masteryscore>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES_${safeId}" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html" />
      <file href="scormdriver.js" />
      <file href="course-data.json" />${extraXml}
    </resource>
  </resources>
</manifest>`;
}

export function generateScorm2004Manifest(
  course: Course,
  opts?: Partial<CourseExportOptions>,
  extraFiles: string[] = []
): string {
  const safeId = (
    opts?.identifier ||
    course.settings?.scormIdentifier ||
    course.id ||
    'artikulasi-course'
  ).replace(/[^a-zA-Z0-9_-]/g, '_');
  const title = escapeXml(opts?.courseTitle || course.title || 'Modul Artikulasi 360');
  const passing = Math.max(
    0,
    Math.min(100, opts?.passingScore ?? course.settings?.passingScore ?? 70)
  );
  const scaledPassing = (passing / 100).toFixed(2);
  const extraXml = extraFiles
    .map((f) => `\n      <file href="${escapeXml(f)}" />`)
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MANIFEST_${safeId}_2004" version="1.3"
  xmlns="http://www.imsglobal.org/xsd/imscp_v1p1"
  xmlns:adlcp="http://www.adlcp.org/xsd/adlcp_v1p3"
  xmlns:adlseq="http://www.adlcp.org/xsd/adlseq_v1p3"
  xmlns:adlnav="http://www.adlcp.org/xsd/adlnav_v1p3"
  xmlns:imsss="http://www.imsglobal.org/xsd/imsss"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>2004 4th Edition</schemaversion>
  </metadata>
  <organizations default="ORG_${safeId}">
    <organization identifier="ORG_${safeId}" adlseq:objectivesGlobalToSystem="false">
      <title>${title}</title>
      <item identifier="ITEM_${safeId}" identifierref="RES_${safeId}" isvisible="true">
        <title>${title}</title>
        <imsss:sequencing>
          <imsss:objectives>
            <imsss:primaryObjective objectiveID="OBJ_${safeId}" satisfiedByMeasure="true">
              <imsss:minNormalizedMeasure>${scaledPassing}</imsss:minNormalizedMeasure>
            </imsss:primaryObjective>
          </imsss:objectives>
        </imsss:sequencing>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES_${safeId}" type="webcontent" adlcp:scormType="sco" href="index.html">
      <file href="index.html" />
      <file href="scormdriver.js" />
      <file href="course-data.json" />${extraXml}
    </resource>
  </resources>
</manifest>`;
}

export function generateTinCanXml(
  course: Course,
  optsOrUrl?: string | Partial<CourseExportOptions>
): string {
  const opts =
    typeof optsOrUrl === 'object' && optsOrUrl !== null ? optsOrUrl : undefined;
  const activityBaseUrl =
    typeof optsOrUrl === 'string' && optsOrUrl.trim()
      ? optsOrUrl
      : 'https://artikulasi360.local/courses';
  const safeId = (
    opts?.identifier ||
    course.settings?.scormIdentifier ||
    course.id ||
    'artikulasi-course'
  ).replace(/[^a-zA-Z0-9_-]/g, '-');
  const title = escapeXml(opts?.courseTitle || course.title || 'Modul Artikulasi 360');
  const desc = escapeXml(
    course.subtitle || 'Modul interaktif xAPI dibuat dengan Artikulasi 360'
  );

  return `<?xml version="1.0" encoding="utf-8" ?>
<tincan xmlns="http://projecttincan.com/tincan.xsd">
  <activities>
    <activity id="${escapeXml(activityBaseUrl)}/${safeId}" type="http://adlnet.gov/expapi/activities/course">
      <name lang="id-ID">${title}</name>
      <description lang="id-ID">${desc}</description>
      <launch lang="id-ID">index.html</launch>
    </activity>
  </activities>
</tincan>`;
}

function buildScormDriverJs(
  format: ExportFormat,
  course: Course,
  lrsOverride?: string
): string {
  const lrsEndpoint = lrsOverride || course.settings?.lrsEndpoint || '';
  const storageKey = `artikulasi360_resume_${(course.id || 'course').replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  return `// Artikulasi 360 LMS Runtime Driver (${format.toUpperCase()} — SCORM 1.2 + SCORM 2004 + xAPI + Resume)
(function(global){
  var api12 = null;
  var api2004 = null;
  var interactionCounter = 0;
  var STORAGE_KEY = ${JSON.stringify(storageKey)};

  function findApi2004(win) {
    var attempts = 0;
    while (win && !win.API_1484_11 && attempts < 10) {
      if (win.parent && win.parent !== win) win = win.parent;
      else if (win.opener) win = win.opener;
      else break;
      attempts++;
    }
    return win && win.API_1484_11 ? win.API_1484_11 : null;
  }

  function findApi12(win) {
    var attempts = 0;
    while (win && !win.API && attempts < 10) {
      if (win.parent && win.parent !== win) win = win.parent;
      else if (win.opener) win = win.opener;
      else break;
      attempts++;
    }
    return win && win.API ? win.API : null;
  }

  function getQueryParam(key) {
    try { return new URLSearchParams(window.location.search).get(key) || ''; } catch(e) { return ''; }
  }

  var Driver = {
    format: ${JSON.stringify(format)},
    version: 'standalone',
    lrsEndpoint: getQueryParam('endpoint') || ${JSON.stringify(lrsEndpoint)},
    authHeader: getQueryParam('auth') || '',
    actorJson: getQueryParam('actor') || '',
    init: function() {
      api2004 = findApi2004(window);
      api12 = findApi12(window);
      if (api2004 && typeof api2004.Initialize === 'function') {
        this.version = '2004';
        api2004.Initialize('');
        var comp = typeof api2004.GetValue === 'function' ? api2004.GetValue('cmi.completion_status') : '';
        if (!comp || comp === 'not attempted' || comp === 'unknown') {
          api2004.SetValue('cmi.completion_status', 'incomplete');
        }
        api2004.Commit('');
      } else if (api12 && typeof api12.LMSInitialize === 'function') {
        this.version = '1.2';
        api12.LMSInitialize('');
        var status = typeof api12.LMSGetValue === 'function' ? api12.LMSGetValue('cmi.core.lesson_status') : '';
        if (!status || status === 'not attempted') {
          api12.LMSSetValue('cmi.core.lesson_status', 'incomplete');
        }
        api12.LMSCommit('');
      }
      this.sendXapi('http://adlnet.gov/expapi/verbs/initialized', 'initialized');
    },
    saveSuspendData: function(stateObj) {
      var raw = '';
      try { raw = JSON.stringify(stateObj || {}); } catch(e) { return; }
      try {
        if (api2004 && typeof api2004.SetValue === 'function') {
          api2004.SetValue('cmi.suspend_data', raw.slice(0, 60000));
          api2004.Commit('');
        } else if (api12 && typeof api12.LMSSetValue === 'function') {
          api12.LMSSetValue('cmi.suspend_data', raw.slice(0, 4000));
          api12.LMSCommit('');
        }
      } catch(e) {}
      try { localStorage.setItem(STORAGE_KEY, raw); } catch(e) {}
    },
    loadSuspendData: function() {
      var raw = '';
      try {
        if (api2004 && typeof api2004.GetValue === 'function') {
          raw = api2004.GetValue('cmi.suspend_data') || '';
        } else if (api12 && typeof api12.LMSGetValue === 'function') {
          raw = api12.LMSGetValue('cmi.suspend_data') || '';
        }
      } catch(e) {}
      if (!raw) {
        try { raw = localStorage.getItem(STORAGE_KEY) || ''; } catch(e) {}
      }
      if (!raw) return null;
      try { return JSON.parse(raw); } catch(e) { return null; }
    },
    clearSuspendData: function() {
      try { localStorage.removeItem(STORAGE_KEY); } catch(e) {}
      this.saveSuspendData({});
    },
    setProgress: function(slideLabel, pct, allowComplete) {
      var clampedPct = Math.max(0, Math.min(100, Math.round(pct || 0)));
      var shouldMarkComplete = Boolean(allowComplete);
      var measurePct = shouldMarkComplete ? clampedPct : Math.min(95, clampedPct);
      if (api2004 && typeof api2004.SetValue === 'function') {
        api2004.SetValue('cmi.location', String(slideLabel));
        api2004.SetValue('cmi.progress_measure', (measurePct / 100).toFixed(2));
        if (shouldMarkComplete && clampedPct >= 100) {
          api2004.SetValue('cmi.completion_status', 'completed');
        }
        api2004.Commit('');
      } else if (api12 && typeof api12.LMSSetValue === 'function') {
        api12.LMSSetValue('cmi.core.lesson_location', String(slideLabel));
        if (shouldMarkComplete && clampedPct >= 100) {
          var st = typeof api12.LMSGetValue === 'function' ? api12.LMSGetValue('cmi.core.lesson_status') : '';
          if (st !== 'passed' && st !== 'failed') {
            api12.LMSSetValue('cmi.core.lesson_status', 'completed');
          }
        }
        api12.LMSCommit('');
      }
      this.sendXapi('http://adlnet.gov/expapi/verbs/experienced', 'experienced', {
        extensions: { 'https://artikulasi360.local/xapi/progress': clampedPct }
      }, slideLabel);
    },
    recordInteraction: function(questionId, scormType, studentResponse, isCorrect, earnedPoints, maxPoints, promptText) {
      var idx = interactionCounter++;
      var safeId = String(questionId).replace(/[^a-zA-Z0-9_-]/g, '_');
      if (api2004 && typeof api2004.SetValue === 'function') {
        var p2 = 'cmi.interactions.' + idx + '.';
        api2004.SetValue(p2 + 'id', safeId);
        api2004.SetValue(p2 + 'type', scormType || 'choice');
        api2004.SetValue(p2 + 'learner_response', String(studentResponse || '').slice(0, 250));
        api2004.SetValue(p2 + 'result', isCorrect ? 'correct' : 'incorrect');
        api2004.Commit('');
      } else if (api12 && typeof api12.LMSSetValue === 'function') {
        var prefix = 'cmi.interactions.' + idx + '.';
        api12.LMSSetValue(prefix + 'id', safeId);
        api12.LMSSetValue(prefix + 'type', scormType || 'choice');
        api12.LMSSetValue(prefix + 'student_response', String(studentResponse || '').slice(0, 250));
        api12.LMSSetValue(prefix + 'result', isCorrect ? 'correct' : 'wrong');
        api12.LMSCommit('');
      }
      this.sendXapi(
        'http://adlnet.gov/expapi/verbs/answered',
        'answered',
        {
          success: Boolean(isCorrect),
          response: String(studentResponse || ''),
          score: {
            raw: Number(earnedPoints || 0),
            min: 0,
            max: Number(maxPoints || 100),
            scaled: maxPoints > 0 ? Number(earnedPoints || 0) / Number(maxPoints) : (isCorrect ? 1 : 0)
          }
        },
        promptText || questionId
      );
    },
    reportScore: function(scorePercent, passed, finalizeStatus) {
      var rounded = Math.max(0, Math.min(100, Math.round(scorePercent)));
      var shouldFinalize = finalizeStatus !== false;
      if (api2004 && typeof api2004.SetValue === 'function') {
        api2004.SetValue('cmi.score.raw', String(rounded));
        api2004.SetValue('cmi.score.min', '0');
        api2004.SetValue('cmi.score.max', '100');
        api2004.SetValue('cmi.score.scaled', (rounded / 100).toFixed(2));
        if (shouldFinalize) {
          api2004.SetValue('cmi.progress_measure', '1.00');
          api2004.SetValue('cmi.success_status', passed ? 'passed' : 'failed');
          api2004.SetValue('cmi.completion_status', 'completed');
        }
        api2004.Commit('');
      } else if (api12 && typeof api12.LMSSetValue === 'function') {
        api12.LMSSetValue('cmi.core.score.raw', String(rounded));
        api12.LMSSetValue('cmi.core.score.min', '0');
        api12.LMSSetValue('cmi.core.score.max', '100');
        if (shouldFinalize) {
          api12.LMSSetValue('cmi.core.lesson_status', passed ? 'passed' : 'failed');
        }
        api12.LMSCommit('');
      }
      if (shouldFinalize) {
        this.sendXapi(
          passed ? 'http://adlnet.gov/expapi/verbs/passed' : 'http://adlnet.gov/expapi/verbs/failed',
          passed ? 'passed' : 'failed',
          { score: { scaled: rounded / 100, raw: rounded, min: 0, max: 100 }, success: Boolean(passed), completion: true }
        );
      }
    },
    reportCompletion: function(scorePercent, passed, hasGradedQuizzes) {
      if (hasGradedQuizzes) {
        this.reportScore(scorePercent, passed, true);
        return;
      }
      if (api2004 && typeof api2004.SetValue === 'function') {
        api2004.SetValue('cmi.progress_measure', '1.00');
        api2004.SetValue('cmi.completion_status', 'completed');
        api2004.Commit('');
      } else if (api12 && typeof api12.LMSSetValue === 'function') {
        var st = typeof api12.LMSGetValue === 'function' ? api12.LMSGetValue('cmi.core.lesson_status') : '';
        if (st !== 'passed' && st !== 'failed') {
          api12.LMSSetValue('cmi.core.lesson_status', 'completed');
        }
        api12.LMSCommit('');
      }
      this.sendXapi('http://adlnet.gov/expapi/verbs/completed', 'completed', { completion: true });
    },
    finish: function() {
      if (api2004 && typeof api2004.Terminate === 'function') {
        api2004.SetValue('cmi.exit', 'suspend');
        api2004.Commit('');
        api2004.Terminate('');
      } else if (api12 && typeof api12.LMSFinish === 'function') {
        api12.LMSSetValue('cmi.core.exit', 'suspend');
        api12.LMSCommit('');
        api12.LMSFinish('');
      }
    },
    sendXapi: function(verbId, verbDisplay, result, subLabel) {
      if (this.format !== 'xapi' || !this.lrsEndpoint) return;
      try {
        var actor = { name: 'Learner', mbox: 'mailto:learner@artikulasi360.local' };
        if (this.actorJson) {
          try { actor = JSON.parse(this.actorJson); } catch(e) {}
        }
        var headers = { 'Content-Type': 'application/json', 'X-Experience-API-Version': '1.0.3' };
        if (this.authHeader) headers['Authorization'] = this.authHeader;
        var baseUrl = this.lrsEndpoint.replace(/\\/+$/, '');
        var targetUrl = /\\/statements$/i.test(baseUrl) ? baseUrl : baseUrl + '/statements';
        fetch(targetUrl, {
          method: 'POST',
          headers: headers,
          body: JSON.stringify({
            actor: actor,
            verb: { id: verbId, display: { 'en-US': verbDisplay } },
            object: {
              id: 'https://artikulasi360.local/courses/' + ${JSON.stringify(course.id)} + (subLabel ? '/' + encodeURIComponent(String(subLabel)) : ''),
              definition: { name: { 'id-ID': subLabel ? String(subLabel) : ${JSON.stringify(course.title)} } }
            },
            result: result || undefined,
            timestamp: new Date().toISOString()
          })
        }).catch(function(){});
      } catch(e) {}
    }
  };
  global.ArtikulasiLMS = Driver;
})(window);`;
}

function mapCssFontWeight(weight?: string): string | undefined {
  switch (weight) {
    case 'normal':
      return '400';
    case 'medium':
      return '500';
    case 'semibold':
      return '600';
    case 'bold':
      return '700';
    case 'extrabold':
      return '800';
    default:
      return weight;
  }
}

function buildStandalonePlayerHtml(course: Course, format: ExportFormat): string {
  // Bake resolved button shadows, shape effects, rich HTML, SVG shapes/characters, patterns, master & fonts
  const enrichedSlideMaster = course.slideMaster
    ? ({
        ...course.slideMaster,
        _exportedHeadingFontCss: getFontFamilyCss(course.slideMaster.headingFont),
        _exportedBodyFontCss: getFontFamilyCss(course.slideMaster.bodyFont),
      } as typeof course.slideMaster)
    : course.slideMaster;

  const enrichedCourse: Course = {
    ...course,
    slideMaster: enrichedSlideMaster,
    slides: course.slides.map((slide) => {
      const rgb = parseCssColorToRgb(slide.backgroundGradient || slide.backgroundColor);
      const isDarkSlide = rgb ? getRelativeLuminance(rgb) < 0.36 : false;
      const patternCss = getSlidePatternCss(slide.backgroundPattern, isDarkSlide);
      const decorUri = getSlideThemeDecorDataUri(
        slide.themeDecor,
        slide.themeDecorPrimary,
        slide.themeDecorSecondary,
        slide.themeDecorDark
      );
      return {
        ...slide,
        _isDarkSlide: isDarkSlide,
        ...(patternCss && patternCss.backgroundImage
          ? { _exportedPatternCss: patternCss }
          : {}),
        ...(decorUri ? { _exportedDecorUri: decorUri } : {}),
        layers: slide.layers.map((layer) => ({
          ...layer,
          elements: layer.elements
            .filter((el) => !(layer.kind === 'base' && slide.quiz && isLegacyQuizHeaderElement(el)))
            .map((el) => {
              const extra: Record<string, unknown> = {};
              const fx = resolveShapeEffectStyles(el.shapeEffect);
              const presetShadow = el.type === 'button' ? resolveButtonBoxShadow(el) : undefined;
              const elemShadow = resolveElementShadowCss(el.shadow, el.bgColor || el.borderColor);
              const isVectorShape = el.type === 'shape' && Boolean(el.shapeVariant) && !el.iconName;
              const isIconShape = el.type === 'shape' && Boolean(el.iconName);

              if (!isVectorShape && !isIconShape && el.type !== 'image') {
                const baseBoxShadow =
                  presetShadow ||
                  (el.type === 'button' && el.buttonStyle === '3d'
                    ? '0 6px 0 rgba(15, 23, 42, 0.36), 0 10px 18px rgba(15, 23, 42, 0.22), inset 0 2px 0 rgba(255, 255, 255, 0.36)'
                    : elemShadow ??
                      (el.type === 'button' ? '0 1px 3px rgba(15,23,42,0.12)' : undefined));
                const combinedBoxShadow = [baseBoxShadow, fx.boxShadowCss, fx.bevelBoxShadow]
                  .filter(Boolean)
                  .join(', ');
                if (combinedBoxShadow) extra._exportedShadowCss = combinedBoxShadow;
                if (fx.filterCss) extra._exportedFilterCss = fx.filterCss;
                if (fx.transform3dCss) extra._exportedTransform3dCss = fx.transform3dCss;
                if (fx.bevelHighlightGradient) extra._exportedBevelBg = fx.bevelHighlightGradient;
              }
              if (el.borderStyle) extra._exportedBorderStyle = getCssBorderStyle(el.borderStyle);
              const resolvedBg =
                el.backgroundGradient ||
                el.bgGradient ||
                (el.bgColor ? applyColorOpacity(el.bgColor, el.bgOpacity) : undefined);
              if (
                resolvedBg &&
                el.type !== 'image' &&
                el.type !== 'video' &&
                el.type !== 'hotspot' &&
                !isVectorShape &&
                !isIconShape
              ) {
                extra._exportedBgCss = resolvedBg;
              }
              const rawRich = el.richTextHtml || el.richHtml;
              if (rawRich) {
                extra._exportedRichHtml = sanitizeRichTextHtml(rawRich);
              }
              if (el.fontWeight) {
                extra._exportedFontWeight = mapCssFontWeight(el.fontWeight);
              }
              if (el.type === 'image') {
                const maskStyle = getImageMaskContainerStyle(el, elemShadow);
                if (maskStyle.clipPath) extra._exportedClipPath = maskStyle.clipPath;
                const combinedImgFilter = [maskStyle.filter, fx.filterCss].filter(Boolean).join(' ');
                if (combinedImgFilter) extra._exportedFilterCss = combinedImgFilter;
                if (fx.transform3dCss) extra._exportedTransform3dCss = fx.transform3dCss;
              }
              if (isIconShape && el.iconName) {
                const iconSvg = buildLucideIconSvgDataUrl(
                  el.iconName,
                  el.textColor || '#0284C7',
                  el.iconStrokeWidth ?? 2
                );
                if (iconSvg) extra._exportedIconSvg = iconSvg;
                extra._exportedIconBg = applyColorOpacity(el.bgColor || '#E0F2FE', el.bgOpacity);
                if (elemShadow) extra._exportedIconShadow = elemShadow;
              } else if (isVectorShape && el.shapeVariant) {
                const resolved = resolveShapeRenderParams({
                  variant: el.shapeVariant,
                  fill: el.bgColor,
                  fillOpacity: el.bgOpacity,
                  stroke: el.borderColor,
                  strokeWidth: el.borderWidth,
                  borderStyle: el.borderStyle,
                  shapeEffect: el.shapeEffect,
                  shadow: el.shadow,
                });
                extra._exportedShapeSvg = buildShapeSvgDataUrl(
                  el.shapeVariant,
                  resolved.resolvedFill,
                  resolved.resolvedStroke,
                  resolved.resolvedStrokeWidth,
                  {
                    width: el.width,
                    height: el.height,
                    strokeDashArray: resolved.dashArray,
                    lineStartArrow: el.lineStartArrow,
                    lineEndArrow: el.lineEndArrow,
                    lineSketched: el.lineSketched,
                    cornerRadius: el.borderRadius,
                    backgroundGradient: el.bgGradient || el.backgroundGradient,
                  }
                );
                extra._exportedShapeMeta = {
                  isLine: resolved.isLine,
                  isCursor: resolved.isCursor,
                  preserveAspect: resolved.preserveAspect,
                  isBoxOrOvalShape: resolved.isBoxOrOvalShape,
                  defId: resolved.defId,
                };
                if (resolved.combinedFilter) extra._exportedFilterCss = resolved.combinedFilter;
                if (resolved.fx.transform3dCss) extra._exportedTransform3dCss = resolved.fx.transform3dCss;
                if (resolved.fx.bevelBoxShadow) extra._exportedBevelBoxShadow = resolved.fx.bevelBoxShadow;
                if (resolved.fx.bevelHighlightGradient) extra._exportedBevelBg = resolved.fx.bevelHighlightGradient;
                if (resolved.fx.reflectionStyle) extra._exportedReflection = resolved.fx.reflectionStyle;

                const stateColorMap: Record<string, string> = {};
                if (el.stateColors) {
                  Object.entries(el.stateColors).forEach(([k, col]) => {
                    if (k !== 'normal' && col) stateColorMap[k] = col;
                  });
                }
                if (el.states) {
                  Object.entries(el.states).forEach(([k, st]) => {
                    if (k !== 'normal' && st?.bgColor) stateColorMap[k] = st.bgColor;
                  });
                }
                const stateSvgs: Record<string, string> = {};
                Object.entries(stateColorMap).forEach(([stKey, stColor]) => {
                  const stResolved = resolveShapeRenderParams({
                    variant: el.shapeVariant,
                    fill: stColor,
                    fillOpacity: el.bgOpacity,
                    stroke: el.borderColor,
                    strokeWidth: el.borderWidth,
                    borderStyle: el.borderStyle,
                    shapeEffect: el.shapeEffect,
                    shadow: el.shadow,
                  });
                  stateSvgs[stKey] = buildShapeSvgDataUrl(
                    el.shapeVariant!,
                    stResolved.resolvedFill,
                    stResolved.resolvedStroke,
                    stResolved.resolvedStrokeWidth,
                    {
                      width: el.width,
                      height: el.height,
                      strokeDashArray: stResolved.dashArray,
                      lineStartArrow: el.lineStartArrow,
                      lineEndArrow: el.lineEndArrow,
                      lineSketched: el.lineSketched,
                      cornerRadius: el.borderRadius,
                    }
                  );
                });
                if (Object.keys(stateSvgs).length > 0) {
                  extra._exportedStateShapeSvgs = stateSvgs;
                }
              }
              if (el.type === 'marker') {
                const mIcon = getMarkerIconOption(el.markerIcon);
                extra._exportedMarkerIconSvg = mIcon.svgInner;
                extra._exportedMarkerIconId = mIcon.id;
              }
              if (el.type === 'character') {
                extra._exportedCharSvg = buildCharacterSvgDataUrl(
                  el.characterId || 'nadia',
                  el.characterExpression || 'happy',
                  el.characterPose || 'standing'
                );
              }
              if (el.fontFamily) {
                extra._exportedFontCss = getFontFamilyCss(el.fontFamily);
              }
              if (el.soundEffect?.sfxId) {
                const resolvedSfx = resolveSoundEffectId(el.soundEffect.sfxId);
                if (resolvedSfx && resolvedSfx !== el.soundEffect.sfxId) {
                  extra.soundEffect = { ...el.soundEffect, sfxId: resolvedSfx };
                }
              }
              return Object.keys(extra).length > 0 ? ({ ...el, ...extra } as typeof el) : el;
            }),
          sfxCues: Array.isArray(layer.sfxCues)
            ? layer.sfxCues.map((cue) => ({
                ...cue,
                sfxId: resolveSoundEffectId(cue.sfxId) || cue.sfxId,
              }))
            : undefined,
        })),
        sfxCues: Array.isArray(slide.sfxCues)
          ? slide.sfxCues.map((cue) => ({
              ...cue,
              sfxId: resolveSoundEffectId(cue.sfxId) || cue.sfxId,
            }))
          : undefined,
        triggers: Array.isArray(slide.triggers)
          ? slide.triggers.map((trg) => {
              const normSfx = trg.sfxId ? resolveSoundEffectId(trg.sfxId) || trg.sfxId : undefined;
              const normTarget =
                trg.action === 'play-sfx' && trg.targetId
                  ? resolveSoundEffectId(trg.targetId) || trg.targetId
                  : trg.targetId;
              return {
                ...trg,
                ...(normTarget !== undefined ? { targetId: normTarget } : {}),
                ...(normSfx !== undefined ? { sfxId: normSfx } : {}),
              };
            })
          : slide.triggers,
      };
    }),
  };

  const sfxWavMap = collectUsedSoundEffectWavMap(enrichedCourse);
  const safeJson = JSON.stringify(enrichedCourse).replace(/<\/script>/gi, '<\\/script>');
  const safeSfxJson = JSON.stringify(sfxWavMap).replace(/<\/script>/gi, '<\\/script>');
  const title = escapeXml(course.title || 'Modul Artikulasi 360');
  const accent = course.settings?.themeColor || '#0284C7';
  const accentRgb = parseCssColorToRgb(accent) ?? { r: 2, g: 132, b: 199 };
  const pollIconLight = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.16)`;
  const pollIconMid = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.42)`;
  const darkChrome = course.settings?.playerChrome === 'modern-dark';
  const isChromeless = course.settings?.chromelessPlayer !== false;

  return `<!doctype html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Bricolage+Grotesque:wght@500;600;700;800&family=Caveat:wght@600;700&family=Cormorant+Garamond:wght@600;700&family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Figtree:wght@400;500;600;700;800&family=Fira+Code:wght@400;500;600&family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Fredoka:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Lexend:wght@400;500;600;700&family=Lora:ital,wght@0,500;0,600;0,700;1,500&family=Manrope:wght@400;500;600;700;800&family=Merriweather:wght@400;700&family=Montserrat:wght@500;600;700;800&family=Nunito:wght@400;600;700;800&family=Oswald:wght@500;600;700&family=Outfit:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Poppins:wght@400;500;600;700&family=Quicksand:wght@500;600;700&family=Raleway:wght@500;600;700;800&family=Space+Grotesk:wght@500;600;700&family=Urbanist:wght@500;600;700;800&display=swap" rel="stylesheet" />
<script src="scormdriver.js"></script>
<style>
  *{box-sizing:border-box;margin:0;padding:0;font-family:'DM Sans',system-ui,-apple-system,sans-serif}
  html,body{width:100%;height:100%;overflow:hidden}
  body{background:${isChromeless ? '#000000' : darkChrome ? '#0F172A' : '#E2E8F0'};color:${darkChrome ? '#F8FAFC' : '#0F172A'};display:flex;flex-direction:column}
  .topbar{height:48px;background:#1E242B;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 18px;border-bottom:1px solid #334155;flex-shrink:0}
  .brand{font-weight:700;font-size:14px;display:flex;align-items:center;gap:10px}
  .badge{font-size:11px;background:${accent};color:#fff;padding:2px 8px;border-radius:4px;font-weight:600}
  .main{flex:1;display:flex;min-height:0;width:100%;height:100%}
  .sidebar{width:248px;background:${darkChrome ? '#1E293B' : '#FFFFFF'};border-right:1px solid ${darkChrome ? '#334155' : '#CBD5E1'};overflow-y:auto;padding:12px;flex-shrink:0}
  .nav-item{width:100%;text-align:left;padding:9px 10px;border-radius:8px;border:1px solid transparent;background:transparent;color:inherit;cursor:pointer;font-size:13px;margin-bottom:4px;display:block}
  .nav-item.active{background:${accent}1A;border-color:${accent};font-weight:700;color:${accent}}
  .stage-wrap{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:${isChromeless ? '0' : '20px'};gap:${isChromeless ? '0' : '14px'};width:100%;height:100%;overflow:hidden}
  .stage{position:relative;overflow:hidden;background:#fff;${isChromeless ? 'box-shadow:none;border-radius:0;' : 'border-radius:12px;box-shadow:0 20px 50px rgba(15,23,42,.22);'}touch-action:pan-y}
  .stage-inner{position:absolute;inset:0;width:960px;height:540px;transform-origin:top left;perspective:1400px}
  .slide-scene{position:absolute;inset:0;width:960px;height:540px;overflow:hidden}
  .stage-pattern{position:absolute;inset:0;pointer-events:none;z-index:0}
  .el-anim-wrap{position:absolute;z-index:2}
  .el-motion-wrap,.el-pose-wrap,.el-emph-wrap,.el-press-wrap{width:100%;height:100%}
  .el{position:relative;width:100%;height:100%}
  @keyframes scormMarkerRipple{0%{transform:scale(1);opacity:.65}100%{transform:scale(1.85);opacity:0}}
  @keyframes scormMarkerPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.09)}}
  @keyframes scormMarkerBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
  .marker-ripple-ring{position:absolute;inset:-4px;border-radius:9999px;pointer-events:none;animation:scormMarkerRipple 1.8s cubic-bezier(0,0,.2,1) infinite}
  .marker-pulse-anim{animation:scormMarkerPulse 1.6s ease-in-out infinite}
  .marker-bounce-anim{animation:scormMarkerBounce 1.4s ease-in-out infinite}
  .rt-content ul{list-style-type:disc;padding-left:1.3em;margin:.15em 0}
  .rt-content ol{list-style-type:decimal;padding-left:1.35em;margin:.15em 0}
  .rt-content li{margin:.08em 0}
  .rt-content mark{padding:0 2px;border-radius:3px}
  .rt-content p{margin:0}
  .btn-push{transition:transform .12s ease,filter .12s ease}
  .btn-push:hover{filter:brightness(1.06);transform:translateY(-1px)}
  .btn-push:active{transform:translateY(2px)}
  .controls{width:960px;max-width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px}
  .btn{padding:9px 16px;border-radius:10px;border:1px solid #CBD5E1;background:#fff;color:#0F172A;font-weight:700;cursor:pointer;font-size:13px;transition:all .15s}
  .btn-primary{background:linear-gradient(135deg,${accent},#0369A1);color:#fff;border-color:${accent};box-shadow:0 4px 12px rgba(2,132,199,.28)}
  @keyframes slLanjutRedPulse{0%,100%{transform:scale(1);box-shadow:0 4px 14px rgba(220,38,38,.42),0 0 0 0 rgba(239,68,68,.58)}50%{transform:scale(1.045);box-shadow:0 8px 24px rgba(220,38,38,.56),0 0 0 8px rgba(239,68,68,0)}}
  .btn-lanjut-pulse{background:linear-gradient(135deg,#EF4444 0%,#DC2626 55%,#B91C1C 100%) !important;color:#FFFFFF !important;border:1px solid #DC2626 !important;font-weight:800;animation:slLanjutRedPulse 1.65s cubic-bezier(.4,0,.2,1) infinite}
  .btn-lanjut-pulse:hover{animation-play-state:paused;filter:brightness(1.08);transform:scale(1.055)}
  .trigger-tactile-press{cursor:pointer;transform-origin:center center;transition:transform .135s cubic-bezier(.22,1,.36,1),filter .135s ease;will-change:transform,filter}
  .trigger-tactile-press:hover,.trigger-tactile-press:focus-visible{transform:translateY(2px) scale(.97);filter:brightness(.95)}
  .trigger-tactile-press:active,.trigger-tactile-press.is-pressed{transform:translateY(4px) scale(.935) !important;filter:brightness(.89) contrast(1.04) !important}
  .btn:disabled{opacity:.45;cursor:not-allowed}
  .quiz-box{position:absolute;inset:28px 34px 26px;background:rgba(255,255,255,.92);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid rgba(255,255,255,.88);border-radius:24px;display:flex;flex-direction:column;overflow:hidden;color:#0F172A;box-shadow:0 26px 60px -14px rgba(15,23,42,.16),0 4px 16px rgba(15,23,42,.05)}
  .quiz-top-bar{height:3px;width:100%;background:linear-gradient(90deg,${accent},#0EA5E9,#38BDF8);flex-shrink:0}
  .quiz-head{position:relative;overflow:hidden;background:linear-gradient(125deg,${accent}14 0%,rgba(14,165,233,.05) 58%,rgba(255,255,255,.4) 100%);color:#0F172A;border-bottom:1px solid rgba(15,23,42,.07);padding:20px 28px;flex-shrink:0}
  .quiz-body{flex:1;overflow-y:auto;padding:20px 28px;display:flex;flex-direction:column;gap:12px;justify-content:center}
  .quiz-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .quiz-foot{padding:14px 28px;border-top:1px solid rgba(15,23,42,.07);background:rgba(248,250,252,.84);backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-shrink:0}
  .quiz-opt{padding:14px 16px;border:1.5px solid rgba(15,23,42,.10);border-radius:16px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13.5px;font-weight:600;background:#fff;box-shadow:0 2px 10px rgba(15,23,42,.04);transition:all .2s ease}
  .quiz-opt:hover{border-color:${accent};transform:translateY(-2px);box-shadow:0 12px 24px -6px rgba(15,23,42,.12)}
  .quiz-opt.selected{border-color:${accent};background:${accent}14;color:#0F172A;box-shadow:0 0 0 3px ${accent}24,0 10px 22px -6px ${accent}33}
  .quiz-tile{width:38px;height:38px;border-radius:11px;color:#fff;font-weight:800;font-size:13px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
  .dd-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .dd-zone{border:2px dashed #CBD5E1;border-radius:14px;padding:10px 12px;min-height:74px;background:#FFFFFF;display:flex;flex-direction:column;gap:8px;cursor:pointer;transition:all .15s}
  .dd-zone.active{border-style:solid;border-color:${accent};background:${accent}0D}
  .dd-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:8px;background:${accent};color:#fff;font-size:11px;font-weight:700}
  .poll-bar{height:8px;width:100%;border-radius:999px;background:#E2E8F0;overflow:hidden;margin-top:6px}
  .poll-bar > div{height:100%;background:${accent};border-radius:999px;transition:width .4s ease}
  .poll-ref-wrap{position:absolute;inset:24px 36px;z-index:20;display:flex;flex-direction:column}
  .poll-ref-tab{display:inline-flex;align-items:center;gap:10px;background:rgba(255,255,255,.92);backdrop-filter:blur(18px);padding:10px 20px 8px;border-radius:16px 16px 0 0;border:1px solid rgba(226,232,240,.9);border-bottom:0;margin-bottom:-1px;align-self:flex-start;max-width:78%;box-shadow:0 -4px 12px rgba(15,23,42,.04);position:relative;z-index:2}
  .poll-ref-tab-title{font-weight:800;font-size:14px;letter-spacing:-.01em;color:#0F172A}
  .poll-ref-tab-badge{font-size:10.5px;font-weight:700;color:${accent};background:${accent}14;border:1px solid ${accent}33;padding:2px 8px;border-radius:999px}
  .poll-ref-card{flex:1;background:rgba(255,255,255,.92);backdrop-filter:blur(22px);border:1px solid rgba(255,255,255,.88);border-radius:0 22px 22px 22px;box-shadow:0 24px 56px -12px rgba(15,23,42,.14),0 4px 14px rgba(15,23,42,.04);padding:18px 26px;display:flex;flex-direction:column;justify-content:center;gap:10px;overflow-y:auto}
  .poll-ref-row{display:flex;align-items:center;gap:12px;width:100%}
  .poll-ref-ico{width:36px;height:36px;border-radius:11px;background:rgba(255,255,255,.94);border:1px solid rgba(226,232,240,.92);box-shadow:0 1px 3px rgba(15,23,42,.06);flex-shrink:0;display:flex;align-items:center;justify-content:center}
  .poll-ref-track{flex:1;min-width:0;display:flex;align-items:center}
  .poll-ref-pill{height:38px;min-width:170px;border-radius:14px;padding:0 16px;display:flex;align-items:center;justify-content:space-between;gap:8px;background:linear-gradient(90deg,${accent}24 0%,${accent}55 100%);border:1px solid ${accent}44;transition:width .7s ease}
  .poll-ref-label{font-weight:700;font-size:13px;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .poll-ref-pct{font-weight:800;font-size:13px;color:#0F172A;font-variant-numeric:tabular-nums;flex-shrink:0}
  .feedback{padding:10px 14px;border-radius:14px;font-size:12.5px;font-weight:600}
  .feedback.ok{background:#ECFDF5;color:#065F46;border:1px solid #A7F3D0}
  .feedback.err{background:#FFF1F2;color:#9F1239;border:1px solid #FECDD3}
  .progress{height:4px;background:#334155;width:100%;flex-shrink:0}
  .progress > div{height:100%;background:${accent};transition:width .25s ease}
  .chromeless-progress{position:fixed;top:0;left:0;right:0;height:3px;background:rgba(15,23,42,.35);z-index:900;pointer-events:none}
  .chromeless-progress > div{height:100%;background:linear-gradient(90deg,${accent},#38BDF8,#818CF8);box-shadow:0 0 10px ${accent}88;transition:width .4s ease}
  .chromeless-controls{position:fixed;top:14px;right:14px;z-index:920;display:flex;align-items:center;gap:8px}
  .scorm-circle-btn{width:34px;height:34px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(15,23,42,.74);color:rgba(255,255,255,.9);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background .16s ease,border-color .16s ease,transform .12s ease;box-shadow:0 6px 18px rgba(2,6,23,.28)}
  .scorm-circle-btn:hover{background:${accent};color:#fff;border-color:rgba(255,255,255,.32);transform:scale(1.05)}
  .scorm-circle-btn:active{transform:scale(.95)}
  .scorm-circle-btn.is-muted{background:rgba(225,29,72,.88);border-color:rgba(253,164,175,.45);color:#fff}
  .scorm-circle-btn.is-muted:hover{background:rgba(244,63,94,.95)}
  .chromeless-dock{position:relative;height:34px;display:none;align-items:center;gap:6px;padding:0 6px;border-radius:999px;background:rgba(2,6,23,.88);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.2);box-shadow:0 6px 18px rgba(2,6,23,.28);opacity:.94;transition:opacity .2s ease}
  .chromeless-dock:hover,.chromeless-dock:focus-within{opacity:1}
  .chromeless-dock button{min-width:24px;height:24px;padding:0 9px;border-radius:999px;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:11.5px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px;transition:background .15s}
  .chromeless-dock button:hover:not(:disabled){background:${accent}}
  .chromeless-dock button:disabled{opacity:.3;cursor:not-allowed}
  .chromeless-dock .dock-next{background:${accent}}
  .chromeless-dock .dock-meta{font-size:11px;color:#E2E8F0;font-weight:600;padding:0 5px;white-space:nowrap}
  .summary-backdrop{position:absolute;inset:0;background:radial-gradient(circle at 18% 18%,${accent}24 0%,transparent 48%),radial-gradient(circle at 84% 82%,rgba(99,102,241,.22) 0%,transparent 50%),linear-gradient(135deg,#0F172A 0%,#1E293B 100%);display:flex;align-items:center;justify-content:center;padding:24px;z-index:50}
  .summary-card{width:100%;max-width:640px;max-height:492px;background:rgba(255,255,255,.95);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border:1px solid rgba(255,255,255,.9);border-radius:24px;padding:24px 28px;color:#0F172A;box-shadow:0 28px 64px rgba(2,6,23,.42);display:flex;flex-direction:column;gap:14px;text-align:center;overflow:hidden}
  .summary-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin:0 auto}
  .summary-badge.pass{background:#D1FAE5;color:#065F46;border:1px solid #A7F3D0}
  .summary-badge.fail{background:#FEF3C7;color:#92400E;border:1px solid #FDE68A}
  .summary-metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:12px 0;border-top:1px solid #E2E8F0;border-bottom:1px solid #E2E8F0}
  .summary-metric{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:9px 8px}
  .summary-metric-lbl{font-size:10.5px;font-weight:600;color:#64748B;margin-bottom:2px}
  .summary-metric-val{font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;color:#0F172A}
  .summary-list{flex:1;min-height:0;overflow-y:auto;text-align:left;display:flex;flex-direction:column;gap:6px;padding-right:4px}
  .summary-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border-radius:10px;border:1px solid #E2E8F0;background:#F8FAFC;font-size:12px}
  .summary-actions{display:flex;align-items:center;justify-content:center;gap:10px;padding-top:4px;flex-shrink:0}
  .yt-custom{position:relative;width:100%;height:100%;overflow:hidden;background:#000}
  .yt-custom .yt-frame-crop{position:absolute;top:-3%;height:106%;left:50%;width:max(360%,calc(100% + 760px));transform:translateX(-50%);pointer-events:none;transition:opacity .2s ease}
  .yt-custom.yt-pending .yt-frame-crop{opacity:0}
  .tt-custom{position:relative;width:100%;height:100%;overflow:hidden;background:#000}
  .tt-custom iframe{position:absolute;top:-18%;height:136%;left:-4%;width:126%;border:0;pointer-events:none;opacity:0;transition:opacity .25s ease}
  .tt-custom.tt-ready iframe{opacity:1}
  .vid-crop-outer{position:relative;width:100%;height:100%;overflow:hidden;background:#000}
  .vid-shield{position:absolute;inset:0;z-index:10;background:transparent}
  @media(max-width:900px){.sidebar{display:none}}
${SCORM_MOTION_CSS}
</style>
</head>
<body data-chromeless="${isChromeless ? 'true' : 'false'}">
${isChromeless ? `  <div class="chromeless-progress"><div id="progressBar" style="width:0%"></div></div>
  <div class="chromeless-controls" id="chromelessControls">
    <div class="chromeless-dock" id="chromelessDock">
      <button type="button" id="dockPrevBtn" aria-label="Slide sebelumnya">‹</button>
      <span class="dock-meta" id="dockMeta">Slide 1</span>
      <button type="button" id="dockNextBtn" class="dock-next" aria-label="Slide berikutnya">Next ›</button>
    </div>
    <button type="button" id="scormMuteBtn" class="scorm-circle-btn" title="Bisukan Suara (Mute)" aria-label="Bisukan Suara" aria-pressed="false"></button>
    <button type="button" id="scormReplayBtn" class="scorm-circle-btn" title="Putar Ulang Slide Ini" aria-label="Putar Ulang Slide Ini">
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
    </button>
  </div>
  <main class="stage-wrap">
    <div class="stage" id="stageOuter"><div class="stage-inner" id="stage"></div></div>
  </main>` : `  <div class="topbar">
    <div class="brand"><span>${title}</span><span class="badge">${format.toUpperCase()}</span></div>
    <div style="display:flex;align-items:center;gap:10px">
      <div id="scoreLabel" style="font-size:12px;color:#CBD5E1">Slide 1</div>
      <button type="button" id="scormMuteBtn" class="scorm-circle-btn" style="width:30px;height:30px" title="Bisukan Suara (Mute)" aria-label="Bisukan Suara" aria-pressed="false"></button>
      <button type="button" id="scormReplayBtn" class="scorm-circle-btn" style="width:30px;height:30px" title="Putar Ulang Slide Ini" aria-label="Putar Ulang Slide Ini">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
      </button>
    </div>
  </div>
  <div class="progress"><div id="progressBar" style="width:0%"></div></div>
  <div class="main">
    <aside class="sidebar" id="sidebar"></aside>
    <main class="stage-wrap">
      <div class="stage" id="stageOuter"><div class="stage-inner" id="stage"></div></div>
      <div class="controls">
        <button class="btn" id="prevBtn">← Sebelumnya</button>
        <div id="slideMeta" style="font-size:13px;font-weight:600"></div>
        <button class="btn btn-primary" id="nextBtn">Selanjutnya →</button>
      </div>
    </main>
  </div>`}
<script>
  const COURSE = ${safeJson};
  const SFX_MAP = ${safeSfxJson};
  const CHROMELESS = ${isChromeless ? 'true' : 'false'};
  function playSfx(sfxId, vol) {
    if (masterMuted || !sfxId) return;
    const src = SFX_MAP[sfxId];
    if (!src) return;
    try {
      const a = new Audio(src);
      a.volume = typeof vol === 'number' ? Math.max(0.05, Math.min(1, vol)) : 0.8;
      a.play().catch(function() {});
    } catch (e) {}
  }
  let idx = 0;
  let activeOverlayId = null;
  let showSummary = false;
  let masterMuted = false;
  let replayNonce = 0;
  let lastAnimatedSlideKey = '';
  const visitedSlideIds = {};
  const runtimeVars = Object.assign({}, COURSE.variables || {});
  const elementStates = {};
  const quizResults = {};
  const selectedOpts = {};
  const ddPlacements = {};
  const matchSelections = {};
  const seqOrders = {};
  const scaleValues = {};
  let pickedDdId = null;
  const textInputs = {};
  const pollVotes = {};
  const pollVoted = {};
  let ytPlayers = [];
  let tiktokIframes = [];
  let courseCompletedReported = false;
  let lastSlideEnteredAt = 0;

  const SVG_VOL_ON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const SVG_VOL_OFF = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>';

  function getEasingCss(easing) {
    switch (easing) {
      case 'linear': return 'linear';
      case 'ease-out': return 'cubic-bezier(0.16, 1, 0.3, 1)';
      case 'ease-in-out': return 'cubic-bezier(0.4, 0, 0.2, 1)';
      case 'spring': return 'cubic-bezier(0.34, 1.56, 0.64, 1)';
      case 'bounce': return 'cubic-bezier(0.22, 1.4, 0.36, 1)';
      default: return 'cubic-bezier(0.16, 1, 0.3, 1)';
    }
  }

  function syncMuteUiAndMedia() {
    const muteBtn = document.getElementById('scormMuteBtn');
    if (muteBtn) {
      muteBtn.innerHTML = masterMuted ? SVG_VOL_OFF : SVG_VOL_ON;
      muteBtn.classList.toggle('is-muted', masterMuted);
      muteBtn.setAttribute('aria-pressed', masterMuted ? 'true' : 'false');
      muteBtn.setAttribute('aria-label', masterMuted ? 'Nyalakan Suara' : 'Bisukan Suara');
      muteBtn.title = masterMuted ? 'Nyalakan Suara (Unmute)' : 'Bisukan Suara (Mute)';
    }
    if (bgMusicAudio) {
      bgMusicAudio.muted = masterMuted;
    }
    if (window.__artikulasiAudioObjs) {
      window.__artikulasiAudioObjs.forEach(function(a) {
        try {
          a.muted = masterMuted;
          if (!masterMuted && typeof a.__baseVol === 'number') a.volume = a.__baseVol;
        } catch {}
      });
    }
    if (window.__artikulasiVideoEls) {
      window.__artikulasiVideoEls.forEach(function(v) {
        try { v.muted = masterMuted || Boolean(v.__baseMuted); } catch {}
      });
    }
    ytPlayers.forEach(function(p) {
      try {
        if (masterMuted) p.mute && p.mute();
        else if (!p.__baseMuted) p.unMute && p.unMute();
      } catch {}
    });
    tiktokIframes.forEach(function(item) {
      try {
        const shouldMute = masterMuted || Boolean(item.baseMuted);
        item.iframe && item.iframe.contentWindow && item.iframe.contentWindow.postMessage(
          { type: shouldMute ? 'mute' : 'unMute', 'x-tiktok-player': true },
          '*'
        );
      } catch {}
    });
  }

  function notifyLastSlideVideoEnded() {
    if (idx !== COURSE.slides.length - 1 || showSummary) return;
    if (lastSlideEnteredAt > 0 && Date.now() - lastSlideEnteredAt < 2000) return;
    const dockNext = document.getElementById('dockNextBtn');
    const nextBtn = document.getElementById('nextBtn');
    const finishBtn = dockNext || nextBtn;
    if (finishBtn) {
      finishBtn.classList.add('btn-lanjut-pulse');
    }
  }

  function persistResumeState() {
    window.ArtikulasiLMS && window.ArtikulasiLMS.saveSuspendData({
      idx: idx,
      vars: runtimeVars,
      states: elementStates,
      quizResults: quizResults,
      pollVoted: pollVoted,
      pollVotes: pollVotes
    });
  }

  function interpolateVars(str) {
    return String(str || '')
      .replace(/\\{\\{\\s*([a-zA-Z0-9_]+)\\s*\\}\\}/g, function(_, key) {
        return runtimeVars[key] !== undefined ? String(runtimeVars[key]) : '{{' + key + '}}';
      })
      .replace(/%([a-zA-Z0-9_]+)%/g, function(_, key) {
        return runtimeVars[key] !== undefined ? String(runtimeVars[key]) : '%' + key + '%';
      });
  }

  function evalCondition(cond) {
    if (!cond) return true;
    const varKey = cond.variableName || cond.variable;
    if (!varKey) return true;
    const rawCur = runtimeVars[varKey];
    const target = cond.value;
    const nCur = Number(rawCur);
    const nTar = Number(target);
    const bothNum = !Number.isNaN(nCur) && !Number.isNaN(nTar) && rawCur !== '' && target !== '';
    switch (cond.operator) {
      case '==':
      case 'eq': return String(rawCur) === String(target);
      case '!=':
      case 'neq': return String(rawCur) !== String(target);
      case '>':
      case 'gt': return bothNum ? nCur > nTar : String(rawCur) > String(target);
      case '>=':
      case 'gte': return bothNum ? nCur >= nTar : String(rawCur) >= String(target);
      case '<':
      case 'lt': return bothNum ? nCur < nTar : String(rawCur) < String(target);
      case '<=':
      case 'lte': return bothNum ? nCur <= nTar : String(rawCur) <= String(target);
      case 'contains': return String(rawCur || '').toLowerCase().indexOf(String(target || '').toLowerCase()) >= 0;
      default: return true;
    }
  }

  function executeTriggers(trgs) {
    let changed = false;
    (trgs || []).forEach(function(t) {
      if (!evalCondition(t.condition)) return;
      if (t.action === 'play-sfx') {
        playSfx(t.sfxId || t.targetId, t.sfxVolume);
        return;
      }
      if (t.sfxId) {
        playSfx(t.sfxId, t.sfxVolume);
      }
      if (t.action === 'set-variable' && t.variableName) {
        const cur = Number(runtimeVars[t.variableName] || 0);
        const val = t.variableValue;
        const op = t.variableOperator || 'set';
        if (op === 'add') runtimeVars[t.variableName] = cur + Number(val || 0);
        else if (op === 'subtract') runtimeVars[t.variableName] = cur - Number(val || 0);
        else if (op === 'toggle') runtimeVars[t.variableName] = !Boolean(runtimeVars[t.variableName]);
        else runtimeVars[t.variableName] = (val === 'true' ? true : val === 'false' ? false : (!Number.isNaN(Number(val)) && val !== '' ? Number(val) : val));
        changed = true;
      } else if (t.action === 'change-state' && t.targetId && t.targetState) {
        elementStates[t.targetId] = t.targetState;
        changed = true;
      } else if (t.action === 'next-slide') {
        if (idx < COURSE.slides.length - 1) {
          idx++; activeOverlayId = null; showSummary = false; changed = true;
        } else {
          showFinalSummary();
          return;
        }
      } else if (t.action === 'prev-slide' && idx > 0) {
        idx--; activeOverlayId = null; showSummary = false; changed = true;
      } else if (t.action === 'jump-slide') {
        const target = COURSE.slides.findIndex(s => s.id === t.targetId);
        if (target >= 0) { idx = target; activeOverlayId = null; showSummary = false; changed = true; }
      } else if (t.action === 'jump-scene' && t.targetId) {
        const target = COURSE.slides.findIndex(s => s.sceneId === t.targetId);
        if (target >= 0) { idx = target; activeOverlayId = null; showSummary = false; changed = true; }
      } else if (t.action === 'show-layer' && t.targetId) {
        activeOverlayId = t.targetId; changed = true;
      } else if (t.action === 'hide-layer') {
        activeOverlayId = null; changed = true;
      } else if (t.action === 'complete-course') {
        showFinalSummary();
        return;
      }
    });
    if (changed) { persistResumeState(); render(); }
  }

  window.ArtikulasiLMS && window.ArtikulasiLMS.init();
  window.addEventListener('beforeunload', () => {
    if (
      !courseCompletedReported &&
      idx === COURSE.slides.length - 1 &&
      lastSlideEnteredAt > 0 &&
      Date.now() - lastSlideEnteredAt >= 5000
    ) {
      const summary = getCourseScoreSummary();
      if (summary.totalQuizzes === 0 || summary.answeredCount >= summary.totalQuizzes) {
        courseCompletedReported = true;
        window.ArtikulasiLMS && window.ArtikulasiLMS.reportCompletion(
          summary.percentage,
          summary.passed,
          summary.totalQuizzes > 0
        );
      }
    }
    persistResumeState();
    window.ArtikulasiLMS && window.ArtikulasiLMS.finish();
  });

  function ensureYouTubeApi(cb) {
    if (window.YT && window.YT.Player) { cb(); return; }
    window.__ytReadyQueue = window.__ytReadyQueue || [];
    window.__ytReadyQueue.push(cb);
    if (!document.getElementById('yt-iframe-api')) {
      const s = document.createElement('script');
      s.id = 'yt-iframe-api';
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
      window.onYouTubeIframeAPIReady = function() {
        (window.__ytReadyQueue || []).forEach(fn => fn());
        window.__ytReadyQueue = [];
      };
    }
  }

  function scaleStage() {
    const outer = document.getElementById('stageOuter');
    const inner = document.getElementById('stage');
    if (!outer || !inner) return;
    if (CHROMELESS) {
      const scale = Math.max(0.2, Math.min(window.innerWidth / 960, window.innerHeight / 540));
      outer.style.width = Math.round(960 * scale) + 'px';
      outer.style.height = Math.round(540 * scale) + 'px';
      inner.style.transform = 'scale(' + scale + ')';
    } else {
      const maxW = Math.min(960, Math.max(320, outer.parentElement.clientWidth - 40));
      const maxH = Math.max(200, outer.parentElement.clientHeight - 80);
      const scale = Math.min(maxW / 960, maxH / 540);
      outer.style.width = Math.round(960 * scale) + 'px';
      outer.style.height = Math.round(540 * scale) + 'px';
      inner.style.transform = 'scale(' + scale + ')';
    }
  }
  window.addEventListener('resize', scaleStage);

  function calcTotalScore() {
    const graded = COURSE.slides.filter(s => s.quiz && s.quiz.quizType !== 'poll');
    const maxPts = graded.reduce((a, s) => a + (s.quiz.points || 0), 0);
    const earned = graded.reduce((a, s) => a + (quizResults[s.id]?.earned || 0), 0);
    return maxPts > 0 ? Math.round((earned / maxPts) * 100) : 100;
  }

  function getCourseScoreSummary() {
    const gradedSlides = COURSE.slides.filter(s => s.quiz && s.quiz.quizType !== 'poll');
    const maxPoints = gradedSlides.reduce((a, s) => a + (s.quiz.points || 0), 0);
    const earnedPoints = gradedSlides.reduce((a, s) => a + (quizResults[s.id]?.earned || 0), 0);
    const answeredCount = gradedSlides.filter(s => Boolean(quizResults[s.id])).length;
    const percentage = maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 100;
    const passingScore = (COURSE.settings && COURSE.settings.passingScore) || 70;
    const passed = gradedSlides.length === 0 ? true : percentage >= passingScore;
    const visitedCount = Object.keys(visitedSlideIds).length;
    return {
      gradedSlides: gradedSlides,
      maxPoints: maxPoints,
      earnedPoints: earnedPoints,
      answeredCount: answeredCount,
      totalQuizzes: gradedSlides.length,
      percentage: percentage,
      passingScore: passingScore,
      passed: passed,
      visitedCount: visitedCount,
      totalSlides: COURSE.slides.length
    };
  }

  function restartCourse() {
    idx = 0;
    activeOverlayId = null;
    showSummary = false;
    courseCompletedReported = false;
    lastSlideEnteredAt = 0;
    lastAnimatedSlideKey = '';
    replayNonce++;
    Object.keys(visitedSlideIds).forEach(k => delete visitedSlideIds[k]);
    Object.keys(elementStates).forEach(k => delete elementStates[k]);
    Object.keys(quizResults).forEach(k => delete quizResults[k]);
    Object.keys(selectedOpts).forEach(k => delete selectedOpts[k]);
    Object.keys(ddPlacements).forEach(k => delete ddPlacements[k]);
    Object.keys(matchSelections).forEach(k => delete matchSelections[k]);
    Object.keys(seqOrders).forEach(k => delete seqOrders[k]);
    Object.keys(scaleValues).forEach(k => delete scaleValues[k]);
    Object.keys(textInputs).forEach(k => delete textInputs[k]);
    Object.keys(pollVotes).forEach(k => delete pollVotes[k]);
    Object.keys(pollVoted).forEach(k => delete pollVoted[k]);
    Object.keys(runtimeVars).forEach(k => delete runtimeVars[k]);
    Object.assign(runtimeVars, COURSE.variables || {});
    pickedDdId = null;
    window.ArtikulasiLMS && window.ArtikulasiLMS.clearSuspendData();
    render();
  }

  function showFinalSummary() {
    const summary = getCourseScoreSummary();
    courseCompletedReported = true;
    window.ArtikulasiLMS && window.ArtikulasiLMS.reportCompletion(
      summary.percentage,
      summary.passed,
      summary.totalQuizzes > 0
    );
    showSummary = true;
    activeOverlayId = null;
    persistResumeState();
    render();
  }

  function renderSummaryScreen(stage) {
    const summary = getCourseScoreSummary();
    const wrap = document.createElement('div');
    wrap.className = 'summary-backdrop trans-fade';
    wrap.id = 'scormSummaryScreen';

    const card = document.createElement('div');
    card.className = 'summary-card';

    const statusBadge = document.createElement('div');
    statusBadge.className = 'summary-badge ' + (summary.passed ? 'pass' : 'fail');
    statusBadge.textContent = summary.totalQuizzes === 0 ? 'SELESAI' : (summary.passed ? 'LULUS' : 'BELUM LULUS');
    card.appendChild(statusBadge);

    const heading = document.createElement('h2');
    heading.style.cssText = 'font-size:24px;font-weight:800;letter-spacing:-.02em;color:#0F172A;line-height:1.25';
    heading.textContent = summary.totalQuizzes === 0
      ? 'Modul Selesai!'
      : summary.passed
      ? 'Selamat, Anda Lulus Modul!'
      : 'Rekap Skor Kuis — Belum Mencapai KKM';
    card.appendChild(heading);

    const sub = document.createElement('p');
    sub.style.cssText = 'font-size:12.5px;color:#64748B;margin-top:-6px';
    sub.textContent = 'Hasil belajar Anda telah dilaporkan ke LMS (' + summary.visitedCount + '/' + summary.totalSlides + ' slide dikunjungi).';
    card.appendChild(sub);

    const metrics = document.createElement('div');
    metrics.className = 'summary-metrics';
    const items = [
      { lbl: 'Total Nilai', val: summary.percentage + '%', col: summary.passed ? '#047857' : '#B45309' },
      { lbl: 'Total Poin', val: summary.earnedPoints + '/' + summary.maxPoints, col: '#0F172A' },
      { lbl: 'KKM Lulus', val: summary.passingScore + '%', col: '#334155' },
      { lbl: summary.totalQuizzes > 0 ? 'Kuis Terjawab' : 'Slide Dibaca', val: summary.totalQuizzes > 0 ? (summary.answeredCount + '/' + summary.totalQuizzes) : (summary.visitedCount + '/' + summary.totalSlides), col: '${accent}' }
    ];
    items.forEach(function(it) {
      const m = document.createElement('div');
      m.className = 'summary-metric';
      const l = document.createElement('div');
      l.className = 'summary-metric-lbl';
      l.textContent = it.lbl;
      const v = document.createElement('div');
      v.className = 'summary-metric-val';
      v.style.color = it.col;
      v.textContent = it.val;
      m.appendChild(l);
      m.appendChild(v);
      metrics.appendChild(m);
    });
    card.appendChild(metrics);

    if (summary.gradedSlides.length > 0) {
      const list = document.createElement('div');
      list.className = 'summary-list';
      summary.gradedSlides.forEach(function(qs, i) {
        const res = quizResults[qs.id];
        const maxPts = qs.quiz.points || 0;
        const row = document.createElement('div');
        row.className = 'summary-row';
        const left = document.createElement('div');
        left.style.cssText = 'min-width:0;flex:1';
        const qTitle = document.createElement('div');
        qTitle.style.cssText = 'font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
        qTitle.textContent = (i + 1) + '. ' + (qs.quiz.question || qs.title);
        const qSub = document.createElement('div');
        qSub.style.cssText = 'font-size:11px;color:#64748B';
        qSub.textContent = 'Slide ' + qs.numberLabel + ' · ' + (res ? (res.ok ? 'Benar' : 'Kurang Tepat') : 'Belum dikerjakan');
        left.appendChild(qTitle);
        left.appendChild(qSub);
        const pts = document.createElement('span');
        pts.style.cssText = 'flex-shrink:0;padding:3px 8px;border-radius:8px;font-size:11px;font-weight:800;font-variant-numeric:tabular-nums;' + (!res ? 'background:#E2E8F0;color:#475569' : res.ok ? 'background:#D1FAE5;color:#065F46' : 'background:#FFE4E6;color:#BE123C');
        pts.textContent = (res ? res.earned : 0) + '/' + maxPts + ' poin';
        row.appendChild(left);
        row.appendChild(pts);
        list.appendChild(row);
      });
      card.appendChild(list);
    }

    const actions = document.createElement('div');
    actions.className = 'summary-actions';
    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'btn';
    backBtn.textContent = 'Kembali ke Slide';
    backBtn.onclick = function() { showSummary = false; render(); };

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.id = 'scormRestartCourseBtn';
    retryBtn.className = 'btn btn-primary';
    retryBtn.textContent = 'Ulangi Kursus';
    retryBtn.onclick = restartCourse;

    actions.appendChild(backBtn);
    actions.appendChild(retryBtn);
    card.appendChild(actions);
    wrap.appendChild(card);
    stage.appendChild(wrap);
  }

  function parseVideo(src) {
    if (!src || src.startsWith('data:') || src.startsWith('blob:') || src.startsWith('/')) return { type: 'direct', src };
    try {
      const u = new URL(src);
      const h = u.hostname.replace(/^www\\./, '').toLowerCase();
      if (h === 'youtube.com' || h === 'm.youtube.com' || h === 'youtube-nocookie.com') {
        const v = u.searchParams.get('v') || (u.pathname.match(/^\\/(?:embed|shorts|live)\\/([\\w-]{6,20})/) || [])[1];
        if (v) return { type: 'youtube', id: v };
      }
      if (h === 'youtu.be') {
        const m = u.pathname.match(/^\\/([\\w-]{6,20})/);
        if (m) return { type: 'youtube', id: m[1] };
      }
      if (h === 'tiktok.com' || h === 'm.tiktok.com' || h.endsWith('.tiktok.com')) {
        const tm = u.pathname.match(/\\/(?:video|photo|embed\\/v2|player\\/v1)\\/(\\d{8,25})/);
        if (tm) return { type: 'tiktok', id: tm[1] };
      }
      if (h === 'drive.google.com') {
        const id = (u.pathname.match(/\\/file\\/d\\/([a-zA-Z0-9_-]{10,})/) || [])[1] || u.searchParams.get('id');
        if (id) return { type: 'gdrive', embedUrl: 'https://drive.google.com/file/d/' + id + '/preview?autoplay=1' };
      }
      if (h === 'vimeo.com' || h === 'player.vimeo.com') {
        const m = u.pathname.match(/\\/(?:video\\/)?(\\d{5,15})/);
        if (m) return { type: 'vimeo', embedUrl: 'https://player.vimeo.com/video/' + m[1] + '?autoplay=1&controls=0' };
      }
    } catch {}
    return { type: 'direct', src };
  }

  let bgMusicAudio = null;
  let bgMusicSrc = '';
  let bgMusicMeta = null;
  let bgFadeToken = 0;

  function fadeAudioTo(audioEl, targetVol, durationMs, onDone) {
    if (!audioEl) { if (onDone) onDone(); return; }
    const token = ++bgFadeToken;
    const clamped = Math.max(0, Math.min(1, Number.isFinite(targetVol) ? targetVol : 0));
    const startVol = Number.isFinite(audioEl.volume) ? audioEl.volume : 0;
    if (Math.abs(startVol - clamped) < 0.01 || durationMs <= 16) {
      audioEl.volume = clamped;
      if (onDone) onDone();
      return;
    }
    const t0 = performance.now();
    function step(now) {
      if (token !== bgFadeToken) return;
      const p = Math.min(1, (now - t0) / durationMs);
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      audioEl.volume = Math.max(0, Math.min(1, startVol + (clamped - startVol) * eased));
      if (p < 1) requestAnimationFrame(step);
      else {
        audioEl.volume = clamped;
        if (onDone) onDone();
      }
    }
    requestAnimationFrame(step);
  }

  function slideHasUnmutedVideo(slide) {
    const base = (slide.layers || []).find(l => l.kind === 'base') || (slide.layers || [])[0];
    if (!base || !base.elements) return false;
    return base.elements.some(el => el.type === 'video' && !el.hidden && el.src && !el.videoMuted);
  }

  function syncBackgroundMusic(slide) {
    if (slide.muteGlobalMusic || slideHasUnmutedVideo(slide)) {
      if (bgMusicAudio && !bgMusicAudio.paused) {
        const ref = bgMusicAudio;
        fadeAudioTo(ref, 0, 360, () => { try { ref.pause(); } catch {} });
      }
      return;
    }

    const activeScene = (COURSE.scenes || []).find(sc => sc.id === slide.sceneId);
    const chosen = (slide.backgroundMusic && slide.backgroundMusic.src)
      ? slide.backgroundMusic
      : (activeScene && activeScene.audio && activeScene.audio.src)
      ? activeScene.audio
      : (COURSE.backgroundMusic && COURSE.backgroundMusic.src ? COURSE.backgroundMusic : null);

    if (!chosen || !chosen.src || chosen.muted) {
      if (bgMusicAudio && !bgMusicAudio.paused) {
        const ref = bgMusicAudio;
        fadeAudioTo(ref, 0, 360, () => { try { ref.pause(); } catch {} });
      }
      bgMusicSrc = '';
      bgMusicMeta = null;
      return;
    }

    const hasSlideNarration = Boolean(slide.audio && slide.audio.src && !slide.audio.muted);
    const rawVol = typeof chosen.volume === 'number' ? Math.max(0, Math.min(1, chosen.volume)) : 0.25;
    const duckFactor = hasSlideNarration && chosen.duckOnNarration !== false ? 0.3 : 1;
    const targetVol = Math.max(0, Math.min(1, rawVol * duckFactor));

    if (!bgMusicAudio) {
      bgMusicAudio = new Audio();
      window.__artikulasiBgMusic = bgMusicAudio;
    }

    const startTrackWithFade = () => {
      bgMusicSrc = chosen.src;
      bgMusicMeta = chosen;
      bgMusicAudio.src = chosen.src;
      bgMusicAudio.loop = chosen.loop !== false;
      bgMusicAudio.muted = masterMuted;
      bgMusicAudio.volume = 0;
      if (chosen.autostart !== false) {
        bgMusicAudio.play().then(() => {
          fadeAudioTo(bgMusicAudio, targetVol, 420);
        }).catch(() => {
          const unlockBg = () => {
            if (bgMusicAudio && bgMusicSrc === chosen.src) {
              bgMusicAudio.muted = masterMuted;
              bgMusicAudio.volume = 0;
              bgMusicAudio.play().then(() => fadeAudioTo(bgMusicAudio, targetVol, 420)).catch(() => {});
            }
            window.removeEventListener('pointerdown', unlockBg, true);
            window.removeEventListener('keydown', unlockBg, true);
          };
          window.addEventListener('pointerdown', unlockBg, true);
          window.addEventListener('keydown', unlockBg, true);
        });
      }
    };

    if (bgMusicSrc !== chosen.src) {
      if (!bgMusicAudio.paused && bgMusicSrc) {
        fadeAudioTo(bgMusicAudio, 0, 260, () => {
          try { bgMusicAudio.pause(); } catch {}
          startTrackWithFade();
        });
      } else {
        startTrackWithFade();
      }
    } else {
      bgMusicAudio.loop = chosen.loop !== false;
      bgMusicAudio.muted = masterMuted;
      if (bgMusicAudio.paused && chosen.autostart !== false) {
        bgMusicAudio.volume = 0;
        bgMusicAudio.play().then(() => fadeAudioTo(bgMusicAudio, targetVol, 380)).catch(() => {});
      } else {
        fadeAudioTo(bgMusicAudio, targetVol, 320);
      }
    }
  }

  function cleanupMedia() {
    if (window.__artikulasiAudioTimers) window.__artikulasiAudioTimers.forEach(t => clearTimeout(t));
    if (window.__artikulasiAnimTimers) window.__artikulasiAnimTimers.forEach(t => clearTimeout(t));
    if (window.__artikulasiAudioObjs) window.__artikulasiAudioObjs.forEach(a => { try { a.pause(); } catch {} });
    ytPlayers.forEach(p => { try { p.destroy(); } catch {} });
    ytPlayers = [];
    tiktokIframes = [];
    window.__artikulasiAudioTimers = [];
    window.__artikulasiAnimTimers = [];
    window.__artikulasiAudioObjs = [];
    window.__artikulasiVideoEls = [];
  }

  const FORWARD_NAV_TRIGGER_ACTIONS = { 'next-slide': 1, 'jump-slide': 1, 'jump-scene': 1, 'complete-course': 1 };
  function shouldShowChromelessDock(slide) {
    if (!slide || COURSE.slides.length === 0) return false;
    const mode = (COURSE.settings && COURSE.settings.bottomNavDockMode) || 'smart';
    if (mode === 'hidden') return false;
    if (mode === 'always') return true;
    if (slide.quiz) return false;
    const activeIds = {};
    (slide.layers || []).forEach((ly) => {
      (ly.elements || []).forEach((el) => {
        if (!el.hidden && el.initialState !== 'hidden' && el.initialState !== 'disabled') {
          activeIds[el.id] = 1;
        }
      });
    });
    const hasNav = (slide.triggers || []).some((t) => {
      if (!FORWARD_NAV_TRIGGER_ACTIONS[t.action]) return false;
      if (t.event === 'timeline-end' || t.event === 'timeline-start') return true;
      return Boolean(t.sourceElementId && activeIds[t.sourceElementId]);
    });
    return !hasNav;
  }

  function isSafeImgSrc(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (/^(?:javascript|vbscript):/i.test(trimmed)) return '';
    return trimmed;
  }

  function render() {
    syncMuteUiAndMedia();
    const stage = document.getElementById('stage');
    if (showSummary) {
      cleanupMedia();
      const dock = document.getElementById('chromelessDock');
      if (dock) dock.style.display = 'none';
      const pb = document.getElementById('progressBar');
      if (pb) pb.style.width = '100%';
      const sl = document.getElementById('scoreLabel');
      const sum = getCourseScoreSummary();
      if (sl) sl.textContent = (sum.passed ? 'LULUS' : 'BELUM LULUS') + ' · Skor Akhir ' + sum.percentage + '%';
      stage.innerHTML = '';
      stage.style.background = '#0F172A';
      renderSummaryScreen(stage);
      scaleStage();
      return;
    }

    const slide = COURSE.slides[idx];
    if (!slide) return;
    visitedSlideIds[slide.id] = true;
    const isLastSlide = idx === COURSE.slides.length - 1;
    lastSlideEnteredAt = isLastSlide ? Date.now() : 0;
    const pct = Math.round(((idx + 1) / COURSE.slides.length) * 100);
    // Never mark course completed merely upon entering the last slide (prevents LMS auto-closing video slides after 1s)
    window.ArtikulasiLMS && window.ArtikulasiLMS.setProgress(slide.numberLabel, pct, false);
    const pb = document.getElementById('progressBar');
    if (pb) pb.style.width = pct + '%';

    if (CHROMELESS) {
      const dock = document.getElementById('chromelessDock');
      const showDock = shouldShowChromelessDock(slide);
      if (dock) {
        dock.style.display = showDock ? 'flex' : 'none';
        if (showDock) {
          const dm = document.getElementById('dockMeta');
          const dp = document.getElementById('dockPrevBtn');
          const dn = document.getElementById('dockNextBtn');
          if (dm) dm.textContent = 'Slide ' + (idx + 1) + '/' + COURSE.slides.length + ' · ' + pct + '%';
          if (dp) dp.disabled = idx === 0;
          if (dn) {
            dn.classList.remove('btn-lanjut-pulse');
            dn.textContent = isLastSlide ? 'Selesai ✓' : 'Next ›';
          }
        }
      }
    } else {
      const sm = document.getElementById('slideMeta');
      const sl = document.getElementById('scoreLabel');
      const prevBtn = document.getElementById('prevBtn');
      const nextBtn = document.getElementById('nextBtn');
      if (sm) sm.textContent = slide.numberLabel + ' · ' + slide.title;
      if (sl) sl.textContent = 'Progres ' + pct + '% · Skor ' + calcTotalScore() + '%';
      if (prevBtn) prevBtn.disabled = idx === 0;
      if (nextBtn) {
        nextBtn.classList.remove('btn-lanjut-pulse');
        nextBtn.textContent = isLastSlide ? 'Selesaikan Modul ✓' : 'Selanjutnya →';
      }

      const sb = document.getElementById('sidebar');
      if (sb) {
        sb.innerHTML = '';
        COURSE.slides.forEach((s, i) => {
          const b = document.createElement('button');
          b.className = 'nav-item' + (i === idx ? ' active' : '');
          b.textContent = s.numberLabel + ' ' + s.title;
          b.onclick = () => { idx = i; activeOverlayId = null; showSummary = false; render(); };
          sb.appendChild(b);
        });
      }
    }

    const slideAnimKey = slide.id + ':' + replayNonce;
    const isFreshSlideEnter = slideAnimKey !== lastAnimatedSlideKey;
    lastAnimatedSlideKey = slideAnimKey;

    stage.innerHTML = '';
    stage.style.background = '#000000';
    const scene = document.createElement('div');
    scene.id = 'slideScene';
    scene.className = 'slide-scene' + (isFreshSlideEnter && slide.transition && slide.transition !== 'none' ? ' trans-' + slide.transition : '');
    scene.style.background = slide.backgroundGradient || slide.backgroundColor || '#FFFFFF';
    stage.appendChild(scene);

    const sm = COURSE.slideMaster;
    const masterActive = Boolean(sm && sm.enabled && !slide.excludeFromMaster && !(sm.hideOnFirstSlide && idx === 0));
    const resolvedBgImg = isSafeImgSrc(slide.backgroundImage || (masterActive ? sm.backgroundImage : ''));
    if (resolvedBgImg) {
      const bgImg = document.createElement('img');
      bgImg.src = resolvedBgImg;
      bgImg.alt = '';
      bgImg.setAttribute('aria-hidden', 'true');
      bgImg.referrerPolicy = 'no-referrer';
      bgImg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:0;';
      scene.appendChild(bgImg);
    }

    const overlayOp = Number(slide.backgroundOverlayOpacity || 0);
    if (overlayOp > 0) {
      const ovDiv = document.createElement('div');
      ovDiv.setAttribute('aria-hidden', 'true');
      ovDiv.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:0;background-color:' + (slide.backgroundOverlayColor || '#0F172A') + ';opacity:' + Math.max(0, Math.min(0.85, overlayOp)) + ';';
      scene.appendChild(ovDiv);
    }

    if (slide._exportedPatternCss && slide._exportedPatternCss.backgroundImage) {
      const patLayer = document.createElement('div');
      patLayer.className = 'stage-pattern';
      patLayer.style.backgroundImage = slide._exportedPatternCss.backgroundImage;
      if (slide._exportedPatternCss.backgroundSize) {
        patLayer.style.backgroundSize = slide._exportedPatternCss.backgroundSize;
      }
      scene.appendChild(patLayer);
    }
    if (slide._exportedDecorUri) {
      const decorImg = document.createElement('img');
      decorImg.src = slide._exportedDecorUri;
      decorImg.alt = '';
      decorImg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:0;';
      scene.appendChild(decorImg);
    }
    if (masterActive) {
      const mWrap = document.createElement('div');
      mWrap.setAttribute('aria-hidden', 'true');
      mWrap.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1;';
      const isDarkMaster = Boolean(slide._isDarkSlide);
      const masterFg = sm.textColor || (isDarkMaster ? 'rgba(241,245,249,0.78)' : 'rgba(51,65,85,0.78)');
      if (sm.headerBarEnabled) {
        const hb = document.createElement('div');
        const hbBg = sm.headerBgColor || (isDarkMaster ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)');
        const hbBorder = isDarkMaster ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
        hb.style.cssText = 'position:absolute;top:0;left:0;right:0;height:56px;background:' + hbBg + ';border-bottom:1px solid ' + hbBorder + ';';
        mWrap.appendChild(hb);
      }
      if (sm.accentBarPosition && sm.accentBarPosition !== 'none') {
        const ab = document.createElement('div');
        ab.style.cssText = 'position:absolute;left:0;right:0;height:6px;' + (sm.accentBarPosition === 'top' ? 'top:0;' : 'bottom:0;') + 'background:' + (sm.accentBarColor || '#0078B8') + ';';
        mWrap.appendChild(ab);
      }
      const safeMasterLogo = isSafeImgSrc(sm.logoSrc || sm.logoDataUrl);
      if (safeMasterLogo) {
        const lImg = document.createElement('img');
        lImg.src = safeMasterLogo;
        lImg.alt = '';
        const hasCustomLogo =
          typeof sm.logoX === 'number' &&
          typeof sm.logoY === 'number' &&
          typeof sm.logoWidth === 'number' &&
          typeof sm.logoHeight === 'number';
        if (hasCustomLogo) {
          const lx = Math.max(0, Math.min(960 - 24, Math.round(sm.logoX)));
          const ly = Math.max(0, Math.min(540 - 16, Math.round(sm.logoY)));
          const lw = Math.max(24, Math.min(768, Math.round(sm.logoWidth)));
          const lh = Math.max(16, Math.min(378, Math.round(sm.logoHeight)));
          lImg.style.cssText = 'position:absolute;left:' + lx + 'px;top:' + ly + 'px;width:' + lw + 'px;height:' + lh + 'px;object-fit:contain;opacity:0.95;';
        } else {
          const pos = sm.logoPosition === 'top-left'
            ? 'top:16px;left:20px;'
            : sm.logoPosition === 'bottom-left'
            ? 'bottom:20px;left:20px;'
            : sm.logoPosition === 'bottom-right'
            ? 'bottom:20px;right:20px;'
            : 'top:16px;right:20px;';
          const lh = Math.max(20, Math.min(180, Number(sm.logoHeight || sm.logoHeightPx || 32)));
          lImg.style.cssText = 'position:absolute;' + pos + 'height:' + lh + 'px;max-width:220px;width:auto;object-fit:contain;opacity:0.95;';
        }
        mWrap.appendChild(lImg);
      }
      if (sm.brandName) {
        const bn = document.createElement('div');
        bn.style.cssText = 'position:absolute;top:16px;' + (sm.logoPosition === 'top-left' ? 'right:20px;' : 'left:20px;') + 'font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:' + masterFg + ';' + (sm._exportedHeadingFontCss ? 'font-family:' + sm._exportedHeadingFontCss + ';' : '');
        bn.textContent = sm.brandName;
        mWrap.appendChild(bn);
      }
      if (sm.footerText || sm.showSlideNumber) {
        const ft = document.createElement('div');
        ft.style.cssText = 'position:absolute;bottom:10px;left:20px;right:20px;display:flex;align-items:center;justify-content:space-between;font-size:11px;font-weight:600;color:' + masterFg + ';' + (sm._exportedBodyFontCss ? 'font-family:' + sm._exportedBodyFontCss + ';' : '');
        const fL = document.createElement('span');
        fL.textContent = sm.footerText || '';
        ft.appendChild(fL);
        if (sm.showSlideNumber) {
          const fR = document.createElement('span');
          fR.textContent = (idx + 1) + ' / ' + COURSE.slides.length;
          ft.appendChild(fR);
        }
        mWrap.appendChild(ft);
      }
      scene.appendChild(mWrap);
    }

    cleanupMedia();
    syncBackgroundMusic(slide);

    if (slide.audio && slide.audio.src && slide.audio.autostart !== false && !slide.audio.muted) {
      const sa = new Audio(slide.audio.src);
      const baseVol = typeof slide.audio.volume === 'number' ? Math.max(0, Math.min(1, slide.audio.volume)) : 0.85;
      sa.__baseVol = baseVol;
      sa.volume = baseVol;
      sa.muted = masterMuted;
      sa.loop = Boolean(slide.audio.loop);
      window.__artikulasiAudioObjs.push(sa);
      const delayMs = Math.max(0, Math.round((slide.audio.startTime || 0) * 1000));
      const tid = setTimeout(() => { sa.play().catch(() => {}); }, delayMs);
      window.__artikulasiAudioTimers.push(tid);
    }

    if (isFreshSlideEnter && Array.isArray(slide.sfxCues)) {
      slide.sfxCues.forEach(function(cue) {
        const ms = Math.max(0, Math.round((Number(cue.timeSec) || 0) * 1000));
        const sfxTid = setTimeout(function() { playSfx(cue.sfxId, cue.volume); }, ms);
        window.__artikulasiAudioTimers.push(sfxTid);
      });
    }

    const base = slide.layers.find(l => l.kind === 'base') || slide.layers[0];
    if (base) renderElements(scene, base.elements || [], slide, isFreshSlideEnter);

    if (slide.quiz) renderQuiz(scene, slide);

    if (activeOverlayId) {
      const ov = slide.layers.find(l => l.id === activeOverlayId);
      if (ov) {
        const mask = document.createElement('div');
        mask.className = ov.transitionIn && ov.transitionIn !== 'none' ? 'trans-' + ov.transitionIn : 'trans-fade';
        const isLightbox = ov.templateType === 'lightbox-media' || Boolean(ov.lightboxConfig);
        const isGlass = ov.templateType === 'glass-card';
        const bgMask = isLightbox
          ? 'rgba(15,23,42,.78)'
          : isGlass
          ? 'rgba(15,23,42,.16)'
          : ov.dimBaseLayer === false
          ? 'transparent'
          : 'rgba(15,23,42,.48)';
        const blurCss = ov.backdropBlurPx ? 'backdrop-filter:blur(' + ov.backdropBlurPx + 'px);-webkit-backdrop-filter:blur(' + ov.backdropBlurPx + 'px);' : '';
        mask.style.cssText = 'position:absolute;inset:0;background:' + bgMask + ';' + blurCss + 'z-index:20;';
        if (ov.closeOnOutsideClick !== false) {
          mask.onclick = (ev) => {
            if (ev.target === mask) { activeOverlayId = null; render(); }
          };
        }
        renderElements(mask, ov.elements || [], slide, true);

        // Built-in Kartu Bertahap (Mini Carousel) Runtime
        if (ov.carouselConfig && Array.isArray(ov.carouselConfig.steps) && ov.carouselConfig.steps.length > 0) {
          let curStep = 0;
          const cfg = ov.carouselConfig;
          const accent = cfg.accentColor || '#2563EB';
          const wrap = document.createElement('div');
          wrap.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;pointer-events:none;';
          const card = document.createElement('div');
          card.style.cssText = 'pointer-events:auto;width:620px;max-width:94%;border-radius:16px;background:#fff;border:1px solid rgba(226,232,240,.9);box-shadow:0 24px 60px rgba(15,23,42,.34);overflow:hidden;color:#0F172A;font-family:Inter,system-ui,sans-serif;';
          card.onclick = (e) => e.stopPropagation();

          const renderCarousel = () => {
            const st = cfg.steps[curStep] || cfg.steps[0];
            const total = cfg.steps.length;
            const pct = Math.round(((curStep + 1) / total) * 100);
            card.innerHTML = '';

            const hdr = document.createElement('div');
            hdr.style.cssText = 'padding:18px 22px 10px;display:flex;align-items:center;justify-content:space-between;gap:10px;';
            const hdrL = document.createElement('div');
            hdrL.style.cssText = 'display:flex;align-items:center;gap:10px;min-width:0;';
            const pill = document.createElement('span');
            pill.textContent = 'Langkah ' + (curStep + 1) + ' dari ' + total;
            pill.style.cssText = 'padding:4px 10px;border-radius:999px;background:#EFF6FF;color:' + accent + ';font-size:11px;font-weight:700;white-space:nowrap;';
            const ttl = document.createElement('div');
            ttl.textContent = cfg.title || 'Kartu Bertahap';
            ttl.style.cssText = 'font-size:15px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
            hdrL.appendChild(pill);
            hdrL.appendChild(ttl);
            const xBtn = document.createElement('button');
            xBtn.textContent = '✕';
            xBtn.style.cssText = 'width:28px;height:28px;border:none;border-radius:999px;background:transparent;color:#64748B;cursor:pointer;font-size:14px;';
            xBtn.onclick = () => { activeOverlayId = null; render(); };
            hdr.appendChild(hdrL);
            hdr.appendChild(xBtn);
            card.appendChild(hdr);

            const barOuter = document.createElement('div');
            barOuter.style.cssText = 'margin:0 22px 14px;height:6px;border-radius:999px;background:#E2E8F0;overflow:hidden;';
            const barInner = document.createElement('div');
            barInner.style.cssText = 'height:100%;border-radius:999px;background:' + accent + ';width:' + pct + '%;transition:width .25s ease;';
            barOuter.appendChild(barInner);
            card.appendChild(barOuter);

            const body = document.createElement('div');
            body.style.cssText = 'padding:0 22px 18px;display:grid;grid-template-columns:180px 1fr;gap:18px;align-items:center;min-height:190px;';
            const mediaBox = document.createElement('div');
            mediaBox.style.cssText = 'height:176px;border-radius:12px;background:#EFF6FF;border:1px solid #DBEAFE;display:flex;align-items:center;justify-content:center;overflow:hidden;';
            const safeImg = isSafeImgSrc(st.imageSrc);
            if (safeImg) {
              const img = document.createElement('img');
              img.src = safeImg;
              img.alt = st.heading || '';
              img.style.cssText = 'width:100%;height:100%;object-fit:cover;';
              mediaBox.appendChild(img);
            } else {
              const numBadge = document.createElement('div');
              numBadge.textContent = String(curStep + 1);
              numBadge.style.cssText = 'width:64px;height:64px;border-radius:20px;background:' + accent + ';color:#fff;font-size:28px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 24px rgba(37,99,235,.28);';
              mediaBox.appendChild(numBadge);
            }
            const txtCol = document.createElement('div');
            txtCol.style.cssText = 'display:flex;flex-direction:column;gap:10px;';
            const h4 = document.createElement('div');
            h4.textContent = st.heading || '';
            h4.style.cssText = 'font-size:16px;font-weight:700;color:#0F172A;';
            const p = document.createElement('div');
            p.textContent = st.body || '';
            p.style.cssText = 'font-size:13px;line-height:1.55;color:#475569;white-space:pre-line;';
            txtCol.appendChild(h4);
            txtCol.appendChild(p);
            if (st.tip) {
              const tipBox = document.createElement('div');
              tipBox.textContent = '💡 Tips: ' + st.tip;
              tipBox.style.cssText = 'padding:9px 12px;border-radius:10px;background:#F8FAFC;border:1px solid #E2E8F0;font-size:12px;color:#334155;';
              txtCol.appendChild(tipBox);
            }
            body.appendChild(mediaBox);
            body.appendChild(txtCol);
            card.appendChild(body);

            const ftr = document.createElement('div');
            ftr.style.cssText = 'padding:12px 22px;border-top:1px solid #F1F5F9;background:#F8FAFC;display:flex;align-items:center;justify-content:space-between;';
            const prevB = document.createElement('button');
            prevB.textContent = '‹ Sebelumnya';
            prevB.disabled = curStep === 0;
            prevB.style.cssText = 'padding:7px 14px;border-radius:8px;border:1px solid #CBD5E1;background:#fff;color:#334155;font-size:12px;font-weight:600;cursor:pointer;opacity:' + (curStep === 0 ? '.4' : '1') + ';';
            prevB.onclick = () => { if (curStep > 0) { curStep--; renderCarousel(); } };

            const dots = document.createElement('div');
            dots.style.cssText = 'display:flex;align-items:center;gap:6px;';
            cfg.steps.forEach((_, di) => {
              const dot = document.createElement('button');
              dot.style.cssText = 'height:8px;border:none;border-radius:999px;cursor:pointer;transition:all .2s;width:' + (di === curStep ? '18px' : '8px') + ';background:' + (di === curStep ? accent : '#CBD5E1') + ';';
              dot.onclick = () => { curStep = di; renderCarousel(); };
              dots.appendChild(dot);
            });

            const nextB = document.createElement('button');
            const isLast = curStep === total - 1;
            nextB.textContent = isLast ? 'Selesai ✓' : 'Berikutnya ›';
            nextB.style.cssText = 'padding:7px 16px;border-radius:8px;border:none;background:' + accent + ';color:#fff;font-size:12px;font-weight:600;cursor:pointer;';
            nextB.onclick = () => {
              if (isLast) { activeOverlayId = null; render(); }
              else { curStep++; renderCarousel(); }
            };

            ftr.appendChild(prevB);
            ftr.appendChild(dots);
            ftr.appendChild(nextB);
            card.appendChild(ftr);
          };
          renderCarousel();
          wrap.appendChild(card);
          mask.appendChild(wrap);
        }

        // Built-in Lightbox Media (Zoom Penuh) Runtime
        if (ov.lightboxConfig) {
          const lb = ov.lightboxConfig;
          let lbZoom = 1;
          const wrap = document.createElement('div');
          wrap.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;gap:10px;pointer-events:none;';
          const bar = document.createElement('div');
          bar.style.cssText = 'pointer-events:auto;width:740px;max-width:94%;display:flex;align-items:center;justify-content:flex-end;gap:8px;';
          bar.onclick = (e) => e.stopPropagation();

          const mediaFrame = document.createElement('div');
          mediaFrame.style.cssText = 'pointer-events:auto;width:740px;max-width:94%;height:368px;border-radius:16px;background:rgba(2,6,23,.9);border:1px solid rgba(255,255,255,.22);box-shadow:0 28px 70px rgba(0,0,0,.55);overflow:hidden;display:flex;align-items:center;justify-content:center;';
          mediaFrame.onclick = (e) => e.stopPropagation();

          let zoomImg = null;
          const zoomLbl = document.createElement('span');
          zoomLbl.textContent = '100%';
          zoomLbl.style.cssText = 'color:#fff;font-size:11px;font-weight:700;font-family:monospace;padding:0 6px;';
          const applyLbZoom = (nextZ) => {
            lbZoom = Math.max(1, Math.min(2.5, Number(nextZ.toFixed(2))));
            zoomLbl.textContent = Math.round(lbZoom * 100) + '%';
            if (zoomImg) zoomImg.style.transform = 'scale(' + lbZoom + ')';
          };

          if (lb.mediaType === 'video' && lb.src) {
            const vid = document.createElement('video');
            vid.src = lb.src;
            vid.controls = true;
            vid.style.cssText = 'width:100%;height:100%;object-fit:contain;';
            mediaFrame.appendChild(vid);
          } else {
            const safeLbImg = isSafeImgSrc(lb.src);
            if (safeLbImg) {
              zoomImg = document.createElement('img');
              zoomImg.src = safeLbImg;
              zoomImg.alt = lb.caption || 'Lightbox Media';
              zoomImg.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;transition:transform .22s ease;cursor:zoom-in;';
              if (lb.allowZoom !== false) {
                zoomImg.onclick = () => applyLbZoom(lbZoom > 1 ? 1 : 1.75);
              }
              mediaFrame.appendChild(zoomImg);
            }
          }

          if (lb.allowZoom !== false && lb.mediaType !== 'video') {
            const zPill = document.createElement('div');
            zPill.style.cssText = 'display:flex;align-items:center;gap:4px;padding:4px 6px;border-radius:999px;background:rgba(15,23,42,.82);border:1px solid rgba(255,255,255,.22);';
            const zOut = document.createElement('button');
            zOut.textContent = '−';
            zOut.style.cssText = 'width:26px;height:26px;border:none;border-radius:999px;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;font-weight:700;';
            zOut.onclick = () => applyLbZoom(lbZoom - 0.25);
            const zIn = document.createElement('button');
            zIn.textContent = '+';
            zIn.style.cssText = 'width:26px;height:26px;border:none;border-radius:999px;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;font-weight:700;';
            zIn.onclick = () => applyLbZoom(lbZoom + 0.25);
            zPill.appendChild(zOut);
            zPill.appendChild(zoomLbl);
            zPill.appendChild(zIn);
            bar.appendChild(zPill);
          }

          const lbClose = document.createElement('button');
          lbClose.textContent = '✕';
          lbClose.style.cssText = 'width:34px;height:34px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(15,23,42,.88);color:#fff;cursor:pointer;font-size:14px;';
          lbClose.onclick = () => { activeOverlayId = null; render(); };
          bar.appendChild(lbClose);

          wrap.appendChild(bar);
          wrap.appendChild(mediaFrame);
          if (lb.caption) {
            const cap = document.createElement('div');
            cap.textContent = lb.caption;
            cap.style.cssText = 'pointer-events:auto;max-width:740px;padding:8px 16px;border-radius:12px;background:rgba(15,23,42,.78);border:1px solid rgba(255,255,255,.15);color:#F1F5F9;font-size:12px;text-align:center;';
            wrap.appendChild(cap);
          }
          mask.appendChild(wrap);
        }

        if (Array.isArray(ov.sfxCues)) {
          ov.sfxCues.forEach(function(cue) {
            const ms = Math.max(0, Math.round((Number(cue.timeSec) || 0) * 1000));
            const sfxTid = setTimeout(function() { playSfx(cue.sfxId, cue.volume); }, ms);
            window.__artikulasiAudioTimers.push(sfxTid);
          });
        }
        if (ov.showCloseButton !== false && !ov.carouselConfig && !ov.lightboxConfig) {
          const closeBtn = document.createElement('button');
          closeBtn.textContent = '✕ Tutup';
          closeBtn.className = 'btn';
          closeBtn.style.cssText = 'position:absolute;top:16px;right:16px;z-index:30';
          closeBtn.onclick = () => { activeOverlayId = null; render(); };
          mask.appendChild(closeBtn);
        }
        scene.appendChild(mask);
      }
    }
    if (isFreshSlideEnter && Array.isArray(slide.triggers) && slide.triggers.length > 0) {
      const startTrgs = slide.triggers.filter(t => t.event === 'timeline-start');
      if (startTrgs.length > 0) {
        const startTid = setTimeout(function() { executeTriggers(startTrgs); }, 30);
        window.__artikulasiAnimTimers.push(startTid);
      }
      const endTrgs = slide.triggers.filter(t => t.event === 'timeline-end');
      if (endTrgs.length > 0) {
        const slideDurMs = Math.max(500, Math.round((Number(slide.duration || slide.durationSec) || 30) * 1000));
        const endTid = setTimeout(function() { executeTriggers(endTrgs); }, slideDurMs);
        window.__artikulasiAnimTimers.push(endTid);
      }
    }
    scaleStage();
  }

  function wrapWithVideoCrop(container, el) {
    const t = Math.max(0, Math.min(45, Number(el.videoCropTop) || 0));
    const r = Math.max(0, Math.min(45, Number(el.videoCropRight) || 0));
    const b = Math.max(0, Math.min(45, Number(el.videoCropBottom) || 0));
    const l = Math.max(0, Math.min(45, Number(el.videoCropLeft) || 0));
    const outer = document.createElement('div');
    outer.className = 'vid-crop-outer';
    const inner = document.createElement('div');
    const visW = Math.max(10, 100 - l - r);
    const visH = Math.max(10, 100 - t - b);
    inner.style.cssText = 'position:absolute;width:' + ((100 / visW) * 100).toFixed(3) + '%;height:' + ((100 / visH) * 100).toFixed(3) + '%;left:' + (-(l / visW) * 100).toFixed(3) + '%;top:' + (-(t / visH) * 100).toFixed(3) + '%';
    outer.appendChild(inner);
    container.appendChild(outer);
    return inner;
  }

  function mountCustomYouTube(container, videoId, el) {
    const target = wrapWithVideoCrop(container, el);
    const wrap = document.createElement('div');
    wrap.className = 'yt-custom' + (el.videoAutoplay !== false ? ' yt-pending' : '');
    const crop = document.createElement('div');
    crop.className = 'yt-frame-crop';
    const holder = document.createElement('div');
    holder.style.cssText = 'width:100%;height:100%';
    crop.appendChild(holder);
    wrap.appendChild(crop);
    const shield = document.createElement('div');
    shield.className = 'vid-shield';
    wrap.appendChild(shield);
    target.appendChild(wrap);

    const revealTimer = setTimeout(function() { wrap.classList.remove('yt-pending'); }, 2400);

    ensureYouTubeApi(function() {
      const wantMuted = masterMuted || Boolean(el.videoMuted);
      const p = new window.YT.Player(holder, {
        videoId: videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: el.videoAutoplay !== false ? 1 : 0,
          mute: wantMuted ? 1 : 0,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          fs: 0,
          disablekb: 1,
          playsinline: 1,
          loop: el.videoLoop ? 1 : 0,
          playlist: el.videoLoop ? videoId : undefined,
          start: el.videoTrimStart > 0 ? Math.floor(el.videoTrimStart) : undefined,
          end: el.videoTrimEnd > 0 ? Math.ceil(el.videoTrimEnd) : undefined
        },
        events: {
          onReady: function(ev) {
            if (el.videoAutoplay !== false) {
              if (wantMuted) {
                ev.target.mute();
                ev.target.playVideo();
              } else {
                ev.target.unMute();
                ev.target.setVolume(100);
                ev.target.playVideo();
                setTimeout(function() {
                  try {
                    const st = ev.target.getPlayerState && ev.target.getPlayerState();
                    if (st !== 1 && st !== 3) {
                      ev.target.mute();
                      ev.target.playVideo();
                      const unlockYt = function() {
                        try {
                          ev.target.unMute();
                          ev.target.setVolume(100);
                          ev.target.playVideo();
                        } catch {}
                        window.removeEventListener('pointerdown', unlockYt, true);
                        window.removeEventListener('keydown', unlockYt, true);
                      };
                      window.addEventListener('pointerdown', unlockYt, true);
                      window.addEventListener('keydown', unlockYt, true);
                    }
                  } catch {}
                }, 900);
              }
            } else {
              clearTimeout(revealTimer);
              wrap.classList.remove('yt-pending');
            }
          },
          onStateChange: function(ev) {
            if (ev.data === 1) {
              clearTimeout(revealTimer);
              wrap.classList.remove('yt-pending');
            } else if (ev.data === 2 && el.videoAutoplay !== false) {
              try { ev.target.playVideo(); } catch {}
            } else if (ev.data === 0) {
              if (el.videoLoop) {
                try { ev.target.seekTo(0, true); ev.target.playVideo(); } catch {}
              } else {
                notifyLastSlideVideoEnded();
              }
            }
          }
        }
      });
      p.__baseMuted = Boolean(el.videoMuted);
      ytPlayers.push(p);
    });
  }

  function mountCustomTikTok(container, videoId, el) {
    const target = wrapWithVideoCrop(container, el);
    const wrap = document.createElement('div');
    wrap.className = 'tt-custom';
    const ifr = document.createElement('iframe');
    const q = new URLSearchParams({
      controls: '0',
      progress_bar: '0',
      play_button: '0',
      volume_control: '0',
      fullscreen_button: '0',
      timestamp: '0',
      music_info: '0',
      description: '0',
      rel: '0',
      native_context_menu: '0',
      closed_caption: '0',
      autoplay: el.videoAutoplay !== false ? '1' : '0',
      loop: el.videoLoop ? '1' : '0'
    });
    ifr.src = 'https://www.tiktok.com/player/v1/' + videoId + '?' + q.toString();
    ifr.allow = 'autoplay; encrypted-media; picture-in-picture';
    const revealTt = function() { wrap.classList.add('tt-ready'); };
    const onTtMsg = function(ev) {
      if (!ev.data || ev.data['x-tiktok-player'] !== true) return;
      if (ev.data.type === 'onStateChange' && (ev.data.value === 1 || ev.data.value === '1')) {
        revealTt();
      } else if (ev.data.type === 'onStateChange' && (ev.data.value === 0 || ev.data.value === '0') && !el.videoLoop) {
        notifyLastSlideVideoEnded();
      }
    };
    window.addEventListener('message', onTtMsg);
    tiktokIframes.push({ iframe: ifr, baseMuted: Boolean(el.videoMuted) });
    ifr.onload = function() {
      const send = function(type) {
        try { ifr.contentWindow && ifr.contentWindow.postMessage({ type: type, 'x-tiktok-player': true }, '*'); } catch {}
      };
      if (masterMuted || el.videoMuted) send('mute');
      else send('unMute');
      if (el.videoAutoplay !== false) send('play');
      setTimeout(revealTt, 2200);
      const unlockTt = function() {
        if (masterMuted || el.videoMuted) send('mute');
        else send('unMute');
        if (el.videoAutoplay !== false) send('play');
        window.removeEventListener('pointerdown', unlockTt, true);
        window.removeEventListener('keydown', unlockTt, true);
      };
      window.addEventListener('pointerdown', unlockTt, true);
      window.addEventListener('keydown', unlockTt, true);
    };
    wrap.appendChild(ifr);
    const shield = document.createElement('div');
    shield.className = 'vid-shield';
    wrap.appendChild(shield);
    target.appendChild(wrap);
  }

  function renderElements(parent, elements, slide, playMotion) {
    const shouldPlayMotion = playMotion !== false;
    const slideTotalSec = Number(slide.duration || slide.durationSec) || 30;
    elements.forEach(el => {
      if (el.hidden) return;
      if (el.type === 'audio' && el.src) {
        if (el.audioAutostart !== false && !el.audioMuted) {
          const a = new Audio(el.src);
          const baseVol = typeof el.audioVolume === 'number' ? Math.max(0, Math.min(1, el.audioVolume)) : 0.9;
          const trimStart = Math.max(0, Number(el.audioTrimStart) || 0);
          const rawDur = Math.max(0.5, Number(el.audioDurationSeconds || el.duration) || 5);
          const trimEnd = Math.min(rawDur, Math.max(trimStart + 0.3, Number(el.audioTrimEnd) || rawDur));
          const clipDur = Math.max(0.3, Math.min(Number(el.duration) || rawDur, trimEnd - trimStart));
          a.preload = 'auto';
          a.__baseVol = baseVol;
          a.volume = baseVol;
          a.muted = masterMuted;
          a.loop = Boolean(el.audioLoop);
          window.__artikulasiAudioObjs.push(a);
          const delayMs = Math.max(0, Math.round((el.startTime || 0) * 1000));
          const startPlayback = function() {
            if (trimStart > 0 && Number.isFinite(a.duration) && a.duration > trimStart) {
              try { a.currentTime = trimStart; } catch (_) {}
            }
            a.play().catch(function() {
              const unlockObj = function() {
                a.play().catch(function() {});
                window.removeEventListener('pointerdown', unlockObj, true);
                window.removeEventListener('keydown', unlockObj, true);
              };
              window.addEventListener('pointerdown', unlockObj, true);
              window.addEventListener('keydown', unlockObj, true);
            });
            if (!el.audioLoop && clipDur > 0) {
              const stopTid = setTimeout(function() { a.pause(); }, Math.round(clipDur * 1000));
              window.__artikulasiAudioTimers.push(stopTid);
            }
          };
          const tid = setTimeout(startPlayback, delayMs);
          window.__artikulasiAudioTimers.push(tid);
        }
        return;
      }

      const curState = elementStates[el.id] || el.activeState || el.initialState || 'normal';
      if (curState === 'hidden') return;

      const animWrap = document.createElement('div');
      animWrap.className = 'el-anim-wrap';
      animWrap.setAttribute('data-el-id', el.id);
      animWrap.style.left = el.x + 'px';
      animWrap.style.top = el.y + 'px';
      animWrap.style.width = el.width + 'px';
      animWrap.style.height = el.height + 'px';
      if (el.type === 'marker') animWrap.style.zIndex = '5';

      const anim = el.animation || {};
      const startDelayMs = Math.max(anim.delayMs || 0, Math.round((el.startTime || 0) * 1000));
      if (shouldPlayMotion && el.soundEffect && el.soundEffect.sfxId && (el.soundEffect.trigger === 'on-appear' || el.soundEffect.trigger === 'both')) {
        const appearSfxTid = setTimeout(function() {
          playSfx(el.soundEffect.sfxId, el.soundEffect.volume);
        }, startDelayMs);
        window.__artikulasiAudioTimers.push(appearSfxTid);
      }
      if (shouldPlayMotion) {
        const entranceType = anim.entrance && anim.entrance !== 'none' ? anim.entrance : (startDelayMs > 0 ? 'fade' : '');
        if (entranceType) {
          animWrap.classList.add('anim-' + entranceType);
          animWrap.style.setProperty('--anim-dur', (anim.entrance && anim.entrance !== 'none' ? (anim.durationMs || 550) : 180) + 'ms');
          animWrap.style.setProperty('--anim-delay', startDelayMs + 'ms');
          animWrap.style.setProperty('--anim-ease', getEasingCss(anim.easing));
        }
        const exitType = anim.exit && anim.exit !== 'none' ? anim.exit : '';
        const durSec = Number(el.duration) || 0;
        const endSec = (startDelayMs / 1000) + durSec;
        const exitsBeforeSlideEnd = durSec > 0 && endSec < slideTotalSec - 0.25;
        if (durSec > 0 && (exitType || exitsBeforeSlideEnd)) {
          const endMs = startDelayMs + Math.round(durSec * 1000);
          if (exitType) {
            const exitDurMs = Math.max(150, anim.exitDurationMs || 420);
            const triggerExitMs = Math.max(startDelayMs + 150, endMs - exitDurMs);
            const exitTid = setTimeout(function() {
              if (entranceType) animWrap.classList.remove('anim-' + entranceType);
              animWrap.style.setProperty('--exit-dur', exitDurMs + 'ms');
              animWrap.style.setProperty('--exit-delay', '0ms');
              animWrap.classList.add('exit-' + exitType);
              const hideTid = setTimeout(function() { animWrap.style.visibility = 'hidden'; }, exitDurMs + 40);
              window.__artikulasiAnimTimers.push(hideTid);
            }, triggerExitMs);
            window.__artikulasiAnimTimers.push(exitTid);
          } else {
            const hideTid = setTimeout(function() {
              animWrap.style.visibility = 'hidden';
            }, Math.max(startDelayMs + 50, endMs));
            window.__artikulasiAnimTimers.push(hideTid);
          }
        }
      }

      const motionWrap = document.createElement('div');
      motionWrap.className = 'el-motion-wrap';
      if (el.motionPath && el.motionPath.type && el.motionPath.type !== 'none' && typeof motionWrap.animate === 'function') {
        const mp = el.motionPath;
        const frames = [];
        const samples = 24;
        const dx = Number(mp.dx) || 0;
        const dy = Number(mp.dy) || 0;
        const curve = Number(mp.curveHeight) || 70;
        for (let i = 0; i <= samples; i++) {
          const p = i / samples;
          let ox = dx * p;
          let oy = dy * p;
          if (mp.type === 'arc-up' || mp.type === 'arc-down') {
            const sign = mp.type === 'arc-up' ? -1 : 1;
            const cx = dx * 0.5;
            const cy = dy * 0.5 + sign * Math.abs(curve);
            const inv = 1 - p;
            ox = 2 * inv * p * cx + p * p * dx;
            oy = 2 * inv * p * cy + p * p * dy;
          } else if (mp.type === 'wave') {
            const amp = Math.abs(curve) || 44;
            const len = Math.hypot(dx, dy) || 1;
            const w = Math.sin(p * Math.PI * 2) * amp;
            ox = dx * p + (-dy / len) * w;
            oy = dy * p + (dx / len) * w;
          } else if (mp.type === 'circle') {
            const rx = Math.max(20, Math.abs(dx) * 0.5 || 60);
            const ry = Math.max(20, Math.abs(curve) || 50);
            const ang = p * Math.PI * 2;
            ox = rx - Math.cos(ang) * rx;
            oy = Math.sin(ang) * ry;
          }
          frames.push({ offset: p, transform: 'translate3d(' + ox.toFixed(1) + 'px,' + oy.toFixed(1) + 'px,0)' });
        }
        const mpDelay = Math.max(0, startDelayMs + (mp.delayMs || 0));
        motionWrap.animate(frames, {
          duration: Math.max(200, mp.durationMs || 1200),
          delay: mpDelay,
          easing: mp.easing || 'ease-in-out',
          iterations: mp.repeat ? Infinity : 1,
          direction: (mp.autoReverse || mp.type === 'bounce-back') ? 'alternate' : 'normal',
          fill: 'forwards',
        });
      }

      const poseWrap = document.createElement('div');
      poseWrap.className = 'el-pose-wrap';
      if (el.opacity !== undefined) poseWrap.style.opacity = String(el.opacity);
      const transforms = [];
      if (el.rotation) transforms.push('rotate(' + el.rotation + 'deg)');
      if (el.flipX) transforms.push('scaleX(-1)');
      if (el.flipY) transforms.push('scaleY(-1)');
      if (transforms.length > 0) poseWrap.style.transform = transforms.join(' ');

      const emphWrap = document.createElement('div');
      emphWrap.className = 'el-emph-wrap' + (anim.emphasis && anim.emphasis !== 'none' ? ' emph-' + anim.emphasis : '');

      const pressWrap = document.createElement('div');
      pressWrap.className = 'el-press-wrap';

      const d = document.createElement('div');
      const isTextBox = el.type === 'text' || el.type === 'heading' || el.type === 'callout';
      const isVectorShape = el.type === 'shape' && Boolean(el._exportedShapeSvg);
      const isIconShape = el.type === 'shape' && Boolean(el._exportedIconSvg);
      d.className = 'el rt-content' + (el.type === 'button' ? ' btn-push' : '');
      d.style.overflow = (isTextBox && el.textOverflowMode !== 'clip') || isVectorShape || isIconShape || el.type === 'marker' ? 'visible' : 'hidden';
      if (el.borderRadius && el.type !== 'marker') d.style.borderRadius = el.borderRadius + 'px';

      const stateColorOverride =
        (curState !== 'normal' && el.stateColors && el.stateColors[curState]) ||
        (el.states && el.states[curState] && el.states[curState].bgColor) ||
        null;

      if (!isVectorShape && !isIconShape && el.type !== 'image' && el.type !== 'video' && el.type !== 'hotspot' && el.type !== 'character' && el.type !== 'marker') {
        if (stateColorOverride) {
          d.style.background = stateColorOverride;
        } else if (el._exportedBgCss) {
          d.style.background = el._exportedBgCss;
        } else if (el.backgroundGradient || el.bgGradient) {
          d.style.background = el.backgroundGradient || el.bgGradient;
        } else if (el.bgColor) {
          d.style.background = el.bgColor;
        }
      }
      if (el._exportedShadowCss) d.style.boxShadow = el._exportedShadowCss;
      if (el._exportedFilterCss) d.style.filter = el._exportedFilterCss;
      if (el._exportedTransform3dCss) {
        d.style.transform = el._exportedTransform3dCss;
        d.style.transformStyle = 'preserve-3d';
      }
      const hasVisibleBorder =
        el.borderColor &&
        el.borderColor !== 'transparent' &&
        el.borderColor !== 'none' &&
        (el.borderWidth === undefined || el.borderWidth > 0);
      if (
        hasVisibleBorder &&
        el.type !== 'hotspot' &&
        el.type !== 'image' &&
        el.type !== 'video' &&
        el.type !== 'character' &&
        el.type !== 'marker' &&
        !isVectorShape &&
        !isIconShape
      ) {
        d.style.border = (el.borderWidth || 1) + 'px ' + (el._exportedBorderStyle || 'solid') + ' ' + el.borderColor;
      }
      d.style.color = el.textColor || '#0F172A';
      if (el._exportedFontCss) d.style.fontFamily = el._exportedFontCss;
      if (el.fontSize) {
        d.style.fontSize = el.fontSize + 'px';
      } else if (isTextBox || el.type === 'button') {
        d.style.fontSize = '15px';
      }
      if (el._exportedFontWeight || el.fontWeight) d.style.fontWeight = el._exportedFontWeight || el.fontWeight;
      if (el.fontStyle) d.style.fontStyle = el.fontStyle;
      if (el.textDecoration) d.style.textDecoration = el.textDecoration;
      if (el.textAlign) d.style.textAlign = el.textAlign;
      d.style.lineHeight = String(el.lineHeight != null ? el.lineHeight : 1.38);
      if (el.letterSpacing !== undefined) d.style.letterSpacing = el.letterSpacing + 'px';

      let textTargetNode = null;

      if (el.type === 'image' && el.src) {
        d.style.overflow = 'hidden';
        if (el._exportedClipPath) d.style.clipPath = el._exportedClipPath;
        const img = document.createElement('img');
        img.src = el.src;
        img.alt = el.alt || el.name;
        const ic = el.imageCrop || {};
        const ct = Math.max(0, Math.min(75, Number(ic.top) || 0));
        const cr = Math.max(0, Math.min(75, Number(ic.right) || 0));
        const cb = Math.max(0, Math.min(75, Number(ic.bottom) || 0));
        const cl = Math.max(0, Math.min(75, Number(ic.left) || 0));
        const hasIc = ct > 0 || cr > 0 || cb > 0 || cl > 0;
        const fit = el.imageFit || 'cover';
        const cropX = typeof el.imageCropX === 'number' ? el.imageCropX : 50;
        const cropY = typeof el.imageCropY === 'number' ? el.imageCropY : 50;
        const cropZoom = typeof el.imageCropZoom === 'number' ? Math.max(1, el.imageCropZoom) : 1;
        const zoomCss = cropZoom > 1 ? ';transform:scale(' + cropZoom + ');transform-origin:' + cropX + '% ' + cropY + '%' : '';
        if (hasIc) {
          const visW = Math.max(0.15, (100 - cl - cr) / 100);
          const visH = Math.max(0.15, (100 - ct - cb) / 100);
          img.style.cssText =
            'position:absolute;top:' + (-(ct / visH)).toFixed(3) + '%;left:' + (-(cl / visW)).toFixed(3) +
            '%;width:' + (100 / visW).toFixed(3) + '%;height:' + (100 / visH).toFixed(3) +
            '%;max-width:none;max-height:none;object-fit:' + fit + ';object-position:' + cropX + '% ' + cropY + '%;display:block' + zoomCss;
        } else {
          img.style.cssText = 'width:100%;height:100%;object-fit:' + fit + ';object-position:' + cropX + '% ' + cropY + '%;display:block' + zoomCss;
        }
        d.appendChild(img);
      } else if (el.type === 'video' && el.src) {
        const parsed = parseVideo(el.src);
        if (parsed.type === 'youtube') {
          mountCustomYouTube(d, parsed.id, el);
        } else if (parsed.type === 'tiktok') {
          mountCustomTikTok(d, parsed.id, el);
        } else if (parsed.embedUrl) {
          const target = wrapWithVideoCrop(d, el);
          const ifr = document.createElement('iframe');
          ifr.src = parsed.embedUrl;
          ifr.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
          ifr.style.cssText = 'width:100%;height:100%;border:0;background:#000';
          target.appendChild(ifr);
        } else {
          const target = wrapWithVideoCrop(d, el);
          const v = document.createElement('video');
          v.src = el.src;
          v.controls = Boolean(el.videoControls);
          v.playsInline = true;
          v.loop = Boolean(el.videoLoop);
          v.__baseMuted = Boolean(el.videoMuted);
          v.muted = masterMuted || Boolean(el.videoMuted);
          v.autoplay = el.videoAutoplay !== false;
          window.__artikulasiVideoEls.push(v);
          v.style.cssText = 'width:100%;height:100%;object-fit:cover;background:#000';
          const trimS = Math.max(0, Number(el.videoTrimStart || 0));
          const trimE = Number(el.videoTrimEnd || 0);
          if (trimS > 0 || trimE > trimS) {
            v.addEventListener('loadedmetadata', function() {
              if (trimS > 0 && trimS < v.duration) v.currentTime = trimS;
            });
            v.addEventListener('timeupdate', function() {
              if (trimE > trimS && v.currentTime >= trimE) {
                if (el.videoLoop) { v.currentTime = trimS; v.play().catch(function(){}); }
                else { v.pause(); notifyLastSlideVideoEnded(); }
              }
            });
          }
          v.addEventListener('ended', function() {
            if (!el.videoLoop) notifyLastSlideVideoEnded();
          });
          target.appendChild(v);
          if (el.videoAutoplay !== false) {
            v.play().catch(function() {
              if (!el.videoMuted && !masterMuted) {
                v.muted = true;
                v.play().catch(function() {});
                const unlockVid = function() {
                  v.muted = masterMuted || Boolean(el.videoMuted);
                  v.play().catch(function() {});
                  window.removeEventListener('pointerdown', unlockVid, true);
                  window.removeEventListener('keydown', unlockVid, true);
                };
                window.addEventListener('pointerdown', unlockVid, true);
                window.addEventListener('keydown', unlockVid, true);
              }
            });
          }
        }
      } else if (isIconShape) {
        const hasBg = Boolean(el.iconBgShape && el.iconBgShape !== 'none');
        d.style.display = 'flex';
        d.style.alignItems = 'center';
        d.style.justifyContent = 'center';
        if (hasBg) {
          d.style.background = stateColorOverride || el._exportedIconBg || el.bgColor || '#E0F2FE';
          d.style.borderRadius = el.iconBgShape === 'circle' ? '9999px' : el.iconBgShape === 'rounded' ? ((el.borderRadius || 14) + 'px') : '4px';
          if (hasVisibleBorder) {
            d.style.border = (el.borderWidth || 1) + 'px ' + (el._exportedBorderStyle || 'solid') + ' ' + el.borderColor;
          }
          if (el._exportedIconShadow) d.style.boxShadow = el._exportedIconShadow;
        } else {
          d.style.background = 'transparent';
          d.style.border = 'none';
          if (el._exportedIconShadow) d.style.filter = 'drop-shadow(0 4px 10px rgba(15,23,42,0.18))';
        }
        const iImg = document.createElement('img');
        iImg.src = el._exportedIconSvg;
        iImg.alt = el.alt || el.name || 'Ikon';
        const pctSize = hasBg ? '58%' : '88%';
        iImg.style.cssText = 'width:' + pctSize + ';height:' + pctSize + ';object-fit:contain;pointer-events:none;display:block';
        d.appendChild(iImg);
      } else if (isVectorShape) {
        const meta = el._exportedShapeMeta || {};
        const shapeSrc = (el._exportedStateShapeSvgs && el._exportedStateShapeSvgs[curState]) || el._exportedShapeSvg;
        const sImg = document.createElement('img');
        sImg.src = shapeSrc;
        sImg.alt = el.alt || el.name || 'Shape';
        sImg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:' + (meta.preserveAspect ? 'contain' : 'fill') + ';pointer-events:none;display:block';
        d.style.background = 'transparent';
        d.style.border = 'none';
        d.appendChild(sImg);
        if (meta.isBoxOrOvalShape && (el._exportedBevelBoxShadow || el._exportedBevelBg)) {
          const bev = document.createElement('div');
          const rad = meta.defId === 'oval' ? '9999px' : (el.borderRadius || (meta.defId === 'rounded-rect' ? 14 : 0)) + 'px';
          bev.style.cssText = 'position:absolute;inset:0;pointer-events:none;border-radius:' + rad + ';' +
            (el._exportedBevelBoxShadow ? 'box-shadow:' + el._exportedBevelBoxShadow + ';' : '') +
            (el._exportedBevelBg ? 'background:' + el._exportedBevelBg + ';' : '');
          d.appendChild(bev);
        }
        if (el._exportedReflection) {
          const refImg = document.createElement('img');
          refImg.src = shapeSrc;
          refImg.alt = '';
          refImg.setAttribute('aria-hidden', 'true');
          refImg.style.cssText = 'position:absolute;left:0;right:0;top:100%;width:100%;height:100%;object-fit:' + (meta.preserveAspect ? 'contain' : 'fill') + ';pointer-events:none;transform:scaleY(-1);transform-origin:top center;margin-top:' + (el._exportedReflection.offsetPx || 2) + 'px;opacity:' + (el._exportedReflection.opacity || 0.25) + ';filter:blur(' + (el._exportedReflection.blurPx || 1) + 'px);mask-image:linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) ' + (el._exportedReflection.maskStopPct || 40) + '%);-webkit-mask-image:linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) ' + (el._exportedReflection.maskStopPct || 40) + '%)';
          d.appendChild(refImg);
        }
        if (el.text && !meta.isLine && !meta.isCursor) {
          const stxt = document.createElement('div');
          const align = el.textAlign || 'center';
          const justify = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
          stxt.style.cssText =
            'position:relative;z-index:2;width:100%;height:100%;display:flex;align-items:center;justify-content:' + justify +
            ';padding:8px;white-space:pre-wrap;text-align:' + align +
            ';color:' + (el.textColor || '#FFFFFF') +
            ';font-size:' + (el.fontSize || 14) + 'px' +
            ';font-weight:' + (el._exportedFontWeight || '600');
          stxt.textContent = interpolateVars(el.text);
          textTargetNode = stxt;
          d.appendChild(stxt);
        }
      } else if (el.type === 'character' && el._exportedCharSvg) {
        const cImg = document.createElement('img');
        cImg.src = el._exportedCharSvg;
        cImg.alt = el.alt || el.name || 'Karakter';
        cImg.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block;pointer-events:none';
        d.style.background = 'transparent';
        d.style.border = 'none';
        d.appendChild(cImg);
      } else if (el.type === 'hotspot') {
        const inv = el.hotspotInvisible !== false;
        const hsShape = el.hotspotShape || 'rect';
        d.style.borderRadius = (hsShape === 'oval' || hsShape === 'pin') ? '9999px' : ((el.borderRadius || 12) + 'px');
        d.style.display = 'flex';
        d.style.alignItems = 'center';
        d.style.justifyContent = 'center';
        d.style.cursor = el.hotspotShowHandCursor === false ? 'default' : 'pointer';
        if (el.hotspotTooltip) d.title = el.hotspotTooltip;
        if (!inv) {
          const ring = el.hotspotStyle === 'glow-emerald' ? '#10B981' : el.hotspotStyle === 'pulse-amber' ? '#F59E0B' : el.hotspotStyle === 'ring-violet' ? '#8B5CF6' : '#06B6D4';
          d.style.border = '2px solid ' + ring;
          d.style.background = 'radial-gradient(circle, ' + ring + '38 0%, rgba(255,255,255,0.06) 72%)';
          d.style.boxShadow = '0 0 18px ' + ring + '44';
          const dot = document.createElement('span');
          dot.style.cssText = 'width:26px;height:26px;border-radius:9999px;background:' + ring + ';color:#fff;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.22)';
          dot.textContent = el.text || '+';
          d.appendChild(dot);
        }
      } else if (el.type === 'slider') {
        const min = el.sliderMin != null ? el.sliderMin : 0;
        const max = el.sliderMax != null ? el.sliderMax : 100;
        const step = el.sliderStep || 5;
        const unit = el.sliderUnit != null ? el.sliderUnit : '%';
        const trackCol = el.sliderTrackColor || '#0078B8';
        const varKey = el.sliderVariable || el.variableName || '';
        const initVal = varKey && runtimeVars[varKey] !== undefined ? Number(runtimeVars[varKey]) : Math.round((min + max) / 2);
        d.style.padding = '8px 12px';
        d.style.display = 'flex';
        d.style.flexDirection = 'column';
        d.style.justifyContent = 'center';
        d.style.gap = '4px';
        const top = document.createElement('div');
        top.style.cssText = 'display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700';
        const lbl = document.createElement('span');
        lbl.textContent = interpolateVars(el.text || el.name);
        const val = document.createElement('span');
        val.style.cssText = 'font-family:monospace;color:' + trackCol;
        val.textContent = initVal + unit;
        top.appendChild(lbl);
        top.appendChild(val);
        const rng = document.createElement('input');
        rng.type = 'range';
        rng.min = String(min);
        rng.max = String(max);
        rng.step = String(step);
        rng.value = String(initVal);
        rng.style.cssText = 'width:100%;accent-color:' + trackCol + ';cursor:pointer';
        rng.oninput = () => {
          val.textContent = rng.value + unit;
          if (varKey) { runtimeVars[varKey] = Number(rng.value); persistResumeState(); }
        };
        d.appendChild(top);
        d.appendChild(rng);
      } else if (el.type === 'input-field') {
        const varKey = el.inputVariable || el.variableName || '';
        d.style.padding = '6px 10px';
        d.style.display = 'flex';
        d.style.flexDirection = 'column';
        d.style.justifyContent = 'center';
        d.style.gap = '4px';
        if (el.inputLabel) {
          const lb = document.createElement('div');
          lb.style.cssText = 'font-size:10.5px;font-weight:700;color:#475569';
          lb.textContent = interpolateVars(el.inputLabel);
          d.appendChild(lb);
        }
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:6px;flex:1';
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.value = varKey && runtimeVars[varKey] !== undefined ? String(runtimeVars[varKey]) : '';
        inp.placeholder = el.placeholder || 'Ketik jawaban Anda...';
        inp.style.cssText = 'flex:1;min-width:0;border:0;outline:none;background:transparent;font-size:13px;color:inherit';
        inp.oninput = () => {
          if (varKey) { runtimeVars[varKey] = inp.value; persistResumeState(); }
        };
        row.appendChild(inp);
        const fb = document.createElement('div');
        fb.style.cssText = 'font-size:10.5px;font-weight:700;display:none';
        if (el.inputExpectedAnswer && el.inputExpectedAnswer.trim()) {
          const chk = document.createElement('button');
          chk.type = 'button';
          chk.textContent = 'Cek';
          chk.style.cssText = 'padding:4px 10px;border-radius:6px;border:0;background:#0078B8;color:#fff;font-size:11px;font-weight:700;cursor:pointer';
          chk.onclick = () => {
            const ok = inp.value.trim().toLowerCase() === el.inputExpectedAnswer.trim().toLowerCase();
            fb.style.display = 'block';
            fb.style.color = ok ? '#059669' : '#E11D48';
            fb.textContent = ok ? (el.inputFeedbackCorrect || 'Tepat sekali! Jawaban benar.') : (el.inputFeedbackIncorrect || 'Belum tepat, coba periksa kembali.');
          };
          row.appendChild(chk);
        }
        d.appendChild(row);
        d.appendChild(fb);
      } else if (el.type === 'marker') {
        const mBg = stateColorOverride || el.bgColor || '#0284C7';
        const mFg = el.textColor || '#FFFFFF';
        const mPulse = el.markerPulse || 'ripple';
        d.style.borderRadius = '9999px';
        d.style.background = mBg;
        d.style.color = mFg;
        d.style.border = '2px solid #FFFFFF';
        d.style.boxShadow = '0 4px 12px rgba(15,23,42,0.28)';
        d.style.display = 'flex';
        d.style.alignItems = 'center';
        d.style.justifyContent = 'center';
        d.style.cursor = 'pointer';
        if (mPulse === 'pulse') d.classList.add('marker-pulse-anim');
        else if (mPulse === 'bounce') d.classList.add('marker-bounce-anim');
        else if (mPulse === 'ripple') {
          const ring = document.createElement('span');
          ring.className = 'marker-ripple-ring';
          ring.style.border = '2px solid ' + mBg;
          d.appendChild(ring);
        }
        if (el._exportedMarkerIconId === 'number' && el.text) {
          const numSpan = document.createElement('span');
          numSpan.style.cssText = 'font-weight:800;font-size:14px;line-height:1;position:relative;z-index:1';
          numSpan.textContent = el.text;
          d.appendChild(numSpan);
        } else if (el._exportedMarkerIconSvg) {
          const svgWrap = document.createElement('span');
          svgWrap.style.cssText = 'display:flex;align-items:center;justify-content:center;width:62%;height:62%;position:relative;z-index:1';
          svgWrap.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">' + el._exportedMarkerIconSvg + '</svg>';
          d.appendChild(svgWrap);
        } else {
          d.textContent = el.text || 'i';
        }
        const openMarkerPopup = () => {
          const stg = document.getElementById('stage');
          if (!stg) return;
          const prev = stg.querySelector('.scorm-marker-pop');
          if (prev) prev.remove();
          const pop = document.createElement('div');
          pop.className = 'scorm-marker-pop';
          const isDarkCard = el.markerCardTheme === 'dark';
          const isAccentCard = el.markerCardTheme === 'accent';
          const cardBg = isDarkCard ? '#0F172A' : isAccentCard ? mBg : '#FFFFFF';
          const cardFg = isDarkCard || isAccentCard ? '#F8FAFC' : '#0F172A';
          pop.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:' + cardBg + ';color:' + cardFg + ';border:2px solid ' + mBg + ';border-radius:14px;padding:18px;width:360px;max-width:86%;z-index:45;box-shadow:0 18px 40px rgba(0,0,0,.28)';
          const ttl = document.createElement('div');
          ttl.style.cssText = 'font-weight:700;font-size:15px;margin-bottom:6px';
          ttl.textContent = interpolateVars(el.markerTitle || el.name);
          pop.appendChild(ttl);
          const safeMedia = isSafeImgSrc(el.markerMediaSrc);
          if (safeMedia) {
            const mImg = document.createElement('img');
            mImg.src = safeMedia;
            mImg.alt = el.markerTitle || el.name || '';
            mImg.style.cssText = 'width:100%;max-height:140px;object-fit:cover;border-radius:8px;margin-bottom:8px;display:block';
            pop.appendChild(mImg);
          }
          const body = document.createElement('div');
          body.style.cssText = 'font-size:13px;line-height:1.5;margin-bottom:12px;opacity:0.92;white-space:pre-wrap';
          body.textContent = interpolateVars(el.markerBody || '');
          pop.appendChild(body);
          const ok = document.createElement('button');
          ok.type = 'button';
          ok.className = 'btn btn-primary';
          ok.textContent = 'Mengerti';
          ok.onclick = () => pop.remove();
          pop.appendChild(ok);
          stg.appendChild(pop);
        };
        d.onclick = openMarkerPopup;
        if (el.markerTrigger === 'hover') {
          d.onmouseenter = openMarkerPopup;
        }
      } else {
        d.style.padding = el.padding !== undefined
          ? (el.padding + 'px')
          : el.type === 'button'
          ? '0 16px'
          : el.type === 'callout'
          ? '16px'
          : '4px';
        if (el.glassmorphism) {
          d.style.background = 'linear-gradient(135deg, rgba(255,255,255,0.78) 0%, rgba(241,245,249,0.54) 100%)';
          d.style.backdropFilter = 'blur(18px) saturate(165%)';
          d.style.webkitBackdropFilter = 'blur(18px) saturate(165%)';
          d.style.border = '1.5px solid rgba(255,255,255,0.88)';
          d.style.boxShadow = '0 24px 48px -12px rgba(15,23,42,0.28), inset 0 1px 0 rgba(255,255,255,0.92)';
        }
        if (el.type === 'button') {
          d.style.display = 'flex';
          d.style.alignItems = 'center';
          d.style.justifyContent = 'center';
          d.style.cursor = 'pointer';
        } else if (el.verticalAlign === 'middle' || el.verticalAlign === 'bottom') {
          d.style.display = 'flex';
          d.style.flexDirection = 'column';
          d.style.justifyContent = el.verticalAlign === 'middle' ? 'center' : 'flex-end';
        }
        d.style.whiteSpace = 'pre-wrap';
        if (el._exportedBevelBg) {
          const bev = document.createElement('div');
          bev.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:' + el._exportedBevelBg + ';border-radius:' + (el.borderRadius || 0) + 'px;';
          d.appendChild(bev);
        }
        if (el._exportedRichHtml) {
          const rtWrap = document.createElement('div');
          rtWrap.style.cssText = 'position:relative;z-index:1;width:100%;';
          rtWrap.innerHTML = interpolateVars(el._exportedRichHtml);
          textTargetNode = rtWrap;
          d.appendChild(rtWrap);
        } else {
          const txtSpan = document.createElement('span');
          txtSpan.style.cssText = 'position:relative;z-index:1;';
          txtSpan.textContent = interpolateVars(el.text || '');
          textTargetNode = txtSpan;
          d.appendChild(txtSpan);
        }
      }

      // Apply Element State overrides (visited / selected / disabled / custom state)
      if (curState === 'disabled') {
        d.style.opacity = '0.45';
        d.style.pointerEvents = 'none';
      } else if (el.states && el.states[curState]) {
        const st = el.states[curState];
        if (st.bgColor && !isVectorShape && !isIconShape && el.type !== 'image' && el.type !== 'video') {
          d.style.background = st.bgColor;
        }
        if (st.textColor) d.style.color = st.textColor;
        if (st.opacity !== undefined) poseWrap.style.opacity = String(st.opacity);
        if (st.text && textTargetNode && el.type !== 'image' && el.type !== 'video') {
          textTargetNode.textContent = interpolateVars(st.text);
        }
      }

      // Keyboard Focus Order & ARIA label
      const fIdx = Array.isArray(slide.focusOrder) ? slide.focusOrder.indexOf(el.id) : -1;
      if (fIdx >= 0) d.tabIndex = fIdx + 1;
      if (el.alt) d.setAttribute('aria-label', el.alt);

      const trgs = (slide.triggers || []).filter(t => t.sourceElementId === el.id && t.event === 'click');
      const hasClickSfx = Boolean(
        el.soundEffect &&
        el.soundEffect.sfxId &&
        (el.soundEffect.trigger === 'on-click' || el.soundEffect.trigger === 'both')
      );
      if (trgs.length > 0 || hasClickSfx) {
        d.style.cursor = 'pointer';
        const isPressTarget = curState !== 'disabled' && (el.type === 'image' || el.type === 'button' || el.type === 'shape');
        if (isPressTarget && trgs.length > 0) {
          pressWrap.classList.add('trigger-tactile-press');
        }
        if (d.tabIndex < 0) d.tabIndex = 0;
        const onActivate = () => {
          if (hasClickSfx) {
            playSfx(el.soundEffect.sfxId, el.soundEffect.volume);
          }
          if (trgs.length > 0) {
            if (isPressTarget) {
              pressWrap.classList.add('is-pressed');
              setTimeout(() => pressWrap.classList.remove('is-pressed'), 220);
            }
            if (el.states && el.states.visited) elementStates[el.id] = 'visited';
            executeTriggers(trgs);
          }
        };
        d.onclick = onActivate;
        d.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onActivate(); } };
      }
      pressWrap.appendChild(d);
      emphWrap.appendChild(pressWrap);
      poseWrap.appendChild(emphWrap);
      motionWrap.appendChild(poseWrap);
      animWrap.appendChild(motionWrap);
      parent.appendChild(animWrap);
    });
  }

  function renderQuiz(stage, slide) {
    const q = slide.quiz;
    const isPoll = q.quizType === 'poll';
    if (isPoll && pollVoted[slide.id]) {
      const counts = pollVotes[slide.id] || {};
      const curSel = selectedOpts[slide.id] || [];
      const totalV = q.options.reduce((sum, o) => sum + (counts[o.id] || 0), 0);
      const maxPct = Math.max(1, ...q.options.map(o => totalV > 0 ? Math.round(((counts[o.id] || 0) / totalV) * 100) : 0));
      const wrap = document.createElement('div');
      wrap.className = 'poll-ref-wrap';
      const tab = document.createElement('div');
      tab.className = 'poll-ref-tab';
      const tabT = document.createElement('span');
      tabT.className = 'poll-ref-tab-title';
      tabT.textContent = q.question || 'HASIL POLLING';
      const tabB = document.createElement('span');
      tabB.className = 'poll-ref-tab-badge';
      tabB.textContent = totalV + ' suara';
      tab.appendChild(tabT);
      tab.appendChild(tabB);
      wrap.appendChild(tab);
      const card = document.createElement('div');
      card.className = 'poll-ref-card';
      const iconSvgs = [
        '<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true"><rect x="6" y="4" width="18" height="24" rx="3" fill="${pollIconLight}" stroke="#1E293B" stroke-width="1.6"/><path d="M18 4v6h6" fill="${pollIconMid}" stroke="#1E293B" stroke-width="1.5" stroke-linejoin="round"/><line x1="10" y1="14" x2="20" y2="14" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/><line x1="10" y1="18.5" x2="20" y2="18.5" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/><line x1="10" y1="23" x2="16" y2="23" stroke="${accent}" stroke-width="2" stroke-linecap="round"/></svg>',
        '<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true"><rect x="6" y="6" width="18" height="22" rx="3" fill="${pollIconLight}" stroke="#1E293B" stroke-width="1.6"/><rect x="11" y="3.5" width="8" height="4.5" rx="1.2" fill="${pollIconMid}" stroke="#1E293B" stroke-width="1.4"/><path d="M10 13.5l1.5 1.5 3-3" fill="none" stroke="${accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><line x1="16.5" y1="14" x2="21" y2="14" stroke="#1E293B" stroke-width="1.5" stroke-linecap="round"/><circle cx="23.5" cy="23" r="4.5" fill="${accent}"/><path d="M21.8 23l1.2 1.2 2.4-2.4" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        '<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true"><circle cx="16" cy="16" r="11.5" fill="${pollIconLight}" stroke="#1E293B" stroke-width="1.6"/><path d="M16 9.8v6.2l4.4 2.5" fill="none" stroke="${accent}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="16" r="1.5" fill="#1E293B"/></svg>',
        '<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true"><rect x="4" y="8" width="24" height="16" rx="3" fill="${pollIconLight}" stroke="#1E293B" stroke-width="1.6"/><circle cx="16" cy="16" r="4" fill="${accent}"/><line x1="8" y1="12" x2="10" y2="12" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/><line x1="22" y1="20" x2="24" y2="20" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/></svg>',
        '<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true"><polygon points="16,4 27,10 16,16 5,10" fill="${pollIconMid}" stroke="#1E293B" stroke-width="1.5" stroke-linejoin="round"/><path d="M5 10v12l11 6V16" fill="${pollIconLight}" stroke="#1E293B" stroke-width="1.5" stroke-linejoin="round"/><path d="M27 10v12l-11 6V16" fill="${pollIconLight}" stroke="#1E293B" stroke-width="1.5" stroke-linejoin="round"/></svg>',
        '<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true"><polygon points="16,5 28,10.5 16,16 4,10.5" fill="${accent}" stroke="#1E293B" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 13.5v7.5c0 2.5 3.2 4.5 7 4.5s7-2 7-4.5v-7.5" fill="${pollIconLight}" stroke="#1E293B" stroke-width="1.5" stroke-linejoin="round"/></svg>',
        '<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true"><circle cx="11" cy="11" r="3.6" fill="${pollIconMid}" stroke="#1E293B" stroke-width="1.5"/><circle cx="21" cy="11" r="3.6" fill="${pollIconLight}" stroke="#1E293B" stroke-width="1.5"/><path d="M5 26v-4.5c0-2.5 2.4-4 5.5-4s5.5 1.5 5.5 4V26" fill="${pollIconLight}" stroke="#1E293B" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 26v-4.5c0-2.5 2.4-4 5.5-4s5.5 1.5 5.5 4V26" fill="${pollIconMid}" stroke="#1E293B" stroke-width="1.5" stroke-linejoin="round"/></svg>',
        '<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true"><rect x="5" y="6" width="22" height="16" rx="4" fill="${pollIconLight}" stroke="#1E293B" stroke-width="1.6"/><path d="M10 22l-3 5 6-5" fill="${pollIconLight}" stroke="#1E293B" stroke-width="1.6" stroke-linejoin="round"/><line x1="10" y1="12" x2="22" y2="12" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/><line x1="10" y1="16.5" x2="18" y2="16.5" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/></svg>',
        '<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true"><rect x="6" y="14" width="5" height="13" rx="1.5" fill="${pollIconLight}" stroke="#1E293B" stroke-width="1.5"/><rect x="13.5" y="9" width="5" height="18" rx="1.5" fill="${pollIconMid}" stroke="#1E293B" stroke-width="1.5"/><rect x="21" y="5" width="5" height="22" rx="1.5" fill="${accent}" stroke="#1E293B" stroke-width="1.5"/></svg>'
      ];
      q.options.forEach((opt, i) => {
        const pctV = totalV > 0 ? Math.round(((counts[opt.id] || 0) / totalV) * 100) : 0;
        const barW = pctV <= 0 ? 22 : Math.max(28, Math.min(100, maxPct < 55 ? Math.round((pctV / maxPct) * 88) : pctV));
        const row = document.createElement('div');
        row.className = 'poll-ref-row';
        const ico = document.createElement('div');
        ico.className = 'poll-ref-ico';
        ico.innerHTML = iconSvgs[i % iconSvgs.length];
        const track = document.createElement('div');
        track.className = 'poll-ref-track';
        const pill = document.createElement('div');
        pill.className = 'poll-ref-pill';
        pill.style.width = barW + '%';
        const lbl = document.createElement('span');
        lbl.className = 'poll-ref-label';
        lbl.textContent = (curSel.includes(opt.id) ? '✓ ' : '') + opt.text;
        const pctEl = document.createElement('span');
        pctEl.className = 'poll-ref-pct';
        pctEl.textContent = pctV + '%';
        pill.appendChild(lbl);
        pill.appendChild(pctEl);
        track.appendChild(pill);
        row.appendChild(ico);
        row.appendChild(track);
        card.appendChild(row);
      });
      const pollFoot = document.createElement('div');
      pollFoot.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px;padding-top:12px;border-top:1px solid rgba(15,23,42,.08)';
      const pollNote = document.createElement('span');
      pollNote.style.cssText = 'font-size:12px;font-weight:600;color:#047857';
      pollNote.textContent = '✓ Suara Anda telah dicatat pada hasil polling ini.';
      const pollNext = document.createElement('button');
      pollNext.type = 'button';
      pollNext.className = 'btn btn-lanjut-pulse';
      pollNext.textContent = idx < COURSE.slides.length - 1 ? 'Lanjut →' : 'Lihat Rekap Skor →';
      pollNext.onclick = () => {
        if (idx < COURSE.slides.length - 1) { idx++; activeOverlayId = null; persistResumeState(); render(); }
        else { showFinalSummary(); }
      };
      pollFoot.appendChild(pollNote);
      pollFoot.appendChild(pollNext);
      card.appendChild(pollFoot);
      wrap.appendChild(card);
      stage.appendChild(wrap);
      return;
    }
    const box = document.createElement('div');
    box.className = 'quiz-box';

    const topBar = document.createElement('div');
    topBar.className = 'quiz-top-bar';
    box.appendChild(topBar);

    const head = document.createElement('div');
    head.className = 'quiz-head';
    const badge = document.createElement('div');
    badge.style.cssText = 'position:relative;z-index:1;font-size:11px;font-weight:700;opacity:.88;text-transform:uppercase;letter-spacing:.06em;margin-bottom:5px';
    badge.textContent = isPoll ? 'POLLING INTERAKTIF' : (q.quizType === 'drag-drop' ? 'KUIS DRAG & DROP · ' + (q.points || 25) + ' POIN' : 'KUIS INTERAKTIF · ' + (q.points || 25) + ' POIN');
    const h = document.createElement('h2');
    h.style.cssText = 'position:relative;z-index:1;font-size:20px;font-weight:800;line-height:1.3';
    h.textContent = q.question;
    head.appendChild(badge);
    head.appendChild(h);
    if (q.instruction) {
      const ins = document.createElement('p');
      ins.style.cssText = 'position:relative;z-index:1;font-size:12px;opacity:.86;margin-top:5px';
      ins.textContent = q.instruction;
      head.appendChild(ins);
    }
    box.appendChild(head);

    const body = document.createElement('div');
    body.className = 'quiz-body';

    if (q.quizType === 'drag-drop') {
      const map = ddPlacements[slide.id] || {};
      const zones = Array.from(new Set(q.options.map(o => (o.dropZone || o.matchTarget || 'Target').trim())));
      const grid = document.createElement('div');
      grid.className = 'dd-grid';

      const leftCol = document.createElement('div');
      leftCol.style.cssText = 'display:flex;flex-direction:column;gap:8px';
      q.options.forEach((opt, i) => {
        const placed = Boolean(map[opt.id]);
        const row = document.createElement('div');
        row.className = 'quiz-opt' + (pickedDdId === opt.id ? ' selected' : '');
        row.style.opacity = placed ? '0.45' : '1';
        row.draggable = !placed;
        row.textContent = String(i + 1).padStart(2, '0') + '. ' + opt.text;
        row.ondragstart = (ev) => { ev.dataTransfer.setData('text/plain', opt.id); pickedDdId = opt.id; };
        row.onclick = () => {
          if (placed) { delete map[opt.id]; ddPlacements[slide.id] = map; render(); }
          else { pickedDdId = pickedDdId === opt.id ? null : opt.id; render(); }
        };
        leftCol.appendChild(row);
      });

      const rightCol = document.createElement('div');
      rightCol.style.cssText = 'display:flex;flex-direction:column;gap:8px';
      zones.forEach((z) => {
        const zEl = document.createElement('div');
        const inZone = q.options.filter(o => map[o.id] === z);
        zEl.className = 'dd-zone' + (inZone.length > 0 ? ' active' : '');
        const zTitle = document.createElement('div');
        zTitle.style.cssText = 'font-weight:800;font-size:12px';
        zTitle.textContent = z;
        zEl.appendChild(zTitle);
        const chips = document.createElement('div');
        chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px';
        inZone.forEach(o => {
          const ch = document.createElement('span');
          ch.className = 'dd-chip';
          ch.textContent = o.text + ' ×';
          ch.onclick = (ev) => { ev.stopPropagation(); delete map[o.id]; ddPlacements[slide.id] = map; render(); };
          chips.appendChild(ch);
        });
        zEl.appendChild(chips);
        zEl.ondragover = (ev) => ev.preventDefault();
        zEl.ondrop = (ev) => {
          ev.preventDefault();
          const id = ev.dataTransfer.getData('text/plain') || pickedDdId;
          if (id) { map[id] = z; ddPlacements[slide.id] = map; pickedDdId = null; render(); }
        };
        zEl.onclick = () => {
          if (pickedDdId) { map[pickedDdId] = z; ddPlacements[slide.id] = map; pickedDdId = null; render(); }
        };
        rightCol.appendChild(zEl);
      });
      grid.appendChild(leftCol);
      grid.appendChild(rightCol);
      body.appendChild(grid);
    } else if (q.quizType === 'matching') {
      const mMap = matchSelections[slide.id] || {};
      const targets = Array.from(new Set(q.options.map(o => (o.matchTarget || o.dropZone || 'Pasangan').trim())));
      q.options.forEach((opt, i) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border:1.5px solid #DCE5F0;border-radius:12px;background:#fff;margin-bottom:8px';
        const lb = document.createElement('span');
        lb.style.cssText = 'font-weight:700;font-size:13px;color:#0F172A';
        lb.textContent = (i + 1) + '. ' + opt.text;
        const sel = document.createElement('select');
        sel.style.cssText = 'padding:6px 10px;border:1.5px solid #CBD5E1;border-radius:8px;font-size:13px;background:#F8FAFC;color:#0F172A';
        const def = document.createElement('option');
        def.value = '';
        def.textContent = '-- Pilih pasangan --';
        sel.appendChild(def);
        targets.forEach(t => {
          const op = document.createElement('option');
          op.value = t;
          op.textContent = t;
          if (mMap[opt.id] === t) op.selected = true;
          sel.appendChild(op);
        });
        sel.onchange = () => { mMap[opt.id] = sel.value; matchSelections[slide.id] = mMap; };
        row.appendChild(lb);
        row.appendChild(sel);
        body.appendChild(row);
      });
    } else if (q.quizType === 'sequence') {
      if (!seqOrders[slide.id]) {
        seqOrders[slide.id] = q.options.map(o => o.id).reverse();
      }
      const order = seqOrders[slide.id];
      order.forEach((optId, pos) => {
        const opt = q.options.find(o => o.id === optId);
        if (!opt) return;
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border:1.5px solid #DCE5F0;border-radius:12px;background:#fff;margin-bottom:8px';
        const left = document.createElement('div');
        left.style.cssText = 'display:flex;align-items:center;gap:10px;font-weight:700;font-size:13px;color:#0F172A';
        left.textContent = (pos + 1) + '. ' + opt.text;
        const btns = document.createElement('div');
        btns.style.cssText = 'display:flex;gap:6px';
        const up = document.createElement('button');
        up.className = 'btn';
        up.textContent = '↑';
        up.disabled = pos === 0;
        up.onclick = () => { const a = [...order]; [a[pos - 1], a[pos]] = [a[pos], a[pos - 1]]; seqOrders[slide.id] = a; render(); };
        const dn = document.createElement('button');
        dn.className = 'btn';
        dn.textContent = '↓';
        dn.disabled = pos === order.length - 1;
        dn.onclick = () => { const a = [...order]; [a[pos + 1], a[pos]] = [a[pos], a[pos + 1]]; seqOrders[slide.id] = a; render(); };
        btns.appendChild(up);
        btns.appendChild(dn);
        row.appendChild(left);
        row.appendChild(btns);
        body.appendChild(row);
      });
    } else if (q.quizType === 'numeric-scale') {
      const sMin = q.scaleMin != null ? q.scaleMin : 1;
      const sMax = q.scaleMax != null ? q.scaleMax : 10;
      const curVal = scaleValues[slide.id] != null ? scaleValues[slide.id] : Math.round((sMin + sMax) / 2);
      scaleValues[slide.id] = curVal;
      const wrap = document.createElement('div');
      wrap.style.cssText = 'padding:18px;border:1.5px solid #DCE5F0;border-radius:14px;background:#fff;text-align:center';
      const valDisp = document.createElement('div');
      valDisp.style.cssText = 'font-size:32px;font-weight:800;color:${accent};margin-bottom:10px';
      valDisp.textContent = String(curVal);
      const rng = document.createElement('input');
      rng.type = 'range';
      rng.min = String(sMin);
      rng.max = String(sMax);
      rng.step = '1';
      rng.value = String(curVal);
      rng.style.cssText = 'width:100%;accent-color:${accent};cursor:pointer';
      rng.oninput = () => { scaleValues[slide.id] = Number(rng.value); valDisp.textContent = rng.value; };
      const labels = document.createElement('div');
      labels.style.cssText = 'display:flex;justify-content:space-between;font-size:12px;color:#64748B;margin-top:8px';
      labels.innerHTML = '<span>' + sMin + '</span><span>' + sMax + '</span>';
      wrap.appendChild(valDisp);
      wrap.appendChild(rng);
      wrap.appendChild(labels);
      body.appendChild(wrap);
    } else if (q.quizType === 'fill-blank') {
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.value = textInputs[slide.id] || '';
      inp.placeholder = 'Ketik jawaban Anda di sini...';
      inp.style.cssText = 'width:100%;padding:12px 14px;border:2px solid #CBD5E1;border-radius:12px;font-size:14px';
      inp.oninput = (ev) => { textInputs[slide.id] = ev.target.value; };
      body.appendChild(inp);
    } else if (isPoll) {
      const curSel = selectedOpts[slide.id] || [];
      const voted = Boolean(pollVoted[slide.id]);
      const counts = pollVotes[slide.id] || {};
      const totalV = q.options.reduce((sum, o) => sum + (counts[o.id] || 0), 0);
      q.options.forEach((opt, i) => {
        const row = document.createElement('div');
        row.className = 'quiz-opt' + (curSel.includes(opt.id) ? ' selected' : '');
        row.style.flexDirection = 'column';
        row.style.alignItems = 'stretch';
        const top = document.createElement('div');
        top.style.cssText = 'display:flex;justify-content:space-between;align-items:center';
        top.textContent = String.fromCharCode(65 + i) + '. ' + opt.text;
        if (voted) {
          const pctV = totalV > 0 ? Math.round(((counts[opt.id] || 0) / totalV) * 100) : 0;
          const sp = document.createElement('span');
          sp.textContent = pctV + '% (' + (counts[opt.id] || 0) + ')';
          top.appendChild(sp);
        }
        row.appendChild(top);
        if (voted) {
          const bar = document.createElement('div');
          bar.className = 'poll-bar';
          const fill = document.createElement('div');
          const pctV = totalV > 0 ? Math.round(((counts[opt.id] || 0) / totalV) * 100) : 0;
          fill.style.width = pctV + '%';
          bar.appendChild(fill);
          row.appendChild(bar);
        }
        row.onclick = () => {
          if (voted) return;
          selectedOpts[slide.id] = q.pollAllowMultiple
            ? (curSel.includes(opt.id) ? curSel.filter(x => x !== opt.id) : [...curSel, opt.id])
            : [opt.id];
          render();
        };
        body.appendChild(row);
      });
    } else {
      const curSel = selectedOpts[slide.id] || [];
      const tilePalette = ['${accent}', '#0D9488', '#4F46E5', '#D97706', '#DB2777', '#059669'];
      const optGrid = document.createElement('div');
      optGrid.className = 'quiz-grid';
      q.options.forEach((opt, i) => {
        const isSel = curSel.includes(opt.id);
        const row = document.createElement('div');
        row.className = 'quiz-opt' + (isSel ? ' selected' : '');
        const left = document.createElement('div');
        left.style.cssText = 'display:flex;align-items:center;gap:12px;min-width:0';
        const tile = document.createElement('span');
        tile.className = 'quiz-tile';
        tile.style.background = isSel ? 'rgba(255,255,255,0.24)' : tilePalette[i % tilePalette.length];
        tile.textContent = String.fromCharCode(65 + i);
        const txt = document.createElement('span');
        txt.textContent = opt.text;
        left.appendChild(tile);
        left.appendChild(txt);
        const check = document.createElement('span');
        check.style.cssText = 'width:22px;height:22px;border-radius:999px;border:2px solid ' + (isSel ? 'rgba(255,255,255,0.65)' : '#CBD5E1') + ';background:' + (isSel ? 'rgba(255,255,255,0.24)' : 'transparent') + ';display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;flex-shrink:0';
        check.textContent = isSel ? '✓' : '';
        row.appendChild(left);
        row.appendChild(check);
        row.onclick = () => {
          selectedOpts[slide.id] = q.quizType === 'multi-select'
            ? (curSel.includes(opt.id) ? curSel.filter(x => x !== opt.id) : [...curSel, opt.id])
            : [opt.id];
          render();
        };
        optGrid.appendChild(row);
      });
      body.appendChild(optGrid);
    }

    if (quizResults[slide.id]) {
      const fb = document.createElement('div');
      fb.className = 'feedback ' + (quizResults[slide.id].ok ? 'ok' : 'err');
      fb.textContent = quizResults[slide.id].ok
        ? (q.correctFeedback || 'Jawaban Anda benar!')
        : (q.incorrectFeedback || 'Jawaban belum tepat.');
      body.appendChild(fb);
    }

    box.appendChild(body);

    const foot = document.createElement('div');
    foot.className = 'quiz-foot';
    const statusSpan = document.createElement('span');
    statusSpan.style.cssText = 'font-size:12px;color:#64748B;font-weight:600';
    statusSpan.textContent = isPoll
      ? (pollVoted[slide.id] ? 'Terima kasih, suara Anda tercatat.' : 'Pilih opsi lalu klik Kirim Suara.')
      : (quizResults[slide.id] ? 'Skor modul saat ini: ' + calcTotalScore() + '%' : 'Lengkapi jawaban lalu klik Kirim.');
    foot.appendChild(statusSpan);

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:8px';

    const submit = document.createElement('button');
    submit.className = 'btn btn-primary';
    submit.textContent = isPoll ? 'Kirim Suara' : 'Kirim Jawaban';
    submit.onclick = () => {
      if (isPoll) {
        const sel = selectedOpts[slide.id] || [];
        if (sel.length === 0) return;
        const nextC = { ...(pollVotes[slide.id] || {}) };
        sel.forEach(id => { nextC[id] = (nextC[id] || 0) + 1; });
        pollVotes[slide.id] = nextC;
        pollVoted[slide.id] = true;
        render();
        return;
      }
      let ok = false;
      let studentResp = '';
      if (q.quizType === 'drag-drop') {
        const map = ddPlacements[slide.id] || {};
        ok = q.options.length > 0 && q.options.every(o => (map[o.id] || '').trim() === ((o.dropZone || o.matchTarget) || '').trim());
        studentResp = q.options.map(o => o.text + '=' + (map[o.id] || '-')).join(';');
      } else if (q.quizType === 'matching') {
        const mMap = matchSelections[slide.id] || {};
        ok = q.options.length > 0 && q.options.every(o => (mMap[o.id] || '').trim() === ((o.matchTarget || o.dropZone) || '').trim());
        studentResp = q.options.map(o => o.text + '=' + (mMap[o.id] || '-')).join(';');
      } else if (q.quizType === 'sequence') {
        const ord = seqOrders[slide.id] || q.options.map(o => o.id);
        const expected = [...q.options].sort((a, b) => (a.correctOrder || 0) - (b.correctOrder || 0)).map(o => o.id);
        ok = ord.length === expected.length && ord.every((id, i) => id === expected[i]);
        studentResp = ord.join('>');
      } else if (q.quizType === 'numeric-scale') {
        const val = Number(scaleValues[slide.id] ?? 0);
        const target = Number(q.scaleCorrectValue ?? q.scaleMax ?? 5);
        const tol = Number(q.scaleTolerance ?? 0);
        ok = Math.abs(val - target) <= tol;
        studentResp = String(val);
      } else if (q.quizType === 'fill-blank') {
        const ans = (textInputs[slide.id] || '').trim().toLowerCase();
        const accepted = (q.acceptedAnswers || []).map(a => a.trim().toLowerCase());
        ok = ans.length > 0 && accepted.includes(ans);
        studentResp = ans;
      } else {
        const sel = selectedOpts[slide.id] || [];
        const correctIds = q.options.filter(o => o.isCorrect).map(o => o.id);
        ok = sel.length > 0 && (q.quizType === 'multi-select'
          ? sel.length === correctIds.length && correctIds.every(id => sel.includes(id))
          : correctIds.includes(sel[0]));
        studentResp = sel.join(',');
      }
      const earned = ok ? (q.points || 25) : 0;
      quizResults[slide.id] = { ok, earned };
      const total = calcTotalScore();
      const passed = total >= (COURSE.settings.passingScore || 70);
      const scormType = (q.quizType === 'drag-drop' || q.quizType === 'matching') ? 'matching' : q.quizType === 'sequence' ? 'sequencing' : q.quizType === 'numeric-scale' ? 'numeric' : q.quizType === 'fill-blank' ? 'fill-in' : q.quizType === 'true-false' ? 'true-false' : 'choice';
      window.ArtikulasiLMS && window.ArtikulasiLMS.recordInteraction(slide.id, scormType, studentResp, ok, earned, q.points || 25, q.question);
      window.ArtikulasiLMS && window.ArtikulasiLMS.reportScore(total, passed, false);
      persistResumeState();
      render();
    };
    actions.appendChild(submit);

    if (quizResults[slide.id] || pollVoted[slide.id]) {
      const cont = document.createElement('button');
      cont.className = 'btn btn-lanjut-pulse';
      cont.textContent = idx < COURSE.slides.length - 1 ? 'Lanjut →' : 'Lihat Rekap Skor →';
      cont.onclick = () => {
        if (idx < COURSE.slides.length - 1) { idx++; activeOverlayId = null; persistResumeState(); render(); }
        else { showFinalSummary(); }
      };
      actions.appendChild(cont);
    }

    foot.appendChild(actions);
    box.appendChild(foot);
    stage.appendChild(box);
  }

  const scormMuteBtn = document.getElementById('scormMuteBtn');
  if (scormMuteBtn) {
    scormMuteBtn.onclick = () => {
      masterMuted = !masterMuted;
      syncMuteUiAndMedia();
    };
  }
  const scormReplayBtn = document.getElementById('scormReplayBtn');
  if (scormReplayBtn) {
    scormReplayBtn.onclick = () => {
      showSummary = false;
      activeOverlayId = null;
      replayNonce++;
      render();
    };
  }
  syncMuteUiAndMedia();

  if (!CHROMELESS) {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    if (prevBtn) prevBtn.onclick = () => { if (idx > 0) { idx--; activeOverlayId = null; showSummary = false; persistResumeState(); render(); } };
    if (nextBtn) nextBtn.onclick = () => {
      if (idx < COURSE.slides.length - 1) { idx++; activeOverlayId = null; showSummary = false; persistResumeState(); render(); }
      else { showFinalSummary(); }
    };
  }

  if (CHROMELESS) {
    const dockPrev = document.getElementById('dockPrevBtn');
    const dockNext = document.getElementById('dockNextBtn');
    if (dockPrev) dockPrev.onclick = () => { if (idx > 0) { idx--; activeOverlayId = null; showSummary = false; persistResumeState(); render(); } };
    if (dockNext) dockNext.onclick = () => {
      if (idx < COURSE.slides.length - 1) { idx++; activeOverlayId = null; showSummary = false; persistResumeState(); render(); }
      else { showFinalSummary(); }
    };
  }

  // Smart keyboard slide navigation for learners (respects Smart Auto-Hide so interactive slide buttons aren't bypassed)
  window.addEventListener('keydown', (e) => {
    if (showSummary) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (CHROMELESS && !shouldShowChromelessDock(COURSE.slides[idx])) return;
    if (e.key === 'ArrowRight') {
      if (idx < COURSE.slides.length - 1) {
        idx++;
        activeOverlayId = null;
        persistResumeState();
        render();
      } else {
        showFinalSummary();
      }
    } else if (e.key === 'ArrowLeft') {
      if (idx > 0) {
        idx--;
        activeOverlayId = null;
        persistResumeState();
        render();
      }
    }
  });

  // Touch swipe navigation on plain reading slides (HP/Tablet) — disabled on interactive/quiz slides
  (function bindTouchSwipe() {
    const stageOuter = document.getElementById('stageOuter');
    if (!stageOuter) return;
    let swipeStart = null;
    stageOuter.addEventListener('touchstart', (ev) => {
      if (!ev.touches || ev.touches.length !== 1) { swipeStart = null; return; }
      if (showSummary || activeOverlayId) { swipeStart = null; return; }
      if (CHROMELESS && !shouldShowChromelessDock(COURSE.slides[idx])) { swipeStart = null; return; }
      const target = ev.target;
      const ignored = target && typeof target.closest === 'function' && Boolean(
        target.closest('button, a, input, textarea, select, [role="button"], [contenteditable="true"], .trigger-tactile-press')
      );
      if (ignored) { swipeStart = null; return; }
      swipeStart = { x: ev.touches[0].clientX, y: ev.touches[0].clientY, t: Date.now() };
    }, { passive: true });

    stageOuter.addEventListener('touchend', (ev) => {
      if (!swipeStart || !ev.changedTouches || ev.changedTouches.length !== 1) { swipeStart = null; return; }
      const end = ev.changedTouches[0];
      const dx = end.clientX - swipeStart.x;
      const dy = end.clientY - swipeStart.y;
      const elapsed = Date.now() - swipeStart.t;
      swipeStart = null;
      if (elapsed > 900 || Math.abs(dx) < 52 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      if (CHROMELESS && !shouldShowChromelessDock(COURSE.slides[idx])) return;
      if (dx < 0) {
        if (idx < COURSE.slides.length - 1) { idx++; activeOverlayId = null; persistResumeState(); render(); }
        else { showFinalSummary(); }
      } else if (dx > 0 && idx > 0) {
        idx--; activeOverlayId = null; persistResumeState(); render();
      }
    }, { passive: true });
  })();

  // Resume progress from SCORM suspend_data or localStorage
  (function checkResume() {
    const behavior = (COURSE.settings && COURSE.settings.resumeBehavior) || 'prompt';
    if (behavior === 'never') { render(); return; }
    const saved = window.ArtikulasiLMS && window.ArtikulasiLMS.loadSuspendData();
    const hasProgress = saved && typeof saved.idx === 'number' && saved.idx > 0 && saved.idx < COURSE.slides.length;
    const applySaved = function() {
      idx = saved.idx;
      if (saved.vars) Object.assign(runtimeVars, saved.vars);
      if (saved.states) Object.assign(elementStates, saved.states);
      if (saved.quizResults) Object.assign(quizResults, saved.quizResults);
      if (saved.pollVoted) Object.assign(pollVoted, saved.pollVoted);
      if (saved.pollVotes) Object.assign(pollVotes, saved.pollVotes);
      render();
    };
    if (hasProgress && behavior === 'always') {
      applySaved();
    } else if (hasProgress && behavior === 'prompt') {
      render();
      const modal = document.createElement('div');
      modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.68);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:999';
      modal.innerHTML = '<div style="background:#fff;color:#0F172A;border-radius:16px;padding:24px;width:380px;max-width:92vw;box-shadow:0 24px 48px rgba(0,0,0,.35);text-align:center"><h3 style="font-size:18px;font-weight:800;margin-bottom:8px">Lanjutkan Belajar?</h3><p style="font-size:13px;color:#475569;margin-bottom:18px">Anda terakhir berada di Slide ' + (saved.idx + 1) + ' dari ' + COURSE.slides.length + '. Lanjutkan dari posisi terakhir?</p><div style="display:flex;gap:10px;justify-content:center"><button id="rsRestart" class="btn">Mulai dari Awal</button><button id="rsContinue" class="btn btn-primary">Lanjutkan</button></div></div>';
      document.body.appendChild(modal);
      document.getElementById('rsContinue').onclick = () => { modal.remove(); applySaved(); };
      document.getElementById('rsRestart').onclick = () => { modal.remove(); window.ArtikulasiLMS && window.ArtikulasiLMS.clearSuspendData(); };
    } else {
      render();
    }
  })();
</script>
</body>
</html>`;
}

export async function buildCourseExportZip(
  course: Course,
  formatOrOptions: ExportFormat | CourseExportOptions
): Promise<{ blob: Blob; filename: string; files: string[] }> {
  const opts: CourseExportOptions =
    typeof formatOrOptions === 'string'
      ? { format: formatOrOptions }
      : formatOrOptions;
  const format = opts.format;

  const zip = new JSZip();
  const effectiveTitle = opts.courseTitle || course.title || 'artikulasi-360-course';
  const slug =
    effectiveTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'artikulasi-course';

  // Externalize & deduplicate large base64 images/audio/video into media/asset-N.*
  const { externalizedCourse, mediaFiles } = extractDataUrlsForZip(course);

  const files: string[] = [];
  const addFile = (name: string, content: string) => {
    zip.file(name, content);
    files.push(name);
  };

  for (const mf of mediaFiles) {
    zip.file(mf.path, mf.base64, { base64: true });
    files.push(mf.path);
  }
  const mediaPaths = mediaFiles.map((m) => m.path);

  addFile('index.html', buildStandalonePlayerHtml(externalizedCourse, format));
  addFile('scormdriver.js', buildScormDriverJs(format, externalizedCourse, opts.lrsEndpoint));
  addFile('course-data.json', JSON.stringify(externalizedCourse, null, 2));

  if (format === 'scorm12') {
    addFile('imsmanifest.xml', generateScorm12Manifest(externalizedCourse, opts, mediaPaths));
  } else if (format === 'scorm2004') {
    addFile('imsmanifest.xml', generateScorm2004Manifest(externalizedCourse, opts, mediaPaths));
  } else if (format === 'xapi') {
    addFile('tincan.xml', generateTinCanXml(externalizedCourse, opts));
  }

  addFile(
    'README-LMS.txt',
    `Artikulasi 360 Export Package (${format.toUpperCase()})\nJudul: ${effectiveTitle}\nSlide: ${course.slides.length}\nAset Media Terekstrak: ${mediaFiles.length} berkas (deduplikasi otomatis)\nPassing Score: ${opts.passingScore ?? course.settings.passingScore}%\nMode Player: ${course.settings.chromelessPlayer !== false ? 'Chromeless Full-Viewport' : 'Classic Player'}\n\nUnggah langsung berkas .zip ini ke Moodle, Canvas, Blackboard, TalentLMS, SCORM Cloud, atau LRS xAPI Anda.\nMendukung SCORM 1.2, SCORM 2004 (4th Edition), xAPI, Resume (cmi.suspend_data), State, Trigger Kondisional, dan seluruh 9 tipe kuis.`
  );

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const suffix =
    format === 'scorm12'
      ? 'scorm12'
      : format === 'scorm2004'
      ? 'scorm2004'
      : format === 'xapi'
      ? 'xapi'
      : 'html5';
  return {
    blob,
    filename: `${slug}-${suffix}.zip`,
    files,
  };
}
