import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'dark' | 'link';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
  children: ReactNode;
};

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-ui text-xs font-semibold uppercase tracking-[0.2em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-gold disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-obsidian px-6 py-3 text-ivory hover:bg-ember',
  secondary:
    'border border-obsidian/40 px-6 py-3 text-obsidian hover:border-deep-gold hover:text-deep-gold',
  ghost: 'px-6 py-3 text-obsidian hover:bg-dune/25 hover:text-obsidian',
  dark: 'bg-gold px-6 py-3 text-obsidian hover:bg-dune focus-visible:outline-gold',
  link: 'p-0 text-deep-gold underline underline-offset-4 hover:text-obsidian',
};

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(base, variants[variant], className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
        />
      ) : null}
      {children}
    </button>
  );
}
