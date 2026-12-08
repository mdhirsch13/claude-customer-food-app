import { expect, test } from '@playwright/test';
import { PANSI } from './helpers';

/*
 * The server's Content Security Policy (apps/server/src/http/hardening.ts)
 * allows only this origin and no eval. A blocked script, style, font or photo
 * often breaks nothing visible, so this walks the main screens and fails on any
 * violation. `npm run dev` doesn't send the policy for pages; only this
 * production build does.
 */
test('the main screens load without any Content Security Policy violation', async ({ page }) => {
  const violations: string[] = [];
  await page.exposeFunction('reportCspViolation', (v: string) => violations.push(v));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => {
      const report = (window as unknown as { reportCspViolation: (v: string) => void })
        .reportCspViolation;
      report(`${e.effectiveDirective} blocked ${e.blockedURI} (${e.sourceFile}:${e.lineNumber})`);
    });
  });

  await page.goto('/');
  await expect(page.getByRole('link', { name: /Pansi Restaurant/ }).first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  // A restaurant, then a dish through the view transition, with its photos.
  await page
    .getByRole('link', { name: /Pansi Restaurant/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Pansi Restaurant' })).toBeVisible();
  await page.getByRole('link', { name: /^Margherita/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Margherita' })).toBeVisible();

  // A dialog (Radix adds a <style> to lock scrolling under it).
  await page.goto('/results?q=burger');
  await page
    .getByRole('button', { name: /Filter/ })
    .first()
    .click();
  await expect(page.getByRole('dialog', { name: /Filter/ })).toBeVisible();
  await page.keyboard.press('Escape');

  // The cart and an order (POSTs to the API).
  await page.goto(PANSI);
  await page.getByRole('button', { name: 'Add Margherita to cart' }).click();
  await page.goto('/cart');
  await page.getByRole('button', { name: /Place order/ }).click();
  await expect(page).toHaveURL(/\/orders\/[^/]+$/);

  for (const path of ['/search', '/categories', '/orders']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }

  expect(violations).toEqual([]);
});
