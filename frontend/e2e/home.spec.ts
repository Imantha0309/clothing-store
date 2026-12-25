import { expect, test } from '@playwright/test';

test('home page shows the product list and new product card', async ({ page }) => {
  await page.route(/\/api\/v1\/cart(\/.*)?$/, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: { guest_token: 't', items: [], totals: { subtotal_minor: 0, shipping_minor: 0, total_minor: 0, currency: 'LKR', item_count: 0 } } }),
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
            images: [],
            min_price_minor: 45000,
          },
        ],
        page: 1,
        limit: 6,
      }),
    });
  });

  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Catseren home' })).toBeVisible();
  await expect(page.getByText("Women's Tops #001")).toBeVisible();
  await expect(page.getByText(/Drop 001/).first()).toBeVisible();
  await expect(page.getByText('From LKR 450.00')).toBeVisible();
  await expect(page.getByTestId('product-card-placeholder')).toBeVisible();
  await expect(page.getByText('API health')).not.toBeVisible();
  await expect(page.getByText('Healthy')).not.toBeVisible();
});

test('styleguide page shows all component sections', async ({ page }) => {
  await page.goto('/styleguide');

  await expect(page.getByRole('heading', { level: 1, name: 'Styleguide' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Colors' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Product cards' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Size picker' })).toBeVisible();

  await page.getByRole('button', { name: 'Open drawer' }).click();
  await expect(page.getByRole('dialog', { name: 'Your bag' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Your bag' })).toBeHidden();
});

test('home and styleguide have no horizontal scroll at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });

  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Catseren home' })).toBeVisible();

  const hasNoHorizontalScrollHome = await page.evaluate(() => {
    const documentElement = document.documentElement;
    return documentElement.scrollWidth <= documentElement.clientWidth;
  });
  expect(hasNoHorizontalScrollHome).toBe(true);

  await page.goto('/styleguide');
  await expect(page.getByRole('heading', { level: 1, name: 'Styleguide' })).toBeVisible();

  const hasNoHorizontalScroll = await page.evaluate(() => {
    const documentElement = document.documentElement;
    return documentElement.scrollWidth <= documentElement.clientWidth;
  });
  expect(hasNoHorizontalScroll).toBe(true);
});
