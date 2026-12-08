/**
 * How a chosen option reads away from the dish page, where its group's
 * heading is gone: on a cart line, in the order status and in history. A
 * choice from a single-choice group names its group ("Doneness: Medium",
 * which would otherwise read like a size; "Crust: Classic"); an extra from a
 * multi-choice group needs no group ("Bacon").
 */
export function choiceLabel(
  group: { name: string; selection: 'single' | 'multi' },
  optionName: string,
): string {
  return group.selection === 'single' ? `${group.name}: ${optionName}` : optionName;
}
