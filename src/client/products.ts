/** Hämtar och visar produktkort. Används på startsidan och produktsidan. */
import { type Product, ProductsResponseSchema } from '../shared/apiTypes.ts';
import { formatSek } from '../shared/format.ts';
import { MAX_QUANTITY } from '../shared/orderInput.ts';
import { hasLengths, uniqueParts } from '../shared/variants.ts';
import { apiGet } from './api.ts';
import { addToCart } from './cart.ts';
import { h, nodes } from './dom.ts';
import { productGallery } from './gallery.ts';
import { t } from './i18n.ts';
import { productInfo } from './productInfo.ts';

export async function fetchProducts(): Promise<Product[]> {
  try {
    const response = await apiGet('/api/products', ProductsResponseSchema);
    return response.products;
  } catch (error) {
    // Lokal demo utan backend: visa produkten från demoProduct.ts i stället för ett fel.
    if (import.meta.env.DEV) {
      const { DEMO_PRODUCTS } = await import('./demoProduct.ts');
      return [...DEMO_PRODUCTS];
    }
    throw error;
  }
}

/** Adressen till produktens egen sida. */
export function productUrl(product: Product): string {
  return `/produkt/?id=${encodeURIComponent(product.id)}`;
}

/** Variantens namn i löptext, t.ex. "storlek" eller "size". */
export function variantLabel(product: Product): string {
  return t(product.variantLabel).toLowerCase();
}

export function availableSizes(product: Product): string[] {
  return product.sizes.filter((s) => s.available).map((s) => s.size);
}

/** Har produkten något att välja mellan? Med en enda variant visas inget val. */
export function hasVariantChoice(product: Product): boolean {
  return product.sizes.length > 1;
}

/** T.ex. "Storlekar XS–XL", eller "S–L · Short och Regular" för storlek och längd. */
function variantSummary(product: Product): string {
  const sizes = availableSizes(product);
  if (sizes.length > 0 && hasLengths(sizes)) {
    const sizeParts = uniqueParts(sizes, 'size');
    const range =
      sizeParts.length === 1
        ? (sizeParts[0] ?? '')
        : `${sizeParts[0] ?? ''}–${sizeParts.at(-1) ?? ''}`;
    return `${range} · ${uniqueParts(sizes, 'length').join(` ${t('och')} `)}`;
  }
  const first = sizes[0];
  const last = sizes.at(-1);
  if (first === undefined || last === undefined) return t('Slut i lager');
  if (!hasVariantChoice(product)) return first;
  if (product.variantLabel !== 'Storlek') {
    return sizes.length === 1
      ? first
      : `${String(sizes.length)} ${product.variantLabel.toLowerCase()}er`;
  }
  if (sizes.length === 1) {
    return first === 'En storlek' ? t('En storlek') : t('Storlek {size}', { size: first });
  }
  return t('Storlekar {first}–{last}', { first, last });
}

/**
 * Rullista med storlek (bara det som finns i lager) och knappen "Lägg till".
 * Produkter med en enda variant får bara knappen.
 */
function addToCartForm(product: Product): HTMLElement {
  const selectId = `variant-${product.id}`;
  const sizes = product.sizes.filter((s) => s.available);
  const choice = hasVariantChoice(product);
  const select = h(
    'select',
    { id: selectId, 'aria-describedby': `${selectId}-status`, hidden: !choice },
    ...(sizes.length === 1
      ? []
      : [h('option', { value: '' }, t('Välj {label}', { label: variantLabel(product) }))]),
    ...sizes.map((s) => h('option', { value: s.size }, s.size)),
  );
  const status = h('p', {
    id: `${selectId}-status`,
    class: 'add-status small',
    'aria-live': 'polite',
  });
  const button = h(
    'button',
    {
      type: 'submit',
      class: 'button',
      'aria-label': t('Lägg {name} i varukorgen', { name: product.name }),
    },
    t('Lägg till'),
  );
  const form = h(
    'form',
    { class: 'add-form', novalidate: true },
    h(
      'label',
      { for: selectId, class: 'visually-hidden' },
      t('{label} för {name}', { label: t(product.variantLabel), name: product.name }),
    ),
    select,
    button,
    status,
  );
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (select.value === '') {
      status.className = 'add-status small field-error';
      status.textContent = t('Välj {label} först.', { label: variantLabel(product) });
      select.focus();
      return;
    }
    if (addToCart(product.id, select.value) === 0) {
      status.className = 'add-status small field-error';
      status.textContent = t('Du har redan {max} st i varukorgen, det är max per vara.', {
        max: MAX_QUANTITY,
      });
      return;
    }
    status.className = 'add-status small';
    status.replaceChildren(
      choice
        ? `${t('Tillagd: {name}, {size}.', { name: product.name, size: select.value })} `
        : `${t('Tillagd: {name}.', { name: product.name })} `,
      h('a', { href: '/kassa/' }, t('Till kassan')),
    );
  });
  return form;
}

export function productCard(product: Product): HTMLElement {
  const inStock = availableSizes(product).length > 0;
  const info = productInfo(product.id);
  return h(
    'article',
    { class: 'product-card' },
    ...nodes(
      info.badge === undefined ? null : h('span', { class: 'product-badge' }, t(info.badge)),
    ),
    productGallery(product, { href: productUrl(product) }),
    h(
      'div',
      { class: 'product-card-body' },
      // Beskrivningen visas bara på produktens egen sida.
      h('h3', {}, h('a', { href: productUrl(product), class: 'product-link' }, product.name)),
      h(
        'div',
        { class: 'product-meta' },
        h('span', { class: 'price' }, formatSek(product.priceSek)),
        h('span', { class: 'muted small' }, variantSummary(product)),
      ),
      inStock
        ? addToCartForm(product)
        : h(
            'span',
            { class: 'button button-secondary', 'aria-disabled': 'true' },
            t('Slut i lager'),
          ),
    ),
  );
}

export function renderSkeletons(container: HTMLElement, count: number): void {
  container.replaceChildren(
    ...Array.from({ length: count }, () => h('div', { class: 'skeleton', 'aria-hidden': 'true' })),
  );
}

/** Fyller en container med produktkort (eller ett felmeddelande). */
export async function renderProductGrid(
  container: HTMLElement,
  filter: (p: Product) => boolean,
): Promise<void> {
  renderSkeletons(container, 3);
  container.setAttribute('aria-busy', 'true');
  try {
    const products = (await fetchProducts()).filter(filter);
    container.replaceChildren(
      ...(products.length > 0
        ? products.map(productCard)
        : [h('p', { class: 'muted' }, t('Inga produkter just nu – kom tillbaka snart!'))]),
    );
  } catch (error) {
    container.replaceChildren(
      h(
        'p',
        { class: 'notice notice-error', role: 'alert' },
        error instanceof Error ? error.message : t('Kunde inte hämta produkterna.'),
      ),
    );
  } finally {
    container.removeAttribute('aria-busy');
  }
}
