import { interpolateVariables } from './courseLogic';

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function plainTextToRichHtml(text?: string): string {
  if (!text) return '';
  return escapeHtml(text).replace(/\n/g, '<br/>');
}

export function stripRichTextToPlain(html?: string): string {
  if (!html) return '';
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function sanitizeHrefUrl(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:|#)/i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return '';
}

export function sanitizeRichTextHtml(html?: string): string {
  if (!html) return '';
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\b(?:javascript|vbscript|data):/gi, '')
    .replace(/<a\b([^>]*)>/gi, (_m, attrs: string) => {
      const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const rawHref = hrefMatch ? hrefMatch[1] || hrefMatch[2] || hrefMatch[3] || '' : '';
      const safeHref = sanitizeHrefUrl(rawHref);
      if (!safeHref) return '<span>';
      return `<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer" style="color:#0284C7;text-decoration:underline">`;
    });
}

export function stripInlineColorFromRichHtml(html?: string): string {
  if (!html) return '';
  return html.replace(/color\s*:\s*[^;"']+;?/gi, '');
}

export function interpolateRichTextVariables(
  html: string,
  variables: Record<string, string | number | boolean>
): string {
  return sanitizeRichTextHtml(interpolateVariables(html, variables));
}

export interface RichTextRun {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  color?: string;
}

export interface RichTextBaseStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  color?: string;
}

function decodeHtmlTextEntities(raw: string): string {
  return raw
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code) || 32));
}

/**
 * Parses sanitized rich HTML (bold/italic/underline/strike/span colors/font tags/line breaks)
 * into paragraph arrays of styled runs for deterministic Canvas 2D / MP4 rendering.
 */
export function parseRichTextLines(
  html: string,
  base: RichTextBaseStyle = {}
): RichTextRun[][] {
  if (!html) return [];
  const normalized = html
    .replace(/\r\n/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>\s*<(p|div|li|h[1-6])\b[^>]*>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<(p|div|h[1-6])\b[^>]*>/gi, '')
    .replace(/<li\b[^>]*>/gi, '• ');

  type StyleState = {
    bold: boolean;
    italic: boolean;
    underline: boolean;
    strikethrough: boolean;
    color?: string;
  };

  const stack: StyleState[] = [
    {
      bold: Boolean(base.bold),
      italic: Boolean(base.italic),
      underline: Boolean(base.underline),
      strikethrough: Boolean(base.strikethrough),
      color: base.color,
    },
  ];

  const lines: RichTextRun[][] = [[]];
  const pushText = (chunk: string, st: StyleState) => {
    const decoded = decodeHtmlTextEntities(chunk);
    const parts = decoded.split('\n');
    parts.forEach((part, idx) => {
      if (idx > 0) lines.push([]);
      if (!part) return;
      const curLine = lines[lines.length - 1];
      const prev = curLine[curLine.length - 1];
      if (
        prev &&
        prev.bold === st.bold &&
        prev.italic === st.italic &&
        prev.underline === st.underline &&
        prev.strikethrough === st.strikethrough &&
        prev.color === st.color
      ) {
        prev.text += part;
      } else {
        curLine.push({
          text: part,
          bold: st.bold,
          italic: st.italic,
          underline: st.underline,
          strikethrough: st.strikethrough,
          color: st.color,
        });
      }
    });
  };

  const tokenRegex = /(<\/?[a-zA-Z0-9]+\b[^>]*>)|([^<]+)/g;
  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(normalized)) !== null) {
    const tag = match[1];
    const textChunk = match[2];
    if (textChunk) {
      pushText(textChunk, stack[stack.length - 1]);
      continue;
    }
    if (!tag) continue;
    const isClosing = tag.startsWith('</');
    const isSelfClosing = /\/>$/.test(tag);
    const nameMatch = tag.match(/^<\/?([a-zA-Z0-9]+)/);
    const tagName = (nameMatch?.[1] || '').toLowerCase();

    if (isClosing) {
      if (stack.length > 1) stack.pop();
      continue;
    }
    if (isSelfClosing) continue;

    const parent = stack[stack.length - 1];
    const next: StyleState = { ...parent };

    if (tagName === 'b' || tagName === 'strong') next.bold = true;
    if (tagName === 'i' || tagName === 'em') next.italic = true;
    if (tagName === 'u') next.underline = true;
    if (tagName === 's' || tagName === 'strike' || tagName === 'del') next.strikethrough = true;
    if (tagName === 'a') {
      next.underline = true;
      next.color = '#0284C7';
    }

    const fontColorMatch = tag.match(/\bcolor\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
    if (tagName === 'font' && fontColorMatch) {
      const c = (fontColorMatch[1] || fontColorMatch[2] || fontColorMatch[3] || '').trim();
      if (c) next.color = c;
    }

    const styleAttrMatch = tag.match(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const styleStr = styleAttrMatch ? styleAttrMatch[1] || styleAttrMatch[2] || '' : '';
    if (styleStr) {
      const colorM = styleStr.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
      if (colorM?.[1]) next.color = colorM[1].trim();
      const fwM = styleStr.match(/(?:^|;)\s*font-weight\s*:\s*([^;]+)/i);
      if (fwM?.[1]) {
        const fwVal = fwM[1].trim().toLowerCase();
        if (fwVal === 'bold' || fwVal === 'bolder' || Number(fwVal) >= 600) next.bold = true;
        else if (fwVal === 'normal' || Number(fwVal) < 500) next.bold = false;
      }
      const fsM = styleStr.match(/(?:^|;)\s*font-style\s*:\s*([^;]+)/i);
      if (fsM?.[1]) {
        const fsVal = fsM[1].trim().toLowerCase();
        if (fsVal === 'italic' || fsVal === 'oblique') next.italic = true;
        else if (fsVal === 'normal') next.italic = false;
      }
      const tdM = styleStr.match(/(?:^|;)\s*text-decoration(?:-line)?\s*:\s*([^;]+)/i);
      if (tdM?.[1]) {
        const tdVal = tdM[1].trim().toLowerCase();
        if (tdVal.includes('underline')) next.underline = true;
        if (tdVal.includes('line-through')) next.strikethrough = true;
      }
    }

    stack.push(next);
  }

  // Trim trailing empty line caused by closing </p>/</div>
  while (lines.length > 1 && lines[lines.length - 1].length === 0) {
    lines.pop();
  }
  return lines;
}
