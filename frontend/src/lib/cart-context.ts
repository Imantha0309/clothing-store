import { createContext } from 'react';
import type { CartPayload } from './cart';

export type CartContextValue = {
  cart: CartPayload | null;
  open: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (input: { product_slug: string; variant_sku: string; qty: number }) => Promise<void>;
  updateQty: (sku: string, qty: number) => Promise<void>;
  removeItem: (sku: string) => Promise<void>;
};

export const CartContext = createContext<CartContextValue | null>(null);
