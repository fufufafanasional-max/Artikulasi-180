import type { CanvasElement, MotionPathConfig, MotionPathType } from '../types/course';

export interface MotionPathPreset {
  id: MotionPathType;
  label: string;
  shortLabel: string;
  description: string;
  defaultConfig: MotionPathConfig;
}

export const MOTION_PATH_PRESETS: MotionPathPreset[] = [
  {
    id: 'none',
    label: 'Tanpa Jalur Gerak',
    shortLabel: 'Tidak Ada',
    description: 'Objek diam di posisinya.',
    defaultConfig: {
      type: 'none',
      dx: 0,
      dy: 0,
      curveHeight: 0,
      durationMs: 1200,
      delayMs: 300,
      easing: 'ease-in-out',
      repeat: false,
      autoReverse: false,
    },
  },
  {
    id: 'line',
    label: 'Garis Lurus',
    shortLabel: 'Lurus',
    description: 'Bergerak lurus mulus dari titik awal ke titik tujuan.',
    defaultConfig: {
      type: 'line',
      dx: 180,
      dy: 0,
      curveHeight: 0,
      durationMs: 1200,
      delayMs: 300,
      easing: 'ease-in-out',
      repeat: false,
      autoReverse: false,
    },
  },
  {
    id: 'arc-up',
    label: 'Lengkung Atas',
    shortLabel: 'Busur ↑',
    description: 'Melompat melengkung ke atas seperti parabola.',
    defaultConfig: {
      type: 'arc-up',
      dx: 180,
      dy: 0,
      curveHeight: 90,
      durationMs: 1300,
      delayMs: 300,
      easing: 'ease-in-out',
      repeat: false,
      autoReverse: false,
    },
  },
  {
    id: 'arc-down',
    label: 'Lengkung Bawah',
    shortLabel: 'Busur ↓',
    description: 'Mengayun melengkung ke bawah menuju tujuan.',
    defaultConfig: {
      type: 'arc-down',
      dx: 180,
      dy: 0,
      curveHeight: 90,
      durationMs: 1300,
      delayMs: 300,
      easing: 'ease-in-out',
      repeat: false,
      autoReverse: false,
    },
  },
  {
    id: 'wave',
    label: 'Gelombang S',
    shortLabel: 'Gelombang',
    description: 'Meluncur bergelombang dinamis sepanjang lintasan.',
    defaultConfig: {
      type: 'wave',
      dx: 200,
      dy: 0,
      curveHeight: 46,
      durationMs: 1600,
      delayMs: 250,
      easing: 'ease-in-out',
      repeat: false,
      autoReverse: false,
    },
  },
  {
    id: 'circle',
    label: 'Orbit Lingkaran',
    shortLabel: 'Orbit',
    description: 'Berputar mengelilingi lintasan elips/lingkaran lalu kembali.',
    defaultConfig: {
      type: 'circle',
      dx: 120,
      dy: 0,
      curveHeight: 60,
      durationMs: 2200,
      delayMs: 200,
      easing: 'linear',
      repeat: true,
      autoReverse: false,
    },
  },
  {
    id: 'bounce-back',
    label: 'Maju & Kembali',
    shortLabel: 'Bolak-Balik',
    description: 'Menuju titik tujuan lalu otomatis kembali ke titik awal.',
    defaultConfig: {
      type: 'bounce-back',
      dx: 150,
      dy: 0,
      curveHeight: 0,
      durationMs: 1500,
      delayMs: 250,
      easing: 'ease-in-out',
      repeat: true,
      autoReverse: true,
    },
  },
];

export function hasActiveMotionPath(path?: MotionPathConfig | null): path is MotionPathConfig {
  return Boolean(path && path.type && path.type !== 'none');
}

export function createMotionPathFromPreset(type: MotionPathType): MotionPathConfig | undefined {
  if (type === 'none') return undefined;
  const preset = MOTION_PATH_PRESETS.find((p) => p.id === type);
  return preset ? { ...preset.defaultConfig } : undefined;
}

export function applyEasing(t: number, easing: MotionPathConfig['easing'] = 'ease-in-out'): number {
  const c = Math.max(0, Math.min(1, t));
  if (easing === 'linear') return c;
  if (easing === 'ease-out') return 1 - Math.pow(1 - c, 3);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Samples local (dx, dy) displacement along a MotionPath at normalized progress [0..1].
 */
export function sampleMotionPathOffset(
  path: MotionPathConfig,
  rawProgress01: number
): { x: number; y: number } {
  if (!hasActiveMotionPath(path)) return { x: 0, y: 0 };
  const p = Math.max(0, Math.min(1, rawProgress01));
  const dx = Number.isFinite(path.dx) ? path.dx : 0;
  const dy = Number.isFinite(path.dy) ? path.dy : 0;
  const curve = Number.isFinite(path.curveHeight) ? Number(path.curveHeight) : 70;

  if (path.type === 'line' || path.type === 'bounce-back') {
    return { x: dx * p, y: dy * p };
  }

  if (path.type === 'arc-up' || path.type === 'arc-down') {
    const sign = path.type === 'arc-up' ? -1 : 1;
    // Quadratic Bezier with midpoint lifted/dropped by curveHeight
    const cx = dx * 0.5;
    const cy = dy * 0.5 + sign * Math.abs(curve);
    const inv = 1 - p;
    const x = 2 * inv * p * cx + p * p * dx;
    const y = 2 * inv * p * cy + p * p * dy;
    return { x, y };
  }

  if (path.type === 'wave') {
    const amp = Math.abs(curve) || 44;
    const perpLen = Math.hypot(dx, dy) || 1;
    const nx = -dy / perpLen;
    const ny = dx / perpLen;
    const wave = Math.sin(p * Math.PI * 2) * amp;
    return {
      x: dx * p + nx * wave,
      y: dy * p + ny * wave,
    };
  }

  if (path.type === 'circle') {
    const rx = Math.max(20, Math.abs(dx) * 0.5 || 60);
    const ry = Math.max(20, Math.abs(curve) || 50);
    const angle = p * Math.PI * 2;
    return {
      x: rx - Math.cos(angle) * rx,
      y: Math.sin(angle) * ry,
    };
  }

  return { x: dx * p, y: dy * p };
}

/**
 * Evaluates live displacement of an element at a specific slide timeline time (seconds).
 */
export function evaluateMotionPathAtTime(
  path: MotionPathConfig | undefined,
  elementStartSec: number,
  currentTimeSec: number
): { x: number; y: number } {
  if (!hasActiveMotionPath(path)) return { x: 0, y: 0 };
  const delaySec = Math.max(0, (path.delayMs ?? 0) / 1000);
  const durSec = Math.max(0.15, (path.durationMs || 1200) / 1000);
  const elapsed = currentTimeSec - (elementStartSec + delaySec);
  if (elapsed <= 0) return { x: 0, y: 0 };

  const shouldReverse = path.autoReverse || path.type === 'bounce-back';
  let norm = 0;

  if (path.repeat) {
    if (shouldReverse) {
      const cycle = (elapsed / durSec) % 2;
      norm = cycle <= 1 ? cycle : 2 - cycle;
    } else {
      norm = (elapsed / durSec) % 1;
    }
  } else {
    if (shouldReverse) {
      const cycle = Math.min(2, elapsed / durSec);
      norm = cycle <= 1 ? cycle : 2 - cycle;
    } else {
      norm = Math.min(1, elapsed / durSec);
    }
  }

  const eased = applyEasing(norm, path.easing);
  return sampleMotionPathOffset(path, eased);
}

/**
 * Generates an SVG path `d` string in canvas coordinates (centered on the element)
 * for visualizing the dashed trajectory and draggable endpoint handle in the editor.
 */
export function buildMotionPathSvgGeometry(
  el: Pick<CanvasElement, 'x' | 'y' | 'width' | 'height'>,
  path: MotionPathConfig
): {
  d: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
} {
  const startX = el.x + el.width / 2;
  const startY = el.y + el.height / 2;
  const steps = path.type === 'line' || path.type === 'bounce-back' ? 2 : 28;
  const pts: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const off = sampleMotionPathOffset(path, p);
    const px = Number((startX + off.x).toFixed(1));
    const py = Number((startY + off.y).toFixed(1));
    pts.push(`${i === 0 ? 'M' : 'L'} ${px} ${py}`);
  }

  const endOff =
    path.type === 'circle'
      ? { x: path.dx, y: path.dy }
      : sampleMotionPathOffset(path, 1);

  return {
    d: pts.join(' '),
    startX,
    startY,
    endX: startX + endOff.x,
    endY: startY + endOff.y,
  };
}

/**
 * Builds sampled Web Animations API keyframes for smooth 60fps playback
 * in PreviewPlayerModal, Canvas Test button, and SCORM HTML5 export.
 */
export function buildMotionPathKeyframes(
  path: MotionPathConfig,
  samples = 24
): Array<{ transform: string; offset: number }> {
  const frames: Array<{ transform: string; offset: number }> = [];
  const total = Math.max(2, samples);
  for (let i = 0; i <= total; i++) {
    const t = i / total;
    const off = sampleMotionPathOffset(path, t);
    frames.push({
      offset: Number(t.toFixed(4)),
      transform: `translate3d(${off.x.toFixed(1)}px, ${off.y.toFixed(1)}px, 0)`,
    });
  }
  return frames;
}
