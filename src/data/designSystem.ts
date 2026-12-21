import {
  AnimationEasing,
  AnimationType,
  ElementFontFamily,
  EmphasisAnimationType,
  ExitAnimationType,
  SlideBackgroundPattern,
  SlideMasterConfig,
  SlideThemeDecorId,
  SlideTransitionType,
} from '../types/course';

export interface BgSwatch {
  id: string;
  label: string;
  value: string;
  category: 'Gradien' | 'Terang' | 'Pastel' | 'Gelap';
  fallbackHex?: string;
  css?: string;
  isDark?: boolean;
}

import {
  SLIDE_THEMES as CATALOG_SLIDE_THEMES,
  SlideThemeCategory,
  SlideThemeHue,
  SlideThemePreset,
} from './themeCatalog100';

export type { SlideThemeCategory, SlideThemeHue, SlideThemePreset };
export const SLIDE_THEMES: SlideThemePreset[] = CATALOG_SLIDE_THEMES;

export interface BrandMasterPreset {
  id: string;
  name: string;
  tagline: string;
  primaryColor: string;
  secondaryColor: string;
  headingColor: string;
  bodyColor: string;
  cardBgColor: string;
  textColor: string;
  backgroundColor: string;
  backgroundPattern?: SlideBackgroundPattern;
  accentBarColor: string;
  accentBarPosition: 'top' | 'bottom' | 'none';
  headerBarEnabled: boolean;
  headingFont: ElementFontFamily;
  bodyFont: ElementFontFamily;
}

export const FONT_FAMILY_OPTIONS: {
  id: ElementFontFamily;
  label: string;
  css: string;
  category: 'Modern Sans' | 'Display & Kreatif' | 'Editorial Serif' | 'Handwriting' | 'Monospace';
}[] = [
  { id: 'sans', label: 'DM Sans (Default)', css: "'DM Sans', sans-serif", category: 'Modern Sans' },
  { id: 'display', label: 'Plus Jakarta Sans', css: "'Plus Jakarta Sans', sans-serif", category: 'Modern Sans' },
  { id: 'poppins', label: 'Poppins', css: "'Poppins', sans-serif", category: 'Modern Sans' },
  { id: 'montserrat', label: 'Montserrat', css: "'Montserrat', sans-serif", category: 'Modern Sans' },
  { id: 'outfit', label: 'Outfit', css: "'Outfit', sans-serif", category: 'Modern Sans' },
  { id: 'manrope', label: 'Manrope', css: "'Manrope', sans-serif", category: 'Modern Sans' },
  { id: 'figtree', label: 'Figtree', css: "'Figtree', sans-serif", category: 'Modern Sans' },
  { id: 'lexend', label: 'Lexend (Mudah Baca)', css: "'Lexend', sans-serif", category: 'Modern Sans' },
  { id: 'urbanist', label: 'Urbanist', css: "'Urbanist', sans-serif", category: 'Modern Sans' },
  { id: 'raleway', label: 'Raleway', css: "'Raleway', sans-serif", category: 'Modern Sans' },
  { id: 'nunito', label: 'Nunito', css: "'Nunito', sans-serif", category: 'Modern Sans' },
  { id: 'quicksand', label: 'Quicksand', css: "'Quicksand', sans-serif", category: 'Modern Sans' },
  { id: 'bricolage', label: 'Bricolage Grotesque', css: "'Bricolage Grotesque', sans-serif", category: 'Display & Kreatif' },
  { id: 'space-grotesk', label: 'Space Grotesk', css: "'Space Grotesk', sans-serif", category: 'Display & Kreatif' },
  { id: 'fredoka', label: 'Fredoka (Ramah Kuis)', css: "'Fredoka', sans-serif", category: 'Display & Kreatif' },
  { id: 'oswald', label: 'Oswald (Tegas)', css: "'Oswald', sans-serif", category: 'Display & Kreatif' },
  { id: 'bebas', label: 'Bebas Neue (Poster)', css: "'Bebas Neue', sans-serif", category: 'Display & Kreatif' },
  { id: 'serif', label: 'Playfair Display', css: "'Playfair Display', Georgia, serif", category: 'Editorial Serif' },
  { id: 'fraunces', label: 'Fraunces', css: "'Fraunces', Georgia, serif", category: 'Editorial Serif' },
  { id: 'lora', label: 'Lora', css: "'Lora', Georgia, serif", category: 'Editorial Serif' },
  { id: 'merriweather', label: 'Merriweather', css: "'Merriweather', Georgia, serif", category: 'Editorial Serif' },
  { id: 'cormorant', label: 'Cormorant Garamond', css: "'Cormorant Garamond', Georgia, serif", category: 'Editorial Serif' },
  { id: 'caveat', label: 'Caveat (Tulis Tangan)', css: "'Caveat', cursive", category: 'Handwriting' },
  { id: 'mono', label: 'JetBrains Mono', css: "'JetBrains Mono', monospace", category: 'Monospace' },
  { id: 'fira-code', label: 'Fira Code', css: "'Fira Code', monospace", category: 'Monospace' },
];

export function getFontFamilyCss(family?: ElementFontFamily | string): string {
  if (family === 'body') return "'DM Sans', sans-serif";
  if (family === 'playfair') return "'Playfair Display', Georgia, serif";
  const found = FONT_FAMILY_OPTIONS.find((f) => f.id === family);
  if (found) return found.css;
  if (family && family.includes(',')) return family;
  return "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";
}

export const THEME_FONT_PAIRINGS: {
  id: string;
  name: string;
  description: string;
  headingFont: ElementFontFamily;
  bodyFont: ElementFontFamily;
  headingLabel: string;
  bodyLabel: string;
}[] = [
  { id: 'jakarta-dm', name: 'Jakarta + DM Sans', description: 'Bersih & profesional untuk pelatihan korporat', headingFont: 'display', bodyFont: 'sans', headingLabel: 'Plus Jakarta Sans', bodyLabel: 'DM Sans' },
  { id: 'bricolage-figtree', name: 'Bricolage + Figtree', description: 'Editorial modern dengan karakter kuat & hangat', headingFont: 'bricolage', bodyFont: 'figtree', headingLabel: 'Bricolage Grotesque', bodyLabel: 'Figtree' },
  { id: 'montserrat-poppins', name: 'Montserrat + Poppins', description: 'Tegas & modern untuk presentasi eksekutif', headingFont: 'montserrat', bodyFont: 'poppins', headingLabel: 'Montserrat', bodyLabel: 'Poppins' },
  { id: 'outfit-lexend', name: 'Outfit + Lexend', description: 'Super nyaman dibaca untuk modul e-learning panjang', headingFont: 'outfit', bodyFont: 'lexend', headingLabel: 'Outfit', bodyLabel: 'Lexend' },
  { id: 'fraunces-manrope', name: 'Fraunces + Manrope', description: 'Mewah & intelektual untuk studi kasus bisnis', headingFont: 'fraunces', bodyFont: 'manrope', headingLabel: 'Fraunces', bodyLabel: 'Manrope' },
  { id: 'playfair-lora', name: 'Playfair + Lora', description: 'Editorial klasik untuk akademi & literasi', headingFont: 'serif', bodyFont: 'lora', headingLabel: 'Playfair Display', bodyLabel: 'Lora' },
  { id: 'space-dm', name: 'Space Grotesk + DM Sans', description: 'Futuristik presisi untuk materi IT & teknik', headingFont: 'space-grotesk', bodyFont: 'sans', headingLabel: 'Space Grotesk', bodyLabel: 'DM Sans' },
  { id: 'fredoka-nunito', name: 'Fredoka + Nunito', description: 'Ceria & interaktif untuk kuis dan gamifikasi', headingFont: 'fredoka', bodyFont: 'nunito', headingLabel: 'Fredoka', bodyLabel: 'Nunito' },
  { id: 'oswald-manrope', name: 'Oswald + Manrope', description: 'Tegas & berenergi untuk SOP & keselamatan kerja', headingFont: 'oswald', bodyFont: 'manrope', headingLabel: 'Oswald', bodyLabel: 'Manrope' },
  { id: 'cormorant-raleway', name: 'Cormorant + Raleway', description: 'Anggun & berkelas untuk pelatihan hospitality', headingFont: 'cormorant', bodyFont: 'raleway', headingLabel: 'Cormorant Garamond', bodyLabel: 'Raleway' },
  { id: 'urbanist-quicksand', name: 'Urbanist + Quicksand', description: 'Ringan & kontemporer untuk onboarding kreatif', headingFont: 'urbanist', bodyFont: 'quicksand', headingLabel: 'Urbanist', bodyLabel: 'Quicksand' },
  { id: 'merriweather-jakarta', name: 'Merriweather + Jakarta', description: 'Klasik & mudah dibaca untuk modul regulasi', headingFont: 'merriweather', bodyFont: 'display', headingLabel: 'Merriweather', bodyLabel: 'Plus Jakarta Sans' },
];

export const THEME_COLOR_PALETTES: {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  heading: string;
  body: string;
  card: string;
  colors: string[];
}[] = [
  {
    id: 'storyline-ocean',
    name: 'Ocean Pro',
    primary: '#0284C7',
    secondary: '#0EA5E9',
    accent: '#0369A1',
    bg: '#FFFFFF',
    heading: '#0F172A',
    body: '#334155',
    card: '#F0F9FF',
    colors: ['#0284C7', '#0EA5E9', '#0F172A', '#334155', '#E0F2FE', '#FFFFFF'],
  },
  {
    id: 'emerald-safety',
    name: 'Emerald K3',
    primary: '#059669',
    secondary: '#10B981',
    accent: '#047857',
    bg: '#F8FAFC',
    heading: '#064E3B',
    body: '#334155',
    card: '#ECFDF5',
    colors: ['#059669', '#10B981', '#064E3B', '#334155', '#D1FAE5', '#FFFFFF'],
  },
  {
    id: 'midnight-executive',
    name: 'Midnight Navy',
    primary: '#38BDF8',
    secondary: '#818CF8',
    accent: '#0284C7',
    bg: '#0F172A',
    heading: '#F8FAFC',
    body: '#CBD5E1',
    card: '#1E293B',
    colors: ['#38BDF8', '#818CF8', '#0F172A', '#1E293B', '#CBD5E1', '#F8FAFC'],
  },
  {
    id: 'amber-enterprise',
    name: 'Warm Amber',
    primary: '#D97706',
    secondary: '#F59E0B',
    accent: '#B45309',
    bg: '#FFFBEB',
    heading: '#1C1917',
    body: '#44403C',
    card: '#FEF3C7',
    colors: ['#D97706', '#F59E0B', '#1C1917', '#44403C', '#FEF3C7', '#FFFFFF'],
  },
  {
    id: 'violet-creative',
    name: 'Indigo Studio',
    primary: '#4F46E5',
    secondary: '#7C3AED',
    accent: '#4338CA',
    bg: '#FFFFFF',
    heading: '#1E1B4B',
    body: '#334155',
    card: '#EEF2FF',
    colors: ['#4F46E5', '#7C3AED', '#1E1B4B', '#334155', '#EEF2FF', '#FFFFFF'],
  },
  {
    id: 'crimson-alert',
    name: 'Crimson Compliance',
    primary: '#DC2626',
    secondary: '#F97316',
    accent: '#991B1B',
    bg: '#FFFFFF',
    heading: '#18181B',
    body: '#3F3F46',
    card: '#FEF2F2',
    colors: ['#DC2626', '#F97316', '#18181B', '#3F3F46', '#FEF2F2', '#FFFFFF'],
  },
];

// SLIDE_THEMES (100 curated studio themes) are re-exported from ./themeCatalog100.ts above.

export const BRAND_MASTER_PRESETS: BrandMasterPreset[] = SLIDE_THEMES.map((t) => ({
  id: t.id,
  name: t.name,
  tagline: t.tagline,
  primaryColor: t.primaryColor,
  secondaryColor: t.secondaryColor,
  headingColor: t.headingColor,
  bodyColor: t.bodyColor,
  cardBgColor: t.cardBgColor,
  textColor: t.isDark ? '#CBD5E1' : '#64748B',
  backgroundColor: t.backgroundColor,
  backgroundPattern: t.backgroundPattern ?? 'none',
  accentBarColor: t.primaryColor,
  accentBarPosition: 'top',
  headerBarEnabled: false,
  headingFont: t.headingFont,
  bodyFont: t.bodyFont,
}));

export const DEFAULT_SLIDE_MASTER: SlideMasterConfig = {
  enabled: false,
  brandName: 'Artikulasi 360',
  logoSrc: '',
  logoPosition: 'top-right',
  logoHeight: 28,
  primaryColor: '#0284C7',
  secondaryColor: '#0EA5E9',
  headingColor: '#0F172A',
  bodyColor: '#334155',
  cardBgColor: '#F8FAFC',
  textColor: '#64748B',
  accentColor: '#0284C7',
  accentBarColor: '#0284C7',
  accentBarPosition: 'top',
  headerBarEnabled: false,
  footerText: 'Artikulasi 360 · Modul Pembelajaran Interaktif',
  showSlideNumber: true,
  hideOnFirstSlide: false,
  autoApplyToNewSlides: true,
  backgroundColor: '#FFFFFF',
  backgroundOverlayColor: '#0F172A',
  backgroundOverlayOpacity: 0.25,
  backgroundPattern: 'none',
  headingFont: 'display',
  bodyFont: 'sans',
};

export const SLIDE_BG_SWATCHES: BgSwatch[] = [
  { id: 'white', label: 'Putih', value: '#FFFFFF', css: '#FFFFFF', fallbackHex: '#FFFFFF', category: 'Terang' },
  { id: 'slate-50', label: 'Abu Lembut', value: '#F8FAFC', css: '#F8FAFC', fallbackHex: '#F8FAFC', category: 'Terang' },
  { id: 'sky-50', label: 'Biru Awan', value: '#F0F9FF', css: '#F0F9FF', fallbackHex: '#F0F9FF', category: 'Pastel' },
  { id: 'emerald-50', label: 'Mint Segar', value: '#ECFDF5', css: '#ECFDF5', fallbackHex: '#ECFDF5', category: 'Pastel' },
  { id: 'amber-50', label: 'Krem Hangat', value: '#FFFBEB', css: '#FFFBEB', fallbackHex: '#FFFBEB', category: 'Pastel' },
  { id: 'indigo-50', label: 'Indigo Muda', value: '#EEF2FF', css: '#EEF2FF', fallbackHex: '#EEF2FF', category: 'Pastel' },
  { id: 'navy', label: 'Navy Gelap', value: '#0F172A', css: '#0F172A', fallbackHex: '#0F172A', category: 'Gelap', isDark: true },
  { id: 'slate-800', label: 'Slate Gelap', value: '#1E293B', css: '#1E293B', fallbackHex: '#1E293B', category: 'Gelap', isDark: true },
  { id: 'grad-sky', label: 'Gradasi Biru', value: 'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 55%, #ECFEFF 100%)', css: 'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 55%, #ECFEFF 100%)', fallbackHex: '#EFF6FF', category: 'Gradien' },
  { id: 'grad-navy', label: 'Gradasi Navy', value: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)', css: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)', fallbackHex: '#0F172A', category: 'Gradien', isDark: true },
  { id: 'grad-emerald', label: 'Gradasi Teal', value: 'linear-gradient(135deg, #064E3B 0%, #0F766E 100%)', css: 'linear-gradient(135deg, #064E3B 0%, #0F766E 100%)', fallbackHex: '#064E3B', category: 'Gradien', isDark: true },
  { id: 'grad-indigo', label: 'Gradasi Indigo', value: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)', css: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)', fallbackHex: '#1E1B4B', category: 'Gradien', isDark: true },
];

export const ELEMENT_QUICK_COLORS: string[] = [
  '#0284C7',
  '#0EA5E9',
  '#0F172A',
  '#334155',
  '#64748B',
  '#FFFFFF',
  '#F8FAFC',
  '#E0F2FE',
  '#059669',
  '#10B981',
  '#D97706',
  '#F59E0B',
  '#DC2626',
  '#7C3AED',
  '#EC4899',
  'transparent',
];

export const SLIDE_BG_PATTERNS: { id: SlideBackgroundPattern; label: string; description: string }[] = [
  { id: 'none', label: 'Tanpa Pola', description: 'Latar belakang polos bersih' },
  { id: 'batik-kawung', label: 'Batik Kawung', description: 'Motif geometris tradisional Nusantara' },
  { id: 'blueprint', label: 'Blueprint Teknik', description: 'Kisi-kisi mayor & minor cetak biru' },
  { id: 'hexagons', label: 'Sarang Lebah', description: 'Pola heksagonal sains & teknologi' },
  { id: 'isometric', label: 'Kubus Isometrik', description: 'Corak geometris 3D modern' },
  { id: 'terrazzo', label: 'Terrazzo Pastel', description: 'Bintik warna organik ceria' },
  { id: 'notebook', label: 'Kertas Catatan', description: 'Garis buku tulis & margin merah halus' },
  { id: 'circuit', label: 'Sirkuit Digital', description: 'Jalur node & koneksi teknologi' },
  { id: 'chevron', label: 'Chevron Zigzag', description: 'Garis zigzag dinamis modern' },
  { id: 'rings', label: 'Lingkar Konsentris', description: 'Cincin geometris lembut berirama' },
  { id: 'crosshatch', label: 'Anyaman Kanvas', description: 'Tekstur garis silang editorial' },
  { id: 'waves', label: 'Gelombang', description: 'Pola ombak dekoratif elegan' },
  { id: 'dots', label: 'Titik Halus', description: 'Pola titik minimalis modern' },
  { id: 'grid', label: 'Grid Teknis', description: 'Garis kotak presisi untuk diagram' },
  { id: 'diagonal', label: 'Garis Diagonal', description: 'Arsiran diagonal halus' },
  { id: 'mesh', label: 'Aura Lembut', description: 'Gradasi lembut bernuansa modern' },
];

function svgPatternUri(svg: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}")`;
}

export function getSlidePatternCss(
  pattern?: SlideBackgroundPattern,
  isDark = false
): { backgroundImage?: string; backgroundSize?: string } {
  const stroke = isDark ? 'rgba(255,255,255,0.065)' : 'rgba(15,23,42,0.045)';
  const strokeStrong = isDark ? 'rgba(255,255,255,0.11)' : 'rgba(15,23,42,0.075)';
  switch (pattern) {
    case 'dots':
      return {
        backgroundImage: `radial-gradient(${strokeStrong} 1.35px, transparent 1.35px)`,
        backgroundSize: '22px 22px',
      };
    case 'grid':
      return {
        backgroundImage: `linear-gradient(to right, ${stroke} 1px, transparent 1px), linear-gradient(to bottom, ${stroke} 1px, transparent 1px)`,
        backgroundSize: '28px 28px',
      };
    case 'blueprint':
      return {
        backgroundImage: `linear-gradient(to right, ${strokeStrong} 1px, transparent 1px), linear-gradient(to bottom, ${strokeStrong} 1px, transparent 1px), linear-gradient(to right, ${stroke} 1px, transparent 1px), linear-gradient(to bottom, ${stroke} 1px, transparent 1px)`,
        backgroundSize: '80px 80px, 80px 80px, 16px 16px, 16px 16px',
      };
    case 'diagonal':
      return {
        backgroundImage: `repeating-linear-gradient(45deg, ${stroke}, ${stroke} 1px, transparent 1px, transparent 16px)`,
      };
    case 'crosshatch':
      return {
        backgroundImage: `repeating-linear-gradient(45deg, ${stroke} 0, ${stroke} 1px, transparent 1px, transparent 18px), repeating-linear-gradient(-45deg, ${stroke} 0, ${stroke} 1px, transparent 1px, transparent 18px)`,
      };
    case 'mesh':
      return {
        backgroundImage: isDark
          ? `radial-gradient(at 18% 18%, rgba(56,189,248,0.16) 0px, transparent 52%), radial-gradient(at 84% 78%, rgba(129,140,248,0.15) 0px, transparent 52%), radial-gradient(at 78% 16%, rgba(16,185,129,0.10) 0px, transparent 46%)`
          : `radial-gradient(at 16% 18%, rgba(79,70,229,0.10) 0px, transparent 52%), radial-gradient(at 86% 80%, rgba(6,182,212,0.11) 0px, transparent 52%), radial-gradient(at 76% 12%, rgba(14,165,233,0.09) 0px, transparent 46%)`,
      };
    case 'waves':
      return {
        backgroundImage: svgPatternUri(
          `<svg xmlns='http://www.w3.org/2000/svg' width='68' height='34' viewBox='0 0 68 34'><path d='M0 17 Q17 5 34 17 T68 17' fill='none' stroke='${strokeStrong}' stroke-width='1.2'/><path d='M0 29 Q17 17 34 29 T68 29' fill='none' stroke='${stroke}' stroke-width='1'/></svg>`
        ),
        backgroundSize: '68px 34px',
      };
    case 'hexagons':
      return {
        backgroundImage: svgPatternUri(
          `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='52' viewBox='0 0 60 52'><path d='M15 0 L45 0 L60 26 L45 52 L15 52 L0 26 Z' fill='none' stroke='${strokeStrong}' stroke-width='1'/></svg>`
        ),
        backgroundSize: '60px 52px',
      };
    case 'isometric':
      return {
        backgroundImage: svgPatternUri(
          `<svg xmlns='http://www.w3.org/2000/svg' width='52' height='60' viewBox='0 0 52 60'><path d='M26 0 L52 15 L52 45 L26 60 L0 45 L0 15 Z M26 0 L26 30 M26 30 L52 15 M26 30 L0 15 M26 30 L26 60' fill='none' stroke='${stroke}' stroke-width='0.9'/></svg>`
        ),
        backgroundSize: '52px 60px',
      };
    case 'batik-kawung':
      return {
        backgroundImage: svgPatternUri(
          `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'><ellipse cx='24' cy='11' rx='6.5' ry='9.5' fill='none' stroke='${strokeStrong}' stroke-width='1'/><ellipse cx='24' cy='37' rx='6.5' ry='9.5' fill='none' stroke='${strokeStrong}' stroke-width='1'/><ellipse cx='11' cy='24' rx='9.5' ry='6.5' fill='none' stroke='${strokeStrong}' stroke-width='1'/><ellipse cx='37' cy='24' rx='9.5' ry='6.5' fill='none' stroke='${strokeStrong}' stroke-width='1'/><circle cx='24' cy='24' r='2' fill='${strokeStrong}'/></svg>`
        ),
        backgroundSize: '48px 48px',
      };
    case 'terrazzo':
      return {
        backgroundImage: svgPatternUri(
          `<svg xmlns='http://www.w3.org/2000/svg' width='84' height='84' viewBox='0 0 84 84'><polygon points='12,10 22,14 16,24' fill='rgba(234,88,12,0.12)'/><polygon points='56,14 68,20 60,28 50,22' fill='rgba(14,165,233,0.12)'/><polygon points='28,50 40,56 32,68' fill='rgba(16,185,129,0.12)'/><polygon points='66,58 76,64 70,74' fill='rgba(245,158,11,0.13)'/><circle cx='42' cy='24' r='2.5' fill='rgba(225,29,72,0.11)'/><circle cx='14' cy='66' r='2' fill='rgba(99,102,241,0.12)'/></svg>`
        ),
        backgroundSize: '84px 84px',
      };
    case 'chevron':
      return {
        backgroundImage: svgPatternUri(
          `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='28' viewBox='0 0 48 28'><path d='M0 20 L24 6 L48 20' fill='none' stroke='${strokeStrong}' stroke-width='1.2'/></svg>`
        ),
        backgroundSize: '48px 28px',
      };
    case 'circuit':
      return {
        backgroundImage: svgPatternUri(
          `<svg xmlns='http://www.w3.org/2000/svg' width='76' height='76' viewBox='0 0 76 76'><path d='M0 18 H22 L30 26 H56 M38 0 V14 L48 24 M18 76 V50 L28 40 H76' fill='none' stroke='${stroke}' stroke-width='1.1'/><circle cx='56' cy='26' r='2.4' fill='none' stroke='${strokeStrong}' stroke-width='1.2'/><circle cx='18' cy='50' r='2.4' fill='none' stroke='${strokeStrong}' stroke-width='1.2'/><circle cx='48' cy='24' r='1.8' fill='${strokeStrong}'/></svg>`
        ),
        backgroundSize: '76px 76px',
      };
    case 'rings':
      return {
        backgroundImage: svgPatternUri(
          `<svg xmlns='http://www.w3.org/2000/svg' width='72' height='72' viewBox='0 0 72 72'><circle cx='36' cy='36' r='12' fill='none' stroke='${stroke}' stroke-width='1'/><circle cx='36' cy='36' r='24' fill='none' stroke='${strokeStrong}' stroke-width='1'/><circle cx='36' cy='36' r='34' fill='none' stroke='${stroke}' stroke-width='0.85'/></svg>`
        ),
        backgroundSize: '72px 72px',
      };
    case 'notebook':
      return {
        backgroundImage: `linear-gradient(to right, transparent 64px, rgba(225,29,72,0.14) 64px, rgba(225,29,72,0.14) 66px, transparent 66px), repeating-linear-gradient(to bottom, transparent 0, transparent 27px, ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(2,132,199,0.11)'} 27px, ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(2,132,199,0.11)'} 28px)`,
      };
    default:
      return {};
  }
}

/**
 * Generates a crisp 960x540 (16:9) vector SVG data URI for studio-grade slide theme decor
 * covering 24 modern architectural systems (Luminous Aurora Glass, Bento Grids, Apple Keynote
 * Spotlights, Pitch Deck Shards, Swiss Editorial, Organic Arches, Corporate Banners, Blueprint HUD).
 */
const DECOR_URI_CACHE = new Map<string, string>();

export function getSlideThemeDecorDataUri(
  decor?: SlideThemeDecorId,
  primaryColor = '#C8102E',
  secondaryColor = '#EF5350',
  isDark = false
): string | null {
  if (!decor || decor === 'none') return null;

  const p = primaryColor || '#C8102E';
  const s = secondaryColor || '#EF5350';
  const cacheKey = `${decor}|${p}|${s}|${isDark ? '1' : '0'}`;
  const cached = DECOR_URI_CACHE.get(cacheKey);
  if (cached) return cached;
  const neutralBar = isDark ? 'rgba(255,255,255,0.06)' : '#F1F5F9';
  const subtleLine = isDark ? 'rgba(255,255,255,0.11)' : 'rgba(15,23,42,0.08)';
  const softGlass = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.68)';
  const glassStroke = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.85)';
  const charcoal = isDark ? '#334155' : '#475569';

  let body = '';
  switch (decor) {
    case 'crimson-banner-footer':
      body = `
        <defs>
          <linearGradient id='gTop' x1='0%' y1='0%' x2='100%' y2='0%'>
            <stop offset='0%' stop-color='${p}'/>
            <stop offset='68%' stop-color='${s}'/>
            <stop offset='100%' stop-color='${s}' stop-opacity='0.86'/>
          </linearGradient>
        </defs>
        <rect x='22' y='16' width='916' height='54' rx='10' fill='url(#gTop)'/>
        <rect x='22' y='16' width='916' height='26' rx='10' fill='#FFFFFF' opacity='0.09'/>
        <circle cx='50' cy='43' r='13' fill='#FFFFFF' opacity='0.18'/>
        <rect x='0' y='488' width='960' height='46' fill='${neutralBar}'/>
        <path d='M0 488 L76 488 C98 488 104 522 126 534 L0 534 Z' fill='${p}'/>
        <circle cx='42' cy='512' r='11' fill='#FFFFFF' opacity='0.22'/>
        <rect x='878' y='498' width='62' height='26' rx='6' fill='${p}'/>
        <rect x='0' y='534' width='960' height='6' fill='${p}'/>
      `;
      break;

    case 'geometric-split-diamond':
      body = `
        <defs>
          <linearGradient id='gArch' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${isDark ? '#1E293B' : '#DBEAFE'}'/>
            <stop offset='55%' stop-color='${isDark ? '#334155' : '#93C5FD'}' stop-opacity='0.78'/>
            <stop offset='100%' stop-color='${p}' stop-opacity='0.34'/>
          </linearGradient>
          <clipPath id='clipRightArch'>
            <path d='M826 0 L960 0 L960 540 L870 540 L632 288 Q604 256 632 224 Z'/>
          </clipPath>
        </defs>
        <g opacity='${isDark ? '0.11' : '0.12'}'>
          <rect x='290' y='210' width='46' height='330' rx='4' fill='${charcoal}'/>
          <rect x='350' y='110' width='56' height='430' rx='6' fill='${charcoal}'/>
          <rect x='218' y='300' width='62' height='240' rx='4' fill='${charcoal}'/>
          <rect x='420' y='265' width='50' height='275' rx='4' fill='${charcoal}'/>
        </g>
        <path d='M826 0 L960 0 L960 540 L870 540 L632 288 Q604 256 632 224 Z' fill='url(#gArch)'/>
        <g clip-path='url(#clipRightArch)' opacity='0.28'>
          <path d='M850 18 L930 540 M885 18 L960 440 M812 540 L895 18' stroke='#FFFFFF' stroke-width='2.5'/>
          <path d='M620 180 L960 120 M620 260 L960 210 M680 350 L960 310 M760 440 L960 410' stroke='#FFFFFF' stroke-width='1.5'/>
        </g>
        <path d='M552 0 L772 0 L688 86 Q662 112 636 86 Z' fill='${charcoal}' opacity='0.9'/>
        <rect x='516' y='74' width='112' height='112' rx='22' transform='rotate(45 572 130)' fill='${p}'/>
        <path d='M350 540 L534 364 Q572 328 610 364 L796 540 Z' fill='${s}'/>
      `;
      break;

    case 'luminous-aurora-glass':
      // Inspired by Linear, Stripe & Apple VisionOS: atmospheric radial light blooms + crisp frosted perimeter glass
      body = `
        <defs>
          <radialGradient id='aur1' cx='86%' cy='14%' r='48%'>
            <stop offset='0%' stop-color='${p}' stop-opacity='${isDark ? '0.36' : '0.24'}'/>
            <stop offset='55%' stop-color='${s}' stop-opacity='${isDark ? '0.14' : '0.09'}'/>
            <stop offset='100%' stop-color='${p}' stop-opacity='0'/>
          </radialGradient>
          <radialGradient id='aur2' cx='12%' cy='92%' r='42%'>
            <stop offset='0%' stop-color='${s}' stop-opacity='${isDark ? '0.28' : '0.18'}'/>
            <stop offset='100%' stop-color='${s}' stop-opacity='0'/>
          </radialGradient>
          <linearGradient id='aurLine' x1='0%' y1='0%' x2='100%' y2='0%'>
            <stop offset='0%' stop-color='${p}' stop-opacity='0.85'/>
            <stop offset='45%' stop-color='${s}' stop-opacity='0.55'/>
            <stop offset='100%' stop-color='${s}' stop-opacity='0'/>
          </linearGradient>
        </defs>
        <rect x='0' y='0' width='960' height='540' fill='url(#aur1)'/>
        <rect x='0' y='0' width='960' height='540' fill='url(#aur2)'/>
        <rect x='22' y='20' width='916' height='500' rx='18' fill='none' stroke='${glassStroke}' stroke-width='1.2' opacity='${isDark ? '0.5' : '0.9'}'/>
        <rect x='22' y='20' width='916' height='500' rx='18' fill='none' stroke='${subtleLine}' stroke-width='1'/>
        <rect x='42' y='496' width='220' height='3' rx='1.5' fill='url(#aurLine)'/>
        <circle cx='906' cy='46' r='20' fill='${softGlass}' stroke='${glassStroke}' stroke-width='1'/>
        <circle cx='906' cy='46' r='5' fill='${p}'/>
      `;
      break;

    case 'bento-modular-grid':
      // Inspired by Apple Keynote Bento & Gamma Pro: clean structured container guides + refined subtle accent markers
      body = `
        <defs>
          <linearGradient id='bentoTop' x1='0%' y1='0%' x2='100%' y2='0%'>
            <stop offset='0%' stop-color='${p}'/>
            <stop offset='100%' stop-color='${s}'/>
          </linearGradient>
        </defs>
        <rect x='24' y='22' width='912' height='496' rx='18' fill='none' stroke='${subtleLine}' stroke-width='1.2'/>
        <rect x='40' y='36' width='64' height='5' rx='2.5' fill='url(#bentoTop)'/>
        <rect x='676' y='38' width='244' height='152' rx='14' fill='${softGlass}' stroke='${subtleLine}' stroke-width='1'/>
        <rect x='676' y='202' width='116' height='136' rx='14' fill='${p}' opacity='${isDark ? '0.12' : '0.07'}' stroke='${subtleLine}' stroke-width='1'/>
        <rect x='804' y='202' width='116' height='136' rx='14' fill='${s}' opacity='${isDark ? '0.14' : '0.08'}' stroke='${subtleLine}' stroke-width='1'/>
        <rect x='676' y='350' width='244' height='148' rx='14' fill='${softGlass}' stroke='${subtleLine}' stroke-width='1'/>
        <line x1='40' y1='494' x2='644' y2='494' stroke='${subtleLine}' stroke-width='1'/>
        <circle cx='46' cy='506' r='3' fill='${p}'/>
        <circle cx='58' cy='506' r='3' fill='${s}' opacity='0.55'/>
      `;
      break;

    case 'swiss-editorial-serif':
      // Inspired by International Swiss Typography & McKinsey Editorial: hairline grid + quiet folio footer + crisp corner rule
      body = `
        <rect x='0' y='0' width='960' height='5' fill='${p}'/>
        <rect x='0' y='0' width='196' height='5' fill='${s}'/>
        <line x1='36' y1='44' x2='924' y2='44' stroke='${subtleLine}' stroke-width='1'/>
        <line x1='36' y1='494' x2='924' y2='494' stroke='${subtleLine}' stroke-width='1'/>
        <line x1='668' y1='44' x2='668' y2='494' stroke='${subtleLine}' stroke-width='1' stroke-dasharray='3 4' opacity='0.7'/>
        <rect x='36' y='24' width='28' height='4' rx='2' fill='${s}'/>
        <rect x='860' y='22' width='64' height='8' rx='4' fill='${p}' opacity='0.14'/>
        <rect x='896' y='506' width='28' height='4' rx='2' fill='${s}'/>
      `;
      break;

    case 'keynote-spotlight-glow':
      // Inspired by Apple Keynote & Vercel Ship: luminous top spotlight beam + subtle horizon light reflection
      body = `
        <defs>
          <radialGradient id='spotTop' cx='50%' cy='-6%' r='62%'>
            <stop offset='0%' stop-color='${p}' stop-opacity='${isDark ? '0.38' : '0.22'}'/>
            <stop offset='48%' stop-color='${s}' stop-opacity='${isDark ? '0.14' : '0.09'}'/>
            <stop offset='100%' stop-color='${p}' stop-opacity='0'/>
          </radialGradient>
          <linearGradient id='spotBeam' x1='0%' y1='0%' x2='100%' y2='0%'>
            <stop offset='0%' stop-color='${p}' stop-opacity='0'/>
            <stop offset='35%' stop-color='${p}' stop-opacity='0.85'/>
            <stop offset='65%' stop-color='${s}' stop-opacity='0.85'/>
            <stop offset='100%' stop-color='${s}' stop-opacity='0'/>
          </linearGradient>
        </defs>
        <rect x='0' y='0' width='960' height='360' fill='url(#spotTop)'/>
        <rect x='180' y='0' width='600' height='2.5' fill='url(#spotBeam)'/>
        <line x1='48' y1='498' x2='912' y2='498' stroke='${subtleLine}' stroke-width='1'/>
        <rect x='410' y='496.5' width='140' height='3' rx='1.5' fill='url(#spotBeam)'/>
      `;
      break;

    case 'pitch-diagonal-glass':
      // Inspired by Pitch & Stripe modern decks: crisp angled frosted glass panes on right third, generous clean left canvas
      body = `
        <defs>
          <linearGradient id='pg1' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${p}' stop-opacity='${isDark ? '0.34' : '0.18'}'/>
            <stop offset='100%' stop-color='${s}' stop-opacity='${isDark ? '0.12' : '0.06'}'/>
          </linearGradient>
          <linearGradient id='pg2' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${s}' stop-opacity='${isDark ? '0.42' : '0.26'}'/>
            <stop offset='100%' stop-color='${p}' stop-opacity='0.05'/>
          </linearGradient>
        </defs>
        <polygon points='715,0 960,0 960,540 595,540' fill='url(#pg1)'/>
        <polygon points='795,0 960,0 960,390 690,260' fill='url(#pg2)'/>
        <polygon points='845,220 960,150 960,540 735,540' fill='${softGlass}' opacity='0.65'/>
        <line x1='715' y1='0' x2='595' y2='540' stroke='${p}' stroke-width='1.5' opacity='0.32'/>
        <line x1='795' y1='0' x2='690' y2='260' stroke='${glassStroke}' stroke-width='1.2' opacity='0.75'/>
        <rect x='36' y='500' width='88' height='4' rx='2' fill='${p}'/>
        <rect x='132' y='500' width='24' height='4' rx='2' fill='${s}' opacity='0.7'/>
      `;
      break;

    case 'organic-botanical-arch':
      // Inspired by Canva 2025/2026 Warm Organic Tech: soft sculpted arch portal + delicate contour ring
      body = `
        <defs>
          <linearGradient id='orgArch' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${p}' stop-opacity='0.14'/>
            <stop offset='100%' stop-color='${s}' stop-opacity='0.22'/>
          </linearGradient>
        </defs>
        <path d='M695 540 L695 190 A145 145 0 0 1 960 120 L960 540 Z' fill='url(#orgArch)'/>
        <path d='M755 540 L755 235 A110 110 0 0 1 960 185 L960 540 Z' fill='${p}' opacity='0.12'/>
        <circle cx='712' cy='112' r='44' fill='none' stroke='${p}' stroke-width='1.2' opacity='0.28'/>
        <circle cx='712' cy='112' r='16' fill='${s}' opacity='0.25'/>
        <path d='M0 470 Q95 452 160 540 L0 540 Z' fill='${s}' opacity='0.14'/>
        <rect x='36' y='30' width='56' height='4' rx='2' fill='${p}'/>
      `;
      break;

    case 'neo-brutal-studio':
      // Inspired by Figma Slides & modern creative agencies: crisp dark hairline frame + structured corner index block
      body = `
        <rect x='20' y='20' width='920' height='500' rx='6' fill='none' stroke='${p}' stroke-width='1.8' opacity='0.82'/>
        <line x1='20' y1='64' x2='940' y2='64' stroke='${p}' stroke-width='1.2' opacity='0.22'/>
        <rect x='20' y='20' width='132' height='44' fill='${s}' opacity='0.92'/>
        <line x1='152' y1='20' x2='152' y2='64' stroke='${p}' stroke-width='1.5' opacity='0.85'/>
        <rect x='872' y='476' width='68' height='44' fill='${p}' opacity='0.9'/>
        <circle cx='910' cy='42' r='6' fill='${s}'/>
        <circle cx='890' cy='42' r='6' fill='none' stroke='${p}' stroke-width='1.5' opacity='0.5'/>
      `;
      break;

    case 'horizon-gradient-band':
      // Inspired by modern Fortune 500 & consulting decks: crisp luminous edge band + sleek progress bar rail
      body = `
        <defs>
          <linearGradient id='horG' x1='0%' y1='0%' x2='100%' y2='0%'>
            <stop offset='0%' stop-color='${p}'/>
            <stop offset='60%' stop-color='${s}'/>
            <stop offset='100%' stop-color='${s}' stop-opacity='0.72'/>
          </linearGradient>
          <radialGradient id='horGlow' cx='88%' cy='88%' r='42%'>
            <stop offset='0%' stop-color='${s}' stop-opacity='${isDark ? '0.24' : '0.14'}'/>
            <stop offset='100%' stop-color='${s}' stop-opacity='0'/>
          </radialGradient>
        </defs>
        <rect x='0' y='0' width='960' height='540' fill='url(#horGlow)'/>
        <rect x='0' y='0' width='960' height='8' fill='url(#horG)'/>
        <line x1='36' y1='488' x2='924' y2='488' stroke='${subtleLine}' stroke-width='1.2'/>
        <rect x='36' y='502' width='168' height='5' rx='2.5' fill='url(#horG)'/>
        <rect x='212' y='502' width='712' height='5' rx='2.5' fill='${subtleLine}'/>
      `;
      break;

    case 'isometric-glass-cards':
      // Inspired by modern SaaS/AI product decks: stacked floating translucent isometric planes in bottom-right
      body = `
        <defs>
          <linearGradient id='isoP' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${p}' stop-opacity='${isDark ? '0.36' : '0.22'}'/>
            <stop offset='100%' stop-color='${s}' stop-opacity='${isDark ? '0.14' : '0.08'}'/>
          </linearGradient>
        </defs>
        <polygon points='790,340 945,258 960,266 960,415 805,496 680,430' fill='url(#isoP)' stroke='${glassStroke}' stroke-width='1.1'/>
        <polygon points='750,285 905,203 960,232 960,345 765,442 640,376' fill='${softGlass}' stroke='${p}' stroke-width='1' opacity='0.7'/>
        <polygon points='825,175 940,115 960,126 960,220 845,280 765,238' fill='${s}' opacity='${isDark ? '0.22' : '0.14'}' stroke='${glassStroke}' stroke-width='1'/>
        <rect x='36' y='28' width='72' height='4' rx='2' fill='${p}'/>
        <rect x='116' y='28' width='18' height='4' rx='2' fill='${s}' opacity='0.7'/>
      `;
      break;

    case 'atelier-luxury-border':
      // Couture editorial double-hairline gallery frame with fine corner geometry (ideal for luxury & Batik Kawung)
      body = `
        <rect x='18' y='18' width='924' height='504' rx='10' fill='none' stroke='${p}' stroke-width='1.2' opacity='0.34'/>
        <rect x='26' y='26' width='908' height='488' rx='6' fill='none' stroke='${s}' stroke-width='0.8' opacity='0.28'/>
        <path d='M18 54 L18 18 L54 18 M906 18 L942 18 L942 54 M18 486 L18 522 L54 522 M906 522 L942 522 L942 486' fill='none' stroke='${p}' stroke-width='2.4' opacity='0.82'/>
        <rect x='430' y='15' width='100' height='6' rx='3' fill='${p}' opacity='0.88'/>
        <rect x='456' y='519' width='48' height='6' rx='3' fill='${s}' opacity='0.82'/>
      `;
      break;

    case 'kinetic-stripes-modern':
      // Sleek high-energy angled translucent ribbons in upper-right corner + grounded bottom bar
      body = `
        <defs>
          <linearGradient id='kinG' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${p}'/>
            <stop offset='100%' stop-color='${s}'/>
          </linearGradient>
        </defs>
        <polygon points='720,0 788,0 688,164 620,164' fill='${p}' opacity='0.14'/>
        <polygon points='804,0 878,0 778,164 704,164' fill='url(#kinG)' opacity='0.88'/>
        <polygon points='892,0 960,0 960,96 862,164 794,164' fill='${s}' opacity='0.32'/>
        <rect x='0' y='532' width='960' height='8' fill='url(#kinG)'/>
        <rect x='36' y='506' width='52' height='4' rx='2' fill='${p}'/>
      `;
      break;

    case 'blueprint-hud-frame':
      // Precision architectural HUD calibration ticks & technical framing
      body = `
        <rect x='22' y='22' width='916' height='496' rx='4' fill='none' stroke='${p}' stroke-width='1' opacity='0.32'/>
        <path d='M22 52 L22 22 L52 22 M908 22 L938 22 L938 52 M22 488 L22 518 L52 518 M908 518 L938 518 L938 488' fill='none' stroke='${p}' stroke-width='2.5' opacity='0.9'/>
        <path d='M480 14 L480 28 M480 512 L480 526 M14 270 L28 270 M932 270 L946 270' stroke='${s}' stroke-width='1.5' opacity='0.65'/>
        <rect x='38' y='36' width='10' height='10' fill='${p}' opacity='0.85'/>
        <rect x='54' y='39' width='44' height='4' fill='${s}' opacity='0.55'/>
        <line x1='38' y1='496' x2='922' y2='496' stroke='${p}' stroke-width='0.9' opacity='0.28'/>
        <rect x='842' y='502' width='80' height='6' rx='2' fill='${p}' opacity='0.45'/>
      `;
      break;

    case 'diagonal-corporate-wave':
      body = `
        <defs>
          <linearGradient id='gWave1' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${p}'/>
            <stop offset='100%' stop-color='${s}'/>
          </linearGradient>
        </defs>
        <path d='M690 0 L960 0 L960 220 Q840 165 760 90 Q715 48 690 0 Z' fill='url(#gWave1)' opacity='0.9'/>
        <path d='M755 0 L960 0 L960 155 Q865 115 805 55 Z' fill='#FFFFFF' opacity='0.18'/>
        <path d='M0 390 Q95 435 165 495 Q195 520 225 540 L0 540 Z' fill='${p}' opacity='0.14'/>
        <path d='M0 448 Q75 482 135 540 L0 540 Z' fill='url(#gWave1)' opacity='0.88'/>
        <rect x='0' y='0' width='960' height='5' fill='url(#gWave1)'/>
      `;
      break;

    case 'executive-ribbon-left':
      body = `
        <defs>
          <linearGradient id='gRib' x1='0%' y1='0%' x2='0%' y2='100%'>
            <stop offset='0%' stop-color='${p}'/>
            <stop offset='100%' stop-color='${s}'/>
          </linearGradient>
        </defs>
        <path d='M0 0 L32 0 L18 540 L0 540 Z' fill='url(#gRib)'/>
        <path d='M32 0 L42 0 L28 540 L18 540 Z' fill='${s}' opacity='0.26'/>
        <line x1='66' y1='496' x2='920' y2='496' stroke='${subtleLine}' stroke-width='1.2'/>
        <path d='M862 540 L960 448 L960 540 Z' fill='${p}' opacity='0.12'/>
        <path d='M912 540 L960 494 L960 540 Z' fill='${p}' opacity='0.85'/>
      `;
      break;

    case 'emerald-curve-header':
      body = `
        <defs>
          <linearGradient id='gCurve' x1='0%' y1='0%' x2='100%' y2='0%'>
            <stop offset='0%' stop-color='${p}'/>
            <stop offset='100%' stop-color='${s}'/>
          </linearGradient>
        </defs>
        <path d='M0 0 L960 0 L960 40 Q720 76 460 46 Q210 18 0 54 Z' fill='url(#gCurve)'/>
        <path d='M0 0 L960 0 L960 24 Q720 56 460 28 Q210 4 0 38 Z' fill='#FFFFFF' opacity='0.16'/>
        <path d='M735 540 Q840 480 960 500 L960 540 Z' fill='${p}' opacity='0.15'/>
        <path d='M820 540 Q890 502 960 518 L960 540 Z' fill='${p}' opacity='0.82'/>
        <rect x='0' y='535' width='960' height='5' fill='${p}'/>
      `;
      break;

    case 'split-hero-arch':
      body = `
        <defs>
          <linearGradient id='gArch2' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${p}' stop-opacity='0.14'/>
            <stop offset='100%' stop-color='${s}' stop-opacity='0.26'/>
          </linearGradient>
        </defs>
        <path d='M740 0 L960 0 L960 540 L740 540 C665 445 665 95 740 0 Z' fill='url(#gArch2)'/>
        <path d='M825 0 L960 0 L960 540 L825 540 C772 440 772 100 825 0 Z' fill='${p}' opacity='0.82'/>
        <circle cx='718' cy='92' r='24' fill='${s}' opacity='0.82'/>
        <circle cx='748' cy='462' r='14' fill='${p}' opacity='0.42'/>
        <rect x='36' y='506' width='120' height='4' rx='2' fill='${p}'/>
      `;
      break;

    case 'editorial-frame-badge':
      body = `
        <rect x='22' y='20' width='916' height='500' rx='12' fill='none' stroke='${subtleLine}' stroke-width='1.5'/>
        <rect x='22' y='20' width='180' height='7' rx='3.5' fill='${p}'/>
        <rect x='212' y='20' width='44' height='7' rx='3.5' fill='${s}' opacity='0.65'/>
        <path d='M870 20 L926 20 Q938 20 938 32 L938 86 Z' fill='${p}' opacity='0.14'/>
        <line x1='46' y1='492' x2='914' y2='492' stroke='${subtleLine}' stroke-width='1'/>
        <rect x='848' y='502' width='66' height='5' rx='2.5' fill='${p}' opacity='0.85'/>
      `;
      break;

    case 'minimal-swiss-grid':
      body = `
        <rect x='0' y='0' width='960' height='5' fill='${p}'/>
        <rect x='0' y='0' width='220' height='5' fill='${s}'/>
        <path d='M26 42 L26 24 L44 24 M916 24 L934 24 L934 42 M26 498 L26 516 L44 516 M916 516 L934 516 L934 498' fill='none' stroke='${p}' stroke-width='2' opacity='0.52'/>
        <line x1='26' y1='488' x2='934' y2='488' stroke='${subtleLine}' stroke-width='1'/>
        <rect x='878' y='498' width='56' height='14' rx='4' fill='${p}' opacity='0.16'/>
      `;
      break;

    case 'organic-blobs-fresh':
      body = `
        <circle cx='915' cy='40' r='135' fill='${s}' opacity='0.14'/>
        <circle cx='945' cy='95' r='74' fill='${p}' opacity='0.8'/>
        <circle cx='35' cy='515' r='115' fill='${p}' opacity='0.11'/>
        <circle cx='12' cy='535' r='54' fill='${s}' opacity='0.8'/>
        <rect x='36' y='26' width='76' height='5' rx='2.5' fill='${p}'/>
        <circle cx='124' cy='28.5' r='2.5' fill='${s}'/>
      `;
      break;

    case 'tech-mesh-prism':
      body = `
        <defs>
          <linearGradient id='gPrism' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${p}' stop-opacity='0.34'/>
            <stop offset='100%' stop-color='${s}' stop-opacity='0.06'/>
          </linearGradient>
        </defs>
        <polygon points='710,0 960,0 960,290 790,190' fill='url(#gPrism)'/>
        <polygon points='790,190 960,290 960,540 675,540' fill='${p}' opacity='0.12'/>
        <polygon points='845,90 960,25 960,210' fill='${s}' opacity='0.22'/>
        <line x1='710' y1='0' x2='790' y2='190' stroke='${p}' stroke-width='1.4' opacity='0.55'/>
        <line x1='790' y1='190' x2='675' y2='540' stroke='${s}' stroke-width='1.1' opacity='0.4'/>
        <rect x='0' y='0' width='960' height='4' fill='${p}'/>
        <rect x='32' y='506' width='96' height='3' rx='1.5' fill='${p}' opacity='0.85'/>
      `;
      break;

    case 'duotone-chevron-right':
      body = `
        <polygon points='740,0 855,0 745,270 855,540 740,540 630,270' fill='${p}' opacity='0.16'/>
        <polygon points='825,0 960,0 960,540 825,540 715,270' fill='${p}' opacity='0.32'/>
        <polygon points='895,0 960,0 960,540 895,540 805,270' fill='${s}' opacity='0.44'/>
        <rect x='0' y='530' width='960' height='10' fill='${p}' opacity='0.9'/>
        <rect x='0' y='530' width='210' height='10' fill='${s}'/>
      `;
      break;

    case 'midnight-gold-luxe':
      body = `
        <defs>
          <radialGradient id='goldHalo' cx='88%' cy='12%' r='44%'>
            <stop offset='0%' stop-color='${p}' stop-opacity='0.22'/>
            <stop offset='100%' stop-color='${p}' stop-opacity='0'/>
          </radialGradient>
        </defs>
        <rect x='0' y='0' width='960' height='540' fill='url(#goldHalo)'/>
        <rect x='20' y='20' width='920' height='500' rx='8' fill='none' stroke='${p}' stroke-width='1.2' opacity='0.38'/>
        <rect x='28' y='28' width='904' height='484' rx='5' fill='none' stroke='${s}' stroke-width='0.7' opacity='0.2'/>
        <path d='M740 0 L960 220 M800 0 L960 160 M860 0 L960 100' stroke='${p}' stroke-width='1.2' opacity='0.38'/>
        <rect x='874' y='44' width='26' height='26' rx='4' transform='rotate(45 887 57)' fill='none' stroke='${p}' stroke-width='1.8' opacity='0.85'/>
        <rect x='881' y='51' width='12' height='12' rx='2' transform='rotate(45 887 57)' fill='${s}' opacity='0.9'/>
        <rect x='20' y='515' width='920' height='5' rx='2.5' fill='${p}' opacity='0.88'/>
      `;
      break;

    case 'pinterest-liquid-wave':
      // Pinterest Col 3 signature: sculpted organic liquid wave curve on right third + delicate floating contour
      body = `
        <defs>
          <linearGradient id='plw1' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${p}'/>
            <stop offset='100%' stop-color='${s}'/>
          </linearGradient>
        </defs>
        <path d='M670 0 L960 0 L960 540 L635 540 C695 450 610 340 685 245 C748 165 620 80 670 0 Z' fill='${p}' opacity='${isDark ? '0.26' : '0.12'}'/>
        <path d='M745 0 L960 0 L960 540 L715 540 C775 445 705 335 770 240 C825 160 718 82 745 0 Z' fill='url(#plw1)' opacity='${isDark ? '0.88' : '0.94'}'/>
        <circle cx='698' cy='102' r='22' fill='${s}' opacity='0.35'/>
        <circle cx='662' cy='438' r='12' fill='${p}' opacity='0.55'/>
        <rect x='36' y='502' width='84' height='4' rx='2' fill='${p}'/>
        <rect x='128' y='502' width='22' height='4' rx='2' fill='${s}' opacity='0.65'/>
      `;
      break;

    case 'pinterest-cloud-scallop':
      // Pinterest Col 3 cloud-wave header mask with crisp soft layered contour
      body = `
        <defs>
          <linearGradient id='pcs1' x1='0%' y1='0%' x2='100%' y2='0%'>
            <stop offset='0%' stop-color='${p}'/>
            <stop offset='100%' stop-color='${s}'/>
          </linearGradient>
        </defs>
        <path d='M0 0 L960 0 L960 72 Q910 112 855 82 Q790 120 720 78 Q640 116 565 72 Q495 108 425 74 Q355 110 280 76 Q205 114 130 78 Q60 108 0 74 Z' fill='${s}' opacity='0.22'/>
        <path d='M0 0 L960 0 L960 48 Q905 86 845 58 Q780 94 710 56 Q635 90 560 50 Q488 84 420 54 Q348 88 275 56 Q200 92 125 58 Q55 86 0 54 Z' fill='url(#pcs1)' opacity='0.92'/>
        <path d='M780 540 Q850 485 960 510 L960 540 Z' fill='${p}' opacity='0.18'/>
        <rect x='36' y='506' width='96' height='4' rx='2' fill='${p}' opacity='0.85'/>
      `;
      break;

    case 'pinterest-pill-cutout':
      // Pinterest Col 3 bottom: sleek architectural oversized stadium pill cutout on right
      body = `
        <defs>
          <linearGradient id='ppc1' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${p}'/>
            <stop offset='100%' stop-color='${s}'/>
          </linearGradient>
        </defs>
        <rect x='672' y='74' width='350' height='220' rx='110' fill='url(#ppc1)' opacity='${isDark ? '0.88' : '0.94'}'/>
        <rect x='740' y='324' width='280' height='142' rx='71' fill='${p}' opacity='0.14'/>
        <rect x='642' y='118' width='68' height='68' rx='34' fill='${s}' opacity='0.28'/>
        <line x1='36' y1='496' x2='680' y2='496' stroke='${subtleLine}' stroke-width='1.2'/>
        <rect x='36' y='508' width='64' height='4' rx='2' fill='${p}'/>
      `;
      break;

    case 'pinterest-noir-split':
      // Pinterest Col 4 iconic 60/40 editorial split with stark high-contrast right panel
      body = `
        <rect x='606' y='0' width='354' height='540' fill='${p}' opacity='${isDark ? '0.92' : '0.96'}'/>
        <rect x='596' y='0' width='10' height='540' fill='${s}' opacity='0.55'/>
        <line x1='646' y1='46' x2='920' y2='46' stroke='#FFFFFF' stroke-width='1' opacity='0.22'/>
        <line x1='646' y1='494' x2='920' y2='494' stroke='#FFFFFF' stroke-width='1' opacity='0.22'/>
        <rect x='646' y='64' width='48' height='5' rx='2.5' fill='#FFFFFF' opacity='0.85'/>
        <circle cx='900' cy='462' r='16' fill='none' stroke='#FFFFFF' stroke-width='1.5' opacity='0.45'/>
        <rect x='36' y='36' width='44' height='4' rx='2' fill='${p}'/>
        <line x1='36' y1='494' x2='564' y2='494' stroke='${subtleLine}' stroke-width='1.2'/>
      `;
      break;

    case 'pinterest-diagonal-slash':
      // Pinterest Col 5 high-fashion diagonal architectural blade slice
      body = `
        <polygon points='756,0 960,0 960,540 584,540' fill='${p}' opacity='${isDark ? '0.88' : '0.94'}'/>
        <polygon points='732,0 756,0 584,540 560,540' fill='${s}' opacity='0.35'/>
        <line x1='716' y1='0' x2='544' y2='540' stroke='${p}' stroke-width='1.4' opacity='0.4'/>
        <rect x='36' y='36' width='64' height='5' rx='2.5' fill='${p}'/>
        <rect x='36' y='500' width='110' height='4' rx='2' fill='${s}' opacity='0.6'/>
        <circle cx='892' cy='70' r='22' fill='none' stroke='#FFFFFF' stroke-width='1.4' opacity='0.4'/>
      `;
      break;

    case 'pinterest-agency-bold':
      // Pinterest Col 1 Voda/Agency style: bold corner graphic block + precision circular KPI rings
      body = `
        <rect x='0' y='0' width='960' height='7' fill='${p}'/>
        <polygon points='730,0 960,0 960,224 830,224' fill='${p}' opacity='${isDark ? '0.9' : '0.92'}'/>
        <circle cx='824' cy='356' r='92' fill='none' stroke='${subtleLine}' stroke-width='10'/>
        <circle cx='824' cy='356' r='92' fill='none' stroke='${p}' stroke-width='10' stroke-dasharray='390 200' stroke-linecap='round' transform='rotate(-90 824 356)'/>
        <circle cx='824' cy='356' r='64' fill='none' stroke='${s}' stroke-width='2' stroke-dasharray='6 6' opacity='0.45'/>
        <rect x='36' y='496' width='68' height='6' rx='3' fill='${p}'/>
        <rect x='114' y='496' width='22' height='6' rx='3' fill='${s}' opacity='0.65'/>
      `;
      break;

    case 'pinterest-envelope-fold':
      // Pinterest Col 3 top: sculpted geometric V-envelope fold header
      body = `
        <defs>
          <linearGradient id='pef1' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${p}'/>
            <stop offset='100%' stop-color='${s}'/>
          </linearGradient>
        </defs>
        <polygon points='0,0 960,0 960,64 480,118 0,64' fill='${s}' opacity='0.16'/>
        <polygon points='0,0 960,0 960,44 480,96 0,44' fill='url(#pef1)' opacity='0.94'/>
        <line x1='0' y1='44' x2='480' y2='96' stroke='#FFFFFF' stroke-width='1.5' opacity='0.3'/>
        <line x1='960' y1='44' x2='480' y2='96' stroke='#FFFFFF' stroke-width='1.5' opacity='0.3'/>
        <rect x='436' y='506' width='88' height='4' rx='2' fill='${p}' opacity='0.85'/>
      `;
      break;

    case 'pinterest-bauhaus-arc':
      // Classic Bauhaus geometric quarter-circle + crisp modernist hairlines
      body = `
        <path d='M960 0 L960 270 A270 270 0 0 1 690 0 Z' fill='${p}' opacity='${isDark ? '0.86' : '0.9'}'/>
        <path d='M960 270 L960 540 L760 540 A200 200 0 0 1 960 340 Z' fill='${s}' opacity='0.22'/>
        <circle cx='712' cy='292' r='36' fill='${s}' opacity='0.88'/>
        <line x1='36' y1='44' x2='660' y2='44' stroke='${subtleLine}' stroke-width='1.2'/>
        <line x1='690' y1='0' x2='690' y2='540' stroke='${subtleLine}' stroke-width='1' opacity='0.6'/>
        <rect x='36' y='500' width='76' height='5' rx='2.5' fill='${p}'/>
      `;
      break;

    case 'pinterest-magazine-frame':
      // High-fashion lookbook editorial border + top folio line + offset gallery plate
      body = `
        <rect x='24' y='24' width='912' height='492' fill='none' stroke='${p}' stroke-width='1.2' opacity='0.35'/>
        <line x1='24' y1='64' x2='936' y2='64' stroke='${subtleLine}' stroke-width='1'/>
        <line x1='24' y1='478' x2='936' y2='478' stroke='${subtleLine}' stroke-width='1'/>
        <rect x='676' y='88' width='232' height='366' rx='6' fill='${p}' opacity='${isDark ? '0.16' : '0.07'}'/>
        <rect x='694' y='106' width='196' height='330' rx='4' fill='none' stroke='${s}' stroke-width='1' opacity='0.35'/>
        <rect x='42' y='40' width='48' height='5' rx='2.5' fill='${p}'/>
        <rect x='860' y='40' width='58' height='5' rx='2.5' fill='${s}' opacity='0.6'/>
        <rect x='42' y='493' width='84' height='4' rx='2' fill='${p}' opacity='0.65'/>
      `;
      break;

    case 'pinterest-mesh-halo':
      // Ethereal multi-orb studio gradient aura + ultra-clean hairline border
      body = `
        <defs>
          <radialGradient id='pmh1' cx='86%' cy='18%' r='42%'>
            <stop offset='0%' stop-color='${p}' stop-opacity='${isDark ? '0.38' : '0.26'}'/>
            <stop offset='100%' stop-color='${p}' stop-opacity='0'/>
          </radialGradient>
          <radialGradient id='pmh2' cx='14%' cy='86%' r='44%'>
            <stop offset='0%' stop-color='${s}' stop-opacity='${isDark ? '0.32' : '0.24'}'/>
            <stop offset='100%' stop-color='${s}' stop-opacity='0'/>
          </radialGradient>
        </defs>
        <rect x='0' y='0' width='960' height='540' fill='url(#pmh1)'/>
        <rect x='0' y='0' width='960' height='540' fill='url(#pmh2)'/>
        <rect x='22' y='22' width='916' height='496' rx='18' fill='none' stroke='${glassStroke}' stroke-width='1.2'/>
        <circle cx='900' cy='58' r='10' fill='${p}' opacity='0.28'/>
        <circle cx='900' cy='58' r='4' fill='${p}'/>
        <rect x='42' y='494' width='80' height='4' rx='2' fill='${p}' opacity='0.8'/>
      `;
      break;

    case 'pinterest-ribbon-diagonal':
      // Bold modern tilted color sash with clean negative space on left
      body = `
        <defs>
          <linearGradient id='prd1' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='${p}'/>
            <stop offset='100%' stop-color='${s}'/>
          </linearGradient>
        </defs>
        <polygon points='665,0 785,0 960,175 960,295' fill='url(#prd1)' opacity='0.94'/>
        <polygon points='795,0 865,0 960,95 960,165' fill='${p}' opacity='0.2'/>
        <polygon points='635,0 652,0 960,308 960,325' fill='${s}' opacity='0.35'/>
        <rect x='0' y='533' width='960' height='7' fill='url(#prd1)'/>
        <rect x='36' y='504' width='64' height='4' rx='2' fill='${p}'/>
      `;
      break;

    case 'pinterest-donut-infographic':
      // Pinterest Col 5 minimalist concentric infographic arcs in right margin
      body = `
        <circle cx='815' cy='270' r='132' fill='none' stroke='${subtleLine}' stroke-width='14'/>
        <circle cx='815' cy='270' r='132' fill='none' stroke='${p}' stroke-width='14' stroke-dasharray='520 320' stroke-linecap='round' transform='rotate(-90 815 270)'/>
        <circle cx='815' cy='270' r='96' fill='none' stroke='${subtleLine}' stroke-width='10'/>
        <circle cx='815' cy='270' r='96' fill='none' stroke='${s}' stroke-width='10' stroke-dasharray='340 280' stroke-linecap='round' transform='rotate(-35 815 270)'/>
        <circle cx='815' cy='270' r='62' fill='none' stroke='${p}' stroke-width='2' stroke-dasharray='4 5' opacity='0.35'/>
        <line x1='36' y1='44' x2='620' y2='44' stroke='${subtleLine}' stroke-width='1.2'/>
        <line x1='36' y1='494' x2='620' y2='494' stroke='${subtleLine}' stroke-width='1.2'/>
        <rect x='36' y='32' width='56' height='4' rx='2' fill='${p}'/>
      `;
      break;

    default:
      return null;
  }

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='960' height='540' viewBox='0 0 960 540' preserveAspectRatio='none'>${body}</svg>`;
  const uri = `data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;
  DECOR_URI_CACHE.set(cacheKey, uri);
  return uri;
}

export const ENTRANCE_ANIMATION_GROUPS = [
  'Teks & Tipografi',
  'Gambar & Media',
  'Shape & Infografis',
  'Fisika & Organik',
  'Edgy, 3D & Efek Khusus',
] as const;

export type EntranceAnimationGroup = (typeof ENTRANCE_ANIMATION_GROUPS)[number];

export const ENTRANCE_ANIMATIONS: {
  id: AnimationType;
  label: string;
  shortLabel: string;
  group: EntranceAnimationGroup;
  category: EntranceAnimationGroup;
  isOriginal?: boolean;
  description?: string;
}[] = (
  [
    // 1. Teks & Tipografi (Kinetic Typography)
    { id: 'none', label: 'Tanpa Animasi', shortLabel: 'None', category: 'Teks & Tipografi' },
    {
      id: 'mask-reveal-up',
      label: 'Mask Reveal (Slide-Up)',
      shortLabel: 'Mask ↑',
      category: 'Teks & Tipografi',
      description: 'Teks meluncur bersih dari balik garis tak terlihat (clipping mask) ala presentasi eksekutif',
    },
    {
      id: 'typewriter-cursor',
      label: 'Typewriter with Cursor',
      shortLabel: 'Typewriter',
      category: 'Teks & Tipografi',
      description: 'Huruf muncul bertahap lengkap dengan kursor berkedip ala layar coding / mesin ketik',
    },
    {
      id: 'text-scramble',
      label: 'Text Scramble / Decoder',
      shortLabel: 'Scramble',
      category: 'Teks & Tipografi',
      description: 'Efek dekoder futuristik dengan karakter berkedip cepat sebelum terkunci menjadi teks asli',
    },
    {
      id: 'word-pop',
      label: 'Word-by-Word Pop',
      shortLabel: 'Word Pop',
      category: 'Teks & Tipografi',
      description: 'Teks memantul ritmis berirama mengikuti ketukan narasi ala Reels & storytelling cepat',
    },
    {
      id: 'focus-expand',
      label: 'Tracking Expand',
      shortLabel: 'Tracking',
      category: 'Teks & Tipografi',
      description: 'Jarak antar huruf melebar atau menyempit sinematik saat judul muncul di layar',
    },
    {
      id: 'highlighter-swipe',
      label: 'Highlighter Swipe',
      shortLabel: 'Stabilo',
      category: 'Teks & Tipografi',
      description: 'Sapuan blok warna cerah melintas di belakang teks seperti goresan stabilo',
    },

    // 2. Gambar & Media (Image Motion)
    {
      id: 'ken-burns',
      label: 'Ken Burns Effect',
      shortLabel: 'Ken Burns',
      category: 'Gambar & Media',
      description: 'Zoom-in dan geser (pan) super lambat dan halus pada foto statis ala film dokumenter',
    },
    {
      id: 'parallax-rise',
      label: 'Parallax Depth Layering',
      shortLabel: 'Parallax',
      category: 'Gambar & Media',
      description: 'Masuk dengan kedalaman perspektif 2.5D yang mengangkat subjek ke depan layar',
    },
    {
      id: 'polaroid-drop',
      label: 'Polaroid Drop & Tilt',
      shortLabel: 'Polaroid',
      category: 'Gambar & Media',
      description: 'Foto jatuh dari atas ke kanvas dengan rotasi miring estetik seolah diletakkan di meja',
    },
    {
      id: 'curtain-left',
      label: 'Curtain / Shape Wipe Reveal',
      shortLabel: 'Curtain',
      category: 'Gambar & Media',
      description: 'Gambar tersingkap bertahap dari balik sapuan tirai/blok warna berkecepatan tinggi',
    },
    {
      id: 'curtain-right',
      label: 'Curtain Wipe Kanan',
      shortLabel: 'Curtain →',
      category: 'Gambar & Media',
    },
    {
      id: 'tilt-card-3d',
      label: '3D Tilt / Hover Card',
      shortLabel: '3D Card',
      category: 'Gambar & Media',
      description: 'Kartu atau foto miring halus dalam perspektif 3D lengkap dengan bayangan lembut',
    },
    {
      id: 'color-wash-shift',
      label: 'Color Wash Shift',
      shortLabel: 'Mono→Color',
      category: 'Gambar & Media',
      description: 'Masuk dalam mode monokrom/hitam-putih lalu perlahan mekar menjadi warna penuh',
    },

    // 3. Shape, Ikon & Infografis
    {
      id: 'trim-paths',
      label: 'Trim Paths (Line Drawing)',
      shortLabel: 'Line Draw',
      category: 'Shape & Infografis',
      description: 'Garis, panah, atau outline ikon tergambar otomatis dari ujung ke ujung secara presisi',
    },
    {
      id: 'liquid-blob',
      label: 'Morphing Liquid Blob',
      shortLabel: 'Liquid Blob',
      category: 'Shape & Infografis',
      description: 'Bentuk organik lentur seperti cairan yang berubah bentuk mulus saat muncul',
    },
    {
      id: 'counter-rollup',
      label: 'Counter Roll-Up (Ticker)',
      shortLabel: 'Counter',
      category: 'Shape & Infografis',
      description: 'Angka statistik berputar naik cepat dari nol menuju target secara meyakinkan',
    },
    {
      id: 'stagger-cascade',
      label: 'Staggered Cascade (Domino)',
      shortLabel: 'Domino',
      category: 'Shape & Infografis',
      description: 'Efek domino berurutan yang rapi dan terstruktur untuk kartu, daftar, dan ikon',
    },
    {
      id: 'chart-grow',
      label: 'Chart Grow with Easing',
      shortLabel: 'Chart Grow',
      category: 'Shape & Infografis',
      description: 'Batang grafik atau elemen data memanjang dari dasar dengan perlambatan halus',
    },
    {
      id: 'radial-burst',
      label: 'Radial Burst / Spark Pop',
      shortLabel: 'Spark Pop',
      category: 'Shape & Infografis',
      description: 'Pop cepat disertai ledakan cahaya radial singkat dari belakang ikon atau angka',
    },
    { id: 'wipe-right', label: 'Wipe Right', shortLabel: 'Wipe →', category: 'Shape & Infografis' },
    { id: 'wipe-left', label: 'Wipe Left', shortLabel: 'Wipe ←', category: 'Shape & Infografis' },
    { id: 'wipe-up', label: 'Wipe Up', shortLabel: 'Wipe ↑', category: 'Shape & Infografis' },
    { id: 'wipe-down', label: 'Wipe Down', shortLabel: 'Wipe ↓', category: 'Shape & Infografis' },
    { id: 'split-reveal', label: 'Split Center', shortLabel: 'Split H', category: 'Shape & Infografis' },
    { id: 'split-vertical', label: 'Split Vertical', shortLabel: 'Split V', category: 'Shape & Infografis' },
    { id: 'iris-circle', label: 'Iris Circle', shortLabel: 'Iris', category: 'Shape & Infografis' },
    { id: 'diamond-reveal', label: 'Diamond Reveal', shortLabel: 'Diamond', category: 'Shape & Infografis' },
    { id: 'unfold-horizontal', label: 'Unfold Wide', shortLabel: 'Unfold', category: 'Shape & Infografis' },

    // 4. Fisika & Gerakan Organik (Motion Physics)
    {
      id: 'gravity-prism',
      label: 'Kilau Gravitasi (Original)',
      shortLabel: '★ Gravitasi',
      category: 'Fisika & Organik',
      isOriginal: true,
      description: 'Karya original: kristalisasi optik melayang dengan kilau prisma dan pantulan pegas presisi',
    },
    {
      id: 'spring-up',
      label: 'Overshoot & Settle (Elastic)',
      shortLabel: 'Elastic ↑',
      category: 'Fisika & Organik',
      description: 'Objek meluncur sedikit melewati titik akhir lalu memantul luwes kembali ke posisi pas',
    },
    {
      id: 'rubber-pop',
      label: 'Squash & Stretch',
      shortLabel: 'Squash',
      category: 'Fisika & Organik',
      description: 'Prinsip klasik animasi 2D: memipih saat mendarat dan memanjang saat melesat cepat',
    },
    {
      id: 'float',
      label: 'Floating / Bobbing',
      shortLabel: 'Float ↑',
      category: 'Fisika & Organik',
      description: 'Objek muncul melayang lembut naik-turun seolah tanpa bobot',
    },
    {
      id: 'pendulum-swing',
      label: 'Pendulum Swing',
      shortLabel: 'Pendulum',
      category: 'Fisika & Organik',
      description: 'Masuk seolah digantung dari atas lalu berayun pelan hingga berhenti natural',
    },
    {
      id: 'magnetic-snap',
      label: 'Magnetic Snap',
      shortLabel: 'Magnet',
      category: 'Fisika & Organik',
      description: 'Tertarik cepat dan menempel tepat ke posisi akhir seperti daya tarik magnet',
    },
    {
      id: 'elastic-drop',
      label: 'Gravity Drop & Bounce',
      shortLabel: 'Gravity',
      category: 'Fisika & Organik',
      description: 'Jatuh dari atas layar mengikuti gravitasi dan memantul 2–3 kali sebelum diam',
    },
    { id: 'fade', label: 'Fade In', shortLabel: 'Fade', category: 'Fisika & Organik' },
    { id: 'float-down', label: 'Float Down', shortLabel: 'Float ↓', category: 'Fisika & Organik' },
    { id: 'zoom', label: 'Zoom In', shortLabel: 'Zoom', category: 'Fisika & Organik' },
    { id: 'zoom-out-in', label: 'Zoom Settle', shortLabel: 'Settle', category: 'Fisika & Organik' },
    { id: 'slide-blur-up', label: 'Slide Blur Up', shortLabel: 'Blur ↑', category: 'Fisika & Organik' },
    { id: 'fly-left', label: 'Fly In Left', shortLabel: 'Fly ←', category: 'Fisika & Organik' },
    { id: 'fly-right', label: 'Fly In Right', shortLabel: 'Fly →', category: 'Fisika & Organik' },
    { id: 'fly-top', label: 'Fly In Top', shortLabel: 'Fly ↑', category: 'Fisika & Organik' },
    { id: 'fly-bottom', label: 'Fly In Bottom', shortLabel: 'Fly ↓', category: 'Fisika & Organik' },
    { id: 'slide-blur-left', label: 'Motion Blur Left', shortLabel: 'M-Blur ←', category: 'Fisika & Organik' },
    { id: 'slide-blur-right', label: 'Motion Blur Right', shortLabel: 'M-Blur →', category: 'Fisika & Organik' },
    { id: 'glide-diagonal', label: 'Glide Diagonal', shortLabel: 'Glide', category: 'Fisika & Organik' },
    { id: 'skew-slide', label: 'Skew Slide', shortLabel: 'Skew', category: 'Fisika & Organik' },
    { id: 'lightspeed-in', label: 'Lightspeed', shortLabel: 'Speed', category: 'Fisika & Organik' },
    { id: 'boomerang-in', label: 'Boomerang Slide', shortLabel: 'Boomerang', category: 'Fisika & Organik' },
    { id: 'pop-bounce', label: 'Pop Bounce', shortLabel: 'Pop', category: 'Fisika & Organik' },
    { id: 'bounce-left', label: 'Bounce Left', shortLabel: 'Bnc ←', category: 'Fisika & Organik' },
    { id: 'bounce-right', label: 'Bounce Right', shortLabel: 'Bnc →', category: 'Fisika & Organik' },
    { id: 'bounce-up', label: 'Bounce Up', shortLabel: 'Bnc ↑', category: 'Fisika & Organik' },

    // 5. Edgy, Retro, 3D & Efek Khusus
    {
      id: 'glitch-jitter',
      label: 'Glitch Jitter',
      shortLabel: 'Glitch',
      category: 'Edgy, 3D & Efek Khusus',
      description: 'Getaran cepat dengan pergeseran warna RGB sesaat bergaya teknologi & gaming',
    },
    {
      id: 'stop-motion-boil',
      label: 'Stop-Motion Boil (Wiggle)',
      shortLabel: 'Boil Wiggle',
      category: 'Edgy, 3D & Efek Khusus',
      description: 'Getar organik frame-rate rendah ala ilustrasi gambar tangan di atas kertas',
    },
    {
      id: 'neon-flicker',
      label: 'Neon Flicker',
      shortLabel: 'Neon',
      category: 'Edgy, 3D & Efek Khusus',
      description: 'Berkedip-kedip cepat sebelum menyala terang seperti lampu neon yang baru hidup',
    },
    {
      id: 'liquid-fill',
      label: 'Liquid Fill',
      shortLabel: 'Liquid Fill',
      category: 'Edgy, 3D & Efek Khusus',
      description: 'Terisi dari bawah ke atas dengan permukaan bergelombang seperti air dituang',
    },
    {
      id: 'blur-reveal',
      label: 'Glassmorphism Blur-In',
      shortLabel: 'Glass Blur',
      category: 'Edgy, 3D & Efek Khusus',
      description: 'Masuk dari buram pekat & transparan lalu menajam bersih bergaya antarmuka kaca',
    },
    {
      id: 'fold-open',
      label: 'Paper Fold / Unfold',
      shortLabel: 'Paper Fold',
      category: 'Edgy, 3D & Efek Khusus',
      description: 'Kartu atau teks terbuka seperti lipatan kertas origami yang terasa tactile',
    },
    { id: 'flip-up', label: '3D Flip Up', shortLabel: 'Flip ↑', category: 'Edgy, 3D & Efek Khusus' },
    { id: 'flip-down', label: '3D Flip Down', shortLabel: 'Flip ↓', category: 'Edgy, 3D & Efek Khusus' },
    { id: 'flip-left', label: '3D Flip Left', shortLabel: 'Flip ←', category: 'Edgy, 3D & Efek Khusus' },
    { id: 'flip-right', label: '3D Flip Right', shortLabel: 'Flip →', category: 'Edgy, 3D & Efek Khusus' },
    { id: 'swivel', label: '3D Swivel', shortLabel: 'Swivel', category: 'Edgy, 3D & Efek Khusus' },
    { id: 'door-swing', label: 'Door Swing', shortLabel: 'Door', category: 'Edgy, 3D & Efek Khusus' },
    { id: 'spin-in', label: 'Spin In', shortLabel: 'Spin', category: 'Edgy, 3D & Efek Khusus' },
    { id: 'spiral-in', label: 'Spiral In', shortLabel: 'Spiral', category: 'Edgy, 3D & Efek Khusus' },
    { id: 'vortex-in', label: 'Vortex Zoom', shortLabel: 'Vortex', category: 'Edgy, 3D & Efek Khusus' },
    { id: 'newspaper-in', label: 'Newspaper Spin', shortLabel: 'News', category: 'Edgy, 3D & Efek Khusus' },
    { id: 'drop-scale', label: 'Drop Impact', shortLabel: 'Impact', category: 'Edgy, 3D & Efek Khusus' },
    { id: 'roll-in-left', label: 'Roll In Left', shortLabel: 'Roll ←', category: 'Edgy, 3D & Efek Khusus' },
    { id: 'roll-in-right', label: 'Roll In Right', shortLabel: 'Roll →', category: 'Edgy, 3D & Efek Khusus' },
    {
      id: 'roulette',
      label: 'Roulette Spin',
      shortLabel: 'Roulette',
      category: 'Edgy, 3D & Efek Khusus',
      description: 'Putaran roda roulette cepat yang melambat halus hingga berhenti presisi',
    },
  ] as const
).map((item) => ({ ...item, group: item.category }));

export const EMPHASIS_ANIMATION_GROUPS = [
  'Halus & Organik',
  'Cahaya & Kilau',
  'Gerak & Ritme',
  '3D & Ekspresif',
] as const;

export type EmphasisAnimationGroup = (typeof EMPHASIS_ANIMATION_GROUPS)[number];

export const EMPHASIS_ANIMATIONS: {
  id: EmphasisAnimationType;
  label: string;
  shortLabel: string;
  group: EmphasisAnimationGroup;
  isOriginal?: boolean;
  description?: string;
}[] = [
  // Halus & Organik (deduplicated: levitate & bob-soft merged into float-loop; teeter merged into sway)
  { id: 'none', label: 'Tidak Ada', shortLabel: 'None', group: 'Halus & Organik' },
  {
    id: 'float-loop',
    label: 'Floating / Levitate (Melayang)',
    shortLabel: 'Levitate',
    group: 'Halus & Organik',
    description: 'Melayang naik-turun pelan dan mulus seolah tanpa gravitasi',
  },
  {
    id: 'sway',
    label: 'Gentle Sway / Tilt (Mengayun)',
    shortLabel: 'Sway',
    group: 'Halus & Organik',
    description: 'Miring kanan-kiri halus 2°–5° dengan tempo santai seperti tertiup angin',
  },
  {
    id: 'hand-drawn-boil',
    label: 'Hand-Drawn Boil (Getar Organik)',
    shortLabel: 'Boil',
    group: 'Halus & Organik',
    description: 'Getar super halus frame-rate rendah ala ilustrasi gambar tangan (stop-motion)',
  },
  { id: 'pulse', label: 'Pulse Halus', shortLabel: 'Pulse', group: 'Halus & Organik' },
  { id: 'breathe', label: 'Breathe Scale', shortLabel: 'Breathe', group: 'Halus & Organik' },
  { id: 'zoom-pulse', label: 'Zoom Pulse', shortLabel: 'Zoom', group: 'Halus & Organik' },
  { id: 'orbit-float', label: 'Orbit Float', shortLabel: 'Orbit', group: 'Halus & Organik' },

  // Cahaya & Kilau
  {
    id: 'aurora-pulse',
    label: 'Aura Kristal (Original)',
    shortLabel: '★ Kristal',
    group: 'Cahaya & Kilau',
    isOriginal: true,
  },
  {
    id: 'shimmer',
    label: 'Shimmer / Glossy Sheen',
    shortLabel: 'Shimmer',
    group: 'Cahaya & Kilau',
    description: 'Pantulan kilau cahaya tipis melintas miring di permukaan teks, badge, atau tombol',
  },
  {
    id: 'breathing-glow',
    label: 'Breathing Glow (Cahaya Bernapas)',
    shortLabel: 'Glow Breath',
    group: 'Cahaya & Kilau',
    description: 'Outer glow dan bayangan lembut meredup & menyala ritmis tanpa mengubah ukuran objek',
  },
  { id: 'glow-gold', label: 'Kilau Emas', shortLabel: 'Gold', group: 'Cahaya & Kilau' },
  { id: 'glow-emerald', label: 'Kilau Hijau', shortLabel: 'Emerald', group: 'Cahaya & Kilau' },
  { id: 'glow-rose', label: 'Kilau Merah Muda', shortLabel: 'Rose', group: 'Cahaya & Kilau' },
  { id: 'neon-glow', label: 'Neon Glow', shortLabel: 'Neon', group: 'Cahaya & Kilau' },
  { id: 'color-glow', label: 'Rainbow Glow', shortLabel: 'Rainbow', group: 'Cahaya & Kilau' },
  { id: 'ripple-pulse', label: 'Ripple Pulse', shortLabel: 'Ripple', group: 'Cahaya & Kilau' },
  { id: 'sonar-ring', label: 'Sonar Ring', shortLabel: 'Sonar', group: 'Cahaya & Kilau' },
  { id: 'flash-soft', label: 'Flash Soft', shortLabel: 'Flash', group: 'Cahaya & Kilau' },
  { id: 'twinkle', label: 'Twinkle Spark', shortLabel: 'Twinkle', group: 'Cahaya & Kilau' },

  // Gerak & Ritme (deduplicated: vibrate & tilt-shake merged into aggressive-rumble)
  {
    id: 'aggressive-rumble',
    label: 'Aggressive Shake / Rumble',
    shortLabel: 'Rumble',
    group: 'Gerak & Ritme',
    description: 'Getar cepat & acak intensitas tinggi seperti gempa atau bass kencang untuk alert dramatis',
  },
  { id: 'bounce-gentle', label: 'Mantul Lembut', shortLabel: 'Bounce', group: 'Gerak & Ritme' },
  { id: 'jelly-bounce', label: 'Jelly Bounce', shortLabel: 'Jelly', group: 'Gerak & Ritme' },
  { id: 'heartbeat', label: 'Heartbeat', shortLabel: 'Beat', group: 'Gerak & Ritme' },
  { id: 'pop-beat', label: 'Pop Beat', shortLabel: 'Pop', group: 'Gerak & Ritme' },
  { id: 'focus-pop', label: 'Focus Pop', shortLabel: 'Focus', group: 'Gerak & Ritme' },
  { id: 'swing', label: 'Swing', shortLabel: 'Swing', group: 'Gerak & Ritme' },
  { id: 'pendulum', label: 'Pendulum', shortLabel: 'Pendulum', group: 'Gerak & Ritme' },
  { id: 'bell-ring', label: 'Bell Ring', shortLabel: 'Bell', group: 'Gerak & Ritme' },
  { id: 'wobble', label: 'Wobble', shortLabel: 'Wobble', group: 'Gerak & Ritme' },
  { id: 'tada', label: 'Tada Selebrasi', shortLabel: 'Tada', group: 'Gerak & Ritme' },
  { id: 'jello', label: 'Jello Kenyal', shortLabel: 'Jello', group: 'Gerak & Ritme' },
  { id: 'rubber-loop', label: 'Rubber Loop', shortLabel: 'Rubber', group: 'Gerak & Ritme' },
  { id: 'squash-stretch', label: 'Squash & Stretch', shortLabel: 'Squash', group: 'Gerak & Ritme' },

  // 3D & Ekspresif
  { id: 'spin-slow', label: 'Putar Pelan', shortLabel: 'Spin', group: '3D & Ekspresif' },
  { id: 'flip-gentle', label: '3D Flip Gentle', shortLabel: 'Flip', group: '3D & Ekspresif' },
  { id: 'flip-card-peek', label: '3D Card Peek', shortLabel: 'Peek', group: '3D & Ekspresif' },
  { id: 'tilt-3d', label: '3D Tilt Hover', shortLabel: '3D Tilt', group: '3D & Ekspresif' },
  { id: 'swing-3d', label: '3D Swing Depth', shortLabel: '3D Swing', group: '3D & Ekspresif' },
  { id: 'bounce-3d', label: '3D Pop Lift', shortLabel: '3D Lift', group: '3D & Ekspresif' },
  { id: 'head-shake', label: 'Head Shake', shortLabel: 'Shake', group: '3D & Ekspresif' },
  { id: 'wave-skew', label: 'Wave Skew', shortLabel: 'Wave', group: '3D & Ekspresif' },
  { id: 'glitch-micro', label: 'Micro Glitch', shortLabel: 'Glitch', group: '3D & Ekspresif' },
  { id: 'roulette', label: 'Roulette Wheel', shortLabel: 'Roulette', group: '3D & Ekspresif' },
];

export const EXIT_ANIMATION_GROUPS = [
  'Dasar',
  'Dinamis',
  'Reveal & Wipe',
  '3D & Ekspresif',
] as const;

export type ExitAnimationGroup = (typeof EXIT_ANIMATION_GROUPS)[number];

export const EXIT_ANIMATIONS: {
  id: ExitAnimationType;
  label: string;
  shortLabel: string;
  group: ExitAnimationGroup;
  isOriginal?: boolean;
}[] = [
  // Dasar (7)
  { id: 'none', label: 'Tetap Tampil', shortLabel: 'None', group: 'Dasar' },
  { id: 'fade-out', label: 'Fade Out', shortLabel: 'Fade', group: 'Dasar' },
  { id: 'float-out', label: 'Float Out Up', shortLabel: 'Float ↑', group: 'Dasar' },
  { id: 'float-out-down', label: 'Float Out Down', shortLabel: 'Float ↓', group: 'Dasar' },
  { id: 'zoom-out', label: 'Zoom Out', shortLabel: 'Zoom', group: 'Dasar' },
  { id: 'pop-out', label: 'Pop Out', shortLabel: 'Pop', group: 'Dasar' },
  { id: 'blur-out', label: 'Blur Out', shortLabel: 'Blur', group: 'Dasar' },
  // Dinamis (8)
  { id: 'fly-out-left', label: 'Fly Out Left', shortLabel: 'Fly ←', group: 'Dinamis' },
  { id: 'fly-out-right', label: 'Fly Out Right', shortLabel: 'Fly →', group: 'Dinamis' },
  { id: 'fly-out-top', label: 'Fly Out Top', shortLabel: 'Fly ↑', group: 'Dinamis' },
  { id: 'fly-out-bottom', label: 'Fly Out Bottom', shortLabel: 'Fly ↓', group: 'Dinamis' },
  { id: 'glide-out-diagonal', label: 'Glide Diagonal', shortLabel: 'Glide', group: 'Dinamis' },
  { id: 'skew-out-left', label: 'Skew Out Left', shortLabel: 'Skew ←', group: 'Dinamis' },
  { id: 'skew-out-right', label: 'Skew Out Right', shortLabel: 'Skew →', group: 'Dinamis' },
  { id: 'lightspeed-out', label: 'Lightspeed Out', shortLabel: 'Speed', group: 'Dinamis' },
  // Reveal & Wipe (7)
  { id: 'wipe-out-left', label: 'Wipe Out Left', shortLabel: 'Wipe ←', group: 'Reveal & Wipe' },
  { id: 'wipe-out-right', label: 'Wipe Out Right', shortLabel: 'Wipe →', group: 'Reveal & Wipe' },
  { id: 'wipe-out-up', label: 'Wipe Out Up', shortLabel: 'Wipe ↑', group: 'Reveal & Wipe' },
  { id: 'wipe-out-down', label: 'Wipe Out Down', shortLabel: 'Wipe ↓', group: 'Reveal & Wipe' },
  { id: 'split-out-h', label: 'Split Close H', shortLabel: 'Split H', group: 'Reveal & Wipe' },
  { id: 'split-out-v', label: 'Split Close V', shortLabel: 'Split V', group: 'Reveal & Wipe' },
  { id: 'iris-out', label: 'Iris Close', shortLabel: 'Iris', group: 'Reveal & Wipe' },
  // 3D & Ekspresif (9)
  { id: 'prism-dissolve', label: 'Larut Prisma (Original)', shortLabel: '★ Prisma', group: '3D & Ekspresif', isOriginal: true },
  { id: 'shrink-spin-out', label: 'Shrink Spin', shortLabel: 'Spin', group: '3D & Ekspresif' },
  { id: 'spiral-out', label: 'Spiral Out', shortLabel: 'Spiral', group: '3D & Ekspresif' },
  { id: 'flip-out-up', label: '3D Flip Out Up', shortLabel: 'Flip ↑', group: '3D & Ekspresif' },
  { id: 'flip-out-down', label: '3D Flip Out Down', shortLabel: 'Flip ↓', group: '3D & Ekspresif' },
  { id: 'swivel-out', label: '3D Swivel Out', shortLabel: 'Swivel', group: '3D & Ekspresif' },
  { id: 'door-close', label: 'Door Close', shortLabel: 'Door', group: '3D & Ekspresif' },
  { id: 'drop-out', label: 'Gravity Drop', shortLabel: 'Drop', group: '3D & Ekspresif' },
  { id: 'roll-out-right', label: 'Roll Out Right', shortLabel: 'Roll →', group: '3D & Ekspresif' },
];

export const ANIMATION_EASINGS: { id: AnimationEasing; label: string; css: string }[] = [
  { id: 'smooth', label: 'Smooth Out', css: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  { id: 'snappy', label: 'Snappy', css: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  { id: 'spring', label: 'Spring Pop', css: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
  { id: 'ease-in-out', label: 'Ease In-Out', css: 'ease-in-out' },
  { id: 'linear', label: 'Linear', css: 'linear' },
];

export function getEasingCss(easing?: AnimationEasing): string {
  return ANIMATION_EASINGS.find((e) => e.id === easing)?.css ?? 'cubic-bezier(0.16, 1, 0.3, 1)';
}

export const SLIDE_TRANSITION_GROUPS = [
  'Original',
  'Sinematik & Storytelling',
  'Dinamis & Visual Trick',
  '3D & Kamera',
] as const;

export type SlideTransitionCategory = (typeof SLIDE_TRANSITION_GROUPS)[number];

export const SLIDE_TRANSITIONS: {
  id: SlideTransitionType;
  label: string;
  shortLabel: string;
  category: SlideTransitionCategory;
  isOriginal?: boolean;
  description?: string;
}[] = [
  { id: 'none', label: 'Tanpa Transisi', shortLabel: 'None', category: 'Sinematik & Storytelling' },
  // 1. Karya Original Signature (1)
  {
    id: 'prism-fold',
    label: 'Prisma Waktu',
    shortLabel: '★ Prisma Waktu',
    category: 'Original',
    isOriginal: true,
    description: 'Karya original: celah kristal diagonal membuka dalam 3D disertai sapuan cahaya refraksi optik',
  },
  // 2. Sinematik & Storytelling (8)
  {
    id: 'morph',
    label: 'Morph Transition',
    shortLabel: 'Morph',
    category: 'Sinematik & Storytelling',
    description: 'Perubahan bentuk, skala, dan posisi antar-slide yang mengalir mulus ala Keynote & PowerPoint',
  },
  {
    id: 'parallax-slide',
    label: 'Parallax Slide',
    shortLabel: 'Parallax',
    category: 'Sinematik & Storytelling',
    description: 'Latar belakang dan elemen depan bergerak dengan kecepatan berbeda menciptakan kedalaman 3D',
  },
  {
    id: 'directional-blur',
    label: 'Directional Blur Dissolve',
    shortLabel: 'Dir Blur',
    category: 'Sinematik & Storytelling',
    description: 'Fade sinematik yang di-upgrade dengan sapuan motion blur searah yang lembut',
  },
  {
    id: 'match-cut',
    label: 'Match Cut',
    shortLabel: 'Match Cut',
    category: 'Sinematik & Storytelling',
    description: 'Menyambung dua adegan berbeda lewat rotasi bentuk dan titik fokus yang selaras',
  },
  {
    id: 'match-action',
    label: 'Match-Action Slide',
    shortLabel: 'Match Action',
    category: 'Sinematik & Storytelling',
    description: 'Momentum dorong bersambung dengan garis pemandu agar alur data terasa menyatu tanpa putus',
  },
  {
    id: 'j-cut',
    label: 'J-Cut (Audio Lead)',
    shortLabel: 'J-Cut',
    category: 'Sinematik & Storytelling',
    description: 'Transisi film berbasis audio: suara klip berikutnya masuk lebih dulu sebelum visual tampil penuh',
  },
  {
    id: 'l-cut',
    label: 'L-Cut (Audio Trail)',
    shortLabel: 'L-Cut',
    category: 'Sinematik & Storytelling',
    description: 'Transisi film berbasis audio: visual berganti natural sementara alur audio menyambung halus',
  },
  { id: 'fade', label: 'Fade Halus', shortLabel: 'Fade', category: 'Sinematik & Storytelling' },

  // 3. Dinamis & Visual Trick (13)
  {
    id: 'whip-pan',
    label: 'Whip Pan (Swish Pan)',
    shortLabel: 'Whip Pan',
    category: 'Dinamis & Visual Trick',
    description: 'Gerakan kamera super cepat ke samping dengan motion blur lalu mendarat di slide baru',
  },
  {
    id: 'speed-ramp',
    label: 'Speed Ramp',
    shortLabel: 'Speed Ramp',
    category: 'Dinamis & Visual Trick',
    description: 'Perubahan kecepatan dramatis: slow-in lalu ngebut fast-forward sebelum mendarat halus',
  },
  {
    id: 'whip-zoom-bw',
    label: 'Whip-Zoom to Black/White',
    shortLabel: 'Zoom B/W',
    category: 'Dinamis & Visual Trick',
    description: 'Kombinasi zoom cepat ke jeda gelap/terang pekat untuk ruang napas antar bab materi',
  },
  {
    id: 'kinetic-type-wipe',
    label: 'Kinetic Typography Wipe',
    shortLabel: 'Type Wipe',
    category: 'Dinamis & Visual Trick',
    description: 'Sapuan tipografi grafis berkecepatan tinggi melintasi layar bergaya agency modern',
  },
  {
    id: 'color-wash',
    label: 'Color Wash (Solid Wipe)',
    shortLabel: 'Color Wash',
    category: 'Dinamis & Visual Trick',
    description: 'Sapuan blok warna solid melintas cepat dan bersih membuka konten slide berikutnya',
  },
  {
    id: 'curtain-split',
    label: 'Split Reveal',
    shortLabel: 'Split Reveal',
    category: 'Dinamis & Visual Trick',
    description: 'Layar terbelah dua seperti tirai atau pintu geser untuk membuka poin utama secara dramatis',
  },
  {
    id: 'cinema-iris',
    label: 'Iris / Shape Masking',
    shortLabel: 'Iris Mask',
    category: 'Dinamis & Visual Trick',
    description: 'Adegan baru muncul dari bentuk geometris yang membesar memenuhi seluruh layar',
  },
  { id: 'push-left', label: 'Push Kiri', shortLabel: 'Push ←', category: 'Dinamis & Visual Trick' },
  { id: 'push-right', label: 'Push Kanan', shortLabel: 'Push →', category: 'Dinamis & Visual Trick' },
  { id: 'uncover', label: 'Uncover', shortLabel: 'Uncover', category: 'Dinamis & Visual Trick' },
  { id: 'wipe-left', label: 'Wipe Kiri', shortLabel: 'Wipe ←', category: 'Dinamis & Visual Trick' },
  { id: 'wipe-diagonal', label: 'Diagonal Slash', shortLabel: 'Diagonal', category: 'Dinamis & Visual Trick' },
  { id: 'blinds-sweep', label: 'Venetian Blinds', shortLabel: 'Blinds', category: 'Dinamis & Visual Trick' },

  // 4. 3D & Kamera (12)
  {
    id: 'canvas-zoom',
    label: 'Canvas Zoom (Prezi-Style)',
    shortLabel: 'Canvas Zoom',
    category: '3D & Kamera',
    description: 'Zoom-out melihat big picture lalu meluncur zoom-in ke detail slide di atas kanvas besar',
  },
  {
    id: 'zoom-through',
    label: 'Crash Zoom (Zoom Through)',
    shortLabel: 'Crash Zoom',
    category: '3D & Kamera',
    description: 'Zoom super cepat menembus satu titik fokus langsung masuk ke adegan berikutnya',
  },
  {
    id: 'depth-push',
    label: 'Depth Push (Z-Axis Zoom)',
    shortLabel: 'Depth Push',
    category: '3D & Kamera',
    description: 'Elemen layar melaju ke arah penonton hingga melewati kamera memunculkan konten di baliknya',
  },
  {
    id: 'spin-swirl',
    label: 'Spin / Swirl Transition',
    shortLabel: 'Spin Swirl',
    category: '3D & Kamera',
    description: 'Layar berputar cepat 180°–360° dengan motion blur sebelum mendarat presisi di slide baru',
  },
  { id: 'cube-spin', label: '3D Cube Spin', shortLabel: 'Cube 3D', category: '3D & Kamera' },
  { id: 'card-flip', label: '3D Card Flip', shortLabel: 'Card Flip', category: '3D & Kamera' },
  { id: 'flip-vertical', label: '3D Flip Vertikal', shortLabel: 'Flip V 3D', category: '3D & Kamera' },
  { id: 'zoom', label: 'Zoom Smooth', shortLabel: 'Zoom', category: '3D & Kamera' },
  { id: 'page-curl', label: 'Page Curl', shortLabel: 'Page Curl', category: '3D & Kamera' },
  { id: 'origami-fold', label: 'Origami Fold', shortLabel: 'Origami', category: '3D & Kamera' },
  { id: 'doorway-open', label: '3D Doorway', shortLabel: 'Doorway', category: '3D & Kamera' },
  { id: 'vortex-portal', label: 'Vortex Portal', shortLabel: 'Vortex', category: '3D & Kamera' },
];
