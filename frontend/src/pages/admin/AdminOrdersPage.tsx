import { useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';

type Order = {
  _id?: string;
  number: string;
  status: string;
};

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    adminFetch<{ data: Order[] }>('/api/v1/admin/orders')
      .then((data) => {
        if (!cancelled) setOrders(data.data ?? []);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load orders.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="admin-orders-heading" className="space-y-4">
      <h2 id="admin-orders-heading" className="font-display text-3xl font-semibold">Orders</h2>
      {loading ? <p className="text-sm text-obsidian/70">Loading orders...</p> : null}
      {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}
      {!loading && !error ? (
        <ul className="divide-y divide-obsidian/10 rounded-xl border border-obsidian/10">
          {orders.map((order) => (
            <li key={order._id ?? order.number} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <p className="font-ui text-sm font-semibold text-obsidian">{order.number}</p>
              <span className="label-caps text-deep-gold">{order.status}</span>
            </li>
          ))}
          {orders.length === 0 ? <li className="px-4 py-3 text-sm text-obsidian/70">No orders.</li> : null}
        </ul>
      ) : null}
    </section>
  );
}
