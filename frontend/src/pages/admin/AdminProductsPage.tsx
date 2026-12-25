import { useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';

type Product = {
  id: number | string;
  slug: string;
  name: string;
  description?: string | null;
  gender: string;
  category: string;
  drop?: string | null;
  status: string;
  fabric?: string | null;
  care?: string | null;
  min_price_minor?: number;
  images?: string[];
};

type ProductForm = {
  name: string;
  slug: string;
  description: string;
  gender: 'women' | 'men';
  category: 'tops' | 'bottoms' | 'dresses' | 'outerwear' | 'accessories';
  drop: string;
  fabric: string;
  care: string;
  status: 'draft' | 'published';
};

const emptyForm: ProductForm = {
  name: '',
  slug: '',
  description: '',
  gender: 'women',
  category: 'tops',
  drop: '',
  fabric: '',
  care: '',
  status: 'draft',
};

function formFromProduct(product: Product): ProductForm {
  return {
    name: product.name,
    slug: product.slug,
    description: product.description ?? '',
    gender: (product.gender as ProductForm['gender']) || 'women',
    category: (product.category as ProductForm['category']) || 'tops',
    drop: product.drop ?? '',
    fabric: product.fabric ?? '',
    care: product.care ?? '',
    status: product.status === 'published' ? 'published' : 'draft',
  };
}

export function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  async function loadProducts(q: string) {
    setLoading(true);
    setError(null);
    try {
      const params = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
      const data = await adminFetch<{ data: Product[] }>(`/api/v1/admin/products${params}`);
      setProducts(data.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProducts(query);
  }, [query]);

  function updateField<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setNotice(null);
    setError(null);
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setForm(formFromProduct(product));
    setNotice(null);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const payload = {
      name: form.name,
      slug: form.slug,
      description: form.description || null,
      gender: form.gender,
      category: form.category,
      drop: form.drop,
      fabric: form.fabric || null,
      care: form.care || null,
      status: form.status,
    };

    try {
      if (editingId === null) {
        await adminFetch('/api/v1/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setNotice('Product created.');
      } else {
        await adminFetch(`/api/v1/admin/products/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setNotice('Product updated.');
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadProducts(query);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(product: Product) {
    const nextStatus = product.status === 'published' ? 'draft' : 'published';
    setError(null);
    setNotice(null);
    try {
      await adminFetch(`/api/v1/admin/products/${product.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setNotice(`${product.name} is now ${nextStatus}.`);
      await loadProducts(query);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  }

  async function uploadSelectedFile(file: File | null) {
    if (editingId === null || !file) return;
    setUploading(true);
    setError(null);
    setNotice(null);
    try {
      const body = new FormData();
      body.append('image', file);
      await adminFetch(`/api/v1/admin/products/${editingId}/images`, {
        method: 'POST',
        body,
      });
      setNotice('Image uploaded.');
      setUploadFile(null);
      await loadProducts(query);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setUploading(false);
      setDragActive(false);
    }
  }

  async function handleImageUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    await uploadSelectedFile(uploadFile);
    formEl.reset();
  }

  async function handleDeleteImage(imageUrl: string) {
    if (editingId === null) return;
    setError(null);
    setNotice(null);
    try {
      await adminFetch(`/api/v1/admin/products/${editingId}/images`, {
        method: 'DELETE',
        body: JSON.stringify({ image: imageUrl }),
      });
      setNotice('Image removed.');
      await loadProducts(query);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove image.');
    }
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    if (file) {
      setUploadFile(file);
      void uploadSelectedFile(file);
    }
  }

  const selectedProduct = products.find((p) => String(p.id) === String(editingId));

  return (
    <section aria-labelledby="admin-products-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="admin-products-heading" className="font-display text-3xl font-semibold">Products</h2>
          <p className="mt-1 text-sm text-obsidian/70">Create, edit, search, and publish products.</p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="rounded-full border border-obsidian/20 px-4 py-2 font-ui text-xs font-semibold uppercase tracking-[0.15em] text-obsidian hover:border-deep-gold hover:text-deep-gold"
        >
          New product
        </button>
      </div>

      <form
        className="flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(search);
        }}
      >
        <label className="min-w-[220px] flex-1">
          <span className="sr-only">Search products</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or slug"
            className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm text-obsidian placeholder:text-obsidian/40"
          />
        </label>
        <button
          type="submit"
          className="rounded-full bg-obsidian px-4 py-2 font-ui text-xs font-semibold uppercase tracking-[0.15em] text-ivory hover:bg-deep-gold"
        >
          Search
        </button>
      </form>

      {notice ? <p className="text-sm text-deep-gold">{notice}</p> : null}
      {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-obsidian/10 bg-white/60 p-4">
          <h3 className="font-display text-2xl font-semibold">{editingId === null ? 'Create product' : 'Edit product'}</h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Name</span>
              <input value={form.name} onChange={(e) => updateField('name', e.target.value)} required className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Slug</span>
              <input value={form.slug} onChange={(e) => updateField('slug', e.target.value)} required className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm" />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-obsidian">Description</span>
            <textarea value={form.description} onChange={(e) => updateField('description', e.target.value)} rows={3} className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm" />
          </label>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Gender</span>
              <select value={form.gender} onChange={(e) => updateField('gender', e.target.value as ProductForm['gender'])} className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm">
                <option value="women">Women</option>
                <option value="men">Men</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Category</span>
              <select value={form.category} onChange={(e) => updateField('category', e.target.value as ProductForm['category'])} className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm">
                <option value="tops">Tops</option>
                <option value="bottoms">Bottoms</option>
                <option value="dresses">Dresses</option>
                <option value="outerwear">Outerwear</option>
                <option value="accessories">Accessories</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Status</span>
              <select value={form.status} onChange={(e) => updateField('status', e.target.value as ProductForm['status'])} className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Drop</span>
              <input value={form.drop} onChange={(e) => updateField('drop', e.target.value)} required className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Fabric</span>
              <input value={form.fabric} onChange={(e) => updateField('fabric', e.target.value)} className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Care</span>
              <input value={form.care} onChange={(e) => updateField('care', e.target.value)} className="w-full rounded-lg border border-obsidian/20 bg-white px-3 py-2 text-sm" />
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-obsidian px-5 py-2 font-ui text-xs font-semibold uppercase tracking-[0.15em] text-ivory hover:bg-deep-gold disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId === null ? 'Create product' : 'Save changes'}
            </button>
            {editingId !== null ? (
              <button
                type="button"
                onClick={startCreate}
                className="rounded-full border border-obsidian/20 px-5 py-2 font-ui text-xs font-semibold uppercase tracking-[0.15em] text-obsidian hover:border-deep-gold hover:text-deep-gold"
              >
                Cancel edit
              </button>
            ) : null}
          </div>
        </form>

        {editingId !== null ? (
          <form onSubmit={handleImageUpload} className="space-y-3 rounded-xl border border-obsidian/10 bg-white/60 p-4">
            <h3 className="font-display text-xl font-semibold">Product images</h3>
            <p className="text-xs text-obsidian/60">JPG, PNG, or WebP. Max 5 MB. Drag and drop or choose a file.</p>

            <div
              onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
              onDrop={handleDrop}
              className={`rounded-xl border border-dashed px-4 py-6 text-center text-sm ${dragActive ? 'border-deep-gold bg-gold/10 text-obsidian' : 'border-obsidian/20 bg-ivory/60 text-obsidian/70'}`}
            >
              <p className="font-medium text-obsidian">Drag & drop an image here</p>
              <p className="mt-1 text-xs text-obsidian/60">or use the file picker below</p>
              {uploadFile ? <p className="mt-2 text-xs text-obsidian/80">Selected: {uploadFile.name}</p> : null}
            </div>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-obsidian">Image file</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-obsidian file:mr-3 file:rounded-full file:border file:border-obsidian/20 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-obsidian"
              />
            </label>
            <button
              type="submit"
              disabled={uploading || !uploadFile}
              className="rounded-full border border-obsidian/20 px-5 py-2 font-ui text-xs font-semibold uppercase tracking-[0.15em] text-obsidian hover:border-deep-gold hover:text-deep-gold disabled:opacity-60"
            >
              {uploading ? 'Uploading...' : 'Upload image'}
            </button>

            {selectedProduct?.images?.length ? (
              <div>
                <p className="mb-2 text-sm font-medium text-obsidian">Current images</p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {selectedProduct.images.map((src, index) => (
                    <div key={`${src}-${index}`} className="group relative overflow-hidden rounded-lg border border-obsidian/10 bg-white">
                      <a href={src} target="_blank" rel="noreferrer" className="block">
                        <img src={src} alt={`${selectedProduct.name} ${index + 1}`} className="h-28 w-full object-cover" loading="lazy" />
                      </a>
                      <button
                        type="button"
                        aria-label={`Remove image ${index + 1}`}
                        onClick={() => void handleDeleteImage(src)}
                        className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-obsidian/80 text-ivory hover:bg-ember"
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-obsidian/60">No images uploaded yet.</p>
            )}
          </form>
        ) : null}
        </div>

        <div className="space-y-3">
          <h3 className="font-display text-2xl font-semibold">All products</h3>
          {loading ? <p className="text-sm text-obsidian/70">Loading products...</p> : null}
          {!loading ? (
            <ul className="divide-y divide-obsidian/10 rounded-xl border border-obsidian/10 bg-white/60">
              {products.map((product) => (
                <li key={String(product.id)} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="font-ui text-sm font-semibold text-obsidian">{product.name}</p>
                    <p className="text-xs text-obsidian/70">{product.slug}</p>
                    <p className="mt-1 text-xs text-obsidian/70">{product.gender} · {product.category} · {product.drop || 'no drop'}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="label-caps text-deep-gold">{product.status}</span>
                    <button
                      type="button"
                      onClick={() => startEdit(product)}
                      className="rounded-full border border-obsidian/20 px-3 py-1.5 text-xs font-semibold text-obsidian hover:border-deep-gold hover:text-deep-gold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleStatus(product)}
                      className="rounded-full border border-obsidian/20 px-3 py-1.5 text-xs font-semibold text-obsidian hover:border-deep-gold hover:text-deep-gold"
                    >
                      {product.status === 'published' ? 'Set draft' : 'Publish'}
                    </button>
                  </div>
                </li>
              ))}
              {products.length === 0 ? <li className="px-4 py-3 text-sm text-obsidian/70">No products.</li> : null}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
