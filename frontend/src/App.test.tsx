import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (url === '/api/v1/cart') {
          return Promise.resolve({
            ok: true,
            headers: new Headers(),
            json: async () => ({
              data: { guest_token: 't', items: [], totals: { subtotal_minor: 0, shipping_minor: 0, total_minor: 0, currency: 'LKR', item_count: 0 } },
            }),
          });
        }
        if (url === '/api/v1/products?limit=6') {
          return Promise.resolve({
            ok: true,
            headers: new Headers(),
            json: async () => ({
              data: [
                {
                  slug: 'women-tops-001',
                  name: "Women's Tops #001",
                  gender: 'women',
                  category: 'tops',
                  drop: '001-first-light',
                  description: 'A stylish tops for women.',
                  status: 'published',
                  images: [],
                  min_price_minor: 45000,
                },
                {
                  slug: 'men-bottoms-002',
                  name: "Men's Bottoms #002",
                  gender: 'men',
                  category: 'bottoms',
                  drop: '001-first-light',
                  description: 'A stylish bottoms for men.',
                  status: 'published',
                  images: ['/images/men-bottoms-002.jpg'],
                  min_price_minor: 62000,
                },
              ],
              page: 1,
              limit: 6,
            }),
          });
        }
        return Promise.resolve({ ok: false, headers: new Headers(), json: async () => ({}) });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders home catalog with product cards linking to product pages', async () => {
    render(<App />);

    expect(await screen.findByText("Women's Tops #001")).toBeInTheDocument();
    expect(screen.getByText("Men's Bottoms #002")).toBeInTheDocument();
    expect(screen.getAllByText(/Drop 001/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('From LKR 450.00')).toBeInTheDocument();
    expect(screen.getByText('From LKR 620.00')).toBeInTheDocument();
    expect(screen.getAllByTestId('product-card-placeholder').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: /Women's Tops #001/i })).toHaveAttribute('href', '/product/women-tops-001');
    expect(screen.queryByText('API health')).not.toBeInTheDocument();
  });
});
