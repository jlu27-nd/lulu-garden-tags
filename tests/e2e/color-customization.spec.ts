import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const bagName = (quantity: number) => `Shopping bag, ${quantity} items`;

test.beforeEach(async ({ page }) => {
  await page.route('**/api/taxonomy?**', (route) => route.fulfill({ json: { results: [] } }));
});

test('chosen colors and larger lettering agree across preview, saved bag, and downloaded proof', async ({
  page,
}, testInfo) => {
  await page.goto('/design');
  await page.getByRole('combobox', { name: /Plant species/ }).fill('Rosa');
  await page.getByRole('textbox', { name: /^Plant name/ }).fill('For Mum');
  await page.getByRole('button', { name: 'Base color: Forest', exact: true }).click();
  await page.getByRole('button', { name: 'Detail color: Ivory', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Base color: Forest', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('button', { name: 'Detail color: Ivory', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');

  const preview = page.getByRole('img', { name: 'Garden tag: Rosa, For Mum' });
  await expect(preview.locator(':scope > path').first()).toHaveAttribute('fill', '#234B35');
  await expect(preview.locator(':scope > path').nth(1)).toHaveAttribute('stroke', '#F8F5EC');
  const firstFont = Number(await preview.locator('text').first().getAttribute('font-size'));
  const secondFont = Number(await preview.locator('text').nth(1).getAttribute('font-size'));
  expect(firstFont).toBeGreaterThan(6.5);
  expect(secondFont).toBe(firstFont);
  await expect(preview.locator('desc')).not.toContainText(/CAD|nozzle|renderer/i);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save a design proof', exact: true }).click();
  const download = await downloadPromise;
  const proofPath = testInfo.outputPath('garden-tag-proof.svg');
  await download.saveAs(proofPath);
  expect(download.suggestedFilename()).not.toMatch(/development/i);
  const proof = await readFile(proofPath, 'utf8');
  expect(proof).toContain('fill="#234B35"');
  expect(proof).toContain('stroke="#F8F5EC"');
  expect(proof).toContain('For Mum');
  expect(proof.match(/<text\b/g)).toHaveLength(2);

  await page.getByRole('checkbox', { name: /I’ve checked both lines/ }).check();
  await page.getByRole('button', { name: /Save design to bag/ }).click();
  await page.getByRole('link', { name: bagName(1) }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(
    page.getByRole('img', { name: 'Garden tag: Rosa, For Mum' }).locator(':scope > path').first(),
  ).toHaveAttribute('fill', '#234B35');
  await page.reload();
  await expect(page.getByRole('link', { name: bagName(1) })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('lulu-cart-v1') ?? '[]'));
  expect(saved[0].design).toMatchObject({
    version: 2,
    colors: {
      base: { name: 'Forest', hex: '#234B35', kind: 'reference' },
      detail: { name: 'Ivory', hex: '#F8F5EC', kind: 'reference' },
    },
  });
  await expect(page.getByText('Forest plaque · Ivory lettering')).toBeVisible();
  await page.getByRole('link', { name: /Review your designs/ }).click();
  await expect(page.getByText('Forest plaque · Ivory lettering')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue to secure checkout' })).toBeDisabled();
});

test('customers can request another PETG shade without an inventory promise', async ({ page }) => {
  await page.goto('/design');
  await page.getByRole('button', { name: 'Request another base color', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Custom base color name', exact: true })
    .fill('Deep teal PETG');
  await page.getByRole('textbox', { name: 'Custom base hex', exact: true }).fill('#154B56');
  await page.getByRole('button', { name: 'Detail color: White', exact: true }).click();
  await expect(page.getByText(/Color availability is confirmed before production/)).toBeVisible();
  await page.getByRole('checkbox', { name: /I’ve checked both lines/ }).check();
  await page
    .getByRole('textbox', { name: 'Custom base color name', exact: true })
    .fill('Deep teal');
  await expect(page.getByRole('checkbox', { name: /I’ve checked both lines/ })).not.toBeChecked();
  await page.getByRole('checkbox', { name: /I’ve checked both lines/ }).check();
  await page.getByRole('button', { name: /Save design to bag/ }).click();
  await expect(page.getByRole('link', { name: bagName(1) })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('lulu-cart-v1') ?? '[]'));
  expect(saved[0].design.colors.base).toEqual({
    name: 'Deep teal',
    hex: '#154B56',
    kind: 'custom',
  });
});

test('low-contrast colors receive a readable warning and malformed custom colors cannot be saved', async ({
  page,
}) => {
  await page.goto('/design');
  await page.getByRole('button', { name: 'Base color: White', exact: true }).click();
  await page.getByRole('button', { name: 'Detail color: Ivory', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'low contrast' })).toBeVisible();
  await page.getByRole('button', { name: 'Request another base color', exact: true }).click();
  await page.getByRole('textbox', { name: 'Custom base hex', exact: true }).fill('#12');
  await page.getByRole('checkbox', { name: /I’ve checked both lines/ }).check();
  await expect(page.getByRole('button', { name: /Save design to bag/ })).toBeDisabled();
  await expect(
    page.getByRole('alert').filter({ hasText: /^Use a six-digit hex color/ }),
  ).toBeVisible();
});

test('a homepage color combination carries through to the designer', async ({ page }) => {
  await page.goto('/');
  const option = page.getByRole('button', {
    name: 'Forest plaque with Ivory lettering',
    exact: true,
  });
  await option.click();
  await expect(option).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Personalize this tag', exact: true }).click();
  await expect(page).toHaveURL(/palette=forest-ivory/);
  await expect(
    page.getByRole('button', { name: 'Base color: Forest', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('button', { name: 'Detail color: Ivory', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
});
