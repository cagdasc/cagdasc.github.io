import {
  DAILY_QUEUE_SIZE,
  FAST_THRESHOLD_MS,
  FREEPLAY_MIX_SIZE,
  REACTION_WINDOW_MS,
  type Archetype,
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
 * Picks today's Daily Challenge queue.
 * Uses pinned scenario IDs from src/data/daily.json when the dd-MMM-yyyy date is listed,
 * otherwise deterministically selects `count` scenarios across distinct categories.
 */
export function getDailyQueue(
  seed: string,
  scenarios: Scenario[],
  count = DAILY_QUEUE_SIZE,
  schedule: Record<string, string[]> = {},
): Scenario[] {
  if (scenarios.length === 0) return [];

  const pinnedIds = schedule[seed];
  if (Array.isArray(pinnedIds) && pinnedIds.length > 0) {
    const byId = new Map(scenarios.map((s) => [s.id, s]));
    const pinned = pinnedIds.map((id) => byId.get(id)).filter((s): s is Scenario => Boolean(s));
    if (pinned.length > 0) {
      return pinned;
    }
  }

  const rand = mulberry32(hashString(`lgtm-daily:${seed}`));
  const byCategory = new Map<string, Scenario[]>();

  for (const sc of scenarios) {
    const bucket = byCategory.get(sc.category) ?? [];
    bucket.push(sc);
    byCategory.set(sc.category, bucket);
  }

  const categoryKeys = seededShuffle(Array.from(byCategory.keys()), rand);
  const picked: Scenario[] = [];
  const usedIds = new Set<string>();

  for (const catKey of categoryKeys) {
    if (picked.length >= count) break;
    const bucket = seededShuffle(byCategory.get(catKey) ?? [], rand);
    if (bucket.length > 0) {
      picked.push(bucket[0]);
      usedIds.add(bucket[0].id);
    }
  }

  if (picked.length < count) {
    const leftovers = seededShuffle(
      scenarios.filter((s) => !usedIds.has(s.id)),
      rand,
    );
    for (const sc of leftovers) {
      if (picked.length >= count) break;
      picked.push(sc);
    }
  }

  return picked;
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
}): string {
  const {mode, seed, archetype, records, score, accuracy, avgSec, categoryLabel} = params;
  const grid = records.map((r) => r.emoji).join('');
  const header =
    mode === 'daily'
      ? `LGTM.SH ${seed} — ${archetype.title}`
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
