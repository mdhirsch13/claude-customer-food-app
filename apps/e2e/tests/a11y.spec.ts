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

  test('Orders, with an order', async ({ page }) => {
    await open(page, DISH, 'Margherita');
    await page.getByRole('button', { name: /Add to cart/ }).click();
    await open(page, '/cart', 'Cart');
    await page.getByRole('button', { name: /Place order/ }).click();
    await expect(page).toHaveURL(/\/orders\//);
    await open(page, '/orders', 'Orders');
    await expect(page.getByRole('link', { name: /Pansi Restaurant/ })).toBeVisible();
    await expectNoViolations(page);
  });

  test('Cart, empty', async ({ page }) => {
    await open(page, '/cart', 'Cart');
    await expectNoViolations(page);
  });

  test('Not found', async ({ page }) => {
    await page.goto('/nowhere');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoViolations(page);
  });
});

test.describe('no axe violations in dialogs and overlays', () => {
  test('side menu', async ({ page }) => {
    await open(page, '/', /Hey Viome/);
    await page.getByRole('button', { name: 'Open menu' }).first().click();
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    await expectNoViolations(page);
  });

  test('address sheet', async ({ page }) => {
    await open(page, '/', /Hey Viome/);
    await page
      .getByRole('button', { name: /change delivery address/ })
      .first()
      .click();
    await expect(page.getByRole('dialog', { name: 'Deliver to' })).toBeVisible();
    await expectNoViolations(page);
  });

  test('Demo Mode panel', async ({ page }) => {
    await open(page, '/', /Hey Viome/);
    await page.getByRole('button', { name: 'Open menu' }).first().click();
    await page.getByRole('button', { name: /Demo Mode/ }).click();
    await expect(page.getByRole('dialog', { name: /Demo Mode/ })).toBeVisible();
    await expectNoViolations(page);
  });

  test('Filters', async ({ page }) => {
    await open(page, '/results?q=burger', /burger/i);
    await page
      .getByRole('button', { name: /Filter/ })
      .first()
      .click();
    await expect(page.getByRole('dialog', { name: /Filter/ })).toBeVisible();
    await expectNoViolations(page);
  });

  test('Start a new order?', async ({ page }) => {
    await open(page, DISH, 'Margherita');
    await page.getByRole('button', { name: /Add to cart/ }).click();
    await page.goto('/restaurants/burger-bistro');
    await page
      .getByRole('button', { name: /^Add .* to cart$/ })
      .first()
      .click();
    await expect(page.getByRole('alertdialog', { name: 'Start a new order?' })).toBeVisible();
    await expectNoViolations(page);
  });

  test('Added to cart sheet and cart bar', async ({ page }) => {
    await open(page, '/restaurants/pansi-restaurant', 'Pansi Restaurant');
    await page.getByRole('button', { name: 'Add Margherita to cart' }).click();
    await expect(page.getByRole('region', { name: 'Cart' })).toBeVisible();
    await expectNoViolations(page);
  });

  test('⋯ menu on a dish', async ({ page }) => {
    await open(page, DISH, 'Margherita');
    await page.getByRole('button', { name: 'More actions for Margherita' }).click();
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
    await expectNoViolations(page);
  });

  test('offline banner and Demo pill', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() =>
      localStorage.setItem('food.demo.v1', JSON.stringify({ scenario: 'offline', latencyMs: 0 })),
    );
    await open(page, '/', /Hey Viome/);
    await expect(page.getByText(/You're offline/)).toBeVisible();
    await expectNoViolations(page);
  });

  test('dish modal and cart drawer (desktop)', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1024, 'They are pages below 1024px');
    await open(page, '/restaurants/pansi-restaurant', 'Pansi Restaurant');
    await page.getByRole('link', { name: /^Margherita/ }).click();
    await expect(page.getByRole('dialog', { name: 'Dish details' })).toBeVisible();
    await expectNoViolations(page);
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: /^Cart/ }).click();
    await expect(page.getByRole('dialog', { name: 'Your cart' })).toBeVisible();
    await expectNoViolations(page);
  });

  test('top bar suggestions (desktop)', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1024, 'The top bar shows from 1024px');
    await open(page, '/', /Hey Viome/);
    const bar = page.getByRole('banner');
    await bar.getByRole('searchbox').fill('burg');
    // Home lists Burger Bistro too, so wait for the popover's own restaurant row
    // (the dish row "Rockin' Burger · Burger Bistro" matches a looser name).
    await expect(bar.getByRole('link', { name: /^Burger Bistro/ })).toBeVisible();
    // Visible isn't enough: mid fade-in the popover is part transparent and axe
    // can measure low contrast. Scan once its animations have finished.
    await page.locator('#top-search-input').evaluate((input) =>
      Promise.all(
        document
          .getElementById(input.getAttribute('aria-controls') ?? '')!
          .getAnimations({ subtree: true })
          .map((a) => a.finished),
      ),
    );
    await expectNoViolations(page);
  });
});
