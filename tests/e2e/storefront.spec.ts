import { expect, test } from '@playwright/test';

const routes = [
  '/',
  '/design',
  '/shop',
  '/products/personalized-garden-tag',
  '/how-it-works',
  '/about',
  '/faq',
  '/bulk-orders',
  '/cart',
  '/checkout',
  '/order-confirmation',
  '/track-order',
  '/contact',
  '/privacy',
  '/terms',
  '/shipping',
  '/returns',
  '/accessibility',
  '/admin',
  '/admin/login',
];

test('all storefront and operator entry routes render without server errors', async ({ page }) => {
  for (const path of routes) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('h1'), path).toHaveCount(1);
    await expect(page.locator('#main'), path).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      `${path} should fit its viewport`,
    ).toBe(true);
  }
});

test('unknown pages return a real 404', async ({ page }) => {
  const response = await page.goto('/not-a-lulu-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('link', { name: /Back to LuLu/ })).toBeVisible();
});
