import { describe, expect, it } from 'vitest';

import { summarizeSurvey, validateSurveyInput } from './survey.ts';

const valid = {
  answers: { color: 'vinrod', size: 'm' },
  email: ' Alva@Example.com ',
  acceptTerms: true,
  website: '',
};

describe('validateSurveyInput', () => {
  it('godkänner och städar ett korrekt svar', () => {
    const result = validateSurveyInput(valid);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.email).toBe('alva@example.com');
    expect(result.data.answers).toEqual({ color: 'vinrod', size: 'm' });
  });

  it('kräver e-post, godkännande och svar på båda frågorna', () => {
    const result = validateSurveyInput({});
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors['email']).toBe('Fyll i din e-postadress.');
    expect(result.errors['acceptTerms']).toMatch(/integritetspolicyn/u);
    expect(result.errors['color']).toBe('Välj ett svar.');
    expect(result.errors['size']).toBe('Välj ett svar.');
  });

  it('avvisar okända färger och storlekar', () => {
    const result = validateSurveyInput({ ...valid, answers: { color: 'gron', size: 'xxl' } });
    expect(!result.ok && result.errors['color']).toBe('Välj ett svar.');
    expect(!result.ok && result.errors['size']).toBe('Välj ett svar.');
  });

  it('släpper inte igenom extra frågor från webbläsaren', () => {
    const result = validateSurveyInput({ ...valid, answers: { ...valid.answers, hack: 'x' } });
    expect(result.ok && result.data.answers).not.toHaveProperty('hack');
  });
});

describe('summarizeSurvey', () => {
  it('räknar antal och andel per alternativ', () => {
    const summary = summarizeSurvey([
      {
        createdAt: '2026-11-01T10:00:00Z',
        email: 'a@x.se',
        answers: { color: 'svart', size: 's' },
      },
      { createdAt: '2026-11-02T10:00:00Z', email: null, answers: { color: 'vinrod', size: 's' } },
      { createdAt: '2026-11-03T10:00:00Z', email: null, answers: { color: 'vinrod', size: 'l' } },
    ]);
    expect(summary.total).toBe(3);
    expect(summary.latest).toBe('2026-11-03T10:00:00Z');
    const color = summary.questions.find((q) => q.id === 'color');
    const vinrod =
      color?.type === 'single' ? color.options.find((o) => o.value === 'vinrod') : null;
    expect(vinrod).toMatchObject({ count: 2, share: 2 / 3 });
    const size = summary.questions.find((q) => q.id === 'size');
    expect(size?.type === 'single' && size.options.map((o) => o.count)).toEqual([2, 0, 1]);
  });
});
