import { expect, test } from '@playwright/test';
import { PANSI, quickAdd } from './helpers';

test('adding from a second restaurant asks first, and Keep keeps the cart (D1, D12)', async ({
  page,
}) => {
  await quickAdd(page, PANSI, 'Margherita');
  await page.goto('/restaurants/burger-bistro');
  await page
    .getByRole('button', { name: /^Add .* to cart$/ })
    .first()
    .click();

  const dialog = page.getByRole('alertdialog', { name: 'Start a new order?' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Keep current cart' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Keep current cart' }).click();
  await expect(dialog).toBeHidden();

  await page.goto('/cart');
  await expect(page.getByText('Pansi Restaurant')).toBeVisible();
});

test('a sold-out dish is flagged in the cart and blocks the order (Demo Mode)', async ({
  page,
}) => {
  await quickAdd(page, PANSI, 'Margherita');
  await page.evaluate(() =>
    localStorage.setItem(
      'food.demo.v1',
      JSON.stringify({ scenario: 'item_sold_out', latencyMs: 0 }),
    ),
  );
  await page.goto('/cart');
  await expect(page.getByText(/sold out/i).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /Place order/ })).toBeDisabled();
});

test('offline, placing an order says so and keeps the cart (Demo Mode)', async ({ page }) => {
  await quickAdd(page, PANSI, 'Margherita');
  await page.evaluate(() =>
    localStorage.setItem('food.demo.v1', JSON.stringify({ scenario: null, latencyMs: 0 })),
  );
  await page.goto('/cart');
  await expect(page.getByRole('button', { name: /Place order/ })).toBeEnabled();
  await page.evaluate(() =>
    localStorage.setItem('food.demo.v1', JSON.stringify({ scenario: 'offline', latencyMs: 0 })),
  );
  await page.getByRole('button', { name: /Place order/ }).click();
  await expect(page.getByText("You're offline. Your cart is saved.")).toBeVisible();
  await expect(page).toHaveURL(/\/cart$/);
});
