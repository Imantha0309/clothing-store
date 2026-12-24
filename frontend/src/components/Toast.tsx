import { useEffect, useRef } from 'react';
import { cn } from '../lib/cn';

export type ToastTone = 'info' | 'success' | 'error';

type ToastProps = {
  open: boolean;
  message: string;
  tone?: ToastTone;
  onDismiss?: () => void;
  duration?: number;
  className?: string;
};

const tones: Record<ToastTone, string> = {
  info: 'border-dune/60 bg-obsidian text-ivory',
  success: 'border-deep-gold bg-ivory text-obsidian',
  error: 'border-ember bg-ember text-ivory',
};

export function Toast({
  open,
  message,
  tone = 'info',
  onDismiss,
  duration = 5000,
  className,
}: ToastProps) {
  const timerRef = useRef<number | null>(null);
  const remainingRef = useRef(duration);
  const startedAtRef = useRef(0);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = () => {
    if (!onDismiss || duration <= 0) {
      return;
    }
    clearTimer();
    startedAtRef.current = Date.now();
    timerRef.current = window.setTimeout(() => {
      onDismiss();
    }, remainingRef.current);
  };

  const pauseTimer = () => {
    if (timerRef.current === null) {
      return;
    }
    window.clearTimeout(timerRef.current);
    timerRef.current = null;
    remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startedAtRef.current));
  };

  useEffect(() => {
    if (!open) {
      clearTimer();
      return;
    }

    remainingRef.current = duration;
    startTimer();

    return clearTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, duration, onDismiss]);

  if (!open) {
    return null;
  }

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      onMouseEnter={pauseTimer}
      onMouseLeave={startTimer}
      onFocus={pauseTimer}
      onBlur={startTimer}
      className={cn(
        'flex max-w-sm animate-toast-in items-start gap-3 rounded-xl border px-4 py-3 font-ui text-sm shadow-lg',
        tones[tone],
        className,
      )}
    >
      <p className="flex-1">{message}</p>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="min-h-6 min-w-6 rounded-full border border-current px-2 text-xs font-semibold leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          ×
        </button>
      ) : null}
    </div>
  );
}
