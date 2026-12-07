/** Produktsidan (/produkt/?id=…): stora bilder, val av storlek, antal och "Lägg i varukorgen". */
import type { Product } from '../../shared/apiTypes.ts';
import { SHIPPING_FEE_SEK } from '../../shared/delivery.ts';
import { formatSek } from '../../shared/format.ts';
import { MAX_QUANTITY } from '../../shared/orderInput.ts';
import { hasLengths, joinVariant, splitVariant, uniqueParts } from '../../shared/variants.ts';
import { addToCart } from '../cart.ts';
import { byId, h, nodes } from '../dom.ts';
import { productGallery } from '../gallery.ts';
import { t } from '../i18n.ts';
import { type IconName, icon } from '../icons.ts';
import { type SizeGuide, productInfo } from '../productInfo.ts';
import { fetchProducts, hasVariantChoice, productCard, variantLabel } from '../products.ts';

const container = byId('product', HTMLDivElement);
const breadcrumb = byId('breadcrumb-current', HTMLSpanElement);
const related = byId('related', HTMLElement);
const relatedGrid = byId('related-grid', HTMLDivElement);
const productId = new URLSearchParams(window.location.search).get('id') ?? '';

function setMetaDescription(text: string): void {
  document.querySelector('meta[name="description"]')?.setAttribute('content', text);
}

/** En grupp knappar (radioknappar), t.ex. Storlek eller Längd. Slut i lager är överstruket. */
function optionGroup(
  legend: string,
  name: string,
  values: readonly { value: string; available: boolean }[],
  onChange: () => void,
): HTMLFieldSetElement {
  const options = values.map((option) => {
    const input = h('input', {
      type: 'radio',
      name,
      value: option.value,
      disabled: !option.available,
      checked: values.length === 1 && option.available,
    });
    input.addEventListener('change', onChange);
    return h(
      'label',
      { class: 'variant-option', 'data-disabled': String(!option.available) },
      input,
      h('span', {}, option.value),
      option.available ? null : h('span', { class: 'visually-hidden' }, ` (${t('slut i lager')})`),
    );
  });
  return h(
    'fieldset',
    { class: 'variant-picker' },
    h('legend', {}, legend),
    h('div', { class: 'variant-options' }, ...options),
  );
}

/**
 * Storlek och längd som två val (t.ex. M och Regular). En storlek eller längd
 * är bara valbar om någon kombination med den finns i lager.
 */
function sizeAndLengthPicker(product: Product, onChange: () => void): HTMLElement {
  const variants = product.sizes.map((s) => s.size);
  const inStock = (part: 'size' | 'length', value: string): boolean =>
    product.sizes.some((s) => s.available && splitVariant(s.size)?.[part] === value);
  return h(
    'div',
    { class: 'variant-groups' },
    optionGroup(
      t('Storlek'),
      'size',
      uniqueParts(variants, 'size').map((value) => ({ value, available: inStock('size', value) })),
      onChange,
    ),
    optionGroup(
      t('Längd'),
      'length',
      uniqueParts(variants, 'length').map((value) => ({
        value,
        available: inStock('length', value),
      })),
      onChange,
    ),
  );
}

/**
 * Vald variant i formuläret, t.ex. "M Regular", eller ett felmeddelande om
 * något val saknas eller kombinationen är slut.
 */
function selectedVariant(
  form: HTMLFormElement,
  product: Product,
): { variant: string } | { error: string } {
  const value = (name: string): string | undefined =>
    form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value;
  if (!hasLengths(product.sizes.map((s) => s.size))) {
    const variant = value('variant');
    return variant === undefined
      ? { error: t('Välj {label} först.', { label: variantLabel(product) }) }
      : { variant };
  }
  const size = value('size');
  const length = value('length');
  if (size === undefined) return { error: t('Välj storlek först.') };
  if (length === undefined) return { error: t('Välj längd först.') };
  const variant = joinVariant(size, length);
  const found = product.sizes.find((s) => s.size === variant);
  return found?.available === true
    ? { variant }
    : { error: t('{variant} är slut just nu. Välj en annan storlek eller längd.', { variant }) };
}

/**
 * Färgval: samma plagg i andra färger (produkter i samma grupp i productInfo).
 * Varje färg är en länk till den färgens produktsida.
 */
function colorPicker(product: Product, products: readonly Product[]): HTMLElement | null {
  const info = productInfo(product.id);
  if (info.group === undefined) return null;
  const siblings = products.filter((p) => productInfo(p.id).group === info.group);
  if (siblings.length < 2) return null;
  return h(
    'div',
    { class: 'color-picker' },
    h(
      'p',
      { class: 'color-picker-label' },
      `${t('Färg')}: `,
      h('strong', {}, info.color === undefined ? '' : t(info.color)),
    ),
    h(
      'div',
      { class: 'color-swatches' },
      ...siblings.map((sibling) => {
        const siblingInfo = productInfo(sibling.id);
        const current = sibling.id === product.id;
        const swatch = h('a', {
          class: 'color-swatch',
          href: `/produkt/?id=${encodeURIComponent(sibling.id)}`,
          'aria-label': siblingInfo.color === undefined ? sibling.name : t(siblingInfo.color),
          'aria-current': current ? 'true' : undefined,
        });
        if (siblingInfo.swatch !== undefined) swatch.style.background = siblingInfo.swatch;
        return swatch;
      }),
    ),
  );
}

/** Storlekar som knappar (radioknappar). Slut i lager visas överstruket. */
function variantPicker(product: Product, onChange: () => void): HTMLElement {
  if (hasLengths(product.sizes.map((s) => s.size))) return sizeAndLengthPicker(product, onChange);
  const available = product.sizes.filter((s) => s.available);
  const options = product.sizes.map((size) => {
    const input = h('input', {
      type: 'radio',
      name: 'variant',
      value: size.size,
      disabled: !size.available,
      checked: available.length === 1 && size.available,
    });
    input.addEventListener('change', onChange);
    return h(
      'label',
      { class: 'variant-option', 'data-disabled': String(!size.available) },
      input,
      h('span', {}, size.size),
      size.available ? null : h('span', { class: 'visually-hidden' }, ` (${t('slut i lager')})`),
    );
  });
  // Bara en variant: valet görs automatiskt och visas inte.
  return h(
    'fieldset',
    { class: 'variant-picker', hidden: !hasVariantChoice(product) },
    h('legend', {}, t(product.variantLabel)),
    h('div', { class: 'variant-options' }, ...options),
  );
}

/** En förmån med ikon, t.ex. "Betala enkelt med Swish". */
function perk(name: IconName, text: string): HTMLLIElement {
  return h('li', {}, icon(name), h('span', {}, text));
}

/**
 * Köpknapp som ligger fast längst ner på mobilen när den vanliga knappen har
 * scrollats ur bild (som hos större klädbutiker). Den skickar samma formulär,
 * så valideringen av storlek fungerar likadant.
 */
function stickyBuyBar(product: Product, form: HTMLFormElement, target: HTMLElement): HTMLElement {
  const button = h('button', { type: 'button', class: 'button' }, t('Lägg i varukorgen'));
  button.addEventListener('click', () => {
    form.requestSubmit();
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  const bar = h(
    'div',
    { class: 'sticky-buy', hidden: true },
    h(
      'div',
      { class: 'sticky-buy-text' },
      h('span', { class: 'sticky-buy-name' }, product.name),
      h('span', {}, formatSek(product.priceSek)),
    ),
    button,
  );
  // Visa raden bara när man har scrollat förbi den vanliga knappen (den är ovanför skärmen).
  new IntersectionObserver(([entry]) => {
    bar.hidden = entry === undefined || entry.isIntersecting || entry.boundingClientRect.top > 0;
  }).observe(target);
  return bar;
}

function sizeTable(table: NonNullable<SizeGuide['table']>): HTMLTableElement {
  return h(
    'table',
    {},
    h('thead', {}, h('tr', {}, ...table.columns.map((c) => h('th', { scope: 'col' }, t(c))))),
    h(
      'tbody',
      {},
      ...table.rows.map((row) =>
        h(
          'tr',
          {},
          ...row.map((cell, i) => (i === 0 ? h('th', { scope: 'row' }, cell) : h('td', {}, cell))),
        ),
      ),
    ),
  );
}

function sizeGuideSection(guide: SizeGuide): HTMLElement {
  return h(
    'details',
    { class: 'product-details' },
    h('summary', {}, t('Storleksguide')),
    h(
      'div',
      { class: 'prose' },
      ...nodes(
        h('p', {}, t(guide.note)),
        guide.table === undefined
          ? null
          : h('div', { class: 'table-wrap' }, sizeTable(guide.table)),
      ),
    ),
  );
}

/**
 * Produktdata som Google kan läsa (schema.org/Product), så att pris och lager
 * kan visas direkt i sökresultatet.
 */
function addStructuredData(product: Product): void {
  const absolute = (path: string): string => new URL(path, window.location.origin).href;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images.map(absolute),
    sku: product.id,
    brand: { '@type': 'Brand', name: 'Tryve' },
    offers: {
      '@type': 'Offer',
      url: window.location.href,
      price: product.priceSek,
      priceCurrency: 'SEK',
      availability: product.sizes.some((s) => s.available)
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Organization', name: 'Tryve UF' },
    },
  };
  const script = h('script', { type: 'application/ld+json' });
  script.textContent = JSON.stringify(data);
  document.head.append(script);
}

function renderProduct(product: Product, products: readonly Product[]): void {
  addStructuredData(product);
  document.title = `${product.name} – Tryve`;
  breadcrumb.textContent = product.name;
  setMetaDescription(product.description);

  const info = productInfo(product.id);
  const inStock = product.sizes.some((s) => s.available);
  let quantity = 1;

  const status = h('p', { class: 'add-status', 'aria-live': 'polite' });
  const picker = variantPicker(product, () => {
    status.textContent = '';
    status.className = 'add-status';
  });

  const quantityOutput = h('output', { 'aria-label': t('Antal') }, '1');
  const minus = h(
    'button',
    { type: 'button', 'aria-label': t('Minska antal'), disabled: true },
    '−',
  );
  const plus = h('button', { type: 'button', 'aria-label': t('Öka antal') }, '+');
  const updateQuantity = (next: number): void => {
    quantity = Math.max(1, Math.min(MAX_QUANTITY, next));
    quantityOutput.textContent = String(quantity);
    minus.disabled = quantity <= 1;
    plus.disabled = quantity >= MAX_QUANTITY;
  };
  minus.addEventListener('click', () => {
    updateQuantity(quantity - 1);
  });
  plus.addEventListener('click', () => {
    updateQuantity(quantity + 1);
  });

  const addButton = h(
    'button',
    { type: 'submit', class: 'button button-large' },
    t('Lägg i varukorgen'),
  );
  const form = h(
    'form',
    { class: 'product-buy', novalidate: true },
    picker,
    h(
      'div',
      { class: 'product-quantity' },
      h('span', { class: 'product-quantity-label' }, t('Antal')),
      h('div', { class: 'stepper' }, minus, quantityOutput, plus),
    ),
    addButton,
    status,
  );
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const selected = selectedVariant(form, product);
    if ('error' in selected) {
      status.className = 'add-status field-error';
      status.textContent = selected.error;
      form
        .querySelector<HTMLInputElement>('input[type="radio"]:not(:disabled):not(:checked)')
        ?.focus();
      return;
    }
    const added = addToCart(product.id, selected.variant, quantity);
    if (added === 0) {
      status.className = 'add-status field-error';
      status.textContent = t('Du har redan {max} st i varukorgen, det är max per vara.', {
        max: MAX_QUANTITY,
      });
      return;
    }
    quantity = added;
    status.className = 'add-status';
    status.replaceChildren(
      hasVariantChoice(product)
        ? `${t('Tillagd: {count} × {name}, {size}.', { count: quantity, name: product.name, size: selected.variant })} `
        : `${t('Tillagd: {count} × {name}.', { count: quantity, name: product.name })} `,
      h('a', { href: '/kassa/' }, t('Till kassan')),
    );
    // Tillbaka till 1 st så att nästa tryck inte råkar lägga till många.
    updateQuantity(1);
  });

  container.replaceChildren(
    h(
      'div',
      { class: 'product-page' },
      productGallery(product, { large: true }),
      h(
        'div',
        { class: 'product-summary' },
        ...nodes(
          info.badge === undefined
            ? null
            : h(
                'p',
                { class: 'product-eyebrow' },
                h('span', { class: 'product-badge' }, t(info.badge)),
              ),
        ),
        h('h1', {}, product.name),
        h('p', { class: 'product-price' }, formatSek(product.priceSek)),
        h('p', { class: 'product-description' }, product.description),
        ...nodes(colorPicker(product, products)),
        inStock
          ? form
          : h('p', { class: 'notice' }, t('Slut i lager just nu. Kom tillbaka snart!')),
        ...nodes(
          info.fitNote === undefined
            ? null
            : h(
                'div',
                { class: 'fit-note' },
                h('span', { class: 'label' }, t('Passform')),
                h('p', {}, t(info.fitNote)),
              ),
        ),
        h(
          'ul',
          { class: 'product-perks' },
          perk('swish', t('Betala enkelt med Swish')),
          perk('truck', t('Leverans med PostNord')),
          perk('return', t('14 dagars ångerrätt')),
        ),
        ...nodes(
          info.facts.length > 0
            ? h(
                'details',
                { class: 'product-details', open: true },
                h('summary', {}, t('Om produkten')),
                h('ul', {}, ...info.facts.map((fact) => h('li', {}, t(fact)))),
              )
            : null,
          info.sizeGuide === undefined ? null : sizeGuideSection(info.sizeGuide),
        ),
        h(
          'details',
          { class: 'product-details' },
          h('summary', {}, t('Leverans & retur')),
          h(
            'ul',
            {},
            h(
              'li',
              {},
              t('Leverans med PostNord inom 1–3 arbetsdagar. Frakt {fee} kr.', {
                fee: SHIPPING_FEE_SEK,
              }),
            ),
            h('li', {}, t('14 dagars ångerrätt från att du fått paketet.')),
            h('li', {}, h('a', { href: '/kopvillkor/' }, t('Läs köpvillkoren'))),
          ),
        ),
      ),
    ),
  );
  if (inStock) document.body.append(stickyBuyBar(product, form, addButton));
}

function renderRelated(products: readonly Product[], current: Product): void {
  // Samma plagg i andra färger visas redan i färgvalet, inte här.
  const group = productInfo(current.id).group;
  const others = products.filter(
    (p) => p.id !== current.id && (group === undefined || productInfo(p.id).group !== group),
  );
  if (others.length === 0) return;
  relatedGrid.replaceChildren(...others.map(productCard));
  related.hidden = false;
}

function renderNotFound(message: string): void {
  breadcrumb.textContent = t('Hittades inte');
  container.replaceChildren(
    h('h1', {}, t('Produkten hittades inte')),
    h('p', { class: 'notice notice-error', role: 'alert' }, message),
    h('p', {}, h('a', { class: 'button', href: '/bestall/' }, t('Till alla produkter'))),
  );
}

async function init(): Promise<void> {
  try {
    const products = await fetchProducts();
    const product = products.find((p) => p.id === productId);
    if (product === undefined) {
      renderNotFound(t('Länken kan vara gammal, eller så säljer vi inte produkten längre.'));
      return;
    }
    renderProduct(product, products);
    renderRelated(products, product);
  } catch (error) {
    renderNotFound(error instanceof Error ? error.message : t('Kunde inte hämta produkten.'));
  }
}

void init();
