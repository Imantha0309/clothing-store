import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../lib/auth-context';
import { AdminLayout } from './AdminLayout';
import { AdminAuditLogsPage } from './AdminAuditLogsPage';
import { AdminOrdersPage } from './AdminOrdersPage';
import { AdminProductsPage } from './AdminProductsPage';
import { AdminStockPage } from './AdminStockPage';
import { AdminVariantsPage } from './AdminVariantsPage';

function renderAdmin(path: string) {
  return render(
    <AuthContext.Provider
      value={{
        user: { id: '1', name: 'Admin', email: 'admin@example.com', is_admin: true, addresses: [] },
        token: 'test-token',
        login: async () => {},
        register: async () => {},
        logout: async () => {},
      }}
    >
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="variants" element={<AdminVariantsPage />} />
            <Route path="stock" element={<AdminStockPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('Admin pages', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders products', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [{ id: 1, slug: 'linen-shirt', name: 'Linen Shirt', status: 'draft', gender: 'women', category: 'tops', drop: '001-first-light' }] }),
    }));
    renderAdmin('/admin/products');
    expect(await screen.findByText('Linen Shirt')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Products' })).toBeInTheDocument();
  });

  it('renders variants', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/v1/admin/products')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: [{ id: 1, name: 'Linen Shirt', slug: 'linen-shirt' }] }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({ data: [{ id: 10, product_id: 1, sku: 'SKU-1', size: 'M', color: 'ivory', price_minor: 1000, stock: 2 }] }),
      });
    }));
    renderAdmin('/admin/variants');
    expect(await screen.findByText('SKU-1')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Variants' })).toBeInTheDocument();
  });

  it('renders low stock', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [{ sku: 'LOW-1', size: 'S', color: 'sand', stock: 1 }] }),
    }));
    renderAdmin('/admin/stock');
    expect(await screen.findByText('LOW-1')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Low stock' })).toBeInTheDocument();
  });

  it('renders orders', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [{ number: 'ORD-1', status: 'pending' }] }),
    }));
    renderAdmin('/admin/orders');
    expect(await screen.findByText('ORD-1')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Orders' })).toBeInTheDocument();
  });

  it('renders audit logs', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [{ event: 'product.updated', entity: 'product', entity_id: '123' }] }),
    }));
    renderAdmin('/admin/audit-logs');
    expect(await screen.findByText('product.updated')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Audit log' })).toBeInTheDocument();
  });
});
