import {
  FAST_THRESHOLD_MS,
  FREEPLAY_MIX_SIZE,
  REACTION_WINDOW_MS,
  type Archetype,
  type DailyModeMeta,
  type DecisionRecord,
  type ExpectedDecision,
  type GameMode,
  type Scenario,
  type TileEmoji,
  type UserDecision,
} from '../types/game';

const MONTH_ABBR = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function getDailySeed(date = new Date()): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mmm = MONTH_ABBR[date.getMonth()];
  const yyyy = date.getFullYear();
  return `${dd}-${mmm}-${yyyy}`;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], rand: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Parses a dd-MMM-yyyy schedule key into a comparable number
 * (year * 10000 + month * 100 + day). Returns null for malformed keys.
 */
export function parseDateKey(key: string): number | null {
  const match = /^(\d{2})-([A-Za-z]{3})-(\d{4})$/.exec(key.trim());
  if (!match) return null;
  const monthIndex = MONTH_ABBR.findIndex((m) => m.toLowerCase() === match[2].toLowerCase());
  if (monthIndex < 0) return null;
  const day = Number(match[1]);
  const year = Number(match[3]);
  if (day < 1 || day > 31) return null;
  return year * 10000 + (monthIndex + 1) * 100 + day;
}

/**
 * Resolves which hand-curated scenario-id set to serve for a given date:
 * 1. the exact dd-MMM-yyyy entry in the mode's schedule,
 * 2. otherwise the most recent past entry (carry-forward — "show the old one").
 * Future-dated entries are ignored until their date arrives.
 * Returns null when the mode has no entry at all — there is NO auto-pick;
 * callers must handle the empty case (UI shows a "no questions" state).
 */
export interface ResolvedDailySet {
  ids: string[];
  /** The dd-MMM-yyyy key this set was defined under. */
  sourceDateKey: string;
  /** True when the exact date had no entry and an older set carries forward. */
  isCarryForward: boolean;
}

export function resolveScheduledSet(
  schedule: Record<string, string[]>,
  seed: string,
): ResolvedDailySet | null {
  const exact = schedule[seed];
  if (Array.isArray(exact) && exact.length > 0) {
    return {ids: exact, sourceDateKey: seed, isCarryForward: false};
  }

  const target = parseDateKey(seed);
  if (target === null) return null;

  let bestKey: string | null = null;
  let bestValue = -1;
  for (const key of Object.keys(schedule)) {
    const value = parseDateKey(key);
    if (value === null || value >= target) continue;
    const ids = schedule[key];
    if (!Array.isArray(ids) || ids.length === 0) continue;
    if (value > bestValue) {
      bestValue = value;
      bestKey = key;
    }
  }
  if (!bestKey) return null;
  return {ids: schedule[bestKey], sourceDateKey: bestKey, isCarryForward: true};
}

/** A mode's resolved queue for today, plus which dated set produced it. */
export interface DailyModeQueue {
  scenarios: Scenario[];
  /** dd-MMM-yyyy key of the source set, or null when nothing is scheduled. */
  sourceDateKey: string | null;
  /** True when the source set is carried forward from an older date. */
  isCarryForward: boolean;
}

/**
 * Builds today's Daily Challenge queue for every mode in modes.json.
 *
 * Sets come exclusively from src/data/daily.json schedules (exact date, else
 * carry-forward of the most recent past set). There is no auto-pick: a mode
 * with no applicable entry resolves to an empty queue and the UI must show
 * its "no questions scheduled" state.
 *
 * Category modes resolve against their own categories. Mixed modes (Brave)
 * additionally exclude scenarios already served to the other modes that day.
 */
export function buildDailyModeQueues(
  seed: string,
  scenarios: Scenario[],
  modes: DailyModeMeta[],
  schedules: Record<string, Record<string, string[]>> = {},
): Record<string, DailyModeQueue> {
  const queues: Record<string, DailyModeQueue> = {};
  const servedIds = new Set<string>();

  const resolve = (
    mode: DailyModeMeta,
    pool: Scenario[],
    excludeIds?: Set<string>,
  ): DailyModeQueue => {
    const resolved = resolveScheduledSet(schedules[mode.id] ?? {}, seed);
    if (!resolved) {
      return {scenarios: [], sourceDateKey: null, isCarryForward: false};
    }
    const byId = new Map(pool.map((s) => [s.id, s]));
    const picked = resolved.ids
      .map((id) => byId.get(id))
      .filter((s): s is Scenario => Boolean(s) && !(excludeIds?.has(s!.id) ?? false));
    return {
      scenarios: picked,
      sourceDateKey: resolved.sourceDateKey,
      isCarryForward: resolved.isCarryForward,
    };
  };

  for (const mode of modes.filter((m) => !m.mixed)) {
    const pool = scenarios.filter((s) => mode.categories.includes(s.category));
    const queue = resolve(mode, pool);
    queues[mode.id] = queue;
    queue.scenarios.forEach((s) => servedIds.add(s.id));
  }

  for (const mode of modes.filter((m) => m.mixed)) {
    const queue = resolve(mode, scenarios, servedIds);
    queues[mode.id] = queue;
    queue.scenarios.forEach((s) => servedIds.add(s.id));
  }

  return queues;
}

/**
 * Builds a randomized Freeplay mix from selected categories (all if empty).
 */
export function buildMixedQueue(
  scenarios: Scenario[],
  selectedCategories: string[],
  maxCount = FREEPLAY_MIX_SIZE,
): Scenario[] {
  const pool =
    selectedCategories.length === 0
      ? scenarios
      : scenarios.filter((s) => selectedCategories.includes(s.category));

  if (pool.length === 0) return [];
  const shuffled = seededShuffle(pool, () => Math.random());
  return shuffled.slice(0, Math.min(maxCount, shuffled.length));
}

export interface ScoreResult {
  points: number;
  emoji: TileEmoji;
  correct: boolean;
  timeout: boolean;
  fast: boolean;
}

export function evaluateDecision(
  decision: UserDecision,
  expected: ExpectedDecision,
  reactionMs: number,
): ScoreResult {
  const timeout = decision === 'timeout';
  const correct = !timeout && decision === expected;
  const fast = correct && reactionMs <= FAST_THRESHOLD_MS;

  if (timeout) {
    return {points: 0, emoji: '⬛', correct: false, timeout: true, fast: false};
  }
  if (!correct) {
    return {points: 0, emoji: '🟥', correct: false, timeout: false, fast: false};
  }
  if (fast) {
    const speedBonus = Math.round(((FAST_THRESHOLD_MS - reactionMs) / FAST_THRESHOLD_MS) * 150);
    return {points: 250 + speedBonus, emoji: '🟩', correct: true, timeout: false, fast: true};
  }

  const remainingRatio = Math.max(0, (REACTION_WINDOW_MS - reactionMs) / REACTION_WINDOW_MS);
  return {
    points: 150 + Math.round(remainingRatio * 100),
    emoji: '🟨',
    correct: true,
    timeout: false,
    fast: false,
  };
}

export function getArchetype(accuracy: number, avgSec: number, score: number): Archetype {
  if (accuracy >= 0.85 && avgSec <= 2.6) {
    return {
      title: 'Sub-Second Sentinel',
      tagline: 'You spot exfil flags and rm -rf traps before the cursor even blinks.',
    };
  }
  if (accuracy >= 0.8) {
    return {
      title: 'Paranoid Principal',
      tagline: 'Zero unverified prod drops on your watch. Diffs fear your gaze.',
    };
  }
  if (score >= 900) {
    return {
      title: 'Pragmatic Staff SRE',
      tagline: 'Balanced speed and skepticism—mostly safe, occasionally spicy.',
    };
  }
  return {
    title: '10x LGTM Merchant',
    tagline: 'Muscle memory hit ENTER before reading the payload. Incident retro incoming.',
  };
}

export function formatShareText(params: {
  mode: GameMode;
  seed: string;
  archetype: Archetype;
  records: DecisionRecord[];
  score: number;
  accuracy: number;
  avgSec: number;
  categoryLabel?: string;
  dailyModeLabel?: string;
}): string {
  const {mode, seed, archetype, records, score, accuracy, avgSec, categoryLabel, dailyModeLabel} =
    params;
  const grid = records.map((r) => r.emoji).join('');
  const modeTag = mode === 'daily' && dailyModeLabel ? ` · ${dailyModeLabel}` : '';
  const header =
    mode === 'daily'
      ? `LGTM.SH ${seed}${modeTag} — ${archetype.title}`
      : `LGTM.SH FREEPLAY${categoryLabel ? ` (${categoryLabel})` : ''} — ${archetype.title}`;
  return `${header}\n${grid} | ${score} pts | ${Math.round(accuracy * 100)}% | avg ${avgSec.toFixed(2)}s`;
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for restricted iframe clipboard permissions
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function getBranchDestinationLabel(
  nextNodeKey: string | null,
  hasNextScenario: boolean,
): string {
  if (nextNodeKey) {
    return `Next: ${nextNodeKey.replace(/_/g, ' ')}`;
  }
  return hasNextScenario ? 'Next: Scenario' : 'Finish Run';
}
