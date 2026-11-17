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

/**
 * Typisk ljusstyrka (0–255) för det svarta tyget i produktfotot. Uppmätt: det
 * mesta av tyget ligger mellan 13 och 28, med mitten runt 19.
 */
const FABRIC_MID = 19;

/**
 * Hur starkt kroppens form och vecken skuggar den nya färgen. 1 betyder samma
 * förhållande mellan ljus och skugga som i det svarta originalet (dubbelt så ljust
 * där = dubbelt så ljus färg). Skuggorna räknas från en lätt uppmjukad bild av
 * tyget (se garmentShading), så att bruset i fotot inte följer med. Annars ser
 * tyget fläckigt ut, som sammet, i stället för slätt stretchigt träningstyg.
 */
const SHADOW_STRENGTH = 0.8;

/** Uppmjukar en kanal (box blur i två riktningar) med löpande summor, så det går fort. */
function boxBlur(
  values: Float32Array,
  width: number,
  height: number,
  radius: number,
): Float32Array {
  const tmp = new Float32Array(values.length);
  const out = new Float32Array(values.length);
  for (let y = 0; y < height; y++) {
    let sum = 0;
    for (let x = -radius; x <= radius; x++) sum += values[y * width + clamp(x, 0, width - 1)] ?? 0;
    for (let x = 0; x < width; x++) {
      tmp[y * width + x] = sum / (radius * 2 + 1);
      sum +=
        (values[y * width + clamp(x + radius + 1, 0, width - 1)] ?? 0) -
        (values[y * width + clamp(x - radius, 0, width - 1)] ?? 0);
    }
  }
  for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let y = -radius; y <= radius; y++) sum += tmp[clamp(y, 0, height - 1) * width + x] ?? 0;
    for (let y = 0; y < height; y++) {
      out[y * width + x] = sum / (radius * 2 + 1);
      sum +=
        (tmp[clamp(y + radius + 1, 0, height - 1) * width + x] ?? 0) -
        (tmp[clamp(y - radius, 0, height - 1) * width + x] ?? 0);
    }
  }
  return out;
}

/**
 * Tygets ljusstyrka i stort (form och veck), utan fint brus. Bara plaggets egna
 * pixlar räknas, så den ljusa bakgrunden inte gör kanterna ljusa.
 */
function garmentShading(
  data: Uint8ClampedArray,
  mask: Float32Array,
  width: number,
  height: number,
): Float32Array {
  const total = width * height;
  const weighted = new Float32Array(total);
  const weights = new Float32Array(total);
  for (let p = 0; p < total; p++) {
    const max = Math.max(data[p * 4] ?? 0, data[p * 4 + 1] ?? 0, data[p * 4 + 2] ?? 0);
    // Bara riktigt tyg räknas. Kantpixlar som blandats med bakgrunden är ljusa och
    // skulle annars göra kanterna ljusa.
    const w = (mask[p] ?? 0) > 0.5 && max < 75 ? 1 : 0;
    weights[p] = w;
    weighted[p] = w * max;
  }
  const radius = Math.max(2, Math.round(width / 80));
  const sum = boxBlur(weighted, width, height, radius);
  const count = boxBlur(weights, width, height, radius);
  const out = new Float32Array(total);
  for (let p = 0; p < total; p++) {
    const c = count[p] ?? 0;
    out[p] = c > 0.01 ? (sum[p] ?? 0) / c : FABRIC_MID;
  }
  return out;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Vilka pixlar som hör till plagget, 0–1 per pixel.
 *
 * Skuggor på golvet och sulornas kanter kan vara lika mörka som tyget. De är
 * dock tunna linjer, medan tyget är stora ytor. Därför:
 *  1. tar vi fram allt riktigt svart (kärnan),
 *  2. tar bort tunna linjer (krymp och väx tillbaka, "öppning"),
 *  3. behåller bara tillräckligt stora ytor och fyller hål (ljusa veck),
 *  4. låter ytan växa några pixlar utåt så att kanterna blir mjuka.
 * Skor, hud, bakgrund och golvskuggor lämnas därmed orörda.
 */
function garmentMask(data: Uint8ClampedArray, width: number, height: number): Float32Array {
  const total = width * height;
  /** Antal av de fyra grannarna (vänster, höger, upp, ner) som är 1. Utanför bilden räknas som 0. */
  const countNeighbors = (grid: Uint8Array, p: number): number => {
    const x = p % width;
    return (
      (x > 0 ? (grid[p - 1] ?? 0) : 0) +
      (x < width - 1 ? (grid[p + 1] ?? 0) : 0) +
      (grid[p - width] ?? 0) +
      (grid[p + width] ?? 0)
    );
  };

  // 1. Kärna: tydligt svart tyg (mörkt och utan färg).
  const core = new Uint8Array(total);
  for (let p = 0; p < total; p++) {
    const r = data[p * 4] ?? 0;
    const g = data[p * 4 + 1] ?? 0;
    const b = data[p * 4 + 2] ?? 0;
    const max = Math.max(r, g, b);
    if (max < 75 && max - Math.min(r, g, b) < 30) core[p] = 1;
  }

  // 2. Öppning: krymp kärnan några gånger (tunna linjer försvinner), och väx
  //    sedan tillbaka lika många steg, men bara inom den ursprungliga kärnan.
  const radius = Math.max(2, Math.round(width / 300));
  let solid = core.slice();
  for (let step = 0; step < radius; step++) {
    const shrunk = new Uint8Array(total);
    for (let p = 0; p < total; p++) {
      if (solid[p] === 1 && countNeighbors(solid, p) === 4) shrunk[p] = 1;
    }
    solid = shrunk;
  }
  for (let step = 0; step < radius; step++) {
    const grown = solid.slice();
    for (let p = 0; p < total; p++) {
      if (solid[p] === 0 && core[p] === 1 && countNeighbors(solid, p) > 0) {
        grown[p] = 1;
      }
    }
    solid = grown;
  }

  // 3. Dela upp tyget i sammanhängande ytor med flodfyllning. Plagget är alla
  //    ytor som inte är pyttesmå (benet bakom skon kan vara en egen yta).
  const label = new Int32Array(total);
  const sizes: number[] = [0];
  let next = 0;
  const stack: number[] = [];
  for (let start = 0; start < total; start++) {
    if (solid[start] !== 1 || label[start] !== 0) continue;
    next++;
    let size = 0;
    label[start] = next;
    stack.push(start);
    while (stack.length > 0) {
      const p = stack.pop() ?? 0;
      size++;
      const x = p % width;
      const neighbors = [x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1, p - width, p + width];
      for (const n of neighbors) {
        if (n >= 0 && n < total && solid[n] === 1 && label[n] === 0) {
          label[n] = next;
          stack.push(n);
        }
      }
    }
    sizes.push(size);
  }
  const minSize = total * 0.0005;
  const isGarment = (p: number): boolean =>
    (sizes[label[p] ?? 0] ?? 0) >= minSize && label[p] !== 0;
  // 3b. Fyll hål: ljusare veck mitt i plagget är helt omringade av tyget. Allt som
  //    inte går att nå från bildens kant utan att korsa plagget räknas som plagg.
  //    (Den vita texten på midjebandet blir också "plagg", men den är ljus och
  //    färgas därför ändå inte om.)
  const outside = new Uint8Array(total);
  for (let p = 0; p < total; p++) {
    const x = p % width;
    const onEdge = x === 0 || x === width - 1 || p < width || p >= total - width;
    if (onEdge && !isGarment(p)) {
      outside[p] = 1;
      stack.push(p);
    }
  }
  while (stack.length > 0) {
    const p = stack.pop() ?? 0;
    const x = p % width;
    const neighbors = [x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1, p - width, p + width];
    for (const n of neighbors) {
      if (n >= 0 && n < total && outside[n] === 0 && !isGarment(n)) {
        outside[n] = 1;
        stack.push(n);
      }
    }
  }

  // 4. Växa ytan några pixlar utåt, med mjuk övergång (avståndet till plagget).
  const grow = Math.max(2, Math.round(width / 160));
  const mask = new Float32Array(total);
  for (let p = 0; p < total; p++) if (outside[p] === 0) mask[p] = 1;
  for (let step = 1; step <= grow; step++) {
    const value = 1 - step / (grow + 1);
    const snapshot = mask.slice();
    for (let p = 0; p < total; p++) {
      if (snapshot[p] !== 0) continue;
      const x = p % width;
      const touches =
        (x > 0 && (snapshot[p - 1] ?? 0) > value) ||
        (x < width - 1 && (snapshot[p + 1] ?? 0) > value) ||
        (snapshot[p - width] ?? 0) > value ||
        (snapshot[p + width] ?? 0) > value;
      if (touches) mask[p] = value;
    }
  }
  return mask;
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
  const mask = garmentMask(data, width, height);
  const shading = garmentShading(data, mask, width, height);
  // Tygets mellanton i just den här bilden (medianen av det uppmjukade ljuset).
  // Den får exakt den valda färgen, så att färgen stämmer totalt sett.
  const histogram = new Uint32Array(256);
  let counted = 0;
  for (let p = 0; p < width * height; p++) {
    const max = Math.max(data[p * 4] ?? 0, data[p * 4 + 1] ?? 0, data[p * 4 + 2] ?? 0);
    if ((mask[p] ?? 0) > 0.5 && max < 75) {
      const bin = clamp(Math.round(shading[p] ?? 0), 0, 255);
      histogram[bin] = (histogram[bin] ?? 0) + 1;
      counted++;
    }
  }
  let mid = FABRIC_MID;
  for (let value = 0, seen = 0; value < 256; value++) {
    seen += histogram[value] ?? 0;
    if (seen >= counted / 2) {
      mid = Math.max(1, value);
      break;
    }
  }
  for (let p = 0; p < width * height; p++) {
    const i = p * 4;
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
    // Bara pixlar som hör till själva plagget (inte skor eller skuggor på golvet).
    const weight = darkness * neutral * (mask[p] ?? 0);
    if (weight === 0) continue;
    // Skuggor och ljus från kroppens form och vecken (uppmjukat, utan brus).
    // Tygets mellanton (mid) får exakt den valda färgen, skuggor blir mörkare och
    // partier i ljuset ljusare. Ljusa färger (som grå) tål inte lika mycket ljus,
    // då blir högdagrarna vita.
    const light = shading[p] ?? mid;
    const strength = targetIsLight ? SHADOW_STRENGTH * 0.6 : SHADOW_STRENGTH;
    const shade = clamp((light / mid) ** strength, 0.3, targetIsLight ? 1.3 : 1.9);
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
