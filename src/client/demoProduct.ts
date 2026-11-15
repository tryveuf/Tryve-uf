/**
 * Produkten för lokal demo (`vite` utan Netlify och Supabase).
 *
 * Utan backend svarar /api/products inte, och då skulle sidan stå tom. I
 * utvecklingsläge (import.meta.env.DEV) visas därför samma produkt som i
 * supabase/seed.sql. I den riktiga sajten (pnpm run build) används den aldrig,
 * eftersom Vite tar bort koden när DEV är false.
 *
 * Ändrar du produkten i seed.sql, ändra här också.
 */
import type { Product } from '../shared/apiTypes.ts';

export const DEMO_PRODUCTS: readonly Product[] = [
  {
    id: 'flare-tights',
    name: 'Flare tights',
    description:
      'Flare tights med hög midja och utsvängda ben. Svarta, med TRYVE i vitt på midjebandet.',
    priceSek: 450,
    image: '/bilder/flare-tights/svart-sida.jpg',
    images: ['/bilder/flare-tights/svart-sida.jpg'],
    featured: true,
    variantLabel: 'Storlek',
    sizes: ['XS', 'S', 'M', 'L', 'XL'].map((size) => ({ size, available: true, fewLeft: false })),
  },
];
