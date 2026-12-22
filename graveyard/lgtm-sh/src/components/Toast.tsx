import {Check} from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({message}: ToastProps) {
  const visible = Boolean(message);
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 pointer-events-none transition-all duration-200 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      }`}
    >
      <div className="bg-term-elevated border border-term-accent-border text-term-heading px-4 py-2.5 rounded-lg shadow-xl text-xs sm:text-sm font-mono flex items-center gap-2">
        <Check className="w-4 h-4 text-term-accent-text shrink-0" />
        <span>{message ?? ''}</span>
      </div>
    </div>
  );
}
