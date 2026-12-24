import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('App', () => {
  beforeEach(() => {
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
                  description: 'A stylish tops for women, part of the 001-first-light collection.',
                  status: 'published',
                  images: ['/images/women-tops-001.jpg'],
                  fabric: '100% cotton',
                  care: 'Machine wash cold',
                },
                {
                  slug: 'men-bottoms-002',
                  name: "Men's Bottoms #002",
                  gender: 'men',
                  category: 'bottoms',
                  drop: '001-first-light',
                  description: 'A stylish bottoms for men, part of the 001-first-light collection.',
                  status: 'published',
                  images: ['/images/men-bottoms-002.jpg'],
                  fabric: 'Cotton blend',
                  care: 'Machine wash warm',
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

  it('renders the health status from the API', async () => {
    render(<App />);

    expect(screen.getByText('Foundation')).toBeInTheDocument();
    expect(await screen.findByText('Healthy')).toBeInTheDocument();
    expect(screen.getByText('Connected')).toBeInTheDocument();
  });

  it('renders the product list from the API', async () => {
    render(<App />);

    const productNames = await screen.findAllByText(/#\d{3}/);
    expect(productNames.length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/001-first-light/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('published').length).toBeGreaterThanOrEqual(1);
  });
});
