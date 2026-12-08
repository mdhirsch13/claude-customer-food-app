import { expect, test } from '@playwright/test';
import { PANSI } from './helpers';

test('focus never lands behind the offline banner (WCAG 2.4.11)', async ({ page }) => {
  await page.goto(PANSI);
  for (const dish of ['Margherita', 'Pepperoni', 'Veggie Supreme']) {
    // dispatchEvent: the Added to cart sheet covers the next card's button on a phone.
    await page.getByRole('button', { name: `Add ${dish} to cart` }).dispatchEvent('click');
  }
  await page.evaluate(() =>
    localStorage.setItem('food.demo.v1', JSON.stringify({ scenario: 'offline', latencyMs: 0 })),
  );
  await page.goto('/cart');
  const banner = page.getByRole('status').filter({ hasText: "You're offline" });
  await expect(banner).toBeVisible();

  // Scroll so the button sits under the banner, then focus it, as Tab would.
  const remove = page.getByRole('button', { name: 'Remove Margherita' });
  await remove.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 10));
  await remove.focus();

  const bannerBox = (await banner.boundingBox())!;
  const buttonBox = (await remove.boundingBox())!;
  // The focus ring (4px outside the button) clears the banner too.
  expect(buttonBox.y - 4).toBeGreaterThanOrEqual(bannerBox.y + bannerBox.height - 1);
});
