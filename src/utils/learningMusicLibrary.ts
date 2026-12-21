export type LearningMusicCategory =
  | 'Kuis & Interaksi'
  | 'Fokus & Materi'
  | 'Cerita & Refleksi'
  | 'Ceria & Selebrasi';

export type LearningMusicTimbre =
  | 'marimba-wood'
  | 'rhodes-warm'
  | 'kalimba'
  | 'bright-synth'
  | 'soft-arp'
  | 'pizzicato'
  | 'felt-piano'
  | 'bright-piano'
  | 'acoustic-fingerpick'
  | 'synth-brass'
  | 'warm-pad'
  | 'muted-guitar'
  | 'cello-strings'
  | 'plucky-bass'
  | 'chime-bell';

export type DrumPatternKind =
  | 'quiz-clock'
  | 'lofi-muted'
  | 'tech-snaps'
  | 'nu-disco'
  | 'countdown-drive'
  | 'playful-shaker'
  | 'none'
  | 'corporate-pop'
  | 'soft-shaker'
  | 'victory-celebration';

export type ChordCompStyle =
  | 'staccato-minor'
  | 'lofi-jazz'
  | 'muted-guitar-plucks'
  | 'funk-guitar'
  | 'arp-16th'
  | 'pizzicato-bounce'
  | 'ambient-pad'
  | 'driving-piano-pop'
  | 'fingerpicking-acoustic'
  | 'triumphant-fanfare';

export type BassStyle =
  | 'plucky-staccato'
  | 'warm-sub'
  | 'clean-sub'
  | 'groovy-disco'
  | 'driving-pulse'
  | 'pizzicato-bass'
  | 'octave-bounce'
  | 'warm-cello';

export interface MelodyNote {
  /** Beat offset within a 16-beat (4-bar) phrase */
  step: number;
  midi: number;
  dur: number;
  vel: number;
  /** Optional timbre override for multi-instrument interplay (e.g. marimba + pizzicato or chimes) */
  timbreOverride?: LearningMusicTimbre;
}

export interface LearningMusicTrack {
  id: string;
  title: string;
  useCase: string;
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
  /** Optional subtle rising tension sweep at end of 8-bar loop (e.g. Countdown) */
  hasRiser?: boolean;
  /** Optional sparkling chime accents (e.g. Victory Loop) */
  hasChimes?: boolean;
}

export const LEARNING_MUSIC_CATEGORIES: Array<'Semua' | LearningMusicCategory> = [
  'Semua',
  'Kuis & Interaksi',
  'Fokus & Materi',
  'Cerita & Refleksi',
  'Ceria & Selebrasi',
];

export const LEARNING_MUSIC_GALLERY: LearningMusicTrack[] = [
  // 1. Modern Quiz Groove
  {
    id: 'modern-quiz-groove',
    title: 'Modern Quiz Groove',
    useCase: 'Sesi Kuis & Tanya Jawab',
    subtitle: 'Bass plucky staccato, hi-hat timer & marimba halus — tegang seru tanpa mengganggu fokus',
    category: 'Kuis & Interaksi',
    bpm: 124,
    durationSeconds: 15,
    accentColor: '#2563EB',
    timbre: 'marimba-wood',
    drumPattern: 'quiz-clock',
    chordStyle: 'staccato-minor',
    bassStyle: 'plucky-staccato',
    // D Dorian (Dm7 - G7 - Fmaj7 - Em7)
    chords: [
      [62, 65, 69, 72],
      [62, 67, 71, 74],
      [65, 69, 72, 76],
      [64, 67, 71, 74],
    ],
    // Sparse, crisp marimba accents leaving clean headroom for concentration
    melody: [
      { step: 0.5, midi: 74, dur: 0.35, vel: 0.44 },
      { step: 2.0, midi: 77, dur: 0.35, vel: 0.42 },
      { step: 3.5, midi: 76, dur: 0.35, vel: 0.4 },
      { step: 5.0, midi: 79, dur: 0.4, vel: 0.46 },
      { step: 7.0, midi: 77, dur: 0.35, vel: 0.42 },
      { step: 8.5, midi: 81, dur: 0.4, vel: 0.48 },
      { step: 10.5, midi: 79, dur: 0.35, vel: 0.44 },
      { step: 12.5, midi: 76, dur: 0.4, vel: 0.44 },
      { step: 14.5, midi: 74, dur: 0.45, vel: 0.46 },
    ],
    melodyB: [
      { step: 0.5, midi: 77, dur: 0.35, vel: 0.48 },
      { step: 1.5, midi: 81, dur: 0.35, vel: 0.44 },
      { step: 3.0, midi: 79, dur: 0.4, vel: 0.46 },
      { step: 5.5, midi: 83, dur: 0.4, vel: 0.48 },
      { step: 7.0, midi: 81, dur: 0.35, vel: 0.44 },
      { step: 8.5, midi: 84, dur: 0.4, vel: 0.5 },
      { step: 10.5, midi: 81, dur: 0.35, vel: 0.46 },
      { step: 12.5, midi: 79, dur: 0.35, vel: 0.44 },
      { step: 14.0, midi: 76, dur: 0.4, vel: 0.46 },
      { step: 15.0, midi: 74, dur: 0.4, vel: 0.46 },
    ],
    lowpassHz: 4600,
    reverbWet: 0.16,
  },

  // 2. Warm Lo-Fi Focus
  {
    id: 'warm-lofi-focus',
    title: 'Warm Lo-Fi Focus',
    useCase: 'Slide Penjelasan / Baca Materi',
    subtitle: 'Electric piano Rhodes hangat, kick lembut low-pass & akor jazz santai ala coffee shop',
    category: 'Fokus & Materi',
    bpm: 80,
    durationSeconds: 24,
    accentColor: '#D97706',
    timbre: 'rhodes-warm',
    drumPattern: 'lofi-muted',
    chordStyle: 'lofi-jazz',
    bassStyle: 'warm-sub',
    // Warm jazz 9th chords (Fmaj9 - Em7 - Dm9 - Cmaj9)
    chords: [
      [53, 57, 60, 64, 67],
      [52, 55, 59, 62, 67],
      [50, 53, 57, 60, 64],
      [48, 52, 55, 59, 62],
    ],
    melody: [
      { step: 0.5, midi: 72, dur: 1.4, vel: 0.48 },
      { step: 2.5, midi: 76, dur: 1.2, vel: 0.44 },
      { step: 4.5, midi: 74, dur: 1.5, vel: 0.46 },
      { step: 6.5, midi: 71, dur: 1.2, vel: 0.42 },
      { step: 8.5, midi: 72, dur: 1.4, vel: 0.48 },
      { step: 10.5, midi: 69, dur: 1.2, vel: 0.44 },
      { step: 12.5, midi: 71, dur: 1.5, vel: 0.46 },
      { step: 14.5, midi: 67, dur: 1.4, vel: 0.42 },
    ],
    melodyB: [
      { step: 0.5, midi: 76, dur: 1.3, vel: 0.5 },
      { step: 2.25, midi: 79, dur: 1.3, vel: 0.46 },
      { step: 4.5, midi: 76, dur: 1.4, vel: 0.48 },
      { step: 6.5, midi: 74, dur: 1.2, vel: 0.44 },
      { step: 8.5, midi: 72, dur: 1.3, vel: 0.48 },
      { step: 10.25, midi: 74, dur: 1.3, vel: 0.46 },
      { step: 12.5, midi: 76, dur: 1.6, vel: 0.5 },
      { step: 14.5, midi: 72, dur: 1.4, vel: 0.44 },
    ],
    lowpassHz: 2350,
    reverbWet: 0.28,
  },

  // 3. Tech Minimalist Plucks
  {
    id: 'tech-minimalist-plucks',
    title: 'Tech Minimalist Plucks',
    useCase: 'Infografis & Penjelasan Data',
    subtitle: 'Petikan gitar muted, aksen kalimba, jentikan jari rapi & sub-bass tipis — modern & bersih',
    category: 'Fokus & Materi',
    bpm: 110,
    durationSeconds: 17,
    accentColor: '#0284C7',
    timbre: 'kalimba',
    drumPattern: 'tech-snaps',
    chordStyle: 'muted-guitar-plucks',
    bassStyle: 'clean-sub',
    // Clean modern tech progression (Am9 - Fmaj7 - Cmaj7 - G6)
    chords: [
      [57, 60, 64, 71],
      [53, 57, 60, 64],
      [60, 64, 67, 71],
      [55, 59, 62, 64],
    ],
    melody: [
      { step: 0, midi: 76, dur: 0.5, vel: 0.58 },
      { step: 0.75, midi: 79, dur: 0.5, vel: 0.52 },
      { step: 1.5, midi: 83, dur: 0.75, vel: 0.6 },
      { step: 3.0, midi: 79, dur: 0.5, vel: 0.5 },
      { step: 4.0, midi: 76, dur: 0.5, vel: 0.56 },
      { step: 5.5, midi: 81, dur: 0.75, vel: 0.6 },
      { step: 6.75, midi: 79, dur: 0.5, vel: 0.52 },
      { step: 8.0, midi: 76, dur: 0.5, vel: 0.58 },
      { step: 9.0, midi: 79, dur: 0.5, vel: 0.54 },
      { step: 10.0, midi: 84, dur: 0.8, vel: 0.62 },
      { step: 12.0, midi: 83, dur: 0.6, vel: 0.56 },
      { step: 13.5, midi: 79, dur: 0.6, vel: 0.52 },
      { step: 14.5, midi: 76, dur: 0.8, vel: 0.54 },
    ],
    lowpassHz: 5100,
    reverbWet: 0.2,
  },

  // 4. Upbeat Nu-Disco / Funk Lite
  {
    id: 'upbeat-nu-disco',
    title: 'Upbeat Nu-Disco / Funk Lite',
    useCase: 'Sesi Polling & Interaksi Cepat',
    subtitle: 'Bassline groovy, gitar funk tipis, snare kering & akor synth cerah — energik & fun',
    category: 'Kuis & Interaksi',
    bpm: 118,
    durationSeconds: 16,
    accentColor: '#EC4899',
    timbre: 'bright-synth',
    drumPattern: 'nu-disco',
    chordStyle: 'funk-guitar',
    bassStyle: 'groovy-disco',
    // Uplifting Nu-Disco progression (Em9 - A13 - Dmaj9 - Bm7)
    chords: [
      [64, 67, 71, 74],
      [61, 64, 67, 73],
      [62, 66, 69, 73],
      [59, 62, 66, 69],
    ],
    melody: [
      { step: 0, midi: 79, dur: 0.45, vel: 0.62 },
      { step: 0.75, midi: 83, dur: 0.45, vel: 0.58 },
      { step: 1.5, midi: 86, dur: 0.65, vel: 0.66 },
      { step: 2.75, midi: 83, dur: 0.45, vel: 0.56 },
      { step: 4.0, midi: 85, dur: 0.5, vel: 0.64 },
      { step: 5.0, midi: 83, dur: 0.45, vel: 0.58 },
      { step: 6.0, midi: 79, dur: 0.75, vel: 0.62 },
      { step: 8.0, midi: 81, dur: 0.45, vel: 0.64 },
      { step: 8.75, midi: 85, dur: 0.45, vel: 0.6 },
      { step: 9.5, midi: 86, dur: 0.75, vel: 0.68 },
      { step: 11.0, midi: 83, dur: 0.5, vel: 0.6 },
      { step: 12.0, midi: 81, dur: 0.5, vel: 0.62 },
      { step: 13.0, midi: 78, dur: 0.5, vel: 0.58 },
      { step: 14.0, midi: 81, dur: 0.9, vel: 0.64 },
    ],
    lowpassHz: 5700,
    reverbWet: 0.16,
  },

  // 5. High-Energy Countdown
  {
    id: 'high-energy-countdown',
    title: 'High-Energy Countdown',
    useCase: 'Timer Mepet (10–30 Detik Terakhir)',
    subtitle: 'Arpeggio synth 16-not stabil, perkusi tegas & riser halus — pacu adrenalin tetap estetik',
    category: 'Kuis & Interaksi',
    bpm: 132,
    durationSeconds: 15,
    accentColor: '#EF4444',
    timbre: 'soft-arp',
    drumPattern: 'countdown-drive',
    chordStyle: 'arp-16th',
    bassStyle: 'driving-pulse',
    // Tense electronic minor climb (Cm - Ab - Fm - Gsus4)
    chords: [
      [60, 63, 67, 72],
      [56, 60, 63, 68],
      [53, 56, 60, 65],
      [55, 60, 62, 67],
    ],
    melody: [
      { step: 0, midi: 72, dur: 0.5, vel: 0.58 },
      { step: 1.5, midi: 75, dur: 0.5, vel: 0.56 },
      { step: 3.0, midi: 79, dur: 0.5, vel: 0.6 },
      { step: 4.0, midi: 80, dur: 0.6, vel: 0.62 },
      { step: 6.0, midi: 79, dur: 0.5, vel: 0.58 },
      { step: 8.0, midi: 77, dur: 0.6, vel: 0.62 },
      { step: 10.0, midi: 75, dur: 0.5, vel: 0.58 },
      { step: 12.0, midi: 79, dur: 0.75, vel: 0.66 },
      { step: 14.0, midi: 82, dur: 0.75, vel: 0.68 },
    ],
    hasRiser: true,
    lowpassHz: 4800,
    reverbWet: 0.18,
  },

  // 6. Playful Pizzicato & Marimba
  {
    id: 'playful-pizzicato-marimba',
    title: 'Playful Pizzicato & Marimba',
    useCase: 'Ice Breaking / Materi Ringan',
    subtitle: 'Petikan biola pizzicato, melodi marimba kayu yang catchy & shaker lembut — ceria & ramah',
    category: 'Ceria & Selebrasi',
    bpm: 112,
    durationSeconds: 17,
    accentColor: '#F59E0B',
    timbre: 'marimba-wood',
    drumPattern: 'playful-shaker',
    chordStyle: 'pizzicato-bounce',
    bassStyle: 'pizzicato-bass',
    // Cheerful bouncy progression (G - D/F# - Em - C)
    chords: [
      [55, 59, 62, 67],
      [54, 57, 62, 66],
      [52, 55, 59, 64],
      [60, 64, 67, 72],
    ],
    melody: [
      { step: 0, midi: 79, dur: 0.4, vel: 0.66, timbreOverride: 'marimba-wood' },
      { step: 0.5, midi: 83, dur: 0.4, vel: 0.62, timbreOverride: 'pizzicato' },
      { step: 1.0, midi: 86, dur: 0.55, vel: 0.7, timbreOverride: 'marimba-wood' },
      { step: 2.0, midi: 83, dur: 0.4, vel: 0.6, timbreOverride: 'pizzicato' },
      { step: 2.5, midi: 81, dur: 0.4, vel: 0.62, timbreOverride: 'marimba-wood' },
      { step: 3.0, midi: 79, dur: 0.6, vel: 0.64, timbreOverride: 'pizzicato' },
      { step: 4.0, midi: 78, dur: 0.4, vel: 0.66, timbreOverride: 'marimba-wood' },
      { step: 4.5, midi: 81, dur: 0.4, vel: 0.62, timbreOverride: 'pizzicato' },
      { step: 5.0, midi: 86, dur: 0.7, vel: 0.72, timbreOverride: 'marimba-wood' },
      { step: 6.5, midi: 83, dur: 0.5, vel: 0.62, timbreOverride: 'pizzicato' },
      { step: 8.0, midi: 79, dur: 0.4, vel: 0.66, timbreOverride: 'marimba-wood' },
      { step: 8.5, midi: 83, dur: 0.4, vel: 0.64, timbreOverride: 'pizzicato' },
      { step: 9.0, midi: 88, dur: 0.7, vel: 0.72, timbreOverride: 'marimba-wood' },
      { step: 10.5, midi: 86, dur: 0.45, vel: 0.64, timbreOverride: 'pizzicato' },
      { step: 11.25, midi: 83, dur: 0.45, vel: 0.62, timbreOverride: 'marimba-wood' },
      { step: 12.0, midi: 84, dur: 0.5, vel: 0.68, timbreOverride: 'marimba-wood' },
      { step: 13.0, midi: 83, dur: 0.5, vel: 0.64, timbreOverride: 'pizzicato' },
      { step: 14.0, midi: 79, dur: 1.0, vel: 0.68, timbreOverride: 'marimba-wood' },
    ],
    lowpassHz: 5400,
    reverbWet: 0.18,
  },

  // 7. Deep Ambient Pad
  {
    id: 'deep-ambient-pad',
    title: 'Deep Ambient Pad',
    useCase: 'Studi Kasus / Refleksi / Diskusi',
    subtitle: 'Lapisan synth pad hangat & felt piano jarang dengan reverb halus — tenang tanpa drum keras',
    category: 'Cerita & Refleksi',
    bpm: 70,
    durationSeconds: 27,
    accentColor: '#6366F1',
    timbre: 'felt-piano',
    drumPattern: 'none',
    chordStyle: 'ambient-pad',
    bassStyle: 'warm-sub',
    // Spacious, contemplative open voicings (Dmaj9 - Bm9 - Gmaj9 - Asus2)
    chords: [
      [50, 57, 61, 66],
      [47, 54, 57, 62],
      [43, 50, 54, 59],
      [45, 52, 57, 59],
    ],
    // Sparse, unhurried felt piano notes leaving generous space to think
    melody: [
      { step: 0.5, midi: 73, dur: 2.8, vel: 0.46 },
      { step: 4.5, midi: 74, dur: 2.6, vel: 0.48 },
      { step: 7.5, midi: 71, dur: 2.0, vel: 0.42 },
      { step: 9.5, midi: 69, dur: 2.6, vel: 0.45 },
      { step: 13.0, midi: 73, dur: 2.8, vel: 0.46 },
    ],
    melodyB: [
      { step: 0.5, midi: 78, dur: 2.8, vel: 0.48 },
      { step: 4.0, midi: 76, dur: 2.4, vel: 0.46 },
      { step: 7.0, midi: 74, dur: 2.6, vel: 0.48 },
      { step: 10.5, midi: 73, dur: 2.4, vel: 0.44 },
      { step: 13.5, midi: 76, dur: 2.6, vel: 0.46 },
    ],
    lowpassHz: 3100,
    reverbWet: 0.44,
  },

  // 8. Energetic Corporate Pop
  {
    id: 'energetic-corporate-pop',
    title: 'Energetic Corporate Pop',
    useCase: 'Opening / Transisi Antar Bab',
    subtitle: 'Akor piano tegas & cerah, tepuk tangan, synth modern & beat pop stabil — optimis & profesional',
    category: 'Ceria & Selebrasi',
    bpm: 120,
    durationSeconds: 16,
    accentColor: '#10B981',
    timbre: 'bright-piano',
    drumPattern: 'corporate-pop',
    chordStyle: 'driving-piano-pop',
    bassStyle: 'octave-bounce',
    // Uplifting pop-corporate progression (C - G - Am - F)
    chords: [
      [60, 64, 67, 72],
      [55, 59, 62, 67],
      [57, 60, 64, 69],
      [53, 57, 60, 65],
    ],
    melody: [
      { step: 0, midi: 76, dur: 0.75, vel: 0.68 },
      { step: 1.0, midi: 79, dur: 0.75, vel: 0.66 },
      { step: 2.0, midi: 84, dur: 1.2, vel: 0.74 },
      { step: 4.0, midi: 83, dur: 0.75, vel: 0.7 },
      { step: 5.0, midi: 79, dur: 0.75, vel: 0.66 },
      { step: 6.0, midi: 83, dur: 1.25, vel: 0.72 },
      { step: 8.0, midi: 81, dur: 0.75, vel: 0.7 },
      { step: 9.0, midi: 84, dur: 0.75, vel: 0.68 },
      { step: 10.0, midi: 88, dur: 1.2, vel: 0.76 },
      { step: 12.0, midi: 86, dur: 0.75, vel: 0.72 },
      { step: 13.0, midi: 84, dur: 0.75, vel: 0.68 },
      { step: 14.0, midi: 83, dur: 1.5, vel: 0.72 },
    ],
    lowpassHz: 6000,
    reverbWet: 0.2,
  },

  // 9. Warm Acoustic Storytelling
  {
    id: 'warm-acoustic-storytelling',
    title: 'Warm Acoustic Storytelling',
    useCase: 'Video Narasi / Penjelasan Alur',
    subtitle: 'Petikan gitar akustik fingerpicking, cello tipis & shaker pelan — mid-range bersih untuk voice-over',
    category: 'Cerita & Refleksi',
    bpm: 95,
    durationSeconds: 20,
    accentColor: '#0D9488',
    timbre: 'acoustic-fingerpick',
    drumPattern: 'soft-shaker',
    chordStyle: 'fingerpicking-acoustic',
    bassStyle: 'warm-cello',
    // Warm organic folk storytelling (G - Cadd9 - Em7 - Dsus4)
    chords: [
      [55, 59, 62, 67],
      [48, 55, 60, 62],
      [52, 55, 59, 62],
      [50, 57, 62, 66],
    ],
    // Gentle high-register acoustic harmonics leaving vocal mid-range (300Hz-1.8kHz) uncluttered
    melody: [
      { step: 0, midi: 79, dur: 1.0, vel: 0.44 },
      { step: 2.0, midi: 83, dur: 1.2, vel: 0.46 },
      { step: 4.5, midi: 81, dur: 1.2, vel: 0.44 },
      { step: 6.5, midi: 79, dur: 1.2, vel: 0.42 },
      { step: 8.0, midi: 76, dur: 1.2, vel: 0.44 },
      { step: 10.5, midi: 79, dur: 1.2, vel: 0.45 },
      { step: 12.5, midi: 78, dur: 1.4, vel: 0.44 },
      { step: 14.5, midi: 74, dur: 1.3, vel: 0.4 },
    ],
    lowpassHz: 4200,
    reverbWet: 0.26,
  },

  // 10. Triumphant Victory Loop
  {
    id: 'triumphant-victory-loop',
    title: 'Triumphant Victory Loop',
    useCase: 'Pengumuman Pemenang / Leaderboard',
    subtitle: 'Bright synth brass, akor mayor megah, drum fill cepat & chimes berkilau — meriah sejak detik pertama',
    category: 'Ceria & Selebrasi',
    bpm: 122,
    durationSeconds: 16,
    accentColor: '#7C3AED',
    timbre: 'synth-brass',
    drumPattern: 'victory-celebration',
    chordStyle: 'triumphant-fanfare',
    bassStyle: 'driving-pulse',
    // Triumphant major fanfare (F - G - C - C/E -> F - G - Am - C)
    chords: [
      [65, 69, 72, 77],
      [67, 71, 74, 79],
      [60, 64, 67, 72],
      [64, 67, 72, 76],
    ],
    melody: [
      { step: 0, midi: 84, dur: 0.75, vel: 0.78 },
      { step: 0.75, midi: 84, dur: 0.45, vel: 0.7 },
      { step: 1.25, midi: 86, dur: 0.75, vel: 0.76 },
      { step: 2.0, midi: 88, dur: 1.5, vel: 0.82 },
      { step: 4.0, midi: 86, dur: 0.75, vel: 0.76 },
      { step: 5.0, midi: 88, dur: 0.75, vel: 0.78 },
      { step: 6.0, midi: 91, dur: 1.5, vel: 0.84 },
      { step: 8.0, midi: 88, dur: 0.75, vel: 0.78 },
      { step: 9.0, midi: 84, dur: 0.75, vel: 0.74 },
      { step: 10.0, midi: 88, dur: 1.25, vel: 0.8 },
      { step: 12.0, midi: 86, dur: 0.75, vel: 0.76 },
      { step: 13.0, midi: 88, dur: 0.75, vel: 0.78 },
      { step: 14.0, midi: 84, dur: 1.6, vel: 0.84 },
    ],
    hasChimes: true,
    lowpassHz: 6200,
    reverbWet: 0.25,
  },
];

const generatedTrackCache = new Map<string, string>();

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Deterministic PRNG for clean repeatable snare/hi-hat/shaker/snap noise */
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
    const releaseTail = Math.min(1, Math.max(0, (durSec - t) / 0.06));

    let env = 1;
    let wave = 0;

    if (timbre === 'marimba-wood') {
      const attack = Math.min(1, t / 0.003);
      const decay = Math.exp(-t * 6.2);
      env = attack * decay;
      wave =
        0.74 * Math.sin(twoPi * freq * t) +
        0.2 * Math.sin(twoPi * freq * 4.0 * t) * Math.exp(-t * 14.0) +
        0.07 * Math.sin(twoPi * freq * 2.0 * t) * Math.exp(-t * 9.0);
    } else if (timbre === 'kalimba') {
      const attack = Math.min(1, t / 0.0025);
      const decay = Math.exp(-t * 4.6);
      env = attack * decay;
      // Metallic thumb-piano tine overtone
      wave =
        0.7 * Math.sin(twoPi * freq * t) +
        0.18 * Math.sin(twoPi * freq * 2.94 * t) * Math.exp(-t * 12.0) +
        0.1 * Math.sin(twoPi * freq * 2.0 * t) * Math.exp(-t * 6.5);
    } else if (timbre === 'pizzicato') {
      const attack = Math.min(1, t / 0.0035);
      const decay = Math.exp(-t * 9.2);
      env = attack * decay;
      // Plucky violin string with quick bright transient
      wave =
        0.6 * Math.sin(twoPi * freq * t) +
        0.25 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 11) +
        0.12 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 16) +
        0.05 * Math.sin(twoPi * freq * 5 * t) * Math.exp(-t * 24);
    } else if (timbre === 'muted-guitar') {
      const attack = Math.min(1, t / 0.003);
      const decay = Math.exp(-t * 11.5);
      env = attack * decay;
      wave =
        0.54 * Math.sin(twoPi * freq * t) +
        0.28 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 10) +
        0.14 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 14);
    } else if (timbre === 'acoustic-fingerpick') {
      const attack = Math.min(1, t / 0.0045);
      const decay = Math.exp(-t * 2.35);
      env = attack * decay * releaseTail;
      wave =
        0.56 * Math.sin(twoPi * freq * t) +
        0.25 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 3.0) +
        0.13 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 5.0) +
        0.06 * Math.sin(twoPi * freq * 4 * t) * Math.exp(-t * 7.2);
    } else if (timbre === 'felt-piano') {
      const attack = Math.min(1, t / 0.018);
      const decay = Math.exp(-t * 0.95);
      const release = Math.min(1, Math.max(0, (durSec - t) / 0.22));
      env = attack * decay * release;
      // Soft felt-damped hammer — warm fundamental, very soft upper harmonics
      wave =
        0.78 * Math.sin(twoPi * freq * t) +
        0.16 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 2.6) +
        0.04 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 5.2);
    } else if (timbre === 'warm-pad') {
      const attack = Math.min(1, t / 0.42);
      const release = Math.min(1, Math.max(0, (durSec - t) / 0.52));
      const drift = 1 + 0.0028 * Math.sin(twoPi * 0.65 * t);
      env = attack * release;
      wave =
        0.48 * Math.sin(twoPi * freq * drift * t) +
        0.34 * Math.sin(twoPi * (freq * 1.0035) * t) +
        0.12 * Math.sin(twoPi * freq * 2 * t) +
        0.05 * Math.sin(twoPi * freq * 3 * t);
    } else if (timbre === 'cello-strings') {
      const attack = Math.min(1, t / 0.18);
      const release = Math.min(1, Math.max(0, (durSec - t) / 0.25));
      const vibrato = 1 + 0.0045 * Math.sin(twoPi * 4.9 * t) * Math.min(1, t / 0.25);
      const f = freq * vibrato;
      env = attack * release;
      wave =
        0.56 * Math.sin(twoPi * f * t) +
        0.24 * Math.sin(twoPi * f * 2 * t) +
        0.11 * Math.sin(twoPi * f * 3 * t) +
        0.09 * Math.sin(twoPi * (f * 1.003) * t);
    } else if (timbre === 'bright-piano') {
      const attack = Math.min(1, t / 0.005);
      const decay = Math.exp(-t * 1.85);
      env = attack * decay * releaseTail;
      wave =
        0.54 * Math.sin(twoPi * freq * t) +
        0.26 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 2.4) +
        0.13 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 3.8) +
        0.07 * Math.sin(twoPi * freq * 4 * t) * Math.exp(-t * 5.5);
    } else if (timbre === 'bright-synth') {
      const attack = Math.min(1, t / 0.008);
      const sustain = 0.68 + 0.32 * Math.exp(-t * 5.0);
      env = attack * sustain * releaseTail;
      wave =
        0.48 * Math.sin(twoPi * freq * t) +
        0.26 * Math.sin(twoPi * freq * 1.003 * 2 * t) * Math.exp(-t * 1.4) +
        0.14 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 2.6) +
        0.07 * Math.sin(twoPi * freq * 4 * t) * Math.exp(-t * 4.2);
    } else if (timbre === 'soft-arp') {
      const attack = Math.min(1, t / 0.006);
      const decay = Math.exp(-t * 5.8);
      env = attack * decay * releaseTail;
      // Smooth warm analog-style pluck (never shrill)
      wave =
        0.64 * Math.sin(twoPi * freq * t) +
        0.24 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 6.5) +
        0.09 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 10.5);
    } else if (timbre === 'synth-brass') {
      const attack = Math.min(1, t / 0.032);
      const swell = 0.78 + 0.22 * Math.min(1, t / 0.12);
      const vib = 1 + 0.0025 * Math.sin(twoPi * 5.5 * t);
      env = attack * swell * releaseTail;
      const f1 = freq * vib;
      const f2 = freq * 1.0045 * vib;
      wave =
        0.42 * Math.sin(twoPi * f1 * t) +
        0.26 * Math.sin(twoPi * f2 * 2 * t) +
        0.17 * Math.sin(twoPi * f1 * 3 * t) +
        0.09 * Math.sin(twoPi * f2 * 4 * t) * Math.exp(-t * 1.5) +
        0.06 * Math.sin(twoPi * f1 * 5 * t) * Math.exp(-t * 2.4);
    } else if (timbre === 'plucky-bass') {
      const attack = Math.min(1, t / 0.003);
      const decay = Math.exp(-t * 7.8);
      env = attack * decay;
      wave =
        0.72 * Math.sin(twoPi * freq * t) +
        0.22 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 9.5) +
        0.08 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 14.0);
    } else if (timbre === 'chime-bell') {
      const attack = Math.min(1, t / 0.002);
      const decay = Math.exp(-t * 3.1);
      env = attack * decay;
      // Sparkling celebratory chimes
      wave =
        0.6 * Math.sin(twoPi * freq * t) +
        0.24 * Math.sin(twoPi * freq * 2.756 * t) * Math.exp(-t * 5.0) +
        0.14 * Math.sin(twoPi * freq * 5.404 * t) * Math.exp(-t * 8.5);
    } else {
      // rhodes-warm electric piano
      const attack = Math.min(1, t / 0.01);
      const decay = Math.exp(-t * 1.5);
      const trem = 0.93 + 0.07 * Math.sin(twoPi * 3.8 * t);
      env = attack * decay * trem * releaseTail;
      wave =
        0.7 * Math.sin(twoPi * freq * t) +
        0.2 * Math.sin(twoPi * freq * 2 * t) * Math.exp(-t * 2.8) +
        0.08 * Math.sin(twoPi * freq * 3 * t) * Math.exp(-t * 5.0);
    }

    const idx = (startIdx + i) % totalSamples;
    buf[idx] += wave * env * amp;
  }
}

function addKick(
  buf: Float32Array,
  sampleRate: number,
  startSec: number,
  amp: number,
  soft = false
) {
  const totalSamples = buf.length;
  const startIdx = Math.floor(startSec * sampleRate);
  const len = Math.floor(0.19 * sampleRate);
  let phase = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / sampleRate;
    const freq = (soft ? 44 : 48) + (soft ? 62 : 108) * Math.exp(-t * 28);
    phase += (Math.PI * 2 * freq) / sampleRate;
    const env = Math.min(1, t / (soft ? 0.007 : 0.003)) * Math.exp(-t * (soft ? 14 : 18));
    const click =
      !soft && t < 0.007 ? Math.sin(Math.PI * 2 * 920 * t) * (1 - t / 0.007) * 0.22 : 0;
    const idx = (startIdx + i) % totalSamples;
    buf[idx] += (Math.sin(phase) * env + click) * amp;
  }
}

function addSnareOrClap(
  buf: Float32Array,
  sampleRate: number,
  startSec: number,
  amp: number,
  mode: 'snare' | 'clap' | 'snap' | 'lofi-snare',
  nextNoise: () => number
) {
  const totalSamples = buf.length;
  const startIdx = Math.floor(startSec * sampleRate);
  const dur = mode === 'snap' ? 0.065 : mode === 'clap' ? 0.14 : 0.15;
  const len = Math.floor(dur * sampleRate);
  let hpPrev = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / sampleRate;
    const n = nextNoise();
    const hp = n - (mode === 'lofi-snare' ? 0.45 : 0.68) * hpPrev;
    hpPrev = n;
    let env = Math.exp(-t * (mode === 'snap' ? 54 : mode === 'clap' ? 24 : 23));
    if (mode === 'clap') {
      const burst =
        (t < 0.011 ? 1 : 0) +
        (t >= 0.011 && t < 0.022 ? 0.9 : 0) +
        (t >= 0.022 ? Math.exp(-(t - 0.022) * 26) : 0);
      env = Math.min(1, burst);
    }
    const body =
      mode === 'snap'
        ? Math.sin(Math.PI * 2 * 1650 * t) * Math.exp(-t * 62) * 0.55
        : mode === 'clap'
        ? 0
        : Math.sin(Math.PI * 2 * (mode === 'lofi-snare' ? 165 : 195) * t) *
          Math.exp(-t * 30) *
          0.42;
    const idx = (startIdx + i) % totalSamples;
    buf[idx] += (hp * env * (mode === 'snap' ? 0.5 : 0.6) + body) * amp;
  }
}

function addHiHatOrShaker(
  buf: Float32Array,
  sampleRate: number,
  startSec: number,
  amp: number,
  kind: 'closed-hat' | 'open-hat' | 'clock-tick' | 'shaker',
  nextNoise: () => number
) {
  const totalSamples = buf.length;
  const startIdx = Math.floor(startSec * sampleRate);
  const dur = kind === 'open-hat' ? 0.13 : kind === 'shaker' ? 0.07 : kind === 'clock-tick' ? 0.032 : 0.045;
  const len = Math.floor(dur * sampleRate);
  let prev = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / sampleRate;
    const n = nextNoise();
    const hp = n - 0.85 * prev;
    prev = n;
    let env: number;
    if (kind === 'shaker') {
      env = Math.sin((t / dur) * Math.PI) * Math.exp(-t * 16);
    } else if (kind === 'clock-tick') {
      env = Math.exp(-t * 110);
    } else {
      env = Math.exp(-t * (kind === 'open-hat' ? 22 : 70));
    }
    const tickTone =
      kind === 'clock-tick' ? Math.sin(Math.PI * 2 * 2400 * t) * Math.exp(-t * 120) * 0.35 : 0;
    const idx = (startIdx + i) % totalSamples;
    buf[idx] += (hp * env + tickTone) * amp;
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
    const isLastBar = beat >= totalBeats - 4;
    const t = beat * beatSec;

    if (pattern === 'quiz-clock') {
      // Rhythmic ticking hi-hat timer + clean staccato pulse kick
      if (beatInBar === 0 || beatInBar === 2) addKick(buf, sampleRate, t, 0.28, true);
      if (beatInBar === 1 || beatInBar === 3) {
        addSnareOrClap(buf, sampleRate, t, 0.14, 'snap', nextNoise);
      }
      addHiHatOrShaker(buf, sampleRate, t, 0.11, 'clock-tick', nextNoise);
      addHiHatOrShaker(buf, sampleRate, t + 0.25 * beatSec, 0.05, 'closed-hat', nextNoise);
      addHiHatOrShaker(buf, sampleRate, t + 0.5 * beatSec, 0.095, 'clock-tick', nextNoise);
      addHiHatOrShaker(buf, sampleRate, t + 0.75 * beatSec, isPhraseB ? 0.06 : 0.04, 'closed-hat', nextNoise);
    } else if (pattern === 'lofi-muted') {
      // Soft muted boom-bap lo-fi kick & brushed snare
      if (beatInBar === 0) addKick(buf, sampleRate, t, 0.26, true);
      if (beatInBar === 2) addKick(buf, sampleRate, t + 0.5 * beatSec, 0.2, true);
      if (beatInBar === 1 || beatInBar === 3) {
        addSnareOrClap(buf, sampleRate, t, 0.15, 'lofi-snare', nextNoise);
      }
      addHiHatOrShaker(buf, sampleRate, t, 0.04, 'shaker', nextNoise);
      addHiHatOrShaker(buf, sampleRate, t + 0.54 * beatSec, 0.045, 'shaker', nextNoise);
    } else if (pattern === 'tech-snaps') {
      // Clean finger snaps on 2 & 4 + minimal muted kick + tidy shaker
      if (beatInBar === 0) addKick(buf, sampleRate, t, 0.26, true);
      if (beatInBar === 2 && isPhraseB) addKick(buf, sampleRate, t + 0.5 * beatSec, 0.18, true);
      if (beatInBar === 1 || beatInBar === 3) {
        addSnareOrClap(buf, sampleRate, t, 0.24, 'snap', nextNoise);
      }
      addHiHatOrShaker(buf, sampleRate, t + 0.5 * beatSec, 0.055, 'closed-hat', nextNoise);
    } else if (pattern === 'nu-disco') {
      // Four-on-the-floor disco kick + tight dry snare + lively offbeat hi-hat
      addKick(buf, sampleRate, t, beatInBar === 0 ? 0.38 : 0.32);
      if (beatInBar === 1 || beatInBar === 3) {
        addSnareOrClap(buf, sampleRate, t, 0.25, 'snare', nextNoise);
      }
      addHiHatOrShaker(buf, sampleRate, t, 0.06, 'closed-hat', nextNoise);
      addHiHatOrShaker(buf, sampleRate, t + 0.5 * beatSec, 0.12, 'open-hat', nextNoise);
    } else if (pattern === 'countdown-drive') {
      // Fast tight percussion with escalating intensity in last bar
      addKick(buf, sampleRate, t, 0.36);
      if (beatInBar === 1 || beatInBar === 3) {
        addSnareOrClap(buf, sampleRate, t, 0.24, 'snare', nextNoise);
      }
      for (let sub = 0; sub < 4; sub += 1) {
        const accent = sub % 2 === 0 ? 0.085 : 0.05;
        addHiHatOrShaker(
          buf,
          sampleRate,
          t + sub * 0.25 * beatSec,
          isLastBar ? accent * 1.25 : accent,
          'closed-hat',
          nextNoise
        );
      }
      if (isLastBar && beatInBar >= 2) {
        addSnareOrClap(buf, sampleRate, t + 0.5 * beatSec, 0.18, 'snare', nextNoise);
      }
    } else if (pattern === 'playful-shaker') {
      // Light friendly shaker + gentle pop kick on 1 & 3 + soft snap
      if (beatInBar === 0 || beatInBar === 2) addKick(buf, sampleRate, t, 0.22, true);
      if (beatInBar === 1 || beatInBar === 3) {
        addSnareOrClap(buf, sampleRate, t, 0.15, 'snap', nextNoise);
      }
      addHiHatOrShaker(buf, sampleRate, t, 0.075, 'shaker', nextNoise);
      addHiHatOrShaker(buf, sampleRate, t + 0.5 * beatSec, 0.06, 'shaker', nextNoise);
    } else if (pattern === 'corporate-pop') {
      // Optimistic corporate pop beat with crisp handclaps
      addKick(buf, sampleRate, t, beatInBar === 0 || beatInBar === 2 ? 0.36 : 0.28);
      if (beatInBar === 1 || beatInBar === 3) {
        addSnareOrClap(buf, sampleRate, t, 0.24, 'clap', nextNoise);
      }
      addHiHatOrShaker(buf, sampleRate, t, 0.07, 'closed-hat', nextNoise);
      addHiHatOrShaker(buf, sampleRate, t + 0.5 * beatSec, 0.095, beatInBar === 3 && isPhraseB ? 'open-hat' : 'closed-hat', nextNoise);
    } else if (pattern === 'soft-shaker') {
      // Very gentle warm acoustic shaker + subtle heartbeat kick on beat 1
      if (beatInBar === 0) addKick(buf, sampleRate, t, 0.16, true);
      addHiHatOrShaker(buf, sampleRate, t + 0.5 * beatSec, 0.055, 'shaker', nextNoise);
      if (isPhraseB) {
        addHiHatOrShaker(buf, sampleRate, t, 0.04, 'shaker', nextNoise);
      }
    } else if (pattern === 'victory-celebration') {
      // Energetic victory kick, snare, clap + quick celebratory drum fill at end of each 4-bar phrase
      addKick(buf, sampleRate, t, beatInBar === 0 ? 0.42 : 0.34);
      if (beatInBar === 1 || beatInBar === 3) {
        addSnareOrClap(buf, sampleRate, t, 0.26, 'snare', nextNoise);
        addSnareOrClap(buf, sampleRate, t + 0.008, 0.16, 'clap', nextNoise);
      }
      addHiHatOrShaker(buf, sampleRate, t, 0.08, 'closed-hat', nextNoise);
      addHiHatOrShaker(buf, sampleRate, t + 0.5 * beatSec, 0.11, beatInBar === 3 ? 'open-hat' : 'closed-hat', nextNoise);
      if (beat % 16 === 15) {
        // Quick celebratory snare/tom fill
        addSnareOrClap(buf, sampleRate, t + 0.25 * beatSec, 0.22, 'snare', nextNoise);
        addSnareOrClap(buf, sampleRate, t + 0.5 * beatSec, 0.25, 'snare', nextNoise);
        addSnareOrClap(buf, sampleRate, t + 0.75 * beatSec, 0.28, 'clap', nextNoise);
      }
    }
  }
}

/**
 * Generates an expressive, studio-grade polyphonic 8-bar loopable WAV data URL
 * for any of the 10 curated interactive learning music concepts. Cached in memory for instant playback.
 */
export function generateLearningMusicDataUrl(trackId: string): string {
  const cached = generatedTrackCache.get(trackId);
  if (cached) return cached;

  const track =
    LEARNING_MUSIC_GALLERY.find((t) => t.id === trackId) ?? LEARNING_MUSIC_GALLERY[0];

  const sampleRate = 22050;
  const beatSec = 60 / track.bpm;
  const totalBeats = 32; // 8 bars (Phrase A + Phrase B)
  const totalSec = totalBeats * beatSec;
  const totalSamples = Math.floor(totalSec * sampleRate);
  const samples = new Float32Array(totalSamples);
  const nextNoise = createNoiseGen(
    track.id.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 1337)
  );

  // 1. Drums & Percussion groove
  renderDrums(samples, sampleRate, beatSec, totalBeats, track.drumPattern, nextNoise);

  // 2. Chords + Bass across 8 bars (2 passes of the 4-bar progression)
  for (let pass = 0; pass < 2; pass += 1) {
    const isPhraseB = pass === 1;
    track.chords.forEach((chord, barIdx) => {
      const barBeatStart = pass * 16 + barIdx * 4;
      const barStart = barBeatStart * beatSec;

      // Chord accompaniment tailored to each of the 10 concepts
      if (track.chordStyle === 'staccato-minor') {
        const hits = [0, 1.5, 3];
        for (const h of hits) {
          chord.slice(0, 3).forEach((midi) => {
            addTone(
              samples,
              sampleRate,
              (barBeatStart + h) * beatSec,
              0.32 * beatSec,
              midiToHz(midi),
              0.068,
              'soft-arp'
            );
          });
        }
      } else if (track.chordStyle === 'lofi-jazz') {
        const hits = [0, 2.25];
        for (const h of hits) {
          chord.forEach((midi, idx) => {
            addTone(
              samples,
              sampleRate,
              (barBeatStart + h) * beatSec + idx * 0.018,
              1.95 * beatSec,
              midiToHz(midi),
              0.072,
              'rhodes-warm'
            );
          });
        }
      } else if (track.chordStyle === 'muted-guitar-plucks') {
        const pattern = [0, 0.5, 1.5, 2.0, 2.75, 3.5];
        pattern.forEach((p, pIdx) => {
          const midi = chord[pIdx % chord.length];
          addTone(
            samples,
            sampleRate,
            (barBeatStart + p) * beatSec,
            0.28 * beatSec,
            midiToHz(midi),
            0.095,
            'muted-guitar'
          );
        });
      } else if (track.chordStyle === 'funk-guitar') {
        const hits = isPhraseB ? [0.5, 1.25, 2.5, 3.25, 3.75] : [0.5, 1.5, 2.5, 3.5];
        for (const h of hits) {
          chord.forEach((midi, idx) => {
            addTone(
              samples,
              sampleRate,
              (barBeatStart + h) * beatSec + idx * 0.007,
              0.24 * beatSec,
              midiToHz(midi),
              0.062,
              'muted-guitar'
            );
          });
        }
        // Bright modern synth chord stab on beat 1
        chord.slice(0, 3).forEach((midi) => {
          addTone(
            samples,
            sampleRate,
            barStart,
            0.9 * beatSec,
            midiToHz(midi),
            0.055,
            'bright-synth'
          );
        });
      } else if (track.chordStyle === 'arp-16th') {
        // Driving 16th-note electronic synth arpeggio
        const order = [0, 1, 2, 3, 2, 1, 0, 2, 1, 2, 3, 2, 1, 2, 3, 1];
        for (let step16 = 0; step16 < 16; step16 += 1) {
          const midi = chord[order[step16] % chord.length];
          const accent = step16 % 4 === 0 ? 0.095 : 0.068;
          addTone(
            samples,
            sampleRate,
            (barBeatStart + step16 * 0.25) * beatSec,
            0.26 * beatSec,
            midiToHz(midi),
            accent,
            'soft-arp'
          );
        }
      } else if (track.chordStyle === 'pizzicato-bounce') {
        const hits = [0, 1, 2, 3];
        hits.forEach((h, i) => {
          chord.slice(0, 3).forEach((midi) => {
            addTone(
              samples,
              sampleRate,
              (barBeatStart + h) * beatSec,
              0.35 * beatSec,
              midiToHz(midi),
              i % 2 === 0 ? 0.085 : 0.062,
              'pizzicato'
            );
          });
        });
      } else if (track.chordStyle === 'ambient-pad') {
        chord.forEach((midi) => {
          addTone(
            samples,
            sampleRate,
            barStart,
            4.3 * beatSec,
            midiToHz(midi),
            isPhraseB ? 0.082 : 0.072,
            'warm-pad'
          );
        });
      } else if (track.chordStyle === 'driving-piano-pop') {
        const hits = [0, 0.75, 1.5, 2.0, 2.75, 3.5];
        for (const h of hits) {
          chord.forEach((midi) => {
            addTone(
              samples,
              sampleRate,
              (barBeatStart + h) * beatSec,
              0.46 * beatSec,
              midiToHz(midi),
              0.075,
              'bright-piano'
            );
          });
        }
        if (isPhraseB) {
          chord.slice(0, 3).forEach((midi) => {
            addTone(
              samples,
              sampleRate,
              barStart,
              3.9 * beatSec,
              midiToHz(midi),
              0.042,
              'warm-pad'
            );
          });
        }
      } else if (track.chordStyle === 'fingerpicking-acoustic') {
        const pickOrder = [0, 2, 1, 3, 2, 1, 3, 2];
        pickOrder.forEach((pos, idx) => {
          const midi = chord[pos % chord.length];
          addTone(
            samples,
            sampleRate,
            (barBeatStart + idx * 0.5) * beatSec,
            1.15 * beatSec,
            midiToHz(midi),
            0.09,
            'acoustic-fingerpick'
          );
        });
        // Subtle warm cello pad underneath
        addTone(
          samples,
          sampleRate,
          barStart,
          4.1 * beatSec,
          midiToHz(chord[0]),
          0.055,
          'cello-strings'
        );
      } else {
        // triumphant-fanfare
        const hits = [0, 1.5, 2.5];
        for (const h of hits) {
          chord.forEach((midi) => {
            addTone(
              samples,
              sampleRate,
              (barBeatStart + h) * beatSec,
              h === 0 ? 1.35 * beatSec : 0.9 * beatSec,
              midiToHz(midi),
              0.078,
              'synth-brass'
            );
          });
        }
      }

      // Bassline
      const rootMidi = chord[0] - (track.bassOctaveShift ?? 12);
      if (track.bassStyle === 'plucky-staccato') {
        const steps = [0, 0.75, 1.5, 2.0, 2.75, 3.5];
        steps.forEach((s, idx) => {
          const note = idx === 4 ? rootMidi + 7 : rootMidi;
          addTone(
            samples,
            sampleRate,
            (barBeatStart + s) * beatSec,
            0.28 * beatSec,
            midiToHz(note),
            0.2,
            'plucky-bass'
          );
        });
      } else if (track.bassStyle === 'warm-sub' || track.bassStyle === 'clean-sub') {
        const dur = track.bassStyle === 'warm-sub' ? 3.85 : 1.85;
        addTone(samples, sampleRate, barStart, dur * beatSec, midiToHz(rootMidi), 0.16, 'felt-piano');
        if (track.bassStyle === 'clean-sub') {
          addTone(
            samples,
            sampleRate,
            (barBeatStart + 2) * beatSec,
            1.8 * beatSec,
            midiToHz(rootMidi),
            0.14,
            'felt-piano'
          );
        }
      } else if (track.bassStyle === 'groovy-disco') {
        const groove = [
          { off: 0, midi: rootMidi, dur: 0.45 },
          { off: 0.5, midi: rootMidi + 12, dur: 0.35 },
          { off: 1.25, midi: rootMidi, dur: 0.4 },
          { off: 1.75, midi: rootMidi + 7, dur: 0.35 },
          { off: 2.5, midi: rootMidi + 10, dur: 0.4 },
          { off: 3.0, midi: rootMidi + 12, dur: 0.4 },
          { off: 3.5, midi: rootMidi + 7, dur: 0.4 },
        ];
        for (const g of groove) {
          addTone(
            samples,
            sampleRate,
            (barBeatStart + g.off) * beatSec,
            g.dur * beatSec,
            midiToHz(g.midi),
            0.18,
            'plucky-bass'
          );
        }
      } else if (track.bassStyle === 'driving-pulse') {
        for (let s = 0; s < 8; s += 1) {
          const noteMidi = s === 7 ? rootMidi + 7 : rootMidi;
          addTone(
            samples,
            sampleRate,
            (barBeatStart + s * 0.5) * beatSec,
            0.38 * beatSec,
            midiToHz(noteMidi),
            s % 2 === 0 ? 0.19 : 0.13,
            'plucky-bass'
          );
        }
      } else if (track.bassStyle === 'pizzicato-bass') {
        for (let b = 0; b < 4; b += 1) {
          const noteMidi = b % 2 === 0 ? rootMidi : rootMidi + 7;
          addTone(
            samples,
            sampleRate,
            (barBeatStart + b) * beatSec,
            0.42 * beatSec,
            midiToHz(noteMidi),
            0.18,
            'pizzicato'
          );
        }
      } else if (track.bassStyle === 'octave-bounce') {
        for (let b = 0; b < 4; b += 1) {
          addTone(
            samples,
            sampleRate,
            (barBeatStart + b) * beatSec,
            0.45 * beatSec,
            midiToHz(rootMidi),
            0.17,
            'plucky-bass'
          );
          addTone(
            samples,
            sampleRate,
            (barBeatStart + b + 0.5) * beatSec,
            0.38 * beatSec,
            midiToHz(rootMidi + 12),
            0.11,
            'plucky-bass'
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
          0.17,
          'cello-strings'
        );
      }
    });
  }

  // 3. Lead Melody: Phrase A (beats 0..16) + Phrase B Variation (beats 16..32)
  for (const note of track.melody) {
    addTone(
      samples,
      sampleRate,
      note.step * beatSec,
      note.dur * beatSec + 0.12,
      midiToHz(note.midi),
      note.vel * 0.34,
      note.timbreOverride ?? track.timbre
    );
  }

  const phraseBNotes =
    track.melodyB ??
    track.melody.map((n, idx) => ({
      ...n,
      midi: idx % 4 === 2 ? n.midi + 12 : n.midi,
      vel: Math.min(0.92, n.vel * 1.06),
    }));
  for (const note of phraseBNotes) {
    addTone(
      samples,
      sampleRate,
      (16 + note.step) * beatSec,
      note.dur * beatSec + 0.14,
      midiToHz(note.midi),
      note.vel * 0.36,
      note.timbreOverride ?? track.timbre
    );
  }

  // 3b. Optional subtle tension riser in final 2 bars (Countdown)
  if (track.hasRiser) {
    const riserBeats = 8;
    const riserStartSec = (totalBeats - riserBeats) * beatSec;
    const riserLen = Math.floor(riserBeats * beatSec * sampleRate);
    const startIdx = Math.floor(riserStartSec * sampleRate);
    let phase = 0;
    for (let i = 0; i < riserLen; i += 1) {
      const p = i / Math.max(1, riserLen);
      const freq = 260 + p * p * 820;
      phase += (Math.PI * 2 * freq) / sampleRate;
      const env = Math.pow(p, 1.8) * (1 - Math.max(0, (p - 0.94) / 0.06));
      const idx = (startIdx + i) % totalSamples;
      samples[idx] += Math.sin(phase) * env * 0.11;
    }
  }

  // 3c. Optional sparkling celebratory chimes (Victory Loop)
  if (track.hasChimes) {
    const chimeNotes = [84, 88, 91, 96, 100];
    [0, 16].forEach((offsetBeat) => {
      chimeNotes.forEach((midi, idx) => {
        addTone(
          samples,
          sampleRate,
          (offsetBeat + idx * 0.2) * beatSec,
          1.35 * beatSec,
          midiToHz(midi),
          0.11,
          'chime-bell'
        );
      });
    });
  }

  // 4. Multi-tap studio ambience / reverb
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

  // 5. Gentle 1-pole lowpass smoothing (preserves warmth, eliminates harsh frequencies)
  const cutoffHz = track.lowpassHz ?? 5000;
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / sampleRate;
  const alpha = dt / (rc + dt);
  let prev = samples[0];
  for (let i = 1; i < totalSamples; i += 1) {
    prev = prev + alpha * (samples[i] - prev);
    samples[i] = prev;
  }

  // 6. Soft peak normalization to -1.5 dB for balanced, clear loudness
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
