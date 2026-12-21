export type SoundEffectCategory =
  | 'Transisi & Gerak'
  | 'UI & Interaksi'
  | 'Dramatis & Dampak'
  | 'Notifikasi & Reward'
  | 'Efek Khusus';

export type SoundEffectId =
  | 'soft-whoosh'
  | 'bubble-pop'
  | 'tactile-click'
  | 'cinematic-riser'
  | 'crisp-chime'
  | 'camera-shutter'
  | 'paper-flip'
  | 'digital-glitch'
  | 'punchy-thud'
  | 'record-scratch'
  | 'soft-glass-tap';

export interface SoundEffectMeta {
  id: SoundEffectId;
  order: number;
  name: string;
  label: string;
  category: SoundEffectCategory;
  durationSec: number;
  durationMs: number;
  durationRangeLabel: string;
  description: string;
  bestFor: string;
  accentColor: string;
}

export const SOUND_EFFECT_CATEGORIES: SoundEffectCategory[] = [
  'Transisi & Gerak',
  'UI & Interaksi',
  'Dramatis & Dampak',
  'Notifikasi & Reward',
  'Efek Khusus',
];

export const SOUND_EFFECT_CATALOG: SoundEffectMeta[] = [
  {
    id: 'soft-whoosh',
    order: 1,
    name: 'Soft Whoosh / Air Swoosh',
    label: 'Soft Whoosh',
    category: 'Transisi & Gerak',
    durationSec: 0.5,
    durationMs: 500,
    durationRangeLabel: '0.5s',
    description: 'Hembusan angin halus bergerak cepat kiri ke kanan dengan fade-in & fade-out bersih.',
    bestFor: 'Objek masuk, swipe slide, perpindahan panel',
    accentColor: '#0284C7',
  },
  {
    id: 'bubble-pop',
    order: 2,
    name: 'Bubble Pop / Plop',
    label: 'Bubble Pop',
    category: 'UI & Interaksi',
    durationSec: 0.2,
    durationMs: 200,
    durationRangeLabel: '0.2s',
    description: 'Gelembung pecah empuk, bulat, ceria dengan kenaikan nada cepat tanpa gema berlebih.',
    bestFor: 'Tooltip, badge, ikon pop-up, hotspot',
    accentColor: '#0EA5E9',
  },
  {
    id: 'tactile-click',
    order: 3,
    name: 'Tactile Mechanical Click',
    label: 'Mechanical Click',
    category: 'UI & Interaksi',
    durationSec: 0.08,
    durationMs: 80,
    durationRangeLabel: '0.08s',
    description: 'Klik tombol mekanikal kayu/plastik premium yang renyah, solid, dan berhenti bersih.',
    bestFor: 'Tombol utama, sakelar, pilihan jawaban',
    accentColor: '#475569',
  },
  {
    id: 'cinematic-riser',
    order: 4,
    name: 'Cinematic Riser & Sub-Drop',
    label: 'Cinematic Riser',
    category: 'Dramatis & Dampak',
    durationSec: 1.7,
    durationMs: 1700,
    durationRangeLabel: '1.7s',
    description: 'Sapuan synth menanjak cepat diakhiri dentuman bass dalam (sub-drop) empuk & berwibawa.',
    bestFor: 'Reveal poin penting, opening bab, klimaks',
    accentColor: '#7C3AED',
  },
  {
    id: 'crisp-chime',
    order: 5,
    name: 'Crisp Chime / Sparkle Ding',
    label: 'Crisp Chime',
    category: 'Notifikasi & Reward',
    durationSec: 0.8,
    durationMs: 800,
    durationRangeLabel: '0.8s',
    description: 'Lonceng kristal cerah 2 nada mayor naik cepat dengan ekor kilauan shimmer lembut.',
    bestFor: 'Jawaban benar, skor naik, pesan sukses',
    accentColor: '#059669',
  },
  {
    id: 'camera-shutter',
    order: 6,
    name: 'Camera Shutter / Flash',
    label: 'Camera Shutter',
    category: 'Efek Khusus',
    durationSec: 0.25,
    durationMs: 250,
    durationRangeLabel: '0.25s',
    description: 'Jepretan mekanis kamera DSLR tajam & realistis dengan aksen flash elektronik halus.',
    bestFor: 'Foto/Polaroid muncul, highlight visual',
    accentColor: '#0F172A',
  },
  {
    id: 'paper-flip',
    order: 7,
    name: 'Paper Rip / Page Flip',
    label: 'Page Flip',
    category: 'Transisi & Gerak',
    durationSec: 0.4,
    durationMs: 400,
    durationRangeLabel: '0.4s',
    description: 'Balik halaman buku tebal / sobekan kertas close-mic yang natural, renyah, tanpa noise.',
    bestFor: 'Transisi bacaan, kartu materi, dokumen',
    accentColor: '#D97706',
  },
  {
    id: 'digital-glitch',
    order: 8,
    name: 'Digital Glitch / Zap',
    label: 'Digital Glitch',
    category: 'Efek Khusus',
    durationSec: 0.25,
    durationMs: 250,
    durationRangeLabel: '0.25s',
    description: 'Statis elektronik halus & perpindahan frekuensi cepat yang futuristik tanpa melengking.',
    bestFor: 'Efek glitch, topik teknologi, cyber alert',
    accentColor: '#06B6D4',
  },
  {
    id: 'punchy-thud',
    order: 9,
    name: 'Punchy Bass Thud (Impact)',
    label: 'Bass Thud',
    category: 'Dramatis & Dampak',
    durationSec: 0.4,
    durationMs: 400,
    durationRangeLabel: '0.4s',
    description: 'Hentakan bass rendah padat, bulat, dan bertenaga tanpa suara ledakan berisik.',
    bestFor: 'Judul besar jatuh, penekanan angka/data',
    accentColor: '#E11D48',
  },
  {
    id: 'record-scratch',
    order: 10,
    name: 'Record Scratch / Tape Stop',
    label: 'Record Scratch',
    category: 'Efek Khusus',
    durationSec: 0.5,
    durationMs: 500,
    durationRangeLabel: '0.5s',
    description: 'Tarikan piringan hitam & tape stop turun nada cepat yang tajam untuk jeda / plot twist.',
    bestFor: 'Jeda komedi, miskonsepsi, jawaban salah',
    accentColor: '#EA580C',
  },
  {
    id: 'soft-glass-tap',
    order: 11,
    name: 'Soft Glass Tap / UI Pluck',
    label: 'Glass Tap',
    category: 'UI & Interaksi',
    durationSec: 0.15,
    durationMs: 150,
    durationRangeLabel: '0.15s',
    description: 'Ketukan kaca lembut / petikan marimba super pendek yang jernih, hangat, & responsif.',
    bestFor: 'Klik tombol berulang, tab, navigasi halus',
    accentColor: '#6366F1',
  },
];

const LEGACY_SFX_ALIASES: Record<string, SoundEffectId> = {
  'ui-pop-soft': 'bubble-pop',
  'ui-click-crisp': 'tactile-click',
  'trans-whoosh': 'soft-whoosh',
  'trans-chime': 'crisp-chime',
  'quiz-correct': 'crisp-chime',
  'quiz-incorrect': 'record-scratch',
  'notif-bell': 'soft-glass-tap',
};

export function resolveSoundEffectId(sfxId?: string): SoundEffectId | undefined {
  if (!sfxId) return undefined;
  const direct = SOUND_EFFECT_CATALOG.find((s) => s.id === sfxId);
  if (direct) return direct.id;
  return LEGACY_SFX_ALIASES[sfxId];
}

export function getSoundEffectMeta(sfxId?: string): SoundEffectMeta | undefined {
  const resolved = resolveSoundEffectId(sfxId);
  if (!resolved) return undefined;
  return SOUND_EFFECT_CATALOG.find((s) => s.id === resolved);
}

// Deterministic fast PRNG for reproducible studio-clean noise synthesis
function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return (state / 0xffffffff) * 2 - 1;
  };
}

function softClip(x: number): number {
  return Math.tanh(x * 1.15) / Math.tanh(1.15);
}

/**
 * Pure deterministic stereo PCM synthesizer for all 11 studio SFX & micro-audio presets.
 * Produces clean, normalized stereo float buffers ready for Web Audio API or WAV encoding.
 */
export function synthesizeSoundEffectStereoPcm(
  rawSfxId: string,
  sampleRate = 22050
): { left: Float32Array<ArrayBuffer>; right: Float32Array<ArrayBuffer>; sampleRate: number } {
  const sfxId = resolveSoundEffectId(rawSfxId) ?? 'soft-glass-tap';
  const meta = getSoundEffectMeta(sfxId) ?? SOUND_EFFECT_CATALOG[10];
  const length = Math.max(256, Math.round(meta.durationSec * sampleRate));
  const left = new Float32Array(new ArrayBuffer(length * 4));
  const right = new Float32Array(new ArrayBuffer(length * 4));

  if (sfxId === 'soft-whoosh') {
    // 1. Soft Whoosh / Air Swoosh (0.5s): L->R stereo sweep, silky dual-bandpass air, smooth fade-in/out
    const rand = createPrng(101);
    let lp1 = 0;
    let lp2 = 0;
    let hp = 0;
    let prevNoise = 0;
    let phase = 0;
    for (let i = 0; i < length; i++) {
      const p = i / (length - 1);
      const env = Math.pow(Math.sin(Math.PI * p), 1.55);
      const noise = rand();
      // High-pass remove DC/rumble
      hp = 0.92 * (hp + noise - prevNoise);
      prevNoise = noise;
      // Smoothly sweeping center frequency (320Hz -> 1750Hz -> 460Hz)
      const fc = 320 + 1430 * Math.pow(Math.sin(Math.PI * p), 1.35);
      const alpha = Math.min(0.68, (2 * Math.PI * fc) / (sampleRate + 2 * Math.PI * fc));
      lp1 += alpha * (hp - lp1);
      lp2 += alpha * 0.72 * (lp1 - lp2);
      const airBand = lp1 - lp2 * 0.65;
      // Subtle airy tonal shimmer underneath
      phase += (2 * Math.PI * (240 + 340 * Math.sin(Math.PI * p))) / sampleRate;
      const body = Math.sin(phase) * 0.06;
      const sample = (airBand * 1.9 + body) * env;
      // Smooth stereo pan from Left (-0.85) to Right (+0.85)
      const panAngle = ((p * 1.7 - 0.85) * 0.5 + 0.5) * (Math.PI / 2);
      left[i] = sample * Math.cos(panAngle);
      right[i] = sample * Math.sin(panAngle);
    }
  } else if (sfxId === 'bubble-pop') {
    // 2. Bubble Pop / Plop (0.20s): warm round pop with fast upward pitch bend, crisp & dry
    let phase = 0;
    let phase2 = 0;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const p = i / (length - 1);
      const attack = Math.min(1, t / 0.005);
      const env = attack * Math.exp(-t * 21) * (1 - Math.pow(p, 5));
      // Fast upward bubble pitch bend: 210Hz -> 820Hz
      const freq = 210 + 610 * (1 - Math.exp(-t * 28));
      phase += (2 * Math.PI * freq) / sampleRate;
      phase2 += (2 * Math.PI * freq * 2.02) / sampleRate;
      const pop = Math.sin(phase) * 0.88 + Math.sin(phase2) * 0.16 * Math.exp(-t * 38);
      const s = pop * env;
      left[i] = s * 0.96;
      right[i] = s * 0.96;
    }
  } else if (sfxId === 'tactile-click') {
    // 3. Tactile Mechanical Click (0.08s): solid wood/premium keycap click, non-tinny, clean stop
    const rand = createPrng(303);
    let lp = 0;
    let pBody = 0;
    let pSnap = 0;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const p = i / (length - 1);
      // Warm solid low-mid thock (480Hz->220Hz) + woody body (1140Hz) + clean plastic snap (2400Hz)
      const fBody = 240 + 260 * Math.exp(-t * 140);
      pBody += (2 * Math.PI * fBody) / sampleRate;
      pSnap += (2 * Math.PI * 1180) / sampleRate;
      const n = rand();
      lp += 0.34 * (n - lp); // smooth non-harsh transient
      const transient = lp * Math.exp(-t * 220) * 1.15;
      const thock = Math.sin(pBody) * Math.exp(-t * 68) * 0.65;
      const wood = Math.sin(pSnap) * Math.exp(-t * 115) * 0.42;
      const tailCut = p > 0.82 ? Math.max(0, (1 - p) / 0.18) : 1;
      const s = (transient + thock + wood) * tailCut;
      left[i] = s;
      right[i] = s * 0.98;
    }
  } else if (sfxId === 'cinematic-riser') {
    // 4. Cinematic Riser & Sub-Drop (1.70s): 1.18s smooth rising modern synth + air, then deep clean sub-drop
    const rand = createPrng(404);
    const dropStart = 1.22;
    let ph1 = 0;
    let ph2 = 0;
    let ph3 = 0;
    let subPh = 0;
    let punchPh = 0;
    let lpL = 0;
    let lpR = 0;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      let sL = 0;
      let sR = 0;

      if (t < 1.20) {
        const rp = t / 1.20;
        const riseEnv = Math.pow(rp, 1.85) * Math.min(1, t / 0.08);
        const cutEnv = t > 1.16 ? Math.max(0, (1.20 - t) / 0.04) : 1;
        // Rising modern detuned synth sweep
        const baseFreq = 98 * Math.pow(3.8, Math.pow(rp, 1.55));
        ph1 += (2 * Math.PI * baseFreq) / sampleRate;
        ph2 += (2 * Math.PI * baseFreq * 1.007) / sampleRate;
        ph3 += (2 * Math.PI * baseFreq * 1.498) / sampleRate;
        const synthL = (Math.sin(ph1) * 0.55 + Math.sin(ph2) * 0.35 + Math.sin(ph3) * 0.25) * 0.6;
        const synthR = (Math.sin(ph1) * 0.35 + Math.sin(ph2) * 0.55 + Math.sin(ph3) * 0.25) * 0.6;

        // Filtered air sweep
        const alpha = Math.min(0.55, 0.04 + rp * 0.42);
        lpL += alpha * (rand() - lpL);
        lpR += alpha * (rand() - lpR);
        sL += (synthL + lpL * 0.52) * riseEnv * cutEnv;
        sR += (synthR + lpR * 0.52) * riseEnv * cutEnv;
      }

      if (t >= dropStart) {
        const dt = t - dropStart;
        const attack = Math.min(1, dt / 0.008);
        const subEnv = attack * Math.exp(-dt * 4.8);
        const tailFade = t > 1.6 ? Math.max(0, (1.7 - t) / 0.1) : 1;
        // Deep authoritative sub-drop (92Hz -> 34Hz)
        const subFreq = 34 + 58 * Math.exp(-dt * 8.5);
        subPh += (2 * Math.PI * subFreq) / sampleRate;
        const punchFreq = 65 + 145 * Math.exp(-dt * 42);
        punchPh += (2 * Math.PI * punchFreq) / sampleRate;
        const sub = Math.sin(subPh) * 0.92 + Math.sin(punchPh) * 0.34 * Math.exp(-dt * 24);
        sL += sub * subEnv * tailFade;
        sR += sub * subEnv * tailFade;
      }

      left[i] = softClip(sL);
      right[i] = softClip(sR);
    }
  } else if (sfxId === 'crisp-chime') {
    // 5. Crisp Chime / Sparkle Ding (0.80s): 2 ascending major crystal bell notes + stereo shimmer tail
    const notes = [
      { start: 0.0, freq: 1046.5, amp: 0.56, pan: -0.22 }, // C6
      { start: 0.09, freq: 1318.51, amp: 0.64, pan: 0.22 }, // E6 (major 3rd up)
      { start: 0.18, freq: 1567.98, amp: 0.34, pan: 0.0 }, // G6 sparkle harmonic
    ];
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const tailFade = t > 0.7 ? Math.max(0, (0.8 - t) / 0.1) : 1;
      let sL = 0;
      let sR = 0;
      for (const n of notes) {
        if (t < n.start) continue;
        const dt = t - n.start;
        const env = Math.min(1, dt / 0.004) * Math.exp(-dt * 5.2);
        const shimmerEnv = Math.min(1, dt / 0.02) * Math.exp(-dt * 3.6);
        // Bell fundamental + crystal overtones
        const bell =
          Math.sin(2 * Math.PI * n.freq * dt) * 0.72 +
          Math.sin(2 * Math.PI * n.freq * 2.0 * dt) * 0.22 * Math.exp(-dt * 7.5) +
          Math.sin(2 * Math.PI * n.freq * 3.01 * dt) * 0.1 * Math.exp(-dt * 11);
        const shimmer = Math.sin(2 * Math.PI * n.freq * 2.005 * dt + 0.6) * 0.08 * shimmerEnv;
        const val = (bell * env + shimmer) * n.amp;
        const panL = Math.cos(((n.pan + 1) * Math.PI) / 4);
        const panR = Math.sin(((n.pan + 1) * Math.PI) / 4);
        sL += val * panL;
        sR += val * panR;
      }
      left[i] = sL * tailFade;
      right[i] = sR * tailFade;
    }
    // Gentle stereo multi-tap shimmer diffusion
    const tap1 = Math.round(0.037 * sampleRate);
    const tap2 = Math.round(0.061 * sampleRate);
    for (let i = tap2; i < length; i++) {
      left[i] = left[i] + right[i - tap1] * 0.22 + left[i - tap2] * 0.12;
      right[i] = right[i] + left[i - tap1] * 0.22 + right[i - tap2] * 0.12;
    }
  } else if (sfxId === 'camera-shutter') {
    // 6. Camera Shutter / Flash (0.25s): DSLR dual-curtain mechanical snap + subtle electronic flash accent
    const rand = createPrng(606);
    let hp = 0;
    let prev = 0;
    let lp = 0;
    let flashPh = 0;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const n = rand();
      hp = 0.84 * (hp + n - prev);
      prev = n;
      lp += 0.52 * (hp - lp);

      // Shutter curtain 1 (mirror flip + open at 0ms)
      const c1 = Math.exp(-t * 175) * (lp * 1.45 + Math.sin(2 * Math.PI * 390 * t) * 0.55);
      // Shutter curtain 2 (close at 46ms)
      let c2 = 0;
      if (t >= 0.046) {
        const dt2 = t - 0.046;
        c2 = Math.exp(-dt2 * 145) * (lp * 1.25 + Math.sin(2 * Math.PI * 520 * dt2) * 0.45);
      }
      // Subtle electronic flash capacitor accent (0.06s -> 0.24s)
      let flash = 0;
      if (t >= 0.055) {
        const ft = t - 0.055;
        const fEnv = Math.min(1, ft / 0.015) * Math.exp(-ft * 16) * (t > 0.22 ? (0.25 - t) / 0.03 : 1);
        const fFreq = 1650 + 1150 * (ft / 0.195);
        flashPh += (2 * Math.PI * fFreq) / sampleRate;
        flash = Math.sin(flashPh) * 0.11 * fEnv;
      }
      const s = c1 + c2 + flash;
      left[i] = s;
      right[i] = s * 0.96 + c2 * 0.06;
    }
  } else if (sfxId === 'paper-flip') {
    // 7. Paper Rip / Page Flip (0.40s): close-mic natural crisp thick page turn
    const rand = createPrng(707);
    let lp1 = 0;
    let lp2 = 0;
    let hp = 0;
    let prev = 0;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const p = i / (length - 1);
      const n = rand();
      hp = 0.88 * (hp + n - prev);
      prev = n;

      // Three organic micro-bursts: lift (0.03s), crisp sweep arc (0.14s), settle flap (0.29s)
      const eLift = Math.exp(-Math.pow((t - 0.035) / 0.022, 2)) * 0.55;
      const eArc = Math.exp(-Math.pow((t - 0.145) / 0.068, 2)) * 1.0;
      const eSettle = Math.exp(-Math.pow((t - 0.295) / 0.042, 2)) * 0.62;
      const env = (eLift + eArc + eSettle) * Math.min(1, t / 0.006) * (p > 0.9 ? (1 - p) / 0.1 : 1);

      // Paper formant sweep
      const a1 = Math.min(0.62, 0.22 + 0.34 * Math.sin(Math.PI * p));
      lp1 += a1 * (hp - lp1);
      lp2 += 0.12 * (lp1 - lp2);
      const crispPaper = lp1 - lp2 * 0.72;
      // Soft low paper flap thump on settle
      const flap = Math.sin(2 * Math.PI * 195 * t) * Math.exp(-Math.pow((t - 0.28) / 0.028, 2)) * 0.18;
      const val = (crispPaper * 1.85 + flap) * env;
      // Subtle stereo movement across page turn
      const panAngle = ((p * 0.7 - 0.35) * 0.5 + 0.5) * (Math.PI / 2);
      left[i] = val * Math.cos(panAngle);
      right[i] = val * Math.sin(panAngle);
    }
  } else if (sfxId === 'digital-glitch') {
    // 8. Digital Glitch / Zap (0.25s): futuristic micro-static + stepped FM freq hops, softened non-piercing
    const rand = createPrng(808);
    const segFreqs = [420, 960, 560, 1240, 340, 820, 620];
    let phase = 0;
    let modPh = 0;
    let lpL = 0;
    let lpR = 0;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const p = i / (length - 1);
      const segIdx = Math.min(segFreqs.length - 1, Math.floor(p * segFreqs.length));
      const segLocal = (p * segFreqs.length) % 1;
      const freq = segFreqs[segIdx] * (1 + 0.12 * Math.sin(segLocal * Math.PI));
      modPh += (2 * Math.PI * (freq * 1.5)) / sampleRate;
      phase += (2 * Math.PI * (freq + Math.sin(modPh) * 140)) / sampleRate;
      // Gentle stepped quantization & micro-gate
      const gate = segIdx === 3 && segLocal > 0.65 ? 0.18 : 1;
      const synth = Math.round(Math.sin(phase) * 6) / 6;
      const staticBurst = rand() * (segIdx % 2 === 0 ? 0.34 : 0.14);
      const env = Math.min(1, t / 0.004) * (1 - Math.pow(p, 2.2)) * gate;
      const rawL = (synth * 0.68 + staticBurst) * env;
      const rawR = (synth * 0.64 - staticBurst * 0.85) * env;
      // Warm 3.6kHz low-pass so never piercing
      lpL += 0.45 * (rawL - lpL);
      lpR += 0.45 * (rawR - lpR);
      left[i] = lpL;
      right[i] = lpR;
    }
  } else if (sfxId === 'punchy-thud') {
    // 9. Punchy Bass Thud / Impact (0.40s): solid, round, tight low-end impact, zero harsh explosion
    const rand = createPrng(909);
    let subPh = 0;
    let bodyPh = 0;
    let lpNoise = 0;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const tailFade = t > 0.34 ? Math.max(0, (0.4 - t) / 0.06) : 1;
      const attack = Math.min(1, t / 0.004);
      const subEnv = attack * Math.exp(-t * 9.5);
      const bodyEnv = attack * Math.exp(-t * 32);
      const subFreq = 44 + 108 * Math.exp(-t * 22);
      const bodyFreq = 85 + 190 * Math.exp(-t * 55);
      subPh += (2 * Math.PI * subFreq) / sampleRate;
      bodyPh += (2 * Math.PI * bodyFreq) / sampleRate;
      // Very warm sub-only thump transient
      lpNoise += 0.08 * (rand() - lpNoise);
      const val =
        (Math.sin(subPh) * 0.88 * subEnv +
          Math.sin(bodyPh) * 0.44 * bodyEnv +
          lpNoise * 0.48 * Math.exp(-t * 42)) *
        tailFade;
      const s = softClip(val * 1.15);
      left[i] = s;
      right[i] = s;
    }
  } else if (sfxId === 'record-scratch') {
    // 10. Record Scratch / Tape Stop (0.50s): sharp vinyl scratch chirp + rapid downward tape-stop pitch dive
    const rand = createPrng(1010);
    let ph1 = 0;
    let ph2 = 0;
    let ph3 = 0;
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const p = i / (length - 1);
      let s = 0;

      if (t < 0.165) {
        // Sharp vinyl back-and-forth scratch chirp
        const sp = t / 0.165;
        const speedCurve = Math.sin(sp * Math.PI * 2.5);
        const scratchFreq = 360 + Math.abs(speedCurve) * 920;
        ph1 += (2 * Math.PI * scratchFreq) / sampleRate;
        ph2 += (2 * Math.PI * scratchFreq * 1.52) / sampleRate;
        const env = Math.min(1, t / 0.005) * (0.45 + 0.55 * Math.abs(speedCurve));
        const grit = rand() * 0.16;
        s = (Math.sin(ph1) * 0.6 + Math.sin(ph2) * 0.34 + grit) * env;
      } else {
        // Tape stop: rich chord diving rapidly down to a crisp halt
        const dp = (t - 0.165) / (0.5 - 0.165);
        const speed = Math.max(0.03, Math.pow(1 - dp, 1.85));
        const f1 = 440 * speed;
        const f2 = 554.37 * speed;
        const f3 = 659.25 * speed;
        ph1 += (2 * Math.PI * f1) / sampleRate;
        ph2 += (2 * Math.PI * f2) / sampleRate;
        ph3 += (2 * Math.PI * f3) / sampleRate;
        const env = (1 - Math.pow(dp, 2.4)) * (p > 0.92 ? (1 - p) / 0.08 : 1);
        const vinylHiss = rand() * 0.05 * speed;
        s = (Math.sin(ph1) * 0.45 + Math.sin(ph2) * 0.32 + Math.sin(ph3) * 0.25 + vinylHiss) * env;
      }
      lp += 0.56 * (s - lp);
      left[i] = softClip(lp * 1.15);
      right[i] = softClip(lp * 1.12);
    }
  } else {
    // 11. Soft Glass Tap / UI Pluck (0.15s): gentle glass tap / short warm marimba pluck
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const p = i / (length - 1);
      const attack = Math.min(1, t / 0.0025);
      const env = attack * Math.exp(-t * 28) * (p > 0.85 ? (1 - p) / 0.15 : 1);
      const fundamental = Math.sin(2 * Math.PI * 880 * t) * 0.72;
      const warmSub = Math.sin(2 * Math.PI * 440 * t) * 0.22 * Math.exp(-t * 18);
      const marimbaOvertone = Math.sin(2 * Math.PI * 2420 * t) * 0.18 * Math.exp(-t * 62);
      const val = (fundamental + warmSub + marimbaOvertone) * env;
      left[i] = val;
      right[i] = val * 0.97;
    }
  }

  // Peak normalize safely to ~0.88 so all 11 SFX have balanced, clean headroom without clipping
  let peak = 0;
  for (let i = 0; i < length; i++) {
    const a = Math.abs(left[i]);
    const b = Math.abs(right[i]);
    if (a > peak) peak = a;
    if (b > peak) peak = b;
  }
  if (peak > 0.001) {
    const gain = 0.88 / peak;
    for (let i = 0; i < length; i++) {
      left[i] = Math.max(-1, Math.min(1, left[i] * gain));
      right[i] = Math.max(-1, Math.min(1, right[i] * gain));
    }
  }

  return { left, right, sampleRate };
}

function encodeStereoPcmToWavBase64(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number
): string {
  const numChannels = 2;
  const bitsPerSample = 16;
  const numSamples = left.length;
  const dataSize = numSamples * numChannels * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true);
  view.setUint16(32, numChannels * (bitsPerSample / 8), true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const sL = Math.max(-1, Math.min(1, left[i]));
    const sR = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(offset, sL < 0 ? sL * 0x8000 : sL * 0x7fff, true);
    offset += 2;
    view.setInt16(offset, sR < 0 ? sR * 0x8000 : sR * 0x7fff, true);
    offset += 2;
  }

  const bytes = new Uint8Array(buffer);
  if (typeof Buffer !== 'undefined' && typeof btoa === 'undefined') {
    return `data:audio/wav;base64,${Buffer.from(bytes).toString('base64')}`;
  }
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

const wavDataUrlCache = new Map<SoundEffectId, string>();

/**
 * Returns a cached offline stereo WAV data URL for any of the 11 SFX presets.
 * Used by Preview, SCORM/HTML5 export, and MP4 export.
 */
export function getSoundEffectWavDataUrl(rawSfxId: string): string {
  const resolved = resolveSoundEffectId(rawSfxId) ?? 'soft-glass-tap';
  const cached = wavDataUrlCache.get(resolved);
  if (cached) return cached;
  const { left, right, sampleRate } = synthesizeSoundEffectStereoPcm(resolved, 22050);
  const url = encodeStereoPcmToWavBase64(left, right, sampleRate);
  wavDataUrlCache.set(resolved, url);
  return url;
}

let sharedAudioCtx: AudioContext | null = null;
const audioBufferCache = new Map<SoundEffectId, AudioBuffer>();

/**
 * Plays any of the 11 studio SFX immediately with ultra-low latency via Web Audio API.
 */
export function playSoundEffect(sfxId?: string, volume = 0.75): void {
  if (!sfxId || typeof window === 'undefined') return;
  const resolved = resolveSoundEffectId(sfxId);
  if (!resolved) return;

  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
      if (sharedAudioCtx.state === 'suspended') {
        void sharedAudioCtx.resume();
      }
      let buf = audioBufferCache.get(resolved);
      if (!buf) {
        const { left, right, sampleRate } = synthesizeSoundEffectStereoPcm(resolved, 22050);
        buf = sharedAudioCtx.createBuffer(2, left.length, sampleRate);
        buf.copyToChannel(left, 0);
        buf.copyToChannel(right, 1);
        audioBufferCache.set(resolved, buf);
      }
      const source = sharedAudioCtx.createBufferSource();
      const gain = sharedAudioCtx.createGain();
      source.buffer = buf;
      const safeVol = Math.max(0.05, Math.min(1, Number.isFinite(volume) ? volume : 0.75));
      gain.gain.setValueAtTime(safeVol * 0.85, sharedAudioCtx.currentTime);
      source.connect(gain);
      gain.connect(sharedAudioCtx.destination);
      source.start(0);
      return;
    }
  } catch {
    // Fallback to HTMLAudioElement below
  }

  try {
    const url = getSoundEffectWavDataUrl(resolved);
    const audio = new Audio(url);
    audio.volume = Math.max(0.05, Math.min(1, Number.isFinite(volume) ? volume : 0.75));
    void audio.play().catch(() => {});
  } catch {
    // Ignore autoplay restriction errors
  }
}

/**
 * Collects all SFX WAV data URLs referenced by a course (objects, triggers, manual timeline cues)
 * so SCORM/HTML5 exports embed only what's actually used (zero bloat).
 */
export function collectUsedSoundEffectWavMap(course: {
  slides: Array<{
    sfxCues?: Array<{ sfxId: string }>;
    triggers?: Array<{ action: string; targetId?: string; sfxId?: string }>;
    layers: Array<{
      sfxCues?: Array<{ sfxId: string }>;
      elements: Array<{ soundEffect?: { sfxId?: string } }>;
    }>;
  }>;
}): Record<string, string> {
  const usedIds = new Set<SoundEffectId>();
  const add = (raw?: string) => {
    const id = resolveSoundEffectId(raw);
    if (id) usedIds.add(id);
  };

  for (const slide of course.slides) {
    for (const cue of slide.sfxCues ?? []) add(cue.sfxId);
    for (const trg of slide.triggers ?? []) {
      if (trg.action === 'play-sfx') add(trg.targetId || trg.sfxId);
      if (trg.sfxId) add(trg.sfxId);
    }
    for (const layer of slide.layers) {
      for (const cue of layer.sfxCues ?? []) add(cue.sfxId);
      for (const el of layer.elements) {
        if (el.soundEffect?.sfxId) add(el.soundEffect.sfxId);
      }
    }
  }

  const map: Record<string, string> = {};
  for (const id of usedIds) {
    map[id] = getSoundEffectWavDataUrl(id);
  }
  return map;
}
