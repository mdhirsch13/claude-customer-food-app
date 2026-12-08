import { expect, test } from '@playwright/test';
import { isDesktop } from './helpers';

/*
 * Chrome records a first contentful paint only for content it paints at a
 * non-zero opacity. If everything on Home's first frame fades in from 0, it may
 * record none, and Lighthouse's mobile run fails with NO_FCP. So the phone
 * header is drawn at once, and only the content below it cascades in.
 */
test('Home draws its header at once on phones, without fading it in', async ({ page }) => {
  test.skip(isDesktop(page), 'On desktop the top bar is drawn at once.');
  await page.goto('/');
  const label = page.getByText('Deliver to', { exact: true });
  await expect(label).toBeVisible();
  const fades = await label.evaluate((el) => {
    for (let node: Element | null = el; node; node = node.parentElement) {
      if (node.getAnimations().length > 0) return true;
    }
    return false;
  });
  expect(fades).toBe(false);
  // The content below still cascades in.
  await expect(page.locator('.cascade')).toHaveCount(1);
});
