const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** All money is integer cents (SPEC §1). Format only at the edge. */
export function formatCents(cents: number): string {
  return usd.format(cents / 100);
}
