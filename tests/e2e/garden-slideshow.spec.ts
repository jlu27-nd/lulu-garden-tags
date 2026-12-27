import { expect, test, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const carousel = (page: Page) => page.locator('[aria-roledescription="carousel"]');
const dots = (page: Page) =>
  carousel(page)
    .getByRole('group', { name: 'Choose a garden scene', exact: true })
    .getByRole('button');
const selected = async (page: Page) =>
  dots(page).evaluateAll((buttons) =>
    buttons.findIndex((button) => button.getAttribute('aria-current') === 'true'),
  );

async function expectLoaded(image: Locator) {
  await expect(image).toBeVisible();
  await expect(image).toHaveAttribute('alt', /\S+/);
  await expect
    .poll(() =>
      image.evaluate((element) => {
        const img = element as HTMLImageElement;
        return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
      }),
    )
    .toBe(true);
}

test('garden slideshow controls select each image and wrap in both directions', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(carousel(page)).toBeVisible();
  await expect(dots(page)).toHaveCount(3);
  await expectLoaded(carousel(page).getByRole('img'));
  await expect(dots(page).nth(0)).toHaveAttribute('aria-current', 'true');
  await carousel(page)
    .getByRole('button', { name: /Previous/i })
    .click();
  await expect(dots(page).nth(2)).toHaveAttribute('aria-current', 'true');
  await carousel(page).getByRole('button', { name: /Next/i }).click();
  await expect(dots(page).nth(0)).toHaveAttribute('aria-current', 'true');

  const descriptions: string[] = [];
  for (let index = 0; index < 3; index += 1) {
    const dot = dots(page).nth(index);
    await dot.focus();
    await page.keyboard.press('Enter');
    await expect(dot).toHaveAttribute('aria-current', 'true');
    const image = carousel(page).getByRole('img');
    await expectLoaded(image);
    descriptions.push((await image.getAttribute('alt')) ?? '');
  }
  expect(new Set(descriptions).size).toBe(3);
  await page.keyboard.press('Home');
  await expect(dots(page).nth(0)).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('End');
  await expect(dots(page).nth(2)).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(dots(page).nth(0)).toHaveAttribute('aria-current', 'true');
  await expect(carousel(page).getByText(/AI-generated garden scenes/)).toBeVisible();
});

test('autoplay advances, pauses on hover and focus, and resumes only when requested', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/');
  await expect(carousel(page).getByRole('button', { name: /Pause/i })).toBeVisible();
  if (!isMobile) await page.mouse.move(0, 0);
  const initial = await selected(page);
  await page.clock.fastForward(20_000);
  await expect.poll(() => selected(page)).not.toBe(initial);

  if (!isMobile) {
    await carousel(page).hover();
    const hovered = await selected(page);
    await page.clock.fastForward(20_000);
    expect(await selected(page)).toBe(hovered);
    await page.mouse.move(0, 0);
    await page.clock.fastForward(20_000);
    await expect.poll(() => selected(page)).not.toBe(hovered);
  }
  await dots(page).first().focus();
  const focused = await selected(page);
  await page.clock.fastForward(20_000);
  expect(await selected(page)).toBe(focused);
  await page.getByRole('link', { name: 'LuLu Garden Tags home', exact: true }).first().focus();
  await page.clock.fastForward(20_000);
  expect(await selected(page)).toBe(focused);

  const play = carousel(page).getByRole('button', { name: /Play/i });
  if (isMobile) await play.tap();
  else {
    await play.click();
    await page.mouse.move(0, 0);
  }
  await page.clock.fastForward(20_000);
  await expect.poll(() => selected(page)).not.toBe(focused);
  const pause = carousel(page).getByRole('button', { name: /Pause/i });
  if (isMobile) await pause.tap();
  else {
    await pause.click();
    await page.mouse.move(0, 0);
  }
  const paused = await selected(page);
  await page.clock.fastForward(20_000);
  expect(await selected(page)).toBe(paused);
});

test('reduced motion starts paused while manual navigation remains available', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/');
  await expect(
    carousel(page).getByRole('button', {
      name: 'Automatic slideshow disabled for reduced motion',
      exact: true,
    }),
  ).toBeDisabled();
  const initial = await selected(page);
  await page.clock.fastForward(20_000);
  expect(await selected(page)).toBe(initial);
  await carousel(page).getByRole('button', { name: /Next/i }).click();
  await expect.poll(() => selected(page)).not.toBe(initial);
  await expectLoaded(carousel(page).getByRole('img'));
});

test('the image hero fits narrow and wide screens with accessible controls', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of isMobile ? [320, 390] : [801, 961, 1024, 1440]) {
    await page.setViewportSize({ width, height: isMobile ? 844 : 1000 });
    await page.goto('/');
    await expectLoaded(carousel(page).getByRole('img'));
    const imageBox = await carousel(page).getByRole('img').boundingBox();
    expect(
      imageBox!.width / imageBox!.height,
      'The full 3:2 garden image should remain in view',
    ).toBeCloseTo(1.5, 1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      `Homepage should fit a ${width}px viewport`,
    ).toBe(true);
    for (const button of await carousel(page).getByRole('button').all()) {
      const box = await button.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }
    const result = await new AxeBuilder({ page })
      .include('[aria-roledescription="carousel"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations).toEqual([]);
  }
});
