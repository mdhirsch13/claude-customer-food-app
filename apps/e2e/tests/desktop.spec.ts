import { expect, test, type Page } from '@playwright/test';
import { isDesktop } from './helpers';

const visible = (page: Page) => ({
  cart: page.getByRole('link', { name: /^Cart/ }).filter({ visible: true }),
  menu: page.getByRole('button', { name: 'Open menu' }).filter({ visible: true }),
  search: page
    .getByRole('searchbox')
    .or(page.getByRole('link', { name: /^Search/ }))
    .filter({ visible: true }),
});

/**
 * Each control shows at most once: from 1024px the top bar carries search,
 * menu and cart, and the phone headers' copies hide (D11).
 * Counts are [cart, menu, search] on a phone.
 */
const phoneCounts: Record<string, [number, number, number]> = {
  '/': [1, 1, 1],
  '/search': [1, 0, 1],
  '/results?q=burger': [0, 0, 1],
  '/categories': [1, 0, 0],
};

test('search, menu and cart show at most once on each screen', async ({ page }) => {
  for (const [path, counts] of Object.entries(phoneCounts)) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
    const [cart, menu, search] = isDesktop(page) ? [1, 1, 1] : counts;
    const controls = visible(page);
    await expect(controls.cart, `cart on ${path}`).toHaveCount(cart);
    await expect(controls.menu, `menu on ${path}`).toHaveCount(menu);
    await expect(controls.search, `search on ${path}`).toHaveCount(search);
  }
});
