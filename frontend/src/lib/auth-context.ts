import { createContext } from 'react';

export type AuthUser = { id: string; name: string; email: string; is_admin: boolean; addresses: Array<Record<string, unknown>> };

export type AuthValue = {
  user: AuthUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthValue | null>(null);
