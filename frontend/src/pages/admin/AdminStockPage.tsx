import { useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';

type Variant = {
  sku: string;
  size: string;
  color: string;
  stock: number;
};

export function AdminStockPage() {
  const [variants, setVariants] = useState<Variant[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    adminFetch<{ data: Variant[] }>('/api/v1/admin/stock/low')
      .then((data) => {
        if (!cancelled) setVariants(data.data ?? []);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load low stock.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="admin-stock-heading" className="space-y-4">
      <h2 id="admin-stock-heading" className="font-display text-3xl font-semibold">Low stock</h2>
      {loading ? <p className="text-sm text-obsidian/70">Loading stock...</p> : null}
      {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}
      {!loading && !error ? (
        <ul className="divide-y divide-obsidian/10 rounded-xl border border-obsidian/10">
          {variants.map((variant) => (
            <li key={variant.sku} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-ui text-sm font-semibold text-obsidian">{variant.sku}</p>
                <p className="text-xs text-obsidian/70">{variant.size} · {variant.color}</p>
              </div>
              <p className="text-sm font-semibold text-ember">{variant.stock} left</p>
            </li>
          ))}
          {variants.length === 0 ? <li className="px-4 py-3 text-sm text-obsidian/70">No low-stock variants.</li> : null}
        </ul>
      ) : null}
    </section>
  );
}
