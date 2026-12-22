import { LineSketchedStyle } from '../types/course';

export interface ShapeDefinition {
  id: string;
  label: string;
  category:
    | 'Basic Shapes'
    | 'Lines'
    | 'Lines & Arrows'
    | 'Block Arrows'
    | 'Flowchart & UI'
    | 'Callouts & Stars'
    | 'Symbols'
    | 'Cursors';
  isLine?: boolean;
  isCursor?: boolean;
  preserveAspect?: boolean;
  defaultWidth?: number;
  defaultHeight?: number;
  renderSvg: (
    fill: string,
    stroke: string,
    strokeWidth: number,
    isIcon?: boolean,
    dashArray?: string
  ) => string;
}

export const SHAPE_CATEGORIES: ShapeDefinition['category'][] = [
  'Basic Shapes',
  'Lines & Arrows',
  'Block Arrows',
  'Callouts & Stars',
  'Symbols',
  'Flowchart & UI',
];

export const MODERN_CLICK_POINTER_VARIANTS: {
  id: string;
  label: string;
  description: string;
}[] = [
  { id: 'click-pointer-cursor', label: 'Kursor Modern', description: 'Panah klik presisi dengan aksen kontras' },
  { id: 'click-pointer-hand', label: 'Tangan Klik', description: 'Ikon jari telunjuk interaktif' },
  { id: 'click-pointer-chevron', label: 'Chevron Target', description: 'Panah arah melengkung dinamis' },
  { id: 'click-pointer-badge', label: 'Badge Klik', description: 'Tombol target lingkaran berdenyut' },
];

const NS = 'vector-effect="non-scaling-stroke"';

const da = (dash?: string) => (dash ? `stroke-dasharray="${dash}"` : '');

export const SHAPE_CATALOG: ShapeDefinition[] = [
  // ==================== BASIC SHAPES ====================
  {
    id: 'rectangle',
    label: 'Persegi Panjang',
    category: 'Basic Shapes',
    defaultWidth: 200,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<rect x="8" y="16" width="84" height="68" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${da(dash)} />`
        : `<rect x="0" y="0" width="100" height="100" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${NS} ${da(dash)} />`,
  },
  {
    id: 'rounded-rect',
    label: 'Kotak Sudut Bulat',
    category: 'Basic Shapes',
    defaultWidth: 210,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<rect x="8" y="16" width="84" height="68" rx="16" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${da(dash)} />`
        : `<rect x="0" y="0" width="100" height="100" rx="14" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${NS} ${da(dash)} />`,
  },
  {
    id: 'oval',
    label: 'Lingkaran / Oval',
    category: 'Basic Shapes',
    defaultWidth: 140,
    defaultHeight: 140,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<ellipse cx="50" cy="50" rx="40" ry="40" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${da(dash)} />`
        : `<ellipse cx="50" cy="50" rx="49" ry="49" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${NS} ${da(dash)} />`,
  },
  {
    id: 'triangle',
    label: 'Segitiga',
    category: 'Basic Shapes',
    defaultWidth: 140,
    defaultHeight: 120,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<polygon points="50,10 92,88 8,88" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${da(dash)} />`
        : `<polygon points="50,2 98,98 2,98" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },
  {
    id: 'diamond',
    label: 'Belah Ketupat',
    category: 'Basic Shapes',
    defaultWidth: 140,
    defaultHeight: 140,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<polygon points="50,8 92,50 50,92 8,50" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${da(dash)} />`
        : `<polygon points="50,2 98,50 50,98 2,50" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },
  {
    id: 'pentagon',
    label: 'Segi Lima',
    category: 'Basic Shapes',
    defaultWidth: 140,
    defaultHeight: 135,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<polygon points="50,8 92,38 76,88 24,88 8,38" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${da(dash)} />`
        : `<polygon points="50,2 98,38 80,98 20,98 2,38" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },
  {
    id: 'hexagon',
    label: 'Segi Enam',
    category: 'Basic Shapes',
    defaultWidth: 150,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<polygon points="28,12 72,12 94,50 72,88 28,88 6,50" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${da(dash)} />`
        : `<polygon points="25,2 75,2 98,50 75,98 25,98 2,50" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },
  {
    id: 'parallelogram',
    label: 'Jajar Genjang',
    category: 'Basic Shapes',
    defaultWidth: 180,
    defaultHeight: 100,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<polygon points="22,16 94,16 78,84 6,84" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${da(dash)} />`
        : `<polygon points="20,2 98,2 80,98 2,98" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },
  {
    id: 'trapezoid',
    label: 'Trapesium',
    category: 'Basic Shapes',
    defaultWidth: 180,
    defaultHeight: 100,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<polygon points="24,18 76,18 94,84 6,84" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${da(dash)} />`
        : `<polygon points="20,2 80,2 98,98 2,98" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },
  {
    id: 'pill',
    label: 'Kapsul / Pill',
    category: 'Basic Shapes',
    defaultWidth: 190,
    defaultHeight: 56,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<rect x="6" y="22" width="88" height="56" rx="28" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${da(dash)} />`
        : `<rect x="1" y="1" width="98" height="98" rx="49" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${NS} ${da(dash)} />`,
  },

  // ==================== 19 LINES & FLOW CONNECTORS (GAMBAR 8) ====================
  {
    id: 'line-straight',
    label: 'Garis Lurus',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 220,
    defaultHeight: 36,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<line x1="14" y1="14" x2="86" y2="86" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${da(dash)} />`
        : `<line x1="2" y1="50" x2="98" y2="50" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${NS} ${da(dash)} />`,
  },
  {
    id: 'line-arrow',
    label: 'Garis Panah',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 220,
    defaultHeight: 40,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<line x1="14" y1="14" x2="82" y2="82" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${da(dash)} /><polyline points="62,84 84,84 84,62" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" />`
        : `<line x1="2" y1="50" x2="90" y2="50" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${NS} ${da(dash)} /><polyline points="78,24 96,50 78,76" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${NS} />`,
  },
  {
    id: 'line-double-arrow',
    label: 'Panah Dua Arah',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 220,
    defaultHeight: 40,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<line x1="18" y1="18" x2="82" y2="82" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${da(dash)} /><polyline points="38,16 16,16 16,38" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" /><polyline points="62,84 84,84 84,62" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" />`
        : `<line x1="10" y1="50" x2="90" y2="50" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${NS} ${da(dash)} /><polyline points="22,24 4,50 22,76" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${NS} /><polyline points="78,24 96,50 78,76" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${NS} />`,
  },
  {
    id: 'line-elbow-plain',
    label: 'Konektor Siku Polos',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 200,
    defaultHeight: 90,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<polyline points="${isIcon ? '12,18 50,18 50,82 88,82' : '2,12 50,12 50,88 98,88'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'line-elbow',
    label: 'Konektor Siku Panah',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 200,
    defaultHeight: 90,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<polyline points="${isIcon ? '12,18 50,18 50,82 84,82' : '2,12 50,12 50,88 92,88'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} /><polyline points="${isIcon ? '70,70 86,82 70,94' : '82,76 96,88 82,98'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'line-elbow-double',
    label: 'Konektor Siku Dua Panah',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 200,
    defaultHeight: 90,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<polyline points="${isIcon ? '16,18 50,18 50,82 84,82' : '8,12 50,12 50,88 92,88'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} /><polyline points="${isIcon ? '30,6 14,18 30,30' : '18,2 4,12 18,22'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} /><polyline points="${isIcon ? '70,70 86,82 70,94' : '82,76 96,88 82,98'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'line-curved-plain',
    label: 'Konektor Lengkung S',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 200,
    defaultHeight: 90,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M16,18 C64,18 64,46 46,50 C26,54 26,82 84,82' : 'M4,12 C62,12 62,48 50,50 C38,52 38,88 96,88'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'line-curved',
    label: 'Konektor Lengkung Panah',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 200,
    defaultHeight: 90,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M16,18 C64,18 64,46 46,50 C26,54 26,82 82,82' : 'M4,12 C62,12 62,48 50,50 C38,52 38,88 92,88'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} ${da(dash)} /><polyline points="${isIcon ? '68,70 84,82 68,94' : '80,76 95,88 80,98'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'line-curved-double',
    label: 'Lengkung Dua Panah',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 200,
    defaultHeight: 90,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M18,18 C64,18 64,46 46,50 C26,54 26,82 82,82' : 'M8,12 C62,12 62,48 50,50 C38,52 38,88 92,88'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} ${da(dash)} /><polyline points="${isIcon ? '32,6 16,18 32,30' : '20,2 5,12 20,22'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} /><polyline points="${isIcon ? '68,70 84,82 68,94' : '80,76 95,88 80,98'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'line-wave',
    label: 'Kurva Gelombang',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 200,
    defaultHeight: 90,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M12,42 C24,10 46,10 56,52 C66,86 78,86 90,82' : 'M4,42 C22,4 46,4 54,50 C64,94 82,94 96,86'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'line-freeform',
    label: 'Freeform Loop',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 160,
    defaultHeight: 110,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M18,84 L18,32 L34,18 L72,18 C60,26 56,42 74,46 L84,48 L84,78 C84,84 78,86 70,86 Z' : 'M8,94 L8,30 L28,8 L78,8 C62,20 56,42 78,48 L92,50 L92,86 C92,92 84,94 74,94 Z'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'line-scribble',
    label: 'Scribble / Coretan',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 160,
    defaultHeight: 110,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M18,16 C8,44 26,64 56,52 C80,42 82,20 62,20 C42,20 26,48 34,70 C42,88 68,78 82,70 C90,66 90,82 78,90' : 'M12,10 C4,44 24,68 58,54 C84,42 88,16 64,16 C40,16 22,48 32,74 C40,94 70,82 86,72 C96,66 94,86 80,94'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'line-arc',
    label: 'Busur Lengkung (Arc)',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 150,
    defaultHeight: 120,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M14,18 A72,72 0 0,1 86,88' : 'M4,6 A92,92 0 0,1 96,96'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'line-double-bracket',
    label: 'Kurung Siku Ganda [ ]',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 180,
    defaultHeight: 110,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M32,14 Q18,14 18,28 L18,72 Q18,86 32,86 M68,14 Q82,14 82,28 L82,72 Q82,86 68,86' : 'M22,6 Q6,6 6,22 L6,78 Q6,94 22,94 M78,6 Q94,6 94,22 L94,78 Q94,94 78,94'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'line-double-brace',
    label: 'Kurung Kurawal Ganda { }',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 180,
    defaultHeight: 110,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M34,14 Q22,14 22,26 L22,40 Q22,50 12,50 Q22,50 22,60 L22,74 Q22,86 34,86 M66,14 Q78,14 78,26 L78,40 Q78,50 88,50 Q78,50 78,60 L78,74 Q78,86 66,86' : 'M26,6 Q14,6 14,20 L14,38 Q14,50 4,50 Q14,50 14,62 L14,80 Q14,94 26,94 M74,6 Q86,6 86,20 L86,38 Q86,50 96,50 Q86,50 86,62 L86,80 Q86,94 74,94'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'line-left-bracket',
    label: 'Kurung Siku Kiri [',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 64,
    defaultHeight: 130,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M66,14 Q36,14 36,28 L36,72 Q36,86 66,86' : 'M88,6 Q20,6 20,22 L20,78 Q20,94 88,94'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'line-right-bracket',
    label: 'Kurung Siku Kanan ]',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 64,
    defaultHeight: 130,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M34,14 Q64,14 64,28 L64,72 Q64,86 34,86' : 'M12,6 Q80,6 80,22 L80,78 Q80,94 12,94'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'line-left-brace',
    label: 'Kurung Kurawal Kiri {',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 64,
    defaultHeight: 130,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M70,14 Q48,14 48,26 L48,40 Q48,50 30,50 Q48,50 48,60 L48,74 Q48,86 70,86' : 'M88,6 Q48,6 48,20 L48,38 Q48,50 14,50 Q48,50 48,62 L48,80 Q48,94 88,94'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'line-right-brace',
    label: 'Kurung Kurawal Kanan }',
    category: 'Lines & Arrows',
    isLine: true,
    defaultWidth: 64,
    defaultHeight: 130,
    renderSvg: (_f, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M30,14 Q52,14 52,26 L52,40 Q52,50 70,50 Q52,50 52,60 L52,74 Q52,86 30,86' : 'M12,6 Q52,6 52,20 L52,38 Q52,50 86,50 Q52,50 52,62 L52,80 Q52,94 12,94'}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },

  // ==================== 27 BLOCK ARROWS (GAMBAR 9) ====================
  {
    id: 'arrow-right',
    label: 'Panah Kanan',
    category: 'Block Arrows',
    defaultWidth: 160,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="${isIcon ? '8,32 58,32 58,14 94,50 58,86 58,68 8,68' : '2,28 60,28 60,4 98,50 60,96 60,72 2,72'}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-left',
    label: 'Panah Kiri',
    category: 'Block Arrows',
    defaultWidth: 160,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="${isIcon ? '92,32 42,32 42,14 6,50 42,86 42,68 92,68' : '98,28 40,28 40,4 2,50 40,96 40,72 98,72'}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-up',
    label: 'Panah Atas',
    category: 'Block Arrows',
    defaultWidth: 96,
    defaultHeight: 150,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="${isIcon ? '32,92 32,42 14,42 50,6 86,42 68,42 68,92' : '28,98 28,40 4,40 50,2 96,40 72,40 72,98'}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-down',
    label: 'Panah Bawah',
    category: 'Block Arrows',
    defaultWidth: 96,
    defaultHeight: 150,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="${isIcon ? '32,8 68,8 68,58 86,58 50,94 14,58 32,58' : '28,2 72,2 72,60 96,60 50,98 4,60 28,60'}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-left-right',
    label: 'Panah Kiri-Kanan',
    category: 'Block Arrows',
    defaultWidth: 170,
    defaultHeight: 74,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="${isIcon ? '6,50 30,24 30,38 70,38 70,24 94,50 70,76 70,62 30,62 30,76' : '2,50 28,16 28,35 72,35 72,16 98,50 72,84 72,65 28,65 28,84'}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-up-down',
    label: 'Panah Atas-Bawah',
    category: 'Block Arrows',
    defaultWidth: 84,
    defaultHeight: 160,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="${isIcon ? '50,6 76,30 62,30 62,70 76,70 50,94 24,70 38,70 38,30 24,30' : '50,2 84,28 65,28 65,72 84,72 50,98 16,72 35,72 35,28 16,28'}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-quad',
    label: 'Panah 4 Arah',
    category: 'Block Arrows',
    defaultWidth: 130,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="50,4 68,24 58,24 58,42 76,42 76,32 96,50 76,68 76,58 58,58 58,76 68,76 50,96 32,76 42,76 42,58 24,58 24,68 4,50 24,32 24,42 42,42 42,24 32,24" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-3-way',
    label: 'Panah 3 Arah (T)',
    category: 'Block Arrows',
    defaultWidth: 140,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="50,8 68,30 58,30 58,64 76,64 76,54 96,72 76,90 76,80 24,80 24,90 4,72 24,54 24,64 42,64 42,30 32,30" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-bent-right',
    label: 'Panah Belok Kanan',
    category: 'Block Arrows',
    defaultWidth: 130,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M16,92 L16,42 Q16,22 36,22 L66,22 L66,8 L94,32 L66,56 L66,42 L40,42 Q36,42 36,46 L36,92 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-u-turn',
    label: 'Panah Putar Balik (U)',
    category: 'Block Arrows',
    defaultWidth: 130,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M16,92 L16,44 C16,18 32,8 50,8 C68,8 84,18 84,44 L84,64 L94,64 L74,90 L54,64 L64,64 L64,44 C64,32 58,26 50,26 C42,26 36,32 36,44 L36,92 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-left-up',
    label: 'Panah Kiri & Atas',
    category: 'Block Arrows',
    defaultWidth: 130,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="74,8 94,30 82,30 82,82 30,82 30,94 8,74 30,54 30,66 66,66 66,30 54,30" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-bent-up',
    label: 'Panah Belok Atas',
    category: 'Block Arrows',
    defaultWidth: 130,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="10,84 10,64 60,64 60,32 46,32 70,8 94,32 80,32 80,84" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-curved-right',
    label: 'Panah Lengkung Kanan',
    category: 'Block Arrows',
    defaultWidth: 120,
    defaultHeight: 120,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M68,14 C34,14 16,32 16,52 C16,72 34,84 62,84 L62,94 L88,74 L62,54 L62,66 C44,66 34,58 34,50 C34,38 46,30 68,30 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-curved-left',
    label: 'Panah Lengkung Kiri',
    category: 'Block Arrows',
    defaultWidth: 120,
    defaultHeight: 120,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M32,14 C66,14 84,32 84,52 C84,72 66,84 38,84 L38,94 L12,74 L38,54 L38,66 C56,66 66,58 66,50 C66,38 54,30 32,30 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-curved-up',
    label: 'Panah Lengkung Atas',
    category: 'Block Arrows',
    defaultWidth: 120,
    defaultHeight: 120,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M16,28 C16,66 32,86 52,86 C72,86 84,68 84,38 L94,38 L74,12 L54,38 L66,38 C66,56 58,68 50,68 C38,68 32,54 32,28 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-curved-down',
    label: 'Panah Lengkung Bawah',
    category: 'Block Arrows',
    defaultWidth: 120,
    defaultHeight: 120,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M16,72 C16,34 32,14 52,14 C72,14 84,32 84,62 L94,62 L74,88 L54,62 L66,62 C66,44 58,32 50,32 C38,32 32,46 32,72 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-striped-right',
    label: 'Panah Garis Kanan',
    category: 'Block Arrows',
    defaultWidth: 170,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<rect x="4" y="30" width="8" height="40" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><rect x="18" y="30" width="10" height="40" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><polygon points="34,30 62,30 62,10 96,50 62,90 62,70 34,70" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-notched-right',
    label: 'Panah Takik Kanan',
    category: 'Block Arrows',
    defaultWidth: 170,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="6,30 60,30 60,12 96,50 60,88 60,70 6,70 22,50" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-pentagon',
    label: 'Label Pentagon',
    category: 'Block Arrows',
    defaultWidth: 170,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="4,16 70,16 96,50 70,84 4,84" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'chevron-right',
    label: 'Chevron Proses',
    category: 'Block Arrows',
    defaultWidth: 170,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="${isIcon ? '10,16 68,16 92,50 68,84 10,84 34,50' : '2,2 74,2 98,50 74,98 2,98 26,50'}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-callout-right',
    label: 'Kotak Panah Kanan',
    category: 'Block Arrows',
    defaultWidth: 180,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="6,10 62,10 62,38 78,38 78,24 96,50 78,76 78,62 62,62 62,90 6,90" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-callout-down',
    label: 'Kotak Panah Bawah',
    category: 'Block Arrows',
    defaultWidth: 160,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="8,8 92,8 92,62 62,62 62,76 76,76 50,96 24,76 38,76 38,62 8,62" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-callout-left',
    label: 'Kotak Panah Kiri',
    category: 'Block Arrows',
    defaultWidth: 180,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="94,10 38,10 38,38 22,38 22,24 4,50 22,76 22,62 38,62 38,90 94,90" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-callout-up',
    label: 'Kotak Panah Atas',
    category: 'Block Arrows',
    defaultWidth: 160,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="50,4 76,24 62,24 62,38 92,38 92,92 8,92 8,38 38,38 38,24 24,24" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-callout-up-down',
    label: 'Kotak Panah Atas-Bawah',
    category: 'Block Arrows',
    defaultWidth: 140,
    defaultHeight: 140,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="50,4 70,22 58,22 58,32 86,32 86,68 58,68 58,78 70,78 50,96 30,78 42,78 42,68 14,68 14,32 42,32 42,22 30,22" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-callout-quad',
    label: 'Kotak Panah 4 Arah',
    category: 'Block Arrows',
    defaultWidth: 140,
    defaultHeight: 140,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="50,4 66,20 56,20 56,30 70,30 70,44 80,44 80,34 96,50 80,66 80,56 70,56 70,70 56,70 56,80 66,80 50,96 34,80 44,80 44,70 30,70 30,56 20,56 20,66 4,50 20,34 20,44 30,44 30,30 44,30 44,20 34,20" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'arrow-circular',
    label: 'Panah Melingkar',
    category: 'Block Arrows',
    defaultWidth: 120,
    defaultHeight: 120,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M22,74 A34,34 0 1,1 78,74 L88,74 L70,94 L52,74 L62,74 A18,18 0 1,0 38,74 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },

  // Legacy click-pointer shapes (kept for backwards compatibility)
  {
    id: 'click-pointer-cursor',
    label: 'Panah Klik Modern',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 84,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M22,12 L78,44 L54,53 L68,78 L55,85 L41,60 L22,74 Z' : 'M14,4 L90,46 L60,57 L78,89 L62,97 L44,65 L14,84 Z'}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'click-pointer-hand',
    label: 'Tangan Klik',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 84,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="${isIcon ? 'M42,14 C46,14 50,18 50,22 L50,42 L58,40 C62,40 65,43 65,47 L72,46 C76,46 80,50 80,55 L80,68 C80,80 70,88 56,88 L40,88 C28,88 22,78 22,66 L22,52 C22,47 26,44 31,44 L34,44 L34,22 C34,18 38,14 42,14 Z' : 'M41,4 C47,4 52,9 52,15 L52,39 L62,37 C67,37 71,41 71,46 L80,45 C86,45 91,50 91,56 L91,72 C91,87 78,97 60,97 L38,97 C22,97 14,85 14,70 L14,52 C14,46 19,42 26,42 L30,42 L30,15 C30,9 35,4 41,4 Z'}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'click-pointer-chevron',
    label: 'Chevron Target',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 84,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw, isIcon) =>
      `<ellipse cx="50" cy="50" rx="${isIcon ? 40 : 48}" ry="${isIcon ? 40 : 48}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><polyline points="42,30 64,50 42,70" fill="none" stroke="${stroke === fill ? '#FFFFFF' : stroke}" stroke-width="${Math.max(4, sw)}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'click-pointer-badge',
    label: 'Badge Klik',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 84,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw, isIcon) =>
      `<ellipse cx="50" cy="50" rx="${isIcon ? 38 : 48}" ry="${isIcon ? 38 : 48}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><ellipse cx="50" cy="50" rx="20" ry="20" fill="none" stroke="#FFFFFF" stroke-width="${Math.max(3, sw * 0.7)}" ${isIcon ? '' : NS} />`,
  },

  // ==================== 16 COLORFUL CLICK CURSORS & HAND POINTERS (GAMBAR 5 & 6) ====================
  // All 16 icons animate ONLY their fingertip/pointer-tip accents (ripples, sparks, signal waves)
  // while keeping the hand or cursor body completely static.
  {
    id: 'cursor-hand-rings',
    label: 'Tangan Klik Radar',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 86,
    defaultHeight: 86,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-ripple-2" style="transform-origin:44px 24px"><circle cx="44" cy="24" r="17" fill="none" stroke="${stroke}" stroke-width="${Math.max(2.4, sw)}" /></g><g class="ak-ripple-1" style="transform-origin:44px 24px"><circle cx="44" cy="24" r="10.5" fill="none" stroke="${stroke}" stroke-width="${Math.max(2.6, sw)}" /></g><path d="M44,20 C48,20 51,23 51,27 L51,48 L59,46 C63,46 66,49 66,53 L73,52 C78,52 81,56 81,61 L81,73 C81,85 71,93 57,93 L43,93 C31,93 24,84 17,71 C14,66 16,60 21,59 C25,58 29,61 32,65 L37,70 L37,27 C37,23 40,20 44,20 Z" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(2.8, sw)}" stroke-linejoin="round" />`,
  },
  {
    id: 'cursor-hand-burst',
    label: 'Tangan Klik Percikan',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 86,
    defaultHeight: 86,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-spark" style="transform-origin:44px 24px"><line x1="44" y1="5" x2="44" y2="14" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linecap="round" /><line x1="27" y1="11" x2="33" y2="18" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linecap="round" /><line x1="61" y1="11" x2="55" y2="18" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linecap="round" /><line x1="20" y1="25" x2="28" y2="26" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linecap="round" /><line x1="68" y1="25" x2="60" y2="26" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linecap="round" /></g><path d="M44,23 C48,23 51,26 51,30 L51,49 L59,47 C63,47 66,50 66,54 L73,53 C78,53 81,57 81,62 L81,74 C81,86 71,94 57,94 L43,94 C31,94 24,85 17,72 C14,67 16,61 21,60 C25,59 29,62 32,66 L37,71 L37,30 C37,26 40,23 44,23 Z" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(2.8, sw)}" stroke-linejoin="round" />`,
  },
  {
    id: 'cursor-hand-pixel',
    label: 'Tangan Piksel Retro',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 84,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-ripple-2" style="transform-origin:44px 16px"><circle cx="44" cy="16" r="14" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-dasharray="4 3" /></g><g class="ak-ripple-1" style="transform-origin:44px 16px"><circle cx="44" cy="16" r="8.5" fill="none" stroke="${stroke}" stroke-width="2.6" /></g><polygon points="38,16 50,16 50,45 62,45 62,51 74,51 74,58 84,58 84,81 76,81 76,91 34,91 34,83 24,83 24,73 16,73 16,58 28,58 28,64 38,64" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linejoin="miter" />`,
  },
  {
    id: 'cursor-hand-solid',
    label: 'Tangan Solid Pop',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 84,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-ripple-2" style="transform-origin:44px 20px"><circle cx="44" cy="20" r="15" fill="none" stroke="${stroke}" stroke-width="2.4" /></g><g class="ak-ripple-1" style="transform-origin:44px 20px"><circle cx="44" cy="20" r="9.5" fill="none" stroke="${stroke}" stroke-width="2.6" /></g><path d="M44,18 C49,18 53,22 53,27 L53,48 L62,46 C66,46 70,49 70,54 L77,53 C82,53 86,57 86,63 L86,75 C86,87 75,95 59,95 L42,95 C30,95 22,86 15,73 C12,68 14,62 20,60 C24,59 29,62 32,67 L35,71 L35,27 C35,22 39,18 44,18 Z" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(2.8, sw)}" stroke-linejoin="round" /><line x1="53" y1="56" x2="53" y2="68" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" /><line x1="65" y1="57" x2="65" y2="68" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" />`,
  },
  {
    id: 'cursor-hand-cuff',
    label: 'Tangan Manset Klik',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 86,
    defaultHeight: 86,
    renderSvg: (fill, stroke, sw) =>
      `<g transform="rotate(-16 50 50)"><g class="ak-spark" style="transform-origin:48px 18px"><line x1="48" y1="3" x2="48" y2="11" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" /><line x1="33" y1="9" x2="38" y2="15" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" /><line x1="63" y1="9" x2="58" y2="15" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" /></g><path d="M48,18 C52,18 55,21 55,25 L55,44 L62,43 C66,43 69,46 69,50 L75,49 C79,49 82,53 82,57 L82,69 C82,76 76,81 68,81 L38,81 C31,81 26,75 22,67 C19,62 21,57 26,56 C30,55 33,58 36,61 L41,65 L41,25 C41,21 44,18 48,18 Z" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(2.8, sw)}" stroke-linejoin="round" /><rect x="34" y="81" width="40" height="12" rx="3" fill="${stroke}" /></g>`,
  },
  {
    id: 'cursor-hand-wave',
    label: 'Tangan Sinyal Tap',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 86,
    defaultHeight: 86,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-ripple-2" style="transform-origin:47px 34px"><path d="M27,24 A22,22 0 0,1 67,24" fill="none" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linecap="round" /></g><g class="ak-ripple-1" style="transform-origin:47px 34px"><path d="M35,31 A13,13 0 0,1 59,31" fill="none" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linecap="round" /></g><path d="M47,33 C51,33 54,36 54,40 L54,55 L62,54 C66,54 69,57 69,61 L75,60 C79,60 82,63 82,68 L82,78 C82,88 73,95 60,95 L44,95 C33,95 26,87 19,75 C17,70 19,65 24,64 C28,63 31,66 34,70 L40,74 L40,40 C40,36 43,33 47,33 Z" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(2.8, sw)}" stroke-linejoin="round" />`,
  },
  {
    id: 'cursor-arrow-burst',
    label: 'Kursor Panah Percikan',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 84,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-spark" style="transform-origin:28px 24px"><line x1="28" y1="5" x2="28" y2="14" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" /><line x1="11" y1="11" x2="18" y2="18" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" /><line x1="45" y1="11" x2="38" y2="18" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" /><line x1="5" y1="27" x2="14" y2="27" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" /></g><path d="M28,24 L82,58 L56,64 L68,88 L54,94 L42,70 L28,84 Z" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linejoin="round" />`,
  },
  {
    id: 'cursor-arrow-rings',
    label: 'Kursor Panah Radar',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 84,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-ripple-2" style="transform-origin:28px 26px"><circle cx="28" cy="26" r="18" fill="none" stroke="${stroke}" stroke-width="2.5" /></g><g class="ak-ripple-1" style="transform-origin:28px 26px"><circle cx="28" cy="26" r="10.5" fill="none" stroke="${stroke}" stroke-width="2.8" /></g><path d="M28,26 L84,58 L57,64 L70,88 L56,94 L43,70 L28,84 Z" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linejoin="round" />`,
  },
  {
    id: 'cursor-arrow-classic',
    label: 'Kursor Panah 3D',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 82,
    defaultHeight: 82,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-ripple-2" style="transform-origin:24px 18px"><circle cx="24" cy="18" r="15" fill="none" stroke="${stroke}" stroke-width="2.4" /></g><g class="ak-ripple-1" style="transform-origin:24px 18px"><circle cx="24" cy="18" r="9" fill="none" stroke="${stroke}" stroke-width="2.6" /></g><path d="M28,20 L84,56 L58,62 L71,88 L56,95 L43,69 L28,84 Z" fill="${stroke}" opacity="0.26" transform="translate(4,4)" /><path d="M24,18 L80,54 L54,60 L67,86 L52,93 L39,67 L24,82 Z" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linejoin="round" />`,
  },
  {
    id: 'cursor-arrow-pixel',
    label: 'Kursor Piksel Klik',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 82,
    defaultHeight: 82,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-spark" style="transform-origin:26px 18px"><line x1="26" y1="4" x2="26" y2="11" stroke="${stroke}" stroke-width="3" stroke-linecap="square" /><line x1="12" y1="18" x2="19" y2="18" stroke="${stroke}" stroke-width="3" stroke-linecap="square" /><line x1="15" y1="8" x2="20" y2="13" stroke="${stroke}" stroke-width="3" stroke-linecap="square" /></g><polygon points="26,18 34,18 34,26 42,26 42,34 50,34 50,42 58,42 58,50 68,50 68,58 52,58 52,68 60,68 60,80 52,80 52,90 42,90 42,78 34,78 34,68 26,68" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(2.8, sw)}" stroke-linejoin="miter" />`,
  },
  {
    id: 'cursor-origami-paper',
    label: 'Kursor Origami',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 84,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-ripple-2" style="transform-origin:84px 16px"><circle cx="84" cy="16" r="14" fill="none" stroke="${stroke}" stroke-width="2.4" /></g><g class="ak-ripple-1" style="transform-origin:84px 16px"><circle cx="84" cy="16" r="8.5" fill="none" stroke="${stroke}" stroke-width="2.6" /></g><polygon points="10,44 84,16 62,90 44,58" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linejoin="round" /><polygon points="84,16 44,58 62,90" fill="${stroke}" opacity="0.26" /><line x1="84" y1="16" x2="44" y2="58" stroke="${stroke}" stroke-width="${Math.max(2.4, sw * 0.8)}" />`,
  },
  {
    id: 'cursor-sharp-dart',
    label: 'Kursor Dart Tajam',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 82,
    defaultHeight: 82,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-spark" style="transform-origin:22px 18px"><line x1="22" y1="4" x2="22" y2="11" stroke="${stroke}" stroke-width="3" stroke-linecap="round" /><line x1="8" y1="18" x2="15" y2="18" stroke="${stroke}" stroke-width="3" stroke-linecap="round" /><line x1="11" y1="8" x2="16" y2="13" stroke="${stroke}" stroke-width="3" stroke-linecap="round" /><line x1="33" y1="8" x2="28" y2="13" stroke="${stroke}" stroke-width="3" stroke-linecap="round" /></g><polygon points="22,18 86,54 52,60 28,88" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linejoin="round" /><polygon points="22,18 52,60 28,88" fill="#FFFFFF" opacity="0.24" />`,
  },
  {
    id: 'cursor-radar-jet',
    label: 'Kursor Sinyal Jet',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 84,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-ripple-2" style="transform-origin:50px 26px"><path d="M22,16 A20,20 0 0,0 22,44" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round" /><path d="M78,16 A20,20 0 0,1 78,44" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round" /></g><g class="ak-ripple-1" style="transform-origin:50px 26px"><path d="M30,22 A13,13 0 0,0 30,38" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round" /><path d="M70,22 A13,13 0 0,1 70,38" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round" /></g><path d="M50,16 L80,86 Q50,68 20,86 Z" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linejoin="round" /><path d="M50,16 L50,74 Q66,76 80,86 Z" fill="${stroke}" opacity="0.24" />`,
  },
  {
    id: 'cursor-chevron-double',
    label: 'Panah Chevron Ganda',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 82,
    defaultHeight: 82,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-ripple-2" style="transform-origin:76px 22px"><circle cx="76" cy="22" r="15" fill="none" stroke="${stroke}" stroke-width="2.6" /></g><g class="ak-ripple-1" style="transform-origin:76px 22px"><circle cx="76" cy="22" r="9" fill="none" stroke="${stroke}" stroke-width="2.8" /></g><polyline points="20,40 76,22 58,78" fill="none" stroke="${fill}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" /><polyline points="12,64 46,52 34,86" fill="none" stroke="${stroke}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="0.75" />`,
  },
  {
    id: 'cursor-diagonal-bold',
    label: 'Panah Arah Tebal',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 82,
    defaultHeight: 82,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-spark" style="transform-origin:80px 22px"><line x1="80" y1="4" x2="80" y2="12" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" /><line x1="96" y1="22" x2="88" y2="22" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" /><line x1="93" y1="9" x2="87" y2="15" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" /></g><path d="M24,22 L80,22 L80,78 L64,78 L64,51 L27,88 L14,75 L51,38 L24,38 Z" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(2.6, sw)}" stroke-linejoin="round" />`,
  },
  {
    id: 'cursor-spark-pointer',
    label: 'Kursor Bintang Klik',
    category: 'Cursors',
    isCursor: true,
    preserveAspect: true,
    defaultWidth: 84,
    defaultHeight: 84,
    renderSvg: (fill, stroke, sw) =>
      `<g class="ak-ripple-1" style="transform-origin:24px 20px"><circle cx="24" cy="20" r="14" fill="none" stroke="${stroke}" stroke-width="2.4" /></g><g class="ak-spark" style="transform-origin:24px 20px"><polygon points="24,6 28,16 38,16 30,22 33,32 24,26 15,32 18,22 10,16 20,16" fill="${stroke}" /></g><path d="M32,26 L88,54 L60,64 L74,88 L59,95 L45,71 L30,85 Z" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(3, sw)}" stroke-linejoin="round" />`,
  },

  // ==================== CALLOUTS & STARS (GAMBAR 9) ====================
  {
    id: 'callout-rect',
    label: 'Balon Persegi',
    category: 'Callouts & Stars',
    defaultWidth: 210,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M6,8 L94,8 L94,74 L46,74 L24,94 L28,74 L6,74 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'callout-speech',
    label: 'Balon Sudut Bulat',
    category: 'Callouts & Stars',
    defaultWidth: 220,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<path d="M12,14 L88,14 Q94,14 94,20 L94,64 Q94,70 88,70 L44,70 L24,88 L28,70 L12,70 Q6,70 6,64 L6,20 Q6,14 12,14 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`
        : `<path d="M8,2 L92,2 Q98,2 98,10 L98,70 Q98,78 92,78 L42,78 L18,98 L24,78 L8,78 Q2,78 2,70 L2,10 Q2,2 8,2 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },
  {
    id: 'callout-oval',
    label: 'Balon Oval',
    category: 'Callouts & Stars',
    defaultWidth: 210,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M50,8 C78,8 94,24 94,44 C94,64 78,78 50,78 C43,78 36,77 30,75 L14,94 L21,70 C11,64 6,55 6,44 C6,24 22,8 50,8 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'callout-cloud',
    label: 'Awan Pikiran',
    category: 'Callouts & Stars',
    defaultWidth: 200,
    defaultHeight: 135,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M26,70 C14,70 8,60 8,49 C8,39 15,32 24,31 C27,18 40,10 54,12 C65,13 74,21 76,31 C86,32 94,40 94,50 C94,61 85,70 73,70 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} /><circle cx="24" cy="80" r="5" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><circle cx="14" cy="90" r="3" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'callout-line-1',
    label: 'Callout Garis 1',
    category: 'Callouts & Stars',
    defaultWidth: 220,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<rect x="34" y="14" width="60" height="58" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} /><line x1="34" y1="42" x2="8" y2="86" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'callout-line-2',
    label: 'Callout Garis 2 (Siku)',
    category: 'Callouts & Stars',
    defaultWidth: 220,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<rect x="36" y="14" width="58" height="58" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} /><polyline points="36,42 20,42 10,88" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'callout-line-3',
    label: 'Callout Garis 3 (Bawah)',
    category: 'Callouts & Stars',
    defaultWidth: 220,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<rect x="36" y="14" width="58" height="54" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} /><polyline points="36,42 14,42 14,76 28,88" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'callout-dashed-1',
    label: 'Callout Putus 1',
    category: 'Callouts & Stars',
    defaultWidth: 220,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon) =>
      `<rect x="34" y="14" width="60" height="58" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="6 4" ${isIcon ? '' : NS} /><line x1="34" y1="42" x2="8" y2="86" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'callout-dashed-2',
    label: 'Callout Putus 2',
    category: 'Callouts & Stars',
    defaultWidth: 220,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon) =>
      `<rect x="36" y="14" width="58" height="58" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="6 4" ${isIcon ? '' : NS} /><polyline points="36,42 20,42 10,88" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'callout-accent-1',
    label: 'Callout Aksen Bar',
    category: 'Callouts & Stars',
    defaultWidth: 220,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<rect x="38" y="14" width="56" height="58" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} /><line x1="28" y1="14" x2="28" y2="72" stroke="${stroke}" stroke-width="${Math.max(3, sw * 1.1)}" stroke-linecap="round" ${isIcon ? '' : NS} /><line x1="28" y1="42" x2="8" y2="86" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'callout-folded-note',
    label: 'Catatan Lipat',
    category: 'Callouts & Stars',
    defaultWidth: 160,
    defaultHeight: 150,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M10,8 L90,8 L90,68 L66,92 L10,92 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} /><polyline points="66,92 66,68 90,68" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'star-5',
    label: 'Bintang 5',
    category: 'Callouts & Stars',
    defaultWidth: 130,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<polygon points="50,8 62,36 92,38 69,58 76,88 50,72 24,88 31,58 8,38 38,36" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`
        : `<polygon points="50,2 64,34 98,37 72,60 80,96 50,77 20,96 28,60 2,37 36,34" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },
  {
    id: 'shield-badge',
    label: 'Perisai Sertifikat',
    category: 'Callouts & Stars',
    defaultWidth: 120,
    defaultHeight: 136,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<path d="M50,8 L86,20 L86,52 C86,74 68,86 50,92 C32,86 14,74 14,52 L14,20 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`
        : `<path d="M50,2 L96,16 L96,52 C96,77 73,91 50,98 C27,91 4,77 4,52 L4,16 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },

  // ==================== 15 SYMBOLS (GAMBAR 9) ====================
  {
    id: 'symbol-plus',
    label: 'Tambah (+)',
    category: 'Symbols',
    defaultWidth: 100,
    defaultHeight: 100,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="36,8 64,8 64,36 92,36 92,64 64,64 64,92 36,92 36,64 8,64 8,36 36,36" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'symbol-minus',
    label: 'Kurang (−)',
    category: 'Symbols',
    defaultWidth: 120,
    defaultHeight: 46,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<rect x="8" y="36" width="84" height="28" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'symbol-multiply',
    label: 'Kali (×)',
    category: 'Symbols',
    defaultWidth: 100,
    defaultHeight: 100,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="24,8 50,34 76,8 92,24 66,50 92,76 76,92 50,66 24,92 8,76 34,50 8,24" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'symbol-divide',
    label: 'Bagi (÷)',
    category: 'Symbols',
    defaultWidth: 100,
    defaultHeight: 100,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<rect x="10" y="40" width="80" height="20" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} /><circle cx="50" cy="20" r="11" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><circle cx="50" cy="80" r="11" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'symbol-equal',
    label: 'Sama Dengan (=)',
    category: 'Symbols',
    defaultWidth: 110,
    defaultHeight: 86,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<rect x="10" y="22" width="80" height="20" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} /><rect x="10" y="58" width="80" height="20" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'symbol-not-equal',
    label: 'Tidak Sama (≠)',
    category: 'Symbols',
    defaultWidth: 110,
    defaultHeight: 96,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<rect x="10" y="24" width="80" height="18" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} /><rect x="10" y="58" width="80" height="18" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} /><polygon points="64,8 78,14 36,92 22,86" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'symbol-donut',
    label: 'Donat / Cincin',
    category: 'Symbols',
    defaultWidth: 110,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M50,8 A42,42 0 1,0 50,92 A42,42 0 1,0 50,8 Z M50,28 A22,22 0 1,1 50,72 A22,22 0 1,1 50,28 Z" fill-rule="evenodd" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'symbol-prohibited',
    label: 'Larangan (∅)',
    category: 'Symbols',
    defaultWidth: 110,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<circle cx="50" cy="50" r="42" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} /><circle cx="50" cy="50" r="28" fill="none" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><line x1="28" y1="28" x2="72" y2="72" stroke="${stroke}" stroke-width="${Math.max(5, sw * 1.4)}" stroke-linecap="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'symbol-rainbow-arc',
    label: 'Busur Pelangi',
    category: 'Symbols',
    defaultWidth: 140,
    defaultHeight: 80,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M8,76 A42,42 0 0,1 92,76 L74,76 A24,24 0 0,0 26,76 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'symbol-smiley',
    label: 'Wajah Senyum',
    category: 'Symbols',
    defaultWidth: 110,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<circle cx="50" cy="50" r="42" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} /><circle cx="35" cy="39" r="4.5" fill="${stroke}" /><circle cx="65" cy="39" r="4.5" fill="${stroke}" /><path d="M31,58 Q50,76 69,58" fill="none" stroke="${stroke}" stroke-width="${Math.max(3.5, sw)}" stroke-linecap="round" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'heart',
    label: 'Hati',
    category: 'Symbols',
    defaultWidth: 120,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<path d="M50 86 C20 64 10 46 10 31 C10 18 20 10 32 10 C40 10 46 15 50 22 C54 15 60 10 68 10 C80 10 90 18 90 31 C90 46 80 64 50 86 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`
        : `<path d="M50 96 C15 70 2 50 2 30 C2 13 14 2 29 2 C39 2 46 9 50 18 C54 9 61 2 71 2 C86 2 98 13 98 30 C98 50 85 70 50 96 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },
  {
    id: 'symbol-lightning',
    label: 'Petir',
    category: 'Symbols',
    defaultWidth: 96,
    defaultHeight: 130,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<polygon points="56,6 16,54 44,54 32,94 84,42 54,42" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'symbol-sun',
    label: 'Matahari',
    category: 'Symbols',
    defaultWidth: 110,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<circle cx="50" cy="50" r="24" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} ${da(dash)} /><polygon points="50,4 56,18 44,18" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><polygon points="50,96 56,82 44,82" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><polygon points="4,50 18,44 18,56" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><polygon points="96,50 82,44 82,56" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><polygon points="18,18 30,22 22,30" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><polygon points="82,18 78,30 70,22" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><polygon points="18,82 22,70 30,78" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} /><polygon points="82,82 70,78 78,70" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${isIcon ? '' : NS} />`,
  },
  {
    id: 'symbol-moon',
    label: 'Bulan Sabit',
    category: 'Symbols',
    defaultWidth: 100,
    defaultHeight: 120,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M68,12 C42,12 22,30 22,50 C22,70 42,88 68,88 C52,80 46,66 46,50 C46,34 52,20 68,12 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },
  {
    id: 'symbol-cloud',
    label: 'Awan',
    category: 'Symbols',
    defaultWidth: 150,
    defaultHeight: 100,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      `<path d="M24,80 C12,80 6,71 6,60 C6,50 14,42 24,41 C28,26 42,18 56,21 C68,23 76,32 78,43 C88,44 94,52 94,62 C94,72 86,80 74,80 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${isIcon ? '' : NS} ${da(dash)} />`,
  },

  // ==================== FLOWCHART & UI ====================
  {
    id: 'flowchart-process',
    label: 'Proses Alur',
    category: 'Flowchart & UI',
    defaultWidth: 190,
    defaultHeight: 90,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<rect x="8" y="18" width="84" height="64" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />`
        : `<rect x="1" y="1" width="98" height="98" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${NS} ${da(dash)} />`,
  },
  {
    id: 'flowchart-decision',
    label: 'Keputusan',
    category: 'Flowchart & UI',
    defaultWidth: 140,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<polygon points="50,10 92,50 50,90 8,50" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`
        : `<polygon points="50,2 98,50 50,98 2,50" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },
  {
    id: 'flowchart-document',
    label: 'Dokumen',
    category: 'Flowchart & UI',
    defaultWidth: 160,
    defaultHeight: 110,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<path d="M10,14 L90,14 L90,74 Q70,62 50,76 Q30,90 10,76 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`
        : `<path d="M2,2 L98,2 L98,82 Q74,66 50,82 Q26,98 2,82 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },
  {
    id: 'flowchart-database',
    label: 'Database / Silinder',
    category: 'Flowchart & UI',
    defaultWidth: 120,
    defaultHeight: 140,
    renderSvg: (fill, stroke, sw, isIcon, dash) =>
      isIcon
        ? `<path d="M14,22 A36,12 0 1,0 86,22 A36,12 0 1,0 14,22 Z M14,22 L14,78 A36,12 0 0,0 86,78 L86,22" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`
        : `<path d="M2,16 A48,14 0 1,0 98,16 A48,14 0 1,0 2,16 Z M2,16 L2,84 A48,14 0 0,0 98,84 L98,16" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${NS} ${da(dash)} />`,
  },
];

export const DEFAULT_RECENT_SHAPE_IDS = [
  'rectangle',
  'rounded-rect',
  'oval',
  'triangle',
  'line-arrow',
  'arrow-right',
  'callout-speech',
  'star-5',
  'symbol-plus',
  'symbol-smiley',
  'heart',
];

const SHAPE_ID_ALIASES: Record<string, string> = {
  'rounded-rectangle': 'rounded-rect',
  'right-arrow': 'arrow-right',
  'callout-rounded-rect': 'callout-speech',
};

export function getShapeDefinition(variantId?: string): ShapeDefinition {
  const normalized = variantId ? (SHAPE_ID_ALIASES[variantId] ?? variantId) : undefined;
  return (
    SHAPE_CATALOG.find((s) => s.id === normalized) ??
    SHAPE_CATALOG[0]
  );
}

export interface ShapeSvgBuildOptions {
  strokeDashArray?: string;
  lineStartArrow?: string;
  lineEndArrow?: string;
  lineSketched?: LineSketchedStyle;
  cornerRadius?: number;
  backgroundGradient?: string;
  width?: number;
  height?: number;
}

function parseLinearGradientForSvg(
  gradientCss?: string,
  gradId = 'shapeGrad'
): { defs: string; fillRef: string } | null {
  if (!gradientCss || !gradientCss.includes('linear-gradient')) return null;
  const colorMatches = gradientCss.match(/#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)/g);
  if (!colorMatches || colorMatches.length < 2) return null;
  const angleMatch = gradientCss.match(/(-?\d+(?:\.\d+)?)deg/);
  const deg = angleMatch ? Number(angleMatch[1]) : 135;
  const rad = ((deg - 90) * Math.PI) / 180;
  const x1 = Number((50 - Math.cos(rad) * 50).toFixed(1));
  const y1 = Number((50 - Math.sin(rad) * 50).toFixed(1));
  const x2 = Number((50 + Math.cos(rad) * 50).toFixed(1));
  const y2 = Number((50 + Math.sin(rad) * 50).toFixed(1));
  const stops = colorMatches
    .map((c, idx) => {
      const offset = Math.round((idx / (colorMatches.length - 1)) * 100);
      return `<stop offset="${offset}%" stop-color="${c}" />`;
    })
    .join('');
  return {
    defs: `<linearGradient id="${gradId}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">${stops}</linearGradient>`,
    fillRef: `url(#${gradId})`,
  };
}

function buildSketchedFilterDef(sketched?: LineSketchedStyle): { defs: string; filterAttr: string } {
  if (!sketched || sketched === 'none') return { defs: '', filterAttr: '' };
  const params =
    sketched === 'curved'
      ? { freq: '0.025', oct: 2, scale: 2.2 }
      : sketched === 'freehand'
      ? { freq: '0.045', oct: 3, scale: 3.4 }
      : { freq: '0.085', oct: 4, scale: 5.2 };
  return {
    defs: `<filter id="sketchFx" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency="${params.freq}" numOctaves="${params.oct}" seed="7" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="${params.scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`,
    filterAttr: 'filter="url(#sketchFx)"',
  };
}

function buildLineMarkerDefs(
  stroke: string,
  startArrow?: string,
  endArrow?: string
): { defs: string; startAttr: string; endAttr: string } {
  let defs = '';
  let startAttr = '';
  let endAttr = '';

  const makeMarker = (id: string, kind: string, orient: string) => {
    if (kind === 'triangle') {
      return `<marker id="${id}" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="${orient}" markerUnits="strokeWidth"><path d="M 0 1 L 10 5 L 0 9 z" fill="${stroke}" /></marker>`;
    }
    if (kind === 'stealth') {
      return `<marker id="${id}" markerWidth="11" markerHeight="10" refX="9" refY="5" orient="${orient}" markerUnits="strokeWidth"><path d="M 0 1 L 11 5 L 0 9 L 3.2 5 z" fill="${stroke}" /></marker>`;
    }
    if (kind === 'open') {
      return `<marker id="${id}" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="${orient}" markerUnits="strokeWidth"><polyline points="1,1 9,5 1,9" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></marker>`;
    }
    if (kind === 'circle') {
      return `<marker id="${id}" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="${orient}" markerUnits="strokeWidth"><circle cx="4" cy="4" r="3" fill="${stroke}" /></marker>`;
    }
    if (kind === 'diamond') {
      return `<marker id="${id}" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="${orient}" markerUnits="strokeWidth"><polygon points="5,1 9,5 5,9 1,5" fill="${stroke}" /></marker>`;
    }
    return '';
  };

  if (startArrow && startArrow !== 'none') {
    defs += makeMarker('arrStart', startArrow, 'auto-start-reverse');
    startAttr = 'marker-start="url(#arrStart)"';
  }
  if (endArrow && endArrow !== 'none') {
    defs += makeMarker('arrEnd', endArrow, 'auto');
    endAttr = 'marker-end="url(#arrEnd)"';
  }

  return { defs, startAttr, endAttr };
}

/**
 * Generates responsive SVG markup that fills the exact bounding box (width x height)
 * without dead padding or distorted strokes/corners when stretched or resized.
 */
export function buildShapeSvgMarkup(
  variantId: string,
  fill: string,
  stroke: string,
  strokeWidth = 3,
  dashOrOptions?: string | boolean | ShapeSvgBuildOptions
): string {
  const def = getShapeDefinition(variantId);
  const isIcon = typeof dashOrOptions === 'boolean' ? dashOrOptions : false;
  const opts: ShapeSvgBuildOptions =
    typeof dashOrOptions === 'object' && dashOrOptions !== null
      ? dashOrOptions
      : typeof dashOrOptions === 'string'
      ? { strokeDashArray: dashOrOptions }
      : {};

  const dashArray = opts.strokeDashArray;
  const dashAttr = dashArray ? `stroke-dasharray="${dashArray}"` : '';
  const sw = Math.max(0, Number.isFinite(strokeWidth) ? strokeWidth : 2);
  const noStroke = sw === 0 || !stroke || stroke === 'none' || stroke === 'transparent';
  const resolvedStroke = noStroke ? 'none' : stroke;

  const grad = !def.isLine ? parseLinearGradientForSvg(opts.backgroundGradient) : null;
  const effectiveFill = def.isLine ? 'none' : grad ? grad.fillRef : fill;
  const sketch = buildSketchedFilterDef(opts.lineSketched);

  // Cursor / hand pointer icons always preserve aspect ratio cleanly AND embed
  // smooth looping pulse/ripple/spark CSS keyframes ONLY on fingertip/cursor-tip accents
  // while keeping the hand or cursor body completely static.
  if (def.isCursor) {
    const inner = def.renderSvg(
      effectiveFill,
      resolvedStroke === 'none' ? '#0F172A' : resolvedStroke,
      Math.max(2, sw || 3),
      false,
      dashArray
    );
    const defsParts = [grad?.defs, sketch.defs].filter(Boolean).join('');
    const defsBlock = defsParts ? `<defs>${defsParts}</defs>` : '';
    const cursorStyle = `<style>@keyframes akClickRipple{0%{transform:scale(0.58);opacity:0}26%{opacity:0.92}100%{transform:scale(1.42);opacity:0}}@keyframes akClickSpark{0%,100%{transform:scale(0.68);opacity:0.16}45%{transform:scale(1.24);opacity:1}80%{transform:scale(1.06);opacity:0.4}}.ak-ripple-1{animation:akClickRipple 1.8s ease-out infinite}.ak-ripple-2{animation:akClickRipple 1.8s ease-out 0.55s infinite}.ak-spark{animation:akClickSpark 1.45s ease-in-out infinite}</style>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" overflow="visible" preserveAspectRatio="xMidYMid meet">${cursorStyle}${defsBlock}<g ${sketch.filterAttr}>${inner}</g></svg>`;
  }

  const hasBoxDims =
    !isIcon &&
    typeof opts.width === 'number' &&
    typeof opts.height === 'number' &&
    opts.width > 4 &&
    opts.height > 4;

  if (hasBoxDims) {
    const w = Math.max(8, Math.round(opts.width!));
    const h = Math.max(8, Math.round(opts.height!));
    const pad = !noStroke && sw > 0 ? Math.max(1, sw / 2) : 0;
    const innerW = Math.max(2, w - pad * 2);
    const innerH = Math.max(2, h - pad * 2);

    // 1. Box / Rounded / Pill / Flowchart Process: true circular corner radius regardless of aspect ratio
    if (
      def.id === 'rectangle' ||
      def.id === 'rounded-rect' ||
      def.id === 'pill' ||
      def.id === 'flowchart-process'
    ) {
      const maxR = Math.min(innerW, innerH) / 2;
      const defaultR =
        def.id === 'pill'
          ? maxR
          : def.id === 'rounded-rect'
          ? Math.min(16, maxR)
          : def.id === 'flowchart-process'
          ? Math.min(8, maxR)
          : 0;
      const rx =
        opts.cornerRadius !== undefined
          ? Math.max(0, Math.min(maxR, opts.cornerRadius))
          : defaultR;
      const defsParts = [grad?.defs, sketch.defs].filter(Boolean).join('');
      const defsBlock = defsParts ? `<defs>${defsParts}</defs>` : '';
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${defsBlock}<g ${sketch.filterAttr}><rect x="${pad}" y="${pad}" width="${innerW}" height="${innerH}" rx="${rx}" ry="${rx}" fill="${effectiveFill}" stroke="${resolvedStroke}" stroke-width="${noStroke ? 0 : sw}" ${dashAttr} /></g></svg>`;
    }

    // 2. Oval / Circle
    if (def.id === 'oval') {
      const defsParts = [grad?.defs, sketch.defs].filter(Boolean).join('');
      const defsBlock = defsParts ? `<defs>${defsParts}</defs>` : '';
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${defsBlock}<g ${sketch.filterAttr}><ellipse cx="${w / 2}" cy="${h / 2}" rx="${innerW / 2}" ry="${innerH / 2}" fill="${effectiveFill}" stroke="${resolvedStroke}" stroke-width="${noStroke ? 0 : sw}" ${dashAttr} /></g></svg>`;
    }

    // 3. Lines with custom arrowheads & uniform pixel stroke
    const supportsCustomArrows =
      def.id === 'line-straight' ||
      def.id === 'line-arrow' ||
      def.id === 'line-double-arrow' ||
      def.id === 'line-elbow-plain' ||
      def.id === 'line-elbow' ||
      def.id === 'line-elbow-double' ||
      def.id === 'line-curved-plain' ||
      def.id === 'line-curved' ||
      def.id === 'line-curved-double' ||
      def.id === 'line-wave' ||
      def.id === 'line-arc';

    if (def.isLine && supportsCustomArrows && (opts.lineStartArrow || opts.lineEndArrow)) {
      const activeStroke = resolvedStroke === 'none' ? (stroke && stroke !== 'none' ? stroke : '#0284C7') : resolvedStroke;
      const lineSw = Math.max(1, sw || 3);
      const markers = buildLineMarkerDefs(activeStroke, opts.lineStartArrow, opts.lineEndArrow);
      const linePad = Math.max(8, lineSw * 2.5);
      const midY = h / 2;
      let pathMarkup = `<line x1="${linePad}" y1="${midY}" x2="${w - linePad}" y2="${midY}" stroke="${activeStroke}" stroke-width="${lineSw}" stroke-linecap="round" ${dashAttr} ${markers.startAttr} ${markers.endAttr} />`;
      if (def.id === 'line-elbow-plain' || def.id === 'line-elbow' || def.id === 'line-elbow-double') {
        pathMarkup = `<polyline points="${linePad},${Math.max(8, h * 0.14)} ${w / 2},${Math.max(8, h * 0.14)} ${w / 2},${Math.min(h - 8, h * 0.86)} ${w - linePad},${Math.min(h - 8, h * 0.86)}" fill="none" stroke="${activeStroke}" stroke-width="${lineSw}" stroke-linecap="round" stroke-linejoin="round" ${dashAttr} ${markers.startAttr} ${markers.endAttr} />`;
      } else if (def.id === 'line-curved-plain' || def.id === 'line-curved' || def.id === 'line-curved-double') {
        pathMarkup = `<path d="M ${linePad},${Math.max(8, h * 0.14)} C ${w * 0.62},${Math.max(8, h * 0.14)} ${w * 0.62},${h * 0.48} ${w * 0.5},${h * 0.5} C ${w * 0.38},${h * 0.52} ${w * 0.38},${Math.min(h - 8, h * 0.86)} ${w - linePad},${Math.min(h - 8, h * 0.86)}" fill="none" stroke="${activeStroke}" stroke-width="${lineSw}" stroke-linecap="round" ${dashAttr} ${markers.startAttr} ${markers.endAttr} />`;
      } else if (def.id === 'line-wave') {
        pathMarkup = `<path d="M ${linePad},${h * 0.45} C ${w * 0.28},${linePad} ${w * 0.46},${linePad} ${w * 0.54},${h * 0.5} C ${w * 0.64},${h - linePad} ${w * 0.82},${h - linePad} ${w - linePad},${h * 0.82}" fill="none" stroke="${activeStroke}" stroke-width="${lineSw}" stroke-linecap="round" ${dashAttr} ${markers.startAttr} ${markers.endAttr} />`;
      } else if (def.id === 'line-arc') {
        pathMarkup = `<path d="M ${linePad},${linePad} A ${Math.max(10, w - linePad * 2)},${Math.max(10, h - linePad * 2)} 0 0,1 ${w - linePad},${h - linePad}" fill="none" stroke="${activeStroke}" stroke-width="${lineSw}" stroke-linecap="round" ${dashAttr} ${markers.startAttr} ${markers.endAttr} />`;
      }
      const defsParts = [markers.defs, sketch.defs].filter(Boolean).join('');
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${defsParts ? `<defs>${defsParts}</defs>` : ''}<g ${sketch.filterAttr}>${pathMarkup}</g></svg>`;
    }

    // 4. All other polygons/paths/arrows/stars/callouts/symbols
    const inner = def.renderSvg(effectiveFill, resolvedStroke, noStroke ? 0 : sw, false, dashArray);
    const defsParts = [grad?.defs, sketch.defs].filter(Boolean).join('');
    const defsBlock = defsParts ? `<defs>${defsParts}</defs>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 100 100" preserveAspectRatio="${def.preserveAspect ? 'xMidYMid meet' : 'none'}">${defsBlock}<g ${sketch.filterAttr}>${inner}</g></svg>`;
  }

  const inner = def.renderSvg(effectiveFill, resolvedStroke, noStroke ? 0 : sw, isIcon, dashArray);
  const defsParts = [grad?.defs, sketch.defs].filter(Boolean).join('');
  const defsBlock = defsParts ? `<defs>${defsParts}</defs>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="${isIcon || def.preserveAspect ? 'xMidYMid meet' : 'none'}">${defsBlock}<g ${sketch.filterAttr}>${inner}</g></svg>`;
}

export function buildShapeSvgDataUrl(
  variantId: string,
  fill: string,
  stroke: string,
  strokeWidth = 3,
  dashOrOptions?: string | boolean | ShapeSvgBuildOptions
): string {
  const svg = buildShapeSvgMarkup(variantId, fill, stroke, strokeWidth, dashOrOptions);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
