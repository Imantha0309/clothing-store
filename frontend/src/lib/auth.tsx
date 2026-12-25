import { useEffect, useMemo, useState } from 'react';
import { apiUrl } from './apiBase';
import { AuthContext, type AuthUser, type AuthValue } from './auth-context';

const TOKEN_KEY = 'catseren_auth_token';

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = (typeof localStorage !== 'undefined' && localStorage?.getItem ? localStorage.getItem(TOKEN_KEY) : null);
  const res = await fetch(apiUrl(path), {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  const data = (await res.json()) as T;
  if (!res.ok) throw new Error((data as { message?: string })?.message ?? 'Request failed.');
  return data;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(() => (typeof localStorage !== 'undefined' && localStorage?.getItem ? localStorage.getItem(TOKEN_KEY) : null));

  useEffect(() => {
    if (!token) return;
    void api<{ data: AuthUser }>('/api/v1/me').then((d) => setUser(d.data)).catch(() => {
      localStorage?.removeItem?.(TOKEN_KEY);
      setToken(null);
      setUser(null);
    });
  }, [token]);

  const value = useMemo<AuthValue>(() => ({
    user,
    token,
    async login(email, password) {
      const cartToken = (typeof localStorage !== 'undefined' && localStorage?.getItem ? localStorage.getItem('catseren_cart_token') : null);
      const res = await api<{ data: { user: AuthUser; token: string } }>('/api/v1/auth/login', {
        method: 'POST',
        headers: cartToken ? { 'X-Cart-Token': cartToken } : undefined,
        body: JSON.stringify({ email, password }),
      });
      localStorage?.setItem?.(TOKEN_KEY, res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
    },
    async register(name, email, password) {
      const cartToken = (typeof localStorage !== 'undefined' && localStorage?.getItem ? localStorage.getItem('catseren_cart_token') : null);
      const res = await api<{ data: { user: AuthUser; token: string } }>('/api/v1/auth/register', {
        method: 'POST',
        headers: cartToken ? { 'X-Cart-Token': cartToken } : undefined,
        body: JSON.stringify({ name, email, password, password_confirmation: password }),
      });
      localStorage?.setItem?.(TOKEN_KEY, res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
    },
    async logout() {
      try { await api('/api/v1/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
      localStorage?.removeItem?.(TOKEN_KEY);
      setToken(null);
      setUser(null);
    },
  }), [user, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

