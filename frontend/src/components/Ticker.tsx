import { useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export type TickerProps = {
  items?: string[];
  className?: string;
};

const DEFAULT_ITEMS = ['DROP 001', 'FIRST LIGHT', 'WOVEN FOR THE HEAT'];

export function Ticker({ items = DEFAULT_ITEMS, className }: TickerProps) {
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const track = [...items, ...items];

  return (
    <section
      aria-label="Drop announcement"
      className={`border-y border-gold/30 bg-obsidian text-gold ${className ?? ''}`}
    >
      <div className="flex items-center gap-3 px-4 py-2.5 sm:px-6">
        {reduced ? (
          <ul className="flex flex-1 flex-wrap gap-x-6 gap-y-1">
            {items.map((item) => (
              <li key={item} className="label-caps whitespace-nowrap">
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <>
            <div className="flex-1 overflow-hidden" aria-hidden={false}>
              <ul
                className={`flex w-max animate-ticker gap-10 whitespace-nowrap ${
                  paused ? '[animation-play-state:paused]' : ''
                }`}
                aria-label={items.join(' / ')}
              >
                {track.map((item, index) => (
                  <li
                    key={`${item}-${index}`}
                    aria-hidden={index >= items.length ? true : undefined}
                    className="label-caps"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-pressed={paused}
              className="min-h-9 shrink-0 rounded-full border border-gold/50 px-3 font-ui text-[10px] font-semibold uppercase tracking-[0.15em] text-gold hover:border-dune hover:text-dune focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {paused ? 'Play ticker' : 'Pause ticker'}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
