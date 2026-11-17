/**
 * Färgomröstningen (/fargomrostning/): frågorna, valideringen och statistiken.
 * Just nu två frågor: önskad färg och storlek.
 *
 * Allt om frågorna finns här, på ett ställe. Koden klarar fler frågetyper än de
 * som används nu (flerval, skala 1–5 och fritext), så det går att lägga till
 * frågor senare utan att ändra sidan eller adminfliken. Sidan bygger formuläret från
 * SURVEY_QUESTIONS, servern validerar med validateSurveyInput och adminfliken
 * räknar ihop svaren med summarizeSurvey. Vill ni ändra en fråga: ändra här och
 * lägg in den engelska texten i src/client/translations.ts.
 *
 * Svarsalternativen sparas som korta koder (t.ex. "3-4"), inte som text. Då går
 * det att ändra en etikett utan att gamla svar slutar räknas.
 */
import * as v from 'valibot';

export type SurveyOption = {
  readonly value: string;
  readonly label: string;
  /**
   * Färgfrågor: en bild på plagget i den här färgen. Har alla alternativ en bild
   * visas frågan som klickbara bilder i stället för knappar.
   */
  readonly image?: string;
};

export type SurveyQuestion =
  | {
      readonly id: string;
      readonly type: 'single';
      readonly label: string;
      readonly options: readonly SurveyOption[];
    }
  | {
      readonly id: string;
      readonly type: 'multi';
      readonly label: string;
      readonly hint: string;
      readonly max: number;
      readonly options: readonly SurveyOption[];
    }
  | {
      readonly id: string;
      readonly type: 'scale';
      readonly label: string;
      readonly low: string;
      readonly high: string;
    }
  | {
      readonly id: string;
      readonly type: 'text';
      readonly label: string;
      readonly maxLength: number;
    };

/** Skalfrågor är alltid 1–5. */
export const SCALE_VALUES = ['1', '2', '3', '4', '5'] as const;

export const SURVEY_QUESTIONS: readonly SurveyQuestion[] = [
  {
    id: 'color',
    type: 'single',
    label: 'Vilken färg vill du helst ha på dina flare tights?',
    options: [
      // Bilderna är tagna med samma ljus, pose och logga (se README, Färgomröstning).
      { value: 'svart', label: 'Svart', image: '/bilder/flare-tights/svart.jpg' },
      { value: 'vinrod', label: 'Vinröd', image: '/bilder/flare-tights/vinrod.jpg' },
      { value: 'brun', label: 'Brun', image: '/bilder/flare-tights/brun.jpg' },
      { value: 'gra', label: 'Grå', image: '/bilder/flare-tights/gra.jpg' },
    ],
  },
  {
    id: 'size',
    type: 'single',
    label: 'Vilken storlek använder du?',
    options: [
      { value: 's', label: 'S' },
      { value: 'm', label: 'M' },
      { value: 'l', label: 'L' },
    ],
  },
];

/** Svaren som de sparas: en kod, en lista med koder eller en text per fråga. */
export type SurveyAnswers = Record<string, string | string[]>;

/** Tar bort osynliga styrtecken och onödiga mellanslag. */
function cleanLine(value: string): string {
  return value
    .normalize('NFC')
    .replace(/\p{Cc}/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim();
}

const CHOOSE = 'Välj ett svar.';

function valuesOf(options: readonly SurveyOption[]): [string, ...string[]] {
  const [first, ...rest] = options.map((o) => o.value);
  if (first === undefined) throw new Error('En fråga måste ha minst ett alternativ.');
  return [first, ...rest];
}

/** Bygger valideringen för en fråga utifrån dess typ. */
function questionSchema(q: SurveyQuestion): v.GenericSchema<unknown, string | string[]> {
  switch (q.type) {
    case 'single':
      return v.picklist(valuesOf(q.options), CHOOSE);
    case 'scale':
      return v.picklist([...SCALE_VALUES], CHOOSE);
    case 'multi':
      return v.pipe(
        v.array(v.picklist(valuesOf(q.options), CHOOSE), 'Välj minst ett svar.'),
        // Samma alternativ två gånger räknas bara en gång.
        v.transform((list: string[]) => [...new Set(list)]),
        v.minLength(1, 'Välj minst ett svar.'),
        v.maxLength(q.max, `Välj högst ${String(q.max)}.`),
      );
    case 'text':
      return v.pipe(
        v.optional(v.string(), ''),
        v.transform(cleanLine),
        v.maxLength(q.maxLength, `Högst ${String(q.maxLength)} tecken.`),
      );
  }
}

const AnswersSchema = v.object(
  Object.fromEntries(SURVEY_QUESTIONS.map((q) => [q.id, questionSchema(q)])),
);

export const SurveyInputSchema = v.object({
  answers: AnswersSchema,
  email: v.pipe(
    v.string('Fyll i din e-postadress.'),
    v.transform((s) => cleanLine(s).toLowerCase()),
    v.minLength(1, 'Fyll i din e-postadress.'),
    v.maxLength(254, 'E-postadressen är för lång.'),
    v.email('E-postadressen ser inte rätt ut. Kontrollera att den har formen namn@exempel.se.'),
  ),
  acceptTerms: v.literal(
    true,
    'Du måste godkänna att vi behandlar dina uppgifter enligt integritetspolicyn.',
  ),
  // Honeypot: ett dolt fält som människor inte ser. Fylls det i är det en robot.
  website: v.optional(v.string(), ''),
});

export type SurveyInput = {
  answers: Record<string, string | string[]>;
  email: string;
  acceptTerms: true;
  website: string;
};

export type SurveyValidation =
  | { ok: true; data: SurveyInput }
  | { ok: false; errors: Partial<Record<string, string>> };

/**
 * Felen får nycklar som "age" eller "email", så att sidan kan visa dem vid rätt
 * fråga. Saknade svar behandlas som tomma, så att felet blir "Välj ett svar."
 */
export function validateSurveyInput(input: unknown): SurveyValidation {
  const base: Record<string, unknown> =
    typeof input === 'object' && input !== null ? { ...input } : {};
  const answers =
    typeof base['answers'] === 'object' && base['answers'] !== null ? base['answers'] : {};
  const emptyAnswers = Object.fromEntries(
    SURVEY_QUESTIONS.map((q) => [q.id, q.type === 'multi' ? [] : q.type === 'text' ? '' : null]),
  );
  const result = v.safeParse(SurveyInputSchema, {
    email: '',
    acceptTerms: false,
    ...base,
    answers: { ...emptyAnswers, ...answers },
  });
  if (result.success) {
    const { answers: parsed, email, website } = result.output;
    return { ok: true, data: { answers: parsed, email, acceptTerms: true, website } };
  }
  const errors: Partial<Record<string, string>> = {};
  for (const issue of result.issues) {
    const path = v.getDotPath(issue) ?? 'form';
    const key = path.startsWith('answers.') ? (path.split('.')[1] ?? path) : path;
    errors[key] ??= issue.message;
  }
  return { ok: false, errors };
}

// ---------------------------------------------------------------------------
// Statistik för adminfliken
// ---------------------------------------------------------------------------

export type SurveyResponse = {
  createdAt: string;
  email: string | null;
  answers: SurveyAnswers;
};

export type OptionCount = { value: string; label: string; count: number; share: number };

export type QuestionSummary =
  | {
      id: string;
      type: 'single' | 'multi' | 'scale';
      label: string;
      /** Hur många som svarat på frågan. Andelen räknas mot det. */
      answered: number;
      options: OptionCount[];
      /** Bara skalfrågor: medelvärdet 1–5, eller null om ingen svarat. */
      average: number | null;
    }
  | { id: string; type: 'text'; label: string; answered: number; texts: string[] };

export type SurveySummary = {
  total: number;
  latest: string | null;
  questions: QuestionSummary[];
};

function countOptions(
  values: readonly (readonly string[])[],
  options: readonly SurveyOption[],
): { answered: number; options: OptionCount[] } {
  const answered = values.filter((list) => list.length > 0).length;
  return {
    answered,
    options: options.map((option) => {
      const count = values.filter((list) => list.includes(option.value)).length;
      return {
        value: option.value,
        label: option.label,
        count,
        share: answered === 0 ? 0 : count / answered,
      };
    }),
  };
}

/** Gör om ett sparat svar till en lista med koder (tomt om frågan inte besvarats). */
function asList(answer: string | readonly string[] | undefined): readonly string[] {
  if (answer === undefined || answer === '') return [];
  return typeof answer === 'string' ? [answer] : answer;
}

/** Räknar ihop alla svar: antal och andel per alternativ, medelvärde och fritext. */
export function summarizeSurvey(responses: readonly SurveyResponse[]): SurveySummary {
  const latest = responses.reduce<string | null>(
    (max, r) => (max === null || r.createdAt > max ? r.createdAt : max),
    null,
  );
  const questions = SURVEY_QUESTIONS.map((q): QuestionSummary => {
    const lists = responses.map((r) => asList(r.answers[q.id]));
    if (q.type === 'text') {
      const texts = lists.flat().filter((s) => s !== '');
      return { id: q.id, type: 'text', label: q.label, answered: texts.length, texts };
    }
    if (q.type === 'scale') {
      const options = SCALE_VALUES.map((value) => ({ value, label: value }));
      const counted = countOptions(lists, options);
      const numbers = lists.flat().map(Number);
      const average =
        numbers.length === 0 ? null : numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
      return { id: q.id, type: 'scale', label: q.label, ...counted, average };
    }
    return {
      id: q.id,
      type: q.type,
      label: q.label,
      ...countOptions(lists, q.options),
      average: null,
    };
  });
  return { total: responses.length, latest, questions };
}
