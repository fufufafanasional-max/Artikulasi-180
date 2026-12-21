import { CharacterExpression, CharacterId, CharacterPose } from '../types/course';

export type CharacterCategory = 'Korporat' | 'Kesehatan & K3' | 'Edukasi & Tech';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  role: string;
  category: CharacterCategory;
  badgeLabel: string;
  skinColor: string;
  hairColor: string;
  outfitPrimary: string;
  outfitSecondary: string;
  accentColor: string;
  hasHelmet?: boolean;
  hasGlasses?: boolean;
  hasStethoscope?: boolean;
  isLongHair?: boolean;
}

export const CHARACTER_CATEGORIES: ('Semua' | CharacterCategory)[] = [
  'Semua',
  'Korporat',
  'Kesehatan & K3',
  'Edukasi & Tech',
];

export const CHARACTER_EXPRESSIONS: { id: CharacterExpression; label: string }[] = [
  { id: 'happy', label: 'Ramah / Senyum' },
  { id: 'confident', label: 'Percaya Diri' },
  { id: 'neutral', label: 'Netral' },
  { id: 'thinking', label: 'Berpikir' },
  { id: 'surprised', label: 'Terkejut' },
  { id: 'concerned', label: 'Prihatin' },
];

export const CHARACTER_POSES: { id: CharacterPose; label: string }[] = [
  { id: 'greeting', label: 'Menyapa' },
  { id: 'standing', label: 'Berdiri Formal' },
  { id: 'presenting', label: 'Presentasi' },
  { id: 'pointing-left', label: 'Menunjuk Kiri' },
  { id: 'pointing-right', label: 'Menunjuk Kanan' },
  { id: 'celebrating', label: 'Selebrasi' },
];

export const CHARACTER_PROFILES: CharacterProfile[] = [
  {
    id: 'corporate-man',
    name: 'Raka Pratama',
    role: 'Manajer Operasional',
    category: 'Korporat',
    badgeLabel: 'Eksekutif',
    skinColor: '#E8B89A',
    hairColor: '#1E293B',
    outfitPrimary: '#1E3A8A',
    outfitSecondary: '#FFFFFF',
    accentColor: '#0284C7',
  },
  {
    id: 'corporate-woman',
    name: 'Nadia Kusuma',
    role: 'Konsultan HR & L&D',
    category: 'Korporat',
    badgeLabel: 'Fasilitator',
    skinColor: '#F0C4A8',
    hairColor: '#292524',
    outfitPrimary: '#0F766E',
    outfitSecondary: '#F8FAFC',
    accentColor: '#14B8A6',
    isLongHair: true,
  },
  {
    id: 'safety-engineer',
    name: 'Bima Santoso',
    role: 'Spesialis K3 & Safety',
    category: 'Kesehatan & K3',
    badgeLabel: 'HSE Pro',
    skinColor: '#DDA580',
    hairColor: '#1E293B',
    outfitPrimary: '#EA580C',
    outfitSecondary: '#FDE047',
    accentColor: '#F59E0B',
    hasHelmet: true,
  },
  {
    id: 'medical-doctor',
    name: 'dr. Citra Lestari',
    role: 'Dokter Kesehatan Kerja',
    category: 'Kesehatan & K3',
    badgeLabel: 'Medis',
    skinColor: '#F2C7AD',
    hairColor: '#312E81',
    outfitPrimary: '#F8FAFC',
    outfitSecondary: '#0EA5E9',
    accentColor: '#0284C7',
    hasStethoscope: true,
    isLongHair: true,
  },
  {
    id: 'tech-specialist',
    name: 'Arif Nugroho',
    role: 'Lead Security Engineer',
    category: 'Edukasi & Tech',
    badgeLabel: 'IT & Siber',
    skinColor: '#E4B192',
    hairColor: '#0F172A',
    outfitPrimary: '#312E81',
    outfitSecondary: '#38BDF8',
    accentColor: '#6366F1',
    hasGlasses: true,
  },
  {
    id: 'educator-mentor',
    name: 'Sari Wulandari',
    role: 'Instructional Designer',
    category: 'Edukasi & Tech',
    badgeLabel: 'Mentor',
    skinColor: '#EDBFA1',
    hairColor: '#3F271E',
    outfitPrimary: '#7C3AED',
    outfitSecondary: '#F5F3FF',
    accentColor: '#A855F7',
    hasGlasses: true,
    isLongHair: true,
  },
];

export function getCharacterProfile(id?: CharacterId): CharacterProfile {
  return CHARACTER_PROFILES.find((c) => c.id === id) ?? CHARACTER_PROFILES[0];
}

export function buildCharacterSvgDataUrl(
  characterId: CharacterId,
  expression: CharacterExpression = 'happy',
  pose: CharacterPose = 'standing'
): string {
  const ch = getCharacterProfile(characterId);
  const mouthSvg =
    expression === 'happy'
      ? `<path d="M90,104 Q100,115 110,104" fill="none" stroke="#7C2D12" stroke-width="3" stroke-linecap="round"/>`
      : expression === 'confident'
      ? `<path d="M91,105 Q102,112 111,102" fill="none" stroke="#7C2D12" stroke-width="3" stroke-linecap="round"/>`
      : expression === 'surprised'
      ? `<circle cx="100" cy="107" r="5" fill="#7C2D12"/>`
      : expression === 'concerned'
      ? `<path d="M91,110 Q100,103 109,110" fill="none" stroke="#7C2D12" stroke-width="3" stroke-linecap="round"/>`
      : expression === 'thinking'
      ? `<line x1="93" y1="106" x2="107" y2="104" stroke="#7C2D12" stroke-width="3" stroke-linecap="round"/>`
      : `<line x1="92" y1="106" x2="108" y2="106" stroke="#7C2D12" stroke-width="3" stroke-linecap="round"/>`;

  const leftArm =
    pose === 'greeting' || pose === 'celebrating'
      ? `<path d="M62,155 L28,112" stroke="${ch.outfitPrimary}" stroke-width="20" stroke-linecap="round"/><circle cx="24" cy="106" r="10" fill="${ch.skinColor}"/>`
      : pose === 'pointing-left'
      ? `<path d="M62,155 L20,148" stroke="${ch.outfitPrimary}" stroke-width="20" stroke-linecap="round"/><circle cx="16" cy="148" r="9" fill="${ch.skinColor}"/>`
      : `<path d="M62,155 L46,232" stroke="${ch.outfitPrimary}" stroke-width="20" stroke-linecap="round"/><circle cx="46" cy="238" r="9" fill="${ch.skinColor}"/>`;

  const rightArm =
    pose === 'presenting' || pose === 'celebrating'
      ? `<path d="M138,155 L172,112" stroke="${ch.outfitPrimary}" stroke-width="20" stroke-linecap="round"/><circle cx="176" cy="106" r="10" fill="${ch.skinColor}"/>`
      : pose === 'pointing-right'
      ? `<path d="M138,155 L180,148" stroke="${ch.outfitPrimary}" stroke-width="20" stroke-linecap="round"/><circle cx="184" cy="148" r="9" fill="${ch.skinColor}"/>`
      : `<path d="M138,155 L154,232" stroke="${ch.outfitPrimary}" stroke-width="20" stroke-linecap="round"/><circle cx="154" cy="238" r="9" fill="${ch.skinColor}"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 340">
    <ellipse cx="100" cy="322" rx="52" ry="10" fill="rgba(15,23,42,0.12)"/>
    ${ch.isLongHair ? `<ellipse cx="100" cy="86" rx="44" ry="50" fill="${ch.hairColor}"/>` : ''}
    <!-- Legs -->
    <rect x="74" y="236" width="22" height="78" rx="10" fill="#1E293B"/>
    <rect x="104" y="236" width="22" height="78" rx="10" fill="#1E293B"/>
    <!-- Arms -->
    ${leftArm}
    ${rightArm}
    <!-- Torso -->
    <path d="M58,142 Q100,126 142,142 L136,246 Q100,254 64,246 Z" fill="${ch.outfitPrimary}" stroke="#0F172A" stroke-opacity="0.14" stroke-width="2"/>
    <polygon points="88,136 112,136 100,178" fill="${ch.outfitSecondary}"/>
    <rect x="96" y="156" width="8" height="46" rx="4" fill="${ch.accentColor}"/>
    ${ch.hasStethoscope ? `<path d="M76,142 C74,185 126,185 124,142" fill="none" stroke="#334155" stroke-width="4"/><circle cx="122" cy="186" r="7" fill="#94A3B8" stroke="#334155" stroke-width="2"/>` : ''}
    <!-- Neck & Head -->
    <rect x="90" y="114" width="20" height="26" rx="8" fill="${ch.skinColor}"/>
    <circle cx="100" cy="84" r="34" fill="${ch.skinColor}"/>
    <!-- Hair -->
    <path d="M66,78 C66,48 134,48 134,78 C124,62 76,62 66,78 Z" fill="${ch.hairColor}"/>
    ${ch.hasHelmet ? `<path d="M62,72 C64,38 136,38 138,72 Z" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/><rect x="58" y="68" width="84" height="8" rx="4" fill="#EAB308"/>` : ''}
    <!-- Eyes -->
    <circle cx="88" cy="84" r="4" fill="#0F172A"/>
    <circle cx="112" cy="84" r="4" fill="#0F172A"/>
    ${ch.hasGlasses ? `<rect x="78" y="76" width="20" height="15" rx="4" fill="none" stroke="#0F172A" stroke-width="2.5"/><rect x="102" y="76" width="20" height="15" rx="4" fill="none" stroke="#0F172A" stroke-width="2.5"/><line x1="98" y1="83" x2="102" y2="83" stroke="#0F172A" stroke-width="2.5"/>` : ''}
    ${mouthSvg}
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
