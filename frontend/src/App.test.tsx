import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (url === '/api/v1/health') {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              status: 'ok',
              services: { mongodb: { ok: true } },
            }),
          });
        }
        if (url === '/api/v1/products?limit=6') {
          return Promise.resolve({
            ok: true,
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
        return Promise.resolve({ ok: false, json: async () => ({}) });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the product list with product cards and no links yet', async () => {
    render(<App />);

    expect(await screen.findByText("Women's Tops #001")).toBeInTheDocument();
    expect(screen.getByText("Men's Bottoms #002")).toBeInTheDocument();
    expect(screen.getAllByText('Drop 001 · First Light').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('From $450.00 MXN')).toBeInTheDocument();
    expect(screen.getByText('From $620.00 MXN')).toBeInTheDocument();
    expect(screen.getAllByTestId('product-card-placeholder').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole('link', { name: "Women's Tops #001" })).not.toBeInTheDocument();
    expect(screen.queryByText('API health')).not.toBeInTheDocument();
    expect(screen.queryByText('Healthy')).not.toBeInTheDocument();
  });
});
