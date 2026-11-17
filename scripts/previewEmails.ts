/**
 * Förhandsvisar mejlen i webbläsaren, utan att skicka något.
 *
 *   pnpm run preview-emails
 *
 * Skriptet bygger mejlen med en påhittad order och sparar dem som HTML i mappen
 * mejl-forhandsvisning/ (som inte läggs på GitHub). Kör sedan `pnpm run dev:frontend`
 * och öppna http://localhost:5173/mejl-forhandsvisning/orderbekraftelse.html.
 * Bilderna hämtas från SITE_URL, som här pekar på den lokala sajten.
 */
import { mkdirSync, writeFileSync } from 'node:fs';

import {
  orderConfirmationEmail,
  paidEmail,
  type ProductImages,
} from '../netlify/lib/emailTemplates.ts';
import type { Order } from '../src/shared/apiTypes.ts';
import { SHIPPING_FEE_SEK } from '../src/shared/delivery.ts';

process.env['SITE_URL'] ??= 'http://localhost:5173';

const images: ProductImages = { 'flare-tights': '/bilder/flare-tights/svart-sida.jpg' };
const order: Order = {
  orderNumber: 'TU-2026-0001',
  createdAt: new Date().toISOString(),
  status: 'vantar_betalning',
  name: 'Alva Exempelsson',
  email: 'alva@example.com',
  street: 'Exempelgatan 1',
  postalCode: '12345',
  city: 'Exempelstad',
  phone: null,
  comment: null,
  shippingSek: SHIPPING_FEE_SEK,
  trackingNumber: null,
  items: [
    {
      productId: 'flare-tights',
      productName: 'Flare tights',
      size: 'S',
      quantity: 1,
      unitPriceSek: 450,
      lineTotalSek: 450,
    },
    {
      productId: 'flare-tights',
      productName: 'Flare tights',
      size: 'M',
      quantity: 2,
      unitPriceSek: 450,
      lineTotalSek: 900,
    },
  ],
  totalSek: 1350 + SHIPPING_FEE_SEK,
  source: 'webb',
  paidAt: null,
  shippedAt: null,
};
const orderUrl = `${process.env['SITE_URL']}/order/?nr=${order.orderNumber}&t=demo`;

const folder = new URL('../mejl-forhandsvisning/', import.meta.url);
mkdirSync(folder, { recursive: true });
const emails = {
  // Som nu: Swish-numret är inte inlagt än.
  'orderbekraftelse.html': orderConfirmationEmail(order, orderUrl, { mode: 'not-ready' }, images),
  // När SWISH_PAYEE finns.
  'orderbekraftelse-med-swish.html': orderConfirmationEmail(
    order,
    orderUrl,
    { mode: 'manual', payee: '1231234567' },
    images,
  ),
  'betalning-mottagen.html': paidEmail({ ...order, status: 'betald' }, images),
};
for (const [file, email] of Object.entries(emails)) {
  writeFileSync(new URL(file, folder), email.html);
  console.log(`${file}  (ämne: ${email.subject})`);
}
