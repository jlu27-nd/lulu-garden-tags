import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const savedItem = {
  id: 'e808c3e7-4ca5-47e1-8ce3-d6f61d93e4a3',
  quantity: 1,
  design: {
    version: 1,
    line1: 'Rosa',
    line2: 'Mémé’s rose',
    italicLine1: true,
    illustrationId: 'rose',
    quoteFormatting: false,
  },
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript((item) => {
    localStorage.setItem('lulu-cart-v1', JSON.stringify([item]));
  }, savedItem);
});

test('shopping and checkout remain accessible with a saved design', async ({ page }) => {
  for (const path of ['/shop', '/products/personalized-garden-tag', '/cart', '/checkout']) {
    await page.goto(path);
    await expect(page.getByRole('link', { name: /Shopping bag, 1 item/ })).toBeVisible();
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations, path).toEqual([]);
  }
});

test('the purchase journey uses customer language and clearly states availability', async ({
  page,
}) => {
  for (const path of [
    '/',
    '/shop',
    '/products/personalized-garden-tag',
    '/design',
    '/cart',
    '/checkout',
  ]) {
    await page.goto(path);
    const copy = await page.locator('#main').innerText();
    expect(copy, path).not.toMatch(
      /\b(CAD|Coupon E|nozzle|renderer|service.role|provisional|development price|development rendering|manufacturing approval)\b/i,
    );
  }
  await expect(page.getByRole('button', { name: 'Continue to secure checkout' })).toBeDisabled();
  await expect(page.getByRole('status')).toContainText(
    /opening|open soon|not.*(?:accepting|taking).*orders|ordering.*(?:soon|closed|unavailable)/i,
  );
});
