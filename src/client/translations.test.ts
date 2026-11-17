/**
 * Kontrollerar att alla svenska texter på sajten har en engelsk översättning.
 * Testet läser källkoden: uppmärkt HTML (data-i18n, data-i18n-attr,
 * data-i18n-html), alla t('…') i klientkoden och felmeddelanden från
 * valideringen och servern. Saknas något listas texten i felet.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { describe, expect, it } from 'vitest';

import { SURVEY_QUESTIONS } from '../shared/survey.ts';
import { normalizeKey } from './i18n.ts';
import { EN, EN_HTML } from './translations.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'admin', 'coverage', '.netlify']);

function walk(dir: string, extension: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return SKIP_DIRS.has(entry.name) ? [] : walk(path, extension);
    return entry.name.endsWith(extension) ? [path] : [];
  });
}

const decode = (text: string): string => normalizeKey(text.replaceAll('&amp;', '&'));

function htmlKeys(): { texts: Set<string>; blocks: Set<string> } {
  const texts = new Set<string>();
  const blocks = new Set<string>();
  for (const file of walk(ROOT, '.html')) {
    const html = readFileSync(file, 'utf8');
    for (const m of html.matchAll(/<(\w+)[^>]*\sdata-i18n(?:\s[^>]*)?>([^<]*)<\/\1>/gu)) {
      texts.add(decode(m[2] ?? ''));
    }
    for (const m of html.matchAll(/<[^>]*data-i18n-attr="([^"]*)"[^>]*>/gu)) {
      for (const attribute of (m[1] ?? '').split(/\s+/u)) {
        const value = new RegExp(`\\s${attribute}="([^"]*)"`, 'u').exec(m[0]);
        if (value?.[1] !== undefined) texts.add(decode(value[1]));
      }
    }
    for (const m of html.matchAll(/data-i18n-html="([^"]+)"/gu)) blocks.add(m[1] ?? '');
  }
  return { texts, blocks };
}

function codeKeys(): Set<string> {
  const keys = new Set<string>();
  for (const file of walk(join(ROOT, 'src', 'client'), '.ts')) {
    if (file.endsWith('.test.ts') || file.endsWith('i18n.ts') || file.includes('admin')) continue;
    const code = readFileSync(file, 'utf8');
    for (const m of code.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/gu))
      keys.add(normalizeKey(m[1] ?? ''));
  }
  return keys;
}

/** Felmeddelanden som kan visas för kunden (från valibot och HttpError). */
function messageKeys(): Map<string, string> {
  const files = [
    'src/shared/orderInput.ts',
    'src/shared/ambassadorInput.ts',
    'src/shared/survey.ts',
    'src/shared/orderStatus.ts',
    'netlify/lib/orders.ts',
    'netlify/lib/http.ts',
    'netlify/lib/rateLimit.ts',
    'netlify/functions/orders.ts',
    'netlify/functions/ambassador.ts',
    'netlify/functions/survey.ts',
    'netlify/functions/orderStatus.ts',
    'netlify/functions/swishStart.ts',
  ];
  const keys = new Map<string, string>();
  for (const file of files) {
    const code = readFileSync(join(ROOT, file), 'utf8');
    for (const m of code.matchAll(/'((?:[^'\\]|\\.)*)'/gu)) {
      const text = m[1] ?? '';
      const isMessage =
        /^[A-ZÅÄÖ]/u.test(text) &&
        /[a-zåäö]{2,}/u.test(text) &&
        (/[.!?]$/u.test(text) || file.endsWith('orderStatus.ts'));
      if (isMessage) keys.set(normalizeKey(text), file);
    }
  }
  return keys;
}

describe('översättningar', () => {
  it('alla uppmärkta texter i HTML har engelska', () => {
    const missing = [...htmlKeys().texts].filter((key) => EN[key] === undefined);
    expect(missing).toEqual([]);
  });

  it('alla stycken med data-i18n-html har engelska', () => {
    const missing = [...htmlKeys().blocks].filter((key) => EN_HTML[key] === undefined);
    expect(missing).toEqual([]);
  });

  it('alla t(…) i klientkoden har engelska', () => {
    const missing = [...codeKeys()].filter((key) => EN[key] === undefined);
    expect(missing).toEqual([]);
  });

  it('felmeddelanden från validering och server har engelska', () => {
    const missing = [...messageKeys()]
      .filter(([key]) => EN[key] === undefined)
      .map(([key, file]) => `${relative(ROOT, join(ROOT, file))}: ${key}`);
    expect(missing).toEqual([]);
  });

  it('marknadsanalysens frågor och svarsalternativ har engelska', () => {
    const texts = SURVEY_QUESTIONS.flatMap((q): string[] => {
      if (q.type === 'scale') return [q.label, q.low, q.high];
      if (q.type === 'text') return [q.label];
      const options = q.options.map((o) => o.label);
      return q.type === 'multi' ? [q.label, q.hint, ...options] : [q.label, ...options];
    });
    const missing = texts.filter((text) => EN[text] === undefined);
    expect(missing).toEqual([]);
  });

  it('engelskan har samma platshållare som svenskan', () => {
    const placeholders = (text: string): string[] =>
      [...text.matchAll(/\{\w+\}/gu)].map(String).sort();
    const wrong = Object.entries(EN).filter(
      ([swedish, english]) => placeholders(swedish).join() !== placeholders(english).join(),
    );
    expect(wrong).toEqual([]);
  });
});
