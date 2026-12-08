import { expect, test } from '@playwright/test';
import { isDesktop } from './helpers';

test('search from Home, see suggestions, then all results', async ({ page }) => {
  await page.goto('/');
  let field;
  if (isDesktop(page)) {
    field = page.getByRole('banner').getByRole('searchbox');
  } else {
    await page.getByRole('link', { name: 'Search dishes, restaurants' }).click();
    field = page.getByRole('searchbox');
  }
  await field.fill('burg');
  await expect(page.getByRole('link', { name: /Burger Bistro/ })).toBeVisible();
  await page.getByRole('button', { name: 'See all results for “burg”' }).click();
  await expect(page).toHaveURL(/\/results\?q=burg/);
  await expect(page.getByRole('link', { name: /Burger Bistro/ }).first()).toBeVisible();
});

test('typing a letter completes it inline, and Enter searches the completion (D17)', async ({
  page,
}) => {
  await page.goto(isDesktop(page) ? '/' : '/search');
  const field = isDesktop(page)
    ? page.getByRole('banner').getByRole('searchbox')
    : page.getByRole('searchbox');
  await field.pressSequentially('b');
  await expect(page.getByText('Suggestion: Burger')).toBeAttached();
  await field.press('Enter');
  // "Burger" is a category name, so it opens that category.
  await expect(page).toHaveURL(/\/results\?category=burger/);
});

test('a suggestion opens its page', async ({ page }) => {
  await page.goto(isDesktop(page) ? '/' : '/search');
  const field = isDesktop(page)
    ? page.getByRole('banner').getByRole('searchbox')
    : page.getByRole('searchbox');
  await field.fill('margherita');
  await page.getByRole('link', { name: /Margherita.*Pansi Restaurant/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Margherita' })).toBeVisible();
});

test('typing in the top bar search keeps the page where it was scrolled', async ({ page }) => {
  test.skip(!isDesktop(page), 'The top bar search is desktop only (D11).');
  await page.goto('/restaurants/burger-bistro');
  await expect(page.getByRole('heading', { level: 2, name: /^Drinks \(/ })).toBeAttached();
  await page.evaluate(() => window.scrollTo(0, 1200));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(1200);

  const field = page.getByRole('banner').getByRole('searchbox');
  await field.click();
  await field.pressSequentially('burger', { delay: 30 });
  await expect(field).toHaveValue('burger');
  expect(await page.evaluate(() => window.scrollY)).toBe(1200);
});
