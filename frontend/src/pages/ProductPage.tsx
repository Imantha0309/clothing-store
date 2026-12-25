import { useEffect, useMemo, useState } from 'react';
import { apiUrl, assetUrl } from '../lib/apiBase';
import { useParams } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { useCart } from '../lib/useCart';
import { formatLkr } from '../lib/cart';

type Variant = {
  sku: string;
  size: string;
  color: string;
  price_minor: number;
  stock: number;
};

type Product = {
  slug: string;
  name: string;
  gender: string;
  category: string;
  drop: string;
  description?: string | null;
  images?: string[];
  fabric?: string | null;
  care?: string | null;
  min_price_minor?: number | null;
  variants?: Variant[];
};

export function ProductPage() {
  const { slug = '' } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(apiUrl(`/api/v1/products/${encodeURIComponent(slug)}`))
      .then(async (res) => {
        if (!res.ok) throw new Error('Product not found.');
        return (await res.json()) as { data: Product };
      })
      .then((data) => {
        if (cancelled) return;
        setProduct(data.data);
        const variants = data.data.variants ?? [];
        const firstInStock = variants.find((v) => v.stock > 0) ?? variants[0];
        if (firstInStock) {
          setSelectedColor(firstInStock.color);
          setSelectedSize(firstInStock.size);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load product.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const variants = useMemo(() => product?.variants ?? [], [product]);
  const colors = useMemo(() => Array.from(new Set(variants.map((v) => v.color))), [variants]);
  const sizes = useMemo(() => Array.from(new Set(variants.map((v) => v.size))), [variants]);

  const selectedVariant = useMemo(
    () => variants.find((v) => v.color === selectedColor && v.size === selectedSize) ?? null,
    [variants, selectedColor, selectedSize],
  );

  const stockLabel = !selectedVariant
    ? 'Select a color and size'
    : selectedVariant.stock <= 0
      ? 'Out of stock'
      : selectedVariant.stock <= 3
        ? `Low stock - ${selectedVariant.stock} left`
        : 'In stock';

  async function handleAdd() {
    if (!product || !selectedVariant || selectedVariant.stock <= 0) return;
    setAdding(true);
    setNotice(null);
    try {
      await addItem({ product_slug: product.slug, variant_sku: selectedVariant.sku, qty: 1 });
      setNotice('Added to your bag.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not add to bag.');
    } finally {
      setAdding(false);
    }
  }

  if (loading) return <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6"><p className="font-ui text-sm text-obsidian/70">Loading product...</p></main>;
  if (error || !product) return <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6"><p role="alert" className="text-ember">{error ?? 'Product not found.'}</p></main>;

  const images = (product.images?.length ? product.images : []).map((img) => assetUrl(img));
  const price = selectedVariant?.price_minor ?? product.min_price_minor ?? null;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description ?? undefined,
    image: images,
    sku: selectedVariant?.sku,
    brand: { '@type': 'Brand', name: 'Catseren' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'LKR',
      price: price != null ? (price / 100).toFixed(2) : undefined,
      availability: selectedVariant && selectedVariant.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <PageMeta title={product.name} description={product.description ?? `${product.name} by Catseren.`} jsonLd={jsonLd} />
      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-label="Product gallery" className="space-y-3">
          <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-obsidian/10 bg-dune/15">
            {images[activeImage] ? (
              <img src={images[activeImage]} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="sand-gradient flex h-full w-full items-center justify-center p-6 text-center font-ui text-sm text-obsidian/60">
                Image coming soon
              </div>
            )}
          </div>
          {images.length > 1 ? (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`h-20 w-16 shrink-0 overflow-hidden rounded-lg border ${i === activeImage ? 'border-deep-gold' : 'border-obsidian/15'}`}
                  aria-label={`Show image ${i + 1}`}
                  aria-pressed={i === activeImage}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </section>

        <section aria-label="Product details" className="space-y-6">
          <div className="space-y-2">
            <p className="label-caps text-deep-gold">{product.gender} Â· {product.category}</p>
            <h1 className="font-display text-4xl font-semibold text-obsidian">{product.name}</h1>
            <p className="font-ui text-lg text-deep-gold">{price != null ? formatLkr(price) : 'Price unavailable'}</p>
            {product.description ? <p className="font-ui text-sm leading-relaxed text-obsidian/80">{product.description}</p> : null}
          </div>

          <div className="space-y-4">
            <fieldset>
              <legend className="label-caps mb-2 text-obsidian">Color</legend>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => { setSelectedColor(color); setNotice(null); }}
                    className={`min-h-11 rounded-full border px-4 font-ui text-xs font-semibold uppercase tracking-[0.12em] ${selectedColor === color ? 'border-obsidian bg-obsidian text-ivory' : 'border-obsidian/25 text-obsidian hover:border-deep-gold'}`}
                    aria-pressed={selectedColor === color}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="label-caps mb-2 text-obsidian">Size</legend>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const variant = variants.find((v) => v.color === (selectedColor || colors[0]) && v.size === size);
                  const out = !variant || variant.stock <= 0;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => { setSelectedSize(size); setNotice(null); }}
                      className={`min-h-11 min-w-11 rounded-full border px-3 font-ui text-xs font-semibold ${selectedSize === size ? 'border-obsidian bg-obsidian text-ivory' : 'border-obsidian/25 text-obsidian hover:border-deep-gold'} ${out ? 'opacity-45' : ''}`}
                      aria-pressed={selectedSize === size}
                      aria-label={`Size ${size}${out ? ', out of stock' : ''}`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <p className={`font-ui text-sm ${selectedVariant && selectedVariant.stock > 0 ? 'text-obsidian/75' : 'text-ember'}`} aria-live="polite">
              {stockLabel}
            </p>

            <button
              type="button"
              onClick={() => void handleAdd()}
              disabled={adding || !selectedVariant || selectedVariant.stock <= 0}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-obsidian px-6 py-3 font-ui text-xs font-semibold uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-ember disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {adding ? 'Adding...' : 'Add to bag'}
            </button>
            {notice ? <p className="font-ui text-sm text-obsidian/80" aria-live="polite">{notice}</p> : null}
          </div>

          <div className="space-y-4 border-t border-obsidian/10 pt-6">
            <details className="rounded-xl border border-obsidian/10 bg-dune/10 p-4">
              <summary className="cursor-pointer font-ui text-sm font-semibold text-obsidian">Size guide</summary>
              <p className="mt-3 font-ui text-sm leading-relaxed text-obsidian/75">XS 32-34" / S 35-37" / M 38-40" / L 41-43" / XL 44-46" bust. For a relaxed desert fit, choose your usual size; for a sharper silhouette, size down.</p>
            </details>
            <div className="rounded-xl border border-obsidian/10 p-4">
              <h2 className="font-ui text-sm font-semibold text-obsidian">Fabric & care</h2>
              <dl className="mt-3 space-y-2 font-ui text-sm text-obsidian/75">
                <div><dt className="inline font-semibold text-obsidian">Fabric: </dt><dd className="inline">{product.fabric ?? 'â€”'}</dd></div>
                <div><dt className="inline font-semibold text-obsidian">Care: </dt><dd className="inline">{product.care ?? 'â€”'}</dd></div>
              </dl>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

