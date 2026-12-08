import { expect, test } from '@playwright/test';
import { PANSI, quickAdd } from './helpers';

// 402px is an iPhone 16 Pro, where Maxwell saw "10 items" push the restaurant
// onto a new line. 320 and 430 are the narrowest and widest phones. Large text
// (200%) is where the title itself is tight enough to wrap as the count grows.
const cases = [
  { width: 320, text: 100 },
  { width: 402, text: 100 },
  { width: 430, text: 100 },
  { width: 430, text: 200 },
];

for (const { width, text } of cases) {
  test(`at ${width}px and ${text}% text, the cart items stay put as the count reaches 10`, async ({
    page,
  }) => {
    test.skip(test.info().project.name !== 'phone', 'The phone layout, where the header was tight');
    await page.setViewportSize({ width, height: 874 });
    await quickAdd(page, PANSI, 'Margherita');
    await page.goto('/cart');
    if (text !== 100) await page.addStyleTag({ content: `html { font-size: ${text}%; }` });
    const remove = page.getByRole('button', { name: /^Remove Margherita/ });
    await expect(remove).toBeVisible();
    const before = (await remove.boundingBox())!.y;

    const increase = page.getByRole('button', { name: /^Increase Margherita/ });
    for (let count = 2; count <= 10; count++) {
      await increase.click();
      await expect(
        page.getByRole('heading', { name: `Your order · ${count} items` }),
      ).toBeVisible();
    }
    // "10 items" is wider than "1 item": the remove button must not have moved under the finger.
    expect((await remove.boundingBox())!.y).toBe(before);
  });
}
