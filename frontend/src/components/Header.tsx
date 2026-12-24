import { Link } from 'react-router-dom';

export function Header() {
  return (
    <header className="border-b border-obsidian/15 bg-ivory">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
        <Link
          to="/"
          className="font-display text-2xl font-semibold uppercase leading-none tracking-brand text-obsidian"
          aria-label="Catseren home"
        >
          Catseren
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <li>
              <Link
                to="/"
                className="label-caps text-obsidian transition-colors hover:text-deep-gold"
              >
                Drop 001
              </Link>
            </li>
            <li>
              <Link
                to="/styleguide"
                className="label-caps text-obsidian transition-colors hover:text-deep-gold"
              >
                Styleguide
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
