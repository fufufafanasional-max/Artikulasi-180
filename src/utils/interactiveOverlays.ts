import {
  CanvasElement,
  HotspotShape,
  LayerTemplateId,
  MarkerCardTheme,
  MarkerIconType,
  MarkerPulseStyle,
  SlideLayer,
  SlideTrigger,
} from '../types/course';

export const HOTSPOT_SHAPE_OPTIONS: { id: HotspotShape; label: string }[] = [
  { id: 'rect', label: 'Kotak' },
  { id: 'rounded', label: 'Sudut Bulat' },
  { id: 'oval', label: 'Oval / Lingkaran' },
  { id: 'pin', label: 'Pin Fokus' },
  { id: 'freeform', label: 'Area Bebas' },
];

export const MARKER_ICON_OPTIONS: {
  id: MarkerIconType;
  label: string;
  glyph: string;
  svgInner: string;
}[] = [
  {
    id: 'info',
    label: 'Info (i)',
    glyph: 'i',
    svgInner: '<circle cx="12" cy="7.5" r="1.4" fill="currentColor"/><path d="M11 11h2v6h-2z" fill="currentColor"/>',
  },
  {
    id: 'number',
    label: 'Angka',
    glyph: '1',
    svgInner: '<text x="12" y="16" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">1</text>',
  },
  {
    id: 'question',
    label: 'Tanya (?)',
    glyph: '?',
    svgInner: '<path d="M9.5 9a2.5 2.5 0 1 1 4.2 1.8c-.8.7-1.2 1.1-1.2 2.2M12 17h.01" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/>',
  },
  {
    id: 'warning',
    label: 'Peringatan (!)',
    glyph: '!',
    svgInner: '<path d="M12 7v6M12 17h.01" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  },
  {
    id: 'check',
    label: 'Centang (✓)',
    glyph: '✓',
    svgInner: '<path d="M6.5 12.5l3.5 3.5 7.5-7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  },
  {
    id: 'star',
    label: 'Bintang (★)',
    glyph: '★',
    svgInner: '<polygon points="12,5 14.2,9.4 19,10.1 15.5,13.5 16.3,18.3 12,16 7.7,18.3 8.5,13.5 5,10.1 9.8,9.4" fill="currentColor"/>',
  },
  {
    id: 'lightbulb',
    label: 'Tips',
    glyph: '★',
    svgInner: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11.2V16h6v-1.8A6 6 0 0 0 12 3z" stroke="currentColor" stroke-width="1.8" fill="none"/>',
  },
  {
    id: 'play',
    label: 'Putar (▶)',
    glyph: '▶',
    svgInner: '<polygon points="9,7 18,12 9,17" fill="currentColor"/>',
  },
  {
    id: 'pin',
    label: 'Pin (●)',
    glyph: '●',
    svgInner: '<circle cx="12" cy="12" r="4.5" fill="currentColor"/>',
  },
  {
    id: 'plus',
    label: 'Tambah (+)',
    glyph: '+',
    svgInner: '<path d="M12 6v12M6 12h12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  },
];

export const MARKER_PULSE_OPTIONS: { id: MarkerPulseStyle; label: string }[] = [
  { id: 'ripple', label: 'Ripple Gelombang' },
  { id: 'pulse', label: 'Pulse Halus' },
  { id: 'bounce', label: 'Mantul Lembut' },
  { id: 'none', label: 'Statis' },
];

export const MARKER_THEME_OPTIONS: { id: MarkerCardTheme; label: string }[] = [
  { id: 'light', label: 'Putih Bersih' },
  { id: 'dark', label: 'Slate Gelap' },
  { id: 'accent', label: 'Biru Aksen' },
  { id: 'glass', label: 'Kaca Modern' },
];

export const LAYER_TEMPLATE_OPTIONS: {
  id: LayerTemplateId;
  label: string;
  description: string;
  isNew?: boolean;
}[] = [
  { id: 'blank', label: 'Layer Kosong', description: 'Kanvas overlay bebas' },
  { id: 'modal-card', label: 'Kartu Modal', description: 'Dialog fokus di tengah' },
  { id: 'right-drawer', label: 'Panel Samping', description: 'Drawer detail di kanan' },
  { id: 'bottom-banner', label: 'Banner Bawah', description: 'Bar info di bawah' },
  { id: 'fullscreen-focus', label: 'Fokus Penuh', description: 'Sorotan layar gelap' },
  { id: 'hotspot-callout', label: 'Pop-up Info', description: 'Kartu feedback hotspot' },
  {
    id: 'carousel-card',
    label: 'Kartu Bertahap',
    description: 'Penjelasan multi-langkah',
    isNew: true,
  },
  {
    id: 'glass-card',
    label: 'Kartu Kaca',
    description: 'Overlay glassmorphism',
    isNew: true,
  },
  {
    id: 'lightbox-media',
    label: 'Lightbox Media',
    description: 'Zoom penuh gambar/video',
    isNew: true,
  },
];

export const DEFAULT_LIGHTBOX_MEDIA_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" fill="none">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="800" y2="450" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0F172A"/>
          <stop offset="55%" stop-color="#1E3A5F"/>
          <stop offset="100%" stop-color="#0C4A6E"/>
        </linearGradient>
        <linearGradient id="bar1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38BDF8"/>
          <stop offset="100%" stop-color="#0284C7"/>
        </linearGradient>
        <linearGradient id="bar2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#34D399"/>
          <stop offset="100%" stop-color="#059669"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" rx="18" fill="url(#bg)"/>
      <circle cx="680" cy="84" r="110" fill="#38BDF8" fill-opacity="0.12"/>
      <circle cx="130" cy="390" r="130" fill="#34D399" fill-opacity="0.1"/>
      <rect x="52" y="48" width="696" height="354" rx="14" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.16"/>
      <text x="88" y="98" fill="#E0F2FE" font-family="system-ui,sans-serif" font-size="14" font-weight="700" letter-spacing="1.4">INFOGRAFIS DETAIL · KLIK ZOOM UNTUK MEMPERBESAR</text>
      <text x="88" y="134" fill="#FFFFFF" font-family="system-ui,sans-serif" font-size="26" font-weight="800">Pertumbuhan Kinerja &amp; Adopsi Pembelajaran</text>
      <line x1="88" y1="336" x2="712" y2="336" stroke="#94A3B8" stroke-opacity="0.35" stroke-width="1.5"/>
      <rect x="120" y="252" width="76" height="84" rx="8" fill="url(#bar1)"/>
      <rect x="242" y="218" width="76" height="118" rx="8" fill="url(#bar1)"/>
      <rect x="364" y="188" width="76" height="148" rx="8" fill="url(#bar1)"/>
      <rect x="486" y="156" width="76" height="180" rx="8" fill="url(#bar2)"/>
      <rect x="608" y="128" width="76" height="208" rx="8" fill="url(#bar2)"/>
      <text x="158" y="362" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="13" font-weight="600">Q1</text>
      <text x="280" y="362" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="13" font-weight="600">Q2</text>
      <text x="402" y="362" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="13" font-weight="600">Q3</text>
      <text x="524" y="362" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="13" font-weight="600">Q4</text>
      <text x="646" y="362" text-anchor="middle" fill="#A7F3D0" font-family="system-ui,sans-serif" font-size="13" font-weight="700">Target</text>
      <text x="646" y="114" text-anchor="middle" fill="#6EE7B7" font-family="system-ui,sans-serif" font-size="15" font-weight="800">+42%</text>
    </svg>`
  );

export function getMarkerIconOption(icon?: MarkerIconType) {
  return MARKER_ICON_OPTIONS.find((o) => o.id === icon) ?? MARKER_ICON_OPTIONS[0];
}

export function getMarkerCardClasses(theme?: MarkerCardTheme): {
  cardClass: string;
  headerClass: string;
  titleClass: string;
  bodyClass: string;
  closeClass: string;
} {
  switch (theme) {
    case 'dark':
      return {
        cardClass: 'bg-slate-900 text-slate-100 border-slate-700 shadow-2xl',
        headerClass: 'border-slate-700/80',
        titleClass: 'text-white',
        bodyClass: 'text-slate-300',
        closeClass: 'text-slate-400 hover:text-white hover:bg-slate-800',
      };
    case 'accent':
      return {
        cardClass: 'bg-[#0369A1] text-white border-sky-400/50 shadow-2xl',
        headerClass: 'border-white/20',
        titleClass: 'text-white',
        bodyClass: 'text-sky-100',
        closeClass: 'text-sky-200 hover:text-white hover:bg-white/15',
      };
    case 'glass':
      return {
        cardClass: 'bg-slate-900/80 backdrop-blur-md text-white border-white/25 shadow-2xl',
        headerClass: 'border-white/15',
        titleClass: 'text-white',
        bodyClass: 'text-slate-200',
        closeClass: 'text-slate-300 hover:text-white hover:bg-white/15',
      };
    default:
      return {
        cardClass: 'bg-white text-slate-800 border-slate-200 shadow-xl',
        headerClass: 'border-slate-100',
        titleClass: 'text-slate-900',
        bodyClass: 'text-slate-600',
        closeClass: 'text-slate-400 hover:text-slate-700 hover:bg-slate-100',
      };
  }
}

export function computeSmartMarkerPopupOffset(
  elOrX: Pick<CanvasElement, 'x' | 'y' | 'width' | 'height' | 'markerPopupOffsetX' | 'markerPopupOffsetY'> | number,
  popupWidthOrY = 260,
  stageWOrWidth = 960,
  stageHOrHeight = 540
): { left: number; top: number; placement: 'right' | 'left' | 'top' | 'bottom' } {
  let x = 0;
  let y = 0;
  let width = 36;
  let height = 36;
  let popW = 260;
  let stageW = 960;
  let stageH = 540;

  if (typeof elOrX === 'object' && elOrX !== null) {
    x = elOrX.x;
    y = elOrX.y;
    width = elOrX.width;
    height = elOrX.height;
    popW = popupWidthOrY || 260;
    stageW = stageWOrWidth || 960;
    stageH = stageHOrHeight || 540;
    if (
      typeof elOrX.markerPopupOffsetX === 'number' ||
      typeof elOrX.markerPopupOffsetY === 'number'
    ) {
      return {
        left: Math.round(x + (elOrX.markerPopupOffsetX ?? width + 10)),
        top: Math.round(y + (elOrX.markerPopupOffsetY ?? -16)),
        placement: 'right',
      };
    }
  } else {
    x = elOrX;
    y = popupWidthOrY;
    width = stageWOrWidth;
    height = stageHOrHeight;
  }

  const popH = 148;
  if (x + width + popW + 16 <= stageW) {
    return {
      left: Math.round(x + width + 10),
      top: Math.max(12, Math.min(stageH - popH - 12, Math.round(y - 20))),
      placement: 'right',
    };
  }
  if (x - popW - 16 >= 0) {
    return {
      left: Math.round(x - popW - 10),
      top: Math.max(12, Math.min(stageH - popH - 12, Math.round(y - 20))),
      placement: 'left',
    };
  }
  if (y - popH - 16 >= 0) {
    return {
      left: Math.max(12, Math.min(stageW - popW - 12, Math.round(x - popW / 2 + width / 2))),
      top: Math.round(y - popH - 10),
      placement: 'top',
    };
  }
  return {
    left: Math.max(12, Math.min(stageW - popW - 12, Math.round(x - popW / 2 + width / 2))),
    top: Math.min(stageH - popH - 12, Math.round(y + height + 10)),
    placement: 'bottom',
  };
}

export function getLinkedShowLayerId(triggers: SlideTrigger[], elementId: string): string | null {
  const trg = triggers.find(
    (t) => t.sourceElementId === elementId && t.action === 'show-layer'
  );
  return trg?.targetId ?? null;
}

export function buildLayerFromTemplate(
  templateId: LayerTemplateId,
  nameOrIndex?: string | number,
  customTitle?: string,
  accentColor?: string
): { layer: SlideLayer; triggers: SlideTrigger[] } {
  const uid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
  const id = `layer-${uid}`;
  const defaultIdx = typeof nameOrIndex === 'number' ? nameOrIndex : 1;
  const resolvedName =
    typeof nameOrIndex === 'string' && nameOrIndex.trim()
      ? nameOrIndex
      : customTitle ||
        `${LAYER_TEMPLATE_OPTIONS.find((t) => t.id === templateId)?.label || 'Layer'} ${defaultIdx}`;

  if (templateId === 'blank') {
    return {
      layer: {
        id,
        name: resolvedName,
        kind: 'overlay',
        templateType: 'blank',
        dimBackground: false,
        dimBaseLayer: false,
        closeOnOutsideClick: true,
        showCloseButton: true,
        transitionIn: 'fade',
        transitionDurationMs: 260,
        elements: [],
      },
      triggers: [],
    };
  }

  // 1. Kartu Bertahap (Mini Carousel) — Penjelasan multi-langkah
  if (templateId === 'carousel-card') {
    return {
      layer: {
        id,
        name: resolvedName,
        kind: 'overlay',
        templateType: 'carousel-card',
        dimBackground: true,
        dimBaseLayer: true,
        preventBaseClick: true,
        closeOnOutsideClick: true,
        showCloseButton: true,
        transitionIn: 'pop',
        transitionDurationMs: 280,
        carouselConfig: {
          title: customTitle || 'Identifikasi Hambatan',
          accentColor: accentColor || '#2563EB',
          steps: [
            {
              id: `step-${uid}-1`,
              heading: '1. Kenali Pola Pikir Lama',
              body: 'Catat kebiasaan berpikir yang sering menghambat kemajuan Anda sebelum beralih ke strategi baru.',
              tip: 'Cari tahu pemicu utama keraguan diri yang sering muncul.',
            },
            {
              id: `step-${uid}-2`,
              heading: '2. Ubah Sudut Pandang',
              body: 'Lihat setiap tantangan sebagai ruang belajar dan eksperimen yang membantu tim bertumbuh lebih cepat.',
              tip: 'Ganti pertanyaan "Kenapa sulit?" menjadi "Langkah kecil apa yang bisa dicoba dulu?"',
            },
            {
              id: `step-${uid}-3`,
              heading: '3. Terapkan Aksi Bertahap',
              body: 'Pecah target besar menjadi langkah harian sederhana yang mudah diukur dan konsisten dilakukan bersama.',
              tip: 'Evaluasi kemajuan singkat setiap akhir pekan agar ritme tetap terjaga.',
            },
            {
              id: `step-${uid}-4`,
              heading: '4. Perkuat Kebiasaan Baru',
              body: 'Bagikan pembelajaran utama ke rekan kerja agar perubahan pola pikir menjadi budaya kerja positif.',
              tip: 'Apresiasi setiap kemajuan kecil untuk mempertahankan motivasi jangka panjang.',
            },
          ],
        },
        elements: [],
      },
      triggers: [],
    };
  }

  // 2. Kartu Kaca (Glassmorphism) — Overlay transparan modern
  if (templateId === 'glass-card') {
    const closeBtnId = `el-glass-close-${uid}`;
    const accent = accentColor || '#0284C7';
    return {
      layer: {
        id,
        name: resolvedName,
        kind: 'overlay',
        templateType: 'glass-card',
        dimBackground: false,
        dimBaseLayer: false,
        backdropBlurPx: 4,
        preventBaseClick: true,
        closeOnOutsideClick: true,
        showCloseButton: true,
        transitionIn: 'fade',
        transitionDurationMs: 280,
        elements: [
          {
            id: `el-glass-card-${uid}`,
            type: 'callout',
            name: 'Kartu Kaca Glassmorphism',
            x: 180,
            y: 102,
            width: 600,
            height: 316,
            text: `${customTitle || 'Sorotan Kartu Kaca Modern'}\n\nOverlay transparan dengan efek kaca buram (frosted glass) dan kilau garis tepi halus. Konten Base Layer di belakangnya tetap terlihat samar dan estetik.`,
            bgColor: 'rgba(255, 255, 255, 0.72)',
            borderColor: 'rgba(255, 255, 255, 0.85)',
            borderWidth: 1.5,
            glassmorphism: true,
            textColor: '#0F172A',
            borderRadius: 22,
            fontSize: 15.5,
            lineHeight: 1.65,
            shadow: 'xl',
            startTime: 0,
            duration: 10,
            animation: { entrance: 'pop-bounce', durationMs: 420, delayMs: 0 },
          },
          {
            id: closeBtnId,
            type: 'button',
            name: 'Tombol Tutup Kartu Kaca',
            x: 616,
            y: 356,
            width: 132,
            height: 38,
            text: 'Mengerti ✓',
            bgColor: accent,
            textColor: '#FFFFFF',
            borderRadius: 12,
            fontSize: 13,
            fontWeight: 'semibold',
            startTime: 0,
            duration: 10,
            animation: { entrance: 'fade', durationMs: 280, delayMs: 80 },
          },
        ],
      },
      triggers: [
        {
          id: `trg-glass-close-${uid}`,
          sourceElementId: closeBtnId,
          event: 'click',
          action: 'hide-layer',
          targetId: id,
          description: `Tutup layer "${resolvedName}"`,
        },
      ],
    };
  }

  // 3. Lightbox Media (Zoom Penuh) — Perbesar gambar/video fokus
  if (templateId === 'lightbox-media') {
    return {
      layer: {
        id,
        name: resolvedName,
        kind: 'overlay',
        templateType: 'lightbox-media',
        dimBackground: true,
        dimBaseLayer: true,
        backdropBlurPx: 14,
        preventBaseClick: true,
        closeOnOutsideClick: true,
        showCloseButton: true,
        transitionIn: 'fade',
        transitionDurationMs: 260,
        lightboxConfig: {
          mediaType: 'image',
          src: DEFAULT_LIGHTBOX_MEDIA_SVG,
          caption: customTitle || 'Detail Visual & Infografis — Gunakan tombol Zoom (+ / −) untuk memeriksa detail lebih jelas.',
          allowZoom: true,
        },
        elements: [],
      },
      triggers: [],
    };
  }

  const isSide = templateId === 'right-drawer';
  const isBottom = templateId === 'bottom-banner';
  const isFull = templateId === 'fullscreen-focus';
  const isCallout = templateId === 'hotspot-callout';

  const bgColor = isFull ? '#0F172A' : '#FFFFFF';
  const borderColor = accentColor || (isCallout ? '#059669' : '#0284C7');
  const textColor = isFull ? '#F8FAFC' : '#0F172A';
  const closeBtnId = `el-close-${uid}`;

  const cardX = isSide ? 570 : isBottom ? 70 : isFull ? 96 : isCallout ? 520 : 210;
  const cardY = isSide ? 40 : isBottom ? 356 : isFull ? 64 : isCallout ? 130 : 118;
  const cardW = isSide ? 354 : isBottom ? 820 : isFull ? 768 : isCallout ? 380 : 540;
  const cardH = isSide ? 460 : isBottom ? 148 : isFull ? 412 : isCallout ? 236 : 276;

  const closeX = isSide
    ? 786
    : isBottom
    ? 756
    : isFull
    ? 718
    : isCallout
    ? 764
    : 614;
  const closeY = isSide
    ? 446
    : isBottom
    ? 450
    : isFull
    ? 418
    : isCallout
    ? 314
    : 340;

  const defaultBody = isFull
    ? `${customTitle || 'Sorotan Materi Utama'}\n\nGunakan tampilan fokus layar penuh untuk menyajikan ringkasan penting, studi kasus, atau poin kunci pembelajaran tanpa distraksi.`
    : isCallout
    ? `${customTitle || 'Detail Area Hotspot'}\n\nPenjelasan ringkas saat peserta mengklik area hotspot atau ikon info. Objek dasar di sebelah kiri tetap terlihat jelas.`
    : `${customTitle || 'Informasi Detail'}\n\nTambahkan penjelasan mendalam, tips praktis, atau catatan tambahan di dalam layer ini.`;

  const layer: SlideLayer = {
    id,
    name: resolvedName,
    kind: 'overlay',
    dimBackground: !isSide && !isBottom && !isCallout,
    dimBaseLayer: !isSide && !isBottom && !isCallout,
    preventBaseClick: !isSide && !isBottom && !isCallout,
    pauseBaseTimeline: isFull,
    closeOnOutsideClick: true,
    showCloseButton: true,
    transitionIn: isSide ? 'slide-left' : isBottom ? 'slide-up' : isFull ? 'fade' : 'pop',
    transitionDurationMs: isFull ? 320 : 260,
    elements: [
      {
        id: `el-lyr-${uid}`,
        type: 'callout',
        name: isCallout ? 'Kartu Info Hotspot' : isFull ? 'Panel Fokus Penuh' : 'Kartu Overlay',
        x: cardX,
        y: cardY,
        width: cardW,
        height: cardH,
        text: defaultBody,
        bgColor,
        borderColor,
        borderWidth: 2,
        textColor,
        borderRadius: isFull ? 18 : 12,
        fontSize: isFull ? 16 : isCallout ? 14 : 15,
        lineHeight: 1.6,
        shadow: 'xl',
        startTime: 0,
        duration: 10,
        animation: {
          entrance: isSide ? 'fly-right' : isBottom ? 'fly-bottom' : isFull ? 'zoom' : 'pop-bounce',
          durationMs: 380,
          delayMs: 0,
        },
      },
      {
        id: closeBtnId,
        type: 'button',
        name: 'Tombol Tutup Layer',
        x: closeX,
        y: closeY,
        width: 116,
        height: 34,
        text: isFull ? 'Lanjutkan' : 'Tutup',
        bgColor: borderColor,
        textColor: '#FFFFFF',
        borderRadius: 8,
        fontSize: 12.5,
        fontWeight: 'semibold',
        startTime: 0,
        duration: 10,
        animation: { entrance: 'fade', durationMs: 260, delayMs: 0 },
      },
    ],
  };

  const triggers: SlideTrigger[] = [
    {
      id: `trg-close-${uid}`,
      sourceElementId: closeBtnId,
      event: 'click',
      action: 'hide-layer',
      targetId: id,
      description: `Tutup layer "${resolvedName}"`,
    },
  ];

  return { layer, triggers };
}

export function duplicateSlideLayer(
  source: SlideLayer,
  existingTriggers: SlideTrigger[] = []
): { layer: SlideLayer; triggers: SlideTrigger[] } {
  const uid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
  const cloned: SlideLayer = JSON.parse(JSON.stringify(source));
  const idMap = new Map<string, string>();
  cloned.id = `layer-${uid}`;
  cloned.kind = 'overlay';
  cloned.name = `${source.name} (Salinan)`;
  cloned.elements = cloned.elements.map((el, i) => {
    const newId = `el-${uid}-${i}`;
    idMap.set(el.id, newId);
    return { ...el, id: newId };
  });

  const copiedTriggers: SlideTrigger[] = existingTriggers
    .filter((t) => idMap.has(t.sourceElementId))
    .map((t, idx) => ({
      ...JSON.parse(JSON.stringify(t)),
      id: `trg-dup-${uid}-${idx}`,
      sourceElementId: idMap.get(t.sourceElementId)!,
      targetId: t.targetId === source.id ? cloned.id : t.targetId,
    }));

  return { layer: cloned, triggers: copiedTriggers };
}
