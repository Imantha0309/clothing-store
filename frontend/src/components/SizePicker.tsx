import { useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { cn } from '../lib/cn';

export type SizeOption = string | { value: string; disabled?: boolean };

type SizePickerProps = {
  label: ReactNode;
  sizes: SizeOption[];
  value: string | null;
  onChange: (size: string) => void;
  className?: string;
};

function normalize(option: SizeOption): { value: string; disabled: boolean } {
  return typeof option === 'string' ? { value: option, disabled: false } : { value: option.value, disabled: Boolean(option.disabled) };
}

export function SizePicker({ label, sizes, value, onChange, className }: SizePickerProps) {
  const options = sizes.map(normalize);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const labelId = useRef(`size-picker-${Math.random().toString(36).slice(2, 9)}`).current;

  const enabledIndexes = options
    .map((option, index) => (option.disabled ? -1 : index))
    .filter((index) => index >= 0);

  const selectedIndex = options.findIndex((option) => option.value === value && !option.disabled);
  const tabbableIndex = selectedIndex >= 0 ? selectedIndex : (enabledIndexes[0] ?? -1);

  const focusAndSelect = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) {
      return;
    }
    onChange(option.value);
    refs.current[index]?.focus();
  };

  const move = (fromIndex: number, direction: 1 | -1) => {
    if (enabledIndexes.length === 0) {
      return;
    }
    const currentPosition = enabledIndexes.indexOf(fromIndex);
    const base = currentPosition === -1 ? 0 : currentPosition;
    const nextPosition = (base + direction + enabledIndexes.length) % enabledIndexes.length;
    focusAndSelect(enabledIndexes[nextPosition]);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        move(index, 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        move(index, -1);
        break;
      case 'Home':
        event.preventDefault();
        if (enabledIndexes.length > 0) {
          focusAndSelect(enabledIndexes[0]);
        }
        break;
      case 'End':
        event.preventDefault();
        if (enabledIndexes.length > 0) {
          focusAndSelect(enabledIndexes[enabledIndexes.length - 1]);
        }
        break;
      case ' ':
      case 'Enter':
        event.preventDefault();
        focusAndSelect(index);
        break;
      default:
        break;
    }
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <p id={labelId} className="label-caps text-obsidian">
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={labelId} className="flex flex-wrap gap-2">
        {options.map((option, index) => {
          const checked = option.value === value && !option.disabled;
          return (
            <button
              key={option.value}
              ref={(element) => {
                refs.current[index] = element;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              disabled={option.disabled}
              tabIndex={index === tabbableIndex ? 0 : -1}
              onClick={() => focusAndSelect(index)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={cn(
                'min-h-11 min-w-11 rounded-full border px-4 font-ui text-xs font-semibold uppercase tracking-[0.15em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-gold motion-reduce:transition-none',
                checked
                  ? 'border-obsidian bg-obsidian text-ivory'
                  : 'border-obsidian/30 bg-transparent text-obsidian hover:border-deep-gold hover:text-deep-gold',
                option.disabled &&
                  'cursor-not-allowed border-obsidian/15 text-obsidian/40 line-through hover:border-obsidian/15 hover:text-obsidian/40',
              )}
            >
              {option.value}
            </button>
          );
        })}
      </div>
    </div>
  );
}
