import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  // Deterministic provider fixture; this does not establish a live GBIF integration.
  await page.route('**/api/taxonomy?**', (route) => route.fulfill({ json: { results: [] } }));
});

test('personalized wording and illustration persist in the browser basket', async ({ page }) => {
  await page.goto('/design');
  await page.getByRole('combobox', { name: /Plant species/ }).fill('Rosa');
  await page.getByRole('textbox', { name: /^Plant name/ }).fill('Mémé’s rose');
  await page.getByRole('button', { name: /Explore all 24/ }).click();
  await page.getByRole('button', { name: 'Rose', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Rose', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('img', { name: 'Garden tag: Rosa, Mémé’s rose' })).toBeVisible();
  const add = page.getByRole('button', { name: /Save design to bag/ });
  await expect(add).toBeDisabled();
  await page.getByRole('checkbox', { name: /I’ve checked both lines/ }).check();
  await page.getByRole('spinbutton', { name: 'Quantity', exact: true }).fill('2');
  await add.click();
  await expect(page.getByRole('link', { name: 'Shopping bag, 2 items' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('link', { name: 'Shopping bag, 2 items' })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('lulu-cart-v1') ?? '[]'));
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({
    quantity: 2,
    design: { line1: 'Rosa', line2: 'Mémé’s rose', illustrationId: 'rose' },
  });
  await page.getByRole('link', { name: 'Shopping bag, 2 items' }).click();
  await page.getByRole('button', { name: 'Increase quantity for Mémé’s rose' }).click();
  await expect(page.getByRole('link', { name: 'Shopping bag, 3 items' })).toBeVisible();
  await page.getByRole('link', { name: /Review your designs/ }).click();
  await expect(page.getByRole('button', { name: 'Continue to secure checkout' })).toBeDisabled();
  await expect(page.getByRole('status').filter({ hasText: /ordering|orders/i })).toBeVisible();
  await page.getByRole('link', { name: /Back to your bag/ }).click();
  await page.getByRole('button', { name: 'Remove Mémé’s rose' }).click();
  await expect(page.getByRole('link', { name: 'Shopping bag, 0 items' })).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Your bag is ready for a design.' }),
  ).toBeVisible();
});

test('quote removal is opt-in and editing invalidates approval', async ({ page }) => {
  await page.goto('/design');
  await page.getByRole('textbox', { name: /^Plant name/ }).fill("'Blue Moon'");
  await expect(
    page.getByRole('img', { name: "Garden tag: Abies concolor, 'Blue Moon'" }),
  ).toBeVisible();
  await page.getByRole('checkbox', { name: /Remove enclosing cultivar/ }).check();
  await expect(
    page.getByRole('img', { name: 'Garden tag: Abies concolor, Blue Moon' }),
  ).toBeVisible();
  await expect(page.getByRole('textbox', { name: /^Plant name/ })).toHaveValue("'Blue Moon'");
  await page.getByRole('checkbox', { name: /I’ve checked both lines/ }).check();
  await page.getByRole('textbox', { name: /^Plant name/ }).fill('For Grandma');
  await expect(page.getByRole('checkbox', { name: /I’ve checked both lines/ })).not.toBeChecked();
  await expect(page.getByRole('button', { name: /Save design to bag/ })).toBeDisabled();
});

test('long names cannot bypass the provisional printable text limit', async ({ page }) => {
  await page.goto('/design');
  await page.getByRole('textbox', { name: /^Plant name/ }).fill('W'.repeat(55));
  await expect(page.getByRole('alert').filter({ hasText: /Please shorten/ })).toContainText(
    'Please shorten',
  );
  await page.getByRole('checkbox', { name: /I’ve checked both lines/ }).check();
  await expect(page.getByRole('button', { name: /Save design to bag/ })).toBeDisabled();
});

test('common-name override stays upright and rear view states its dependency', async ({ page }) => {
  await page.goto('/design');
  await page.getByRole('checkbox', { name: /Use a common name on line 1/ }).check();
  await page.getByRole('textbox', { name: 'Displayed common name' }).fill('White fir');
  const tag = page.getByRole('img', { name: 'Garden tag: White fir, White fir' });
  await expect(tag.locator('text').first()).toHaveCSS('font-style', 'normal');
  await page.getByRole('button', { name: 'Rear', exact: true }).click();
  await expect(
    page.getByText(/Detailed mounting imagery will be added when available/),
  ).toBeVisible();
});

test('home and configurator have no serious automated accessibility violations', async ({
  page,
}) => {
  for (const path of ['/', '/design']) {
    await page.goto(path);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations, path).toEqual([]);
  }
});

test('keyboard taxonomy selection asks before replacing a synonym', async ({ page }) => {
  await page.route('**/api/taxonomy?**', (route) =>
    route.fulfill({
      json: {
        results: [
          {
            originalInput: 'Abies pectinata',
            scientificName: 'Abies pectinata',
            acceptedName: 'Abies alba',
            genus: 'Abies',
            specificEpithet: 'pectinata',
            family: 'Pinaceae',
            taxonId: 'fixture-synonym',
            source: 'GBIF',
            confidence: null,
            status: 'synonym',
          },
        ],
      },
    }),
  );
  await page.goto('/design');
  const search = page.getByRole('combobox', { name: /Plant species/ });
  await search.fill('Abies pectinata');
  await expect(page.getByRole('option')).toHaveCount(1);
  await search.press('ArrowDown');
  await search.press('Enter');
  await expect(page.getByText(/GBIF lists .* as the accepted name/)).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Garden tag: Abies pectinata, White fir' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Use accepted name', exact: true }).click();
  await expect(page.getByRole('img', { name: 'Garden tag: Abies alba, White fir' })).toBeVisible();
});

test('enlarged preview supports focus and Escape, and size reference stays reachable', async ({
  page,
}) => {
  await page.goto('/design');
  for (const name of ['Enlarged', 'Enlarge your tag']) {
    const trigger = page.getByRole('button', { name, exact: true });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Enlarged tag preview' });
    await expect(dialog).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Close enlarged preview', exact: true }),
    ).toBeFocused();
    await expect(dialog.getByRole('img')).toBeVisible();
    if (name === 'Enlarged') {
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(result.violations).toEqual([]);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
  }
  await page.getByRole('button', { name: 'Size reference', exact: true }).click();
  const actualSize = page.getByRole('region', { name: 'Actual-size tag preview' });
  await expect(actualSize).toBeVisible();
  await actualSize.focus();
  await expect(actualSize).toBeFocused();
  const widths = await actualSize.evaluate((element) => ({
    client: element.clientWidth,
    scroll: element.scrollWidth,
  }));
  expect(widths.scroll).toBeGreaterThanOrEqual(widths.client);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  );
});
