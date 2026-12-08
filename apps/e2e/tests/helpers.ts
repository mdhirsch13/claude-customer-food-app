import { expect, type Page } from '@playwright/test';

export const PANSI = '/restaurants/pansi-restaurant';

/** True in the desktop project, where the top bar replaces the phone headers. */
export const isDesktop = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1024;

/** Quick-adds a dish from a restaurant page and waits for the "Added to cart" sheet. */
export async function quickAdd(page: Page, restaurantPath: string, dish: string) {
  await page.goto(restaurantPath);
  await page.getByRole('button', { name: `Add ${dish} to cart` }).click();
  await expect(page.getByRole('region', { name: 'Cart' })).toContainText(dish);
}
