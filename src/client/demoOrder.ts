/**
 * En påhittad order för lokal demo av tacksidan (/order/), när Netlify och
 * Supabase inte körs. Används bara i utvecklingsläge (import.meta.env.DEV) och
 * tas bort av Vite när den riktiga sajten byggs.
 *
 * Välj status med ?status=…, t.ex. /order/?status=vantar_betalning eller
 * /order/?status=skickad. Utan parameter visas en betald order.
 */
import * as v from 'valibot';

import type { PublicOrder } from '../shared/apiTypes.ts';
import { SHIPPING_FEE_SEK } from '../shared/delivery.ts';
import { ORDER_STATUSES, type OrderStatus } from '../shared/orderStatus.ts';

const StatusParam = v.picklist(ORDER_STATUSES);

export function demoOrder(statusParam: string | null): PublicOrder {
  const parsed = v.safeParse(StatusParam, statusParam);
  const status: OrderStatus = parsed.success ? parsed.output : 'betald';
  const items = [
    {
      productId: 'flare-tights-vinrod',
      productName: 'Flare tights – Vinröd',
      size: 'M Regular',
      quantity: 1,
      unitPriceSek: 379,
      lineTotalSek: 379,
    },
  ];
  return {
    orderNumber: 'TU-2026-0001',
    createdAt: new Date().toISOString(),
    status,
    name: 'Alva Exempelsson',
    email: 'alva@example.com',
    street: 'Exempelgatan 1',
    postalCode: '12345',
    city: 'Exempelstad',
    shippingSek: SHIPPING_FEE_SEK,
    trackingNumber: status === 'skickad' || status === 'levererad' ? '00123456781001' : null,
    items,
    totalSek: 379 + SHIPPING_FEE_SEK,
    paymentMode: 'manual',
    // Som den riktiga sajten innan Swish-numret är inlagt: betalknappen är inaktiv.
    swishEnabled: false,
    swish: null,
  };
}
