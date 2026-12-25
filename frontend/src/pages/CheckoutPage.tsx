import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../lib/useAuth';
import { apiUrl } from '../lib/apiBase';
import { formatLkr } from '../lib/cart';
import { useCart } from '../lib/useCart';

const PROVIDERS = [
  { id: 'lankapay', label: 'LankaPay (simulated)' },
  { id: 'visa_master', label: 'Visa / Master (simulated)' },
  { id: 'koko', label: 'Koko (simulated)' },
  { id: 'cod', label: 'Cash on delivery' },
] as const;

type Sim = 'success' | 'failure' | 'timeout';

export function CheckoutPage() {
  const { user } = useAuth();
  const { cart } = useCart();
  const [provider, setProvider] = useState<string>('lankapay');
  const [simulation, setSimulation] = useState<Sim>('success');
  const [address, setAddress] = useState({ name: '', line1: '', line2: '', city: '', postal_code: '', country: 'LK', phone: '' });
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ number: string; status: string; total: number } | null>(null);
  const [loading, setLoading] = useState(false);

  if (!user) return <Navigate to="/login" replace />;

  const items = cart?.items ?? [];
  const total = cart?.totals.total_minor ?? 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('catseren_auth_token');
      const cartToken = localStorage.getItem('catseren_cart_token');
      const res = await fetch(apiUrl('/api/v1/checkout'), {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(cartToken ? { 'X-Cart-Token': cartToken } : {}),
        },
        body: JSON.stringify({
          provider,
          simulation,
          idempotency_key: crypto.randomUUID(),
          address,
        }),
      });
      const data = (await res.json()) as { data?: { order?: { number: string; status: string; totals: { total_minor: number } } }; message?: string };
      if (!res.ok) throw new Error(data.message ?? 'Checkout failed.');
      const order = data.data?.order;
      setResult({ number: order?.number ?? '', status: order?.status ?? 'pending', total: order?.totals.total_minor ?? 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <PageMeta title="Checkout" description="Checkout your Catseren bag." />
      <p className="label-caps text-deep-gold">Checkout</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-obsidian">Checkout</h1>

      <div className="mt-4 rounded-xl border border-deep-gold/30 bg-dune/15 px-4 py-3 font-ui text-sm text-obsidian">
        <strong>Test mode, no real payment.</strong> Simulated providers only. No card numbers are collected.
      </div>

      {result ? (
        <div className="mt-8 rounded-2xl border border-obsidian/10 bg-ivory p-6">
          <h2 className="font-display text-2xl font-semibold text-obsidian">Order {result.number}</h2>
          <p className="mt-2 font-ui text-sm text-obsidian/80">Status: {result.status}</p>
          <p className="mt-1 font-ui text-sm text-obsidian/80">Total: {formatLkr(result.total)}</p>
          <Link className="mt-4 inline-block font-ui text-sm text-deep-gold underline underline-offset-4" to="/account">View order history</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <form className="space-y-4" onSubmit={(e) => void submit(e)}>
            <h2 className="font-display text-2xl font-semibold text-obsidian">Delivery</h2>
            <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" placeholder="Full name" value={address.name} onChange={(e) => setAddress({ ...address, name: e.target.value })} required />
            <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" placeholder="Address line 1" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} required />
            <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" placeholder="Address line 2 (optional)" value={address.line2} onChange={(e) => setAddress({ ...address, line2: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required />
              <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" placeholder="Postal code" value={address.postal_code} onChange={(e) => setAddress({ ...address, postal_code: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" placeholder="Country (LK)" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} required />
              <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" placeholder="Phone" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
            </div>

            <fieldset className="space-y-2 pt-2">
              <legend className="font-ui text-sm font-semibold text-obsidian">Payment method (simulated)</legend>
              {PROVIDERS.map((p) => (
                <label key={p.id} className="flex min-h-11 items-center gap-3 rounded-lg border border-obsidian/15 px-3 font-ui text-sm">
                  <input type="radio" name="provider" value={p.id} checked={provider === p.id} onChange={() => setProvider(p.id)} />
                  <span>{p.label}</span>
                </label>
              ))}
            </fieldset>

            <label className="block font-ui text-sm text-obsidian">
              Simulated outcome (test mode)
              <select className="mt-1 min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3" value={simulation} onChange={(e) => setSimulation(e.target.value as Sim)}>
                <option value="success">Success</option>
                <option value="failure">Failure</option>
                <option value="timeout">Timeout</option>
              </select>
            </label>

            {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}
            <button disabled={loading || items.length === 0} className="min-h-11 w-full rounded-full bg-obsidian px-6 font-ui text-xs font-semibold uppercase tracking-[0.2em] text-ivory disabled:opacity-50">
              {loading ? 'Placing order...' : 'Place order (test mode)'}
            </button>
          </form>

          <section aria-labelledby="summary-heading" className="rounded-2xl border border-obsidian/10 bg-dune/10 p-6">
            <h2 id="summary-heading" className="font-display text-2xl font-semibold text-obsidian">Summary</h2>
            {items.length === 0 ? <p className="mt-4 font-ui text-sm text-obsidian/70">Your bag is empty.</p> : (
              <ul className="mt-4 space-y-3">
                {items.map((item) => (
                  <li key={item.variant_sku} className="flex justify-between gap-4 font-ui text-sm text-obsidian/80">
                    <span>{item.name} × {item.qty}</span>
                    <span>{formatLkr(item.line_total_minor)}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex justify-between border-t border-obsidian/10 pt-4 font-ui text-sm font-semibold text-obsidian">
              <span>Total</span><span>{formatLkr(total)}</span>
            </div>
            <p className="mt-2 font-ui text-xs text-obsidian/60">Server-calculated total in LKR. No hidden fees.</p>
          </section>
        </div>
      )}
    </main>
  );
}
