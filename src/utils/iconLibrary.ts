import * as LucideIcons from 'lucide-react';
import React from 'react';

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
