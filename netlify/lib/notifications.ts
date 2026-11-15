/** Vilka mejl som skickas när något händer med en order. */
import type { Order } from '../../src/shared/apiTypes.ts';
import type { OrderStatus } from '../../src/shared/orderStatus.ts';
import { sendEmail, shopEmail } from './email.ts';
import {
  orderConfirmationEmail,
  paidEmail,
  shippedEmail,
  shopNotificationEmail,
} from './emailTemplates.ts';
import { paymentMode, swishPayeeOrNull } from './swish/provider.ts';

/** Ny order: bekräftelse till kunden och notis till Tryve. */
export async function notifyOrderCreated(order: Order, orderUrl: string): Promise<void> {
  const payee = paymentMode() === 'manual' ? swishPayeeOrNull() : null;
  const manual = payee === null ? null : { payee };
  const shop = shopEmail();
  await Promise.all([
    sendEmail(orderConfirmationEmail(order, orderUrl, manual)),
    shop === undefined ? Promise.resolve() : sendEmail(shopNotificationEmail(order, shop)),
  ]);
}

/** Statusändring: mejl till kunden när ordern blir betald eller skickad. */
export async function notifyStatusChange(order: Order, previous: OrderStatus): Promise<void> {
  if (order.status === previous) return;
  if (order.status === 'betald' && previous === 'vantar_betalning') {
    await sendEmail(paidEmail(order));
  } else if (order.status === 'skickad') {
    await sendEmail(shippedEmail(order));
  }
}
