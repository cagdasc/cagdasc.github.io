import {ExternalLink, Globe} from 'lucide-react';
import {APP_CONFIG} from '../config/appConfig';
import {PrivacySettingsButton} from '../../../../src/components/AnalyticsConsent';

export function Footer() {
  const {name, websiteUrl, websiteLabel} = APP_CONFIG.author;

  return (
    <footer className="border-t border-term-border bg-term-bg/90 pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-term-muted">
        <div className="space-y-0.5">
          <div className="font-semibold text-term-heading">About</div>
          <p className="leading-relaxed">
            Built by <span className="text-term-heading font-medium">{name}</span> for developers
            who review agent tool calls before hitting enter.
          </p>
        </div>

        <PrivacySettingsButton />

        <a
          href={websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 font-mono text-term-info hover:text-term-accent-text transition-colors underline-offset-4 hover:underline shrink-0"
        >
          <Globe className="w-3.5 h-3.5 shrink-0" />
          <span>{websiteLabel}</span>
          <ExternalLink className="w-3 h-3 shrink-0 opacity-80" />
        </a>
      </div>
    </footer>
  );
}
