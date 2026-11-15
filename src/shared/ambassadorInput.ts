/**
 * Validering av ansökan på "Bli ambassadör" (/bli-ambassador/). Samma kod körs i
 * webbläsaren (snabba felmeddelanden) och i Netlify-funktionen (som bestämmer).
 */
import * as v from 'valibot';

/** Tar bort osynliga styrtecken och onödiga mellanslag. */
function cleanLine(value: string): string {
  return value
    .normalize('NFC')
    .replace(/\p{Cc}/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim();
}

function requiredText(missing: string, max: number): v.GenericSchema<unknown, string> {
  return v.pipe(
    v.string(missing),
    v.transform(cleanLine),
    v.minLength(1, missing),
    v.maxLength(max, `Högst ${String(max)} tecken.`),
  );
}

/** "@Tryve.UF" / "instagram.com/tryve.uf/" → "tryve.uf" */
export function normalizeInstagram(value: string): string {
  return cleanLine(value)
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//iu, '')
    .replace(/[/?#].*$/u, '')
    .replace(/^@/u, '')
    .toLowerCase();
}

export const AmbassadorInputSchema = v.object({
  firstName: requiredText('Fyll i ditt förnamn.', 60),
  lastName: requiredText('Fyll i ditt efternamn.', 60),
  email: v.pipe(
    v.string('Fyll i din e-postadress.'),
    v.transform((s) => cleanLine(s).toLowerCase()),
    v.minLength(1, 'Fyll i din e-postadress.'),
    v.maxLength(254, 'E-postadressen är för lång.'),
    v.email('E-postadressen ser inte rätt ut. Kontrollera att den har formen namn@exempel.se.'),
  ),
  city: requiredText('Fyll i din stad.', 60),
  instagram: v.pipe(
    v.string('Fyll i ditt Instagramkonto.'),
    v.transform(normalizeInstagram),
    v.minLength(1, 'Fyll i ditt Instagramkonto.'),
    // Instagrams regler: bokstäver, siffror, punkt och understreck, högst 30 tecken.
    v.regex(
      /^[a-z0-9._]{1,30}$/u,
      'Skriv användarnamnet, t.ex. @dittnamn (bokstäver, siffror, punkt och understreck).',
    ),
  ),
  message: v.pipe(
    v.optional(v.string(), ''),
    v.transform((s) =>
      s
        .replace(/\r\n?/gu, '\n')
        .split('\n')
        .map(cleanLine)
        .join('\n')
        .replace(/\n{3,}/gu, '\n\n')
        .trim(),
    ),
    v.maxLength(1000, 'Högst 1000 tecken.'),
  ),
  acceptTerms: v.literal(
    true,
    'Du måste godkänna att vi behandlar dina uppgifter enligt integritetspolicyn.',
  ),
  // Honeypot: ett dolt fält som människor inte ser. Fylls det i är det en robot.
  website: v.optional(v.string(), ''),
});

export type AmbassadorInput = v.InferOutput<typeof AmbassadorInputSchema>;

export type AmbassadorValidation =
  | { ok: true; data: AmbassadorInput }
  | { ok: false; errors: Partial<Record<string, string>> };

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  city: '',
  instagram: '',
  acceptTerms: false,
};

export function validateAmbassadorInput(input: unknown): AmbassadorValidation {
  const base = typeof input === 'object' && input !== null ? input : {};
  const result = v.safeParse(AmbassadorInputSchema, { ...EMPTY_FORM, ...base });
  if (result.success) return { ok: true, data: result.output };
  const errors: Partial<Record<string, string>> = {};
  for (const issue of result.issues) {
    errors[v.getDotPath(issue) ?? 'form'] ??= issue.message;
  }
  return { ok: false, errors };
}
