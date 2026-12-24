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

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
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
            Laravel API + React frontend. This page shows the live backend health check.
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
        </section>
      </div>
    </main>
  );
}

export default App;
