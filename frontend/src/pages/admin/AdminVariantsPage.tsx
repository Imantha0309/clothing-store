import { useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';

type Product = {
  id: number | string;
  name: string;
  slug: string;
};

type Variant = {
  id: number | string;
  product_id: number | string;
  sku: string;
  size: string;
  color: string;
  price_minor: number;
  stock: number;
};

type VariantForm = {
  product_id: string;
  sku: string;
  size: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'ONE';
  color: string;
  price_minor: string;
  stock: string;
};

const emptyForm: VariantForm = {
  product_id: '',
  sku: '',
  size: 'M',
  color: '',
  price_minor: '',
  stock: '0',
};

function formFromVariant(variant: Variant): VariantForm {
  return {
    product_id: String(variant.product_id),
    sku: variant.sku,
    size: variant.size as VariantForm['size'],
    color: variant.color,
    price_minor: String(variant.price_minor),
    stock: String(variant.stock),
  };
}

function formatLkr(minor: number): string {
  return `LKR ${(minor / 100).toFixed(2)}`;
}

export function AdminVariantsPage() {
  const [variants, setVariants] = useState<Variant[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<VariantForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | number | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [variantsRes, productsRes] = await Promise.all([
        adminFetch<{ data: Variant[] }>('/api/v1/admin/variants'),
        adminFetch<{ data: Product[] }>('/api/v1/admin/products'),
      ]);
      setVariants(variantsRes.data ?? []);
      setProducts(productsRes.data ?? []);
      setForm((prev) => (prev.product_id === '' && (productsRes.data?.length ?? 0) > 0
        ? { ...prev, product_id: String(productsRes.data[0].id) }
        : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load variants.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function updateField<K extends keyof VariantForm>(key: K, value: VariantForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function startCreate() {
    setEditingId(null);
    setForm((prev) => ({ ...emptyForm, product_id: prev.product_id || (products[0] ? String(products[0].id) : '') }));
    setNotice(null);
    setError(null);
  }

  function startEdit(variant: Variant) {
    setEditingId(variant.id);
    setForm(formFromVariant(variant));
    setNotice(null);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const payload = {
      product_id: Number(form.product_id),
      sku: form.sku,
      size: form.size,
      color: form.color,
      price_minor: Number(form.price_minor),
      stock: Number(form.stock),
    };

    try {
      if (editingId === null) {
        await adminFetch('/api/v1/admin/variants', { method: 'POST', body: JSON.stringify(payload) });
        setNotice('Variant created.');
      } else {
        await adminFetch(`/api/v1/admin/variants/${editingId}`, { method: 'PATCH', body: JSON.stringify(payload) });
        setNotice('Variant updated.');
      }
      setEditingId(null);
      setForm((prev) => ({ ...emptyForm, product_id: prev.product_id }));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save variant.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(variant: Variant) {
    setError(null);
    setNotice(null);
    try {
      await adminFetch(`/api/v1/admin/variants/${variant.id}`, { method: 'DELETE' });
      setNotice(`Variant ${variant.sku} deleted.`);
      if (editingId === variant.id) {
        setEditingId(null);
        setForm(emptyForm);
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete variant.');
    }
  }

  const productNameById = new Map(products.map((p) => [String(p.id), p.name]));

  return (
    <section aria-labelledby="admin-variants-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="admin-variants-heading" className="font-display text-3xl font-semibold">Variants</h2>
          <p className="mt-1 text-sm text-obsidian/70">Manage size, color, price (LKR minor units), and stock.</p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="rounded-full border border-obsidian/20 px-4 py-2 font-ui text-xs font-semibold uppercase tracking-[0.15em] text-obsidian hover:border-deep-gold hover:text-deep-gold"
        >
          New variant
        </button>
      </div>

      {notice ? <p className="text-sm text-deep-gold">{notice}</p> : null}
      {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-obsidian/10 bg-white/60 p-4">
          <h3 className="font-display text-2xl font-semibold">{editingId === null ? 'Create variant' : 'Edit variant'}</h3>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-obsidian">Product</span>
            <select
              value={form.product_id}
              onChange={(e) => updateField('product_id', e.target.value)}
              required
              className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm"
            >
              <option value="">Select a product</option>
              {products.map((product) => (
                <option key={String(product.id)} value={String(product.id)}>{product.name} ({product.slug})</option>
              ))}
            </select>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">SKU</span>
              <input value={form.sku} onChange={(e) => updateField('sku', e.target.value)} required className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Color</span>
              <input value={form.color} onChange={(e) => updateField('color', e.target.value)} required className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm" />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Size</span>
              <select value={form.size} onChange={(e) => updateField('size', e.target.value as VariantForm['size'])} className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm">
                {(['XS', 'S', 'M', 'L', 'XL', 'ONE'] as const).map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Price (LKR minor units)</span>
              <input type="number" min={0} step={1} value={form.price_minor} onChange={(e) => updateField('price_minor', e.target.value)} required className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Stock</span>
              <input type="number" min={0} step={1} value={form.stock} onChange={(e) => updateField('stock', e.target.value)} required className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm" />
            </label>
          </div>

          <p className="text-xs text-obsidian/60">Price is stored as integer minor units (centavos). Example: 5000 = {formatLkr(5000)}.</p>

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={saving} className="rounded-full bg-obsidian px-5 py-2 font-ui text-xs font-semibold uppercase tracking-[0.15em] text-ivory hover:bg-deep-gold disabled:opacity-60">
              {saving ? 'Saving...' : editingId === null ? 'Create variant' : 'Save changes'}
            </button>
            {editingId !== null ? (
              <button type="button" onClick={startCreate} className="rounded-full border border-obsidian/20 px-5 py-2 font-ui text-xs font-semibold uppercase tracking-[0.15em] text-obsidian hover:border-deep-gold hover:text-deep-gold">
                Cancel edit
              </button>
            ) : null}
          </div>
        </form>

        <div className="space-y-3">
          <h3 className="font-display text-2xl font-semibold">All variants</h3>
          {loading ? <p className="text-sm text-obsidian/70">Loading variants...</p> : null}
          {!loading ? (
            <ul className="divide-y divide-obsidian/10 rounded-xl border border-obsidian/10 bg-white/60">
              {variants.map((variant) => (
                <li key={String(variant.id)} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="font-ui text-sm font-semibold text-obsidian">{variant.sku}</p>
                    <p className="text-xs text-obsidian/70">{productNameById.get(String(variant.product_id)) ?? `Product #${variant.product_id}`}</p>
                    <p className="mt-1 text-xs text-obsidian/70">{variant.size} · {variant.color} · {formatLkr(variant.price_minor)} · Stock {variant.stock}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => startEdit(variant)} className="rounded-full border border-obsidian/20 px-3 py-1.5 text-xs font-semibold text-obsidian hover:border-deep-gold hover:text-deep-gold">
                      Edit
                    </button>
                    <button type="button" onClick={() => void handleDelete(variant)} className="rounded-full border border-obsidian/20 px-3 py-1.5 text-xs font-semibold text-ember hover:border-ember">
                      Delete
                    </button>
                  </div>
                </li>
              ))}
              {variants.length === 0 ? <li className="px-4 py-3 text-sm text-obsidian/70">No variants.</li> : null}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
