import {Moon, SlidersHorizontal, Sun, Volume2, VolumeX} from 'lucide-react';
import {getThemeMeta, type ThemeId} from '../config/themes';
import type {GameMode} from '../types/game';

interface HeaderProps {
  mode: GameMode;
  freeplayEnabled: boolean;
  showDebugButton: boolean;
  themeId: ThemeId;
  crtEnabled: boolean;
  soundEnabled: boolean;
  onGoHome: () => void;
  onSelectMode: (mode: GameMode) => void;
  onOpenDebug: () => void;
  onToggleTheme: () => void;
  onToggleCrt: () => void;
  onToggleSound: () => void;
}

export function Header({
  mode,
  freeplayEnabled,
  showDebugButton,
  themeId,
  crtEnabled,
  soundEnabled,
  onGoHome,
  onSelectMode,
  onOpenDebug,
  onToggleTheme,
  onToggleCrt,
  onToggleSound,
}: HeaderProps) {
  const isLight = getThemeMeta(themeId).polarity === 'light';

  return (
    <header className="sticky top-0 z-30 bg-term-bg/95 backdrop-blur border-b border-term-border">
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-14 flex items-center justify-between gap-2.5 sm:gap-8">
        <button
          type="button"
          onClick={onGoHome}
          className="font-mono font-bold text-base tracking-tight text-term-heading hover:text-term-accent-text transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-term-accent rounded px-1 -ml-1 min-h-[40px] flex items-center term-glow"
          title="Return to briefing"
        >
          LGTM.SH
        </button>

        {freeplayEnabled && (
          <nav className="flex items-center gap-3.5 sm:gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => onSelectMode('daily')}
              className={`whitespace-nowrap shrink-0 transition-colors py-1.5 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-term-accent rounded-sm ${
                mode === 'daily'
                  ? 'text-term-accent-text border-term-accent'
                  : 'text-term-muted border-transparent hover:text-term-heading'
              }`}
            >
              Daily
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('freeplay')}
              className={`whitespace-nowrap shrink-0 transition-colors py-1.5 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-term-accent rounded-sm ${
                mode === 'freeplay'
                  ? 'text-term-accent-text border-term-accent'
                  : 'text-term-muted border-transparent hover:text-term-heading'
              }`}
            >
              Freeplay
            </button>
          </nav>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="btn-tactile min-w-[38px] min-h-[38px] rounded-md border border-term-border bg-term-panel hover:border-term-accent-border text-term-text hover:text-term-heading text-xs flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-term-accent"
            aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            title={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
          >
            {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {showDebugButton && (
            <button
              type="button"
              onClick={onOpenDebug}
              className="btn-tactile px-2.5 min-h-[38px] rounded-md border border-term-border bg-term-panel hover:border-term-accent-border text-term-text hover:text-term-heading text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-term-accent"
              aria-label="Open debug menu"
              title="Open theme & feature flag debug menu"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Debug</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleCrt}
            className={`hidden sm:inline-flex items-center justify-center btn-tactile px-2.5 min-h-[38px] rounded-md border text-xs font-mono font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-term-accent ${
              crtEnabled
                ? 'bg-term-accent-soft border-term-accent-border text-term-accent-text'
                : 'bg-term-panel border-term-border text-term-muted hover:text-term-heading'
            }`}
            aria-pressed={crtEnabled}
            title="Toggle CRT scanlines"
          >
            CRT
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`btn-tactile min-w-[38px] min-h-[38px] flex items-center justify-center rounded-md border text-xs whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-term-accent ${
              soundEnabled
                ? 'bg-term-accent-soft border-term-accent-border text-term-accent-text'
                : 'bg-term-panel border-term-border text-term-muted hover:text-term-heading'
            }`}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound on' : 'Sound off'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
