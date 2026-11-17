/**
 * Påhittade ordrar för demokontot (t.ex. för att visa systemet på UF-mässor).
 * Datan skapas i koden och har ingen koppling till databasen, så inga riktiga
 * kunduppgifter kan synas när man är inloggad som demo.
 */
import type { Order, OrderItem } from '../../src/shared/apiTypes.ts';
import { SHIPPING_FEE_SEK } from '../../src/shared/delivery.ts';
import type { OrderStatus } from '../../src/shared/orderStatus.ts';
import { SURVEY_QUESTIONS, type SurveyResponse } from '../../src/shared/survey.ts';

const FIRST_NAMES = [
  'Alva',
  'Elsa',
  'Maja',
  'Wilma',
  'Ebba',
  'Liam',
  'Noah',
  'Hugo',
  'Elias',
  'Oscar',
  'Saga',
  'Lucas',
  'Vera',
  'Alvin',
  'Nora',
];
const LAST_NAMES = ['Exempelsson', 'Testberg', 'Demoström', 'Påhittad', 'Provlund', 'Låtsasdal'];
const CITIES = ['Exempelstad', 'Teststad', 'Demoby'];
const SOURCES = ['webb', 'webb', 'webb', 'qr', 'qr-butik', 'qr-massa'];
const PRODUCT = { id: 'flare-tights', name: 'Flare tights', price: 450 } as const;
const SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const;
const STATUSES: readonly OrderStatus[] = [
  'vantar_betalning',
  'betald',
  'betald',
  'betald',
  'skickad',
  'skickad',
  'skickad',
  'avbruten',
];

/** Enkel slumpgenerator med frö, så att demodatan blir likadan varje gång. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(items: readonly T[], random: () => number): T {
  const item = items[Math.floor(random() * items.length)];
  if (item === undefined) throw new Error('Tom lista');
  return item;
}

/** En typisk varukorg: oftast ett plagg, ibland två storlekar eller fler av samma. */
function demoItems(random: () => number): OrderItem[] {
  const lines = random() < 0.25 ? 2 : 1;
  const sizes = new Set<string>();
  while (sizes.size < lines) sizes.add(pick(SIZES, random));
  return [...sizes].map((size) => {
    const quantity = random() < 0.2 ? 2 : 1;
    return {
      productId: PRODUCT.id,
      productName: PRODUCT.name,
      size,
      quantity,
      unitPriceSek: PRODUCT.price,
      lineTotalSek: PRODUCT.price * quantity,
    };
  });
}

export function demoOrders(count = 48): Order[] {
  const random = seededRandom(2026);
  const start = Date.UTC(2026, 3, 1); // 1 april
  const orders: Order[] = [];
  for (let i = 1; i <= count; i++) {
    const first = pick(FIRST_NAMES, random);
    const last = pick(LAST_NAMES, random);
    const items = demoItems(random);
    const status = pick(STATUSES, random);
    const createdAt = new Date(
      start + i * 26 * 60 * 60 * 1000 + Math.floor(random() * 3_600_000),
    ).toISOString();
    const paid = status !== 'vantar_betalning' && status !== 'avbruten';
    const shippingSek = SHIPPING_FEE_SEK;
    orders.push({
      orderNumber: `TU-2026-${String(i).padStart(4, '0')}`,
      createdAt,
      status,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last
        .toLowerCase()
        .replace(/[åä]/gu, 'a')
        .replace(/ö/gu, 'o')}@example.com`,
      street: `Exempelgatan ${String(1 + Math.floor(random() * 80))}`,
      postalCode: `1${String(Math.floor(random() * 9000) + 1000)}`,
      city: pick(CITIES, random),
      phone: random() < 0.5 ? null : `070000${String(Math.floor(random() * 9000) + 1000)}`,
      comment: random() < 0.15 ? 'Demo: detta är en påhittad kommentar.' : null,
      shippingSek,
      trackingNumber:
        status === 'skickad' || status === 'levererad' ? `0012345678${String(1000 + i)}` : null,
      items,
      totalSek: items.reduce((sum, item) => sum + item.lineTotalSek, 0) + shippingSek,
      source: pick(SOURCES, random),
      paidAt: paid ? createdAt : null,
      shippedAt: status === 'skickad' || status === 'levererad' ? createdAt : null,
    });
  }
  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Påhittade röster i färgomröstningen för demokontot. Svaren slumpas med frö, så
 * att statistiken blir likadan varje gång, och vissa alternativ är vanligare än
 * andra så att diagrammen ser rimliga ut.
 */
const DEMO_TEXTS = [
  'Fickor som håller mobilen när jag springer.',
  'Tights som inte blir genomskinliga när man böjer sig.',
  'Fler färger än svart.',
  'Hög midja som inte rullar ner.',
  'Längre benlängd för långa personer.',
];

export function demoSurveyResponses(count = 64): SurveyResponse[] {
  const random = seededRandom(1117);
  /** Väljer ett alternativ där de första är vanligast. */
  const weighted = <T>(items: readonly T[]): T => {
    const index = Math.min(items.length - 1, Math.floor(random() ** 1.6 * items.length));
    const item = items[index];
    if (item === undefined) throw new Error('Tom lista');
    return item;
  };
  const start = Date.UTC(2026, 9, 20); // 20 oktober
  const responses: SurveyResponse[] = [];
  for (let i = 0; i < count; i++) {
    const answers: Record<string, string | string[]> = {};
    for (const q of SURVEY_QUESTIONS) {
      const values: readonly string[] =
        q.type === 'scale'
          ? ['4', '5', '3', '2', '1']
          : q.type === 'text'
            ? []
            : q.options.map((o) => o.value);
      if (q.type === 'text') {
        answers[q.id] = random() < 0.3 ? pick(DEMO_TEXTS, random) : '';
      } else if (q.type === 'multi') {
        const picked = new Set<string>();
        const wanted = 1 + Math.floor(random() * q.max);
        while (picked.size < wanted) picked.add(weighted(values));
        answers[q.id] = [...picked];
      } else {
        answers[q.id] = weighted(values);
      }
    }
    responses.push({
      createdAt: new Date(start + i * 9 * 60 * 60 * 1000).toISOString(),
      email: `svar${String(i + 1)}@example.com`,
      answers,
    });
  }
  return responses.reverse();
}
