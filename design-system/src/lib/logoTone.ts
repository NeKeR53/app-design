/*
 * Ton d'un logo d'agent (D-880) : une image lue une fois à son chargement, jamais pendant le rendu.
 * La même lecture dit la place que le dessin prend dans l'image : une marge transparente est rattrapée, pour que
 * le dessin visible ait la taille prévue.
 *
 * `ink-*` : une marque d'une seule couleur sans teinte sur fond transparent, à inverser sur un fond de même ton.
 * `tile-*` : une image pleine dont le bord se confond avec ce fond, à cerner d'un trait. Sinon, rien.
 */
export type LogoTone = "ink-dark" | "ink-light" | "tile-dark" | "tile-light" | "";

const SIDE = 128;
/* Une image presque vide ne grossit pas plus de deux fois. */
const LEAST = 0.5;
/* Sous 0,12 de luminance, moins de 3:1 sur le fond sombre ; au-dessus de 0,6, la marque est blanche sur fond clair. */
const DARK = 0.12;
const LIGHT = 0.6;

const linear = (v: number) => (v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4);

/** -1 : sombre sans teinte ; 1 : clair sans teinte ; 0 : le reste. */
function shade(data: Uint8ClampedArray, i: number): number {
  const r = data[i] as number;
  const g = data[i + 1] as number;
  const b = data[i + 2] as number;
  if (Math.max(r, g, b) - Math.min(r, g, b) >= 40) return 0;
  const l = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  return l < DARK ? -1 : l > LIGHT ? 1 : 0;
}

/** `data` : pixels RGBA d'un carré de `side` de côté. */
export function toneOf(data: Uint8ClampedArray, side: number): LogoTone {
  const isOpaque = (x: number, y: number) => (data[(y * side + x) * 4 + 3] as number) >= 128;
  const all: number[] = [];
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (isOpaque(x, y)) all.push(shade(data, (y * side + x) * 4));
  if (all.length === 0) return "";
  // Une image pleine couvre presque tout le carré : seul son bord compte.
  const isFull = all.length > side * side * 0.8;
  let shades = all;
  if (isFull) {
    shades = [];
    for (let line = 0; line < side; line++) {
      const across = Array.from({ length: side }, (_, i) => i).filter((i) => isOpaque(i, line));
      const down = Array.from({ length: side }, (_, i) => i).filter((i) => isOpaque(line, i));
      for (const x of [across[0], across.at(-1)]) if (x !== undefined) shades.push(shade(data, (line * side + x) * 4));
      for (const y of [down[0], down.at(-1)]) if (y !== undefined) shades.push(shade(data, (y * side + line) * 4));
    }
  }
  const mostly = (tone: number) => shades.filter((s) => s === tone).length >= shades.length * 0.92;
  const kind = isFull ? "tile" : "ink";
  return mostly(-1) ? `${kind}-dark` : mostly(1) ? `${kind}-light` : "";
}

/** La part de la boîte que couvre le dessin, sur son plus grand côté. `ratio` : largeur sur hauteur de l'image. */
export function fillOf(data: Uint8ClampedArray, side: number, ratio = 1): number {
  let left = side, right = -1, top = side, bottom = -1;
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      if ((data[(y * side + x) * 4 + 3] as number) < 128) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  if (right < 0) return 1;
  // `object-fit: contain` : le petit côté d'une image non carrée n'occupe pas toute la boîte.
  const fill = Math.max(((right - left + 1) / side) * Math.min(1, ratio), ((bottom - top + 1) / side) * Math.min(1, 1 / ratio));
  return Math.max(LEAST, fill);
}

interface Look { tone: LogoTone; fill: number }
const PLAIN: Look = { tone: "", fill: 1 };

/* Le même logo revient dans la bande, la barre du haut et la pastille : une seule lecture par adresse. */
const known = new Map<string, Look>();

function read(img: HTMLImageElement): Look {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIDE;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return PLAIN;
    context.drawImage(img, 0, 0, SIDE, SIDE);
    const { data } = context.getImageData(0, 0, SIDE, SIDE);
    const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
    return { tone: toneOf(data, SIDE), fill: fillOf(data, SIDE, ratio) };
  } catch {
    // Image d'une autre origine, ou illisible : elle reste telle quelle.
    return PLAIN;
  }
}

/** À donner à `onLoad` de l'image ou d'un de ses parents. */
export function markTone(event: { target: EventTarget }) {
  const img = event.target;
  if (!(img instanceof HTMLImageElement)) return;
  const src = img.currentSrc || img.src;
  const look = known.get(src) ?? read(img);
  known.set(src, look);
  img.dataset.tone = look.tone;
  img.style.scale = look.fill < 1 ? String(1 / look.fill) : "";
}
