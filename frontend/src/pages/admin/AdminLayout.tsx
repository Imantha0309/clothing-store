import { Link, Outlet } from 'react-router-dom';
import { Footer } from '../../components/Footer';
import { Header } from '../../components/Header';

const links = [
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/variants', label: 'Variants' },
  { to: '/admin/stock', label: 'Stock' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/audit-logs', label: 'Audit log' },
];

export function AdminLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-obsidian">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <p className="label-caps text-deep-gold">Admin</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-obsidian">Store admin</h1>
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
      </main>
      <Footer />
    </div>
  );
}
