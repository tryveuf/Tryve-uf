/** Startsidan: visar utvalda produkter och nyheten om de tre färgerna. */
import { byId, h } from '../dom.ts';
import { t } from '../i18n.ts';
import { renderProductGrid } from '../products.ts';
import { captureSource } from '../source.ts';

captureSource();
void renderProductGrid(byId('featured', HTMLDivElement), (product) => product.featured);

/** Färgerna i nyheten. Varje färg länkar till sin produktsida. */
const COLORS = [
  { id: 'flare-tights-svart', label: 'Svart', image: '/bilder/flare-tights/svart.jpg' },
  { id: 'flare-tights-vinrod', label: 'Vinröd', image: '/bilder/flare-tights/vinrod.jpg' },
  { id: 'flare-tights-morkgron', label: 'Mörkgrön', image: '/bilder/flare-tights/morkgron.jpg' },
] as const;

function renderNewsColors(): void {
  byId('news-colors', HTMLDivElement).replaceChildren(
    ...COLORS.map((color) =>
      h(
        'a',
        {
          class: 'news-color',
          href: `/produkt/?id=${encodeURIComponent(color.id)}`,
          'aria-label': t('Flare tights i {color}', { color: t(color.label).toLowerCase() }),
        },
        h(
          'span',
          { class: 'news-color-image' },
          h('img', {
            src: color.image,
            alt: '',
            width: 506,
            height: 1024,
            loading: 'lazy',
            decoding: 'async',
          }),
        ),
        h(
          'span',
          { class: 'news-color-name' },
          h('span', {}, t(color.label)),
          h('span', { class: 'news-color-arrow', 'aria-hidden': 'true' }, '→'),
        ),
      ),
    ),
  );
}

renderNewsColors();
