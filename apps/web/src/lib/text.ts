/** "Burger" -> "Burgers", "Sandwich" -> "Sandwiches"; "Drinks" stays as is. */
export function plural(name: string): string {
  if (name.endsWith('s')) return name;
  return /(ch|sh)$/.test(name) ? `${name}es` : `${name}s`;
}
