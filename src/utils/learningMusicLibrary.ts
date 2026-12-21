export type LearningMusicCategory =
  | 'Antusias & Ceria'
  | 'Penuh Semangat'
  | 'Sedih & Emosional'
  | 'Fokus & Modern';

export type LearningMusicTimbre =
  | 'bright-piano'
  | 'marimba-pop'
  | 'synth-lead'
  | 'plucked-guitar'
  | 'ukulele'
  | 'emotional-piano'
  | 'cello-strings'
  | 'rhodes';

export type DrumPatternKind =
  | 'pop-upbeat'
  | 'driving-anthem'
  | 'funk-groove'
  | 'soft-ballad'
  | 'cinematic-pulse'
  | 'none';

export type ChordCompStyle =
  | 'bouncy-stabs'
  | 'driving-eighth'
  | 'strummed-folk'
  | 'emotional-arp'
  | 'syncopated-rhodes'
  | 'cinematic-swell';

export type BassStyle = 'octave-bounce' | 'driving-pulse' | 'syncopated-groove' | 'warm-cello';

export interface MelodyNote {
  /** Beat offset within a 16-beat (4-bar) phrase */
  step: number;
  midi: number;
  dur: number;
  vel: number;
}

export interface LearningMusicTrack {
  id: string;
  title: string;
  subtitle: string;
  category: LearningMusicCategory;
  bpm: number;
  durationSeconds: number;
  accentColor: string;
  timbre: LearningMusicTimbre;
  drumPattern: DrumPatternKind;
  chordStyle: ChordCompStyle;
  bassStyle: BassStyle;
  /** 4 chords of MIDI note numbers (played across bars 1-4 and repeated with B-section lift in bars 5-8) */
  chords: number[][];
  /** Melodic phrase A (beats 0..16) */
  melody: MelodyNote[];
  /** Optional variation phrase B (beats 16..32); if omitted, an expressive harmonic variation is generated */
  melodyB?: MelodyNote[];
  bassOctaveShift?: number;
  lowpassHz?: number;
  reverbWet?: number;
}

export const LEARNING_MUSIC_CATEGORIES: Array<'Semua' | LearningMusicCategory> = [
  'Semua',
  'Antusias & Ceria',
  'Penuh Semangat',
  'Sedih & Emosional',
  'Fokus & Modern',
];

export const LEARNING_MUSIC_GALLERY: LearningMusicTrack[] = [
  // ── 1. Antusias & Ceria (5 trek) ──
  {
    id: 'pagi-penuh-senyum',
    title: 'Pagi Penuh Senyum',
    subtitle: 'Ukulele ceria & tepuk tangan hangat untuk pembukaan modul yang ramah',
    category: 'Antusias & Ceria',
    bpm: 122,
    durationSeconds: 16,
    accentColor: '#F59E0B',
    timbre: 'ukulele',
    drumPattern: 'pop-upbeat',
    chordStyle: 'strummed-folk',
    bassStyle: 'octave-bounce',
    chords: [
      [60, 64, 67, 72], // C
      [67, 71, 74, 79], // G
      [69, 72, 76, 81], // Am
      [65, 69, 72, 77], // F
    ],
    melody: [
      { step: 0, midi: 76, dur: 0.75, vel: 0.65 },
      { step: 0.75, midi: 79, dur: 0.75, vel: 0.62 },
      { step: 1.5, midi: 84, dur: 1.0, vel: 0.7 },
      { step: 2.5, midi: 83, dur: 0.75, vel: 0.6 },
      { step: 3.25, midi: 79, dur: 0.75, vel: 0.58 },
      { step: 4, midi: 79, dur: 0.75, vel: 0.66 },
      { step: 4.75, midi: 83, dur: 0.75, vel: 0.64 },
      { step: 5.5, midi: 86, dur: 1.2, vel: 0.72 },
      { step: 7, midi: 83, dur: 0.8, vel: 0.6 },
      { step: 8, midi: 81, dur: 0.75, vel: 0.68 },
      { step: 8.75, midi: 84, dur: 0.75, vel: 0.64 },
      { step: 9.5, midi: 81, dur: 1.0, vel: 0.66 },
      { step: 10.5, midi: 79, dur: 0.75, vel: 0.6 },
      { step: 11.25, midi: 76, dur: 0.75, vel: 0.58 },
      { step: 12, midi: 77, dur: 1.0, vel: 0.68 },
      { step: 13, midi: 81, dur: 1.0, vel: 0.66 },
      { step: 14, midi: 79, dur: 1.5, vel: 0.7 },
    ],
    lowpassHz: 5600,
    reverbWet: 0.18,
  },
  {
    id: 'kuis-gembira',
    title: 'Kuis Gembira!',
    subtitle: 'Marimba pop berirama lincah bikin sesi kuis & polling makin seru',
    category: 'Antusias & Ceria',
    bpm: 126,
    durationSeconds: 15,
    accentColor: '#EA580C',
    timbre: 'marimba-pop',
    drumPattern: 'pop-upbeat',
    chordStyle: 'bouncy-stabs',
    bassStyle: 'octave-bounce',
    chords: [
      [62, 66, 69, 74], // D
      [67, 71, 74, 79], // G
      [69, 73, 76, 81], // A
      [62, 66, 69, 74], // D
    ],
    melody: [
      { step: 0, midi: 74, dur: 0.5, vel: 0.68 },
      { step: 0.5, midi: 78, dur: 0.5, vel: 0.62 },
      { step: 1, midi: 81, dur: 0.75, vel: 0.7 },
      { step: 2, midi: 86, dur: 0.75, vel: 0.72 },
      { step: 3, midi: 81, dur: 0.75, vel: 0.64 },
      { step: 4, midi: 79, dur: 0.5, vel: 0.68 },
      { step: 4.5, midi: 83, dur: 0.5, vel: 0.64 },
      { step: 5, midi: 86, dur: 1.0, vel: 0.72 },
      { step: 6.5, midi: 83, dur: 0.75, vel: 0.62 },
      { step: 7.25, midi: 79, dur: 0.75, vel: 0.6 },
      { step: 8, midi: 81, dur: 0.5, vel: 0.68 },
      { step: 8.5, midi: 85, dur: 0.5, vel: 0.65 },
      { step: 9, midi: 88, dur: 1.0, vel: 0.74 },
      { step: 10.5, midi: 85, dur: 0.75, vel: 0.64 },
      { step: 11.25, midi: 81, dur: 0.75, vel: 0.62 },
      { step: 12, midi: 86, dur: 0.75, vel: 0.74 },
      { step: 13, midi: 81, dur: 0.75, vel: 0.66 },
      { step: 14, midi: 78, dur: 1.4, vel: 0.68 },
    ],
    lowpassHz: 6000,
    reverbWet: 0.16,
  },
  {
    id: 'langkah-onboarding',
    title: 'Langkah Onboarding',
    subtitle: 'Piano cerah & gitar akustik penuh antusias menyambut peserta baru',
    category: 'Antusias & Ceria',
    bpm: 118,
    durationSeconds: 16,
    accentColor: '#10B981',
    timbre: 'bright-piano',
    drumPattern: 'pop-upbeat',
    chordStyle: 'strummed-folk',
    bassStyle: 'syncopated-groove',
    chords: [
      [65, 69, 72, 77], // F
      [60, 64, 67, 72], // C
      [62, 65, 69, 74], // Dm
      [58, 62, 65, 70], // Bb
    ],
    melody: [
      { step: 0, midi: 77, dur: 0.75, vel: 0.66 },
      { step: 1, midi: 81, dur: 0.75, vel: 0.64 },
      { step: 2, midi: 84, dur: 1.25, vel: 0.72 },
      { step: 3.5, midi: 81, dur: 0.5, vel: 0.6 },
      { step: 4, midi: 79, dur: 1.0, vel: 0.68 },
      { step: 5.5, midi: 84, dur: 0.75, vel: 0.66 },
      { step: 6.5, midi: 88, dur: 1.25, vel: 0.72 },
      { step: 8, midi: 86, dur: 0.75, vel: 0.7 },
      { step: 9, midi: 84, dur: 0.75, vel: 0.66 },
      { step: 10, midi: 81, dur: 1.25, vel: 0.68 },
      { step: 12, midi: 82, dur: 0.75, vel: 0.68 },
      { step: 13, midi: 81, dur: 0.75, vel: 0.64 },
      { step: 14, midi: 79, dur: 1.5, vel: 0.66 },
    ],
    lowpassHz: 5400,
    reverbWet: 0.2,
  },
  {
    id: 'eksperimen-kreatif',
    title: 'Eksperimen Kreatif',
    subtitle: 'Groove playful penuh warna untuk brainstorming, simulasi & studi kasus',
    category: 'Antusias & Ceria',
    bpm: 120,
    durationSeconds: 16,
    accentColor: '#EC4899',
    timbre: 'marimba-pop',
    drumPattern: 'funk-groove',
    chordStyle: 'bouncy-stabs',
    bassStyle: 'syncopated-groove',
    chords: [
      [55, 59, 62, 67], // G
      [60, 64, 67, 71], // Cmaj7
      [64, 67, 71, 74], // Em7
      [62, 66, 69, 72], // D7
    ],
    melody: [
      { step: 0, midi: 79, dur: 0.5, vel: 0.68 },
      { step: 0.75, midi: 83, dur: 0.5, vel: 0.64 },
      { step: 1.5, midi: 86, dur: 0.75, vel: 0.72 },
      { step: 2.5, midi: 83, dur: 0.5, vel: 0.62 },
      { step: 3, midi: 79, dur: 0.75, vel: 0.64 },
      { step: 4, midi: 84, dur: 0.75, vel: 0.7 },
      { step: 5, midi: 83, dur: 0.5, vel: 0.64 },
      { step: 5.5, midi: 79, dur: 0.75, vel: 0.66 },
      { step: 6.5, midi: 76, dur: 1.0, vel: 0.62 },
      { step: 8, midi: 79, dur: 0.5, vel: 0.68 },
      { step: 8.75, midi: 83, dur: 0.5, vel: 0.66 },
      { step: 9.5, midi: 88, dur: 1.0, vel: 0.74 },
      { step: 11, midi: 86, dur: 0.75, vel: 0.66 },
      { step: 12, midi: 84, dur: 0.75, vel: 0.7 },
      { step: 13, midi: 81, dur: 0.75, vel: 0.66 },
      { step: 14, midi: 78, dur: 1.5, vel: 0.68 },
    ],
    lowpassHz: 5800,
    reverbWet: 0.16,
  },
  {
    id: 'festival-ide',
    title: 'Festival Ide',
    subtitle: 'Petikan gitar ceria & ritme riang untuk energi kolaborasi tim',
    category: 'Antusias & Ceria',
    bpm: 124,
    durationSeconds: 15,
    accentColor: '#14B8A6',
    timbre: 'plucked-guitar',
    drumPattern: 'pop-upbeat',
    chordStyle: 'strummed-folk',
    bassStyle: 'octave-bounce',
    chords: [
      [57, 61, 64, 69], // A
      [64, 68, 71, 76], // E
      [66, 69, 73, 78], // F#m
      [62, 66, 69, 74], // D
    ],
    melody: [
      { step: 0, midi: 81, dur: 0.75, vel: 0.68 },
      { step: 1, midi: 85, dur: 0.75, vel: 0.65 },
      { step: 2, midi: 88, dur: 1.0, vel: 0.72 },
      { step: 3, midi: 85, dur: 0.75, vel: 0.62 },
      { step: 4, midi: 83, dur: 0.75, vel: 0.68 },
      { step: 5, midi: 80, dur: 0.75, vel: 0.64 },
      { step: 6, midi: 83, dur: 1.25, vel: 0.68 },
      { step: 8, midi: 85, dur: 0.75, vel: 0.7 },
      { step: 9, midi: 88, dur: 0.75, vel: 0.68 },
      { step: 10, midi: 85, dur: 1.0, vel: 0.66 },
      { step: 11, midi: 81, dur: 0.75, vel: 0.62 },
      { step: 12, midi: 83, dur: 0.75, vel: 0.68 },
      { step: 13, midi: 81, dur: 0.75, vel: 0.66 },
      { step: 14, midi: 78, dur: 1.5, vel: 0.66 },
    ],
    lowpassHz: 5600,
    reverbWet: 0.18,
  },

  // ── 2. Penuh Semangat (5 trek) ──
  {
    id: 'melesat-juara',
    title: 'Melesat Juara',
    subtitle: 'Synth energik & beat bertenaga untuk motivasi, target & tantangan!',
    category: 'Penuh Semangat',
    bpm: 130,
    durationSeconds: 15,
    accentColor: '#2563EB',
    timbre: 'synth-lead',
    drumPattern: 'driving-anthem',
    chordStyle: 'driving-eighth',
    bassStyle: 'driving-pulse',
    chords: [
      [60, 64, 67, 72], // C
      [55, 59, 62, 67], // G
      [57, 60, 64, 69], // Am
      [53, 57, 60, 65], // F
    ],
    melody: [
      { step: 0, midi: 72, dur: 0.5, vel: 0.74 },
      { step: 0.5, midi: 76, dur: 0.5, vel: 0.7 },
      { step: 1, midi: 79, dur: 1.0, vel: 0.78 },
      { step: 2.5, midi: 84, dur: 1.25, vel: 0.8 },
      { step: 4, midi: 83, dur: 0.75, vel: 0.76 },
      { step: 5, midi: 79, dur: 0.75, vel: 0.72 },
      { step: 6, midi: 83, dur: 1.5, vel: 0.78 },
      { step: 8, midi: 81, dur: 0.5, vel: 0.76 },
      { step: 8.5, midi: 84, dur: 0.5, vel: 0.74 },
      { step: 9, midi: 88, dur: 1.25, vel: 0.82 },
      { step: 10.5, midi: 86, dur: 0.75, vel: 0.72 },
      { step: 11.25, midi: 84, dur: 0.75, vel: 0.7 },
      { step: 12, midi: 81, dur: 1.0, vel: 0.76 },
      { step: 13, midi: 84, dur: 1.0, vel: 0.78 },
      { step: 14, midi: 86, dur: 1.75, vel: 0.82 },
    ],
    lowpassHz: 6500,
    reverbWet: 0.2,
  },
  {
    id: 'api-motivasi',
    title: 'Api Motivasi',
    subtitle: 'Piano heroik & hentakan drum penuh gairah untuk sesi kickoff & visi',
    category: 'Penuh Semangat',
    bpm: 126,
    durationSeconds: 15,
    accentColor: '#DC2626',
    timbre: 'bright-piano',
    drumPattern: 'driving-anthem',
    chordStyle: 'driving-eighth',
    bassStyle: 'driving-pulse',
    chords: [
      [57, 60, 64, 69], // Am
      [53, 57, 60, 65], // F
      [60, 64, 67, 72], // C
      [55, 59, 62, 67], // G
    ],
    melody: [
      { step: 0, midi: 81, dur: 1.0, vel: 0.76 },
      { step: 1.5, midi: 84, dur: 0.75, vel: 0.72 },
      { step: 2.5, midi: 88, dur: 1.25, vel: 0.8 },
      { step: 4, midi: 84, dur: 0.75, vel: 0.74 },
      { step: 5, midi: 81, dur: 0.75, vel: 0.7 },
      { step: 6, midi: 84, dur: 1.5, vel: 0.76 },
      { step: 8, midi: 79, dur: 0.75, vel: 0.74 },
      { step: 9, midi: 84, dur: 0.75, vel: 0.76 },
      { step: 10, midi: 88, dur: 1.25, vel: 0.82 },
      { step: 11.5, midi: 86, dur: 0.5, vel: 0.72 },
      { step: 12, midi: 86, dur: 1.0, vel: 0.78 },
      { step: 13, midi: 83, dur: 1.0, vel: 0.74 },
      { step: 14, midi: 86, dur: 1.75, vel: 0.8 },
    ],
    lowpassHz: 6200,
    reverbWet: 0.22,
  },
  {
    id: 'jejak-prestasi',
    title: 'Jejak Prestasi',
    subtitle: 'Anthem optimis membangkitkan kebanggaan untuk kelulusan & sertifikat',
    category: 'Penuh Semangat',
    bpm: 122,
    durationSeconds: 16,
    accentColor: '#7C3AED',
    timbre: 'bright-piano',
    drumPattern: 'driving-anthem',
    chordStyle: 'bouncy-stabs',
    bassStyle: 'octave-bounce',
    chords: [
      [65, 69, 72, 76], // Fmaj7
      [67, 71, 74, 79], // G
      [60, 64, 67, 72], // C
      [57, 60, 64, 69], // Am
    ],
    melody: [
      { step: 0, midi: 77, dur: 0.75, vel: 0.72 },
      { step: 0.75, midi: 81, dur: 0.75, vel: 0.7 },
      { step: 1.5, midi: 84, dur: 1.25, vel: 0.78 },
      { step: 3, midi: 81, dur: 0.75, vel: 0.68 },
      { step: 4, midi: 79, dur: 0.75, vel: 0.74 },
      { step: 4.75, midi: 83, dur: 0.75, vel: 0.72 },
      { step: 5.5, midi: 86, dur: 1.5, vel: 0.8 },
      { step: 8, midi: 88, dur: 1.0, vel: 0.82 },
      { step: 9, midi: 86, dur: 0.75, vel: 0.74 },
      { step: 10, midi: 84, dur: 1.25, vel: 0.78 },
      { step: 12, midi: 81, dur: 1.0, vel: 0.74 },
      { step: 13, midi: 84, dur: 1.0, vel: 0.76 },
      { step: 14, midi: 86, dur: 1.6, vel: 0.78 },
    ],
    lowpassHz: 6000,
    reverbWet: 0.22,
  },
  {
    id: 'akselerasi-digital',
    title: 'Akselerasi Digital',
    subtitle: 'Arpeggio elektro-pop cepat untuk materi inovasi, teknologi & sprint',
    category: 'Penuh Semangat',
    bpm: 132,
    durationSeconds: 15,
    accentColor: '#0284C7',
    timbre: 'synth-lead',
    drumPattern: 'driving-anthem',
    chordStyle: 'driving-eighth',
    bassStyle: 'driving-pulse',
    chords: [
      [62, 65, 69, 72], // Dm7
      [58, 62, 65, 69], // Bbmaj7
      [60, 64, 67, 72], // C
      [57, 60, 64, 69], // Am
    ],
    melody: [
      { step: 0, midi: 74, dur: 0.5, vel: 0.74 },
      { step: 0.5, midi: 77, dur: 0.5, vel: 0.7 },
      { step: 1, midi: 81, dur: 0.75, vel: 0.76 },
      { step: 2, midi: 86, dur: 1.0, vel: 0.8 },
      { step: 3, midi: 81, dur: 0.75, vel: 0.72 },
      { step: 4, midi: 82, dur: 0.75, vel: 0.76 },
      { step: 5, midi: 81, dur: 0.75, vel: 0.72 },
      { step: 6, midi: 77, dur: 1.25, vel: 0.74 },
      { step: 8, midi: 79, dur: 0.5, vel: 0.74 },
      { step: 8.5, midi: 84, dur: 0.5, vel: 0.72 },
      { step: 9, midi: 88, dur: 1.25, vel: 0.82 },
      { step: 10.5, midi: 84, dur: 0.75, vel: 0.72 },
      { step: 12, midi: 81, dur: 1.0, vel: 0.76 },
      { step: 13, midi: 84, dur: 1.0, vel: 0.78 },
      { step: 14, midi: 81, dur: 1.5, vel: 0.74 },
    ],
    lowpassHz: 6500,
    reverbWet: 0.18,
  },
  {
    id: 'langkah-pemenang',
    title: 'Langkah Pemenang',
    subtitle: 'Gitar rock-pop positif penuh percaya diri untuk kepemimpinan & sales',
    category: 'Penuh Semangat',
    bpm: 128,
    durationSeconds: 15,
    accentColor: '#059669',
    timbre: 'plucked-guitar',
    drumPattern: 'driving-anthem',
    chordStyle: 'strummed-folk',
    bassStyle: 'driving-pulse',
    chords: [
      [64, 68, 71, 76], // E
      [59, 63, 66, 71], // B
      [61, 64, 68, 73], // C#m
      [57, 61, 64, 69], // A
    ],
    melody: [
      { step: 0, midi: 76, dur: 0.75, vel: 0.74 },
      { step: 1, midi: 80, dur: 0.75, vel: 0.72 },
      { step: 2, midi: 83, dur: 1.25, vel: 0.78 },
      { step: 4, midi: 83, dur: 0.75, vel: 0.74 },
      { step: 5, midi: 85, dur: 0.75, vel: 0.76 },
      { step: 6, midi: 87, dur: 1.25, vel: 0.8 },
      { step: 8, midi: 88, dur: 1.0, vel: 0.82 },
      { step: 9.5, midi: 85, dur: 0.75, vel: 0.74 },
      { step: 10.5, midi: 83, dur: 1.0, vel: 0.76 },
      { step: 12, midi: 81, dur: 0.75, vel: 0.74 },
      { step: 13, midi: 80, dur: 0.75, vel: 0.72 },
      { step: 14, midi: 83, dur: 1.6, vel: 0.78 },
    ],
    lowpassHz: 6000,
    reverbWet: 0.2,
  },

  // ── 3. Sedih & Emosional (4 trek) ──
  {
    id: 'jejak-hujan-senja',
    title: 'Jejak Hujan Senja',
    subtitle: 'Piano minor menyentuh & cello lembut untuk cerita empati & refleksi',
    category: 'Sedih & Emosional',
    bpm: 74,
    durationSeconds: 26,
    accentColor: '#6366F1',
    timbre: 'emotional-piano',
    drumPattern: 'soft-ballad',
    chordStyle: 'emotional-arp',
    bassStyle: 'warm-cello',
    chords: [
      [57, 60, 64, 71], // Am9
      [53, 57, 60, 67], // Fadd9
      [60, 64, 67, 74], // Cadd9
      [55, 59, 62, 67], // G
    ],
    melody: [
      { step: 0, midi: 76, dur: 1.8, vel: 0.62 },
      { step: 2, midi: 74, dur: 1.2, vel: 0.56 },
      { step: 3, midi: 72, dur: 1.5, vel: 0.6 },
      { step: 4.5, midi: 76, dur: 1.5, vel: 0.64 },
      { step: 6, midi: 77, dur: 2.0, vel: 0.68 },
      { step: 8, midi: 76, dur: 1.5, vel: 0.62 },
      { step: 9.5, midi: 74, dur: 1.0, vel: 0.56 },
      { step: 10.5, midi: 72, dur: 1.5, vel: 0.58 },
      { step: 12, midi: 71, dur: 1.8, vel: 0.6 },
      { step: 14, midi: 74, dur: 2.0, vel: 0.56 },
    ],
    lowpassHz: 4200,
    reverbWet: 0.34,
  },
  {
    id: 'kisah-perjuangan',
    title: 'Kisah Perjuangan',
    subtitle: 'Gesekan cello & strings sinematik yang haru untuk studi kasus & dokumenter',
    category: 'Sedih & Emosional',
    bpm: 78,
    durationSeconds: 25,
    accentColor: '#4F46E5',
    timbre: 'cello-strings',
    drumPattern: 'cinematic-pulse',
    chordStyle: 'cinematic-swell',
    bassStyle: 'warm-cello',
    chords: [
      [62, 65, 69, 74], // Dm
      [58, 62, 65, 70], // Bb
      [53, 57, 60, 65], // F
      [57, 61, 64, 69], // A
    ],
    melody: [
      { step: 0, midi: 69, dur: 2.2, vel: 0.66 },
      { step: 2.5, midi: 72, dur: 1.5, vel: 0.62 },
      { step: 4, midi: 74, dur: 2.4, vel: 0.7 },
      { step: 6.5, midi: 72, dur: 1.5, vel: 0.62 },
      { step: 8, midi: 69, dur: 2.0, vel: 0.66 },
      { step: 10, midi: 67, dur: 1.8, vel: 0.6 },
      { step: 12, midi: 69, dur: 2.0, vel: 0.68 },
      { step: 14, midi: 68, dur: 2.0, vel: 0.62 },
    ],
    lowpassHz: 3900,
    reverbWet: 0.38,
  },
  {
    id: 'surat-ketulusan',
    title: 'Surat Ketulusan',
    subtitle: 'Alunan piano lembut & syahdu untuk pesan menyentuh, K3 & keselamatan jiwa',
    category: 'Sedih & Emosional',
    bpm: 70,
    durationSeconds: 27,
    accentColor: '#8B5CF6',
    timbre: 'emotional-piano',
    drumPattern: 'none',
    chordStyle: 'emotional-arp',
    bassStyle: 'warm-cello',
    chords: [
      [64, 67, 71, 76], // Em
      [60, 64, 67, 71], // Cmaj7
      [55, 59, 62, 67], // G
      [59, 62, 66, 71], // Bm
    ],
    melody: [
      { step: 0, midi: 79, dur: 2.0, vel: 0.64 },
      { step: 2, midi: 78, dur: 1.5, vel: 0.58 },
      { step: 3.5, midi: 76, dur: 1.0, vel: 0.56 },
      { step: 4.5, midi: 79, dur: 1.8, vel: 0.66 },
      { step: 6.5, midi: 83, dur: 1.8, vel: 0.7 },
      { step: 8.5, midi: 81, dur: 1.5, vel: 0.62 },
      { step: 10, midi: 79, dur: 2.0, vel: 0.64 },
      { step: 12, midi: 78, dur: 2.0, vel: 0.62 },
      { step: 14, midi: 74, dur: 2.2, vel: 0.56 },
    ],
    lowpassHz: 4100,
    reverbWet: 0.36,
  },
  {
    id: 'harapan-di-ujung-malam',
    title: 'Harapan di Ujung Malam',
    subtitle: 'Emosional mendalam lalu perlahan bangkit penuh harapan untuk storytelling',
    category: 'Sedih & Emosional',
    bpm: 82,
    durationSeconds: 23,
    accentColor: '#0F766E',
    timbre: 'cello-strings',
    drumPattern: 'soft-ballad',
    chordStyle: 'emotional-arp',
    bassStyle: 'warm-cello',
    chords: [
      [60, 63, 67, 72], // Cm
      [56, 60, 63, 68], // Ab
      [51, 55, 58, 63], // Eb
      [58, 62, 65, 70], // Bb
    ],
    melody: [
      { step: 0, midi: 72, dur: 1.8, vel: 0.64 },
      { step: 2, midi: 74, dur: 1.2, vel: 0.6 },
      { step: 3, midi: 75, dur: 1.5, vel: 0.66 },
      { step: 4.5, midi: 79, dur: 2.0, vel: 0.7 },
      { step: 6.5, midi: 77, dur: 1.5, vel: 0.64 },
      { step: 8, midi: 75, dur: 1.8, vel: 0.66 },
      { step: 10, midi: 72, dur: 1.5, vel: 0.62 },
      { step: 12, midi: 74, dur: 2.0, vel: 0.66 },
      { step: 14, midi: 77, dur: 2.0, vel: 0.68 },
    ],
    lowpassHz: 4300,
    reverbWet: 0.35,
  },

  // ── 4. Fokus & Modern (4 trek) ──
  {
    id: 'groove-produktif',
    title: 'Groove Produktif',
    subtitle: 'Rhodes modern & ketukan ringan yang bikin fokus tetap segar tidak mengantuk',
    category: 'Fokus & Modern',
    bpm: 106,
    durationSeconds: 18,
    accentColor: '#0369A1',
    timbre: 'rhodes',
    drumPattern: 'funk-groove',
    chordStyle: 'syncopated-rhodes',
    bassStyle: 'syncopated-groove',
    chords: [
      [60, 64, 67, 71], // Cmaj7
      [57, 60, 64, 67], // Am7
      [62, 65, 69, 72], // Dm7
      [55, 59, 62, 69], // G6
    ],
    melody: [
      { step: 0, midi: 76, dur: 0.75, vel: 0.6 },
      { step: 1.5, midi: 79, dur: 0.75, vel: 0.58 },
      { step: 2.5, midi: 83, dur: 1.0, vel: 0.64 },
      { step: 4, midi: 81, dur: 0.75, vel: 0.62 },
      { step: 5.5, midi: 79, dur: 0.75, vel: 0.58 },
      { step: 6.5, midi: 76, dur: 1.0, vel: 0.6 },
      { step: 8, midi: 77, dur: 0.75, vel: 0.62 },
      { step: 9.5, midi: 81, dur: 0.75, vel: 0.6 },
      { step: 10.5, midi: 79, dur: 1.0, vel: 0.62 },
      { step: 12, midi: 74, dur: 1.0, vel: 0.6 },
      { step: 13.5, midi: 76, dur: 1.5, vel: 0.62 },
    ],
    lowpassHz: 4800,
    reverbWet: 0.2,
  },
  {
    id: 'korporat-inovasi',
    title: 'Inovasi Korporat',
    subtitle: 'Ritme profesional bersih & berwibawa untuk pelatihan manajemen & bisnis',
    category: 'Fokus & Modern',
    bpm: 112,
    durationSeconds: 17,
    accentColor: '#1D4ED8',
    timbre: 'bright-piano',
    drumPattern: 'funk-groove',
    chordStyle: 'bouncy-stabs',
    bassStyle: 'syncopated-groove',
    chords: [
      [63, 67, 70, 74], // Ebmaj7
      [60, 63, 67, 70], // Cm7
      [56, 60, 63, 67], // Abmaj7
      [58, 62, 65, 70], // Bb6
    ],
    melody: [
      { step: 0, midi: 74, dur: 0.75, vel: 0.62 },
      { step: 1, midi: 75, dur: 0.75, vel: 0.6 },
      { step: 2, midi: 79, dur: 1.25, vel: 0.66 },
      { step: 4, midi: 82, dur: 0.75, vel: 0.66 },
      { step: 5, midi: 79, dur: 0.75, vel: 0.62 },
      { step: 6, midi: 75, dur: 1.25, vel: 0.64 },
      { step: 8, midi: 77, dur: 0.75, vel: 0.64 },
      { step: 9, midi: 79, dur: 0.75, vel: 0.62 },
      { step: 10, midi: 82, dur: 1.25, vel: 0.68 },
      { step: 12, midi: 80, dur: 0.75, vel: 0.64 },
      { step: 13, midi: 79, dur: 0.75, vel: 0.62 },
      { step: 14, midi: 77, dur: 1.5, vel: 0.64 },
    ],
    lowpassHz: 5000,
    reverbWet: 0.2,
  },
  {
    id: 'strategi-sukses',
    title: 'Strategi Sukses',
    subtitle: 'Gitar akustik modern & ritme stabil untuk materi SOP & alur kerja',
    category: 'Fokus & Modern',
    bpm: 104,
    durationSeconds: 18,
    accentColor: '#0D9488',
    timbre: 'plucked-guitar',
    drumPattern: 'funk-groove',
    chordStyle: 'strummed-folk',
    bassStyle: 'syncopated-groove',
    chords: [
      [55, 59, 62, 66], // Gmaj7
      [60, 64, 67, 71], // Cmaj7
      [57, 60, 64, 67], // Am7
      [62, 66, 69, 72], // D7
    ],
    melody: [
      { step: 0, midi: 74, dur: 0.75, vel: 0.64 },
      { step: 1, midi: 78, dur: 0.75, vel: 0.62 },
      { step: 2, midi: 79, dur: 1.25, vel: 0.66 },
      { step: 4, midi: 83, dur: 1.0, vel: 0.68 },
      { step: 5.5, midi: 79, dur: 0.75, vel: 0.62 },
      { step: 6.5, midi: 76, dur: 1.0, vel: 0.64 },
      { step: 8, midi: 79, dur: 0.75, vel: 0.64 },
      { step: 9, midi: 76, dur: 0.75, vel: 0.6 },
      { step: 10, midi: 72, dur: 1.25, vel: 0.62 },
      { step: 12, midi: 74, dur: 1.0, vel: 0.64 },
      { step: 13.5, midi: 78, dur: 1.5, vel: 0.66 },
    ],
    lowpassHz: 5100,
    reverbWet: 0.2,
  },
  {
    id: 'harmoni-nusantara',
    title: 'Harmoni Nusantara',
    subtitle: 'Skala pentatonis modern bernuansa hangat khas edukasi Indonesia',
    category: 'Fokus & Modern',
    bpm: 100,
    durationSeconds: 19,
    accentColor: '#B45309',
    timbre: 'marimba-pop',
    drumPattern: 'funk-groove',
    chordStyle: 'syncopated-rhodes',
    bassStyle: 'octave-bounce',
    chords: [
      [60, 62, 67, 72], // Csus2
      [57, 60, 64, 69], // Am
      [53, 57, 60, 67], // Fadd9
      [55, 60, 62, 67], // Gsus4
    ],
    melody: [
      { step: 0, midi: 72, dur: 0.75, vel: 0.64 },
      { step: 1, midi: 74, dur: 0.75, vel: 0.62 },
      { step: 2, midi: 76, dur: 1.0, vel: 0.68 },
      { step: 3, midi: 79, dur: 0.75, vel: 0.64 },
      { step: 4, midi: 81, dur: 1.25, vel: 0.7 },
      { step: 6, midi: 79, dur: 1.0, vel: 0.64 },
      { step: 8, midi: 76, dur: 0.75, vel: 0.66 },
      { step: 9, midi: 79, dur: 0.75, vel: 0.64 },
      { step: 10, midi: 84, dur: 1.25, vel: 0.72 },
      { step: 12, midi: 81, dur: 0.75, vel: 0.66 },
      { step: 13, midi: 79, dur: 0.75, vel: 0.64 },
      { step: 14, midi: 74, dur: 1.5, vel: 0.66 },
    ],
    lowpassHz: 5200,
    reverbWet: 0.22,
  },
];

const generatedTrackCache = new Map<string, string>();

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Deterministic PRNG for clean repeatable snare/hi-hat/shaker noise */
function createNoiseGen(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return (s / 0xffffffff) * 2 - 1;
  };
}

function encodeMono16BitWavBase64(samples: Float32Array, sampleRate: number): string {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i += 1) {
      view.setUint8(offset + i, text.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i += 1) {
    const clamped = Math.max(-0.98, Math.min(0.98, samples[i]));
    view.setInt16(offset, Math.round(clamped * 32767), true);
    offset += 2;
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const base64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return `data:audio/wav;base64,${base64}`;
}

function addTone(
  buf: Float32Array,
  sampleRate: number,
  startSec: number,
  durSec: number,
  freq: number,
  amp: number,
  timbre: LearningMusicTimbre
) {
  const totalSamples = buf.length;
  const startIdx = Math.floor(startSec * sampleRate);
  const len = Math.floor(durSec * sampleRate);
  const twoPi = Math.PI * 2;

  for (let i = 0; i < len; i += 1) {
    const t = i / sampleRate;
    const progress = i / Math.max(1, len);
    const releaseTail = Math.min(1, (durSec - t) / 0.06);

    let env = 1;
    let wave = 0;

    if (timbre === 'cello-strings') {
      const attack = Math.min(1, t / 0.16);
      const release = Math.min(1, (durSec - t) / 0.24);
      const vibrato = 1 + 0.0055 * Math.sin(twoPi * 5.2 * t) * Math.min(1, t / 0.25);
      const f = freq * vibrato;
      env = attack * Math.max(0, release);
      // Warm bowed string harmonic series
      wave =
        0.52 * Math.sin(twoPi * f * t) +
        0.26 * Math.sin(twoPi * f * 2 * t) +
        0.13 * Math.sin(twoPi * f * 3 * t) +
        0.06 * Math.sin(twoPi * f * 4 * t) +
        0.14 * Math.sin(twoPi * (f * 1.003) * t);
    } else if (timbre === 'emotional-piano') {
      const attack = Math.min(1, t / 0.009);
      const decay = Math.exp(-t * 1.15);
      env = attack * decay * Math.min(1, (durSec - t) / 0.14);
      wave =
        0.64 * Math.sin(twoPi * freq * t) +
        0.22 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 1.9) +
        0.09 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 3.1) +
        0.04 * Math.sin(twoPi * freq * 4 * t) * Math.exp(-t * 5.0);
    } else if (timbre === 'bright-piano') {
      const attack = Math.min(1, t / 0.005);
      const decay = Math.exp(-t * 1.95);
      env = attack * decay * Math.max(0, releaseTail);
      wave =
        0.54 * Math.sin(twoPi * freq * t) +
        0.26 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 2.5) +
        0.13 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 3.8) +
        0.07 * Math.sin(twoPi * freq * 4 * t) * Math.exp(-t * 5.6);
    } else if (timbre === 'synth-lead') {
      const attack = Math.min(1, t / 0.012);
      const sustain = 0.72 + 0.28 * Math.exp(-t * 4.5);
      const vib = 1 + 0.003 * Math.sin(twoPi * 5.8 * t);
      env = attack * sustain * Math.max(0, releaseTail);
      // Detuned bright supersaw-lite harmonic synth
      const f1 = freq * vib;
      const f2 = freq * 1.004 * vib;
      wave =
        0.44 * Math.sin(twoPi * f1 * t) +
        0.24 * Math.sin(twoPi * f2 * 2 * t) +
        0.16 * Math.sin(twoPi * f1 * 3 * t) * Math.exp(-t * 1.5) +
        0.09 * Math.sin(twoPi * f2 * 4 * t) * Math.exp(-t * 2.4) +
        0.06 * Math.sin(twoPi * f1 * 5 * t) * Math.exp(-t * 3.5);
    } else if (timbre === 'marimba-pop') {
      const attack = Math.min(1, t / 0.004);
      const decay = Math.exp(-t * 5.2);
      env = attack * decay;
      wave =
        0.72 * Math.sin(twoPi * freq * t) +
        0.22 * Math.sin(twoPi * freq * 4.0 * t) * Math.exp(-t * 11.5) +
        0.08 * Math.sin(twoPi * freq * 2.0 * t) * Math.exp(-t * 7.5);
    } else if (timbre === 'ukulele') {
      const attack = Math.min(1, t / 0.004);
      const decay = Math.exp(-t * 3.8);
      env = attack * decay * (1 - progress * 0.15);
      wave =
        0.58 * Math.sin(twoPi * freq * t) +
        0.28 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 4.2) +
        0.14 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 6.8) +
        0.06 * Math.sin(twoPi * freq * 5 * t) * Math.exp(-t * 10.0);
    } else if (timbre === 'plucked-guitar') {
      const attack = Math.min(1, t / 0.005);
      const decay = Math.exp(-t * 2.6);
      env = attack * decay * Math.max(0, releaseTail);
      wave =
        0.52 * Math.sin(twoPi * freq * t) +
        0.26 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 3.1) +
        0.14 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 4.8) +
        0.08 * Math.sin(twoPi * freq * 4 * t) * Math.exp(-t * 6.8);
    } else {
      // rhodes crisp electric piano
      const attack = Math.min(1, t / 0.009);
      const decay = Math.exp(-t * 1.65);
      const trem = 0.94 + 0.06 * Math.sin(twoPi * 4.2 * t);
      env = attack * decay * trem * Math.max(0, releaseTail);
      wave =
        0.66 * Math.sin(twoPi * freq * t) +
        0.22 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 2.6) +
        0.1 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 4.6) +
        0.05 * Math.sin(twoPi * freq * 5 * t) * Math.exp(-t * 8.5);
    }

    const idx = (startIdx + i) % totalSamples;
    buf[idx] += wave * env * amp;
  }
}

function addKick(buf: Float32Array, sampleRate: number, startSec: number, amp: number) {
  const totalSamples = buf.length;
  const startIdx = Math.floor(startSec * sampleRate);
  const len = Math.floor(0.19 * sampleRate);
  let phase = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / sampleRate;
    const freq = 46 + 105 * Math.exp(-t * 28);
    phase += (Math.PI * 2 * freq) / sampleRate;
    const env = Math.min(1, t / 0.003) * Math.exp(-t * 17);
    const click = t < 0.008 ? Math.sin(Math.PI * 2 * 920 * t) * (1 - t / 0.008) * 0.25 : 0;
    const idx = (startIdx + i) % totalSamples;
    buf[idx] += (Math.sin(phase) * env + click) * amp;
  }
}

function addSnareOrClap(
  buf: Float32Array,
  sampleRate: number,
  startSec: number,
  amp: number,
  isClap: boolean,
  nextNoise: () => number
) {
  const totalSamples = buf.length;
  const startIdx = Math.floor(startSec * sampleRate);
  const len = Math.floor((isClap ? 0.14 : 0.16) * sampleRate);
  let hpPrev = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / sampleRate;
    const n = nextNoise();
    const hp = n - 0.65 * hpPrev;
    hpPrev = n;
    let env = Math.exp(-t * (isClap ? 24 : 21));
    if (isClap) {
      // Multi-burst handclap texture
      const burst =
        (t < 0.012 ? 1 : 0) +
        (t >= 0.012 && t < 0.024 ? 0.9 : 0) +
        (t >= 0.024 ? Math.exp(-(t - 0.024) * 26) : 0);
      env = Math.min(1, burst);
    }
    const body = isClap ? 0 : Math.sin(Math.PI * 2 * 195 * t) * Math.exp(-t * 32) * 0.42;
    const idx = (startIdx + i) % totalSamples;
    buf[idx] += (hp * env * 0.62 + body) * amp;
  }
}

function addHiHat(
  buf: Float32Array,
  sampleRate: number,
  startSec: number,
  amp: number,
  open: boolean,
  nextNoise: () => number
) {
  const totalSamples = buf.length;
  const startIdx = Math.floor(startSec * sampleRate);
  const len = Math.floor((open ? 0.14 : 0.048) * sampleRate);
  let prev = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / sampleRate;
    const n = nextNoise();
    const hp = n - 0.85 * prev;
    prev = n;
    const env = Math.exp(-t * (open ? 22 : 68));
    const idx = (startIdx + i) % totalSamples;
    buf[idx] += hp * env * amp;
  }
}

function renderDrums(
  buf: Float32Array,
  sampleRate: number,
  beatSec: number,
  totalBeats: number,
  pattern: DrumPatternKind,
  nextNoise: () => number
) {
  if (pattern === 'none') return;

  for (let beat = 0; beat < totalBeats; beat += 1) {
    const beatInBar = beat % 4;
    const isPhraseB = beat >= 16;
    const t = beat * beatSec;

    if (pattern === 'pop-upbeat') {
      if (beatInBar === 0 || beatInBar === 2) addKick(buf, sampleRate, t, 0.34);
      if (beatInBar === 2 && isPhraseB) addKick(buf, sampleRate, t + 0.5 * beatSec, 0.22);
      if (beatInBar === 1 || beatInBar === 3) {
        addSnareOrClap(buf, sampleRate, t, 0.22, true, nextNoise);
      }
      addHiHat(buf, sampleRate, t, 0.08, false, nextNoise);
      addHiHat(buf, sampleRate, t + 0.5 * beatSec, isPhraseB ? 0.11 : 0.075, beatInBar === 3, nextNoise);
    } else if (pattern === 'driving-anthem') {
      // Four-on-the-floor energetic kick + crisp snare + 8th hi-hats
      addKick(buf, sampleRate, t, beatInBar === 0 ? 0.42 : 0.34);
      if (beatInBar === 1 || beatInBar === 3) {
        addSnareOrClap(buf, sampleRate, t, 0.28, false, nextNoise);
      }
      addHiHat(buf, sampleRate, t, 0.09, false, nextNoise);
      addHiHat(buf, sampleRate, t + 0.5 * beatSec, 0.12, beatInBar === 3 && isPhraseB, nextNoise);
      if (isPhraseB && beatInBar === 3) {
        addSnareOrClap(buf, sampleRate, t + 0.5 * beatSec, 0.16, true, nextNoise);
      }
    } else if (pattern === 'funk-groove') {
      if (beatInBar === 0) addKick(buf, sampleRate, t, 0.34);
      if (beatInBar === 1) addKick(buf, sampleRate, t + 0.75 * beatSec, 0.22);
      if (beatInBar === 2) addKick(buf, sampleRate, t + 0.5 * beatSec, 0.24);
      if (beatInBar === 1 || beatInBar === 3) {
        addSnareOrClap(buf, sampleRate, t, 0.18, true, nextNoise);
      }
      addHiHat(buf, sampleRate, t, 0.075, false, nextNoise);
      addHiHat(buf, sampleRate, t + 0.5 * beatSec, 0.09, false, nextNoise);
    } else if (pattern === 'soft-ballad') {
      if (beatInBar === 0) addKick(buf, sampleRate, t, 0.2);
      if (isPhraseB && beatInBar === 2) {
        addSnareOrClap(buf, sampleRate, t, 0.09, true, nextNoise);
      }
      if (isPhraseB) {
        addHiHat(buf, sampleRate, t + 0.5 * beatSec, 0.04, false, nextNoise);
      }
    } else if (pattern === 'cinematic-pulse') {
      if (beatInBar === 0 || (isPhraseB && beatInBar === 2)) {
        addKick(buf, sampleRate, t, 0.28);
      }
      if (isPhraseB && beatInBar === 3) {
        addKick(buf, sampleRate, t + 0.5 * beatSec, 0.18);
      }
    }
  }
}

/**
 * Generates an expressive, lively, studio-grade polyphonic 8-bar loopable WAV data URL
 * for any of the 18 curated mood tracks. Cached in memory for instant playback.
 */
export function generateLearningMusicDataUrl(trackId: string): string {
  const cached = generatedTrackCache.get(trackId);
  if (cached) return cached;

  const track =
    LEARNING_MUSIC_GALLERY.find((t) => t.id === trackId) ?? LEARNING_MUSIC_GALLERY[0];

  const sampleRate = 22050;
  const beatSec = 60 / track.bpm;
  const totalBeats = 32; // 8 bars (Phrase A + Phrase B) -> rich non-monotonous musical loop
  const totalSec = totalBeats * beatSec;
  const totalSamples = Math.floor(totalSec * sampleRate);
  const samples = new Float32Array(totalSamples);
  const nextNoise = createNoiseGen(
    track.id.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 1337)
  );

  // 1. Drums & Percussion groove
  renderDrums(samples, sampleRate, beatSec, totalBeats, track.drumPattern, nextNoise);

  // 2. Expressive Chords + Rhythmic Bass across 8 bars (2 passes of the 4-bar progression)
  for (let pass = 0; pass < 2; pass += 1) {
    const isPhraseB = pass === 1;
    track.chords.forEach((chord, barIdx) => {
      const barBeatStart = pass * 16 + barIdx * 4;
      const barStart = barBeatStart * beatSec;

      // Chord accompaniment tailored to mood
      if (track.chordStyle === 'bouncy-stabs') {
        const hits = isPhraseB ? [0, 0.75, 1.5, 2.5, 3.25] : [0, 1.5, 2.5, 3.5];
        for (const h of hits) {
          chord.forEach((midi, idx) => {
            addTone(
              samples,
              sampleRate,
              (barBeatStart + h) * beatSec + idx * 0.008,
              0.45 * beatSec,
              midiToHz(midi),
              0.085,
              track.timbre === 'marimba-pop' ? 'bright-piano' : track.timbre
            );
          });
        }
      } else if (track.chordStyle === 'driving-eighth') {
        for (let step = 0; step < 8; step += 1) {
          const accent = step % 2 === 0 ? 0.085 : 0.058;
          chord.forEach((midi) => {
            addTone(
              samples,
              sampleRate,
              (barBeatStart + step * 0.5) * beatSec,
              0.38 * beatSec,
              midiToHz(midi),
              accent,
              'bright-piano'
            );
          });
        }
      } else if (track.chordStyle === 'strummed-folk') {
        const strums = [0, 1, 1.5, 2.5, 3, 3.5];
        for (const st of strums) {
          const vel = st === 0 || st === 2.5 ? 0.085 : 0.06;
          chord.forEach((midi, idx) => {
            addTone(
              samples,
              sampleRate,
              (barBeatStart + st) * beatSec + idx * 0.014,
              0.68 * beatSec,
              midiToHz(midi),
              vel,
              track.timbre === 'ukulele' ? 'ukulele' : 'plucked-guitar'
            );
          });
        }
      } else if (track.chordStyle === 'emotional-arp') {
        // Flowing 8th-note piano arpeggio + lush cello pad in Phrase B
        const arpOrder = [0, 1, 2, 3, 2, 1, 2, 3];
        arpOrder.forEach((notePos, idx) => {
          const midi = chord[notePos % chord.length];
          addTone(
            samples,
            sampleRate,
            (barBeatStart + idx * 0.5) * beatSec,
            1.4 * beatSec,
            midiToHz(midi),
            0.095,
            'emotional-piano'
          );
        });
        if (isPhraseB) {
          chord.slice(0, 3).forEach((midi) => {
            addTone(
              samples,
              sampleRate,
              barStart,
              4.1 * beatSec,
              midiToHz(midi),
              0.055,
              'cello-strings'
            );
          });
        }
      } else if (track.chordStyle === 'cinematic-swell') {
        chord.forEach((midi) => {
          addTone(
            samples,
            sampleRate,
            barStart,
            4.2 * beatSec,
            midiToHz(midi),
            isPhraseB ? 0.09 : 0.075,
            'cello-strings'
          );
        });
        // Subtle piano pulse underneath
        [0, 2].forEach((b) => {
          addTone(
            samples,
            sampleRate,
            (barBeatStart + b) * beatSec,
            1.6 * beatSec,
            midiToHz(chord[0] + 12),
            0.07,
            'emotional-piano'
          );
        });
      } else {
        // syncopated-rhodes
        const hits = [0, 1.5, 3];
        for (const h of hits) {
          chord.forEach((midi, idx) => {
            addTone(
              samples,
              sampleRate,
              (barBeatStart + h) * beatSec + idx * 0.01,
              1.15 * beatSec,
              midiToHz(midi),
              0.085,
              'rhodes'
            );
          });
        }
      }

      // Rhythmic Bassline
      const rootMidi = chord[0] - (track.bassOctaveShift ?? 12);
      if (track.bassStyle === 'octave-bounce') {
        for (let b = 0; b < 4; b += 1) {
          addTone(
            samples,
            sampleRate,
            (barBeatStart + b) * beatSec,
            0.48 * beatSec,
            midiToHz(rootMidi),
            0.18,
            'rhodes'
          );
          addTone(
            samples,
            sampleRate,
            (barBeatStart + b + 0.5) * beatSec,
            0.4 * beatSec,
            midiToHz(rootMidi + 12),
            0.11,
            'rhodes'
          );
        }
      } else if (track.bassStyle === 'driving-pulse') {
        for (let s = 0; s < 8; s += 1) {
          const noteMidi = s === 7 ? rootMidi + 7 : rootMidi;
          addTone(
            samples,
            sampleRate,
            (barBeatStart + s * 0.5) * beatSec,
            0.42 * beatSec,
            midiToHz(noteMidi),
            s % 2 === 0 ? 0.19 : 0.13,
            'rhodes'
          );
        }
      } else if (track.bassStyle === 'syncopated-groove') {
        const pattern = [
          { off: 0, midi: rootMidi, dur: 0.75 },
          { off: 1.5, midi: rootMidi + 7, dur: 0.6 },
          { off: 2.5, midi: rootMidi, dur: 0.8 },
          { off: 3.5, midi: rootMidi + 12, dur: 0.45 },
        ];
        for (const p of pattern) {
          addTone(
            samples,
            sampleRate,
            (barBeatStart + p.off) * beatSec,
            p.dur * beatSec,
            midiToHz(p.midi),
            0.17,
            'rhodes'
          );
        }
      } else {
        // warm-cello bass
        addTone(
          samples,
          sampleRate,
          barStart,
          3.95 * beatSec,
          midiToHz(rootMidi),
          0.19,
          'cello-strings'
        );
      }
    });
  }

  // 3. Lead Melody: Phrase A (beats 0..16) + Expressive Phrase B Lift (beats 16..32)
  for (const note of track.melody) {
    addTone(
      samples,
      sampleRate,
      note.step * beatSec,
      note.dur * beatSec + 0.12,
      midiToHz(note.midi),
      note.vel * 0.34,
      track.timbre
    );
  }

  const phraseBNotes =
    track.melodyB ??
    track.melody.map((n, idx) => ({
      step: n.step,
      midi: idx % 4 === 2 ? n.midi + 12 : n.midi,
      dur: n.dur,
      vel: Math.min(0.95, n.vel * 1.08),
    }));
  for (const note of phraseBNotes) {
    addTone(
      samples,
      sampleRate,
      (16 + note.step) * beatSec,
      note.dur * beatSec + 0.14,
      midiToHz(note.midi),
      note.vel * 0.36,
      track.timbre
    );
    // Subtle warm harmony layer on Phrase B downbeats for emotional lift
    if (track.category === 'Sedih & Emosional' || track.category === 'Penuh Semangat') {
      addTone(
        samples,
        sampleRate,
        (16 + note.step) * beatSec,
        note.dur * beatSec + 0.18,
        midiToHz(note.midi - 12),
        note.vel * 0.11,
        'cello-strings'
      );
    }
  }

  // 4. Multi-tap studio ambience / light delay so melodies feel wide and alive
  const wet = track.reverbWet ?? 0.22;
  if (wet > 0) {
    const tap1 = Math.floor(0.185 * sampleRate);
    const tap2 = Math.floor(0.31 * sampleRate);
    const dryCopy = new Float32Array(samples);
    for (let i = 0; i < totalSamples; i += 1) {
      const i1 = (i - tap1 + totalSamples) % totalSamples;
      const i2 = (i - tap2 + totalSamples) % totalSamples;
      samples[i] += dryCopy[i1] * wet * 0.45 + dryCopy[i2] * wet * 0.28;
    }
  }

  // 5. Gentle 1-pole high-frequency smoothing (keeps crispness, removes harshness)
  const cutoffHz = track.lowpassHz ?? 5200;
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / sampleRate;
  const alpha = dt / (rc + dt);
  let prev = samples[0];
  for (let i = 1; i < totalSamples; i += 1) {
    prev = prev + alpha * (samples[i] - prev);
    samples[i] = prev;
  }

  // 6. Soft peak normalization to -1.5 dB for punchy, balanced loudness
  let peak = 0;
  for (let i = 0; i < totalSamples; i += 1) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  const gain = peak > 0.001 ? 0.82 / peak : 1;
  for (let i = 0; i < totalSamples; i += 1) {
    samples[i] *= gain;
  }

  // 7. Micro fade at exact loop edges (10ms) to guarantee seamless zero-click loops
  const edgeSamples = Math.min(Math.floor(sampleRate * 0.01), Math.floor(totalSamples / 10));
  for (let i = 0; i < edgeSamples; i += 1) {
    const k = i / edgeSamples;
    samples[i] *= k;
    samples[totalSamples - 1 - i] *= k;
  }

  const dataUrl = encodeMono16BitWavBase64(samples, sampleRate);
  generatedTrackCache.set(track.id, dataUrl);
  return dataUrl;
}
