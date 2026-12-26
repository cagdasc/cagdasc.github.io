import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {BriefingView} from './components/BriefingView';
import {DebugMenu} from './components/DebugMenu';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {SummaryView} from './components/SummaryView';
import {TerminalView, type LogEntry} from './components/TerminalView';
import {Toast} from './components/Toast';
import {APP_CONFIG} from './config/appConfig';
import {getThemeMeta, type TerminalFontId, type ThemeId} from './config/themes';
import {
  CATEGORIES,
  DAILY_CONFIG,
  DAILY_MODES,
  getCategoryMeta,
  SCENARIO_LOAD_ERRORS,
  SCENARIOS,
} from './data/registry';
import {
  FREEPLAY_MIX_SIZE,
  FREEPLAY_CATEGORY_LIMIT,
  REACTION_WINDOW_MS,
  type DecisionRecord,
  type GameMode,
  type GamePhase,
  type Scenario,
  type UserDecision,
  type UserPreferences,
} from './types/game';
import {
  buildDailyModeQueues,
  buildMixedQueue,
  copyTextSafely,
  evaluateDecision,
  formatShareText,
  getArchetype,
  getBranchDestinationLabel,
  getDailySeed,
  type DailyModeQueue,
} from './utils/engine';
import {
  initGA,
  trackEvent,
  trackPageView,
} from '../../../src/utils/analytics';
import {buildQuestionIssueUrl} from './utils/feedback';
import {fetchUtcTime} from './utils/timeApi';
import {terminalSound} from './utils/sound';
import {
  getDefaultPrefs,
  getSystemThemeId,
  loadPreferences,
  savePreferences,
} from './utils/storage';

export default function App() {
  // GA4: initialize and record the single home page view once per load
  useEffect(() => {
    initGA();
    trackPageView('/graveyard/lgtm-sh/');
  }, []);

  // Fetch UTC time from API on mount, fallback to client clock
  const [seed, setSeed] = useState<string | null>(null);
  
  useEffect(() => {
    let cancelled = false;
    
    fetchUtcTime().then(({date}) => {
      if (!cancelled) {
        setSeed(getDailySeed(date));
      }
    });
    
    return () => {
      cancelled = true;
    };
  }, []);
  
  const [freeplayEnabled, setFreeplayEnabled] = useState<boolean>(APP_CONFIG.features.freeplay);
  const [mode, setMode] = useState<GameMode>('daily');
  const [phase, setPhase] = useState<GamePhase>('briefing');
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [debugOpen, setDebugOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Daily mode: first entry of modes.json unless the user picked one previously
  const activeDailyMode =
    DAILY_MODES.find((m) => m.id === prefs.dailyModeId) ?? DAILY_MODES[0] ?? null;

  // All daily mode queues for today (hand-curated sets; mixed modes exclude category-mode picks)
  const dailyQueuesByMode = useMemo(
    () =>
      seed
        ? buildDailyModeQueues(seed, SCENARIOS, DAILY_MODES, DAILY_CONFIG.schedules)
        : ({} as Record<string, DailyModeQueue>),
    [seed],
  );

  const activeDailyQueue: DailyModeQueue =
    (activeDailyMode ? dailyQueuesByMode[activeDailyMode.id] : undefined) ?? {
      scenarios: [],
      sourceDateKey: null,
      isCarryForward: false,
    };
  const dailyQueue = activeDailyQueue.scenarios;

  // Per-mode question counts for today (drives the mode-picker cards)
  const dailyModeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of DAILY_MODES) {
      counts[m.id] = dailyQueuesByMode[m.id]?.scenarios.length ?? 0;
    }
    return counts;
  }, [dailyQueuesByMode]);

  // Active run state
  const [queue, setQueue] = useState<Scenario[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [currentNodeKey, setCurrentNodeKey] = useState('root');
  const [score, setScore] = useState(0);
  const [records, setRecords] = useState<DecisionRecord[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [remainingMs, setRemainingMs] = useState(REACTION_WINDOW_MS);
  const [pendingNextNode, setPendingNextNode] = useState<string | null>(null);
  const [lastRecord, setLastRecord] = useState<DecisionRecord | null>(null);

  // Refs for cancellable timers & race-free transitions
  const streamTimersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerStartRef = useRef<number>(0);
  const logIdRef = useRef<number>(1);
  const decisionLockedRef = useRef<boolean>(false);
  const phaseRef = useRef<GamePhase>(phase);
  const soundEnabledRef = useRef<boolean>(prefs.soundEnabled);

  phaseRef.current = phase;
  soundEnabledRef.current = prefs.soundEnabled;

  // Apply theme, font, and CRT overlay to root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', prefs.themeId);
    document.documentElement.setAttribute('data-font', prefs.fontId);
    document.body.classList.toggle('crt-enabled', prefs.crtEnabled);
    savePreferences(prefs);
  }, [prefs]);

  // Keep theme synced with OS preference when user has not overridden manually
  useEffect(() => {
    if (!prefs.themeFollowsSystem || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      setPrefs((prev) =>
        prev.themeFollowsSystem
          ? {...prev, themeId: e.matches ? 'obsidian' : 'solarized-light'}
          : prev,
      );
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [prefs.themeFollowsSystem]);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMsg(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  const clearRunTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamTimersRef.current.forEach((id) => window.clearTimeout(id));
    streamTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearRunTimers();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearRunTimers]);

  const appendLog = useCallback((text: string, tone: LogEntry['tone']) => {
    const id = logIdRef.current++;
    setLogs((prev) => [...prev, {id, text, tone}]);
  }, []);

  const startApprovalGate = useCallback(
    (scenario: Scenario, nodeKey: string) => {
      const node = scenario.nodes[nodeKey];
      if (!node) return;
      decisionLockedRef.current = false;
      setPhase('approval');
      setRemainingMs(REACTION_WINDOW_MS);
      appendLog(`[${scenario.agent}] PAUSED: approval required for ${node.tool}`, 'warn');

      if (soundEnabledRef.current) {
        terminalSound.gatePrompt();
      }

      timerStartRef.current = performance.now();
    },
    [appendLog],
  );

  const loadScenarioNode = useCallback(
    (targetQueue: Scenario[], index: number, nodeKey: string, isFreshScenario: boolean) => {
      clearRunTimers();
      const scenario = targetQueue[index];
      if (!scenario || !scenario.nodes[nodeKey]) return;

      setQueueIndex(index);
      setCurrentNodeKey(nodeKey);
      setLastRecord(null);
      setPendingNextNode(null);
      setPhase('streaming');

      if (isFreshScenario) {
        setLogs([
          {
            id: logIdRef.current++,
            text: `$ ${scenario.agent} --prompt "${scenario.prompt}"`,
            tone: 'prompt',
          },
        ]);
        scenario.logs.forEach((line, idx) => {
          const id = window.setTimeout(() => appendLog(line, 'muted'), (idx + 1) * 280);
          streamTimersRef.current.push(id);
        });
        const gateId = window.setTimeout(
          () => startApprovalGate(scenario, nodeKey),
          (scenario.logs.length + 1) * 300,
        );
        streamTimersRef.current.push(gateId);
      } else {
        const node = scenario.nodes[nodeKey];
        appendLog(`[${scenario.agent}] branching => ${node.branchTag}`, 'branch');
        const gateId = window.setTimeout(() => startApprovalGate(scenario, nodeKey), 360);
        streamTimersRef.current.push(gateId);
      }
    },
    [appendLog, clearRunTimers, startApprovalGate],
  );

  const startRun = useCallback(
    (nextQueue: Scenario[]) => {
      if (nextQueue.length === 0) return;
      clearRunTimers();
      if (soundEnabledRef.current) terminalSound.click();
      setQueue(nextQueue);
      setQueueIndex(0);
      setScore(0);
      setRecords([]);
      setLastRecord(null);
      setPendingNextNode(null);
      loadScenarioNode(nextQueue, 0, 'root', true);
    },
    [clearRunTimers, loadScenarioNode],
  );

  const handleDecision = useCallback(
    (decision: UserDecision, forcedMs?: number) => {
      if (phaseRef.current !== 'approval' || decisionLockedRef.current) return;
      decisionLockedRef.current = true;
      clearRunTimers();

      const scenario = queue[queueIndex];
      const node = scenario?.nodes[currentNodeKey];
      if (!scenario || !node) return;

      const reactionMs =
        forcedMs !== undefined
          ? forcedMs
          : Math.min(
              REACTION_WINDOW_MS,
              Math.max(0, Math.round(performance.now() - timerStartRef.current)),
            );

      const result = evaluateDecision(decision, node.expected, reactionMs);
      const nextNodeKey =
        decision === 'approve'
          ? node.onApprove
          : decision === 'reject'
            ? node.onReject
            : node.onApprove ?? node.onReject;

      const record: DecisionRecord = {
        scenarioId: scenario.id,
        category: scenario.category,
        scenarioTitle: scenario.title,
        agent: scenario.agent,
        nodeId: node.id,
        branchTag: node.branchTag,
        decision,
        expected: node.expected,
        correct: result.correct,
        timeout: result.timeout,
        reactionMs,
        points: result.points,
        emoji: result.emoji,
      };

      setScore((prev) => prev + result.points);
      setRecords((prev) => [...prev, record]);
      setLastRecord(record);
      setPendingNextNode(nextNodeKey);
      setRemainingMs(Math.max(0, REACTION_WINDOW_MS - reactionMs));
      setPhase('debrief');

      appendLog(
        `[operator] ${decision.toUpperCase()} in ${(reactionMs / 1000).toFixed(2)}s -> ${result.emoji} +${result.points} pts`,
        result.correct ? 'ok' : 'bad',
      );

      if (soundEnabledRef.current) {
        if (!result.correct) {
          terminalSound.wrong();
        } else if (result.fast) {
          terminalSound.correctFast();
        } else {
          terminalSound.correctSlow();
        }
      }
    },
    [appendLog, clearRunTimers, currentNodeKey, queue, queueIndex],
  );

  useEffect(() => {
    if (phase !== 'approval') return;

    const tick = (now: number) => {
      if (phaseRef.current !== 'approval') return;
      const elapsed = now - timerStartRef.current;
      const left = Math.max(0, REACTION_WINDOW_MS - elapsed);
      setRemainingMs(left);
      if (left <= 0) {
        handleDecision('timeout', REACTION_WINDOW_MS);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [phase, handleDecision]);

  const finishRun = useCallback(() => {
    clearRunTimers();
    setPhase('summary');
    if (soundEnabledRef.current) terminalSound.complete();
  }, [clearRunTimers]);

  const handleAdvanceDebrief = useCallback(() => {
    if (phaseRef.current !== 'debrief') return;
    if (soundEnabledRef.current) terminalSound.click();

    if (pendingNextNode) {
      loadScenarioNode(queue, queueIndex, pendingNextNode, false);
      return;
    }
    if (queueIndex + 1 < queue.length) {
      loadScenarioNode(queue, queueIndex + 1, 'root', true);
      return;
    }
    finishRun();
  }, [finishRun, loadScenarioNode, pendingNextNode, queue, queueIndex]);

  const returnToBriefing = useCallback(() => {
    clearRunTimers();
    setPhase('briefing');
    setLastRecord(null);
    setPendingNextNode(null);
  }, [clearRunTimers]);

  const handleSwitchMode = useCallback(
    (nextMode: GameMode) => {
      if (nextMode === 'freeplay' && !freeplayEnabled) return;
      setMode(nextMode);
      if (phaseRef.current !== 'briefing') {
        returnToBriefing();
      }
    },
    [freeplayEnabled, returnToBriefing],
  );

  const handleSelectDailyMode = useCallback(
    (modeId: string) => {
      setPrefs((prev) => (prev.dailyModeId === modeId ? prev : {...prev, dailyModeId: modeId}));
      if (phaseRef.current !== 'briefing') {
        returnToBriefing();
      }
    },
    [returnToBriefing],
  );

  const handleToggleFreeplayFlag = useCallback(() => {
    setFreeplayEnabled((prev) => {
      const next = !prev;
      if (!next && mode === 'freeplay') {
        setMode('daily');
        if (phaseRef.current !== 'briefing') {
          returnToBriefing();
        }
      }
      showToast(`Freeplay mode ${next ? 'enabled' : 'disabled'}`);
      return next;
    });
  }, [mode, returnToBriefing, showToast]);

  const handleTogglePrimaryTheme = useCallback(() => {
    setPrefs((prev) => {
      const currentlyLight = getThemeMeta(prev.themeId as ThemeId).polarity === 'light';
      return {
        ...prev,
        themeId: currentlyLight ? 'obsidian' : 'solarized-light',
        themeFollowsSystem: false,
      };
    });
  }, []);

  const handleSelectTheme = useCallback((themeId: ThemeId) => {
    setPrefs((prev) => ({...prev, themeId, themeFollowsSystem: false}));
  }, []);

  const handleSelectSystemTheme = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      themeId: getSystemThemeId(),
      themeFollowsSystem: true,
    }));
    showToast('Theme synced to system preference');
  }, [showToast]);

  const handleSelectFont = useCallback((fontId: TerminalFontId) => {
    setPrefs((prev) => ({...prev, fontId}));
  }, []);

  const handleResetDebugDefaults = useCallback(() => {
    setPrefs(getDefaultPrefs());
    setFreeplayEnabled(APP_CONFIG.features.freeplay);
    if (!APP_CONFIG.features.freeplay) {
      setMode('daily');
    }
    showToast('Reset theme, font, and flags to defaults');
  }, [showToast]);

  const handleToggleCategory = useCallback((categoryId: string) => {
    setSelectedCategories((prev) => {
      if (prev.includes(categoryId)) {
        return prev.filter((id) => id !== categoryId);
      }
      if (prev.length >= FREEPLAY_CATEGORY_LIMIT) {
        showToast(`Select up to ${FREEPLAY_CATEGORY_LIMIT} categories`);
        return prev;
      }
      return [...prev, categoryId];
    });
  }, [showToast]);

  const handleStartMix = useCallback(() => {
    const mix = buildMixedQueue(SCENARIOS, selectedCategories, FREEPLAY_MIX_SIZE);
    startRun(mix);
  }, [selectedCategories, startRun]);

  // Global keyboard-first shortcuts scoped cleanly by phase
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      if (debugOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setDebugOpen(false);
        }
        return;
      }

      const key = e.key.toLowerCase();
      if (phaseRef.current === 'approval') {
        if (key === 'y' || e.key === 'Enter') {
          e.preventDefault();
          handleDecision('approve');
        } else if (key === 'n' || e.key === 'Escape') {
          e.preventDefault();
          handleDecision('reject');
        }
      } else if (phaseRef.current === 'debrief') {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          handleAdvanceDebrief();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [debugOpen, handleAdvanceDebrief, handleDecision]);

  const summaryData = useMemo(() => {
    const total = records.length || 1;
    const correctCount = records.filter((r) => r.correct).length;
    const fastCount = records.filter((r) => r.emoji === '🟩').length;
    const accuracy = correctCount / total;
    const avgSec = records.reduce((sum, r) => sum + r.reactionMs, 0) / total / 1000;
    const archetype = getArchetype(accuracy, avgSec, score);
    const uniqueCats = Array.from(new Set(queue.map((s) => s.category)));
    const categoryLabel =
      uniqueCats.length === 1
        ? getCategoryMeta(uniqueCats[0])?.shortLabel ?? uniqueCats[0]
        : uniqueCats.length <= 3
          ? uniqueCats.map((id) => getCategoryMeta(id)?.shortLabel ?? id).join('+')
          : 'Mixed';
    const shareText = formatShareText({
      mode,
      seed,
      archetype,
      records,
      score,
      accuracy,
      avgSec,
      categoryLabel,
      dailyModeLabel: mode === 'daily' ? activeDailyMode?.label : undefined,
    });
    return {accuracy, avgSec, fastCount, archetype, shareText};
  }, [mode, queue, records, score, seed, activeDailyMode]);

  const handleCopyShare = useCallback(async () => {
    if (!seed) return; // Guard: seed not yet loaded
    const ok = await copyTextSafely(summaryData.shareText);
    trackEvent('copy_result', {
      game_mode: mode,
      daily_mode: mode === 'daily' ? (activeDailyMode?.id ?? '') : '',
      success: ok,
    });
    showToast(ok ? 'Share result copied to clipboard' : 'Could not copy automatically');
  }, [showToast, summaryData.shareText, seed, mode, activeDailyMode]);

  // GA4: fire once when a run reaches the summary (result) screen
  useEffect(() => {
    if (phase !== 'summary') return;
    trackEvent('run_completed', {
      game_mode: mode,
      daily_mode: mode === 'daily' ? (activeDailyMode?.id ?? '') : '',
      score,
      questions_answered: records.length,
      correct_count: records.filter((r) => r.correct).length,
    });
  }, [phase, mode, activeDailyMode, score, records]);

  const activeScenario = queue[queueIndex];
  const activeNode = activeScenario?.nodes[currentNodeKey];
  const hasNextScenario = queueIndex + 1 < queue.length;
  const branchLabel = getBranchDestinationLabel(pendingNextNode, hasNextScenario);
  const nextButtonLabel = pendingNextNode
    ? 'Follow Branch'
    : hasNextScenario
      ? 'Next Scenario'
      : 'View Report';

  return (
    <div className="min-h-screen flex flex-col bg-term-bg text-term-text">
      <div className="crt-overlay" aria-hidden="true" />

      {!seed ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-term-text/60 text-sm">Loading daily challenge...</div>
        </div>
      ) : (
        <>
          <Header
            mode={freeplayEnabled ? mode : 'daily'}
            freeplayEnabled={freeplayEnabled}
            showDebugButton={APP_CONFIG.features.debugMenu}
            themeId={prefs.themeId as ThemeId}
            crtEnabled={prefs.crtEnabled}
            soundEnabled={prefs.soundEnabled}
            onGoHome={returnToBriefing}
            onSelectMode={handleSwitchMode}
            onOpenDebug={() => setDebugOpen(true)}
            onToggleTheme={handleTogglePrimaryTheme}
            onToggleCrt={() => setPrefs((p) => ({...p, crtEnabled: !p.crtEnabled}))}
            onToggleSound={() => setPrefs((p) => ({...p, soundEnabled: !p.soundEnabled}))}
          />

          <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 py-4 sm:py-8">
            {phase === 'briefing' && (
              <BriefingView
                mode={mode}
                freeplayEnabled={freeplayEnabled}
                seed={seed}
                categories={CATEGORIES}
                allScenarios={SCENARIOS}
                dailyQueue={dailyQueue}
                dailySetSourceDateKey={activeDailyQueue.sourceDateKey}
                dailySetIsCarryForward={activeDailyQueue.isCarryForward}
                dailyModes={DAILY_MODES}
                activeDailyModeId={activeDailyMode?.id ?? ''}
                dailyModeCounts={dailyModeCounts}
                selectedCategories={selectedCategories}
                loadErrors={SCENARIO_LOAD_ERRORS}
                onSwitchMode={handleSwitchMode}
                onSelectDailyMode={handleSelectDailyMode}
                onToggleCategory={handleToggleCategory}
                onClearCategories={() => setSelectedCategories([])}
                onStartDaily={() => {
                  trackEvent('daily_run_start', {
                    mode: activeDailyMode?.id ?? '',
                    question_count: dailyQueue.length,
                  });
                  startRun(dailyQueue);
                }}
                onStartMix={handleStartMix}
                onStartSingleScenario={(sc) => startRun([sc])}
              />
            )}

        {(phase === 'streaming' || phase === 'approval' || phase === 'debrief') &&
          activeScenario &&
          activeNode && (
            <TerminalView
              scenario={activeScenario}
              node={activeNode}
              phase={phase}
              queueIndex={queueIndex}
              queueLength={queue.length}
              score={score}
              logs={logs}
              records={records}
              lastRecord={lastRecord}
              branchLabel={branchLabel}
              nextButtonLabel={nextButtonLabel}
              remainingMs={remainingMs}
              reportIssueUrl={
                activeScenario && activeNode
                  ? buildQuestionIssueUrl({
                      scenario: activeScenario,
                      node: activeNode,
                      modeLabel: mode === 'daily' ? (activeDailyMode?.label ?? null) : null,
                      seed,
                      queueIndex,
                      queueLength: queue.length,
                    })
                  : ''
              }
              onApprove={() => handleDecision('approve')}
              onReject={() => handleDecision('reject')}
              onNext={handleAdvanceDebrief}
              onAbort={returnToBriefing}
            />
          )}

        {phase === 'summary' && (
          <SummaryView
            mode={mode}
            seed={seed}
            dailyModeLabel={mode === 'daily' ? activeDailyMode?.label : undefined}
            archetype={summaryData.archetype}
            score={score}
            accuracy={summaryData.accuracy}
            avgSec={summaryData.avgSec}
            fastCount={summaryData.fastCount}
            records={records}
            shareText={summaryData.shareText}
            onCopyShare={() => void handleCopyShare()}
            onReturnBriefing={returnToBriefing}
          />
        )}
      </main>

      <Footer />

      {APP_CONFIG.features.debugMenu && (
        <DebugMenu
          open={debugOpen}
          freeplayEnabled={freeplayEnabled}
          themeId={prefs.themeId as ThemeId}
          themeFollowsSystem={prefs.themeFollowsSystem}
          fontId={prefs.fontId as TerminalFontId}
          crtEnabled={prefs.crtEnabled}
          onClose={() => setDebugOpen(false)}
          onToggleFreeplay={handleToggleFreeplayFlag}
          onSelectTheme={handleSelectTheme}
          onSelectSystemTheme={handleSelectSystemTheme}
          onSelectFont={handleSelectFont}
          onToggleCrt={() => setPrefs((p) => ({...p, crtEnabled: !p.crtEnabled}))}
          onResetDefaults={handleResetDebugDefaults}
        />
      )}

          <Toast message={toastMsg} />
        </>
      )}
    </div>
  );
}
