import { CanvasElement, Course, ElementFontFamily, QuizData, QuizType, Slide } from '../types/course';
import { getFontFamilyCss } from '../data/designSystem';

export interface QuizToneColors {
  solid: string;
  lip: string;
  onSolid: string;
  softBg: string;
  softBorder: string;
  softText: string;
}

export interface QuizVisualTheme {
  accentColor: string;
  accentLip: string;
  accentSecondary?: string;
  secondaryColor: string;
  secondaryLip?: string;
  secondaryText?: string;
  primaryTone: QuizToneColors;
  secondaryTone: QuizToneColors;
  surfaceBg?: string;
  cardBg: string;
  cardBorder: string;
  cardText: string;
  textColor?: string;
  optionText: string;
  mutedText: string;
  mutedTextColor?: string;
  optionBg: string;
  optionBorder: string;
  optionLip: string;
  optionSelectedBg?: string;
  optionSelectedBorder?: string;
  optionSelectedText?: string;
  tileAccents?: string[];
  inputBg: string;
  inputBorder: string;
  headerGradient: string;
  topBarGradient: string;
  ctaGradient: string;
  headerText: string;
  headerMutedText: string;
  headerStatBg: string;
  headerStatBorder: string;
  badgeBg?: string;
  badgeText?: string;
  accentText: string;
  bannerBg: string;
  footerBg: string;
  pollTrackBg: string;
  sourceLabel?: string;
  headingFontCss?: string;
  bodyFontCss?: string;
  isDark?: boolean;
  isDarkCard: boolean;
  isDarkSurface?: boolean;
  glassCardBg?: string;
  glassCardBorder?: string;
  editorialHeaderBg?: string;
  editorialHeaderBorder?: string;
  editorialHeaderText?: string;
  editorialHeaderMuted?: string;
  glassStatBg?: string;
  glassStatBorder?: string;
  glassFooterBg?: string;
  optionSelectedRing?: string;
  accentRgb?: string;
}

export interface QuizTypeMeta {
  id: QuizType;
  label: string;
  shortLabel: string;
  badge: string;
  description: string;
  badgeColor: string;
  graded: boolean;
  isPoll?: boolean;
}

export const QUIZ_TYPE_CATALOG: QuizTypeMeta[] = [
  {
    id: 'multiple-choice',
    label: 'Pilihan Ganda',
    shortLabel: 'PG',
    badge: 'Pilihan Ganda',
    description: 'Satu jawaban benar dari beberapa pilihan',
    badgeColor: '#0284C7',
    graded: true,
    isPoll: false,
  },
  {
    id: 'multi-select',
    label: 'Multi-Jawaban (Checkbox)',
    shortLabel: 'Multi',
    badge: 'Multi-Jawaban',
    description: 'Peserta memilih lebih dari satu jawaban benar',
    badgeColor: '#2563EB',
    graded: true,
    isPoll: false,
  },
  {
    id: 'true-false',
    label: 'Benar / Salah',
    shortLabel: 'B/S',
    badge: 'Benar / Salah',
    description: 'Evaluasi pernyataan singkat Benar atau Salah',
    badgeColor: '#059669',
    graded: true,
    isPoll: false,
  },
  {
    id: 'drag-drop',
    label: 'Drag & Drop Kategori',
    shortLabel: 'Drag',
    badge: 'Drag & Drop',
    description: 'Kelompokkan item ke zona kategori yang tepat',
    badgeColor: '#7C3AED',
    graded: true,
    isPoll: false,
  },
  {
    id: 'matching',
    label: 'Menjodohkan (Matching)',
    shortLabel: 'Match',
    badge: 'Menjodohkan',
    description: 'Pasangkan konsep kiri dengan definisi kanan',
    badgeColor: '#0D9488',
    graded: true,
    isPoll: false,
  },
  {
    id: 'sequence',
    label: 'Urutan Langkah (Sequence)',
    shortLabel: 'Urut',
    badge: 'Urutan SOP',
    description: 'Susun tahapan SOP dalam urutan yang benar',
    badgeColor: '#D97706',
    graded: true,
    isPoll: false,
  },
  {
    id: 'fill-blank',
    label: 'Isian Singkat (Fill Blank)',
    shortLabel: 'Isian',
    badge: 'Isian Singkat',
    description: 'Peserta mengetik kata kunci jawaban yang tepat',
    badgeColor: '#EA580C',
    graded: true,
    isPoll: false,
  },
  {
    id: 'numeric-scale',
    label: 'Skala Numerik / Likert',
    shortLabel: 'Skala',
    badge: 'Numerik',
    description: 'Slider angka atau rentang nilai presisi',
    badgeColor: '#4F46E5',
    graded: true,
    isPoll: false,
  },
  {
    id: 'poll',
    label: 'Live Polling / Survei',
    shortLabel: 'Poll',
    badge: 'Polling',
    description: 'Jajak pendapat langsung dengan grafik batang hasil',
    badgeColor: '#EC4899',
    graded: false,
    isPoll: true,
  },
];

export const GRADED_QUIZ_TYPES: QuizTypeMeta[] = QUIZ_TYPE_CATALOG.filter((q) => q.graded);

export function getQuizTypeMeta(type?: QuizType): QuizTypeMeta {
  return QUIZ_TYPE_CATALOG.find((q) => q.id === type) ?? QUIZ_TYPE_CATALOG[0];
}

export function parseCssColorToRgb(color?: string): { r: number; g: number; b: number } | null {
  if (!color) return null;
  const hexMatch = color.match(/#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    const num = parseInt(hex, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }
  const rgbMatch = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    return {
      r: Number(rgbMatch[1]),
      g: Number(rgbMatch[2]),
      b: Number(rgbMatch[3]),
    };
  }
  return null;
}

export function getRelativeLuminance(rgb: { r: number; g: number; b: number }): number {
  const srgb = [rgb.r, rgb.g, rgb.b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function darkenHex(hex: string, factor = 0.78): string {
  const rgb = parseCssColorToRgb(hex);
  if (!rgb) return '#0369A1';
  const r = Math.max(0, Math.min(255, Math.round(rgb.r * factor)));
  const g = Math.max(0, Math.min(255, Math.round(rgb.g * factor)));
  const b = Math.max(0, Math.min(255, Math.round(rgb.b * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function buildToneColors(baseColor: string, isDark: boolean): QuizToneColors {
  const rgb = parseCssColorToRgb(baseColor) ?? { r: 2, g: 132, b: 199 };
  const lum = getRelativeLuminance(rgb);
  const onSolid = lum > 0.56 ? '#0F172A' : '#FFFFFF';
  return {
    solid: baseColor,
    lip: darkenHex(baseColor, 0.76),
    onSolid,
    softBg: isDark
      ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.22)`
      : `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.11)`,
    softBorder: isDark
      ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.5)`
      : `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.35)`,
    softText: isDark ? '#F8FAFC' : darkenHex(baseColor, 0.72),
  };
}

export function extractInheritedSlideDesign(
  course: Course,
  slide?: Slide
): {
  backgroundColor: string;
  backgroundGradient?: string;
  accentColor: string;
  headingColor: string;
  headerTextColor: string;
  bodyColor: string;
  headingFont: ElementFontFamily;
  bodyFont: ElementFontFamily;
  isDark: boolean;
} {
  const bg = slide?.backgroundColor || course.slideMaster?.backgroundColor || '#FFFFFF';
  const bgGrad =
    slide?.backgroundGradient ||
    course.slideMaster?.backgroundGradient ||
    (bg.includes('gradient') ? bg : undefined);
  const rgb = parseCssColorToRgb(bg);
  const isDark = rgb ? getRelativeLuminance(rgb) < 0.32 : false;
  const headingColor =
    course.slideMaster?.headingColor || (isDark ? '#F8FAFC' : '#0F172A');
  return {
    backgroundColor: bg,
    backgroundGradient: bgGrad,
    accentColor:
      course.slideMaster?.primaryColor ||
      course.settings.themeColor ||
      '#0284C7',
    headingColor,
    headerTextColor: course.slideMaster?.headerTextColor || (isDark ? '#FFFFFF' : headingColor),
    bodyColor:
      course.slideMaster?.bodyColor || (isDark ? '#CBD5E1' : '#334155'),
    headingFont:
      course.slideMaster?.headingFont || course.settings.fontHeading || 'display',
    bodyFont:
      course.slideMaster?.bodyFont || course.settings.fontBody || 'sans',
    isDark,
  };
}

export function resolveQuizVisualTheme(course: Course, slide?: Slide): QuizVisualTheme {
  const inherited = extractInheritedSlideDesign(course, slide);
  const quiz = slide?.quiz;
  const useCustom = quiz && quiz.followDesignTheme === false;
  const accentColor =
    (useCustom && quiz.customAccentColor) ||
    quiz?.themeOverride?.accentColor ||
    inherited.accentColor;
  const secondaryColor =
    (useCustom && quiz.customSecondaryColor) ||
    course.slideMaster?.secondaryColor ||
    '#0EA5E9';
  const isDark = inherited.isDark;

  const primaryTone = buildToneColors(accentColor, isDark);
  const secondaryTone = buildToneColors(secondaryColor, isDark);
  const deepAccent = darkenHex(accentColor, 0.44);
  const headerGradient = `linear-gradient(122deg, ${deepAccent} 0%, ${accentColor} 60%, ${secondaryColor} 100%)`;
  const ctaGradient = `linear-gradient(135deg, ${accentColor} 0%, ${darkenHex(accentColor, 0.8)} 100%)`;
  const aRgb = parseCssColorToRgb(accentColor) ?? { r: 2, g: 132, b: 199 };
  const sRgb = parseCssColorToRgb(secondaryColor) ?? { r: 14, g: 165, b: 233 };
  const accentRgb = `${aRgb.r}, ${aRgb.g}, ${aRgb.b}`;

  return {
    accentColor,
    accentLip: primaryTone.lip,
    secondaryColor,
    primaryTone,
    secondaryTone,
    surfaceBg: inherited.backgroundColor,
    cardBg: quiz?.themeOverride?.cardBg || (isDark ? '#0F172A' : '#F4F7FB'),
    cardBorder: isDark ? 'rgba(148,163,184,0.28)' : '#D8E2EE',
    cardText: quiz?.themeOverride?.textColor || inherited.headingColor,
    textColor: quiz?.themeOverride?.textColor || inherited.headingColor,
    optionText: isDark ? '#F1F5F9' : '#0F172A',
    mutedText: isDark ? '#94A3B8' : '#64748B',
    mutedTextColor: isDark ? '#94A3B8' : '#64748B',
    optionBg: isDark ? '#1E293B' : '#FFFFFF',
    optionBorder: isDark ? 'rgba(148,163,184,0.24)' : 'rgba(15,23,42,0.10)',
    optionLip: isDark ? '#090F1D' : '#CBD5E1',
    optionSelectedBg: isDark
      ? `rgba(${accentRgb}, 0.22)`
      : `rgba(${accentRgb}, 0.08)`,
    optionSelectedBorder: accentColor,
    optionSelectedRing: isDark
      ? `0 0 0 3px rgba(${accentRgb}, 0.28), 0 10px 24px -6px rgba(${accentRgb}, 0.30)`
      : `0 0 0 3px rgba(${accentRgb}, 0.14), 0 10px 24px -6px rgba(${accentRgb}, 0.18)`,
    tileAccents: [accentColor, '#0D9488', '#4F46E5', '#D97706', '#DB2777', '#059669'],
    inputBg: isDark ? 'rgba(15,23,42,0.85)' : '#FFFFFF',
    inputBorder: isDark ? 'rgba(148,163,184,0.35)' : '#CBD5E1',
    headerGradient,
    topBarGradient: `linear-gradient(90deg, ${accentColor} 0%, ${secondaryColor} 55%, #38BDF8 100%)`,
    ctaGradient,
    headerText: '#FFFFFF',
    headerMutedText: 'rgba(255,255,255,0.84)',
    headerStatBg: 'rgba(15,23,42,0.26)',
    headerStatBorder: 'rgba(255,255,255,0.26)',
    glassCardBg: quiz?.themeOverride?.cardBg
      ? quiz.themeOverride.cardBg
      : isDark
      ? 'rgba(15, 23, 42, 0.88)'
      : 'rgba(255, 255, 255, 0.90)',
    glassCardBorder: isDark
      ? 'rgba(255, 255, 255, 0.14)'
      : 'rgba(255, 255, 255, 0.86)',
    editorialHeaderBg: isDark
      ? `linear-gradient(125deg, rgba(${accentRgb}, 0.20) 0%, rgba(${sRgb.r}, ${sRgb.g}, ${sRgb.b}, 0.08) 58%, rgba(15, 23, 42, 0.10) 100%)`
      : `linear-gradient(125deg, rgba(${accentRgb}, 0.08) 0%, rgba(${sRgb.r}, ${sRgb.g}, ${sRgb.b}, 0.04) 58%, rgba(255, 255, 255, 0.35) 100%)`,
    editorialHeaderBorder: isDark
      ? 'rgba(255, 255, 255, 0.10)'
      : 'rgba(15, 23, 42, 0.07)',
    editorialHeaderText: isDark ? '#F8FAFC' : '#0F172A',
    editorialHeaderMuted: isDark ? '#94A3B8' : '#475569',
    glassStatBg: isDark ? 'rgba(2, 6, 23, 0.48)' : 'rgba(255, 255, 255, 0.78)',
    glassStatBorder: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.08)',
    glassFooterBg: isDark ? 'rgba(15, 23, 42, 0.72)' : 'rgba(248, 250, 252, 0.82)',
    accentRgb,
    badgeBg: primaryTone.softBg,
    badgeText: accentColor,
    accentText: accentColor,
    bannerBg: isDark ? 'rgba(30,41,59,0.72)' : '#EAF2FA',
    footerBg: isDark ? '#0B1120' : '#FFFFFF',
    pollTrackBg: isDark ? 'rgba(148,163,184,0.22)' : '#E2E8F0',
    sourceLabel: useCustom
      ? 'Tema Kustom Kuis'
      : course.slideMaster?.enabled
      ? 'Slide Master Global'
      : 'Desain Slide Aktif',
    headingFontCss: getFontFamilyCss(inherited.headingFont),
    bodyFontCss: getFontFamilyCss(inherited.bodyFont),
    isDark,
    isDarkCard: isDark,
    isDarkSurface: isDark,
  };
}

export function createDefaultQuizData(type: QuizType, idPrefix?: string): QuizData {
  const uid = idPrefix || Date.now().toString(36);
  switch (type) {
    case 'true-false':
      return {
        quizType: 'true-false',
        question: 'Apakah pernyataan prosedur berikut ini benar sesuai standar operasional?',
        instruction: 'Pilih Benar atau Salah lalu klik Kirim Jawaban.',
        points: 20,
        attemptsAllowed: 1,
        shuffleOptions: false,
        followDesignTheme: true,
        options: [
          { id: `${uid}-1`, text: 'Benar', isCorrect: true },
          { id: `${uid}-2`, text: 'Salah', isCorrect: false },
        ],
        correctFeedback: 'Benar! Pernyataan tersebut sesuai standar.',
        incorrectFeedback: 'Kurang tepat. Tinjau kembali panduan modul.',
      };
    case 'multi-select':
      return {
        quizType: 'multi-select',
        question: 'Pilih semua langkah yang wajib dilakukan sebelum memulai aktivitas kerja:',
        instruction: 'Centang semua jawaban yang benar lalu klik Kirim Jawaban.',
        points: 30,
        attemptsAllowed: 2,
        shuffleOptions: false,
        followDesignTheme: true,
        options: [
          { id: `${uid}-1`, text: 'Memeriksa kelengkapan alat pelindung & perangkat', isCorrect: true },
          { id: `${uid}-2`, text: 'Membaca instruksi keselamatan harian', isCorrect: true },
          { id: `${uid}-3`, text: 'Mengabaikan peringatan sistem', isCorrect: false },
          { id: `${uid}-4`, text: 'Memastikan jalur evakuasi tidak terhalang', isCorrect: true },
        ],
        correctFeedback: 'Sempurna! Semua langkah wajib telah Anda pilih.',
        incorrectFeedback: 'Ada pilihan yang terlewat atau kurang tepat.',
      };
    case 'drag-drop':
      return {
        quizType: 'drag-drop',
        question: 'Kelompokkan item berikut ke dalam zona kategori yang tepat:',
        instruction: 'Seret setiap item ke zona tujuan yang sesuai.',
        points: 30,
        attemptsAllowed: 2,
        shuffleOptions: false,
        followDesignTheme: true,
        options: [
          { id: `${uid}-1`, text: 'Verifikasi dua langkah (2FA)', isCorrect: true, dropZone: 'Praktik Aman' },
          { id: `${uid}-2`, text: 'Membagikan kata sandi di chat umum', isCorrect: true, dropZone: 'Berisiko Tinggi' },
          { id: `${uid}-3`, text: 'Pembaruan perangkat lunak berkala', isCorrect: true, dropZone: 'Praktik Aman' },
          { id: `${uid}-4`, text: 'Mengklik lampiran tak dikenal', isCorrect: true, dropZone: 'Berisiko Tinggi' },
        ],
        correctFeedback: 'Klasifikasi drag-and-drop Anda 100% tepat!',
        incorrectFeedback: 'Periksa kembali beberapa item yang belum sesuai kategorinya.',
      };
    case 'matching':
      return {
        quizType: 'matching',
        question: 'Pasangkan setiap istilah di kiri dengan definisi paling tepat di kanan:',
        instruction: 'Pilih pasangan untuk setiap baris.',
        points: 30,
        attemptsAllowed: 2,
        shuffleOptions: false,
        followDesignTheme: true,
        options: [
          { id: `${uid}-1`, text: 'SCORM 1.2', matchTarget: 'Standar paket ZIP untuk LMS', isCorrect: true },
          { id: `${uid}-2`, text: 'xAPI', matchTarget: 'Pelaporan aktivitas belajar ke LRS', isCorrect: true },
          { id: `${uid}-3`, text: 'Slide Layer', matchTarget: 'Lapisan overlay interaktif di atas slide', isCorrect: true },
        ],
        correctFeedback: 'Semua pasangan cocok dengan sempurna!',
        incorrectFeedback: 'Beberapa pasangan masih tertukar, coba lagi.',
      };
    case 'sequence':
      return {
        quizType: 'sequence',
        question: 'Susun tahapan respon insiden berikut dari langkah pertama hingga terakhir:',
        instruction: 'Gunakan tombol naik/turun atau seret untuk mengurutkan.',
        points: 30,
        attemptsAllowed: 2,
        shuffleOptions: false,
        followDesignTheme: true,
        options: [
          { id: `${uid}-1`, text: '1. Identifikasi & isolasi risiko', orderIndex: 0, isCorrect: true },
          { id: `${uid}-2`, text: '2. Laporkan kepada koordinator tim', orderIndex: 1, isCorrect: true },
          { id: `${uid}-3`, text: '3. Lakukan tindakan pemulihan standar', orderIndex: 2, isCorrect: true },
          { id: `${uid}-4`, text: '4. Dokumentasikan evaluasi pasca-insiden', orderIndex: 3, isCorrect: true },
        ],
        correctFeedback: 'Urutan prosedur sudah sangat tepat!',
        incorrectFeedback: 'Urutan langkah belum sesuai standar SOP.',
      };
    case 'fill-blank':
      return {
        quizType: 'fill-blank',
        question: 'Standar ekspor LMS klasik berbasis file imsmanifest.xml disebut _______.',
        instruction: 'Ketik jawaban singkat Anda pada kolom di bawah ini.',
        points: 25,
        attemptsAllowed: 2,
        shuffleOptions: false,
        followDesignTheme: true,
        options: [{ id: `${uid}-1`, text: 'SCORM', isCorrect: true }],
        acceptedAnswer: 'SCORM, SCORM 1.2',
        acceptedAnswers: ['SCORM', 'SCORM 1.2'],
        caseSensitive: false,
        correctFeedback: 'Tepat! SCORM 1.2 menggunakan imsmanifest.xml.',
        incorrectFeedback: 'Belum tepat. Kata kunci yang diharapkan adalah SCORM.',
      };
    case 'numeric-scale':
      return {
        quizType: 'numeric-scale',
        question: 'Berapakah jarak minimal ideal layar monitor (dalam cm) dari mata pekerja?',
        instruction: 'Geser slider atau masukkan angka yang tepat.',
        points: 25,
        attemptsAllowed: 2,
        shuffleOptions: false,
        followDesignTheme: true,
        options: [],
        scaleMin: 20,
        scaleMax: 100,
        scaleStep: 5,
        scaleMinLabel: '20 cm (Terlalu dekat)',
        scaleMaxLabel: '100 cm (Jauh)',
        expectedNumericAnswer: 60,
        numericTolerance: 10,
        correctNumberMin: 50,
        correctNumberMax: 70,
        correctFeedback: 'Tepat! Rentang 50–70 cm adalah jarak pandang ideal.',
        incorrectFeedback: 'Rentang yang direkomendasikan adalah 50–70 cm.',
      };
    case 'poll':
      return {
        quizType: 'poll',
        question: 'Topik pelatihan lanjutan apa yang paling dibutuhkan tim Anda bulan depan?',
        instruction: 'Pilih satu opsi untuk melihat hasil polling langsung.',
        points: 0,
        attemptsAllowed: 1,
        shuffleOptions: false,
        followDesignTheme: true,
        pollAllowMultiple: false,
        pollShowResults: true,
        options: [
          { id: `${uid}-1`, text: 'Keamanan Siber & Anti-Phishing', isCorrect: true, votes: 14, initialVotes: 14 },
          { id: `${uid}-2`, text: 'Kepemimpinan & Komunikasi Efektif', isCorrect: true, votes: 9, initialVotes: 9 },
          { id: `${uid}-3`, text: 'Otomasi Produktivitas Berbasis AI', isCorrect: true, votes: 18, initialVotes: 18 },
        ],
        correctFeedback: 'Terima kasih atas partisipasi polling Anda!',
      };
    default:
      return {
        quizType: 'multiple-choice',
        question: 'Manakah praktik terbaik dalam merancang modul e-learning interaktif?',
        instruction: 'Pilih satu jawaban paling tepat lalu klik Kirim Jawaban.',
        points: 25,
        attemptsAllowed: 2,
        shuffleOptions: false,
        followDesignTheme: true,
        options: [
          { id: `${uid}-1`, text: 'Memecah materi menjadi segmen singkat dengan simulasi interaktif', isCorrect: true },
          { id: `${uid}-2`, text: 'Memasukkan seluruh buku teks ke dalam satu slide panjang', isCorrect: false },
          { id: `${uid}-3`, text: 'Menghilangkan tombol navigasi dan umpan balik peserta', isCorrect: false },
          { id: `${uid}-4`, text: 'Menggunakan ukuran huruf sangat kecil agar muat banyak', isCorrect: false },
        ],
        correctFeedback: 'Benar! Microlearning interaktif meningkatkan retensi peserta.',
        incorrectFeedback: 'Kurang tepat. Materi singkat & interaktif jauh lebih efektif.',
      };
  }
}

export function getInitialSequenceOrder(options: QuizData['options']): string[] {
  const ids = options.map((o) => o.id);
  if (ids.length <= 1) return ids;
  return [...ids.slice(1), ids[0]];
}

export function isLegacyQuizHeaderElement(el: CanvasElement): boolean {
  return el.id.startsWith('quiz-header-') || el.name === 'Header Kuis Legacy';
}
