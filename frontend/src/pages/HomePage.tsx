import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Hero } from '../components/Hero';
import { PageMeta } from '../components/PageMeta';
import { ProductCard } from '../components/ProductCard';
import { Ticker } from '../components/Ticker';
import { apiUrl } from '../lib/apiBase';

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

const valueProps = [
  { title: 'Delivery', body: 'Carefully packed and tracked from our studio to your door.' },
  { title: 'Returns', body: 'Simple returns on unworn pieces within the return window.' },
  { title: 'Quality', body: 'Natural fabrics, considered cuts, made for heat and movement.' },
  { title: 'Secure payment', body: 'Your payment details are handled by trusted providers.' },
];

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(apiUrl('/api/v1/products?limit=6'))
      .then(async (response) => {
        if (!response.ok) throw new Error('Failed to load products.');
        return (await response.json()) as { data: Product[] };
      })
      .then((data) => {
        if (!cancelled) setProducts(data.data ?? []);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load products.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <PageMeta
        title="Catseren | Woven for the heat"
        description="Catseren Drop 001 — a golden-hour clothing collection in ivory, dune, and ember."
      />
      <Hero />
      <Ticker />

      <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <section aria-labelledby="collections-heading" className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <p className="label-caps text-deep-gold">Collections</p>
            <h2 id="collections-heading" className="mt-2 font-display text-3xl font-semibold text-obsidian">Dress the heat.</h2>
          </div>
          <Link to="/women" className="group rounded-2xl border border-obsidian/10 bg-dune/15 p-8 transition-colors hover:border-deep-gold/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-gold">
            <p className="label-caps text-obsidian/70">Collection</p>
            <h3 className="mt-3 font-display text-4xl font-semibold text-obsidian">Women</h3>
            <p className="mt-3 max-w-sm font-ui text-sm leading-relaxed text-obsidian/75">Light layers, warm tones, effortless silhouettes.</p>
            <span className="mt-6 inline-block font-ui text-xs font-semibold uppercase tracking-[0.18em] text-deep-gold">Shop women</span>
          </Link>
          <Link to="/men" className="group rounded-2xl border border-obsidian/10 bg-obsidian p-8 text-ivory transition-colors hover:border-deep-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-gold">
            <p className="label-caps text-ivory/70">Collection</p>
            <h3 className="mt-3 font-display text-4xl font-semibold text-ivory">Men</h3>
            <p className="mt-3 max-w-sm font-ui text-sm leading-relaxed text-ivory/75">Relaxed structure in desert-ready fabrics.</p>
            <span className="mt-6 inline-block font-ui text-xs font-semibold uppercase tracking-[0.18em] text-gold">Shop men</span>
          </Link>
        </section>

        <section aria-labelledby="drop-heading" className="mt-16 rounded-2xl border border-obsidian/10 bg-ivory p-8 sm:p-10">
          <p className="label-caps text-deep-gold">Drop 001</p>
          <h2 id="drop-heading" className="mt-3 font-display text-3xl font-semibold text-obsidian sm:text-4xl">First Light</h2>
          <p className="mt-4 max-w-2xl font-ui text-sm leading-relaxed text-obsidian/75">
            The first Catseren drop is built around golden-hour color and breathable texture — pieces that feel calm in the heat and sharp after dark.
          </p>
          <Link to="/drop/001-first-light" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full border border-obsidian px-6 py-3 font-ui text-xs font-semibold uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-obsidian hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-gold">
            Explore the drop
          </Link>
        </section>

        <section aria-labelledby="bestsellers-heading" className="mt-16 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label-caps text-deep-gold">Selected pieces</p>
              <h2 id="bestsellers-heading" className="mt-2 font-display text-3xl font-semibold text-obsidian">Best sellers</h2>
            </div>
            <Link to="/women" className="font-ui text-sm font-semibold text-deep-gold underline underline-offset-4">View all</Link>
          </div>

          {error ? <p role="alert" className="rounded-xl border border-ember/30 bg-ember/10 px-4 py-3 text-sm text-ember">{error}</p> : null}
          {products.length === 0 && !error ? (
            <p className="rounded-xl border border-obsidian/10 bg-dune/15 px-4 py-8 text-center text-sm text-obsidian/75">No products available.</p>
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

        <section aria-labelledby="values-heading" className="mt-16 border-t border-obsidian/10 pt-10">
          <h2 id="values-heading" className="sr-only">Why Catseren</h2>
          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {valueProps.map((item) => (
              <div key={item.title}>
                <dt className="font-display text-xl font-semibold text-obsidian">{item.title}</dt>
                <dd className="mt-2 font-ui text-sm leading-relaxed text-obsidian/75">{item.body}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </>
  );
}
