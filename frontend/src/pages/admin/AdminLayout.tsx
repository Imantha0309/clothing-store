import { Link, Outlet } from 'react-router-dom';
import { Footer } from '../../components/Footer';
import { Header } from '../../components/Header';
import { useAuth } from '../../lib/useAuth';

const links = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/variants', label: 'Variants' },
  { to: '/admin/stock', label: 'Stock' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/audit-logs', label: 'Audit log' },
];

export function AdminLayout() {
  const { user, token } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-obsidian">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <p className="label-caps text-deep-gold">Admin</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-obsidian">Store admin</h1>

        {!token ? (
          <div className="mt-8 rounded-xl border border-obsidian/10 bg-white/60 p-6">
            <p className="font-ui text-sm text-obsidian/80">Sign in with an admin account to continue.</p>
            <Link className="mt-4 inline-flex text-sm font-semibold text-deep-gold underline underline-offset-4" to="/login">
              Go to sign in
            </Link>
          </div>
        ) : !user ? (
          <p className="mt-8 text-sm text-obsidian/70">Checking your account...</p>
        ) : !user.is_admin ? (
          <div className="mt-8 rounded-xl border border-obsidian/10 bg-white/60 p-6" role="alert">
            <p className="font-ui text-sm font-semibold text-obsidian">Access denied</p>
            <p className="mt-2 text-sm text-obsidian/70">This area is for admin accounts only.</p>
          </div>
        ) : (
          <>
            <nav aria-label="Admin sections" className="mt-6">
              <ul className="flex flex-wrap gap-3">
                {links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="rounded-full border border-obsidian/20 px-4 py-2 font-ui text-xs font-semibold uppercase tracking-[0.15em] text-obsidian hover:border-deep-gold hover:text-deep-gold"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-8">
              <Outlet />
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
