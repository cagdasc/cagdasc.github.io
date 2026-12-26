import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activateAnalytics, initGA, stopAnalytics, trackEvent, trackPageView } from './analytics';
import { getAnalyticsConsent, setAnalyticsConsent } from './analyticsConsent';

test('analytics stays off until consent and stops after withdrawal', () => {
  const storage = new Map<string, string>();
  const scripts: { id: string; src: string }[] = [];
  let reloaded = false;
  const browser = {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    },
    location: {
      origin: 'https://example.test',
      pathname: '/blog',
      hash: '#secret',
      reload: () => { reloaded = true; },
    },
  };
  Object.defineProperty(globalThis, 'window', { value: browser, configurable: true });
  Object.defineProperty(globalThis, 'document', {
    value: {
      title: 'Blog',
      getElementById: (id: string) => scripts.find((script) => script.id === id),
      createElement: () => ({ id: '', src: '', async: false }),
      head: { appendChild: (script: { id: string; src: string }) => scripts.push(script) },
    },
    configurable: true,
  });

  assert.equal(getAnalyticsConsent(), null);
  initGA();
  trackPageView('#blog', 'Blog');
  trackEvent('test');
  assert.equal(scripts.length, 0);

  setAnalyticsConsent('denied');
  initGA();
  trackEvent('test');
  assert.equal(scripts.length, 0);

  setAnalyticsConsent('granted');
  activateAnalytics();
  assert.equal(scripts.length, 1);
  const dataLayer = (browser as unknown as { dataLayer: IArguments[] }).dataLayer;
  const pageView = Array.from(dataLayer).find((entry) => entry[0] === 'event' && entry[1] === 'page_view');
  assert.equal(pageView?.[2].page_location, 'https://example.test/blog');
  assert.equal(pageView?.[2].page_path, '#blog');

  setAnalyticsConsent('denied');
  const eventsBefore = dataLayer.length;
  trackEvent('test');
  assert.equal(dataLayer.length, eventsBefore);
  stopAnalytics();
  assert.equal(reloaded, true);
  assert.equal((browser as unknown as Record<string, unknown>)['ga-disable-G-VCQFW0JKFX'], true);
});
