/**
 * Små linjeikoner enligt designsystemet: 24×24, ingen fyllning, linjebredd 1,5.
 * Ikonerna byggs med createElementNS, eftersom SVG inte är vanlig HTML.
 */
const PATHS = {
  // Mobil med en pil, för Swish.
  swish: ['M8 3h8v18H8z', 'M11 18h2', 'M10 9l2 2 2-2'],
  // Lastbil, för leverans.
  truck: [
    'M3 7h11v9H3z',
    'M14 10h4l3 3v3h-7',
    'M7 19a1.5 1.5 0 1 0 0-.01',
    'M17 19a1.5 1.5 0 1 0 0-.01',
  ],
  // Pil tillbaka, för ångerrätt och retur.
  return: ['M9 7L5 11l4 4', 'M5 11h10a4 4 0 0 1 0 8h-3'],
} as const;

export type IconName = keyof typeof PATHS;

const SVG = 'http://www.w3.org/2000/svg';

export function icon(name: IconName): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.5');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('icon');
  for (const d of PATHS[name]) {
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  }
  return svg;
}
