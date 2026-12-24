import { useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';

type Product = {
  slug: string;
  name: string;
  status: string;
  gender: string;
  category: string;
  min_price_minor?: number;
};

export function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    adminFetch<{ data: Product[] }>('/api/v1/admin/products')
      .then((data) => {
        if (!cancelled) setProducts(data.data ?? []);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load products.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="admin-products-heading" className="space-y-4">
      <h2 id="admin-products-heading" className="font-display text-3xl font-semibold">Products</h2>
      {loading ? <p className="text-sm text-obsidian/70">Loading products...</p> : null}
      {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}
      {!loading && !error ? (
        <ul className="divide-y divide-obsidian/10 rounded-xl border border-obsidian/10">
          {products.map((product) => (
            <li key={product.slug} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-ui text-sm font-semibold text-obsidian">{product.name}</p>
                <p className="text-xs text-obsidian/70">{product.gender} · {product.category}</p>
              </div>
              <span className="label-caps text-deep-gold">{product.status}</span>
            </li>
          ))}
          {products.length === 0 ? <li className="px-4 py-3 text-sm text-obsidian/70">No products.</li> : null}
        </ul>
      ) : null}
    </section>
  );
}
