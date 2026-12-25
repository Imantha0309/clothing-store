import { apiUrl } from './apiBase';

export type CartItem = {
  product_slug: string;
  variant_sku: string;
  name: string;
  image: string | null;
  size: string;
  color: string;
  qty: number;
  price_minor: number;
  line_total_minor: number;
};

export type CartPayload = {
  guest_token: string;
  items: CartItem[];
  totals: {
    subtotal_minor: number;
    shipping_minor: number;
    total_minor: number;
    currency: string;
    item_count: number;
  };
};

const TOKEN_KEY = 'catseren_cart_token';

export function getCartToken(): string | null {
  return typeof localStorage !== 'undefined' && localStorage?.getItem ? localStorage.getItem(TOKEN_KEY) : null;
}

export function setCartToken(token: string) {
  if (typeof localStorage !== 'undefined' && localStorage?.setItem) localStorage.setItem(TOKEN_KEY, token);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getCartToken();
  const res = await fetch(apiUrl(path), {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { 'X-Cart-Token': token } : {}),
      ...(init?.headers ?? {}),
    },
  });

  const newToken = res.headers.get('X-Cart-Token');
  if (newToken) setCartToken(newToken);

  const data = (await res.json()) as T;
  if (!res.ok) {
    const msg = (data as { message?: string })?.message ?? 'Cart request failed.';
    throw new Error(msg);
  }
  return data;
}

export async function fetchCart(): Promise<CartPayload> {
  const data = await request<{ data: CartPayload }>('/api/v1/cart');
  return data.data;
}

export async function addCartItem(input: { product_slug: string; variant_sku: string; qty: number }): Promise<CartPayload> {
  const data = await request<{ data: CartPayload }>('/api/v1/cart/items', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.data;
}

export async function updateCartItem(variantSku: string, qty: number): Promise<CartPayload> {
  const data = await request<{ data: CartPayload }>(`/api/v1/cart/items/${encodeURIComponent(variantSku)}`, {
    method: 'PATCH',
    body: JSON.stringify({ qty }),
  });
  return data.data;
}

export async function removeCartItem(variantSku: string): Promise<CartPayload> {
  const data = await request<{ data: CartPayload }>(`/api/v1/cart/items/${encodeURIComponent(variantSku)}`, {
    method: 'DELETE',
  });
  return data.data;
}

export function formatLkr(minor: number): string {
  const amount = new Intl.NumberFormat('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(minor / 100);
  return `LKR ${amount}`;
}

