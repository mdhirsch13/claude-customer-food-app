import { expect, test } from '@playwright/test';

test('the menu shows every category; chips scroll to a section and follow the scroll (D18)', async ({
  page,
}) => {
  await page.goto('/restaurants/burger-bistro');
  const chips = page.getByRole('navigation', { name: 'Menu categories' });
  const current = chips.locator('[aria-current="location"]');
  await expect(current).toHaveText('Burger');
  // Every category's dishes are on the page at once.
  for (const name of ['Burger', 'Pizza', 'Sandwich', 'Drinks']) {
    await expect(
      page.getByRole('heading', { level: 2, name: new RegExp(`^${name} \\(`) }),
    ).toBeAttached();
  }

  await chips.getByRole('link', { name: 'Sandwich' }).click();
  const heading = page.getByRole('heading', { level: 2, name: /^Sandwich \(/ });
  await expect(current).toHaveText('Sandwich');
  await expect(heading).toBeFocused();
  // The section lands just below the sticky chips, not behind them.
  await expect(async () => {
    const chipsBottom = (await chips.boundingBox())!.y + (await chips.boundingBox())!.height;
    const top = (await heading.boundingBox())!.y;
    expect(top).toBeGreaterThanOrEqual(chipsBottom);
    expect(top).toBeLessThan(chipsBottom + 40);
  }).toPass();

  // Let the smooth scroll finish, then scroll by hand: the highlight follows.
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const before = window.scrollY;
        await new Promise((resolve) => setTimeout(resolve, 150));
        return window.scrollY === before;
      }),
    )
    .toBe(true);
  await page.mouse.wheel(0, -100_000);
  await expect(current).toHaveText('Burger');
});

test('a tapped short last section stays highlighted until the person scrolls', async ({ page }) => {
  await page.goto('/restaurants/burger-bistro');
  const chips = page.getByRole('navigation', { name: 'Menu categories' });
  const current = chips.locator('[aria-current="location"]');
  await chips.getByRole('link', { name: 'Drinks' }).click();
  await expect(current).toHaveText('Drinks');
  await expect(page.getByRole('heading', { level: 2, name: /^Drinks \(/ })).toBeFocused();

  // A press elsewhere (as on the scrollbar), then a scroll with no wheel: the highlight follows.
  await page.mouse.move(5, 400);
  await page.mouse.down();
  await page.mouse.up();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(current).toHaveText('Burger');
});

test('a link to a section opens the menu there', async ({ page }) => {
  await page.goto('/restaurants/burger-bistro#menu-sandwich');
  const chips = page.getByRole('navigation', { name: 'Menu categories' });
  await expect(chips.locator('[aria-current="location"]')).toHaveText('Sandwich');
  const heading = page.getByRole('heading', { level: 2, name: /^Sandwich \(/ });
  await expect(async () => {
    const box = (await chips.boundingBox())!;
    const top = (await heading.boundingBox())!.y;
    expect(top).toBeGreaterThanOrEqual(box.y + box.height);
    expect(top).toBeLessThan(box.y + box.height + 40);
  }).toPass();
});
