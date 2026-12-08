import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * Waits for entrance animations to end: axe reads colours as they are, and a
 * fading-in heading would count as low contrast. Endless ones (the skeleton
 * shimmer, the order tracker's step underway) are left running.
 */
async function settle(page: Page) {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity,
      ),
  );
}

/** WCAG 2.2 A and AA rules, as SPEC §9 asks. */
async function expectNoViolations(page: Page) {
  await settle(page);
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const summary = results.violations.map((v) => ({
    rule: v.id,
    impact: v.impact,
    targets: v.nodes.map((n) => n.target.join(' ')).slice(0, 5),
    // AXE_DETAIL=1 adds axe's message for each element, e.g. the contrast it measured.
    detail: process.env.AXE_DETAIL ? v.nodes.map((n) => n.any[0]?.message) : undefined,
  }));
  expect(summary).toEqual([]);
}

/** Waits for a screen's own heading, so the scan sees it loaded, not its skeleton. */
async function open(page: Page, path: string, heading: string | RegExp) {
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
}

const DISH = '/dishes/pansi-restaurant--margherita-pizza';

test.describe('no axe violations', () => {
  test('Home', async ({ page }) => {
    await open(page, '/', /Hey Viome/);
    await expect(page.getByRole('heading', { name: 'Open Restaurants' })).toBeVisible();
    await expectNoViolations(page);
  });

  test('Search', async ({ page }) => {
    await open(page, '/search', 'Search');
    await expect(page.getByRole('heading', { name: 'Suggested Restaurants' })).toBeVisible();
    await expectNoViolations(page);
  });

  test('Results', async ({ page }) => {
    await open(page, '/results?q=burger', /burger/i);
    await expect(page.getByRole('heading', { name: /Restaurants/ })).toBeVisible();
    await expectNoViolations(page);
  });

  test('Categories', async ({ page }) => {
    await open(page, '/categories', /Categories/);
    await expectNoViolations(page);
  });

  test('Restaurant', async ({ page }) => {
    await open(page, '/restaurants/pansi-restaurant', 'Pansi Restaurant');
    await expectNoViolations(page);
  });

  test('Dish', async ({ page }) => {
    await open(page, DISH, 'Margherita');
    await expectNoViolations(page);
  });

  test('Cart with an item', async ({ page }) => {
    await open(page, DISH, 'Margherita');
    await page.getByRole('button', { name: /Add to cart/ }).click();
    await open(page, '/cart', 'Cart');
    await expect(page.getByRole('button', { name: /Place order/ })).toBeVisible();
    await expectNoViolations(page);
  });

  test('Order status', async ({ page }) => {
    await open(page, DISH, 'Margherita');
    await page.getByRole('button', { name: /Add to cart/ }).click();
    await open(page, '/cart', 'Cart');
    await page.getByRole('button', { name: /Place order/ }).click();
    await expect(page).toHaveURL(/\/orders\//);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoViolations(page);
  });

  test('Orders, empty', async ({ page }) => {
    await open(page, '/orders', 'Orders');
    await expectNoViolations(page);
  });

  test('Not found', async ({ page }) => {
    await page.goto('/nowhere');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoViolations(page);
  });
});
