import { expect, test } from '@playwright/test';
import { PANSI, quickAdd } from './helpers';

// An iPhone 16 Pro, where Maxwell saw "10 items" push the restaurant onto a new line.
test.use({ viewport: { width: 402, height: 874 } });

test('the cart items stay put as the count reaches 10 (restaurant under the title)', async ({
  page,
}) => {
  test.skip(test.info().project.name !== 'phone', 'The phone layout, where the header was tight');
  await quickAdd(page, PANSI, 'Margherita');
  await page.goto('/cart');
  const remove = page.getByRole('button', { name: /^Remove Margherita/ });
  await expect(remove).toBeVisible();
  const before = (await remove.boundingBox())!.y;

  const increase = page.getByRole('button', { name: /^Increase Margherita/ });
  for (let count = 2; count <= 10; count++) {
    await increase.click();
    await expect(page.getByRole('heading', { name: `Your order · ${count} items` })).toBeVisible();
  }
  // "10 items" is wider than "1 item": the remove button must not have moved under the finger.
  expect((await remove.boundingBox())!.y).toBe(before);
});
