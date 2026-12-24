import { useEffect, useMemo, useState } from 'react';
import { addCartItem, fetchCart, removeCartItem, updateCartItem } from './cart';
import { CartContext, type CartContextValue } from './cart-context';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Awaited<ReturnType<typeof fetchCart>> | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    void fetchCart().then(setCart).catch(() => {
      // Guest cart is created lazily by backend; ignore initial load failures.
    });
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      open,
      openCart: () => setOpen(true),
      closeCart: () => setOpen(false),
      async addItem(input) {
        const next = await addCartItem(input);
        setCart(next);
        setOpen(true);
      },
      async updateQty(sku, qty) {
        const next = await updateCartItem(sku, qty);
        setCart(next);
      },
      async removeItem(sku) {
        const next = await removeCartItem(sku);
        setCart(next);
      },
    }),
    [cart, open],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
