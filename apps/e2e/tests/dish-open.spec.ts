import { expect, test } from '@playwright/test';
import { PANSI } from './helpers';

/*
 * Opening a dish the first time used to switch to a skeleton, which the view
 * transition captured, and then jump to the real page mid-animation. The dish
 * route now waits briefly for the dish, so the page opens with its content.
 */
test('a dish opens with its content, not a skeleton, the first time', async ({ page }) => {
  // A realistic delay for the dish itself: well within the route's wait.
  await page.route(
    (url) => url.pathname.startsWith('/api/dishes/'),
    async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 250));
      await route.continue();
    },
  );
  await page.goto(PANSI);
  await expect(page.getByRole('heading', { name: 'Margherita' })).toBeVisible();
  await page.evaluate(() => {
    const w = window as unknown as { sawSkeleton: boolean };
    w.sawSkeleton = false;
    const check = () => {
      if (document.body.innerText.includes('Loading dish')) w.sawSkeleton = true;
      requestAnimationFrame(check);
    };
    check();
  });

  await page.getByRole('link', { name: /^Margherita/ }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Margherita' })).toBeVisible();
  expect(
    await page.evaluate(() => (window as unknown as { sawSkeleton: boolean }).sawSkeleton),
  ).toBe(false);
});
