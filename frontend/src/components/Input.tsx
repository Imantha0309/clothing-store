import type { InputHTMLAttributes } from 'react';
import { useId } from 'react';
import { cn } from '../lib/cn';

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
};

export function Input({ id, label, hint, error, className, required, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex w-full flex-col gap-1.5">
      <label htmlFor={inputId} className="label-caps text-obsidian">
        {label}
        {required ? <span className="text-ember"> *</span> : null}
      </label>
      <input
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'w-full rounded-lg border bg-ivory px-4 py-3 font-ui text-sm text-obsidian placeholder:text-obsidian/55 transition-colors duration-200 focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:border-obsidian/15 disabled:bg-dune/15 disabled:text-obsidian/60 motion-reduce:transition-none',
          error
            ? 'border-ember focus:border-ember focus-visible:ring-ember/35'
            : 'border-obsidian/30 focus:border-deep-gold focus-visible:ring-deep-gold/35',
          className,
        )}
        {...props}
      />
      {hint ? (
        <p id={hintId} className="text-xs text-obsidian/70">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs font-medium text-ember">
          {error}
        </p>
      ) : null}
    </div>
  );
}
