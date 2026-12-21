export type SoundEffectCategory = 'UI & Klik' | 'Transisi' | 'Feedback Kuis' | 'Notifikasi';

export interface SoundEffectMeta {
  id: string;
  name: string;
  label: string;
  category: SoundEffectCategory;
  freqStart: number;
  freqEnd: number;
  durationMs: number;
  wave: OscillatorType;
}

export const SOUND_EFFECT_CATEGORIES: SoundEffectCategory[] = [
  'UI & Klik',
  'Transisi',
  'Feedback Kuis',
  'Notifikasi',
];

export const SOUND_EFFECT_CATALOG: SoundEffectMeta[] = [
  { id: 'ui-pop-soft', name: 'Pop Halus', label: 'Pop Halus', category: 'UI & Klik', freqStart: 420, freqEnd: 680, durationMs: 110, wave: 'sine' },
  { id: 'ui-click-crisp', name: 'Klik Tegas', label: 'Klik Tegas', category: 'UI & Klik', freqStart: 780, freqEnd: 520, durationMs: 70, wave: 'triangle' },
  { id: 'trans-whoosh', name: 'Whoosh Masuk', label: 'Whoosh Masuk', category: 'Transisi', freqStart: 220, freqEnd: 580, durationMs: 180, wave: 'sine' },
  { id: 'trans-chime', name: 'Chime Lembut', label: 'Chime Lembut', category: 'Transisi', freqStart: 523, freqEnd: 784, durationMs: 240, wave: 'sine' },
  { id: 'quiz-correct', name: 'Jawaban Benar', label: 'Jawaban Benar', category: 'Feedback Kuis', freqStart: 523, freqEnd: 1046, durationMs: 260, wave: 'triangle' },
  { id: 'quiz-incorrect', name: 'Jawaban Salah', label: 'Jawaban Salah', category: 'Feedback Kuis', freqStart: 310, freqEnd: 180, durationMs: 240, wave: 'sawtooth' },
  { id: 'notif-bell', name: 'Bel Info', label: 'Bel Info', category: 'Notifikasi', freqStart: 880, freqEnd: 1174, durationMs: 200, wave: 'sine' },
];

export function getSoundEffectMeta(sfxId?: string): SoundEffectMeta | undefined {
  return SOUND_EFFECT_CATALOG.find((s) => s.id === sfxId);
}

let sharedAudioCtx: AudioContext | null = null;

export function playSoundEffect(sfxId?: string, volume = 0.6): void {
  if (!sfxId || typeof window === 'undefined') return;
  const meta = getSoundEffectMeta(sfxId);
  if (!meta) return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = meta.wave;
    osc.frequency.setValueAtTime(meta.freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, meta.freqEnd),
      now + meta.durationMs / 1000
    );
    const v = Math.max(0.02, Math.min(0.6, volume * 0.3));
    gain.gain.setValueAtTime(v, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + meta.durationMs / 1000);
    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + meta.durationMs / 1000 + 0.02);
  } catch {
    // Ignore autoplay restriction errors
  }
}
