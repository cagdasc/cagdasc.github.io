function parseBoolEnv(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === '') return fallback;
  return value.toLowerCase() === 'true' || value === '1';
}

/**
 * TEMPORARY: read a boolean feature flag from the URL query string.
 * Returns undefined when the param is absent so the env flag applies.
 * e.g. ?freeplay=1 enables it, ?freeplay=0 force-disables it.
 */
function parseBoolParam(name: string): boolean | undefined {
  if (typeof window === 'undefined') return undefined;
  const value = new URLSearchParams(window.location.search).get(name);
  if (value === null) return undefined;
  if (value === '') return true; // bare ?freeplay means enabled
  return value.toLowerCase() === 'true' || value === '1';
}

const rawEnv = import.meta.env.VITE_APP_ENV ?? import.meta.env.MODE ?? 'development';
const isProd = rawEnv === 'production' || import.meta.env.PROD === true;

export const APP_CONFIG = {
  env: isProd ? ('production' as const) : ('development' as const),
  isProd,
  isDev: !isProd,
  /**
   * Central feature flags. Override via .env.development / .env.production
   * or toggle live during development using the Debug Menu.
   * TEMPORARY: freeplay can also be toggled per-page-load via the URL,
   * e.g. ?freeplay=1 (on) / ?freeplay=0 (off), which wins over the env flag.
   */
  features: {
    freeplay:
      parseBoolParam('freeplay') ??
      parseBoolEnv(import.meta.env.VITE_ENABLE_FREEPLAY, false),
    debugMenu: parseBoolEnv(import.meta.env.VITE_ENABLE_DEBUG_MENU, !isProd),
  },
  defaults: {
    themeId: 'obsidian' as const,
    fontId: 'jetbrains' as const,
    crtEnabled: false,
    soundEnabled: false,
  },
  /**
   * Developer details shown in the About section.
   * Update your display name spelling and LinkedIn handle here before deploying.
   */
  author: {
    name: 'Cagdas Caglak',
    websiteUrl: 'https://cagdas.caglak.cc',
    websiteLabel: 'cagdas.caglak.cc',
  },
} as const;
