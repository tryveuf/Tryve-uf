/**
 * Varianter som består av två delar: storlek och längd, t.ex. "M Regular".
 *
 * I databasen är varje kombination en egen rad i product_sizes (så att lagret
 * räknas per kombination), med storlek och längd åtskilda av ett mellanslag.
 * På produktsidan visas de som två val: Storlek (S, M, L) och Längd (Short,
 * Regular).
 */

export const LENGTHS = ['Short', 'Regular'] as const;

export type SplitVariant = { size: string; length: string };

/** "M Regular" → { size: 'M', length: 'Regular' }, annars null. */
export function splitVariant(variant: string): SplitVariant | null {
  const match = /^(\S+) (Short|Regular)$/u.exec(variant);
  if (match === null) return null;
  return { size: match[1] ?? '', length: match[2] ?? '' };
}

/** { size: 'M', length: 'Regular' } → "M Regular" */
export function joinVariant(size: string, length: string): string {
  return `${size} ${length}`;
}

/** Har alla varianter både storlek och längd? Då visas två val. */
export function hasLengths(variants: readonly string[]): boolean {
  return variants.length > 0 && variants.every((v) => splitVariant(v) !== null);
}

/** De olika delarna i den ordning de först förekommer, t.ex. ['S', 'M', 'L']. */
export function uniqueParts(variants: readonly string[], part: keyof SplitVariant): string[] {
  const seen: string[] = [];
  for (const variant of variants) {
    const value = splitVariant(variant)?.[part];
    if (value !== undefined && !seen.includes(value)) seen.push(value);
  }
  return seen;
}
