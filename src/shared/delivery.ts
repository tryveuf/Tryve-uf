/**
 * Leverans: alla beställningar skickas hem med PostNord, och en fast
 * fraktkostnad tillkommer.
 *
 * Fraktpriset finns även i create_order i supabase/schema.sql (det riktiga
 * priset). Ändra på båda ställena.
 */
import { type OrderStatus, STATUS_LABELS } from './orderStatus.ts';

/** Fraktkostnad i kronor. */
export const SHIPPING_FEE_SEK = 49;

/** "Gratis" eller t.ex. "49 kr". */
export function shippingLabel(shippingSek: number): string {
  return shippingSek === 0 ? 'Gratis' : `${String(shippingSek)} kr`;
}

/** Statusnamnet som visas för kunden och i admin. */
export function statusLabel(status: OrderStatus): string {
  return STATUS_LABELS[status];
}

/** Länk till PostNords spårning för ett kollinummer. */
export function trackingUrl(trackingNumber: string): string {
  return `https://tracking.postnord.com/se/?id=${encodeURIComponent(trackingNumber)}`;
}
