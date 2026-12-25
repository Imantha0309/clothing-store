import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiUrl, assetUrl } from './apiBase';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('apiBase', () => {
  it('prefixes API requests with VITE_API_URL', () => {
    vi.stubEnv('VITE_API_URL', 'https://clothing-store-gadf.onrender.com/');
    expect(apiUrl('/api/v1/products?limit=6')).toBe(
      'https://clothing-store-gadf.onrender.com/api/v1/products?limit=6',
    );
  });

  it('prefixes backend storage assets with VITE_API_URL but keeps local media paths', () => {
    vi.stubEnv('VITE_API_URL', 'https://clothing-store-gadf.onrender.com');
    expect(assetUrl('/storage/products/a.jpg')).toBe(
      'https://clothing-store-gadf.onrender.com/storage/products/a.jpg',
    );
    expect(assetUrl('/media/hero.jpg')).toBe('/media/hero.jpg');
  });
});
