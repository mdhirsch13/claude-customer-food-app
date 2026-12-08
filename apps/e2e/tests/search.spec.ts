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
  await expect(page.getByText('Suggestion: Burger.')).toBeAttached();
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
