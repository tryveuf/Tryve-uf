/** Orderbekräftelsen (/order/?nr=…&t=…): sammanfattning, betalstatus och Swish-knappen. */
import {
  type PublicOrder,
  PublicOrderSchema,
  type SwishStart,
  SwishStartSchema,
} from '../../shared/apiTypes.ts';
import { shippingLabel, statusLabel, trackingUrl } from '../../shared/delivery.ts';
import {
  formatDateTime,
  formatPostalCode,
  formatSek,
  formatSwishNumber,
} from '../../shared/format.ts';
import type { OrderStatus } from '../../shared/orderStatus.ts';
import { apiGet, apiPost } from '../api.ts';
import { byId, h, isMobileDevice, nodes } from '../dom.ts';
import { t } from '../i18n.ts';
import { qrCanvas } from '../qr.ts';

const container = byId('order', HTMLDivElement);
const params = new URLSearchParams(window.location.search);
const orderNumber = params.get('nr') ?? '';
const token = params.get('t') ?? '';
const returnedFromSwish = params.has('swish');

const STATUS_TEXT: Record<OrderStatus, string> = {
  vantar_betalning: t(
    'Din order behandlas först när vi har bekräftat att betalningen har kommit in till oss. Vi stämmer av inkomna Swish-betalningar manuellt, oftast inom ett dygn, och den här sidan uppdateras automatiskt när betalningen är registrerad. Du får även en bekräftelse via e-post.',
  ),
  betald: t(
    'Tack! Vi har tagit emot din betalning. Nu packar vi din beställning och skickar den inom 1–3 arbetsdagar.',
  ),
  packad: t(
    'Tack! Vi har tagit emot din betalning. Nu packar vi din beställning och skickar den inom 1–3 arbetsdagar.',
  ),
  skickad: t('Din beställning är skickad med PostNord.'),
  levererad: t('Din beställning är levererad. Tack för att du handlar hos Tryve!'),
  avbruten: t('Beställningen är avbruten. Kontakta oss om du har frågor.'),
};

/** Statustexten. Skickad utan kollinummer får en egen text. */
function statusText(order: PublicOrder): string {
  if (order.status === 'skickad' && order.trackingNumber === null) {
    return t(
      'Din beställning är skickad med PostNord. Kollinumret för spårning dyker upp här så snart vi har registrerat det.',
    );
  }
  return STATUS_TEXT[order.status];
}

let pollTimer: number | undefined;
let pollCount = 0;
/** Kollinumret som visas just nu, så att sidan ritas om när det läggs till. */
let shownTrackingNumber: string | null = null;

function orderStatusUrl(): string {
  return `/api/order-status?nr=${encodeURIComponent(orderNumber)}&t=${encodeURIComponent(token)}`;
}

function details(order: PublicOrder): HTMLElement {
  const rows: [string, string][] = [
    [t('Ordernummer'), order.orderNumber],
    [t('Beställd'), formatDateTime(order.createdAt)],
    ...order.items.map((item): [string, string] => [
      t('{count} st', { count: item.quantity }),
      `${item.productName}, ${item.size} – ${formatSek(item.lineTotalSek)}`,
    ]),
    [
      t('Adress'),
      `${order.name}, ${order.street}, ${formatPostalCode(order.postalCode)} ${order.city}`,
    ],
    [t('E-post'), order.email],
    [t('Leverans'), 'PostNord'],
    [t('Frakt'), t(shippingLabel(order.shippingSek))],
    [t('Att betala'), formatSek(order.totalSek)],
  ];
  const tracking: [string, Node][] =
    order.trackingNumber === null ? [] : [[t('Kollinummer'), trackingLink(order.trackingNumber)]];
  return h(
    'dl',
    { class: 'details-list' },
    ...[...rows, ...tracking].flatMap(([label, value]) => [h('dt', {}, label), h('dd', {}, value)]),
  );
}

/**
 * Innehållet i "Betala med Swish"-knappen: texten och Swish officiella logotyp
 * (från swish.nu/marknadsmaterial/logotyp, liggande variant för ljus bakgrund).
 * Enligt Swish riktlinjer får loggan inte redigeras och ska ligga mot vit bakgrund
 * med luft runt sig – därför är knappen vit (se .button-swish i main.css).
 */
function swishLabel(): (HTMLElement | string)[] {
  return [
    h('span', {}, t('Betala med')),
    h('img', {
      class: 'swish-logo',
      src: '/logo/swish.png',
      alt: 'Swish',
      width: 400,
      height: 122,
    }),
  ];
}

/** Läge A: uppgifterna som behövs för att visa QR-kod och manuell info. */
type ManualSwish = { payee: string; amountSek: number; message: string; qrData: string };

function manualDetails(swish: ManualSwish): HTMLElement {
  return h(
    'dl',
    { class: 'swish-details' },
    h('dt', {}, 'Swish-nummer'),
    h('dd', {}, formatSwishNumber(swish.payee)),
    h('dt', {}, t('Belopp')),
    h('dd', {}, formatSek(swish.amountSek)),
    h('dt', {}, t('Meddelande')),
    h('dd', {}, swish.message),
  );
}

function qrInstructions(): HTMLElement {
  return h(
    'p',
    {},
    t('Öppna Swish-appen på mobilen, tryck på '),
    h('strong', {}, t('Skanna')),
    t(' och rikta kameran mot koden.'),
  );
}

function showManualQr(target: HTMLElement, swish: ManualSwish): void {
  target.replaceChildren(
    h(
      'div',
      { class: 'qr-box' },
      qrCanvas(swish.qrData, 240, t('QR-kod för Swish-betalning')),
      qrInstructions(),
      manualDetails(swish),
    ),
    h(
      'p',
      { class: 'muted small' },
      t(
        'Uppgifterna är ifyllda i förväg. Vi bekräftar betalningen så snart vi sett den, oftast inom ett dygn, och mejlar dig.',
      ),
    ),
  );
}

function showQr(target: HTMLElement, start: SwishStart): void {
  const instructions = qrInstructions();
  if (start.mode === 'manual') {
    showManualQr(target, start);
  } else if (start.qrImage === null) {
    target.replaceChildren(
      h(
        'p',
        { class: 'notice' },
        t('QR-koden kunde inte visas. Öppna den här sidan på mobilen och tryck på knappen igen.'),
      ),
    );
  } else {
    target.replaceChildren(
      h(
        'div',
        { class: 'qr-box' },
        h('img', {
          src: start.qrImage,
          alt: t('QR-kod för Swish-betalning'),
          width: 240,
          height: 240,
        }),
        instructions,
      ),
      h('p', { class: 'muted small' }, t('Sidan uppdateras automatiskt när betalningen är klar.')),
    );
  }
}

async function startPayment(button: HTMLButtonElement, result: HTMLElement): Promise<void> {
  const device = isMobileDevice() ? 'mobile' : 'desktop';
  button.disabled = true;
  try {
    const start = await apiPost(
      '/api/swish/start',
      { orderNumber, token, device },
      SwishStartSchema,
    );
    if (device === 'mobile') {
      // Öppnar Swish-appen. Visar även uppgifterna ifall appen inte öppnas.
      window.location.href = start.appUrl;
      result.replaceChildren(
        ...nodes(
          h(
            'p',
            {},
            t('Swish öppnas … Kommer du tillbaka hit utan att ha betalat? Tryck på knappen igen.'),
          ),
          start.mode === 'manual' ? manualDetails(start) : null,
          h('button', { type: 'button', class: 'link-button small' }, t('Visa QR-kod i stället')),
        ),
      );
      result.querySelector('button')?.addEventListener('click', () => {
        showQr(result, start);
      });
    } else {
      showQr(result, start);
    }
    schedulePoll('vantar_betalning', start.mode === 'commerce' ? 3000 : 20_000);
  } catch (error) {
    result.replaceChildren(
      h(
        'p',
        { class: 'notice notice-error', role: 'alert' },
        error instanceof Error ? error.message : t('Kunde inte starta Swish.'),
      ),
    );
  } finally {
    button.disabled = false;
  }
}

/**
 * Läge A: knappen är en vanlig länk till Swish-appen, färdig när sidan laddats.
 * Ett tryck på mobilen öppnar Swish direkt med belopp, nummer och ordernummer ifyllt.
 * På dator finns ingen Swish-app, så där visar knappen QR-koden i stället.
 */
function manualPayButton(
  swish: ManualSwish & { appUrl: string },
  result: HTMLElement,
): HTMLElement {
  if (isMobileDevice()) {
    const link = h(
      'a',
      { class: 'button button-large button-swish', id: 'pay', href: swish.appUrl },
      ...swishLabel(),
    );
    link.addEventListener('click', () => {
      schedulePoll('vantar_betalning', 20_000);
      const showQrButton = h(
        'button',
        { type: 'button', class: 'link-button small' },
        t('Visa QR-kod i stället'),
      );
      showQrButton.addEventListener('click', () => {
        showManualQr(result, swish);
      });
      result.replaceChildren(
        h(
          'p',
          {},
          t('Swish öppnas … Kommer du tillbaka hit utan att ha betalat? Tryck på knappen igen.'),
        ),
        manualDetails(swish),
        showQrButton,
      );
    });
    return link;
  }
  const button = h(
    'button',
    { type: 'button', class: 'button button-large button-swish', id: 'pay' },
    ...swishLabel(),
  );
  button.addEventListener('click', () => {
    showManualQr(result, swish);
    schedulePoll('vantar_betalning', 20_000);
  });
  return button;
}

/** Swish är inte inställt än: knappen syns men går inte att trycka på. */
function swishNotReady(order: PublicOrder): HTMLElement {
  return h(
    'section',
    { class: 'pay-box', 'aria-labelledby': 'pay-heading' },
    h('h2', { id: 'pay-heading' }, t('Betala {amount}', { amount: formatSek(order.totalSek) })),
    h(
      'p',
      { class: 'notice' },
      t(
        'Swish-betalningen öppnar snart. Vi mejlar dig när du kan betala, och din beställning är sparad så länge.',
      ),
    ),
    h(
      'button',
      { type: 'button', class: 'button button-large button-swish', id: 'pay', disabled: true },
      ...swishLabel(),
    ),
  );
}

function paymentSection(order: PublicOrder): HTMLElement {
  if (!order.swishEnabled) return swishNotReady(order);
  const result = h('div', { 'aria-live': 'polite' });
  let button: HTMLElement;
  if (order.swish === null) {
    // Läge B (Swish Handel): betalförfrågan skapas när kunden trycker.
    const startButton = h(
      'button',
      { type: 'button', class: 'button button-large button-swish', id: 'pay' },
      ...swishLabel(),
    );
    startButton.addEventListener('click', () => {
      void startPayment(startButton, result);
    });
    button = startButton;
  } else {
    button = manualPayButton({ ...order.swish, amountSek: order.totalSek }, result);
  }
  return h(
    'section',
    { class: 'pay-box', 'aria-labelledby': 'pay-heading' },
    h('h2', { id: 'pay-heading' }, t('Betala {amount}', { amount: formatSek(order.totalSek) })),
    returnedFromSwish && order.paymentMode === 'manual'
      ? h(
          'p',
          { class: 'notice notice-ok' },
          t(
            'Har du redan betalat? Då behöver du inte göra något mer. Vi kontrollerar betalningen och mejlar dig när den är registrerad. Betala inte igen.',
          ),
        )
      : h(
          'p',
          { class: 'muted' },
          isMobileDevice()
            ? t('Swish-appen öppnas med allt ifyllt.')
            : t('En QR-kod visas som du skannar med Swish-appen.'),
        ),
    button,
    result,
  );
}

type TrackStep = { label: string; hint: string };

/**
 * Stegen i "Följ din order": beställd, betald och skickad. Därefter visar
 * PostNords spårning var paketet är.
 */
function trackSteps(): TrackStep[] {
  return [
    { label: t('Beställning mottagen'), hint: t('Väntar på din Swish-betalning.') },
    { label: t('Betalning bekräftad'), hint: t('Vi packar din beställning.') },
    { label: t('Skickad med PostNord'), hint: t('Följ paketet med kollinumret.') },
  ];
}

/** Vilket steg ordern är på (0–2). Gamla statusar räknas till närmaste steg. */
function stepIndex(status: OrderStatus): number {
  if (status === 'vantar_betalning') return 0;
  if (status === 'betald' || status === 'packad') return 1;
  return 2;
}

/** Kollinumret som en länk till PostNords spårning. */
function trackingLink(trackingNumber: string): HTMLAnchorElement {
  return h(
    'a',
    { href: trackingUrl(trackingNumber), target: '_blank', rel: 'noopener' },
    trackingNumber,
  );
}

/** "Följ din order": vilka steg som är klara och vilket som är aktuellt. */
function tracker(order: PublicOrder): HTMLElement | null {
  if (order.status === 'avbruten') return null;
  const steps = trackSteps();
  const current = stepIndex(order.status);
  return h(
    'section',
    { class: 'section', 'aria-labelledby': 'track-heading' },
    h('h2', { id: 'track-heading' }, t('Följ din order')),
    h(
      'p',
      { class: 'track-step' },
      `${t('Steg {step} av {total}:', { step: current + 1, total: steps.length })} `,
      h('strong', {}, steps[current]?.label ?? ''),
    ),
    h(
      'ol',
      { class: 'order-track' },
      ...steps.map((step, i) =>
        h(
          'li',
          {
            // Sista steget är klart (fylld punkt) när ordern väl har nått dit.
            'data-state':
              i < current || (i === current && i === steps.length - 1)
                ? 'done'
                : i === current
                  ? 'current'
                  : 'todo',
            'aria-current': i === current ? 'step' : false,
          },
          h(
            'span',
            { class: 'track-text' },
            h('span', {}, step.label),
            i === current ? h('span', { class: 'track-hint' }, step.hint) : null,
          ),
        ),
      ),
    ),
    order.trackingNumber === null
      ? null
      : h(
          'div',
          { class: 'tracking-box' },
          h(
            'p',
            {},
            t('Kollinummer (PostNord): '),
            h('strong', {}, trackingLink(order.trackingNumber)),
          ),
          h(
            'a',
            {
              class: 'button button-secondary',
              href: trackingUrl(order.trackingNumber),
              target: '_blank',
              rel: 'noopener',
            },
            t('Spåra paketet hos PostNord'),
          ),
        ),
    h(
      'p',
      { class: 'muted small' },
      t(
        'Sidan uppdateras automatiskt när statusen ändras. Du kan också öppna den igen via länken i ditt bekräftelsemejl.',
      ),
    ),
  );
}

/** Rubriken: tack först när betalningen är gjord, inte innan. */
function heading(order: PublicOrder): string {
  if (order.status === 'vantar_betalning') return t('Slutför din beställning');
  if (order.status === 'avbruten') return t('Beställningen är avbruten');
  return t('Tack för din beställning!');
}

function render(order: PublicOrder): void {
  const unpaid = order.status === 'vantar_betalning';
  shownTrackingNumber = order.trackingNumber;
  document.title = `${unpaid ? t('Betala') : t('Order')} ${order.orderNumber} – Tryve`;
  container.replaceChildren(
    ...nodes(
      h('p', { class: 'eyebrow' }, `${t('Order')} ${order.orderNumber}`),
      h('h1', {}, heading(order)),
      h(
        'p',
        {},
        h(
          'span',
          { class: 'status-badge', 'data-status': order.status },
          t(statusLabel(order.status)),
        ),
      ),
      h('p', { 'aria-live': 'polite' }, statusText(order)),
      order.status === 'vantar_betalning' ? paymentSection(order) : null,
      tracker(order),
      h(
        'section',
        { class: 'section', 'aria-labelledby': 'summary-heading' },
        h('h2', { id: 'summary-heading' }, t('Sammanfattning')),
        details(order),
      ),
      h(
        'p',
        { class: 'muted small' },
        unpaid
          ? t(
              'Vi har mejlat dig en länk till den här sidan, så att du kan betala senare om du vill.',
            )
          : t('Spara mejlet från oss – länken i det leder hit om du vill se din beställning igen.'),
      ),
    ),
  );
}

function schedulePoll(currentStatus: OrderStatus, delayMs: number): void {
  window.clearTimeout(pollTimer);
  pollTimer = window.setTimeout(() => {
    void poll(currentStatus, delayMs);
  }, delayMs);
}

/** Ordern är klar och ändras inte mer – då behöver sidan inte fråga igen. */
function isFinal(order: PublicOrder): boolean {
  if (order.status === 'levererad' || order.status === 'avbruten') return true;
  // Skickad: fortsätt fråga tills kollinumret finns.
  return order.status === 'skickad' && order.trackingNumber !== null;
}

/** Hur ofta sidan frågar om ny status. Swish Handel bekräftar på sekunder. */
function pollDelay(order: PublicOrder): number {
  return order.status === 'vantar_betalning' && order.paymentMode === 'commerce' ? 3000 : 20_000;
}

/**
 * "Live"-uppdatering: frågar med jämna mellanrum efter orderns status och ritar
 * om sidan när den ändrats (t.ex. när vi registrerat betalningen). Slutar efter
 * ungefär en timme, eller när ordern är levererad/avbruten.
 */
async function poll(currentStatus: OrderStatus, delayMs: number): Promise<void> {
  pollCount++;
  if (pollCount > 180) return;
  if (document.hidden) {
    schedulePoll(currentStatus, delayMs);
    return;
  }
  try {
    const order = await apiGet(orderStatusUrl(), PublicOrderSchema);
    if (order.status !== currentStatus || order.trackingNumber !== shownTrackingNumber) {
      render(order);
      if (!isFinal(order)) schedulePoll(order.status, pollDelay(order));
      return;
    }
  } catch {
    // Tillfälligt fel: försök igen vid nästa intervall.
  }
  schedulePoll(currentStatus, delayMs);
}

async function init(): Promise<void> {
  try {
    const order = await apiGet(orderStatusUrl(), PublicOrderSchema);
    render(order);
    if (!isFinal(order)) schedulePoll(order.status, pollDelay(order));
  } catch (error) {
    // Lokal demo utan backend: visa en påhittad order (se demoOrder.ts).
    if (import.meta.env.DEV) {
      const { demoOrder } = await import('../demoOrder.ts');
      render(demoOrder(params.get('status')));
      return;
    }
    container.replaceChildren(
      h('h1', {}, t('Beställningen hittades inte')),
      h(
        'p',
        { class: 'notice notice-error', role: 'alert' },
        error instanceof Error ? error.message : t('Något gick fel.'),
      ),
      h('p', {}, h('a', { href: '/bestall/' }, t('Till produkterna'))),
    );
  }
}

void init();
