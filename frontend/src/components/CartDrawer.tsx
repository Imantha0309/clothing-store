import { Link } from 'react-router-dom';
import { assetUrl } from '../lib/apiBase';
import { Drawer } from './Drawer';
import { Button } from './Button';
import { formatLkr, type CartPayload } from '../lib/cart';

type Props = {
  open: boolean;
  onClose: () => void;
  cart: CartPayload | null;
  onUpdateQty: (sku: string, qty: number) => void;
  onRemove: (sku: string) => void;
};

export function CartDrawer({ open, onClose, cart, onUpdateQty, onRemove }: Props) {
  const items = cart?.items ?? [];
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Your bag"
      footer={
        <div className="space-y-3">
          <div className="flex items-center justify-between font-ui text-sm">
            <span className="text-obsidian/70">Subtotal</span>
            <span className="font-semibold text-obsidian">{formatLkr(cart?.totals.subtotal_minor ?? 0)}</span>
          </div>
          <p className="text-xs text-obsidian/60">Shipping and taxes calculated at checkout.</p>
          <Link to="/checkout" onClick={onClose} className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-obsidian px-6 py-3 font-ui text-xs font-semibold uppercase tracking-[0.2em] text-ivory hover:bg-ember">
            Checkout
          </Link>
          <Button className="w-full" variant="ghost" onClick={onClose}>
            Continue shopping
          </Button>
        </div>
      }
    >
      {items.length === 0 ? (
        <p className="font-ui text-sm text-obsidian/75">Your bag is empty.</p>
      ) : (
        <ul className="space-y-4">
          {items.map((item) => (
            <li key={item.variant_sku} className="border-b border-obsidian/10 pb-4">
              <div className="flex gap-3">
                <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-dune/20">
                  {item.image ? <img src={assetUrl(item.image)} alt="" className="h-full w-full object-cover" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-ui text-sm font-semibold text-obsidian">{item.name}</p>
                  <p className="mt-1 text-xs text-obsidian/70">{item.size} / {item.color}</p>
                  <p className="mt-1 text-sm text-deep-gold">{formatLkr(item.price_minor)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button type="button" className="min-h-9 min-w-9 rounded-full border border-obsidian/20 text-sm" aria-label={`Decrease ${item.name}`} onClick={() => onUpdateQty(item.variant_sku, item.qty - 1)}>âˆ’</button>
                    <span className="min-w-6 text-center text-sm" aria-label="Quantity">{item.qty}</span>
                    <button type="button" className="min-h-9 min-w-9 rounded-full border border-obsidian/20 text-sm" aria-label={`Increase ${item.name}`} onClick={() => onUpdateQty(item.variant_sku, item.qty + 1)}>+</button>
                    <button type="button" className="ml-auto text-xs text-ember underline underline-offset-2" onClick={() => onRemove(item.variant_sku)}>Remove</button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}

