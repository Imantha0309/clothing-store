import { useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';

type OrderItem = {
  name?: string;
  variant_sku?: string;
  qty?: number;
  price_minor?: number;
  line_total_minor?: number;
};

type Order = {
  id?: number | string;
  number: string;
  status: string;
  payment_status?: string | null;
  payment_provider?: string | null;
  items?: OrderItem[];
  totals?: { subtotal_minor?: number; total_minor?: number; currency?: string };
  address?: Record<string, unknown> | null;
  created_at?: string;
};

const TRANSITIONS: Record<string, string[]> = {
  pending: ['paid', 'cancelled', 'refunded'],
  paid: ['packed'],
  packed: ['shipped'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
  refunded: [],
};

function formatMinor(amount: number | undefined, currency = 'LKR'): string {
  if (typeof amount !== 'number') return `${currency} 0.00`;
  return `${currency} ${(amount / 100).toFixed(2)}`;
}

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  async function loadOrders() {
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetch<{ data: Order[] }>('/api/v1/admin/orders');
      setOrders(data.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOrders();
  }, []);

  async function openOrder(order: Order) {
    if (order.id === undefined || order.id === null) {
      setSelected(order);
      return;
    }
    setDetailLoading(true);
    setError(null);
    try {
      const data = await adminFetch<{ data: Order }>(`/api/v1/admin/orders/${order.id}`);
      setSelected(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load order detail.');
    } finally {
      setDetailLoading(false);
    }
  }

  async function updateStatus(nextStatus: string) {
    if (!selected?.id) return;
    setUpdating(true);
    setError(null);
    setNotice(null);
    try {
      const data = await adminFetch<{ data: Order }>(`/api/v1/admin/orders/${selected.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setSelected(data.data);
      setNotice(`Order ${data.data.number} updated to ${data.data.status}.`);
      await loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order status.');
    } finally {
      setUpdating(false);
    }
  }

  const allowed = selected ? (TRANSITIONS[selected.status] ?? []) : [];

  return (
    <section aria-labelledby="admin-orders-heading" className="space-y-6">
      <div>
        <h2 id="admin-orders-heading" className="font-display text-3xl font-semibold">Orders</h2>
        <p className="mt-1 text-sm text-obsidian/70">Review orders and apply valid status transitions.</p>
      </div>

      {notice ? <p className="text-sm text-deep-gold">{notice}</p> : null}
      {error ? <p role="alert" className="text-sm text-ember">{error}</p> : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-3">
          <h3 className="font-display text-2xl font-semibold">All orders</h3>
          {loading ? <p className="text-sm text-obsidian/70">Loading orders...</p> : null}
          {!loading ? (
            <ul className="divide-y divide-obsidian/10 rounded-xl border border-obsidian/10 bg-white/60">
              {orders.map((order) => (
                <li key={String(order.id ?? order.number)}>
                  <button
                    type="button"
                    onClick={() => void openOrder(order)}
                    className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left hover:bg-obsidian/[0.03]"
                  >
                    <div>
                      <p className="font-ui text-sm font-semibold text-obsidian">{order.number}</p>
                      <p className="text-xs text-obsidian/70">{formatMinor(order.totals?.total_minor, order.totals?.currency ?? 'LKR')}</p>
                    </div>
                    <span className="label-caps text-deep-gold">{order.status}</span>
                  </button>
                </li>
              ))}
              {orders.length === 0 ? <li className="px-4 py-3 text-sm text-obsidian/70">No orders.</li> : null}
            </ul>
          ) : null}
        </div>

        <div className="rounded-xl border border-obsidian/10 bg-white/60 p-4">
          <h3 className="font-display text-2xl font-semibold">Order detail</h3>
          {detailLoading ? <p className="mt-3 text-sm text-obsidian/70">Loading detail...</p> : null}
          {!selected && !detailLoading ? <p className="mt-3 text-sm text-obsidian/70">Select an order to view details.</p> : null}
          {selected && !detailLoading ? (
            <div className="mt-4 space-y-4">
              <div>
                <p className="font-ui text-sm font-semibold text-obsidian">{selected.number}</p>
                <p className="text-sm text-obsidian/70">Status: <span className="font-medium text-obsidian">{selected.status}</span></p>
                <p className="text-sm text-obsidian/70">Payment: {selected.payment_status ?? 'n/a'} ({selected.payment_provider ?? 'n/a'})</p>
                <p className="text-sm text-obsidian/70">Total: {formatMinor(selected.totals?.total_minor, selected.totals?.currency ?? 'LKR')}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-obsidian">Items</p>
                <ul className="mt-2 space-y-2">
                  {(selected.items ?? []).map((item, index) => (
                    <li key={`${item.variant_sku ?? 'item'}-${index}`} className="text-sm text-obsidian/80">
                      {item.name ?? 'Item'} ({item.variant_sku ?? 'SKU'}) × {item.qty ?? 0} — {formatMinor(item.line_total_minor ?? item.price_minor, selected.totals?.currency ?? 'LKR')}
                    </li>
                  ))}
                  {(selected.items ?? []).length === 0 ? <li className="text-sm text-obsidian/70">No items.</li> : null}
                </ul>
              </div>

              <div>
                <p className="text-sm font-medium text-obsidian">Shipping address</p>
                {selected.address ? (
                  <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-obsidian/[0.03] p-3 text-xs text-obsidian/80">{JSON.stringify(selected.address, null, 2)}</pre>
                ) : (
                  <p className="mt-2 text-sm text-obsidian/70">No address.</p>
                )}
              </div>

              <div>
                <p className="text-sm font-medium text-obsidian">Status change</p>
                {allowed.length === 0 ? (
                  <p className="mt-2 text-sm text-obsidian/70">No further transitions available.</p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {allowed.map((status) => (
                      <button
                        key={status}
                        type="button"
                        disabled={updating}
                        onClick={() => void updateStatus(status)}
                        className="rounded-full border border-obsidian/20 px-4 py-2 font-ui text-xs font-semibold uppercase tracking-[0.15em] text-obsidian hover:border-deep-gold hover:text-deep-gold disabled:opacity-60"
                      >
                        Mark {status}
                      </button>
                    ))}
                  </div>
                )}
                <p className="mt-2 text-xs text-obsidian/60">Only valid server-side transitions are allowed.</p>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
