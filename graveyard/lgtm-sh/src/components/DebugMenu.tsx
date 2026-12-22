import {Check, RotateCcw, SlidersHorizontal, X} from 'lucide-react';
import {APP_CONFIG} from '../config/appConfig';
import {
  TERMINAL_FONTS,
  TERMINAL_THEMES,
  type TerminalFontId,
  type ThemeId,
  type ThemeMeta,
} from '../config/themes';

interface DebugMenuProps {
  open: boolean;
  freeplayEnabled: boolean;
  themeId: ThemeId;
  themeFollowsSystem: boolean;
  fontId: TerminalFontId;
  crtEnabled: boolean;
  onClose: () => void;
  onToggleFreeplay: () => void;
  onSelectTheme: (themeId: ThemeId) => void;
  onSelectSystemTheme: () => void;
  onSelectFont: (fontId: TerminalFontId) => void;
  onToggleCrt: () => void;
  onResetDefaults: () => void;
}

function ThemeOption({
  theme,
  active,
  onSelect,
}: {
  theme: ThemeMeta;
  active: boolean;
  onSelect: (id: ThemeId) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(theme.id)}
      className={`btn-tactile w-full flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left ${
        active
          ? 'bg-term-elevated border-term-accent-border'
          : 'bg-term-well border-term-border hover:border-term-border-strong'
      }`}
      aria-pressed={active}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-term-heading">{theme.name}</span>
          {active && <Check className="w-3.5 h-3.5 text-term-accent-text" />}
        </div>
        <div className="text-[11px] text-term-muted truncate">{theme.origin}</div>
      </div>
      <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
        {theme.swatches.map((hex, idx) => (
          <span
            key={`${theme.id}-${idx}`}
            className="w-4 h-4 rounded-sm border border-black/15"
            style={{backgroundColor: hex}}
          />
        ))}
      </div>
    </button>
  );
}

export function DebugMenu({
  open,
  freeplayEnabled,
  themeId,
  themeFollowsSystem,
  fontId,
  crtEnabled,
  onClose,
  onToggleFreeplay,
  onSelectTheme,
  onSelectSystemTheme,
  onSelectFont,
  onToggleCrt,
  onResetDefaults,
}: DebugMenuProps) {
  if (!open) return null;

  const darkThemes = TERMINAL_THEMES.filter((t) => t.polarity === 'dark');
  const lightThemes = TERMINAL_THEMES.filter((t) => t.polarity === 'light');

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-end bg-black/50 backdrop-blur-sm p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="debug-menu-title"
    >
      <div className="w-full max-w-md max-h-[calc(100vh-2rem)] overflow-y-auto term-scroll rounded-xl bg-term-panel border border-term-border shadow-2xl p-5 space-y-5">
        <div className="flex items-center justify-between border-b border-term-border pb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-term-accent-text" />
            <h2 id="debug-menu-title" className="text-sm font-bold text-term-heading">
              Debug Menu
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-term-muted hover:text-term-heading p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-term-accent"
            aria-label="Close debug menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feature Flags */}
        <section className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <h3 className="text-xs font-semibold text-term-heading">Feature Flags</h3>
            <span className="font-mono text-[11px] text-term-muted">
              env: {APP_CONFIG.env}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleFreeplay}
            className="w-full flex items-center justify-between gap-3 rounded-lg bg-term-well border border-term-border hover:border-term-border-strong px-3.5 py-3 text-left transition-colors"
            aria-pressed={freeplayEnabled}
          >
            <div>
              <div className="text-xs font-semibold text-term-heading">Freeplay Mode</div>
              <div className="text-[11px] text-term-muted font-mono mt-0.5">
                default in {APP_CONFIG.env}: {String(APP_CONFIG.features.freeplay)}
              </div>
            </div>
            <span
              className={`font-mono text-xs font-bold px-2.5 py-1 rounded border transition-colors ${
                freeplayEnabled
                  ? 'bg-term-accent-soft border-term-accent-border text-term-accent-text'
                  : 'bg-term-elevated border-term-border text-term-muted'
              }`}
            >
              {freeplayEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleCrt}
            className="w-full flex items-center justify-between gap-3 rounded-lg bg-term-well border border-term-border hover:border-term-border-strong px-3.5 py-2.5 text-left transition-colors"
            aria-pressed={crtEnabled}
          >
            <div className="text-xs font-semibold text-term-heading">CRT Scanlines</div>
            <span
              className={`font-mono text-xs font-bold px-2.5 py-1 rounded border transition-colors ${
                crtEnabled
                  ? 'bg-term-accent-soft border-term-accent-border text-term-accent-text'
                  : 'bg-term-elevated border-term-border text-term-muted'
              }`}
            >
              {crtEnabled ? 'ON' : 'OFF'}
            </span>
          </button>
        </section>

        {/* System & Dark Themes */}
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-term-heading">Dark Themes</h3>
            <button
              type="button"
              onClick={onSelectSystemTheme}
              className={`font-mono text-[11px] px-2 py-0.5 rounded border transition-colors ${
                themeFollowsSystem
                  ? 'bg-term-accent-soft border-term-accent-border text-term-accent-text font-semibold'
                  : 'bg-term-well border-term-border text-term-muted hover:text-term-heading'
              }`}
              aria-pressed={themeFollowsSystem}
            >
              System: {themeFollowsSystem ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {darkThemes.map((theme) => (
              <ThemeOption
                key={theme.id}
                theme={theme}
                active={theme.id === themeId}
                onSelect={onSelectTheme}
              />
            ))}
          </div>
        </section>

        {/* Light Themes */}
        <section className="space-y-2">
          <div className="flex items-baseline justify-between">
            <h3 className="text-xs font-semibold text-term-heading">Light Themes</h3>
            <span className="font-mono text-[11px] text-term-muted">
              {lightThemes.length} palettes
            </span>
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {lightThemes.map((theme) => (
              <ThemeOption
                key={theme.id}
                theme={theme}
                active={theme.id === themeId}
                onSelect={onSelectTheme}
              />
            ))}
          </div>
        </section>

        {/* Terminal Fonts */}
        <section className="space-y-2">
          <div className="flex items-baseline justify-between">
            <h3 className="text-xs font-semibold text-term-heading">Terminal Font</h3>
            <span className="font-mono text-[11px] text-term-muted">live preview</span>
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            {TERMINAL_FONTS.map((font) => {
              const active = font.id === fontId;
              return (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => onSelectFont(font.id)}
                  className={`btn-tactile w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left ${
                    active
                      ? 'bg-term-elevated border-term-accent-border'
                      : 'bg-term-well border-term-border hover:border-term-border-strong'
                  }`}
                  aria-pressed={active}
                >
                  <div className="min-w-0">
                    <div
                      className="text-xs font-semibold text-term-heading"
                      style={{fontFamily: font.family}}
                    >
                      {font.name}
                    </div>
                    <div className="text-[11px] text-term-muted">{font.note}</div>
                  </div>
                  {active && <Check className="w-3.5 h-3.5 text-term-accent-text shrink-0" />}
                </button>
              );
            })}
          </div>
        </section>

        <div className="pt-2 border-t border-term-border flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onResetDefaults}
            className="text-xs text-term-muted hover:text-term-heading flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset defaults</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile px-4 py-1.5 rounded-lg bg-term-accent hover:bg-term-accent-hover text-term-accent-contrast font-bold text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
