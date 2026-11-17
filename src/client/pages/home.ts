/** Startsidan: visar utvalda produkter och nyheten om marknadsanalysen. */
import { SURVEY_IMAGE, SURVEY_QUESTIONS } from '../../shared/survey.ts';
import { byId, h } from '../dom.ts';
import { t } from '../i18n.ts';
import { renderProductGrid } from '../products.ts';
import { recolorImage } from '../recolor.ts';
import { captureSource } from '../source.ts';

captureSource();
void renderProductGrid(byId('featured', HTMLDivElement), (product) => product.featured);

/**
 * Nyheten "Hjälp oss välja nästa färg": små bilder av tightsen i färgerna från
 * marknadsanalysen. Bilderna färgas om i webbläsaren (se recolor.ts).
 */
function renderNewsColors(): void {
  const target = byId('news-colors', HTMLAnchorElement);
  const colorQuestion = SURVEY_QUESTIONS.find((q) => q.id === 'color');
  if (colorQuestion?.type !== 'single') return;
  target.replaceChildren(
    ...colorQuestion.options.map((option) => {
      const img = h('img', { alt: '', width: 240, height: 427, decoding: 'async' });
      if (option.tint === undefined || option.tint === 'original') {
        img.src = SURVEY_IMAGE;
      } else {
        recolorImage(SURVEY_IMAGE, option.tint, 320)
          .then((url) => {
            img.src = url;
          })
          .catch(() => {
            img.hidden = true;
          });
      }
      return h(
        'span',
        { class: 'news-color' },
        h('span', { class: 'news-color-image' }, img),
        h('span', { class: 'news-color-name' }, t(option.label)),
      );
    }),
  );
}

renderNewsColors();
