/**
 * Fliken "Färgomröstning": samlad statistik över svaren från /fargomrostning/.
 * Svaren hämtas från /api/admin/survey och räknas ihop med summarizeSurvey
 * (src/shared/survey.ts), samma kod som har frågorna.
 */
import { AdminSurveyResponseSchema } from '../../shared/apiTypes.ts';
import { toCsv } from '../../shared/csv.ts';
import { formatDateTime } from '../../shared/format.ts';
import {
  type QuestionSummary,
  SURVEY_QUESTIONS,
  type SurveyResponse,
  summarizeSurvey,
} from '../../shared/survey.ts';
import { ApiError, apiGet } from '../api.ts';
import { byId, downloadBlob, h } from '../dom.ts';

const root = byId('survey-root', HTMLDivElement);
const errorBox = byId('survey-error', HTMLParagraphElement);

let responses: SurveyResponse[] = [];

function percent(share: number): string {
  return `${String(Math.round(share * 100))} %`;
}

function stat(label: string, value: string, note?: string): HTMLElement {
  return h(
    'div',
    { class: 'stat' },
    h('p', { class: 'stat-label' }, label),
    h('p', { class: 'stat-value' }, value),
    note === undefined ? null : h('p', { class: 'muted small' }, note),
  );
}

/** Nyckeltal: det vanligaste svaret på en fråga och dess andel, t.ex. "Vinröd, 42 %". */
function topStat(questions: readonly QuestionSummary[], id: string, label: string): HTMLElement {
  const q = questions.find((x) => x.id === id);
  if (q === undefined || q.type === 'text' || q.answered === 0) return stat(label, '–');
  const top = q.options.reduce((best, o) => (o.count > best.count ? o : best));
  return stat(label, top.label, `${percent(top.share)} av svaren`);
}

/** En fråga med flervals- eller skalsvar: tabell med antal, stapel och andel. */
function choiceTable(q: Exclude<QuestionSummary, { type: 'text' }>, number: number): HTMLElement {
  const max = Math.max(1, ...q.options.map((o) => o.count));
  const rows = q.options.map((o) => {
    const bar = h('span', { class: 'bar' });
    bar.style.setProperty('--share', `${String(Math.round((o.count / max) * 100))}%`);
    return h(
      'tr',
      {},
      h('th', { scope: 'row' }, o.label),
      h('td', { class: 'number' }, String(o.count)),
      h('td', { class: 'bar-cell' }, bar),
      h('td', { class: 'number' }, percent(o.share)),
    );
  });
  const notes = [
    `${String(q.answered)} har svarat`,
    q.type === 'multi' ? 'flera val per person, så summan kan bli över 100 %' : null,
    q.average === null ? null : `snitt ${q.average.toFixed(1).replace('.', ',')} av 5`,
  ].filter((n) => n !== null);
  return h(
    'section',
    { class: 'summary-table' },
    h('h3', {}, `${String(number)}. ${q.label}`),
    h('p', { class: 'muted small' }, notes.join(' · ')),
    h(
      'div',
      { class: 'table-scroll' },
      h(
        'table',
        { class: 'data-table' },
        h(
          'thead',
          {},
          h(
            'tr',
            {},
            h('th', { scope: 'col' }, 'Svar'),
            h('th', { scope: 'col', class: 'number' }, 'Antal'),
            h('th', { scope: 'col' }, h('span', { class: 'visually-hidden' }, 'Stapel')),
            h('th', { scope: 'col', class: 'number' }, 'Andel'),
          ),
        ),
        h('tbody', {}, ...rows),
      ),
    ),
  );
}

/** Fritextfrågan: alla svar i en lista. */
function textList(q: Extract<QuestionSummary, { type: 'text' }>, number: number): HTMLElement {
  return h(
    'section',
    { class: 'summary-table survey-texts' },
    h('h3', {}, `${String(number)}. ${q.label}`),
    h('p', { class: 'muted small' }, `${String(q.answered)} har skrivit något (frågan är valfri)`),
    q.texts.length === 0
      ? h('p', { class: 'muted' }, 'Inga svar än.')
      : h('ul', {}, ...q.texts.map((text) => h('li', {}, text))),
  );
}

function render(): void {
  const s = summarizeSurvey(responses);
  root.replaceChildren(
    h(
      'div',
      { class: 'stats' },
      stat('Antal svar', String(s.total)),
      stat('Senaste svar', s.latest === null ? '–' : formatDateTime(s.latest)),
      topStat(s.questions, 'color', 'Populäraste färg'),
      topStat(s.questions, 'size', 'Vanligaste storlek'),
    ),
    s.total === 0
      ? h('p', { class: 'notice' }, 'Inga svar än. Dela länken tryve.se/fargomrostning.')
      : h(
          'div',
          { class: 'summary-grid' },
          ...s.questions.map((q, i) =>
            q.type === 'text' ? textList(q, i + 1) : choiceTable(q, i + 1),
          ),
        ),
  );
}

/** Alla svar som CSV, en rad per person, med svarstexten i stället för koden. */
function exportCsv(): void {
  const header = ['Datum', 'E-post', ...SURVEY_QUESTIONS.map((q) => q.label)];
  const label = (questionId: string, value: string): string => {
    const q = SURVEY_QUESTIONS.find((x) => x.id === questionId);
    if (q === undefined || q.type === 'text' || q.type === 'scale') return value;
    const options: readonly { value: string; label: string }[] = q.options;
    return options.find((o) => o.value === value)?.label ?? value;
  };
  const rows = responses.map((r) => [
    formatDateTime(r.createdAt),
    r.email ?? '',
    ...SURVEY_QUESTIONS.map((q) => {
      const answer = r.answers[q.id] ?? '';
      const list = typeof answer === 'string' ? [answer] : answer;
      return list.map((value) => label(q.id, value)).join(', ');
    }),
  ]);
  const date = new Date().toISOString().slice(0, 10);
  downloadBlob(
    new Blob([toCsv([header, ...rows])], { type: 'text/csv;charset=utf-8' }),
    `tryve-fargomrostning-${date}.csv`,
  );
}

/** Hämtar svaren. Lokal demo utan Netlify (vite) får påhittade svar. */
export async function loadSurvey(): Promise<void> {
  errorBox.hidden = true;
  try {
    responses = (await apiGet('/api/admin/survey', AdminSurveyResponseSchema)).responses;
  } catch (error) {
    if (import.meta.env.DEV && !(error instanceof ApiError && error.status === 401)) {
      const { demoSurveyResponses } = await import('../../../netlify/lib/demoData.ts');
      responses = demoSurveyResponses();
    } else {
      errorBox.textContent = error instanceof Error ? error.message : 'Kunde inte hämta svaren.';
      errorBox.hidden = false;
      return;
    }
  }
  render();
}

export function initSurveyView(): void {
  byId('survey-csv', HTMLButtonElement).addEventListener('click', exportCsv);
}
