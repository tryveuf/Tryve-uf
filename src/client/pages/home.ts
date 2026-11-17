/** Startsidan: visar utvalda produkter och nyheten om färgomröstningen. */
import { SURVEY_QUESTIONS } from '../../shared/survey.ts';
import { byId, h } from '../dom.ts';
import { t } from '../i18n.ts';
import { renderProductGrid } from '../products.ts';
import { captureSource } from '../source.ts';

captureSource();
void renderProductGrid(byId('featured', HTMLDivElement), (product) => product.featured);

/**
 * Nyheten "Hjälp oss välja nästa färg": små bilder av tightsen i färgerna från
 * färgomröstningen.
 */
function renderNewsColors(): void {
  const target = byId('news-colors', HTMLDivElement);
  const colorQuestion = SURVEY_QUESTIONS.find((q) => q.id === 'color');
  if (colorQuestion?.type !== 'single') return;
  target.replaceChildren(
    ...colorQuestion.options.map((option) => {
      const img = h('img', {
        src: option.image ?? '',
        alt: '',
        width: 506,
        height: 1024,
        loading: 'lazy',
        decoding: 'async',
      });
      // Varje färg är en knapp (länk) till enkäten med färgen redan vald.
      return h(
        'a',
        {
          class: 'news-color',
          href: `/fargomrostning/?farg=${encodeURIComponent(option.value)}`,
          'aria-label': t('Rösta på {color}', { color: t(option.label) }),
        },
        h('span', { class: 'news-color-image' }, img),
        h(
          'span',
          { class: 'news-color-name' },
          h('span', {}, t(option.label)),
          h('span', { class: 'news-color-arrow', 'aria-hidden': 'true' }, '→'),
        ),
      );
    }),
  );
}

renderNewsColors();
