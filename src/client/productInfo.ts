/**
 * Extra innehåll på produktsidorna (/produkt/?id=…): fakta i punktform och
 * storleksguide. Namn, pris, beskrivning, bilder och lager kommer från databasen
 * (Supabase → products). Det här är texter som sällan ändras – redigera dem här.
 * Nyckeln är produktens id i databasen.
 */

export type SizeGuide = {
  note: string;
  /** Måtttabell, t.ex. kolumner ['Storlek', 'Bröstvidd (cm)'] och en rad per storlek. */
  table?: {
    columns: readonly string[];
    rows: readonly (readonly string[])[];
  };
};

export type ProductInfo = {
  facts: readonly string[];
  sizeGuide?: SizeGuide;
};

/**
 * Lägg till fakta och storleksguide här när produkten har riktiga uppgifter, t.ex.
 *
 *   'flare-tights': {
 *     facts: ['Material: …', 'Tvätt: …'],
 *     sizeGuide: { note: 'Plaggets mått i centimeter.', table: { columns: […], rows: [[…]] } },
 *   },
 */
const INFO: Readonly<Record<string, ProductInfo>> = {};

export function productInfo(productId: string): ProductInfo {
  return INFO[productId] ?? { facts: [] };
}
