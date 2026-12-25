import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CollectionHero } from '../components/CollectionHero';
import { PageMeta } from '../components/PageMeta';
import { ProductCard, type ProductCardProduct } from '../components/ProductCard';

type Props = {
  title: string;
  description: string;
  gender?: 'women' | 'men';
  drop?: string;
};

const CATEGORIES = ['tops', 'bottoms', 'dresses', 'outerwear', 'accessories'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const COLORS = ['ivory', 'dune', 'gold', 'obsidian', 'ember', 'sand', 'clay', 'stone', 'moss', 'white', 'indigo'];
const SORTS = [
  { value: 'created_at', label: 'Newest' },
  { value: 'price', label: 'Price: low to high' },
  { value: '-price', label: 'Price: high to low' },
  { value: 'name', label: 'Name' },
];

export function CatalogPage({ title, description, gender, drop }: Props) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<ProductCardProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filters = useMemo(
    () => ({
      category: searchParams.get('category') ?? '',
      size: searchParams.get('size') ?? '',
      color: searchParams.get('color') ?? '',
      min_price: searchParams.get('min_price') ?? '',
      max_price: searchParams.get('max_price') ?? '',
      sort: searchParams.get('sort') ?? 'created_at',
    }),
    [searchParams],
  );

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  }

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (gender) params.set('gender', gender);
    if (drop) params.set('drop', drop);
    (['category', 'size', 'color', 'min_price', 'max_price', 'sort'] as const).forEach((key) => {
      const value = filters[key];
      if (value) params.set(key, value);
    });
    params.set('per_page', '24');

    setLoading(true);
    setError(null);
    fetch(`/api/v1/products?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load products.');
        return (await res.json()) as { data: ProductCardProduct[] };
      })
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
  }, [gender, drop, filters]);

  return (
    <>
      <PageMeta title={title} description={description} />

      {gender ? (
        <CollectionHero
          eyebrow="Collection"
          title={title}
          description={description}
          videoSrc={gender === 'women' ? '/media/wemenhero.mp4' : '/media/men-hero.mp4'}
          posterSrc={gender === 'women' ? '/media/wemenhero.jpg' : '/media/men-hero.jpg'}
          targetId="filters"
        />
      ) : (
        <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6">
          <p className="label-caps text-deep-gold">Drop</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-obsidian sm:text-5xl">{title}</h1>
          <p className="mt-2 max-w-2xl font-ui text-sm leading-relaxed text-obsidian/75">{description}</p>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
        <section id="filters" aria-label="Filters" tabIndex={-1} className="scroll-mt-4 rounded-2xl border border-obsidian/10 bg-dune/10 p-4 outline-none">
        </section>

        <div className="space-y-8">
          <div className="space-y-2">
            <p className="label-caps text-deep-gold">{drop ? 'Drop' : 'Collection'}</p>
            <h1 id="catalog-heading" className="font-display text-4xl font-semibold text-obsidian sm:text-5xl">{title}</h1>
            <p className="max-w-2xl font-ui text-sm leading-relaxed text-obsidian/75">{description}</p>
          </div>

          <section aria-label="Filters" className="rounded-2xl border border-obsidian/10 bg-dune/10 p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <label className="block font-ui text-xs text-obsidian/80">
                <span className="label-caps mb-1 block">Category</span>
                <select className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" value={filters.category} onChange={(e) => setFilter('category', e.target.value)}>
                  <option value="">All</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label className="block font-ui text-xs text-obsidian/80">
                <span className="label-caps mb-1 block">Size</span>
                <select className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" value={filters.size} onChange={(e) => setFilter('size', e.target.value)}>
                  <option value="">All</option>
                  {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label className="block font-ui text-xs text-obsidian/80">
                <span className="label-caps mb-1 block">Color</span>
                <select className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" value={filters.color} onChange={(e) => setFilter('color', e.target.value)}>
                  <option value="">All</option>
                  {COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label className="block font-ui text-xs text-obsidian/80">
                <span className="label-caps mb-1 block">Min price (LKR)</span>
                <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" inputMode="numeric" value={filters.min_price} onChange={(e) => setFilter('min_price', e.target.value.replace(/[^0-9]/g, ''))} placeholder="0" />
              </label>
              <label className="block font-ui text-xs text-obsidian/80">
                <span className="label-caps mb-1 block">Max price (LKR)</span>
                <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" inputMode="numeric" value={filters.max_price} onChange={(e) => setFilter('max_price', e.target.value.replace(/[^0-9]/g, ''))} placeholder="25000" />
              </label>
              <label className="block font-ui text-xs text-obsidian/80">
                <span className="label-caps mb-1 block">Sort</span>
                <select className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" value={filters.sort} onChange={(e) => setFilter('sort', e.target.value)}>
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </label>
            </div>
          </section>

          {error ? <p role="alert" className="rounded-xl border border-ember/30 bg-ember/10 px-4 py-3 text-sm text-ember">{error}</p> : null}
          {loading ? <p className="font-ui text-sm text-obsidian/70">Loading products...</p> : null}
          {!loading && !error && products.length === 0 ? (
            <p className="rounded-xl border border-obsidian/10 bg-dune/15 px-4 py-8 text-center text-sm text-obsidian/75">No products match these filters.</p>
          ) : null}

          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <li key={product.slug}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}

