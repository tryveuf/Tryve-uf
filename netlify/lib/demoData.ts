/**
 * Påhittade ordrar för demokontot (t.ex. för att visa systemet på UF-mässor).
 * Datan skapas i koden och har ingen koppling till databasen, så inga riktiga
 * kunduppgifter kan synas när man är inloggad som demo.
 */
import type { Order, OrderItem } from '../../src/shared/apiTypes.ts';
import { SHIPPING_FEE_SEK } from '../../src/shared/delivery.ts';
import type { OrderStatus } from '../../src/shared/orderStatus.ts';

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
const PRODUCTS = [
  { id: 'flare-tights-svart', name: 'Flare tights – Svart' },
  { id: 'flare-tights-vinrod', name: 'Flare tights – Vinröd' },
  { id: 'flare-tights-morkgron', name: 'Flare tights – Mörkgrön' },
] as const;
const PRICE = 379;
const SIZES = ['S Short', 'S Regular', 'M Short', 'M Regular', 'L Short', 'L Regular'] as const;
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

/** En typisk varukorg: oftast ett plagg, ibland två färger/storlekar eller fler av samma. */
function demoItems(random: () => number): OrderItem[] {
  const lines = random() < 0.25 ? 2 : 1;
  const picked = new Map<string, { product: (typeof PRODUCTS)[number]; size: string }>();
  while (picked.size < lines) {
    const product = pick(PRODUCTS, random);
    const size = pick(SIZES, random);
    picked.set(`${product.id} ${size}`, { product, size });
  }
  return [...picked.values()].map(({ product, size }) => {
    const quantity = random() < 0.2 ? 2 : 1;
    return {
      productId: product.id,
      productName: product.name,
      size,
      quantity,
      unitPriceSek: PRICE,
      lineTotalSek: PRICE * quantity,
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
