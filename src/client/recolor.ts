/**
 * Färgar om de svarta tightsen i en produktbild till en annan färg, direkt i
 * webbläsaren. Används i färgomröstningen så att kunden ser hur färgerna skulle
 * se ut. Det är en digital förhandsvisning, inte ett foto av ett riktigt plagg.
 *
 * Hur det fungerar: bilden ritas på en canvas och varje pixel kontrolleras.
 * Mörka, gråaktiga pixlar (det svarta tyget) får den nya färgen, men behåller
 * sin ljusstyrka så att skuggor och veck syns. Hud, bakgrund, skor och den vita
 * texten på midjebandet är ljusa eller färgade och lämnas orörda. Övergången är
 * mjuk, så att kanterna inte blir taggiga.
 */

/** "#6e1f2e" → [110, 31, 46] */
function hexToRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve(img);
    };
    img.onerror = () => {
      reject(new Error(`Kunde inte läsa bilden ${src}`));
    };
    img.src = src;
  });
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Returnerar en blob:-adress till den omfärgade bilden (CSP tillåter blob:).
 * maxWidth skalar ner bilden först, så att det går snabbt även på mobilen.
 */
export async function recolorImage(src: string, hex: string, maxWidth = 480): Promise<string> {
  const img = await loadImage(src);
  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const width = Math.round(img.naturalWidth * scale);
  const height = Math.round(img.naturalHeight * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (ctx === null) throw new Error('Canvas stöds inte');
  ctx.drawImage(img, 0, 0, width, height);

  const pixels = ctx.getImageData(0, 0, width, height);
  const data = pixels.data;
  const [tr, tg, tb] = hexToRgb(hex);
  const targetIsLight = Math.max(tr, tg, tb) > 110;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    // Hur "svart tyg" pixeln är, 0–1: mörk och utan egen färg.
    const darkness = clamp((130 - max) / 40, 0, 1);
    // Färgstyrka i absoluta tal: hud har tydlig färg, svart tyg nästan ingen.
    // (Andel mäts inte, eftersom små skillnader i mörka pixlar då ser stora ut.)
    const neutral = clamp((45 - (max - min)) / 20, 0, 1);
    const weight = darkness * neutral;
    if (weight === 0) continue;
    // Tygets ljusstyrka (0 = helt svart). Ljusa veck blir ljusare i den nya färgen.
    const light = clamp(max / 110, 0, 1);
    // Ljusa färger (som grå) får mindre kontrast, annars syns brus i tyget som fläckar.
    const shade = targetIsLight ? 0.78 + light * 0.45 : 0.55 + light * 0.9;
    const nr = clamp(tr * shade, 0, 255);
    const ng = clamp(tg * shade, 0, 255);
    const nb = clamp(tb * shade, 0, 255);
    data[i] = r + (nr - r) * weight;
    data[i + 1] = g + (ng - g) * weight;
    data[i + 2] = b + (nb - b) * weight;
  }
  ctx.putImageData(pixels, 0, 0);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob === null) reject(new Error('Kunde inte skapa bilden'));
        else resolve(URL.createObjectURL(blob));
      },
      'image/jpeg',
      0.9,
    );
  });
}
