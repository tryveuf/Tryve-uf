/** Vilka mejl som skickas när något händer med en order. */
import type { Order } from '../../src/shared/apiTypes.ts';
import type { OrderStatus } from '../../src/shared/orderStatus.ts';
import { sendEmail, shopEmail } from './email.ts';
import {
  orderConfirmationEmail,
  type PaymentInfo,
  type ProductImages,
  paidEmail,
  shippedEmail,
  shopNotificationEmail,
} from './emailTemplates.ts';
import { listProducts } from './orders.ts';
import { paymentMode, swishPayeeOrNull } from './swish/provider.ts';

/**
 * Produktbilderna till mejlen (produkt-id → bild). Går det inte att hämta dem
 * skickas mejlet ändå, bara utan bilder.
 */
async function productImages(): Promise<ProductImages> {
  try {
    const products = await listProducts();
    return Object.fromEntries(products.map((p) => [p.id, p.image]));
  } catch {
    return {};
  }
}

function paymentInfo(): PaymentInfo {
  if (paymentMode() === 'commerce') return { mode: 'commerce' };
  const payee = swishPayeeOrNull();
  return payee === null ? { mode: 'not-ready' } : { mode: 'manual', payee };
}

/** Ny order: bekräftelse till kunden och notis till Tryve. */
export async function notifyOrderCreated(order: Order, orderUrl: string): Promise<void> {
  const shop = shopEmail();
  const images = await productImages();
  await Promise.all([
    sendEmail(orderConfirmationEmail(order, orderUrl, paymentInfo(), images)),
    shop === undefined ? Promise.resolve() : sendEmail(shopNotificationEmail(order, shop)),
  ]);
}

/** Statusändring: mejl till kunden när ordern blir betald eller skickad. */
export async function notifyStatusChange(order: Order, previous: OrderStatus): Promise<void> {
  if (order.status === previous) return;
  if (order.status === 'betald' && previous === 'vantar_betalning') {
    await sendEmail(paidEmail(order, await productImages()));
  } else if (order.status === 'skickad') {
    await sendEmail(shippedEmail(order));
  }
}
