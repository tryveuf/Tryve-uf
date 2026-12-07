/**
 * Produkterna för lokal demo (`vite` utan Netlify och Supabase).
 *
 * Utan backend svarar /api/products inte, och då skulle sidan stå tom. I
 * utvecklingsläge (import.meta.env.DEV) visas därför samma produkter som i
 * supabase/seed.sql. I den riktiga sajten (pnpm run build) används de aldrig,
 * eftersom Vite tar bort koden när DEV är false.
 *
 * Ändrar du produkterna i seed.sql, ändra här också.
 */
import type { Product } from '../shared/apiTypes.ts';

const VARIANTS = ['S Short', 'S Regular', 'M Short', 'M Regular', 'L Short', 'L Regular'];

function flareTights(id: string, color: string, image: string): Product {
  return {
    id,
    name: `Flare tights – ${color}`,
    description: 'Flare tights med hög midja och utsvängda ben, med TRYVE i vitt på midjebandet.',
    priceSek: 379,
    image,
    images: [image],
    featured: true,
    variantLabel: 'Storlek',
    sizes: VARIANTS.map((size) => ({ size, available: true, fewLeft: false })),
  };
}

export const DEMO_PRODUCTS: readonly Product[] = [
  flareTights('flare-tights-svart', 'Svart', '/bilder/flare-tights/svart.jpg'),
  flareTights('flare-tights-vinrod', 'Vinröd', '/bilder/flare-tights/vinrod.jpg'),
  flareTights('flare-tights-morkgron', 'Mörkgrön', '/bilder/flare-tights/morkgron.jpg'),
];
