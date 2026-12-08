import { expect, test, type Locator, type Page } from '@playwright/test';
import { isDesktop, PANSI, quickAdd } from './helpers';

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

test('Back from a dish brings the cart pill back solid, without fading it in again', async ({
  page,
}) => {
  test.skip(isDesktop(page), 'The pill is the phone layout');
  await quickAdd(page, PANSI, 'Margherita');
  await page.keyboard.press('Escape');
  const pill = page.getByRole('link', { name: /1 item.*View cart/ });
  await expect(pill).toBeVisible();

  await page.getByRole('link', { name: /^Margherita/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Margherita' })).toBeVisible();
  await expect(pill).toBeHidden();

  // Track the pill on every frame from the moment it is back: its opacity, and
  // while the view transition runs, the layer it is drawn in.
  await page.evaluate(() => {
    const w = window as unknown as { pillOpacities: number[]; pillLayers: string[] };
    w.pillOpacities = [];
    w.pillLayers = [];
    const root = document.documentElement;
    // The pill by its text, as the locator above: other links go to /cart too,
    // such as the top bar's cart button and the Added to cart sheet's View cart.
    const findDock = () =>
      [...document.querySelectorAll('a[href="/cart"]')].find((a) =>
        /item.*View cart/s.test(a.textContent ?? ''),
      )?.parentElement;
    const sample = () => {
      const dock = findDock();
      if (dock) {
        w.pillOpacities.push(Number(getComputedStyle(dock).opacity));
        if (root.matches(':active-view-transition')) {
          const name = getComputedStyle(dock).viewTransitionName;
          const z = getComputedStyle(root, `::view-transition-group(${name})`).zIndex;
          const fade = getComputedStyle(root, `::view-transition-new(${name})`).animationName;
          w.pillLayers.push(`${name} z=${z} fade=${fade}`);
        }
      }
      if (w.pillOpacities.length < 60) requestAnimationFrame(sample);
    };
    sample();
  });
  await page.goBack();
  await expect(pill).toBeVisible();
  await page.waitForFunction(
    () => (window as unknown as { pillOpacities: number[] }).pillOpacities.length >= 60,
  );
  const opacities = await page.evaluate(
    () => (window as unknown as { pillOpacities: number[] }).pillOpacities,
  );
  expect(Math.min(...opacities)).toBe(1);

  // The bug itself: without its own layer stacked above the dish picture, the
  // pill is flattened into the page and the picture flies over it.
  const layers = await page.evaluate(
    () => (window as unknown as { pillLayers: string[] }).pillLayers,
  );
  expect(layers.length).toBeGreaterThan(0);
  expect(new Set(layers)).toEqual(new Set(['cart-bar z=1 fade=none']));
});
