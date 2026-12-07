/** "Burger" -> "Burgers", "Sandwich" -> "Sandwiches"; "Drinks" stays as is. */
export function plural(name: string): string {
  if (name.endsWith('s')) return name;
  return /(ch|sh)$/.test(name) ? `${name}es` : `${name}s`;
}

/** "1 dish", "3 dishes". */
export function countOf(n: number, noun: string): string {
  return `${n} ${n === 1 ? noun : plural(noun)}`;
}
