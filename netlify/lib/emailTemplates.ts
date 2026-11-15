/** Texter för alla mejl. Ändra formuleringarna här. */
import type { AmbassadorInput } from '../../src/shared/ambassadorInput.ts';
import { itemCount, type Order } from '../../src/shared/apiTypes.ts';
import { shippingLabel, trackingUrl } from '../../src/shared/delivery.ts';
import { formatPostalCode, formatSek, formatSwishNumber } from '../../src/shared/format.ts';
import type { Email } from './email.ts';
import { siteUrl } from './env.ts';

/** Gör text säker att stoppa in i HTML (skydd mot att kunddata tolkas som kod). */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/gu, '&amp;')
    .replace(/</gu, '&lt;')
    .replace(/>/gu, '&gt;')
    .replace(/"/gu, '&quot;')
    .replace(/'/gu, '&#39;');
}

/**
 * Mejlens ram i Tryves designsystem: vitt och svart, raka hörn, märket och
 * TRYVE centrerat överst. Mejlprogram stödjer inte egna typsnitt, så Inter
 * används om mottagaren har det och annars systemets typsnitt.
 */
function layout(title: string, bodyHtml: string): string {
  return `<!doctype html><html lang="sv"><body style="margin:0;background:#ffffff;font-family:Inter,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0a0a0a;">
<div style="max-width:560px;margin:0 auto;padding:32px 20px;">
<p style="margin:0 0 32px;padding:0 0 24px;border-bottom:1px solid #d9d9d6;text-align:center;"><img src="${escapeHtml(siteUrl())}/logo/tryve-mejl.png" alt="" width="39" height="32" style="vertical-align:middle;margin-right:12px;border:0;"><span style="vertical-align:middle;font-size:18px;font-weight:600;letter-spacing:0.36em;">TRYVE</span></p>
<h1 style="font-size:22px;font-weight:600;letter-spacing:-0.02em;margin:0 0 16px;">${escapeHtml(title)}</h1>
${bodyHtml}
<p style="margin:40px 0 0;font-size:13px;color:#6b6b6b;">Tryve · Frågor? Svara på det här mejlet.</p>
</div></body></html>`;
}

function summaryHtml(order: Order): string {
  const rows: [string, string][] = [
    ['Ordernummer', order.orderNumber],
    ...order.items.map((item): [string, string] => [
      `${String(item.quantity)} st`,
      `${item.productName}, ${item.size} – ${formatSek(item.lineTotalSek)}`,
    ]),
    ['Leverans', 'PostNord'],
    ['Frakt', shippingLabel(order.shippingSek)],
    ['Att betala', formatSek(order.totalSek)],
    [
      'Adress',
      `${order.name}, ${order.street}, ${formatPostalCode(order.postalCode)} ${order.city}`,
    ],
  ];
  const cells = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#6b6b6b;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:6px 0;">${escapeHtml(value)}</td></tr>`,
    )
    .join('');
  return `<table style="border-collapse:collapse;font-size:15px;margin:0 0 24px;">${cells}</table>`;
}

function summaryText(order: Order): string {
  return [
    `Ordernummer: ${order.orderNumber}`,
    ...order.items.map(
      (item) =>
        `${String(item.quantity)} st ${item.productName}, ${item.size} – ${formatSek(item.lineTotalSek)}`,
    ),
    'Leverans: PostNord',
    `Frakt: ${shippingLabel(order.shippingSek)}`,
    `Att betala: ${formatSek(order.totalSek)}`,
    `Adress: ${order.name}, ${order.street}, ${formatPostalCode(order.postalCode)} ${order.city}`,
  ].join('\n');
}

/** Primärknapp: svart, raka hörn (T-snittet går inte att rita i mejl). */
function button(url: string, label: string): string {
  return `<p style="margin:0 0 24px;"><a href="${escapeHtml(url)}" style="display:inline-block;background:#0a0a0a;color:#ffffff;text-decoration:none;padding:14px 32px;font-weight:600;letter-spacing:0.04em;">${escapeHtml(label)}</a></p>`;
}

/** Läge A: hur kunden betalar manuellt, om de inte redan gjort det via knappen. */
export type ManualPaymentInfo = { payee: string } | null;

export function orderConfirmationEmail(
  order: Order,
  orderUrl: string,
  manual: ManualPaymentInfo,
): Email {
  // Skickas direkt när ordern skapas, alltså FÖRE betalning – därför inget "tack" här.
  // Tacket kommer i paidEmail när betalningen är registrerad.
  const payHtml =
    manual === null
      ? '<p>Betala med Swish via knappen nedan.</p>'
      : `<p>Har du inte betalat än? Tryck på knappen nedan, eller swisha <strong>${escapeHtml(formatSek(order.totalSek))}</strong> till <strong>${escapeHtml(formatSwishNumber(manual.payee))}</strong> och skriv <strong>${escapeHtml(order.orderNumber)}</strong> som meddelande. Har du redan betalat behöver du inte göra något – vi mejlar dig när betalningen är registrerad.</p>`;
  const payText =
    manual === null
      ? 'Betala med Swish via länken nedan.'
      : `Har du inte betalat än? Swisha ${formatSek(order.totalSek)} till ${formatSwishNumber(manual.payee)} och skriv ${order.orderNumber} som meddelande. Har du redan betalat behöver du inte göra något – vi mejlar dig när betalningen är registrerad.`;

  const intro =
    'Vi har tagit emot din beställning. Din order behandlas först när vi har bekräftat att betalningen har kommit in till oss. Vi stämmer av inkomna Swish-betalningar manuellt, oftast inom ett dygn, och meddelar dig via e-post så snart betalningen är registrerad.';
  const trackInfo =
    'Under "Följ din order" ser du hela tiden om vi har registrerat din betalning och när ordern skickas. Sidan uppdateras automatiskt.';

  return {
    to: order.email,
    subject: `Orderbekräftelse ${order.orderNumber} – väntar på betalning`,
    html: layout(
      'Orderbekräftelse',
      `<p>${escapeHtml(intro)}</p>
${summaryHtml(order)}
${payHtml}
${button(orderUrl, 'Betala med Swish')}
<p>${escapeHtml(trackInfo)}</p>
${button(orderUrl, 'Följ din order')}`,
    ),
    text: `Orderbekräftelse\n\n${intro}\n\n${summaryText(order)}\n\n${payText}\n\nBetala med Swish: ${orderUrl}\n\n${trackInfo}\nFölj din order: ${orderUrl}\n\nTryve`,
  };
}

export function paidEmail(order: Order): Email {
  return {
    to: order.email,
    subject: `Tack för din beställning – ${order.orderNumber}`,
    html: layout(
      `Tack för din beställning, ${order.name.split(' ')[0] ?? order.name}!`,
      `<p>Vi har tagit emot din betalning och börjar packa din beställning.</p>${summaryHtml(order)}`,
    ),
    text: `Tack för din beställning!\n\nVi har tagit emot din betalning och börjar packa din beställning.\n\n${summaryText(order)}\n\nTryve`,
  };
}

export function shippedEmail(order: Order): Email {
  const tracking = order.trackingNumber === null ? null : trackingUrl(order.trackingNumber);
  const trackingHtml =
    tracking === null || order.trackingNumber === null
      ? ''
      : `<p>Kollinummer: <a href="${escapeHtml(tracking)}"><strong>${escapeHtml(order.trackingNumber)}</strong></a></p>${button(tracking, 'Spåra paketet hos PostNord')}`;
  const trackingText =
    tracking === null || order.trackingNumber === null
      ? ''
      : `\n\nKollinummer: ${order.trackingNumber}\nSpåra paketet: ${tracking}`;
  return {
    to: order.email,
    subject: `Din beställning är på väg – ${order.orderNumber}`,
    html: layout(
      'Din beställning är på väg',
      `<p>Nu har vi skickat din beställning med PostNord.</p>${trackingHtml}${summaryHtml(order)}`,
    ),
    text: `Din beställning är på väg med PostNord.${trackingText}\n\n${summaryText(order)}\n\nTryve`,
  };
}

export function shopNotificationEmail(order: Order, to: string): Email {
  const extra: [string, string][] = [
    ['E-post', order.email],
    ['Mobil', order.phone ?? '–'],
    ['Källa', order.source],
    ['Kommentar', order.comment ?? '–'],
  ];
  const title = `Ny order ${order.orderNumber}`;
  return {
    to,
    replyTo: order.email,
    subject: `${title} – ${String(itemCount(order))} st (${formatSek(order.totalSek)})`,
    html: layout(
      title,
      `${summaryHtml(order)}<p>${extra.map(([label, value]) => `${escapeHtml(label)}: ${escapeHtml(value)}`).join('<br>')}</p>`,
    ),
    text: `Ny order\n\n${summaryText(order)}\n${extra.map(([label, value]) => `${label}: ${value}`).join('\n')}`,
  };
}

/** Kvitto till den som sökt till ambassadörsprogrammet. */
export function ambassadorReceiptEmail(input: AmbassadorInput): Email {
  const text =
    'Tack för att du vill bli ambassadör för Tryve! Vi har tagit emot din ansökan och går igenom den så snart vi kan. Du får ett mejl från oss när vi har tittat på den.';
  return {
    to: input.email,
    subject: 'Vi har tagit emot din ansökan – Tryve',
    html: layout(`Tack, ${input.firstName}!`, `<p>${escapeHtml(text)}</p>`),
    text: `Tack, ${input.firstName}!\n\n${text}\n\nTryve`,
  };
}

/** Notis till Tryve om en ny ambassadörsansökan. */
export function ambassadorShopEmail(input: AmbassadorInput, to: string): Email {
  const rows: [string, string][] = [
    ['Namn', `${input.firstName} ${input.lastName}`],
    ['E-post', input.email],
    ['Stad', input.city],
    ['Instagram', `@${input.instagram} – https://www.instagram.com/${input.instagram}/`],
    ['Meddelande', input.message === '' ? '–' : input.message],
  ];
  const title = `Ny ambassadörsansökan: ${input.firstName} ${input.lastName}`;
  return {
    to,
    replyTo: input.email,
    subject: title,
    html: layout(
      title,
      `<p>${rows.map(([label, value]) => `${escapeHtml(label)}: ${escapeHtml(value)}`).join('<br>')}</p>`,
    ),
    text: `${title}\n\n${rows.map(([label, value]) => `${label}: ${value}`).join('\n')}`,
  };
}
