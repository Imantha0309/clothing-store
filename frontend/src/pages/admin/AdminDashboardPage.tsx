import { useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';

type LowStockVariant = {
  id?: number | string;
  sku: string;
  size: string;
  color: string;
  stock: number;
};

type Dashboard = {
  order_count: number;
  sales_total_minor: number;
  sales_currency: string;
  sales_statuses: string[];
  low_stock_threshold: number;
  low_stock: LowStockVariant[];
};

function formatMinor(amount: number, currency: string): string {
  return `${currency} ${(amount / 100).toFixed(2)}`;
}

export function AdminDashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    adminFetch<{ data: Dashboard }>('/api/v1/admin/dashboard')
      .then((res) => {
        if (!cancelled) setData(res.data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="admin-dashboard-heading" className="space-y-6">
      <div>
        <h2 id="admin-dashboard-heading" className="font-display text-3xl font-semibold">Dashboard</h2>
        <p className="mt-1 text-sm text-obsidian/70">Store overview.</p>
      </div>

      {loading ? <p className="text-sm text-obsidian/70">Loading dashboard...</p> : null}
      {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}

      {data && !loading && !error ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-obsidian/10 bg-white/60 p-5">
              <p className="label-caps text-obsidian/60">Orders</p>
              <p className="mt-2 font-display text-4xl font-semibold text-obsidian">{data.order_count}</p>
              <p className="mt-2 text-sm text-obsidian/70">Total orders</p>
            </div>
            <div className="rounded-xl border border-obsidian/10 bg-white/60 p-5">
              <p className="label-caps text-obsidian/60">Sales total</p>
              <p className="mt-2 font-display text-4xl font-semibold text-obsidian">
                {formatMinor(data.sales_total_minor, data.sales_currency)}
              </p>
              <p className="mt-2 text-sm text-obsidian/70">Paid/packed/shipped/delivered orders</p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-2xl font-semibold">Low stock</h3>
            <p className="text-sm text-obsidian/70">Variants at or below threshold ({data.low_stock_threshold}).</p>
            <ul className="divide-y divide-obsidian/10 rounded-xl border border-obsidian/10 bg-white/60">
              {data.low_stock.map((variant) => (
                <li key={String(variant.id ?? variant.sku)} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="font-ui text-sm font-semibold text-obsidian">{variant.sku}</p>
                    <p className="text-xs text-obsidian/70">{variant.size} · {variant.color}</p>
                  </div>
                  <p className="text-sm font-semibold text-ember">{variant.stock} left</p>
                </li>
              ))}
              {data.low_stock.length === 0 ? <li className="px-4 py-3 text-sm text-obsidian/70">No low-stock variants.</li> : null}
            </ul>
          </div>
        </>
      ) : null}
    </section>
  );
}
