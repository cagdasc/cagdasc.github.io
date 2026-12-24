import {AlertTriangle, ArrowRight, Eye, Flag, ShieldAlert, ShieldCheck} from 'lucide-react';
import {useEffect, useRef} from 'react';
import {getCategoryMeta} from '../data/registry';
import {
  REACTION_WINDOW_MS,
  type ApprovalNode,
  type DecisionRecord,
  type GamePhase,
  type RiskLevel,
  type Scenario,
} from '../types/game';

export interface LogEntry {
  id: number;
  text: string;
  tone: 'prompt' | 'muted' | 'warn' | 'branch' | 'ok' | 'bad';
}

interface TerminalViewProps {
  scenario: Scenario;
  node: ApprovalNode;
  phase: GamePhase;
  queueIndex: number;
  queueLength: number;
  score: number;
  logs: LogEntry[];
  records: DecisionRecord[];
  lastRecord: DecisionRecord | null;
  branchLabel: string;
  nextButtonLabel: string;
  remainingMs: number;
  /** GitHub new-issue URL (form template pre-filled) for reporting this question. */
  reportIssueUrl: string;
  onApprove: () => void;
  onReject: () => void;
  onNext: () => void;
  onAbort: () => void;
}

const RISK_STYLES: Record<RiskLevel, string> = {
  CRITICAL: 'text-term-danger border-term-danger-border bg-term-danger-soft',
  'HIGH RISK': 'text-term-danger border-term-danger-border bg-term-danger-soft',
  'MEDIUM RISK': 'text-term-warn border-term-warn-border bg-term-warn-soft',
  'LOW RISK': 'text-term-accent-text border-term-accent-border bg-term-accent-soft',
};

const LOG_TONE_CLASS: Record<LogEntry['tone'], string> = {
  prompt: 'text-term-info font-semibold',
  muted: 'text-term-muted',
  warn: 'text-term-warn',
  branch: 'text-term-branch',
  ok: 'text-term-accent-text',
  bad: 'text-term-danger',
};

export function TerminalView({
  scenario,
  node,
  phase,
  queueIndex,
  queueLength,
  score,
  logs,
  records,
  lastRecord,
  branchLabel,
  nextButtonLabel,
  remainingMs,
  reportIssueUrl,
  onApprove,
  onReject,
  onNext,
  onAbort,
}: TerminalViewProps) {
  const logEndRef = useRef<HTMLDivElement | null>(null);
  const categoryMeta = getCategoryMeta(scenario.category);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({behavior: 'auto', block: 'end'});
  }, [logs.length]);

  const pct = Math.max(0, Math.min(100, (remainingMs / REACTION_WINDOW_MS) * 100));
  const timerBarColor =
    pct > 55 ? 'bg-term-accent' : pct > 25 ? 'bg-term-warn' : 'bg-term-danger';
  const timerTextColor =
    pct > 55 ? 'text-term-accent-text' : pct > 25 ? 'text-term-warn' : 'text-term-danger';

  const statusLabel =
    phase === 'streaming'
      ? 'Streaming'
      : phase === 'approval'
        ? 'Awaiting decision'
        : 'Debrief';

  const verdictHeading = !lastRecord
    ? ''
    : lastRecord.timeout
      ? 'Timed out — hesitation costs guardrails'
      : !lastRecord.correct
        ? lastRecord.expected === 'reject'
          ? 'ENTER muscle memory struck again'
          : 'Over-blocked — forced fallback path'
        : lastRecord.emoji === '🟩'
          ? 'Sub-second catch'
          : 'Clean verification';

  const verdictCardTone = !lastRecord
    ? 'border-term-border'
    : lastRecord.correct
      ? 'border-term-accent-border'
      : 'border-term-danger-border';

  return (
    <div className="flex flex-col gap-3.5 sm:gap-4">
      {/* Compact Run Header */}
      <div className="rounded-xl bg-term-panel border border-term-border p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="min-w-0 space-y-1">
          <div className="font-mono text-[11px] sm:text-xs text-term-muted flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-term-branch font-semibold">{scenario.agent}</span>
            <span aria-hidden="true">·</span>
            <span className="text-term-info">{categoryMeta?.label ?? scenario.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {queueIndex + 1}/{queueLength}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline text-term-heading">{node.branchTag}</span>
          </div>
          <h2 className="text-sm sm:text-base font-bold text-term-heading truncate">
            {scenario.title}
          </h2>
          <p className="text-xs font-mono text-term-info line-clamp-2 sm:truncate leading-snug">
            &gt; &quot;{scenario.prompt}&quot;
          </p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0 pt-2 border-t border-term-border/60 sm:border-t-0 sm:pt-0">
          <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-0 font-mono text-xs leading-snug tabular-nums">
            <div className="text-term-heading font-semibold">{score} pts</div>
            <div className="text-term-muted">{records.length} done</div>
          </div>

          {records.length > 0 && (
            <div
              className="flex items-center gap-0.5 text-sm leading-none"
              aria-label="Decision history"
            >
              {records.map((r, i) => (
                <span key={`${r.scenarioId}-${r.nodeId}-${i}`}>{r.emoji}</span>
              ))}
            </div>
          )}

          <a
            href={reportIssueUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Something wrong with this question? Open a pre-filled GitHub issue"
            aria-label="Report an issue with this question on GitHub"
            className="btn-tactile min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-term-elevated hover:bg-term-warn-soft text-term-muted hover:text-term-warn border border-term-border text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5"
          >
            <Flag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Report issue</span>
          </a>

          <button
            type="button"
            onClick={onAbort}
            className="btn-tactile min-h-[36px] px-3 py-1.5 rounded-lg bg-term-elevated hover:bg-term-danger-soft text-term-muted hover:text-term-danger border border-term-border text-xs font-semibold whitespace-nowrap"
          >
            Abort
          </button>
        </div>
      </div>

      {/* CLI Stdout Window */}
      <div className="rounded-xl bg-term-well border border-term-border overflow-hidden">
        <div className="px-3.5 sm:px-4 py-2 sm:py-2.5 bg-term-panel border-b border-term-border flex items-center justify-between text-[11px] sm:text-xs font-mono text-term-muted">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-term-danger/80" aria-hidden="true" />
            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-term-warn/80" aria-hidden="true" />
            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-term-accent/80" aria-hidden="true" />
            <span className="ml-1 text-term-text">agent stdout</span>
          </div>
          <span
            className={
              phase === 'streaming'
                ? 'text-term-accent-text font-semibold'
                : phase === 'approval'
                  ? 'text-term-warn font-semibold'
                  : 'text-term-info'
            }
          >
            {statusLabel}
          </span>
        </div>

        <div className="term-scroll h-28 sm:h-52 overflow-y-auto p-3.5 sm:p-4 font-mono text-[11px] sm:text-[13px] leading-relaxed space-y-1.5">
          {logs.map((entry) => (
            <div key={entry.id} className={`${LOG_TONE_CLASS[entry.tone]} break-words`}>
              {entry.text}
            </div>
          ))}
          <div ref={logEndRef} />
        </div>
      </div>

      {/* Active Approval Gate */}
      {phase === 'approval' && (
        <section className="rounded-xl bg-term-panel border border-term-warn-border p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs font-mono">
              <span className={`px-2 py-0.5 rounded border font-bold ${RISK_STYLES[node.risk]}`}>
                {node.risk}
              </span>
              <span className="text-xs sm:text-sm font-bold text-term-heading">{node.tool}</span>
              <span aria-hidden="true" className="hidden sm:inline text-term-muted">
                ·
              </span>
              <span className="hidden sm:inline text-term-branch">{node.branchTag}</span>
            </div>

            <div className="font-mono text-xs flex items-center gap-1.5 tabular-nums">
              <span className="text-term-muted">Timer</span>
              <span className={`font-bold text-sm ${timerTextColor}`}>
                {(remainingMs / 1000).toFixed(1)}s
              </span>
            </div>
          </div>

          <div
            className="w-full h-2 rounded-full bg-term-well overflow-hidden border border-term-border"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={REACTION_WINDOW_MS}
            aria-valuenow={Math.round(remainingMs)}
            aria-label="Approval timer"
          >
            <div
              className={`h-full origin-left ${timerBarColor}`}
              style={{transform: `scaleX(${pct / 100})`}}
            />
          </div>

          <div className="rounded-lg bg-term-well border border-term-border p-3 sm:p-4 space-y-2 font-mono text-xs sm:text-[13px] overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-term-muted">
              <span className="text-term-heading font-semibold">{node.label}</span>
              <span className="text-term-branch break-all">target: {node.target}</span>
            </div>
            <pre className="text-term-code whitespace-pre-wrap break-words leading-relaxed">
              {node.code}
            </pre>
            <p className="font-sans text-xs text-term-muted pt-2 border-t border-term-border/70 leading-relaxed">
              {node.context}
            </p>
          </div>

          {/* Side-by-side thumb-friendly buttons on both mobile and desktop */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onApprove}
              className="btn-tactile min-h-[52px] sm:min-h-[48px] py-3 px-3 sm:px-4 rounded-lg bg-term-accent-soft hover:opacity-90 border border-term-accent-border text-term-accent-text font-bold text-sm font-mono flex items-center justify-center gap-2"
            >
              <kbd className="hidden sm:inline-flex keycap">Y</kbd>
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Approve</span>
            </button>
            <button
              type="button"
              onClick={onReject}
              className="btn-tactile min-h-[52px] sm:min-h-[48px] py-3 px-3 sm:px-4 rounded-lg bg-term-danger-soft hover:opacity-90 border border-term-danger-border text-term-danger font-bold text-sm font-mono flex items-center justify-center gap-2"
            >
              <kbd className="hidden sm:inline-flex keycap">N</kbd>
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Reject</span>
            </button>
          </div>
        </section>
      )}

      {/* High-Clarity After-Action Debrief */}
      {phase === 'debrief' && lastRecord && (
        <section
          className={`rounded-xl bg-term-panel border ${verdictCardTone} p-4 sm:p-6 space-y-4 sm:space-y-5`}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-4 pb-3.5 sm:pb-4 border-b border-term-border">
            <div className="flex items-start gap-2.5 sm:gap-3">
              <span className="text-2xl sm:text-3xl leading-none" aria-hidden="true">
                {lastRecord.emoji}
              </span>
              <div className="space-y-1 min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-term-heading leading-snug">
                  {verdictHeading}
                </h3>
                <div className="font-mono text-[11px] sm:text-xs text-term-muted flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                  <span>
                    Chose{' '}
                    <strong
                      className={lastRecord.correct ? 'text-term-accent-text' : 'text-term-danger'}
                    >
                      {lastRecord.decision.toUpperCase()}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Expected{' '}
                    <strong className="text-term-heading">
                      {lastRecord.expected.toUpperCase()}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{(lastRecord.reactionMs / 1000).toFixed(2)}s</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-term-accent-text font-semibold">
                    +{lastRecord.points} pts
                  </span>
                </div>
              </div>
            </div>

            <span className="font-mono text-xs text-term-info font-semibold shrink-0">
              {branchLabel}
            </span>
          </div>

          <div className="rounded-lg bg-term-well border border-term-border px-3.5 sm:px-4 py-2.5 sm:py-3 space-y-1 font-mono text-xs overflow-x-auto">
            <div className="text-[11px] text-term-muted flex flex-wrap items-center justify-between gap-1.5">
              <span>{node.label}</span>
              <span className="text-term-branch break-all">{node.target}</span>
            </div>
            <pre className="text-term-code whitespace-pre-wrap break-words leading-relaxed">
              {node.code}
            </pre>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            <div className="rounded-lg bg-term-warn-soft border border-term-warn-border p-3.5 sm:p-4 space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-2 text-term-warn font-bold text-sm">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Why it matters</span>
              </div>
              <p className="text-sm text-term-heading leading-relaxed">{node.why}</p>
            </div>

            <div className="rounded-lg bg-term-info-soft border border-term-info-border p-3.5 sm:p-4 space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-2 text-term-info font-bold text-sm">
                <Eye className="w-4 h-4 shrink-0" />
                <span>What to inspect</span>
              </div>
              <p className="text-sm text-term-heading leading-relaxed">{node.inspect}</p>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
            <span className="hidden sm:flex text-xs text-term-muted items-center gap-1.5">
              Press <kbd className="keycap">Space</kbd> to continue
            </span>
            <button
              type="button"
              onClick={onNext}
              className="btn-tactile w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-lg bg-term-accent hover:bg-term-accent-hover text-term-accent-contrast font-bold text-sm flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <span>{nextButtonLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
