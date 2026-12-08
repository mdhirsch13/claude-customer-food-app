import { expect, test } from '@playwright/test';
import { isDesktop, PANSI, quickAdd } from './helpers';

/** SPEC §10: from 1024px a dish opens as a modal and the cart as a drawer, over the screen underneath. */
test.describe('desktop overlays', () => {
  test.beforeEach(({ page }) => {
    test.skip(!isDesktop(page), 'Desktop only: phones open these as pages');
  });

  test('a dish opens as a modal with its own URL; Escape closes it back to the card', async ({
    page,
  }) => {
    await page.goto(PANSI);
    await expect(page.getByRole('heading', { level: 1, name: 'Pansi Restaurant' })).toBeVisible();
    const card = page.getByRole('link', { name: /^Margherita/ });
    await card.focus();
    await page.keyboard.press('Enter');

    const modal = page.getByRole('dialog', { name: 'Dish details' });
    await expect(page).toHaveURL(/\/dishes\/pansi-restaurant--margherita-pizza$/);
    await expect(modal.getByRole('heading', { level: 1, name: 'Margherita' })).toBeFocused();
    // The restaurant is still there underneath.
    await expect(page.locator('main h1', { hasText: 'Pansi Restaurant' })).toBeAttached();

    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp(`${PANSI}$`));
    await expect(card).toBeFocused();
  });

  test('Add to cart closes the modal and shows the sheet on the page; the cart opens as a drawer', async ({
    page,
  }) => {
    await page.goto(PANSI);
    await page.getByRole('link', { name: /^Margherita/ }).click();
    const modal = page.getByRole('dialog', { name: 'Dish details' });
    await modal.getByRole('button', { name: 'Add to cart' }).click();
    await expect(modal).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp(`${PANSI}$`));
    const sheet = page.getByRole('region', { name: 'Cart' });
    await expect(sheet).toContainText('Margherita');

    await sheet.getByRole('link', { name: 'View cart' }).click();
    const drawer = page.getByRole('dialog', { name: 'Your cart' });
    await expect(page).toHaveURL(/\/cart$/);
    await expect(drawer.getByRole('button', { name: 'Increase Margherita' })).toBeVisible();

    // Back in the drawer closes it; browser Forward opens it again.
    await drawer.getByRole('button', { name: 'Back' }).click();
    await expect(drawer).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp(`${PANSI}$`));
    await page.goForward();
    await expect(drawer).toBeVisible();
  });

  test('a deep link or a reload opens the cart as a page', async ({ page }) => {
    await page.goto(PANSI);
    await page.getByRole('link', { name: /^Cart/ }).click();
    await expect(page.getByRole('dialog', { name: 'Your cart' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: /cart/i })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('placing an order from the drawer moves focus to the order status heading', async ({
    page,
  }) => {
    await quickAdd(page, PANSI, 'Margherita');
    await page.getByRole('link', { name: /^Cart/ }).click();
    const drawer = page.getByRole('dialog', { name: 'Your cart' });
    await drawer.getByRole('button', { name: /^Place order/ }).click();
    await expect(page).toHaveURL(/\/orders\//);
    await expect(drawer).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1, name: /^Order #/ })).toBeFocused();
  });

  test('a dish opened from a top bar suggestion returns focus to the search field', async ({
    page,
  }) => {
    await page.goto('/');
    const field = page.getByRole('searchbox', { name: 'Search dishes and restaurants' });
    await field.fill('marg');
    await page
      .getByRole('link', { name: /^Margherita/ })
      .first()
      .click();
    const modal = page.getByRole('dialog', { name: 'Dish details' });
    await expect(modal).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
    await expect(field).toBeFocused();
  });

  test('+ on a dish that needs a choice opens the modal', async ({ page }) => {
    await page.goto('/results?q=wings');
    await page.getByRole('button', { name: 'Choose options for Buffalo Wings' }).click();
    await expect(page.getByRole('dialog', { name: 'Dish details' })).toBeVisible();
    await expect(page).toHaveURL(/\/dishes\/the-golden-coop--buffalo-wings$/);
  });

  test('the restaurant link in a dish over that restaurant just closes the modal', async ({
    page,
  }) => {
    await page.goto(PANSI);
    await page.getByRole('link', { name: /^Margherita/ }).click();
    const modal = page.getByRole('dialog', { name: 'Dish details' });
    await modal.getByRole('link', { name: 'Pansi Restaurant' }).click();
    await expect(modal).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp(`${PANSI}$`));
    // No second Pansi entry: Forward reopens the dish as a modal.
    await page.goForward();
    await expect(modal).toBeVisible();
  });
});
