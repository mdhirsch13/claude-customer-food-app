import { expect, test } from '@playwright/test';
import { PANSI, quickAdd } from './helpers';

test('browse, add to cart, place an order and follow it', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('link', { name: /Pansi Restaurant/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Pansi Restaurant' })).toBeVisible();

  await page.getByRole('button', { name: 'Add Margherita to cart' }).click();
  const sheet = page.getByRole('region', { name: 'Cart' });
  await expect(sheet).toContainText('1 item');
  await sheet.getByRole('link', { name: 'View cart' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Cart' })).toBeVisible();
  // The cart's own line (on desktop the restaurant's menu is still underneath the drawer).
  await expect(page.getByRole('button', { name: 'Increase Margherita' })).toBeVisible();
  const placeOrder = page.getByRole('button', { name: /Place order/ });
  await expect(placeOrder).toBeEnabled();
  await placeOrder.click();

  await expect(page).toHaveURL(/\/orders\/[^/]+$/);
  await expect(page.getByRole('heading', { level: 1, name: /^Order / })).toBeVisible();
  await expect(page.getByText('Margherita')).toBeVisible();

  // The cart is empty again, and Back skips it (the status page replaced it).
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Pansi Restaurant' })).toBeVisible();

  await page.goto('/orders');
  await expect(page.getByRole('heading', { name: /In progress/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /Pansi Restaurant/ })).toBeVisible();
});

test('changing the quantity in the cart updates the total', async ({ page }) => {
  await quickAdd(page, PANSI, 'Margherita');
  await page.goto('/cart');
  const total = page.getByRole('button', { name: /Place order/ });
  // While the cart is re-quoted the button reads plain "Place order"; only a
  // settled quote shows its total.
  const withTotal = /^Place order · \$\d/;
  await expect(total).toHaveText(withTotal);
  const before = await total.textContent();
  await page.getByRole('button', { name: 'Increase Margherita' }).first().click();
  // Both at once, so the in-between "Place order" can't satisfy the second.
  await expect
    .poll(async () => {
      const text = (await total.textContent()) ?? '';
      return withTotal.test(text) && text !== before;
    })
    .toBe(true);
  await expect(total).toBeEnabled();
});

test('placing an order goes straight to its status, without the cart showing empty first', async ({
  page,
}) => {
  await quickAdd(page, PANSI, 'Margherita');
  // The cart as a page on phones, as a drawer over the menu on desktop.
  await page.getByRole('region', { name: 'Cart' }).getByRole('link', { name: 'View cart' }).click();
  const placeOrder = page.getByRole('button', { name: /^Place order/ });
  await expect(placeOrder).toBeEnabled();
  // Record whether "Your cart is empty" is ever on screen from here on.
  await page.evaluate(() => {
    const seen = window as { emptyCartSeen?: boolean } & Window;
    seen.emptyCartSeen = false;
    new MutationObserver(() => {
      if (document.body.innerText.includes('Your cart is empty')) seen.emptyCartSeen = true;
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  await placeOrder.click();

  await expect(page.getByRole('heading', { level: 1, name: /^Order / })).toBeVisible();
  expect(
    await page.evaluate(() => (window as { emptyCartSeen?: boolean } & Window).emptyCartSeen),
  ).toBe(false);
  // The cart was still emptied once the status page was up.
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('food.cart')!).lines.length))
    .toBe(0);
});
