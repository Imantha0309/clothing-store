import { Link } from 'react-router-dom';

type Props = {
  cartCount?: number;
  onOpenCart?: () => void;
};

export function Header({ cartCount = 0, onOpenCart }: Props) {
  const authed = typeof localStorage !== 'undefined' && !!localStorage?.getItem?.('catseren_auth_token');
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
            <li><Link to="/women" className="label-caps text-obsidian transition-colors hover:text-deep-gold">Women</Link></li>
            <li><Link to="/men" className="label-caps text-obsidian transition-colors hover:text-deep-gold">Men</Link></li>
            <li><Link to="/drop/001-first-light" className="label-caps text-obsidian transition-colors hover:text-deep-gold">Drop 001</Link></li>
            <li><Link to={authed ? '/account' : '/login'} className="label-caps text-obsidian transition-colors hover:text-deep-gold">{authed ? 'Account' : 'Sign in'}</Link></li>
            <li>
              <button
                type="button"
                onClick={onOpenCart}
                className="label-caps min-h-11 text-obsidian transition-colors hover:text-deep-gold"
                aria-label={`Open bag, ${cartCount} items`}
              >
                Bag ({cartCount})
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

