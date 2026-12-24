import { useEffect, useState } from 'react';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { ProductCard } from '../components/ProductCard';
import { Ticker } from '../components/Ticker';

type Product = {
  slug: string;
  name: string;
  gender: string;
  category: string;
  drop: string;
  description?: string;
  images?: string[];
  min_price_minor?: number | null;
};

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        const response = await fetch('/api/v1/products?limit=6');
        if (!response.ok) {
          if (!cancelled) {
            setError('Failed to load products.');
          }
          return;
        }
        const data = (await response.json()) as { data: Product[] };
        if (!cancelled) {
          setProducts(data.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load products.');
        }
      }
    };

    void loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <Ticker />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-10 space-y-3">
          <p className="label-caps text-deep-gold">Drop 001 · First Light</p>
          <h1 className="font-display text-5xl font-semibold leading-[0.95] text-obsidian sm:text-6xl">
            Golden hour, woven for the heat.
          </h1>
        </div>

        <section aria-labelledby="catalog-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="catalog-heading" className="font-display text-3xl font-semibold text-obsidian">
              Published pieces
            </h2>
            <p className="label-caps text-obsidian/70">Drop 001</p>
          </div>

          {error ? (
            <p role="alert" className="rounded-xl border border-ember/30 bg-ember/10 px-4 py-3 text-sm text-ember">
              {error}
            </p>
          ) : null}

          {products.length === 0 && !error ? (
            <p className="rounded-xl border border-obsidian/10 bg-dune/15 px-4 py-8 text-center text-sm text-obsidian/75">
              No products available.
            </p>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <li key={product.slug}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
