/**
 * Extra innehåll på produktsidorna (/produkt/?id=…) och produktkorten: färg,
 * märke, fakta i punktform, passform och storleksguide. Namn, pris, beskrivning,
 * bilder och lager kommer från databasen (Supabase → products). Det här är texter
 * som sällan ändras – redigera dem här. Nyckeln är produktens id i databasen.
 *
 * Texterna är svenska och översätts via src/client/translations.ts.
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
  /** Färgen, visas under namnet på kortet och ovanför rubriken, t.ex. "Svart". */
  color?: string;
  /** Litet märke på bilden, t.ex. "Nyhet". */
  badge?: string;
  facts: readonly string[];
  /** Råd om passform, t.ex. om plagget är normalt i storleken. */
  fitNote?: string;
  sizeGuide?: SizeGuide;
};

/**
 * Lägg till material, tvättråd och storleksguide här när ni har riktiga uppgifter, t.ex.
 *
 *   facts: ['Material: …', 'Tvätt: …'],
 *   sizeGuide: { note: 'Plaggets mått i centimeter.', table: { columns: […], rows: [[…]] } },
 */
const INFO: Readonly<Record<string, ProductInfo>> = {
  'flare-tights': {
    color: 'Svart',
    badge: 'Nyhet',
    facts: ['Hög midja', 'Utsvängda ben', 'TRYVE i vitt på midjebandet'],
    // Kontrollera mot plagget och ändra om det sitter litet eller stort.
    fitNote:
      'Mellan två storlekar? Välj den mindre för tajtare passform och den större för ledigare.',
  },
};

/**
 * Bakgrund bakom en produktbild, så att den tomma ytan bredvid fotot (bilden
 * beskärs aldrig) smälter ihop med fotots egen bakgrund. Färgerna är uppmätta i
 * fotots kanter: överst, i mitten och nederst. Bilder som saknas här får Krita.
 */
const IMAGE_BACKGROUNDS: Readonly<Record<string, string>> = {
  '/bilder/flare-tights/svart-sida.jpg':
    'linear-gradient(to bottom, rgb(195 191 192), rgb(203 198 202) 50%, rgb(209 204 208))',
};

export function imageBackground(src: string): string | undefined {
  return IMAGE_BACKGROUNDS[src];
}

export function productInfo(productId: string): ProductInfo {
  return INFO[productId] ?? { facts: [] };
}
