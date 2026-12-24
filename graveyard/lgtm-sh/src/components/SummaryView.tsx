import {Copy, RotateCcw} from 'lucide-react';
import {getCategoryMeta} from '../data/registry';
import type {Archetype, DecisionRecord, GameMode} from '../types/game';

interface SummaryViewProps {
  mode: GameMode;
  seed: string;
  dailyModeLabel?: string;
  archetype: Archetype;
  score: number;
  accuracy: number;
  avgSec: number;
  fastCount: number;
  records: DecisionRecord[];
  shareText: string;
  onCopyShare: () => void;
  onReturnBriefing: () => void;
}

export function SummaryView({
  mode,
  seed,
  dailyModeLabel,
  archetype,
  score,
  accuracy,
  avgSec,
  fastCount,
  records,
  shareText,
  onCopyShare,
  onReturnBriefing,
}: SummaryViewProps) {
  return (
    <section className="rounded-xl bg-term-panel border border-term-border p-4 sm:p-7 space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-term-border pb-4 sm:pb-5">
        <div className="space-y-1.5">
          <div className="font-mono text-xs text-term-accent-text font-semibold">
            {mode === 'daily'
              ? `Daily Run${dailyModeLabel ? ` · ${dailyModeLabel}` : ''} · ${seed}`
              : 'Freeplay Run Summary'}
          </div>
          <h2 className="text-xl sm:text-3xl font-bold text-term-heading tracking-tight term-glow">
            {archetype.title}
          </h2>
          <p className="text-sm text-term-muted max-w-[60ch]">{archetype.tagline}</p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onCopyShare}
            className="btn-tactile min-h-[46px] px-4 py-2.5 rounded-lg bg-term-accent hover:bg-term-accent-hover text-term-accent-contrast font-bold text-xs sm:text-sm flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Copy className="w-4 h-4 shrink-0" />
            <span>Copy Result</span>
          </button>
          <button
            type="button"
            onClick={onReturnBriefing}
            className="btn-tactile min-h-[46px] px-4 py-2.5 rounded-lg bg-term-elevated hover:border-term-border-strong text-term-heading border border-term-border font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Briefing</span>
          </button>
        </div>
      </div>

      {/* Run KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="rounded-lg bg-term-well border border-term-border p-3.5 sm:p-4">
          <div className="text-xs text-term-muted">Total Score</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-term-accent-text mt-1 tabular-nums">
            {score}
          </div>
        </div>
        <div className="rounded-lg bg-term-well border border-term-border p-3.5 sm:p-4">
          <div className="text-xs text-term-muted">Accuracy</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-term-info mt-1 tabular-nums">
            {Math.round(accuracy * 100)}%
          </div>
        </div>
        <div className="rounded-lg bg-term-well border border-term-border p-3.5 sm:p-4">
          <div className="text-xs text-term-muted">Avg Reaction</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-term-warn mt-1 tabular-nums">
            {avgSec.toFixed(2)}s
          </div>
        </div>
        <div className="rounded-lg bg-term-well border border-term-border p-3.5 sm:p-4">
          <div className="text-xs text-term-muted">Fast Catches</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-term-branch mt-1 tabular-nums">
            {fastCount}/{records.length}
          </div>
        </div>
      </div>

      {/* Share Preview & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg bg-term-well border border-term-border p-3.5 sm:p-4 space-y-2 overflow-x-auto">
          <div className="text-xs font-semibold text-term-muted">Share Preview</div>
          <pre className="font-mono text-xs sm:text-[13px] text-term-code whitespace-pre-wrap break-words leading-relaxed">
            {shareText}
          </pre>
        </div>

        <div className="rounded-lg bg-term-well border border-term-border p-3.5 sm:p-4 space-y-2.5">
          <div className="text-xs font-semibold text-term-muted">Decision Breakdown</div>
          <div className="divide-y divide-term-border/70">
            {records.map((r, i) => {
              const cat = getCategoryMeta(r.category);
              return (
                <div
                  key={`${r.scenarioId}-${r.nodeId}-${i}`}
                  className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <span className="mr-1.5" aria-hidden="true">
                      {r.emoji}
                    </span>
                    <span className="font-semibold text-term-heading">
                      {i + 1}. {r.scenarioTitle}
                    </span>
                    <span className="text-term-muted font-mono">
                      {' '}
                      · {cat?.shortLabel ?? r.category} · {r.nodeId}
                    </span>
                  </div>
                  <div className="shrink-0 pl-5 sm:pl-0 font-mono tabular-nums text-term-muted">
                    <span className="text-term-heading font-semibold">
                      {r.decision.toUpperCase()}
                    </span>
                    <span> · {(r.reactionMs / 1000).toFixed(2)}s · </span>
                    <span className="text-term-accent-text">+{r.points}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
