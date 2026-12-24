import { expect, test } from '@playwright/test';

test('home page shows health section', async ({ page }) => {
  await page.route('**/api/v1/health', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: 'ok',
        services: { mongodb: { ok: true } },
      }),
    });
  });

  await page.route(/\/api\/v1\/products(\?.*)?$/, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        data: [
          {
            slug: 'women-tops-001',
            name: "Women's Tops #001",
            gender: 'women',
            category: 'tops',
            drop: '001-first-light',
            description: 'A stylish tops for women.',
            status: 'published',
            images: ['/images/women-tops-001.jpg'],
            fabric: '100% cotton',
            care: 'Machine wash cold',
          },
        ],
        page: 1,
        limit: 6,
      }),
    });
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Foundation' })).toBeVisible();
  await expect(page.getByText('API health')).toBeVisible();
  await expect(page.getByText('Healthy')).toBeVisible();
  await expect(page.getByText("Women's Tops #001")).toBeVisible();
  await expect(page.getByText('published', { exact: true })).toBeVisible();
});
