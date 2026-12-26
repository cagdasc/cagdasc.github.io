import {AlertTriangle, ArrowRight, Check, Gamepad2, Globe, Play, Server, Shuffle, Smartphone, Swords, Terminal} from 'lucide-react';
import {getCategoryMeta} from '../data/registry';
import {
  FREEPLAY_MIX_SIZE,
  FREEPLAY_CATEGORY_LIMIT,
  REACTION_WINDOW_MS,
  type CategoryMeta,
  type DailyModeMeta,
  type GameMode,
  type Scenario,
  type ScenarioLoadError,
} from '../types/game';

interface BriefingViewProps {
  mode: GameMode;
  freeplayEnabled: boolean;
  seed: string;
  categories: CategoryMeta[];
  allScenarios: Scenario[];
  dailyQueue: Scenario[];
  /** dd-MMM-yyyy key of the curated set being served, or null when nothing is scheduled. */
  dailySetSourceDateKey: string | null;
  /** True when the served set comes from an older date (carry-forward). */
  dailySetIsCarryForward: boolean;
  dailyModes: DailyModeMeta[];
  activeDailyModeId: string;
  /** Today's resolved question count per mode id (drives the picker cards). */
  dailyModeCounts: Record<string, number>;
  selectedCategories: string[];
  loadErrors: ScenarioLoadError[];
  onSwitchMode: (mode: GameMode) => void;
  onSelectDailyMode: (modeId: string) => void;
  onToggleCategory: (categoryId: string) => void;
  onClearCategories: () => void;
  onStartDaily: () => void;
  onStartMix: () => void;
  onStartSingleScenario: (scenario: Scenario) => void;
}

/** Icon per daily mode id; unknown future modes fall back to Gamepad2. */
const MODE_ICONS: Record<string, typeof Gamepad2> = {
  mobile: Smartphone,
  web: Globe,
  backend: Server,
  devops: Terminal,
  brave: Swords,
};

const UPPERCASE_WORDS = new Set(['XSS', 'CORS', 'PII', 'IAM', 'ESC', 'SQL', 'CSRF', 'ATS', 'CLI']);

function formatTopicHint(label: string): string {
  return label
    .split(/(\s+|\/)/)
    .map((part) => {
      if (!part.trim() || part === '/') return part;
      const upper = part.toUpperCase();
      if (UPPERCASE_WORDS.has(upper)) {
        return upper === 'ESC' ? 'Esc' : upper;
      }
      return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
    })
    .join('');
}

export function BriefingView({
  mode,
  freeplayEnabled,
  seed,
  categories,
  allScenarios,
  dailyQueue,
  dailySetSourceDateKey,
  dailySetIsCarryForward,
  dailyModes,
  activeDailyModeId,
  dailyModeCounts,
  selectedCategories,
  loadErrors,
  onSwitchMode,
  onSelectDailyMode,
  onToggleCategory,
  onClearCategories,
  onStartDaily,
  onStartMix,
  onStartSingleScenario,
}: BriefingViewProps) {
  const isDaily = !freeplayEnabled || mode === 'daily';
  const activeDailyMode = dailyModes.find((m) => m.id === activeDailyModeId);
  const dailyHasQuestions = isDaily && dailyQueue.length > 0;

  const todayTopicHints = Array.from(
    new Set(dailyQueue.map((sc) => formatTopicHint(sc.riskLabel))),
  );

  const filteredScenarios =
    selectedCategories.length === 0
      ? allScenarios
      : allScenarios.filter((s) => selectedCategories.includes(s.category));

  const countByCategory = new Map<string, number>();
  for (const sc of allScenarios) {
    countByCategory.set(sc.category, (countByCategory.get(sc.category) ?? 0) + 1);
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {loadErrors.length > 0 && (
        <div className="rounded-xl bg-term-danger-soft border border-term-danger-border p-4 space-y-1.5 text-xs font-mono">
          <div className="flex items-center gap-2 text-term-danger font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>JSON Scenario Pack Warnings ({loadErrors.length})</span>
          </div>
          <ul className="space-y-1 text-term-text pl-6 list-disc">
            {loadErrors.map((err, idx) => (
              <li key={`${err.source}-${idx}`}>
                <strong className="text-term-heading">{err.source}:</strong> {err.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Hero Briefing Panel */}
      <section className="rounded-xl bg-term-panel border border-term-border p-4 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5 sm:gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="font-mono text-xs text-term-muted flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-term-accent-text font-semibold">
                {isDaily ? 'Daily Challenge' : 'Freeplay Sandbox'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-term-info tabular-nums">{seed}</span>
              <span aria-hidden="true">·</span>
              <span>
                {!isDaily
                  ? `${allScenarios.length} scenarios across ${categories.length} categories`
                  : dailyHasQuestions
                    ? `${dailyQueue.length} scenario${dailyQueue.length === 1 ? '' : 's'}`
                    : 'No questions scheduled'}
              </span>
              {isDaily && dailyHasQuestions && dailySetSourceDateKey && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={dailySetIsCarryForward ? 'text-term-warn' : 'text-term-muted'}
                    title={
                      dailySetIsCarryForward
                        ? `No set for ${seed} — serving the ${dailySetSourceDateKey} set (carry-forward)`
                        : `Set curated for ${dailySetSourceDateKey}`
                    }
                  >
                    {dailySetIsCarryForward
                      ? `set from ${dailySetSourceDateKey} ↩`
                      : `set of ${dailySetSourceDateKey}`}
                  </span>
                </>
              )}
            </div>

            {/* Empty state: no curated set for this mode/date (and nothing to carry forward) */}
            {isDaily && !dailyHasQuestions && (
              <div className="rounded-lg bg-term-warn-soft border border-term-warn-border p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-term-warn font-mono text-xs font-bold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    No questions scheduled for {activeDailyMode?.label ?? 'this mode'} on {seed}
                  </span>
                </div>
                <p className="text-xs text-term-muted leading-relaxed">
                  Daily sets are hand-curated. There are no questions scheduled for this mode/date until an entry is added.
                </p>
              </div>
            )}

            <h1 className="text-xl sm:text-3xl font-bold text-term-heading tracking-tight text-balance term-glow">
              Stop blindly smashing <span className="text-term-accent-text font-mono">ENTER</span> on
              agent tool calls.
            </h1>

            <p className="text-sm text-term-muted leading-relaxed max-w-[65ch]">
              Autonomous CLI agents like <span className="font-mono text-term-branch">yolo-cli</span>,{' '}
              <span className="font-mono text-term-branch">vibe-cli</span>, and{' '}
              <span className="font-mono text-term-branch">shipit-sh</span> pause on commands, diffs,
              and network calls. Read fast before the{' '}
              <span className="text-term-warn font-mono font-semibold tabular-nums">
                {(REACTION_WINDOW_MS / 1000).toFixed(1)}s
              </span>{' '}
              timer expires—every choice branches what happens next.
            </p>

            {/* Subtle Daily Topic Hint now lives in the mode picker panel */}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {freeplayEnabled && (
              <div className="inline-flex rounded-lg bg-term-well border border-term-border p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => onSwitchMode('daily')}
                  className={`flex-1 sm:flex-none min-h-[44px] px-3.5 py-2.5 sm:py-2 rounded-md whitespace-nowrap transition-colors ${
                    isDaily
                      ? 'bg-term-accent-soft text-term-accent-text border border-term-accent-border'
                      : 'text-term-muted hover:text-term-heading border border-transparent'
                  }`}
                >
                  Daily
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchMode('freeplay')}
                  className={`flex-1 sm:flex-none min-h-[44px] px-3.5 py-2.5 sm:py-2 rounded-md whitespace-nowrap transition-colors ${
                    !isDaily
                      ? 'bg-term-accent-soft text-term-accent-text border border-term-accent-border'
                      : 'text-term-muted hover:text-term-heading border border-transparent'
                  }`}
                >
                  Freeplay
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={isDaily ? onStartDaily : onStartMix}
              disabled={isDaily ? dailyQueue.length === 0 : filteredScenarios.length === 0}
              className="btn-tactile w-full sm:w-64 min-h-[48px] px-6 py-3 rounded-lg bg-term-accent hover:bg-term-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-term-accent-contrast font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {isDaily ? <Play className="w-4 h-4 fill-current" /> : <Shuffle className="w-4 h-4" />}
              <span>
                {isDaily
                  ? `Start ${activeDailyMode?.label ?? 'Daily'} Daily Run`
                  : `Run ${Math.min(FREEPLAY_MIX_SIZE, filteredScenarios.length)}-Scenario Mix`}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Keyboard Strip / Mobile Touch Tip */}
        <div className="mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-term-border text-xs text-term-muted">
          <div className="hidden sm:flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-1.5">
              <kbd className="keycap">Y</kbd> / <kbd className="keycap">Enter</kbd> Approve
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="keycap">N</kbd> / <kbd className="keycap">Esc</kbd> Reject
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="keycap">Space</kbd> Next step
            </span>
          </div>
          <div className="flex sm:hidden items-center gap-2 font-mono text-[11px]">
            <span>Tap Approve or Reject fast</span>
          </div>
        </div>
      </section>

      {/* Daily Mode Picker — prominent card grid */}
      {isDaily && dailyModes.length > 0 && (
        <section className="rounded-xl bg-term-panel border border-term-border p-4 sm:p-6 space-y-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-bold text-term-heading">Choose your daily mode</h2>
            <span className="font-mono text-xs text-term-muted tabular-nums">
              {activeDailyMode
                ? `${activeDailyMode.label} · ${dailyModeCounts[activeDailyMode.id] ?? 0} question${(dailyModeCounts[activeDailyMode.id] ?? 0) === 1 ? '' : 's'} today`
                : 'Pick a stack'}
            </span>
          </div>

          {/* Today's topic hints for the selected mode (no titles/spoilers) */}
          {todayTopicHints.length > 0 && (
            <p className="font-mono text-xs text-term-muted leading-relaxed">
              <span className="text-term-heading font-semibold">Today&apos;s hints:</span>{' '}
              {todayTopicHints.map((hint, idx) => (
                <span key={hint}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="mx-1.5 opacity-60">
                      ·
                    </span>
                  )}
                  <span className="text-term-warn">{hint}</span>
                </span>
              ))}
            </p>
          )}

          <div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
            role="group"
            aria-label="Daily mode"
          >
            {dailyModes.map((dailyMode) => {
              const active = dailyMode.id === activeDailyModeId;
              const count = dailyModeCounts[dailyMode.id] ?? 0;
              const Icon = MODE_ICONS[dailyMode.id] ?? Gamepad2;
              return (
                <button
                  key={dailyMode.id}
                  type="button"
                  onClick={() => onSelectDailyMode(dailyMode.id)}
                  aria-pressed={active}
                  className={`btn-tactile relative flex flex-col items-start gap-2 rounded-lg border p-3 sm:p-3.5 text-left transition-colors ${
                    active
                      ? 'bg-term-accent-soft border-term-accent-border'
                      : 'bg-term-well border-term-border hover:border-term-border-strong hover:bg-term-elevated'
                  }`}
                >
                  {active && (
                    <span className="absolute top-2 right-2 text-term-accent-text" aria-hidden="true">
                      <Check className="w-4 h-4" />
                    </span>
                  )}
                  <span
                    className={`flex items-center justify-center w-9 h-9 rounded-md border ${
                      active
                        ? 'bg-term-accent-soft border-term-accent-border text-term-accent-text'
                        : 'bg-term-panel border-term-border text-term-muted'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block font-mono text-sm font-bold ${
                        active ? 'text-term-accent-text' : 'text-term-heading'
                      }`}
                    >
                      {dailyMode.label}
                    </span>
                    <span className="block font-mono text-[11px] text-term-muted leading-snug mt-0.5 line-clamp-2">
                      {dailyMode.description}
                    </span>
                  </span>
                  <span
                    className={`mt-auto font-mono text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded border ${
                      count > 0
                        ? active
                          ? 'bg-term-accent-soft border-term-accent-border text-term-accent-text'
                          : 'bg-term-info-soft border-term-info-border text-term-info'
                        : 'bg-term-warn-soft border-term-warn-border text-term-warn'
                    }`}
                  >
                    {count > 0 ? `${count} today` : 'No questions'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* How to Play */}
      <section className="rounded-xl bg-term-panel border border-term-border p-4 sm:p-6 space-y-4 sm:space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-bold text-term-heading">How to play</h2>
          <span className="font-mono text-xs text-term-muted">
            {isDaily ? 'New daily set every day' : 'Practice any stack'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="space-y-1">
            <div className="font-mono text-xs font-bold text-term-accent-text">01. Read the call</div>
            <p className="text-sm text-term-muted leading-relaxed">
              The agent streams logs and pauses before running a shell command, diff, or network
              request. Watch for risky flags, hidden paths, and safe dry-runs.
            </p>
          </div>

          <div className="space-y-1">
            <div className="font-mono text-xs font-bold text-term-accent-text">
              02. Decide in {REACTION_WINDOW_MS / 1000} seconds
            </div>
            <p className="text-sm text-term-muted leading-relaxed">
              Tap or press Approve (<kbd className="keycap">Y</kbd>) or Reject (
              <kbd className="keycap">N</kbd>). Safe checks should be approved too, and every choice
              branches the follow-up step.
            </p>
          </div>

          <div className="space-y-1">
            <div className="font-mono text-xs font-bold text-term-accent-text">
              03. Learn &amp; share your run
            </div>
            <p className="text-sm text-term-muted leading-relaxed">
              After each gate you&apos;ll see{' '}
              <strong className="text-term-heading">Why it matters</strong> and{' '}
              <strong className="text-term-heading">What to inspect</strong>, then a shareable emoji
              grid at the end.
            </p>
          </div>
        </div>

        <div className="pt-3.5 sm:pt-4 border-t border-term-border flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-term-muted">
          <span>🟩 Fast &amp; right (&lt;2.5s)</span>
          <span>🟨 Right</span>
          <span>🟥 Wrong</span>
          <span>⬛ Timed out</span>
        </div>
      </section>

      {/* Freeplay Category Filter & Scenario Deck (hidden in Daily mode) */}
      {!isDaily && (
        <>
          <section className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-term-heading">
                Filter &amp; Mix Categories <span className="text-term-muted">(up to {FREEPLAY_CATEGORY_LIMIT})</span>
              </h2>
              <p className="text-xs font-mono text-term-muted tabular-nums">
                {selectedCategories.length === 0
                  ? `All · ${filteredScenarios.length} scenarios`
                  : `${selectedCategories.length}/${FREEPLAY_CATEGORY_LIMIT} selected · ${filteredScenarios.length} matching`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onClearCategories}
                className={`btn-tactile min-h-[44px] px-3 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategories.length === 0
                    ? 'bg-term-accent-soft border-term-accent-border text-term-accent-text'
                    : 'bg-term-panel border-term-border text-term-muted hover:text-term-heading hover:border-term-border-strong'
                }`}
              >
                All ({allScenarios.length})
              </button>
              {categories.map((cat) => {
                const active = selectedCategories.includes(cat.id);
                const count = countByCategory.get(cat.id) ?? 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onToggleCategory(cat.id)}
                    disabled={!active && selectedCategories.length >= FREEPLAY_CATEGORY_LIMIT}
                    className={`btn-tactile min-h-[44px] px-3 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-term-accent-soft border-term-accent-border text-term-accent-text'
                        : 'bg-term-panel border-term-border text-term-muted hover:text-term-heading hover:border-term-border-strong disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:text-term-muted disabled:hover:border-term-border'
                    }`}
                    aria-pressed={active}
                    title={cat.description}
                  >
                    {cat.shortLabel}{' '}
                    <span className="font-mono opacity-75 tabular-nums">({count})</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-term-heading">
              Scenario Deck (Tap Any Card to Launch)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredScenarios.map((sc) => {
                const cat = getCategoryMeta(sc.category);
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onStartSingleScenario(sc)}
                    className="text-left rounded-xl bg-term-panel hover:bg-term-elevated border border-term-border hover:border-term-accent-border p-4 sm:p-5 transition-colors flex flex-col justify-between gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-term-accent"
                  >
                    <div className="space-y-2">
                      <div className="font-mono text-xs text-term-muted flex items-center justify-between gap-2">
                        <span className="truncate">
                          <span className="text-term-branch">{sc.agent}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="text-term-info">{cat?.label ?? sc.category}</span>
                        </span>
                        <span className="text-term-warn shrink-0">{sc.riskLabel}</span>
                      </div>

                      <div className="text-base font-bold text-term-heading group-hover:text-term-accent-text transition-colors">
                        {sc.title}
                      </div>

                      <p className="text-xs font-mono text-term-muted line-clamp-2 leading-relaxed">
                        &quot;{sc.prompt}&quot;
                      </p>
                    </div>

                    <div className="pt-2 border-t border-term-border/60 flex items-center justify-between text-xs font-mono text-term-muted">
                      <span>2-gate branching</span>
                      <span className="text-term-accent-text flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        Launch
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
