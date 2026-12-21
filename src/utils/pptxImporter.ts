import JSZip from 'jszip';
import { CanvasElement, Slide, SlideMasterConfig } from '../types/course';
import { DEFAULT_SLIDE_MASTER } from '../data/designSystem';

export interface ImportedPptxResult {
  fileName: string;
  courseTitle?: string;
  slides: Slide[];
  extractedImages?: number;
  warnings: string[];
  stats?: {
    slideCount: number;
    imageCount: number;
    shapeCount: number;
    textCount: number;
    mediaCount: number;
    notesCount: number;
    totalElements: number;
    nativeImageCount: number;
    themeColorsLoaded: number;
    masterElementsCount: number;
    rotatedCount: number;
  };
}

export interface ImportedPptxMasterResult {
  master: SlideMasterConfig;
  fileName: string;
  sourceFileName: string;
  themeName: string;
  detectedMajorFont?: string;
  detectedMinorFont?: string;
  hasLogo: boolean;
  hasFooter: boolean;
  palettePreview: string[];
  extractedColors: string[];
  detectedFonts: { heading?: string; body?: string };
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function extractTextRunsFromXml(xml: string): string[] {
  const paragraphs: string[] = [];
  const pMatches = xml.match(/<a:p\b[\s\S]*?<\/a:p>/g) || [];
  for (const p of pMatches) {
    const tMatches = [...p.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)];
    const line = tMatches.map((m) => decodeXmlEntities(m[1])).join('').trim();
    if (line) paragraphs.push(line);
  }
  return paragraphs;
}

export type PptxColorSchemeMap = Record<string, string>;

const DEFAULT_OFFICE_SCHEME: PptxColorSchemeMap = {
  dk1: '#0F172A',
  lt1: '#FFFFFF',
  dk2: '#1E293B',
  lt2: '#F1F5F9',
  accent1: '#0284C7',
  accent2: '#0EA5E9',
  accent3: '#10B981',
  accent4: '#F59E0B',
  accent5: '#6366F1',
  accent6: '#EC4899',
  hlink: '#2563EB',
  folHlink: '#7C3AED',
  tx1: '#0F172A',
  bg1: '#FFFFFF',
  tx2: '#1E293B',
  bg2: '#F1F5F9',
};

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [15, 23, 42];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = clampByte(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    clampByte(hue2rgb(p, q, h + 1 / 3) * 255),
    clampByte(hue2rgb(p, q, h) * 255),
    clampByte(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

function applyPptxColorTransforms(baseHex: string, innerXml: string): string {
  if (!innerXml) return baseHex.toUpperCase();
  const lumModMatch = innerXml.match(/<a:lumMod\s+val="(\d+)"/);
  const lumOffMatch = innerXml.match(/<a:lumOff\s+val="(-?\d+)"/);
  const tintMatch = innerXml.match(/<a:tint\s+val="(\d+)"/);
  const shadeMatch = innerXml.match(/<a:shade\s+val="(\d+)"/);

  let [r, g, b] = hexToRgb(baseHex);

  if (lumModMatch || lumOffMatch) {
    const [h, s, l0] = rgbToHsl(r, g, b);
    let l = l0;
    if (lumModMatch) l = l * (Number(lumModMatch[1]) / 100000);
    if (lumOffMatch) l = l + Number(lumOffMatch[1]) / 100000;
    l = Math.max(0, Math.min(1, l));
    [r, g, b] = hslToRgb(h, s, l);
  }
  if (tintMatch) {
    const f = Math.max(0, Math.min(1, Number(tintMatch[1]) / 100000));
    r = r * f + 255 * (1 - f);
    g = g * f + 255 * (1 - f);
    b = b * f + 255 * (1 - f);
  }
  if (shadeMatch) {
    const f = Math.max(0, Math.min(1, Number(shadeMatch[1]) / 100000));
    r = r * f;
    g = g * f;
    b = b * f;
  }

  return rgbToHex(r, g, b);
}

export function parseThemeColorScheme(themeXml: string): PptxColorSchemeMap {
  const scheme: PptxColorSchemeMap = { ...DEFAULT_OFFICE_SCHEME };
  const clrSchemeMatch = themeXml.match(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/);
  const source = clrSchemeMatch?.[0] || themeXml;
  const slots = [
    'dk1',
    'lt1',
    'dk2',
    'lt2',
    'accent1',
    'accent2',
    'accent3',
    'accent4',
    'accent5',
    'accent6',
    'hlink',
    'folHlink',
  ];
  for (const slot of slots) {
    const slotMatch = source.match(new RegExp(`<a:${slot}\\b[^>]*>([\\s\\S]*?)<\\/a:${slot}>`));
    if (!slotMatch) continue;
    const inner = slotMatch[1];
    const srgb = inner.match(/<a:srgbClr\s+val="([0-9A-Fa-f]{6})"/);
    const sys = inner.match(/<a:sysClr[^>]*lastClr="([0-9A-Fa-f]{6})"/);
    const val = srgb?.[1] || sys?.[1];
    if (val) scheme[slot] = `#${val.toUpperCase()}`;
  }
  scheme.tx1 = scheme.dk1;
  scheme.bg1 = scheme.lt1;
  scheme.tx2 = scheme.dk2;
  scheme.bg2 = scheme.lt2;
  return scheme;
}

export function resolvePptxColor(
  xmlFragment: string,
  schemeMap: PptxColorSchemeMap = DEFAULT_OFFICE_SCHEME
): string | undefined {
  if (!xmlFragment) return undefined;

  const srgbBlock = xmlFragment.match(
    /<a:srgbClr\s+val="([0-9A-Fa-f]{6})"[^>]*>([\s\S]*?)<\/a:srgbClr>/
  );
  if (srgbBlock) {
    return applyPptxColorTransforms(`#${srgbBlock[1].toUpperCase()}`, srgbBlock[2]);
  }
  const srgbSelf = xmlFragment.match(/<a:srgbClr\s+val="([0-9A-Fa-f]{6})"[^>]*\/>/);
  if (srgbSelf) {
    return `#${srgbSelf[1].toUpperCase()}`;
  }

  const schemeBlock = xmlFragment.match(
    /<a:schemeClr\s+val="([a-zA-Z0-9]+)"[^>]*>([\s\S]*?)<\/a:schemeClr>/
  );
  if (schemeBlock) {
    const base = schemeMap[schemeBlock[1]];
    if (base) return applyPptxColorTransforms(base, schemeBlock[2]);
  }
  const schemeSelf = xmlFragment.match(/<a:schemeClr\s+val="([a-zA-Z0-9]+)"[^>]*\/>/);
  if (schemeSelf) {
    const base = schemeMap[schemeSelf[1]];
    if (base) return base.toUpperCase();
  }

  const sysSelf = xmlFragment.match(/<a:sysClr[^>]*lastClr="([0-9A-Fa-f]{6})"/);
  if (sysSelf) return `#${sysSelf[1].toUpperCase()}`;

  return undefined;
}

export function parsePptxGradientFill(
  xmlFragment: string,
  schemeMap: PptxColorSchemeMap = DEFAULT_OFFICE_SCHEME
): { cssGradient: string; firstColor: string; stops: Array<{ color: string; pos: number }> } | undefined {
  const gradMatch = xmlFragment.match(/<a:gradFill\b[\s\S]*?<\/a:gradFill>/);
  if (!gradMatch) return undefined;
  const gradXml = gradMatch[0];
  const gsMatches = [...gradXml.matchAll(/<a:gs\s+pos="(\d+)"[^>]*>([\s\S]*?)<\/a:gs>/g)];
  const stops: Array<{ color: string; pos: number }> = [];
  for (const m of gsMatches) {
    const pos = Math.max(0, Math.min(100, Math.round(Number(m[1]) / 1000)));
    const color = resolvePptxColor(m[2], schemeMap);
    if (color) stops.push({ color, pos });
  }
  if (stops.length < 2) return undefined;
  stops.sort((a, b) => a.pos - b.pos);

  const linMatch = gradXml.match(/<a:lin\b[^>]*\bang="(\d+)"/);
  const ooxmlDeg = linMatch ? Number(linMatch[1]) / 60000 : 0;
  const cssDeg = Math.round((((ooxmlDeg + 90) % 360) + 360) % 360);
  const stopStr = stops.map((s) => `${s.color} ${s.pos}%`).join(', ');
  return {
    cssGradient: `linear-gradient(${cssDeg}deg, ${stopStr})`,
    firstColor: stops[0].color,
    stops,
  };
}

type PptxParsedShape = {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isTitle: boolean;
  prst?: string;
  fillHex?: string;
  fillGradient?: string;
  strokeHex?: string;
  strokeWidth?: number;
  fontSize?: number;
  fontBold?: boolean;
  textColorHex?: string;
  textAlign?: 'left' | 'center' | 'right';
  rotation?: number;
  fromGroup?: boolean;
};

type PptxParsedPic = {
  rId: string;
  name?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
};

type EmuTransform = {
  // Maps child EMU coordinates into root slide EMU coordinates:
  // rootX = offsetX + childX * scaleX
  // rootY = offsetY + childY * scaleY
  offsetX: number;
  offsetY: number;
  scaleX: number;
  scaleY: number;
};

const IDENTITY_EMU_TRANSFORM: EmuTransform = {
  offsetX: 0,
  offsetY: 0,
  scaleX: 1,
  scaleY: 1,
};

function composeGroupTransform(parent: EmuTransform, grpSpPrXml: string): EmuTransform {
  const xfrmMatch = grpSpPrXml.match(/<a:xfrm\b[\s\S]*?<\/a:xfrm>/);
  if (!xfrmMatch) return parent;
  const xfrm = xfrmMatch[0];
  const offMatch = xfrm.match(/<a:off\s+x="(-?\d+)"\s+y="(-?\d+)"/);
  const extMatch = xfrm.match(/<a:ext\s+cx="(\d+)"\s+cy="(\d+)"/);
  const chOffMatch = xfrm.match(/<a:chOff\s+x="(-?\d+)"\s+y="(-?\d+)"/);
  const chExtMatch = xfrm.match(/<a:chExt\s+cx="(\d+)"\s+cy="(\d+)"/);

  const gx = offMatch ? Number(offMatch[1]) : 0;
  const gy = offMatch ? Number(offMatch[2]) : 0;
  const gcx = extMatch ? Math.max(1, Number(extMatch[1])) : 1;
  const gcy = extMatch ? Math.max(1, Number(extMatch[2])) : 1;
  const chx = chOffMatch ? Number(chOffMatch[1]) : 0;
  const chy = chOffMatch ? Number(chOffMatch[2]) : 0;
  const chcx = chExtMatch ? Math.max(1, Number(chExtMatch[1])) : gcx;
  const chcy = chExtMatch ? Math.max(1, Number(chExtMatch[2])) : gcy;

  const localScaleX = gcx / chcx;
  const localScaleY = gcy / chcy;
  const localOffsetX = gx - chx * localScaleX;
  const localOffsetY = gy - chy * localScaleY;

  return {
    offsetX: parent.offsetX + localOffsetX * parent.scaleX,
    offsetY: parent.offsetY + localOffsetY * parent.scaleY,
    scaleX: parent.scaleX * localScaleX,
    scaleY: parent.scaleY * localScaleY,
  };
}

/**
 * Extracts direct top-level XML blocks matching any of `tagNames` inside `containerXml`
 * using proper open/close depth tracking so nested `<p:grpSp>` children aren't matched twice.
 */
function extractDirectXmlBlocks(
  containerXml: string,
  tagNames: string[]
): Array<{ tag: string; xml: string }> {
  const results: Array<{ tag: string; xml: string }> = [];
  const escaped = tagNames.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const openRe = new RegExp(`<(${escaped})(?:\\s[^>]*)?>`, 'g');
  let cursor = 0;

  while (cursor < containerXml.length) {
    openRe.lastIndex = cursor;
    const m = openRe.exec(containerXml);
    if (!m) break;
    const tag = m[1];
    const startIdx = m.index;
    const fullOpen = m[0];
    if (fullOpen.endsWith('/>')) {
      results.push({ tag, xml: fullOpen });
      cursor = startIdx + fullOpen.length;
      continue;
    }

    const tokenRe = new RegExp(
      `<(/?)(${tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?:\\s[^>]*)?(/?)>`,
      'g'
    );
    tokenRe.lastIndex = startIdx + fullOpen.length;
    let depth = 1;
    let endIdx = containerXml.length;
    let tm: RegExpExecArray | null;
    while ((tm = tokenRe.exec(containerXml)) !== null) {
      const isClose = tm[1] === '/';
      const isSelfClose = tm[3] === '/';
      if (isSelfClose) continue;
      if (isClose) depth -= 1;
      else depth += 1;
      if (depth === 0) {
        endIdx = tm.index + tm[0].length;
        break;
      }
    }
    results.push({ tag, xml: containerXml.slice(startIdx, endIdx) });
    cursor = endIdx;
  }
  return results;
}

function mapPptxPrstToShapeVariant(prst?: string): CanvasElement['shapeVariant'] | null {
  switch ((prst || '').toLowerCase()) {
    case 'rect':
      return 'rectangle';
    case 'roundrect':
      return 'rounded-rect';
    case 'ellipse':
      return 'circle';
    case 'triangle':
    case 'rttriangle':
      return 'triangle';
    case 'diamond':
      return 'diamond';
    case 'pentagon':
      return 'pentagon';
    case 'hexagon':
      return 'hexagon';
    case 'star5':
    case 'star4':
      return 'star';
    case 'rightarrow':
      return 'arrow-right';
    case 'leftarrow':
      return 'arrow-left';
    case 'wedgerectcallout':
    case 'wedgeroundrectcallout':
      return 'speech-bubble';
    default:
      return null;
  }
}

function extractSlideShapesAndPics(
  slideXml: string,
  schemeMap: PptxColorSchemeMap,
  slideWidthEmu = 9144000,
  slideHeightEmu = 5143500
): { shapes: PptxParsedShape[]; pics: PptxParsedPic[]; groupedCount: number; rotatedCount: number } {
  const shapes: PptxParsedShape[] = [];
  const pics: PptxParsedPic[] = [];
  let groupedCount = 0;
  let rotatedCount = 0;
  let shapeSeq = 0;

  const EMU_PER_STAGE_X = slideWidthEmu / 960;
  const EMU_PER_STAGE_Y = slideHeightEmu / 540;

  const spTreeMatch = slideXml.match(/<p:spTree\b[^>]*>([\s\S]*)<\/p:spTree>/);
  const rootBody = spTreeMatch ? spTreeMatch[1] : slideXml;

  const parseShapeNode = (sp: string, transform: EmuTransform, fromGroup: boolean) => {
    const idx = shapeSeq++;
    const lines = extractTextRunsFromXml(sp);
    const prstMatch = sp.match(/<a:prstGeom\s+prst="([^"]+)"/);
    const prst = prstMatch?.[1];
    const spPrMatch = sp.match(/<p:spPr\b[\s\S]*?<\/p:spPr>/);
    const spPr = spPrMatch?.[0] || '';

    // Exclude <a:ln> when checking shape fill so outline color is never mistaken for fill
    const spPrNoLn = spPr.replace(/<a:ln\b[\s\S]*?<\/a:ln>/g, '');
    const solidFillMatch = spPrNoLn.match(/<a:solidFill\b[\s\S]*?<\/a:solidFill>/);
    const gradFill = parsePptxGradientFill(spPrNoLn, schemeMap);
    const fillHex = solidFillMatch
      ? resolvePptxColor(solidFillMatch[0], schemeMap)
      : gradFill?.firstColor;

    const lnMatch = spPr.match(/<a:ln\b[^>]*>[\s\S]*?<\/a:ln>/);
    const lnSolidMatch = lnMatch?.[0].match(/<a:solidFill\b[\s\S]*?<\/a:solidFill>/);
    const strokeHex = lnSolidMatch ? resolvePptxColor(lnSolidMatch[0], schemeMap) : undefined;
    const lnWMatch = lnMatch?.[0].match(/\bw="(\d+)"/);

    const hasVisualShape =
      Boolean(fillHex || gradFill || strokeHex) && Boolean(mapPptxPrstToShapeVariant(prst));
    if (lines.length === 0 && !hasVisualShape) return;

    const isTitle =
      !fromGroup &&
      (/type="(?:title|ctrTitle|subTitle)"/i.test(sp) ||
        (idx === 0 && lines.length > 0 && !hasVisualShape));

    const xfrmMatch = spPr.match(/<a:xfrm\b([^>]*)>([\s\S]*?)<\/a:xfrm>/);
    const offMatch = (xfrmMatch?.[2] || sp).match(/<a:off\s+x="(-?\d+)"\s+y="(-?\d+)"/);
    const extMatch = (xfrmMatch?.[2] || sp).match(/<a:ext\s+cx="(\d+)"\s+cy="(\d+)"/);
    const rotMatch = xfrmMatch?.[1]?.match(/\brot="(-?\d+)"/);
    const rotation = rotMatch ? Math.round(Number(rotMatch[1]) / 60000) % 360 : undefined;
    if (rotation) rotatedCount++;

    const rawX = offMatch ? Number(offMatch[1]) : null;
    const rawY = offMatch ? Number(offMatch[2]) : null;
    const rawCx = extMatch ? Number(extMatch[1]) : null;
    const rawCy = extMatch ? Number(extMatch[2]) : null;

    const mappedX =
      rawX !== null
        ? Math.round((transform.offsetX + rawX * transform.scaleX) / EMU_PER_STAGE_X)
        : 56;
    const mappedY =
      rawY !== null
        ? Math.round((transform.offsetY + rawY * transform.scaleY) / EMU_PER_STAGE_Y)
        : isTitle
        ? 48
        : 128 + idx * 78;
    const width =
      rawCx !== null
        ? Math.max(36, Math.min(940, Math.round((rawCx * transform.scaleX) / EMU_PER_STAGE_X)))
        : 820;
    const height =
      rawCy !== null
        ? Math.max(28, Math.min(520, Math.round((rawCy * transform.scaleY) / EMU_PER_STAGE_Y)))
        : isTitle
        ? 68
        : 130;

    const rPrMatch =
      sp.match(/<a:rPr\b([^>]*)>([\s\S]*?)<\/a:rPr>/) || sp.match(/<a:rPr\b([^>]*)\/>/);
    const szMatch = rPrMatch?.[1]?.match(/\bsz="(\d+)"/);
    const boldMatch = rPrMatch?.[1]?.match(/\bb="1"/);
    const rPrSolid = rPrMatch?.[2]?.match(/<a:solidFill\b[\s\S]*?<\/a:solidFill>/);
    const textColorHex = rPrSolid
      ? resolvePptxColor(rPrSolid[0], schemeMap)
      : rPrMatch?.[2]
      ? resolvePptxColor(rPrMatch[2], schemeMap)
      : undefined;
    const algnMatch = sp.match(/<a:pPr\b[^>]*algn="([^"]+)"/);
    const textAlign: 'left' | 'center' | 'right' | undefined =
      algnMatch?.[1] === 'ctr'
        ? 'center'
        : algnMatch?.[1] === 'r'
        ? 'right'
        : algnMatch?.[1] === 'l'
        ? 'left'
        : undefined;

    if (fromGroup) groupedCount++;

    shapes.push({
      text: lines.join('\n'),
      x: Math.max(0, Math.min(920, mappedX)),
      y: Math.max(0, Math.min(510, mappedY)),
      width,
      height,
      isTitle,
      prst,
      fillHex,
      fillGradient: gradFill?.cssGradient,
      strokeHex,
      strokeWidth: lnWMatch ? Math.max(1, Math.min(8, Math.round(Number(lnWMatch[1]) / 12700))) : undefined,
      fontSize: szMatch ? Math.max(11, Math.min(48, Math.round(Number(szMatch[1]) / 100))) : undefined,
      fontBold: Boolean(boldMatch),
      textColorHex,
      textAlign,
      rotation,
      fromGroup,
    });
  };

  const parsePicNode = (pic: string, transform: EmuTransform) => {
    const rIdMatch = pic.match(/<a:blip\b[^>]*r:embed="([^"]+)"/);
    if (!rIdMatch) return;
    const nameMatch = pic.match(/<p:cNvPr\b[^>]*name="([^"]+)"/);
    const spPrMatch = pic.match(/<p:spPr\b[\s\S]*?<\/p:spPr>/);
    const spPr = spPrMatch?.[0] || pic;
    const xfrmMatch = spPr.match(/<a:xfrm\b([^>]*)>([\s\S]*?)<\/a:xfrm>/);
    const offMatch = (xfrmMatch?.[2] || spPr).match(/<a:off\s+x="(-?\d+)"\s+y="(-?\d+)"/);
    const extMatch = (xfrmMatch?.[2] || spPr).match(/<a:ext\s+cx="(\d+)"\s+cy="(\d+)"/);
    const rotMatch = xfrmMatch?.[1]?.match(/\brot="(-?\d+)"/);
    const rotation = rotMatch ? Math.round(Number(rotMatch[1]) / 60000) % 360 : undefined;
    if (rotation) rotatedCount++;

    const rawX = offMatch ? Number(offMatch[1]) : 4950000;
    const rawY = offMatch ? Number(offMatch[2]) : 914400;
    const rawCx = extMatch ? Number(extMatch[1]) : 3714750;
    const rawCy = extMatch ? Number(extMatch[2]) : 2952750;

    pics.push({
      rId: rIdMatch[1],
      name: nameMatch?.[1],
      x: Math.max(0, Math.min(920, Math.round((transform.offsetX + rawX * transform.scaleX) / EMU_PER_STAGE_X))),
      y: Math.max(0, Math.min(510, Math.round((transform.offsetY + rawY * transform.scaleY) / EMU_PER_STAGE_Y))),
      width: Math.max(40, Math.min(960, Math.round((rawCx * transform.scaleX) / EMU_PER_STAGE_X))),
      height: Math.max(40, Math.min(540, Math.round((rawCy * transform.scaleY) / EMU_PER_STAGE_Y))),
      rotation,
    });
  };

  const walkContainer = (containerXml: string, transform: EmuTransform, inGroup: boolean) => {
    const children = extractDirectXmlBlocks(containerXml, ['p:sp', 'p:grpSp', 'p:pic']);
    for (const child of children) {
      if (child.tag === 'p:sp') {
        parseShapeNode(child.xml, transform, inGroup);
      } else if (child.tag === 'p:pic') {
        parsePicNode(child.xml, transform);
      } else if (child.tag === 'p:grpSp') {
        const innerStart = child.xml.indexOf('>') + 1;
        const innerEnd = child.xml.lastIndexOf('</p:grpSp>');
        const innerXml = innerEnd > innerStart ? child.xml.slice(innerStart, innerEnd) : '';
        const grpPrMatch = innerXml.match(/<p:grpSpPr\b[\s\S]*?<\/p:grpSpPr>/);
        const nextTransform = grpPrMatch
          ? composeGroupTransform(transform, grpPrMatch[0])
          : transform;
        walkContainer(innerXml, nextTransform, true);
      }
    }
  };

  walkContainer(rootBody, IDENTITY_EMU_TRANSFORM, false);
  return { shapes, pics, groupedCount, rotatedCount };
}

function extractTablesFromXml(
  xml: string,
  slideWidthEmu = 9144000,
  slideHeightEmu = 5143500
): Array<{
  rows: string[][];
  x: number;
  y: number;
  width: number;
  height: number;
}> {
  const tables: Array<{ rows: string[][]; x: number; y: number; width: number; height: number }> = [];
  const gfMatches = xml.match(/<p:graphicFrame\b[\s\S]*?<\/p:graphicFrame>/g) || [];
  const EMU_PER_STAGE_X = slideWidthEmu / 960;
  const EMU_PER_STAGE_Y = slideHeightEmu / 540;

  for (const gf of gfMatches) {
    const tblMatch = gf.match(/<a:tbl\b[\s\S]*?<\/a:tbl>/);
    if (!tblMatch) continue;
    const trMatches = tblMatch[0].match(/<a:tr\b[\s\S]*?<\/a:tr>/g) || [];
    const rows: string[][] = [];
    for (const tr of trMatches) {
      const tcMatches = tr.match(/<a:tc\b[\s\S]*?<\/a:tc>/g) || [];
      const rowCells = tcMatches.map((tc) => extractTextRunsFromXml(tc).join(' ').trim());
      if (rowCells.length > 0) rows.push(rowCells);
    }
    if (rows.length === 0) continue;
    const offMatch = gf.match(/<a:off\s+x="(\d+)"\s+y="(\d+)"/);
    const extMatch = gf.match(/<a:ext\s+cx="(\d+)"\s+cy="(\d+)"/);
    tables.push({
      rows,
      x: offMatch ? Math.max(20, Math.min(600, Math.round(Number(offMatch[1]) / EMU_PER_STAGE_X))) : 48,
      y: offMatch ? Math.max(40, Math.min(360, Math.round(Number(offMatch[2]) / EMU_PER_STAGE_Y))) : 120,
      width: extMatch ? Math.max(240, Math.min(864, Math.round(Number(extMatch[1]) / EMU_PER_STAGE_X))) : 840,
      height: extMatch ? Math.max(110, Math.min(360, Math.round(Number(extMatch[2]) / EMU_PER_STAGE_Y))) : Math.min(340, rows.length * 46),
    });
  }
  return tables;
}

export async function parsePptxBuffer(
  buffer: ArrayBuffer | Uint8Array,
  fileName = 'Presentasi.pptx',
  sceneId = 'scene-1',
  startingSlideNum = 1
): Promise<ImportedPptxResult> {
  const zip = await JSZip.loadAsync(buffer);
  const warnings: string[] = [];

  const slidePaths = Object.keys(zip.files)
    .filter((p) => /^ppt\/slides\/slide\d+\.xml$/i.test(p))
    .sort((a, b) => {
      const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] || 0);
      const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] || 0);
      return na - nb;
    });

  if (slidePaths.length === 0) {
    throw new Error('Berkas .pptx tidak memiliki slide XML yang valid.');
  }

  let slideWidthEmu = 9144000;
  let slideHeightEmu = 5143500;
  const presFile = zip.file('ppt/presentation.xml');
  if (presFile) {
    const presXml = await presFile.async('string');
    const szMatch = presXml.match(/<p:sldSz\b[^>]*cx="(\d+)"[^>]*cy="(\d+)"/);
    if (szMatch) {
      slideWidthEmu = Math.max(1000000, Number(szMatch[1]));
      slideHeightEmu = Math.max(1000000, Number(szMatch[2]));
    }
  }

  let schemeMap: PptxColorSchemeMap = { ...DEFAULT_OFFICE_SCHEME };
  let themeColorsLoaded = 0;
  const themeFile = zip.file('ppt/theme/theme1.xml');
  if (themeFile) {
    const themeXml = await themeFile.async('string');
    schemeMap = parseThemeColorScheme(themeXml);
    themeColorsLoaded = Object.keys(schemeMap).length;
  }
  const themeAccent = schemeMap.accent1 || '#0284C7';

  let extractedImages = 0;
  let shapeCount = 0;
  let textCount = 0;
  let mediaCount = 0;
  let notesCount = 0;
  let totalElements = 0;
  let rotatedCount = 0;
  const uid = Date.now().toString(36);
  const slides: Slide[] = [];

  for (let i = 0; i < slidePaths.length; i++) {
    const spath = slidePaths[i];
    const slideNum = Number(spath.match(/slide(\d+)\.xml/i)?.[1] || i + 1);
    const xml = await zip.file(spath)!.async('string');

    let bgColor = schemeMap.bg1 || '#FFFFFF';
    let bgGradient: string | undefined;
    const bgBlockMatch = xml.match(/<p:bg\b[\s\S]*?<\/p:bg>/);
    if (bgBlockMatch) {
      const parsedBgGrad = parsePptxGradientFill(bgBlockMatch[0], schemeMap);
      if (parsedBgGrad) {
        bgGradient = parsedBgGrad.cssGradient;
        bgColor = parsedBgGrad.firstColor;
      } else {
        const resolvedBg = resolvePptxColor(bgBlockMatch[0], schemeMap);
        if (resolvedBg) bgColor = resolvedBg;
      }
    }
    const [br, bgG, bb] = hexToRgb(bgColor);
    const isDark = br * 0.299 + bgG * 0.587 + bb * 0.114 < 115;

    let notes = '';
    const notesFile = zip.file(`ppt/notesSlides/notesSlide${slideNum}.xml`);
    if (notesFile) {
      const nXml = await notesFile.async('string');
      notes = extractTextRunsFromXml(nXml).join(' ').trim();
      if (notes) notesCount++;
    }

    const { shapes: parsedBlocks, pics: parsedPics, rotatedCount: slideRot } =
      extractSlideShapesAndPics(xml, schemeMap, slideWidthEmu, slideHeightEmu);
    rotatedCount += slideRot;

    const elements: CanvasElement[] = [];
    let importedSlideAudio: Slide['audio'] | undefined;

    const relsFile = zip.file(`ppt/slides/_rels/slide${slideNum}.xml.rels`);
    if (relsFile) {
      const relsXml = await relsFile.async('string');
      const relById = new Map<string, string>();
      for (const m of relsXml.matchAll(/<Relationship\b[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/gi)) {
        relById.set(m[1], m[2]);
      }

      const placedTargets = new Set<string>();
      // Place images that have explicit <p:pic> transforms (including inside <p:grpSp>)
      for (let pIdx = 0; pIdx < parsedPics.length; pIdx++) {
        const pic = parsedPics[pIdx];
        const target = relById.get(pic.rId);
        if (!target || !/media\//i.test(target)) continue;
        const mediaName = target.replace(/^.*media\//i, '');
        const mediaEntry = zip.file(`ppt/media/${mediaName}`);
        if (!mediaEntry) continue;
        const ext = mediaName.split('.').pop()?.toLowerCase() || '';
        if (!['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) continue;
        const mime =
          ext === 'jpg' || ext === 'jpeg'
            ? 'image/jpeg'
            : ext === 'svg'
            ? 'image/svg+xml'
            : `image/${ext}`;
        const b64 = await mediaEntry.async('base64');
        placedTargets.add(mediaName);
        extractedImages++;
        mediaCount++;
        elements.push({
          id: `pptx-img-${uid}-${i}-p${pIdx}`,
          type: 'image',
          name: pic.name || mediaName,
          x: pic.x,
          y: pic.y,
          width: pic.width,
          height: pic.height,
          rotation: pic.rotation,
          src: `data:${mime};base64,${b64}`,
          alt: pic.name || mediaName,
          imageFit: 'contain',
          borderRadius: 6,
          startTime: 0.2,
          duration: 10,
          animation: { entrance: 'zoom', durationMs: 480, delayMs: 0 },
        });
      }

      const mediaTargets = [...relsXml.matchAll(/Target="\.\.\/media\/([^"]+)"/gi)].map((m) => m[1]);
      for (let mIdx = 0; mIdx < mediaTargets.length; mIdx++) {
        const mediaName = mediaTargets[mIdx];
        if (placedTargets.has(mediaName)) continue;
        const mediaEntry = zip.file(`ppt/media/${mediaName}`);
        if (!mediaEntry) continue;
        const ext = mediaName.split('.').pop()?.toLowerCase() || '';
        if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) {
          const mime =
            ext === 'jpg' || ext === 'jpeg'
              ? 'image/jpeg'
              : ext === 'svg'
              ? 'image/svg+xml'
              : `image/${ext}`;
          const b64 = await mediaEntry.async('base64');
          extractedImages++;
          mediaCount++;
          elements.push({
            id: `pptx-img-${uid}-${i}-${mIdx}`,
            type: 'image',
            name: mediaName,
            x: 520,
            y: 96 + mIdx * 24,
            width: 390,
            height: 310,
            src: `data:${mime};base64,${b64}`,
            alt: mediaName,
            imageFit: 'contain',
            borderRadius: 8,
            startTime: 0.2,
            duration: 10,
            animation: { entrance: 'zoom', durationMs: 480, delayMs: 0 },
          });
        } else if (['mp3', 'wav', 'm4a', 'ogg'].includes(ext)) {
          const mime = ext === 'mp3' ? 'audio/mpeg' : ext === 'm4a' ? 'audio/mp4' : `audio/${ext}`;
          const b64 = await mediaEntry.async('base64');
          mediaCount++;
          if (!importedSlideAudio) {
            importedSlideAudio = {
              id: `pptx-aud-${uid}-${i}-${mIdx}`,
              name: mediaName,
              src: `data:${mime};base64,${b64}`,
              volume: 0.9,
              autostart: true,
              loop: false,
              muted: false,
            };
          }
        } else if (['mp4', 'webm'].includes(ext)) {
          const mime = `video/${ext}`;
          const b64 = await mediaEntry.async('base64');
          mediaCount++;
          elements.push({
            id: `pptx-vid-${uid}-${i}-${mIdx}`,
            type: 'video',
            name: mediaName,
            x: 480,
            y: 110,
            width: 420,
            height: 250,
            src: `data:${mime};base64,${b64}`,
            videoAutoplay: true,
            videoMuted: false,
            videoLoop: false,
            borderRadius: 10,
            startTime: 0,
            duration: 10,
            animation: { entrance: 'fade', durationMs: 420, delayMs: 0 },
          });
        }
      }
    }

    const slideTitle =
      parsedBlocks.find((b) => b.isTitle && b.text)?.text.split('\n')[0].slice(0, 90) ||
      `Slide PPTX ${slideNum}`;

    parsedBlocks.forEach((blk, bIdx) => {
      const shapeVariant = mapPptxPrstToShapeVariant(blk.prst);
      if (shapeVariant && (blk.fillHex || blk.fillGradient || blk.strokeHex)) {
        shapeCount++;
        elements.push({
          id: `pptx-shp-${uid}-${i}-${bIdx}`,
          type: 'shape',
          shapeVariant,
          name: blk.fromGroup ? `Grup Shape ${bIdx + 1}` : `Shape ${bIdx + 1}`,
          x: blk.x,
          y: blk.y,
          width: blk.width,
          height: blk.height,
          rotation: blk.rotation,
          bgColor: blk.fillHex || themeAccent,
          bgGradient: blk.fillGradient,
          backgroundGradient: blk.fillGradient,
          borderColor: blk.strokeHex || 'transparent',
          borderWidth: blk.strokeWidth ?? (blk.strokeHex ? 2 : 0),
          text: blk.text || undefined,
          textColor: blk.textColorHex || '#FFFFFF',
          fontSize: blk.fontSize ?? 15,
          fontWeight: blk.fontBold ? 'bold' : 'semibold',
          textAlign: blk.textAlign ?? 'center',
          startTime: Number((bIdx * 0.25).toFixed(2)),
          duration: 10,
          animation: { entrance: 'zoom', durationMs: 420, delayMs: 0 },
        });
      } else if (blk.text) {
        textCount++;
        elements.push({
          id: `pptx-txt-${uid}-${i}-${bIdx}`,
          type: blk.isTitle ? 'heading' : 'text',
          name: blk.isTitle ? `Judul Slide ${slideNum}` : blk.fromGroup ? `Grup Teks ${bIdx + 1}` : `Teks ${bIdx + 1}`,
          x: blk.x,
          y: blk.y,
          width: blk.width,
          height: blk.height,
          rotation: blk.rotation,
          text: blk.text,
          textColor: blk.textColorHex || (isDark ? '#F8FAFC' : blk.isTitle ? '#0F172A' : '#334155'),
          fontSize: blk.fontSize ?? (blk.isTitle ? 28 : 16),
          fontFamily: blk.isTitle ? 'display' : 'sans',
          fontWeight: blk.fontBold || blk.isTitle ? 'bold' : 'normal',
          textAlign: blk.textAlign ?? 'left',
          lineHeight: 1.45,
          startTime: Number((bIdx * 0.3).toFixed(2)),
          duration: 10,
          animation: {
            entrance: blk.isTitle ? 'fly-top' : 'fly-left',
            durationMs: 460,
            delayMs: 0,
          },
        });
      }
    });

    // Render imported PowerPoint tables (<a:tbl>) into structured card cells
    const tables = extractTablesFromXml(xml, slideWidthEmu, slideHeightEmu);
    tables.forEach((tbl, tIdx) => {
      const colCount = Math.max(1, ...tbl.rows.map((r) => r.length));
      const rowCount = tbl.rows.length;
      const cellW = Math.max(64, Math.floor(tbl.width / colCount));
      const cellH = Math.max(34, Math.floor(tbl.height / rowCount));
      tbl.rows.forEach((row, rIdx) => {
        row.forEach((cellText, cIdx) => {
          const isHeader = rIdx === 0;
          shapeCount++;
          elements.push({
            id: `pptx-tbl-${uid}-${i}-${tIdx}-${rIdx}-${cIdx}`,
            type: 'shape',
            shapeVariant: 'rectangle',
            name: `Tabel B${rIdx + 1}K${cIdx + 1}`,
            x: tbl.x + cIdx * cellW,
            y: tbl.y + rIdx * cellH,
            width: cellW,
            height: cellH,
            bgColor: isHeader ? themeAccent : rIdx % 2 === 1 ? '#FFFFFF' : '#F8FAFC',
            borderColor: '#CBD5E1',
            borderWidth: 1,
            text: cellText || '—',
            textColor: isHeader ? '#FFFFFF' : '#0F172A',
            fontSize: isHeader ? 13 : 12,
            fontWeight: isHeader ? 'bold' : 'normal',
            textAlign: 'left',
            padding: 6,
            startTime: 0.3,
            duration: 10,
            animation: { entrance: 'fade', durationMs: 360, delayMs: 0 },
          });
        });
      });
    });

    if (elements.length === 0) {
      elements.push({
        id: `pptx-empty-${uid}-${i}`,
        type: 'heading',
        name: `Judul Slide ${slideNum}`,
        x: 64,
        y: 64,
        width: 820,
        height: 70,
        text: slideTitle,
        textColor: themeAccent,
        fontSize: 28,
        fontWeight: 'bold',
        startTime: 0,
        duration: 10,
        animation: { entrance: 'fade', durationMs: 450, delayMs: 0 },
      });
    }

    totalElements += elements.length;
    slides.push({
      id: `slide-pptx-${uid}-${i}`,
      sceneId,
      numberLabel: `1.${startingSlideNum + i}`,
      title: slideTitle,
      layoutType: 'content',
      backgroundColor: bgColor,
      backgroundGradient: bgGradient,
      transition: 'fade',
      duration: 10,
      notes,
      audio: importedSlideAudio,
      layers: [
        {
          id: `layer-pptx-${uid}-${i}`,
          name: 'Base Layer',
          kind: 'base',
          elements,
        },
      ],
      triggers: [],
    });
  }

  return {
    fileName,
    courseTitle: slides[0]?.title || fileName.replace(/\.pptx$/i, ''),
    slides,
    extractedImages,
    warnings,
    stats: {
      slideCount: slides.length,
      imageCount: extractedImages,
      mediaCount,
      nativeImageCount: extractedImages,
      shapeCount,
      textCount,
      notesCount,
      totalElements,
      themeColorsLoaded,
      masterElementsCount: 0,
      rotatedCount,
    },
  };
}

export async function createSamplePptxBuffer(): Promise<Uint8Array> {
  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  <Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>
  <Override PartName="/ppt/slides/slide2.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>
  <Override PartName="/ppt/slides/slide3.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>
</Types>`
  );

  const makeSlideXml = (title: string, body: string, bgHex = 'FFFFFF') => `<?xml version="1.0" encoding="UTF-8"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="${bgHex}"/></a:solidFill></p:bgPr></p:bg>
    <p:spTree>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Title"/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="520000" y="480000"/><a:ext cx="8100000" cy="820000"/></a:xfrm></p:spPr>
        <p:txBody><a:p><a:r><a:t>${title}</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="Content"/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="520000" y="1520000"/><a:ext cx="8100000" cy="2800000"/></a:xfrm></p:spPr>
        <p:txBody><a:p><a:r><a:t>${body}</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;

  zip.file(
    'ppt/slides/slide1.xml',
    makeSlideXml(
      'Keamanan Informasi &amp; Anti-Phishing 2026',
      'Panduan cepat mengenali rekayasa sosial, email mencurigakan, dan prosedur pelaporan insiden siber di lingkungan kerja modern.',
      '0F172A'
    )
  );
  zip.file(
    'ppt/slides/slide2.xml',
    makeSlideXml(
      '3 Tanda Utama Email Phishing',
      '1. Alamat pengirim menyerupai domain resmi namun salah eja. 2. Desakan waktu mendadak untuk memasukkan kata sandi. 3. Lampiran atau tautan login di luar portal perusahaan.',
      'FFFFFF'
    )
  );
  zip.file(
    'ppt/slides/slide3.xml',
    makeSlideXml(
      'Langkah Cepat Saat Menemukan Ancaman',
      'Jangan klik tautan apa pun, laporkan segera melalui tombol Report Phishing, dan hubungi tim IT Security untuk verifikasi.',
      'F0F9FF'
    )
  );

  zip.file(
    'ppt/theme/theme1.xml',
    `<?xml version="1.0" encoding="UTF-8"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:themeElements><a:clrScheme name="Artikulasi"><a:accent1><a:srgbClr val="0284C7"/></a:accent1><a:accent2><a:srgbClr val="10B981"/></a:accent2></a:clrScheme></a:themeElements></a:theme>`
  );

  return zip.generateAsync({ type: 'uint8array' });
}

export function createSlidesFromImageDataUrls(
  items: Array<{ name: string; dataUrl: string }>,
  sceneId = 'scene-1',
  startingSlideNum = 1
): Slide[] {
  const uid = Date.now().toString(36);
  return items.map((item, idx) => ({
    id: `slide-img-${uid}-${idx}`,
    sceneId,
    numberLabel: `1.${startingSlideNum + idx}`,
    title: item.name.replace(/\.[^.]+$/, '') || `Slide Gambar ${idx + 1}`,
    layoutType: 'content',
    backgroundColor: '#FFFFFF',
    transition: 'fade',
    duration: 10,
    notes: `Diimpor dari gambar slide: ${item.name}`,
    layers: [
      {
        id: `lyr-img-${uid}-${idx}`,
        name: 'Base Layer',
        kind: 'base',
        elements: [
          {
            id: `el-img-${uid}-${idx}`,
            type: 'image',
            name: item.name,
            x: 0,
            y: 0,
            width: 960,
            height: 540,
            src: item.dataUrl,
            alt: item.name,
            imageFit: 'contain',
            startTime: 0,
            duration: 10,
            animation: { entrance: 'fade', durationMs: 420, delayMs: 0 },
          },
        ],
      },
    ],
    triggers: [],
  }));
}

export async function extractSlideMasterFromPptxFile(
  file: File
): Promise<ImportedPptxMasterResult> {
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);
  const colors: string[] = [];

  const themeFile = zip.file('ppt/theme/theme1.xml');
  let primary = '#0284C7';
  let secondary = '#0EA5E9';
  let themeName = file.name.replace(/\.(pptx|potx)$/i, '');
  let headingFontName: string | undefined;
  let bodyFontName: string | undefined;

  if (themeFile) {
    const xml = await themeFile.async('string');
    const nameMatch = xml.match(/<a:clrScheme\s+name="([^"]+)"/);
    if (nameMatch) themeName = nameMatch[1];

    const srgbs = [...xml.matchAll(/<a:srgbClr\s+val="([0-9A-Fa-f]{6})"/g)].map(
      (m) => `#${m[1].toUpperCase()}`
    );
    for (const c of srgbs) {
      if (!colors.includes(c)) colors.push(c);
    }
    const a1 = xml.match(/<a:accent1>[\s\S]*?val="([0-9A-Fa-f]{6})"/);
    const a2 = xml.match(/<a:accent2>[\s\S]*?val="([0-9A-Fa-f]{6})"/);
    if (a1) primary = `#${a1[1].toUpperCase()}`;
    if (a2) secondary = `#${a2[1].toUpperCase()}`;

    const major = xml.match(/<a:majorFont>[\s\S]*?<a:latin\s+typeface="([^"]+)"/);
    const minor = xml.match(/<a:minorFont>[\s\S]*?<a:latin\s+typeface="([^"]+)"/);
    if (major) headingFontName = major[1];
    if (minor) bodyFontName = minor[1];
  }

  const palette = colors.length > 0 ? colors.slice(0, 8) : [primary, secondary, '#0F172A', '#FFFFFF'];

  return {
    fileName: file.name,
    sourceFileName: file.name,
    themeName,
    detectedMajorFont: headingFontName,
    detectedMinorFont: bodyFontName,
    hasLogo: false,
    hasFooter: true,
    palettePreview: palette,
    extractedColors: palette,
    detectedFonts: { heading: headingFontName, body: bodyFontName },
    master: {
      ...DEFAULT_SLIDE_MASTER,
      enabled: true,
      brandName: themeName,
      primaryColor: primary,
      secondaryColor: secondary,
      accentColor: primary,
      accentBarColor: primary,
      backgroundColor: '#FFFFFF',
    },
  };
}
