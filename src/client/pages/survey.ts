/**
 * Färgomröstningen (/fargomrostning/). Frågorna byggs från SURVEY_QUESTIONS i
 * src/shared/survey.ts, så sidan, servern och adminfliken använder samma frågor.
 */
import { OkResponseSchema } from '../../shared/apiTypes.ts';
import {
  SCALE_VALUES,
  SURVEY_IMAGE,
  SURVEY_QUESTIONS,
  type SurveyOption,
  type SurveyQuestion,
  validateSurveyInput,
} from '../../shared/survey.ts';
import { ApiError, apiPost } from '../api.ts';
import { byId, h } from '../dom.ts';
import { t } from '../i18n.ts';
import { recolorImage } from '../recolor.ts';

const form = byId('survey-form', HTMLFormElement);
const questionsRoot = byId('survey-questions', HTMLDivElement);
const errorBox = byId('form-errors', HTMLDivElement);
const submitButton = byId('submit', HTMLButtonElement);
const done = byId('survey-done', HTMLDivElement);

/** Alla fält som kan få fel: frågorna, e-post och godkännandet. */
const FIELDS: readonly string[] = [...SURVEY_QUESTIONS.map((q) => q.id), 'email', 'acceptTerms'];

const touched = new Set<string>();
let submitting = false;

/** Ett svarsalternativ som ser ut som storleksknapparna på produktsidan. */
function choice(
  type: 'radio' | 'checkbox',
  name: string,
  value: string,
  label: string,
): HTMLLabelElement {
  return h(
    'label',
    { class: 'variant-option survey-option' },
    h('input', { type, name, value }),
    h('span', {}, label),
  );
}

/**
 * Ett färgalternativ som bild: hela bilden går att klicka på. Bilden färgas om
 * i webbläsaren (se recolor.ts) och visas när den är klar.
 */
function colorCard(name: string, option: SurveyOption & { tint: string }): HTMLLabelElement {
  const img = h('img', {
    alt: t('Flare tights i {color}', { color: t(option.label).toLowerCase() }),
    width: 480,
    height: 853,
    decoding: 'async',
  });
  if (option.tint === 'original') {
    img.src = SURVEY_IMAGE;
  } else {
    recolorImage(SURVEY_IMAGE, option.tint)
      .then((url) => {
        img.src = url;
      })
      .catch(() => {
        // Utan omfärgning visas bara färgnamnet.
        img.hidden = true;
      });
  }
  return h(
    'label',
    { class: 'color-card' },
    h('input', { type: 'radio', name, value: option.value }),
    h('span', { class: 'color-card-image' }, img),
    h('span', { class: 'color-card-name' }, t(option.label)),
  );
}

function hasTint(option: SurveyOption): option is SurveyOption & { tint: string } {
  return option.tint !== undefined;
}

function questionBody(q: SurveyQuestion): HTMLElement {
  switch (q.type) {
    case 'single':
      if (q.options.every(hasTint)) {
        return h(
          'div',
          { class: 'color-cards' },
          ...q.options.filter(hasTint).map((o) => colorCard(q.id, o)),
        );
      }
      return h(
        'div',
        { class: 'survey-options' },
        ...q.options.map((o) => choice('radio', q.id, o.value, t(o.label))),
      );
    case 'multi':
      return h(
        'div',
        { class: 'survey-options' },
        ...q.options.map((o) => choice('checkbox', q.id, o.value, t(o.label))),
      );
    case 'scale':
      return h(
        'div',
        { class: 'survey-scale' },
        h(
          'div',
          { class: 'survey-options survey-scale-options' },
          ...SCALE_VALUES.map((value) => choice('radio', q.id, value, value)),
        ),
        h(
          'p',
          { class: 'survey-scale-labels hint', 'aria-hidden': 'true' },
          h('span', {}, `1 = ${t(q.low)}`),
          h('span', {}, `5 = ${t(q.high)}`),
        ),
      );
    case 'text':
      return h('textarea', {
        id: q.id,
        name: q.id,
        maxlength: q.maxLength,
        'aria-labelledby': `${q.id}-legend`,
      });
  }
}

function questionFieldset(q: SurveyQuestion, index: number): HTMLFieldSetElement {
  const hint =
    q.type === 'multi'
      ? t(q.hint)
      : q.type === 'scale'
        ? t('1 = {low}, 5 = {high}.', { low: t(q.low), high: t(q.high) })
        : null;
  return h(
    'fieldset',
    {
      class: 'survey-question',
      id: `question-${q.id}`,
      'aria-describedby': `${q.id}-error`,
    },
    h(
      'legend',
      { id: `${q.id}-legend` },
      h('span', { class: 'survey-number' }, `${String(index + 1)}.`),
      ' ',
      t(q.label),
      q.type === 'text' ? h('span', { class: 'optional' }, ` ${t('(valfritt)')}`) : null,
    ),
    hint === null || q.type === 'scale' ? null : h('p', { class: 'hint' }, hint),
    questionBody(q),
    h('p', { id: `${q.id}-error`, class: 'field-error', hidden: true }),
  );
}

function formValues(): Record<string, unknown> {
  const data = new FormData(form);
  const text = (name: string): string => {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
  };
  const answers = Object.fromEntries(
    SURVEY_QUESTIONS.map((q) => [
      q.id,
      q.type === 'multi' ? data.getAll(q.id).filter((x) => typeof x === 'string') : text(q.id),
    ]),
  );
  return {
    answers,
    email: text('email'),
    acceptTerms: data.get('acceptTerms') === 'on',
    website: text('website'),
  };
}

function errorsNow(): Partial<Record<string, string>> {
  const result = validateSurveyInput(formValues());
  return result.ok ? {} : result.errors;
}

function showFieldError(field: string, message: string | undefined): void {
  const errorEl = document.getElementById(`${field}-error`);
  if (errorEl !== null) {
    errorEl.textContent = message === undefined ? '' : t(message);
    errorEl.hidden = message === undefined;
  }
  const target = document.getElementById(field) ?? document.getElementById(`question-${field}`);
  if (target === null) return;
  if (message === undefined) target.removeAttribute('aria-invalid');
  else target.setAttribute('aria-invalid', 'true');
}

function showErrors(errors: Partial<Record<string, string>>, onlyTouched: boolean): void {
  for (const field of FIELDS) {
    if (!onlyTouched || touched.has(field)) showFieldError(field, errors[field]);
  }
}

/** Rubriken för ett fält i felsammanfattningen, t.ex. "Fråga 3" eller "E-post". */
function fieldLabel(field: string): { label: string; anchor: string } {
  const index = SURVEY_QUESTIONS.findIndex((q) => q.id === field);
  if (index >= 0) {
    return { label: t('Fråga {number}', { number: index + 1 }), anchor: `question-${field}` };
  }
  return field === 'email'
    ? { label: t('E-post'), anchor: 'email' }
    : { label: t('Godkännande'), anchor: 'acceptTerms' };
}

function showErrorSummary(errors: Partial<Record<string, string>>, message: string): void {
  const items = FIELDS.flatMap((field) => {
    const error = errors[field];
    if (error === undefined) return [];
    const { label, anchor } = fieldLabel(field);
    return [h('li', {}, h('a', { href: `#${anchor}` }, `${label}: ${t(error)}`))];
  });
  errorBox.replaceChildren(
    h('strong', {}, message),
    ...(items.length > 0 ? [h('ul', {}, ...items)] : []),
  );
  errorBox.hidden = false;
  errorBox.focus();
}

function showDone(): void {
  form.hidden = true;
  done.hidden = false;
  done.focus();
}

async function submit(): Promise<void> {
  if (submitting) return;
  for (const field of FIELDS) touched.add(field);
  const errors = errorsNow();
  if (Object.keys(errors).length > 0) {
    showErrors(errors, false);
    showErrorSummary(errors, t('Kontrollera de markerade frågorna.'));
    return;
  }

  showErrors({}, false);
  errorBox.hidden = true;
  submitting = true;
  submitButton.disabled = true;
  submitButton.textContent = t('Skickar …');
  try {
    await apiPost('/api/survey', formValues(), OkResponseSchema);
    showDone();
  } catch (error) {
    // Lokal demo utan Netlify (vite): servern finns inte, så låtsas att det gick bra.
    if (import.meta.env.DEV && error instanceof ApiError && [0, 404].includes(error.status)) {
      showDone();
      return;
    }
    const fieldErrors = error instanceof ApiError ? error.fieldErrors : {};
    showErrors(fieldErrors, false);
    showErrorSummary(
      fieldErrors,
      error instanceof Error ? error.message : t('Något gick fel. Försök igen.'),
    );
    submitButton.disabled = false;
    submitButton.textContent = t('Skicka svar');
  } finally {
    submitting = false;
  }
}

/** Flerval med max antal: när max är nått går de andra rutorna inte att kryssa i. */
function limitChoices(): void {
  for (const q of SURVEY_QUESTIONS) {
    if (q.type !== 'multi') continue;
    const boxes = form.querySelectorAll<HTMLInputElement>(`input[name="${q.id}"]`);
    const checked = [...boxes].filter((box) => box.checked).length;
    for (const box of boxes) {
      box.disabled = !box.checked && checked >= q.max;
      box.closest('label')?.setAttribute('data-disabled', String(box.disabled));
    }
  }
}

function onFieldEvent(event: Event): void {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const name = target.getAttribute('name') ?? '';
  if (!FIELDS.includes(name)) return;
  if (event.type === 'focusout' || event.type === 'change') touched.add(name);
  if (event.type === 'change') limitChoices();
  showErrors(errorsNow(), true);
}

questionsRoot.replaceChildren(...SURVEY_QUESTIONS.map(questionFieldset));

// Kom kunden från en färg på startsidan (?farg=vinrod) är den färgen redan vald.
const preselected = new URLSearchParams(window.location.search).get('farg');
if (preselected !== null) {
  const radio = [...form.querySelectorAll<HTMLInputElement>('input[name="color"]')].find(
    (input) => input.value === preselected,
  );
  if (radio !== undefined) radio.checked = true;
}
form.addEventListener('focusout', onFieldEvent);
form.addEventListener('change', onFieldEvent);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  void submit();
});
