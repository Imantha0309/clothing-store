import { Outlet } from 'react-router-dom';
import { CartDrawer } from './CartDrawer';
import { Footer } from './Footer';
import { Header } from './Header';
import { useCart } from '../lib/useCart';

export function StoreLayout() {
  const { cart, open, openCart, closeCart, updateQty, removeItem } = useCart();
  const count = cart?.totals.item_count ?? 0;

  return (
    <div className="flex min-h-screen flex-col">
      <Header cartCount={count} onOpenCart={openCart} />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
      <CartDrawer
        open={open}
        onClose={closeCart}
        cart={cart}
        onUpdateQty={(sku, qty) => void updateQty(sku, qty)}
        onRemove={(sku) => void removeItem(sku)}
      />
    </div>
  );
}
