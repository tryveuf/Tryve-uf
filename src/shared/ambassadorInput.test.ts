import { describe, expect, it } from 'vitest';

import { normalizeInstagram, validateAmbassadorInput } from './ambassadorInput.ts';

const valid = {
  firstName: ' Alva ',
  lastName: 'Exempelsson',
  email: 'Alva@Example.com',
  city: 'Göteborg',
  instagram: '@Alva.Tränar',
  message: '',
  acceptTerms: true,
  website: '',
};

describe('normalizeInstagram', () => {
  it.each([
    ['@tryve', 'tryve'],
    ['https://www.instagram.com/Tryve.UF/', 'tryve.uf'],
    ['instagram.com/tryve_uf?hl=sv', 'tryve_uf'],
  ])('%s → %s', (input, expected) => {
    expect(normalizeInstagram(input)).toBe(expected);
  });
});

describe('validateAmbassadorInput', () => {
  it('godkänner och städar en korrekt ansökan', () => {
    const result = validateAmbassadorInput({ ...valid, instagram: '@alva.tranar' });
    expect(result.ok && result.data).toMatchObject({
      firstName: 'Alva',
      email: 'alva@example.com',
      instagram: 'alva.tranar',
    });
  });

  it('kräver alla obligatoriska fält med svenska felmeddelanden', () => {
    const result = validateAmbassadorInput({});
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors['firstName']).toBe('Fyll i ditt förnamn.');
    expect(result.errors['instagram']).toBe('Fyll i ditt Instagramkonto.');
    expect(result.errors['acceptTerms']).toMatch(/integritetspolicyn/u);
  });

  it('avvisar Instagramnamn med otillåtna tecken', () => {
    const result = validateAmbassadorInput(valid);
    expect(!result.ok && result.errors['instagram']).toMatch(/användarnamnet/u);
  });

  it('släpper inte igenom extra fält från webbläsaren', () => {
    const result = validateAmbassadorInput({
      ...valid,
      instagram: 'alva',
      password: 'hemligt',
      status: 'godkänd',
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data).not.toHaveProperty('password');
    expect(result.data).not.toHaveProperty('status');
  });
});
