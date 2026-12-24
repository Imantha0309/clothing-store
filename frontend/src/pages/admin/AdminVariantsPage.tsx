import { useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';

type Variant = {
  sku: string;
  size: string;
  color: string;
  price_minor: number;
  stock: number;
};

export function AdminVariantsPage() {
  const [variants, setVariants] = useState<Variant[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    adminFetch<{ data: Variant[] }>('/api/v1/admin/variants')
      .then((data) => {
        if (!cancelled) setVariants(data.data ?? []);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load variants.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="admin-variants-heading" className="space-y-4">
      <h2 id="admin-variants-heading" className="font-display text-3xl font-semibold">Variants</h2>
      {loading ? <p className="text-sm text-obsidian/70">Loading variants...</p> : null}
      {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}
      {!loading && !error ? (
        <ul className="divide-y divide-obsidian/10 rounded-xl border border-obsidian/10">
          {variants.map((variant) => (
            <li key={variant.sku} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-ui text-sm font-semibold text-obsidian">{variant.sku}</p>
                <p className="text-xs text-obsidian/70">{variant.size} · {variant.color}</p>
              </div>
              <p className="text-sm text-obsidian">Stock: {variant.stock}</p>
            </li>
          ))}
          {variants.length === 0 ? <li className="px-4 py-3 text-sm text-obsidian/70">No variants.</li> : null}
        </ul>
      ) : null}
    </section>
  );
}
