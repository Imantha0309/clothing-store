export function Footer() {
  return (
    <footer className="mt-auto overflow-hidden bg-obsidian text-ivory">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6">
        <div className="space-y-3">
          <p className="font-display text-2xl font-semibold uppercase tracking-brand text-gold">
            Catseren
          </p>
          <p className="max-w-sm text-sm leading-relaxed text-ivory/80">
            Golden hour in every thread. Drop 001 — First Light, woven for the heat.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-6 text-sm">
          <div className="space-y-2">
            <p className="label-caps text-gold">Care</p>
            <p className="text-ivory/80">Delivery, returns, quality and secure payment.</p>
          </div>
          <div className="space-y-2">
            <p className="label-caps text-gold">Contact</p>
            <p className="text-ivory/80">hello@catseren.example</p>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="h-8 overflow-hidden">
        <svg
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          className="h-full w-[104%] -translate-x-[2%] animate-dune"
        >
          <path
            d="M0 42 C 160 6, 300 14, 460 34 S 760 58, 940 30 S 1120 8, 1200 26"
            fill="none"
            stroke="var(--color-dune)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </footer>
  );
}
