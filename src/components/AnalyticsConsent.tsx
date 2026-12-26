import { useEffect, useState } from 'react';
import { activateAnalytics, stopAnalytics } from '../utils/analytics';
import {
  ANALYTICS_CONSENT_KEY,
  getAnalyticsConsent,
  setAnalyticsConsent,
  type AnalyticsConsent,
} from '../utils/analyticsConsent';
import './analyticsConsent.css';

const OPEN_SETTINGS_EVENT = 'open-analytics-settings';

export function PrivacySettingsButton() {
  return (
    <button type="button" className="privacy-settings-button" onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}>
      Privacy settings
    </button>
  );
}

export function AnalyticsConsentBanner() {
  const [open, setOpen] = useState(() => getAnalyticsConsent() === null);

  useEffect(() => {
    const openSettings = () => setOpen(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== ANALYTICS_CONSENT_KEY && event.key !== null) return;
      if (getAnalyticsConsent() !== 'granted') {
        stopAnalytics();
        setOpen(getAnalyticsConsent() === null);
      } else {
        setOpen(false);
        activateAnalytics();
      }
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, openSettings);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(OPEN_SETTINGS_EVENT, openSettings);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const choose = (choice: AnalyticsConsent) => {
    const previous = getAnalyticsConsent();
    setAnalyticsConsent(choice);
    setOpen(false);
    if (choice === 'granted' && previous !== 'granted') activateAnalytics();
    if (choice === 'denied') stopAnalytics();
  };

  if (!open) return null;

  return (
    <section className="analytics-consent no-print" role="region" aria-label="Analytics privacy choices">
      <div>
        <h2>Analytics privacy</h2>
        <p>
          With your permission, Google Analytics helps us understand visits and interactions.
          It may use cookies and receive device and usage information. Essential local storage
          remembers your settings. You can change your choice anytime in Privacy settings.{' '}
          <a href="/privacy.html">Privacy notice</a>
        </p>
      </div>
      <div className="analytics-consent-actions">
        <button type="button" onClick={() => choose('denied')}>Reject analytics</button>
        <button type="button" onClick={() => choose('granted')}>Accept analytics</button>
      </div>
    </section>
  );
}
