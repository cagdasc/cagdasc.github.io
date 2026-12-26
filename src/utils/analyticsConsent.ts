export type AnalyticsConsent = 'granted' | 'denied';

export const ANALYTICS_CONSENT_KEY = 'analytics-consent';

let sessionConsent: AnalyticsConsent | null = null;
let useSessionConsent = false;

export function getAnalyticsConsent(): AnalyticsConsent | null {
  if (typeof window === 'undefined') return null;
  if (useSessionConsent) return sessionConsent;
  try {
    const stored = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
    if (stored === 'granted' || stored === 'denied') return stored;
    return null;
  } catch {
    return sessionConsent;
  }
}

export function setAnalyticsConsent(value: AnalyticsConsent): void {
  sessionConsent = value;
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
    useSessionConsent = false;
  } catch {
    useSessionConsent = true;
  }
}
