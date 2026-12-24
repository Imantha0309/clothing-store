import { expect, test } from '@playwright/test';

test('mobile shopper goes from home to a filled cart', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  const product = {
    slug: 'women-tops-001',
    name: "Women's Tops #001",
    gender: 'women',
    category: 'tops',
    drop: '001-first-light',
    description: 'A stylish tops for women.',
    images: [],
    fabric: 'Linen blend',
    care: 'Cold wash',
    min_price_minor: 45000,
    variants: [
      { sku: 'WT-001-IVORY-S', size: 'S', color: 'ivory', price_minor: 45000, stock: 5 },
      { sku: 'WT-001-IVORY-M', size: 'M', color: 'ivory', price_minor: 45000, stock: 2 },
    ],
  };

  let cartItems: Array<{
    product_slug: string;
    variant_sku: string;
    name: string;
    image: string | null;
    size: string;
    color: string;
    qty: number;
    price_minor: number;
    line_total_minor: number;
  }> = [];

  await page.route(/\/api\/v1\/cart(\/items.*)?$/, async (route) => {
    const method = route.request().method();
    const url = route.request().url();
    if (method === 'GET' && /\/api\/v1\/cart\/?$/.test(new URL(url).pathname)) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'X-Cart-Token': 'guest-test' },
        body: JSON.stringify({
          data: {
            guest_token: 'guest-test',
            items: cartItems,
            totals: {
              subtotal_minor: cartItems.reduce((s, i) => s + i.line_total_minor, 0),
              shipping_minor: 0,
              total_minor: cartItems.reduce((s, i) => s + i.line_total_minor, 0),
              currency: 'LKR',
              item_count: cartItems.reduce((s, i) => s + i.qty, 0),
            },
          },
        }),
      });
      return;
    }

    if (method === 'POST' && url.includes('/api/v1/cart/items')) {
      const body = route.request().postDataJSON() as { variant_sku: string; qty: number };
      const variant = product.variants.find((v) => v.sku === body.variant_sku)!;
      cartItems = [
        {
          product_slug: product.slug,
          variant_sku: variant.sku,
          name: product.name,
          image: null,
          size: variant.size,
          color: variant.color,
          qty: body.qty,
          price_minor: variant.price_minor,
          line_total_minor: variant.price_minor * body.qty,
        },
      ];
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        headers: { 'X-Cart-Token': 'guest-test' },
        body: JSON.stringify({
          data: {
            guest_token: 'guest-test',
            items: cartItems,
            totals: { subtotal_minor: 45000, shipping_minor: 0, total_minor: 45000, currency: 'LKR', item_count: 1 },
          },
        }),
      });
      return;
    }

    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: { guest_token: 'guest-test', items: cartItems, totals: { subtotal_minor: 0, shipping_minor: 0, total_minor: 0, currency: 'LKR', item_count: 0 } } }) });
  });

  await page.route(/\/api\/v1\/products(\/[^/?]+)?(\?.*)?$/, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/women-tops-001')) {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: product }) });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: [product], page: 1, limit: 24 }),
    });
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Best sellers' })).toBeVisible();
  await page.getByRole('link', { name: /Women's Tops #001/i }).click();

  await expect(page).toHaveURL(/\/product\/women-tops-001/);
  await expect(page.getByRole('heading', { name: "Women's Tops #001" })).toBeVisible();
  await page.getByRole('button', { name: 'ivory', exact: true }).click();
  await page.getByRole('button', { name: 'Size M', exact: true }).click();
  await page.getByRole('button', { name: 'Add to bag' }).click();

  const dialog = page.getByRole('dialog', { name: 'Your bag' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Women's Tops #001")).toBeVisible();
  await expect(dialog.getByText('Subtotal')).toBeVisible();
  await expect(dialog.getByText('LKR 450.00').first()).toBeVisible();
});
