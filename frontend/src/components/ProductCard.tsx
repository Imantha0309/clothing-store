import { useState } from 'react';
import { assetUrl } from '../lib/apiBase';
import { Link } from 'react-router-dom';
import { cn } from '../lib/cn';

function formatDropLabel(drop: string): string {
  const parts = drop.split('-').filter(Boolean);
  if (parts.length === 0) {
    return drop;
  }
  const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
  const [first, ...rest] = parts;
  const head = /^\d+$/.test(first) ? `Drop ${first}` : capitalize(first);
  const tail = rest.map(capitalize).join(' ');
  return tail ? `${head} Â· ${tail}` : head;
}

export type ProductCardProduct = {
  slug: string;
  name: string;
  gender: string;
  category: string;
  drop: string;
  description?: string | null;
  images?: string[];
  min_price_minor?: number | null;
};

type ProductCardProps = {
  product: ProductCardProduct;
  className?: string;
};

function formatPriceMinor(minor: number): string {
  const amount = new Intl.NumberFormat('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(minor / 100);
  return `LKR ${amount}`;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = assetUrl(product.images?.[0]);
  const showImage = Boolean(image) && !imageFailed;

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border border-obsidian/10 bg-ivory shadow-sm',
        className,
      )}
    >
      <Link to={`/product/${product.slug}`} className="flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-gold">
      <div className="relative aspect-[4/5] w-full overflow-hidden">
        {showImage ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            data-testid="product-card-placeholder"
            className="sand-gradient h-full w-full"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 px-4 py-4">
        <h3 className="font-display text-xl font-semibold leading-tight text-obsidian">
          {product.name}
        </h3>
        <p className="label-caps text-obsidian/70">
          {product.gender} Â· {product.category}
        </p>
        <p className="label-caps text-deep-gold">{formatDropLabel(product.drop)}</p>
        {typeof product.min_price_minor === 'number' ? (
          <p className="mt-2 font-ui text-sm font-semibold text-deep-gold">
            From {formatPriceMinor(product.min_price_minor)}
          </p>
        ) : null}
      </div>
      </Link>
    </article>
  );
}

