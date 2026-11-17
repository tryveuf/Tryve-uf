/**
 * Språk: svenska (standard) och engelska.
 *
 * Så fungerar det:
 *  - Sidorna är skrivna på svenska. Svenskan är alltså både "originalet" och
 *    nyckeln i ordlistan (src/client/translations.ts).
 *  - Statisk text i HTML märks med data-i18n (elementets text översätts),
 *    data-i18n-html="nyckel" (ett helt stycke med länkar och fetstil byts ut) och
 *    data-i18n-attr="placeholder aria-label" (attributen översätts).
 *  - Text som skapas i TypeScript skrivs som t('Svensk text') eller
 *    t('Tillagd: {name}', { name }) med platshållare inom klammerparenteser.
 *  - Valet sparas i localStorage. Byte av språk laddar om sidan, så att även
 *    text som ritats av TypeScript kommer på rätt språk.
 *
 * Saknas en översättning visas svenskan. Testet i translations.test.ts larmar
 * om någon text på sajten saknar engelsk översättning.
 */
import { EN, EN_HTML } from './translations.ts';

export type Lang = 'sv' | 'en';

const STORAGE_KEY = 'tryve-sprak';

let lang: Lang = readLang();

function readLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'sv';
  } catch {
    // Privat läge kan blockera localStorage – då blir det svenska.
    return 'sv';
  }
}

export function currentLang(): Lang {
  return lang;
}

/** Sparar språket och laddar om sidan. */
export function setLang(next: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Inte sparat: språket gäller bara tills sidan laddas om.
  }
  lang = next;
  window.location.reload();
}

/** Gör om radbrytningar och dubbla mellanslag till ett mellanslag, som i HTML. */
export function normalizeKey(text: string): string {
  return text.replace(/\s+/gu, ' ').trim();
}

/**
 * Översätter en svensk text. {namn} byts mot värden i `values`, efter
 * översättningen, så att engelskan kan ha orden i en annan ordning.
 */
export function t(swedish: string, values: Readonly<Record<string, string | number>> = {}): string {
  const english = lang === 'en' ? EN[normalizeKey(swedish)] : undefined;
  // Mellanslag före och efter (t.ex. ' och rikta kameran …') behålls.
  const text =
    english === undefined
      ? swedish
      : `${/^\s*/u.exec(swedish)?.[0] ?? ''}${english}${/\s*$/u.exec(swedish)?.[0] ?? ''}`;
  return text.replace(/\{(\w+)\}/gu, (match: string, name: string) => {
    const value = values[name];
    return value === undefined ? match : String(value);
  });
}

/** Översätter all uppmärkt statisk text på sidan. Körs bara på engelska. */
export function translatePage(root: ParentNode = document): void {
  if (lang !== 'en') return;
  document.documentElement.lang = 'en-US';

  for (const element of root.querySelectorAll<HTMLElement>('[data-i18n]')) {
    const key = normalizeKey(element.textContent);
    const english = EN[key];
    if (english !== undefined) element.textContent = english;
  }

  // Hela stycken med länkar och fetstil. Innehållet kommer bara från vår egen
  // ordlista, aldrig från besökare, så det är säkert att sätta som HTML.
  for (const element of root.querySelectorAll<HTMLElement>('[data-i18n-html]')) {
    const english = EN_HTML[element.dataset['i18nHtml'] ?? ''];
    if (english !== undefined) element.innerHTML = english;
  }

  for (const element of root.querySelectorAll<HTMLElement>('[data-i18n-attr]')) {
    for (const attribute of (element.dataset['i18nAttr'] ?? '').split(/\s+/u)) {
      const value = element.getAttribute(attribute);
      if (attribute === '' || value === null) continue;
      const english = EN[normalizeKey(value)];
      if (english !== undefined) element.setAttribute(attribute, english);
    }
  }
}

/** Knappen EN/SV i sidhuvudet visar det språk man byter till. */
export function setupLanguageToggle(): void {
  const button = document.getElementById('lang-toggle');
  if (button === null) return;
  const other: Lang = lang === 'sv' ? 'en' : 'sv';
  button.textContent = other.toUpperCase();
  button.setAttribute('lang', other);
  button.setAttribute('aria-label', other === 'en' ? 'Switch to English' : 'Byt till svenska');
  button.addEventListener('click', () => {
    setLang(other);
  });
}
