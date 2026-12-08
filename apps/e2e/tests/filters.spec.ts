import { expect, test } from '@playwright/test';

test('a tapped rating star shows no ring of its own; the keyboard still shows focus', async ({
  page,
}) => {
  await page.goto('/results?category=burger');
  await page
    .getByRole('button', { name: /filter/i })
    .first()
    .click();
  const stars = page.getByRole('radiogroup', { name: 'Minimum rating' });
  const four = stars.getByRole('radio', { name: '4 stars and up' });
  const five = stars.getByRole('radio', { name: '5 stars' });

  // Tap on the phone, as a person would; click with the mouse on desktop.
  if (test.info().project.use.hasTouch) await four.tap();
  else await four.click();
  await expect(four).toBeChecked();
  const border = (el: Element) => getComputedStyle(el).borderColor;
  // As in the Step 6 mock: the checked star's circle matches the others.
  expect(await four.evaluate(border)).toBe(await five.evaluate(border));
  expect(await four.evaluate((el) => el.matches(':focus-visible'))).toBe(false);
  // The unchosen star is solid light grey, as in the mock, not an outline.
  const fill = (el: Element) => getComputedStyle(el.querySelector('path')!).fill;
  expect(await five.evaluate(fill)).toBe('rgb(217, 217, 217)');

  await page.keyboard.press('ArrowRight');
  await expect(five).toBeChecked();
  await expect(five).toBeFocused();
  expect(await five.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
});
