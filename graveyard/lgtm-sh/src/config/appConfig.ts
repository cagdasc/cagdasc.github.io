function parseBoolEnv(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === '') return fallback;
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
   */
  features: {
    freeplay: parseBoolEnv(import.meta.env.VITE_ENABLE_FREEPLAY, false),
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
