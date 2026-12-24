import {APP_CONFIG} from '../config/appConfig';
import {TERMINAL_FONTS, TERMINAL_THEMES, type ThemeId} from '../config/themes';
import type {UserPreferences} from '../types/game';

const PREFS_STORAGE_KEY = 'lgtm_sh_prefs_v3';

export function getSystemThemeId(): ThemeId {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'obsidian'
      : 'solarized-light';
  }
  return APP_CONFIG.defaults.themeId;
}

export function getDefaultPrefs(): UserPreferences {
  return {
    crtEnabled: APP_CONFIG.defaults.crtEnabled,
    soundEnabled: APP_CONFIG.defaults.soundEnabled,
    themeId: getSystemThemeId(),
    fontId: APP_CONFIG.defaults.fontId,
    themeFollowsSystem: true,
    dailyModeId: '',
  };
}

export function loadPreferences(): UserPreferences {
  const defaults = getDefaultPrefs();
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    const followsSystem =
      typeof parsed.themeFollowsSystem === 'boolean' ? parsed.themeFollowsSystem : true;
    const validTheme = TERMINAL_THEMES.some((t) => t.id === parsed.themeId);
    const validFont = TERMINAL_FONTS.some((f) => f.id === parsed.fontId);
    return {
      crtEnabled:
        typeof parsed.crtEnabled === 'boolean' ? parsed.crtEnabled : defaults.crtEnabled,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : defaults.soundEnabled,
      themeId: followsSystem
        ? getSystemThemeId()
        : validTheme && parsed.themeId
          ? parsed.themeId
          : defaults.themeId,
      fontId: validFont && parsed.fontId ? parsed.fontId : defaults.fontId,
      themeFollowsSystem: followsSystem,
      dailyModeId: typeof parsed.dailyModeId === 'string' ? parsed.dailyModeId : '',
    };
  } catch {
    return defaults;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage restrictions
  }
}
