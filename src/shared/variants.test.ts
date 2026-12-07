import { describe, expect, it } from 'vitest';

import { hasLengths, joinVariant, splitVariant, uniqueParts } from './variants.ts';

describe('varianter med storlek och längd', () => {
  it('delar upp och sätter ihop', () => {
    expect(splitVariant('M Regular')).toEqual({ size: 'M', length: 'Regular' });
    expect(splitVariant('XL')).toBeNull();
    expect(joinVariant('S', 'Short')).toBe('S Short');
  });

  it('känner igen produkter med längd och listar delarna i ordning', () => {
    const variants = ['S Short', 'S Regular', 'M Short', 'M Regular', 'L Short', 'L Regular'];
    expect(hasLengths(variants)).toBe(true);
    expect(hasLengths(['S', 'M'])).toBe(false);
    expect(uniqueParts(variants, 'size')).toEqual(['S', 'M', 'L']);
    expect(uniqueParts(variants, 'length')).toEqual(['Short', 'Regular']);
  });
});
