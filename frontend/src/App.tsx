import { useEffect, useState } from 'react';

type HealthResponse = {
  status: string;
  services: {
    mongodb: {
      ok: boolean;
      error?: string;
    };
  };
};

type Product = {
  slug: string;
  name: string;
  gender: string;
  category: string;
  drop: string;
  description: string;
  status: string;
  images: string[];
  fabric: string | null;
  care: string | null;
};

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHealth = async () => {
      try {
        const response = await fetch('/api/v1/health');
        const data = (await response.json()) as HealthResponse;
        setHealth(data);
        if (!response.ok) {
          setError(data.services?.mongodb?.error ?? 'Health check reported an issue.');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load health status.');
      } finally {
        setLoading(false);
      }
    };

    void loadHealth();
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await fetch('/api/v1/products?limit=6');
        if (!response.ok) {
          setError('Failed to load products.');
          return;
        }
        const data = (await response.json()) as { data: Product[] };
        setProducts(data.data ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load products.');
      }
    };

    void loadProducts();
  }, []);

  const mongoOk = health?.services.mongodb.ok === true;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-16">
        <header className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400">
            Clothing Store
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">Foundation</h1>
          <p className="text-slate-300">
            Laravel API + React frontend. This page shows the live backend health check and catalog.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-medium">API health</h2>
              <p className="text-sm text-slate-400">GET /api/v1/health</p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                loading
                  ? 'bg-slate-800 text-slate-300'
                  : mongoOk
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-rose-500/15 text-rose-300'
              }`}
            >
              {loading ? 'Checking...' : mongoOk ? 'Healthy' : 'Unavailable'}
            </span>
          </div>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-950/60 p-4">
              <dt className="text-sm text-slate-400">Overall status</dt>
              <dd className="mt-1 text-lg font-medium">{health?.status ?? '...'}</dd>
            </div>
            <div className="rounded-xl bg-slate-950/60 p-4">
              <dt className="text-sm text-slate-400">MongoDB</dt>
              <dd className="mt-1 text-lg font-medium">
                {loading ? '...' : mongoOk ? 'Connected' : 'Not connected'}
              </dd>
            </div>
          </dl>

          {error ? (
            <p className="mt-4 rounded-lg border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </p>
          ) : null}

          {health ? (
            <pre className="mt-4 overflow-auto rounded-lg bg-slate-950 p-4 text-sm text-slate-300">
              {JSON.stringify(health, null, 2)}
            </pre>
          ) : null}

          <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
            <h2 className="text-lg font-medium mb-4">Catalog (published products)</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.length === 0 ? (
                <p className="col-span-full text-sm text-slate-400">No products available.</p>
              ) : (
                products.map((product) => (
                  <li
                    key={product.slug}
                    className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                  >
                    <h3 className="text-sm font-medium text-slate-100">{product.name}</h3>
                    <p className="text-xs text-slate-400">
                      {product.gender} · {product.category} · {product.drop}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {product.description}
                    </p>
                    <span
                      className={`inline-block mt-2 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        product.status === 'published'
                          ? 'bg-emerald-900/30 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-900/30 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {product.status}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </section>
        </section>
      </div>
    </main>
  );
}

export default App;
