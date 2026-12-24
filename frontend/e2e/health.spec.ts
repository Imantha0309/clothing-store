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

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Foundation' })).toBeVisible();
  await expect(page.getByText('API health')).toBeVisible();
  await expect(page.getByText('Healthy')).toBeVisible();
});
