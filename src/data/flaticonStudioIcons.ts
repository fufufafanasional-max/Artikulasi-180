export type FlaticonCategoryId =
  | 'all'
  | 'business'
  | 'office'
  | 'safety'
  | 'legal'
  | 'law'
  | 'tech'
  | 'health'
  | 'education'
  | 'finance';

export interface StudioVectorIcon {
  id: string;
  label: string;
  category: Exclude<FlaticonCategoryId, 'all'>;
  keywords: string[];
  svg: string;
}

export const FLATICON_CATEGORIES: { id: FlaticonCategoryId; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'business', label: 'Kantor & Bisnis' },
  { id: 'safety', label: 'Safety & K3' },
  { id: 'legal', label: 'Hukum & Dokumen' },
  { id: 'tech', label: 'Teknologi & Siber' },
  { id: 'health', label: 'Kesehatan' },
  { id: 'education', label: 'Edukasi' },
  { id: 'finance', label: 'Grafik & Finansial' },
];

const STUDIO_ICONS: StudioVectorIcon[] = [
  {
    id: 'studio-office-building',
    label: 'Gedung Kantor',
    category: 'business',
    keywords: ['kantor', 'gedung', 'office', 'building', 'korporat'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="12" y="10" width="28" height="46" rx="3" fill="#38BDF8" stroke="#0F172A" stroke-width="2.5"/><rect x="40" y="24" width="14" height="32" rx="2" fill="#0284C7" stroke="#0F172A" stroke-width="2.5"/><rect x="18" y="18" width="6" height="6" fill="#E0F2FE"/><rect x="28" y="18" width="6" height="6" fill="#E0F2FE"/><rect x="18" y="29" width="6" height="6" fill="#E0F2FE"/><rect x="28" y="29" width="6" height="6" fill="#E0F2FE"/><rect x="22" y="44" width="8" height="12" fill="#0F172A"/></svg>`,
  },
  {
    id: 'studio-team-collab',
    label: 'Kolaborasi Tim',
    category: 'business',
    keywords: ['tim', 'team', 'orang', 'people', 'kolaborasi'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="20" r="9" fill="#FDE68A" stroke="#0F172A" stroke-width="2.5"/><path d="M18,52 C18,39 46,39 46,52 Z" fill="#0284C7" stroke="#0F172A" stroke-width="2.5"/><circle cx="15" cy="26" r="6" fill="#FED7AA" stroke="#0F172A" stroke-width="2.2"/><path d="M6,52 C6,42 22,42 22,52 Z" fill="#10B981" stroke="#0F172A" stroke-width="2.2"/><circle cx="49" cy="26" r="6" fill="#FED7AA" stroke="#0F172A" stroke-width="2.2"/><path d="M42,52 C42,42 58,42 58,52 Z" fill="#8B5CF6" stroke="#0F172A" stroke-width="2.2"/></svg>`,
  },
  {
    id: 'studio-safety-helmet',
    label: 'Helm Safety K3',
    category: 'safety',
    keywords: ['safety', 'k3', 'helm', 'proyek', 'keselamatan'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M12,40 C12,20 52,20 52,40 Z" fill="#FACC15" stroke="#0F172A" stroke-width="2.5"/><rect x="28" y="16" width="8" height="24" rx="3" fill="#F59E0B" stroke="#0F172A" stroke-width="2"/><rect x="8" y="38" width="48" height="8" rx="4" fill="#EAB308" stroke="#0F172A" stroke-width="2.5"/></svg>`,
  },
  {
    id: 'studio-warning-shield',
    label: 'Perisai Proteksi',
    category: 'safety',
    keywords: ['perisai', 'keamanan', 'safety', 'shield', 'proteksi'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32,8 L52,16 L52,34 C52,46 42,53 32,56 C22,53 12,46 12,34 L12,16 Z" fill="#10B981" stroke="#0F172A" stroke-width="2.5"/><polyline points="23,32 30,39 42,25" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'studio-legal-doc',
    label: 'Dokumen Regulasi',
    category: 'legal',
    keywords: ['dokumen', 'hukum', 'uu', 'aturan', 'document', 'sop'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M16,8 L40,8 L50,18 L50,56 L16,56 Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/><polyline points="40,8 40,18 50,18" fill="#BAE6FD" stroke="#0F172A" stroke-width="2.5"/><line x1="23" y1="28" x2="43" y2="28" stroke="#0284C7" stroke-width="3" stroke-linecap="round"/><line x1="23" y1="36" x2="43" y2="36" stroke="#64748B" stroke-width="2.5" stroke-linecap="round"/><line x1="23" y1="44" x2="36" y2="44" stroke="#64748B" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'studio-cyber-lock',
    label: 'Kunci Keamanan Siber',
    category: 'tech',
    keywords: ['keamanan', 'security', 'lock', 'cyber', 'password'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M22,28 L22,20 C22,13 42,13 42,20 L42,28" fill="none" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/><rect x="15" y="28" width="34" height="26" rx="6" fill="#38BDF8" stroke="#0F172A" stroke-width="2.5"/><circle cx="32" cy="40" r="4" fill="#0F172A"/><line x1="32" y1="43" x2="32" y2="48" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'studio-medical-kit',
    label: 'Kotak P3K Medis',
    category: 'health',
    keywords: ['dokter', 'medis', 'kesehatan', 'p3k', 'medical'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="24" y="12" width="16" height="8" rx="3" fill="none" stroke="#0F172A" stroke-width="3"/><rect x="10" y="20" width="44" height="34" rx="6" fill="#EF4444" stroke="#0F172A" stroke-width="2.5"/><rect x="28" y="28" width="8" height="18" rx="2" fill="#FFFFFF"/><rect x="23" y="33" width="18" height="8" rx="2" fill="#FFFFFF"/></svg>`,
  },
  {
    id: 'studio-grad-cap',
    label: 'E-Learning & Sertifikasi',
    category: 'education',
    keywords: ['edukasi', 'belajar', 'kursus', 'sertifikat', 'education'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><polygon points="32,12 58,25 32,38 6,25" fill="#4F46E5" stroke="#0F172A" stroke-width="2.5"/><path d="M18,32 L18,45 C26,51 38,51 46,45 L46,32" fill="#818CF8" stroke="#0F172A" stroke-width="2.5"/><line x1="54" y1="27" x2="54" y2="44" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/><circle cx="54" cy="46" r="3.5" fill="#F59E0B"/></svg>`,
  },
  {
    id: 'studio-growth-chart',
    label: 'Grafik Pertumbuhan',
    category: 'finance',
    keywords: ['grafik', 'chart', 'analitik', 'kpi', 'finansial'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="12" y="36" width="10" height="18" rx="2" fill="#38BDF8" stroke="#0F172A" stroke-width="2"/><rect x="27" y="26" width="10" height="28" rx="2" fill="#0284C7" stroke="#0F172A" stroke-width="2"/><rect x="42" y="14" width="10" height="40" rx="2" fill="#10B981" stroke="#0F172A" stroke-width="2"/><line x1="8" y1="54" x2="56" y2="54" stroke="#0F172A" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'studio-rocket',
    label: 'Roket Inovasi',
    category: 'tech',
    keywords: ['roket', 'rocket', 'mulai', 'inovasi', 'launch'],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32,8 C44,18 46,34 42,46 L22,46 C18,34 20,18 32,8 Z" fill="#F8FAFC" stroke="#0F172A" stroke-width="2.5"/><circle cx="32" cy="27" r="6" fill="#38BDF8" stroke="#0F172A" stroke-width="2"/><polygon points="22,36 12,48 22,46" fill="#EF4444" stroke="#0F172A" stroke-width="2"/><polygon points="42,36 52,48 42,46" fill="#EF4444" stroke="#0F172A" stroke-width="2"/><path d="M26,46 L32,57 L38,46 Z" fill="#F59E0B"/></svg>`,
  },
];

export function searchFlaticonStudioIcons(
  query: string,
  category: FlaticonCategoryId = 'all'
): StudioVectorIcon[] {
  const q = query.trim().toLowerCase();
  return STUDIO_ICONS.filter((icon) => {
    if (category !== 'all' && icon.category !== category) return false;
    if (!q) return true;
    return (
      icon.label.toLowerCase().includes(q) ||
      icon.keywords.some((kw) => kw.includes(q))
    );
  });
}
