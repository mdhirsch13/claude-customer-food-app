import { describe, expect, it } from 'vitest';
import { pizza } from '../../test/fixtures';
import {
  cartAddAction,
  defaultSelection,
  missingRequiredGroups,
  selectionLabels,
  toggleOption,
  totalPriceCents,
  unitPriceCents,
} from './dishSelection';

describe('dish selection', () => {
  it('starts from the default size and default options (D4)', () => {
    expect(defaultSelection(pizza)).toEqual({
      sizeId: 2,
      options: { 10: [100], 20: [] },
      quantity: 1,
    });
  });

  it('prices size plus options times quantity', () => {
    let s = defaultSelection(pizza);
    s = toggleOption(s, pizza.optionGroups[0]!, 101); // gluten-free +2.00
    s = toggleOption(s, pizza.optionGroups[1]!, 200); // olives +1.50
    s = { ...s, sizeId: 1, quantity: 2 };
    expect(unitPriceCents(pizza, s)).toBe(1199 + 200 + 150);
    expect(totalPriceCents(pizza, s)).toBe((1199 + 200 + 150) * 2);
  });

  it('keeps a required single choice selected when tapped again', () => {
    const s = toggleOption(defaultSelection(pizza), pizza.optionGroups[0]!, 100);
    expect(s.options[10]).toEqual([100]);
  });

  it('stops at the multi-select limit', () => {
    const extras = pizza.optionGroups[1]!;
    let s = defaultSelection(pizza);
    s = toggleOption(s, extras, 200);
    s = toggleOption(s, extras, 201);
    s = toggleOption(s, extras, 202);
    expect(s.options[20]).toEqual([200, 201]);
  });

  it('names the chosen size and options for the cart', () => {
    const selection = { sizeId: 1, options: { 10: [101], 20: [202] }, quantity: 1 };
    expect(selectionLabels(pizza, selection)).toEqual({
      sizeLabel: '10″',
      optionNames: ['Crust: Gluten-free', 'Basil'],
    });
  });

  it('builds the cart add with the restaurant and a snapshot of the choices', () => {
    const action = cartAddAction(pizza, defaultSelection(pizza));
    expect(action.restaurant).toEqual({ id: 'r', name: 'R' });
    expect(action.line).toMatchObject({
      dishId: 'p',
      sizeId: 2,
      quantity: 1,
      snapshot: {
        name: 'Pizza',
        sizeLabel: '14″',
        unitPriceCents: unitPriceCents(pizza, defaultSelection(pizza)),
      },
    });
  });

  it('reports required groups with nothing chosen', () => {
    const s = { ...defaultSelection(pizza), options: { 10: [], 20: [] } };
    expect(missingRequiredGroups(pizza, s).map((g) => g.name)).toEqual(['Crust']);
  });
});
