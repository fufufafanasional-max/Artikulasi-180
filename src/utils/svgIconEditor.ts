export type IconStyleMode = 'original' | 'flat' | 'outline' | 'filled';
export type IconBadgeShape = 'none' | 'circle' | 'rounded' | 'square';

export function sanitizeIconSvg(rawSvg: string): string {
  if (!rawSvg || !rawSvg.includes('<svg')) return '';
  return rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .trim();
}

export function extractSvgColors(svg: string): string[] {
  const found = new Set<string>();
  const matches = svg.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g);
  for (const m of matches) {
    let hex = m[1].toUpperCase();
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    found.add(`#${hex}`);
  }
  return Array.from(found).slice(0, 12);
}

export function applySvgEdits(
  rawSvg: string,
  options: {
    styleMode?: IconStyleMode;
    colorMap?: Record<string, string>;
    monoColor?: string;
    strokeWidth?: number | null;
    strokeWidthOverride?: number | null;
    flipX?: boolean;
    flipY?: boolean;
    bgShape?: IconBadgeShape;
    bgColor?: string;
  }
): string {
  let svg = sanitizeIconSvg(rawSvg);
  if (!svg) return '';

  if (options.colorMap) {
    for (const [orig, next] of Object.entries(options.colorMap)) {
      if (!orig || !next) continue;
      const re = new RegExp(orig.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      svg = svg.replace(re, next);
    }
  }

  if (options.styleMode === 'outline' && options.monoColor) {
    svg = svg.replace(/fill="(?!none)[^"]*"/gi, 'fill="none"');
    svg = svg.replace(/stroke="[^"]*"/gi, `stroke="${options.monoColor}"`);
  } else if (options.styleMode === 'filled' && options.monoColor) {
    svg = svg.replace(/fill="(?!none)[^"]*"/gi, `fill="${options.monoColor}"`);
  }

  const effectiveStrokeW = options.strokeWidthOverride ?? options.strokeWidth;
  if (typeof effectiveStrokeW === 'number' && effectiveStrokeW > 0) {
    svg = svg.replace(/stroke-width="[^"]*"/gi, `stroke-width="${effectiveStrokeW}"`);
  }

  if (options.flipX || options.flipY) {
    const sx = options.flipX ? -1 : 1;
    const sy = options.flipY ? -1 : 1;
    svg = svg.replace(
      /<svg([^>]*)>/i,
      `<svg$1><g transform="translate(${options.flipX ? 64 : 0},${options.flipY ? 64 : 0}) scale(${sx},${sy})">`
    );
    svg = svg.replace(/<\/svg>/i, '</g></svg>');
  }

  if (options.bgShape && options.bgShape !== 'none') {
    const bg = options.bgColor || '#E0F2FE';
    const bgEl =
      options.bgShape === 'circle'
        ? `<circle cx="32" cy="32" r="30" fill="${bg}"/>`
        : options.bgShape === 'rounded'
        ? `<rect x="2" y="2" width="60" height="60" rx="14" fill="${bg}"/>`
        : `<rect x="2" y="2" width="60" height="60" rx="2" fill="${bg}"/>`;
    svg = svg.replace(/<svg([^>]*)>/i, `<svg$1>${bgEl}`);
  }

  return svg;
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function decodeSvgDataUrl(dataUrl?: string): string | null {
  if (!dataUrl || !dataUrl.startsWith('data:image/svg+xml')) return null;
  try {
    if (dataUrl.includes(';base64,')) {
      const b64 = dataUrl.split(';base64,')[1];
      return atob(b64);
    }
    const comma = dataUrl.indexOf(',');
    if (comma < 0) return null;
    return decodeURIComponent(dataUrl.slice(comma + 1));
  } catch {
    return null;
  }
}
