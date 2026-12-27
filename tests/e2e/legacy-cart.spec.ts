import { expect, test } from '@playwright/test';

const legacyItem = {
  id: '5fac70b3-e08e-4a73-9e0f-9d827598a8da',
  quantity: 2,
  design: {
    version: 1,
    line1: 'Abies concolor',
    line2: 'White fir',
    italicLine1: true,
    illustrationId: 'fir',
    quoteFormatting: false,
  },
};

test('existing version-one designs retain their approved layout and colors', async ({ page }) => {
  await page.addInitScript((item) => {
    if (!localStorage.getItem('lulu-cart-v1')) {
      localStorage.setItem('lulu-cart-v1', JSON.stringify([item]));
    }
  }, legacyItem);
  await page.goto('/cart');
  await expect(page.getByRole('link', { name: 'Shopping bag, 2 items' })).toBeVisible();
  const tag = page.getByRole('img', { name: 'Garden tag: Abies concolor, White fir' });
  await expect(tag).toBeVisible();
  await expect(tag.locator(':scope > path').first()).toHaveAttribute('fill', '#000000');
  await expect(tag.locator(':scope > path').nth(1)).toHaveAttribute('stroke', '#FFD600');
  await expect(tag.locator('text').first()).toHaveAttribute('font-size', '5.200');
  await expect(tag.locator('text').nth(1)).toHaveAttribute('font-size', '4.800');
  await page.getByRole('button', { name: 'Increase quantity for White fir' }).click();
  await page.reload();
  await expect(page.getByRole('link', { name: 'Shopping bag, 3 items' })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('lulu-cart-v1') ?? '[]'));
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({ quantity: 3, design: legacyItem.design });
  expect(saved[0].design).not.toHaveProperty('colors');
});
