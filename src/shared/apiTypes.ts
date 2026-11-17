/**
 * Formen på data som skickas mellan webbläsaren och våra Netlify Functions.
 * Scheman (valibot) används för att kontrollera svaren när de tas emot, så att
 * typerna i koden alltid stämmer med verkligheten.
 */
import * as v from 'valibot';

import { ORDER_STATUSES, SELECTABLE_STATUSES } from './orderStatus.ts';

export const StatusSchema = v.picklist(ORDER_STATUSES);
/** Statusar som admin får sätta (se SELECTABLE_STATUSES). */
export const SelectableStatusSchema = v.picklist(SELECTABLE_STATUSES);

/** En rad i en order: en produkt i en viss storlek. */
export const OrderItemSchema = v.object({
  productId: v.string(),
  productName: v.string(),
  size: v.string(),
  quantity: v.number(),
  unitPriceSek: v.number(),
  lineTotalSek: v.number(),
});
export type OrderItem = v.InferOutput<typeof OrderItemSchema>;

export const OrderSchema = v.object({
  orderNumber: v.string(),
  createdAt: v.string(),
  status: StatusSchema,
  name: v.string(),
  email: v.string(),
  street: v.string(),
  postalCode: v.string(),
  city: v.string(),
  phone: v.nullable(v.string()),
  comment: v.nullable(v.string()),
  shippingSek: v.number(),
  /** PostNords kollinummer (hemleverans), eller null. */
  trackingNumber: v.nullable(v.string()),
  items: v.array(OrderItemSchema),
  totalSek: v.number(),
  source: v.string(),
  paidAt: v.nullable(v.string()),
  shippedAt: v.nullable(v.string()),
});
export type Order = v.InferOutput<typeof OrderSchema>;

/** Antal varor totalt i en order. */
export function itemCount(order: { items: readonly { quantity: number }[] }): number {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}

export const ProductSizeSchema = v.object({
  size: v.string(),
  available: v.boolean(),
  fewLeft: v.boolean(),
});

export const ProductSchema = v.object({
  id: v.string(),
  name: v.string(),
  description: v.string(),
  priceSek: v.number(),
  /** Huvudbilden. */
  image: v.string(),
  /** Alla bilder i ordning: huvudbilden först. */
  images: v.array(v.string()),
  featured: v.boolean(),
  /** Vad varianterna kallas, t.ex. "Storlek". */
  variantLabel: v.string(),
  sizes: v.array(ProductSizeSchema),
});
export type Product = v.InferOutput<typeof ProductSchema>;

export const ProductsResponseSchema = v.object({ products: v.array(ProductSchema) });
export type ProductsResponse = v.InferOutput<typeof ProductsResponseSchema>;

export const CreateOrderResponseSchema = v.object({ orderNumber: v.string(), token: v.string() });
export type CreateOrderResponse = v.InferOutput<typeof CreateOrderResponseSchema>;

export const PaymentModeSchema = v.picklist(['manual', 'commerce']);
export type PaymentMode = v.InferOutput<typeof PaymentModeSchema>;

/** Det kunden ser på orderbekräftelsen. */
export const PublicOrderSchema = v.object({
  orderNumber: v.string(),
  createdAt: v.string(),
  status: StatusSchema,
  name: v.string(),
  email: v.string(),
  street: v.string(),
  postalCode: v.string(),
  city: v.string(),
  shippingSek: v.number(),
  /** PostNords kollinummer (hemleverans), eller null. */
  trackingNumber: v.nullable(v.string()),
  items: v.array(OrderItemSchema),
  totalSek: v.number(),
  paymentMode: PaymentModeSchema,
  /** False när Swish inte är inställt än (SWISH_PAYEE saknas). Då är betalknappen inaktiv. */
  swishEnabled: v.boolean(),
  /** Läge A: färdig Swish-länk och QR-data, så att knappen kan öppna Swish direkt. Null annars. */
  swish: v.nullable(
    v.object({ payee: v.string(), message: v.string(), appUrl: v.string(), qrData: v.string() }),
  ),
});
export type PublicOrder = v.InferOutput<typeof PublicOrderSchema>;

export const DeviceSchema = v.picklist(['mobile', 'desktop']);
export type Device = v.InferOutput<typeof DeviceSchema>;

/** Svar när kunden klickar på "Betala med Swish". */
export const SwishStartSchema = v.variant('mode', [
  // Läge A: förifylld betalning till vårt Swish Företag-nummer.
  v.object({
    mode: v.literal('manual'),
    payee: v.string(),
    amountSek: v.number(),
    message: v.string(),
    appUrl: v.string(),
    qrData: v.string(),
  }),
  // Läge B: betalförfrågan via Swish Handel-API:t.
  v.object({
    mode: v.literal('commerce'),
    appUrl: v.string(),
    qrImage: v.nullable(v.string()),
  }),
]);
export type SwishStart = v.InferOutput<typeof SwishStartSchema>;

export const RoleSchema = v.picklist(['admin', 'demo']);
export type Role = v.InferOutput<typeof RoleSchema>;

export const SessionResponseSchema = v.object({ role: RoleSchema });
export const OkResponseSchema = v.object({ ok: v.boolean() });
export const AdminOrdersResponseSchema = v.object({
  role: RoleSchema,
  orders: v.array(OrderSchema),
});
export type AdminOrdersResponse = v.InferOutput<typeof AdminOrdersResponseSchema>;

/** Ett röster i färgomröstningen, som admin får det. E-posten är null när den rensats. */
export const SurveyResponseSchema = v.object({
  createdAt: v.string(),
  email: v.nullable(v.string()),
  answers: v.record(v.string(), v.union([v.string(), v.array(v.string())])),
});
export const AdminSurveyResponseSchema = v.object({
  role: RoleSchema,
  responses: v.array(SurveyResponseSchema),
});
export type AdminSurveyResponse = v.InferOutput<typeof AdminSurveyResponseSchema>;
export const StatusUpdateResponseSchema = v.object({ order: OrderSchema });
/** Svar när en order tagits bort: hur många senare ordrar som fick nytt nummer. */
export const DeleteOrderResponseSchema = v.object({
  deleted: v.string(),
  renumbered: v.number(),
});
export type DeleteOrderResponse = v.InferOutput<typeof DeleteOrderResponseSchema>;

export const ApiErrorSchema = v.object({
  error: v.string(),
  fieldErrors: v.optional(v.record(v.string(), v.string())),
});
