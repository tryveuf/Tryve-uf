/**
 * Extra innehåll på produktsidorna (/produkt/?id=…) och produktkorten: färg och
 * färgval, märke, fakta i punktform, passform och storleksguide. Namn, pris,
 * beskrivning, bilder och lager kommer från databasen (Supabase → products). Det
 * här är texter som sällan ändras – redigera dem här. Nyckeln är produktens id.
 *
 * Texterna är svenska och översätts via src/client/translations.ts.
 */

export type SizeGuide = {
  note: string;
  /** Måtttabell, t.ex. kolumner ['Storlek', 'Midja (cm)'] och en rad per storlek. */
  table?: {
    columns: readonly string[];
    rows: readonly (readonly string[])[];
  };
};

export type ProductInfo = {
  /**
   * Produkter med samma grupp är samma plagg i olika färger. Produktsidan visar
   * då ett färgval som länkar mellan dem.
   */
  group?: string;
  /** Färgens namn, t.ex. "Svart". */
  color?: string;
  /** Färgrutan i färgvalet (hex). */
  swatch?: string;
  /** Litet märke på bilden, t.ex. "Nyhet". */
  badge?: string;
  facts: readonly string[];
  /** Råd om passform, t.ex. om plagget är normalt i storleken. */
  fitNote?: string;
  sizeGuide?: SizeGuide;
};

/** Gemensamt för flare tights i alla färger. */
const FLARE_TIGHTS = {
  group: 'flare-tights',
  badge: 'Nyhet',
  facts: [
    'Hög midja',
    'Utsvängda ben',
    'TRYVE i vitt på midjebandet',
    'Två längder: Short och Regular',
  ],
  // Kontrollera mot plagget och ändra om det sitter litet eller stort.
  fitNote:
    'Mellan två storlekar? Välj den mindre för tajtare passform och den större för ledigare.',
  // Leverantörens storleksguide. Måtten är plaggets egna, i centimeter.
  sizeGuide: {
    note: 'Plaggets mått i centimeter. Välj längd efter hur långa ben du har: Short är kortare än Regular.',
    table: {
      columns: ['Storlek', 'EU', 'Höft (cm)', 'Längd (cm)', 'Midja (cm)'],
      rows: [
        ['S', '36', '82', '107', '49'],
        ['M', '38', '86', '109', '53'],
        ['L', '40', '90', '110', '57'],
      ],
    },
  },
} as const satisfies ProductInfo;

const INFO: Readonly<Record<string, ProductInfo>> = {
  'flare-tights-svart': { ...FLARE_TIGHTS, color: 'Svart', swatch: '#0a0a0a' },
  'flare-tights-vinrod': { ...FLARE_TIGHTS, color: 'Vinröd', swatch: '#5c1028' },
  'flare-tights-morkgron': { ...FLARE_TIGHTS, color: 'Mörkgrön', swatch: '#1f3529' },
};

/**
 * Bakgrund bakom en produktbild, så att den tomma ytan bredvid fotot (bilden
 * beskärs aldrig) smälter ihop med fotots egen bakgrund. Färgerna är uppmätta i
 * fotots kanter: överst, i mitten och nederst. Bilder som saknas här får Krita.
 */
const FLARE_BACKGROUND =
  'linear-gradient(to bottom, rgb(192 190 191), rgb(199 198 200) 50%, rgb(211 209 210))';

const IMAGE_BACKGROUNDS: Readonly<Record<string, string>> = {
  '/bilder/flare-tights/svart.jpg': FLARE_BACKGROUND,
  '/bilder/flare-tights/vinrod.jpg': FLARE_BACKGROUND,
  '/bilder/flare-tights/morkgron.jpg': FLARE_BACKGROUND,
};

export function imageBackground(src: string): string | undefined {
  return IMAGE_BACKGROUNDS[src];
}

export function productInfo(productId: string): ProductInfo {
  return INFO[productId] ?? { facts: [] };
}
