import { useEffect, useState } from 'react';
import { apiUrl } from '../lib/apiBase';
import { Link, Navigate } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../lib/useAuth';
import { formatLkr } from '../lib/cart';

type Order = { id: string; number: string; status: string; total_minor: number; currency: string; created_at?: string };
type Address = { id?: string; name: string; line1: string; city: string; country: string; phone?: string };

async function authFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem('catseren_auth_token');
  const res = await fetch(apiUrl(path), { ...init, headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init?.headers ?? {}) } });
  const data = (await res.json()) as T;
  if (!res.ok) throw new Error((data as { message?: string }).message ?? 'Request failed');
  return data;
}

export function AccountPage() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState<Address>({ name: '', line1: '', city: '', country: 'LK', phone: '' });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    void authFetch<{ data: Order[] }>('/api/v1/me/orders').then((d) => setOrders(d.data)).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Failed to load orders'));
    void authFetch<{ data: Address[] }>('/api/v1/me/addresses').then((d) => setAddresses(d.data)).catch(() => {});
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  async function addAddress(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const d = await authFetch<{ data: Address[] }>('/api/v1/me/addresses', { method: 'POST', body: JSON.stringify(form) });
      setAddresses(d.data);
      setForm({ name: '', line1: '', city: '', country: 'LK', phone: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save address');
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <PageMeta title="Account" description="Your Catseren account." />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps text-deep-gold">Account</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-obsidian">Hello, {user.name}</h1>
        </div>
        <button className="font-ui text-sm text-ember underline underline-offset-4" onClick={() => void logout()}>Sign out</button>
      </div>
      {error ? <p role="alert" className="mt-4 text-sm text-ember">{error}</p> : null}
      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="orders-heading">
          <h2 id="orders-heading" className="font-display text-2xl font-semibold text-obsidian">Order history</h2>
          {orders.length === 0 ? <p className="mt-4 font-ui text-sm text-obsidian/70">No orders yet. <Link className="text-deep-gold underline" to="/">Shop the drop</Link></p> : (
            <ul className="mt-4 space-y-3">
              {orders.map((o) => (
                <li key={o.id} className="rounded-xl border border-obsidian/10 p-4 font-ui text-sm">
                  <div className="flex justify-between gap-4"><span className="font-semibold text-obsidian">{o.number}</span><span className="text-deep-gold">{formatLkr(o.total_minor)}</span></div>
                  <p className="mt-1 text-obsidian/70">Status: {o.status}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="addresses-heading">
          <h2 id="addresses-heading" className="font-display text-2xl font-semibold text-obsidian">Addresses</h2>
          <ul className="mt-4 space-y-3">
            {addresses.map((a) => (
              <li key={a.id ?? a.line1} className="rounded-xl border border-obsidian/10 p-4 font-ui text-sm text-obsidian/80">
                <p className="font-semibold text-obsidian">{a.name}</p>
                <p>{a.line1}, {a.city}, {a.country}</p>
              </li>
            ))}
          </ul>
          <form className="mt-6 space-y-3" onSubmit={(e) => void addAddress(e)}>
            <h3 className="font-ui text-sm font-semibold text-obsidian">Add address</h3>
            <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" placeholder="Address line 1" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} required />
            <div className="grid grid-cols-2 gap-3">
              <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
              <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" placeholder="Country (LK)" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} required />
            </div>
            <input className="min-h-11 w-full rounded-lg border border-obsidian/20 bg-ivory px-3 text-sm" placeholder="Phone (optional)" value={form.phone ?? ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <button className="min-h-11 rounded-full border border-obsidian px-5 font-ui text-xs font-semibold uppercase tracking-[0.15em] text-obsidian">Save address</button>
          </form>
        </section>
      </div>
    </main>
  );
}

