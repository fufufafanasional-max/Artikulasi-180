import * as LucideIcons from 'lucide-react';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

export interface LucideIconRenderProps {
  className?: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}

export function formatIconDisplayName(iconName: string): string {
  return iconName
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .trim();
}

export function getLucideIconComponent(
  name: string
): React.ComponentType<LucideIconRenderProps> | null {
  const registry = LucideIcons as unknown as Record<
    string,
    React.ComponentType<LucideIconRenderProps>
  >;
  return registry[name] ?? null;
}

/**
 * Serializes any Lucide icon into a standalone SVG data URL for SCORM/HTML5 and MP4 export parity.
 */
export function buildLucideIconSvgDataUrl(
  iconName: string,
  color = '#0284C7',
  strokeWidth = 2
): string | null {
  const IconComp = getLucideIconComponent(iconName);
  if (!IconComp) return null;
  try {
    const markup = renderToStaticMarkup(
      React.createElement(IconComp, {
        color,
        strokeWidth,
        size: 64,
      })
    );
    if (!markup || !markup.includes('<svg')) return null;
    const normalized = markup.includes('xmlns=')
      ? markup
      : markup.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(normalized)}`;
  } catch {
    return null;
  }
}
