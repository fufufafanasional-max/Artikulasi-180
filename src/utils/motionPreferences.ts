import {
  AnimationType,
  EmphasisAnimationType,
  SlideTransitionType,
} from '../types/course';

export type MotionKind = 'transition' | 'entrance' | 'emphasis';

export interface MotionPreferencesState {
  transitionCounts: Record<string, number>;
  entranceCounts: Record<string, number>;
  emphasisCounts: Record<string, number>;
  favoriteTransitions: string[];
  favoriteEntrances: string[];
  favoriteEmphases: string[];
}

export const MOTION_PREFS_STORAGE_KEY = 'artikulasi360_motion_prefs_v1';

export const DEFAULT_RECOMMENDED_TRANSITIONS: SlideTransitionType[] = [
  'morph',
  'parallax-slide',
  'whip-pan',
  'curtain-split',
  'canvas-zoom',
  'kinetic-type-wipe',
  'cube-spin',
  'prism-fold',
];

export const DEFAULT_RECOMMENDED_ENTRANCES: AnimationType[] = [
  'mask-reveal-up',
  'typewriter-cursor',
  'focus-expand',
  'ken-burns',
  'spring-up',
  'trim-paths',
  'gravity-prism',
  'fade',
];

export const DEFAULT_RECOMMENDED_EMPHASES: EmphasisAnimationType[] = [
  'float-loop',
  'shimmer',
  'breathing-glow',
  'sway',
  'hand-drawn-boil',
  'aggressive-rumble',
];

export function createEmptyMotionPreferences(): MotionPreferencesState {
  return {
    transitionCounts: {},
    entranceCounts: {},
    emphasisCounts: {},
    favoriteTransitions: [],
    favoriteEntrances: [],
    favoriteEmphases: [],
  };
}

function sanitizeCountMap(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const n = Number(v);
    if (typeof k === 'string' && k && Number.isFinite(n) && n > 0) {
      out[k] = Math.min(99999, Math.floor(n));
    }
  }
  return out;
}

function sanitizeStringList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item && item !== 'none' && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

export function loadMotionPreferences(
  storage?: Pick<Storage, 'getItem'> | null
): MotionPreferencesState {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return createEmptyMotionPreferences();
    const raw = store.getItem(MOTION_PREFS_STORAGE_KEY);
    if (!raw) return createEmptyMotionPreferences();
    const parsed = JSON.parse(raw) as Partial<MotionPreferencesState>;
    return {
      transitionCounts: sanitizeCountMap(parsed.transitionCounts),
      entranceCounts: sanitizeCountMap(parsed.entranceCounts),
      emphasisCounts: sanitizeCountMap(parsed.emphasisCounts),
      favoriteTransitions: sanitizeStringList(parsed.favoriteTransitions),
      favoriteEntrances: sanitizeStringList(parsed.favoriteEntrances),
      favoriteEmphases: sanitizeStringList(parsed.favoriteEmphases),
    };
  } catch {
    return createEmptyMotionPreferences();
  }
}

export function saveMotionPreferences(
  prefs: MotionPreferencesState,
  storage?: Pick<Storage, 'setItem'> | null
): void {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return;
    store.setItem(MOTION_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function recordMotionUsage(
  prefs: MotionPreferencesState,
  kind: MotionKind,
  id: string
): MotionPreferencesState {
  if (!id || id === 'none') return prefs;
  if (kind === 'transition') {
    return {
      ...prefs,
      transitionCounts: {
        ...prefs.transitionCounts,
        [id]: (prefs.transitionCounts[id] ?? 0) + 1,
      },
    };
  }
  if (kind === 'entrance') {
    return {
      ...prefs,
      entranceCounts: {
        ...prefs.entranceCounts,
        [id]: (prefs.entranceCounts[id] ?? 0) + 1,
      },
    };
  }
  return {
    ...prefs,
    emphasisCounts: {
      ...prefs.emphasisCounts,
      [id]: (prefs.emphasisCounts[id] ?? 0) + 1,
    },
  };
}

export function toggleMotionFavorite(
  prefs: MotionPreferencesState,
  kind: MotionKind,
  id: string
): MotionPreferencesState {
  if (!id || id === 'none') return prefs;
  const toggleList = (list: string[]) =>
    list.includes(id) ? list.filter((x) => x !== id) : [id, ...list];

  if (kind === 'transition') {
    return { ...prefs, favoriteTransitions: toggleList(prefs.favoriteTransitions) };
  }
  if (kind === 'entrance') {
    return { ...prefs, favoriteEntrances: toggleList(prefs.favoriteEntrances) };
  }
  return { ...prefs, favoriteEmphases: toggleList(prefs.favoriteEmphases) };
}

export function isMotionFavorite(
  prefs: MotionPreferencesState,
  kind: MotionKind,
  id: string
): boolean {
  if (kind === 'transition') return prefs.favoriteTransitions.includes(id);
  if (kind === 'entrance') return prefs.favoriteEntrances.includes(id);
  return prefs.favoriteEmphases.includes(id);
}

export function getMotionUsageCount(
  prefs: MotionPreferencesState,
  kind: MotionKind,
  id: string
): number {
  if (kind === 'transition') return prefs.transitionCounts[id] ?? 0;
  if (kind === 'entrance') return prefs.entranceCounts[id] ?? 0;
  return prefs.emphasisCounts[id] ?? 0;
}

export interface RankedMotionEntry<T extends { id: string }> {
  item: T;
  isFavorite: boolean;
  usageCount: number;
  reason: 'favorite' | 'frequent' | 'recommended';
}

/**
 * Ranks top Recommended & Favorite presets to pin at the very top of galleries & dropdowns:
 * 1) User-starred favorites (sorted by usage count desc, preserving newest star order on tie)
 * 2) Frequently picked presets (usageCount > 0, sorted by usage count desc)
 * 3) Curated studio default recommendations (filling remaining slots up to `limit`)
 */
export function getRecommendedMotionItems<T extends { id: string }>(
  catalog: readonly T[],
  prefs: MotionPreferencesState,
  kind: MotionKind,
  limit = 8
): RankedMotionEntry<T>[] {
  const byId = new Map<string, T>();
  for (const item of catalog) {
    if (item.id !== 'none') byId.set(item.id, item);
  }

  const favList =
    kind === 'transition'
      ? prefs.favoriteTransitions
      : kind === 'entrance'
      ? prefs.favoriteEntrances
      : prefs.favoriteEmphases;

  const counts =
    kind === 'transition'
      ? prefs.transitionCounts
      : kind === 'entrance'
      ? prefs.entranceCounts
      : prefs.emphasisCounts;

  const defaults: readonly string[] =
    kind === 'transition'
      ? DEFAULT_RECOMMENDED_TRANSITIONS
      : kind === 'entrance'
      ? DEFAULT_RECOMMENDED_ENTRANCES
      : DEFAULT_RECOMMENDED_EMPHASES;

  const result: RankedMotionEntry<T>[] = [];
  const used = new Set<string>();

  // 1. User favorites first (sorted by usageCount desc, then star order)
  const validFavs = favList
    .filter((id) => byId.has(id))
    .map((id, idx) => ({ id, idx, count: counts[id] ?? 0 }))
    .sort((a, b) => b.count - a.count || a.idx - b.idx);

  for (const f of validFavs) {
    if (result.length >= limit) break;
    const item = byId.get(f.id)!;
    used.add(f.id);
    result.push({
      item,
      isFavorite: true,
      usageCount: f.count,
      reason: 'favorite',
    });
  }

  // 2. Frequently used presets (count > 0)
  const frequent = Object.entries(counts)
    .filter(([id, cnt]) => cnt > 0 && byId.has(id) && !used.has(id))
    .sort((a, b) => b[1] - a[1]);

  for (const [id, count] of frequent) {
    if (result.length >= limit) break;
    const item = byId.get(id)!;
    used.add(id);
    result.push({
      item,
      isFavorite: false,
      usageCount: count,
      reason: 'frequent',
    });
  }

  // 3. Curated studio defaults to fill up to `limit`
  for (const id of defaults) {
    if (result.length >= limit) break;
    if (!used.has(id) && byId.has(id)) {
      used.add(id);
      result.push({
        item: byId.get(id)!,
        isFavorite: false,
        usageCount: counts[id] ?? 0,
        reason: 'recommended',
      });
    }
  }

  return result;
}
