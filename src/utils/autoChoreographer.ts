import {
  AnimationType,
  Course,
  EmphasisAnimationType,
  ExitAnimationType,
  Slide,
  SlideTransitionType,
} from '../types/course';

export type ChoreographyStyleId =
  | 'modern-corp'
  | 'modern-clean'
  | 'energetic-pop'
  | 'executive-minimal'
  | 'storytelling-cinema';

export const CHOREOGRAPHY_STYLES: {
  id: ChoreographyStyleId;
  label: string;
  badge: string;
  tagline: string;
  description: string;
  defaultTransition: SlideTransitionType;
  entrances: AnimationType[];
}[] = [
  {
    id: 'modern-corp',
    label: 'Modern Korporat',
    badge: 'Rekomendasi',
    tagline: 'Halus & terstruktur untuk pelatihan LMS profesional',
    description: 'Masuk halus & terstruktur untuk modul pelatihan korporat',
    defaultTransition: 'fade',
    entrances: ['fly-top', 'fly-left', 'float', 'zoom', 'fade'],
  },
  {
    id: 'energetic-pop',
    label: 'Energetic Pop',
    badge: 'Dinamis',
    tagline: 'Pantulan ceria untuk kuis, onboarding & gamifikasi',
    description: 'Animasi pop-bounce & pantulan ceria untuk kuis dan onboarding',
    defaultTransition: 'push-left',
    entrances: ['pop-bounce', 'bounce-left', 'elastic-drop', 'rubber-pop', 'zoom'],
  },
  {
    id: 'executive-minimal',
    label: 'Executive Minimal',
    badge: 'Elegan',
    tagline: 'Transisi berwibawa tanpa gangguan visual berlebih',
    description: 'Transisi profesional berwibawa tanpa gangguan visual berlebih',
    defaultTransition: 'morph',
    entrances: ['mask-reveal-up', 'blur-reveal', 'wipe-right', 'float'],
  },
  {
    id: 'storytelling-cinema',
    label: 'Storytelling Cinema',
    badge: 'Sinematik 3D',
    tagline: 'Gerak 3D lembut sinkron dengan narasi suara',
    description: 'Gerak 3D lembut & bertahap sinkron dengan narasi suara',
    defaultTransition: 'cube-spin',
    entrances: ['flip-up', 'glide-diagonal', 'iris-circle', 'blur-reveal', 'fly-bottom'],
  },
];

export function getEffectiveSlideAudioEndSec(slide: Slide): number {
  const audioDur = slide.audio?.durationSeconds ?? 0;
  const trimStart = slide.audio?.trimStart ?? 0;
  const trimEnd = slide.audio?.trimEnd ?? audioDur;
  const effectiveAudio =
    audioDur > 0 ? Math.max(2, (slide.audio?.startTime ?? 0) + Math.max(1, trimEnd - trimStart)) : 0;
  return Math.max(6, effectiveAudio, slide.duration || 10);
}

export function choreographSlideDeterministic(
  slide: Slide,
  options: {
    style?: ChoreographyStyleId;
    syncWithAudio?: boolean;
    applyTransition?: boolean;
  } = {}
): { slide: Slide; animatedCount: number; summary: string } {
  const style =
    CHOREOGRAPHY_STYLES.find((s) => s.id === options.style) ?? CHOREOGRAPHY_STYLES[0];
  const targetDur = options.syncWithAudio
    ? getEffectiveSlideAudioEndSec(slide)
    : Math.max(8, slide.duration || 10);

  let animatedCount = 0;
  const nextLayers = slide.layers.map((layer) => {
    if (layer.kind !== 'base') return layer;
    const count = Math.max(1, layer.elements.length);
    const step = Math.max(0.35, Math.min(1.0, (targetDur * 0.45) / count));
    const ordered = [...layer.elements].sort((a, b) => a.y - b.y || a.x - b.x);
    const indexById = new Map(ordered.map((el, i) => [el.id, i]));

    return {
      ...layer,
      elements: layer.elements.map((el) => {
        const idx = indexById.get(el.id) ?? 0;
        const startTime = Number((idx * step).toFixed(2));
        const duration = Number(Math.max(2, targetDur - startTime).toFixed(2));
        const entrance =
          el.type === 'heading'
            ? style.entrances[0]
            : el.type === 'image' || el.type === 'video'
            ? 'zoom'
            : el.type === 'button'
            ? 'pop-bounce'
            : style.entrances[idx % style.entrances.length];
        const emphasis: EmphasisAnimationType =
          el.type === 'button' || el.type === 'marker' ? 'pulse' : 'none';
        animatedCount++;
        return {
          ...el,
          startTime,
          duration,
          animation: {
            ...el.animation,
            entrance,
            emphasis,
            durationMs: 520,
            delayMs: 0,
          },
        };
      }),
    };
  });

  const updatedSlide: Slide = {
    ...slide,
    duration: Math.ceil(targetDur),
    transition: options.applyTransition ? style.defaultTransition : slide.transition,
    layers: nextLayers,
  };

  return {
    slide: updatedSlide,
    animatedCount,
    summary: `Auto Animasi "${style.label}" diterapkan pada ${animatedCount} objek (${Math.ceil(targetDur)} dtk).`,
  };
}

export function choreographEntireCourse(
  course: Course,
  options: {
    style?: ChoreographyStyleId;
    syncWithAudio?: boolean;
    applyTransition?: boolean;
  } = {}
): { course: Course; slidesUpdated: number; totalAnimated: number } {
  let totalAnimated = 0;
  const slides = course.slides.map((s) => {
    const res = choreographSlideDeterministic(s, options);
    totalAnimated += res.animatedCount;
    return res.slide;
  });
  return {
    course: { ...course, slides, updatedAt: new Date().toISOString() },
    slidesUpdated: slides.length,
    totalAnimated,
  };
}

export function applyAiChoreographyPlan(
  slide: Slide,
  payload: {
    plan: Array<{
      elementId: string;
      startTime?: number;
      duration?: number;
      entrance?: AnimationType;
      emphasis?: EmphasisAnimationType;
      exit?: ExitAnimationType;
      durationMs?: number;
    }>;
    transition?: SlideTransitionType;
    summary?: string;
  }
): { slide: Slide; summary: string } {
  const byId = new Map(payload.plan.map((p) => [p.elementId, p]));
  let maxEnd = slide.duration || 10;

  const layers = slide.layers.map((layer) => ({
    ...layer,
    elements: layer.elements.map((el) => {
      const item = byId.get(el.id);
      if (!item) return el;
      const startTime = Math.max(0, Number(item.startTime ?? el.startTime));
      const duration = Math.max(1.5, Number(item.duration ?? el.duration));
      maxEnd = Math.max(maxEnd, Math.ceil(startTime + duration));
      return {
        ...el,
        startTime,
        duration,
        animation: {
          ...el.animation,
          entrance: item.entrance ?? el.animation.entrance,
          emphasis: item.emphasis ?? el.animation.emphasis,
          exit: item.exit ?? el.animation.exit,
          durationMs: item.durationMs ?? el.animation.durationMs ?? 520,
        },
      };
    }),
  }));

  return {
    slide: {
      ...slide,
      duration: maxEnd,
      transition: payload.transition ?? slide.transition,
      layers,
    },
    summary:
      payload.summary ||
      `AI Sutradara menyusun timeline untuk ${payload.plan.length} objek di slide ${slide.numberLabel}.`,
  };
}
