/** Sidan "Bli ambassadör" (/bli-ambassador/): ansökningsformuläret. */
import { validateAmbassadorInput } from '../../shared/ambassadorInput.ts';
import { OkResponseSchema } from '../../shared/apiTypes.ts';
import { ApiError, apiPost } from '../api.ts';
import { byId, h } from '../dom.ts';
import { t } from '../i18n.ts';

const FIELDS = [
  'firstName',
  'lastName',
  'email',
  'city',
  'instagram',
  'message',
  'acceptTerms',
] as const;
type Field = (typeof FIELDS)[number];

const FIELD_LABELS: Record<Field, string> = {
  firstName: 'Förnamn',
  lastName: 'Efternamn',
  email: 'E-post',
  city: 'Stad',
  instagram: 'Instagram',
  message: 'Meddelande',
  acceptTerms: 'Godkännande',
};

const form = byId('ambassador-form', HTMLFormElement);
const errorBox = byId('form-errors', HTMLDivElement);
const submitButton = byId('submit', HTMLButtonElement);
const done = byId('ambassador-done', HTMLDivElement);

const touched = new Set<Field>();
let submitting = false;

function isField(name: string): name is Field {
  return (FIELDS as readonly string[]).includes(name);
}

function formValues(): Record<string, unknown> {
  const data = new FormData(form);
  const text = (name: string): string => {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
  };
  return {
    firstName: text('firstName'),
    lastName: text('lastName'),
    email: text('email'),
    city: text('city'),
    instagram: text('instagram'),
    message: text('message'),
    acceptTerms: data.get('acceptTerms') === 'on',
    website: text('website'),
  };
}

function errorsNow(): Partial<Record<string, string>> {
  const result = validateAmbassadorInput(formValues());
  return result.ok ? {} : result.errors;
}

function showFieldError(field: Field, message: string | undefined): void {
  const errorEl = document.getElementById(`${field}-error`);
  if (errorEl !== null) {
    errorEl.textContent = message === undefined ? '' : t(message);
    errorEl.hidden = message === undefined;
  }
  const input = document.getElementById(field);
  if (input === null) return;
  if (message === undefined) input.removeAttribute('aria-invalid');
  else input.setAttribute('aria-invalid', 'true');
}

function showErrors(errors: Partial<Record<string, string>>, onlyTouched: boolean): void {
  for (const field of FIELDS) {
    if (!onlyTouched || touched.has(field)) showFieldError(field, errors[field]);
  }
}

function showErrorSummary(errors: Partial<Record<string, string>>, message: string): void {
  const items = FIELDS.flatMap((field) => {
    const error = errors[field];
    return error === undefined
      ? []
      : [h('li', {}, h('a', { href: `#${field}` }, `${t(FIELD_LABELS[field])}: ${t(error)}`))];
  });
  errorBox.replaceChildren(
    h('strong', {}, message),
    ...(items.length > 0 ? [h('ul', {}, ...items)] : []),
  );
  errorBox.hidden = false;
  errorBox.focus();
}

async function submit(): Promise<void> {
  if (submitting) return;
  for (const field of FIELDS) touched.add(field);
  const errors = errorsNow();
  if (Object.keys(errors).length > 0) {
    showErrors(errors, false);
    showErrorSummary(errors, t('Kontrollera de markerade fälten.'));
    return;
  }

  showErrors({}, false);
  errorBox.hidden = true;
  submitting = true;
  submitButton.disabled = true;
  submitButton.textContent = t('Skickar ansökan …');
  try {
    await apiPost('/api/ambassador', formValues(), OkResponseSchema);
    form.hidden = true;
    done.hidden = false;
    done.focus();
  } catch (error) {
    const fieldErrors = error instanceof ApiError ? error.fieldErrors : {};
    showErrors(fieldErrors, false);
    showErrorSummary(
      fieldErrors,
      error instanceof Error ? error.message : t('Något gick fel. Försök igen.'),
    );
    submitButton.disabled = false;
    submitButton.textContent = t('Skicka ansökan');
  } finally {
    submitting = false;
  }
}

function onFieldEvent(event: Event): void {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const name = target.getAttribute('name') ?? '';
  if (!isField(name)) return;
  if (event.type === 'focusout' || event.type === 'change') touched.add(name);
  showErrors(errorsNow(), true);
}

form.addEventListener('focusout', onFieldEvent);
form.addEventListener('change', onFieldEvent);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  void submit();
});
