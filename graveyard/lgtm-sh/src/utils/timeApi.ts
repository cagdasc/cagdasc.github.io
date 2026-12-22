/**
 * Fetches current UTC date from a trusted time API.
 * Falls back to client system time if the API is unreachable.
 */

const UTC_TIME_API = 'https://utctime.app/api/now';
const FALLBACK_TIMEOUT_MS = 3000;

export interface TimeResult {
  date: Date;
  source: 'api' | 'fallback';
}

/**
 * Fetches current UTC time from utctime.app.
 * Returns the date and a source indicator.
 */
export async function fetchUtcTime(): Promise<TimeResult> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FALLBACK_TIMEOUT_MS);

    const response = await fetch(UTC_TIME_API, {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    
    // Parse utc_iso: "2026-12-22T16:44:21Z"
    const date = new Date(data.utc_iso);
    
    // Validate the date is reasonable (not epoch 0 or invalid)
    if (isNaN(date.getTime()) || date.getFullYear() < 2020) {
      throw new Error('Invalid date from API');
    }

    return { date, source: 'api' };
  } catch (error) {
    console.warn('[LGTM.SH] Time API fetch failed, using client clock:', error);
    return { date: new Date(), source: 'fallback' };
  }
}