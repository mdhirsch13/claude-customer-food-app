import { expect, test, type Locator, type Page } from '@playwright/test';
import { PANSI } from './helpers';

/*
 * Opening a dish the first time used to switch to a skeleton, which the view
 * transition captured, and then jump to the real page mid-animation. The dish
 * route now waits briefly for the dish, so the page opens with its content.
 */
/** Delays the dish API, then opens Margherita from Pansi and reports whether its skeleton ever showed. */
async function openMargherita(page: Page, open: (link: Locator) => Promise<void>) {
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

  await open(page.getByRole('link', { name: /^Margherita/ }));

  await expect(page.getByRole('heading', { level: 1, name: 'Margherita' })).toBeVisible();
  return page.evaluate(() => (window as unknown as { sawSkeleton: boolean }).sawSkeleton);
}

test('a dish opens with its content, not a skeleton, the first time', async ({ page }) => {
  // click() points at the link first, so this covers the hover prefetch.
  expect(await openMargherita(page, (link) => link.click())).toBe(false);
});

test('a dish opens with its content even with no hover or press beforehand', async ({ page }) => {
  // A bare click event, with no pointer or focus events: only the route's own wait helps.
  expect(await openMargherita(page, (link) => link.dispatchEvent('click'))).toBe(false);
});

test('a deep link to a dish shows the page at once, without waiting for the dish', async ({
  page,
}) => {
  // Within the loader's wait, so waiting would hide the page until the dish arrives.
  await page.route(
    (url) => url.pathname.startsWith('/api/dishes/'),
    async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 350));
      await route.continue();
    },
  );
  await page.addInitScript(() => {
    const w = window as unknown as { sawSkeleton: boolean };
    w.sawSkeleton = false;
    const check = () => {
      if (document.body?.innerText.includes('Loading dish')) w.sawSkeleton = true;
      else requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });

  await page.goto('/dishes/pansi-restaurant--margherita-pizza');

  await expect(page.getByRole('heading', { level: 1, name: 'Margherita' })).toBeVisible();
  expect(
    await page.evaluate(() => (window as unknown as { sawSkeleton: boolean }).sawSkeleton),
  ).toBe(true);
});
