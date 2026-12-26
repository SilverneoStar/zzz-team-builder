// Light or dark colours for the export cards (same approach as the NTE builder).
// The cards are drawn in dark colours; for the light version, cardContext()
// returns a canvas context that swaps each colour as it's set: dark panels
// become Eous's white (the site's light theme), light text becomes his black,
// and bright accents are deepened so they stay readable. Art, icon discs
// and QR codes are drawn inside keepColors(), which leaves their colours alone.

/** The two versions, for the export dialog. */
export const CARD_THEMES = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
];

const cache = new Map();
const parse = (s) => {
  let m = /^#([0-9a-f]{3,8})$/i.exec(s);
  if (m) {
    let h = m[1];
    if (h.length < 6) h = [...h].map((x) => x + x).join('');
    const n = [0, 2, 4, 6].map((i) => parseInt(h.slice(i, i + 2), 16));
    return [n[0], n[1], n[2], h.length === 8 ? n[3] / 255 : 1];
  }
  m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?\s*\)$/i.exec(s);
  return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null;
};
const toHsl = (r, g, b) => {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l];
  const h = max === R ? ((G - B) / d + 6) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
};
const lerp = (a, b, t) => a + (b - a) * t;
// Eous's white hood and black body, like the site's light theme.
const PAPER = [253, 252, 250];
const INK = [28, 28, 30];

// The dark cards' own background: the light page grey, so the panels stand out on it.
const GROUND = new Set(['#0a0a0a']);
// How far a grey goes from paper to ink: dark surfaces stay close to paper, and
// anything meant as text is dark enough to read.
// Outlines (the 0.15 to 0.3 greys) come out a clear mid grey, and text greys
// land close to full ink so muted labels still read on white.
const CURVE = [
  [0.07, 0],
  [0.13, 0.06],
  [0.17, 0.16],
  [0.24, 0.3],
  [0.32, 0.46],
  [0.45, 0.82],
  [0.6, 0.92],
  [0.75, 1],
  [1, 1],
];
const inkFor = (l) => {
  if (l <= CURVE[0][0]) return 0;
  const i = CURVE.findIndex(([x]) => l <= x);
  const [[x0, y0], [x1, y1]] = [CURVE[i - 1], CURVE[i]];
  return lerp(y0, y1, (l - x0) / (x1 - x0));
};

/** A dark-card colour as its light-card counterpart. */
export function lightColor(value) {
  if (typeof value !== 'string') return value;
  if (cache.has(value)) return cache.get(value);
  const c = parse(value.trim());
  let out = value;
  if (GROUND.has(value.trim().toLowerCase())) out = '#ebe8e2';
  else if (c) {
    const [r, g, b, a] = c;
    const [h, s, l] = toHsl(r, g, b);
    if (Math.max(r, g, b) - Math.min(r, g, b) < 40) {
      // Greys: turned over, from paper (dark panels) to ink (light text).
      const t = inkFor(l);
      const [x, y, z] = PAPER.map((p, i) => Math.round(lerp(p, INK[i], t)));
      // See-through text and lines get firmer, or they fade into the white.
      const A = t > 0.4 ? Math.min(1, a * 1.4 + 0.08) : t > 0.12 ? Math.min(1, a * 1.25) : a;
      out = `rgba(${x}, ${y}, ${z}, ${+A.toFixed(3)})`;
    } else {
      // Accents: bright ones get deeper, dark tints get pale.
      // Golds and oranges need to go further than the rest to read on cream.
      const gold = h > 20 && h < 75 ? 0.76 : 1;
      const L = l > 0.42 ? lerp(0.38, 0.3, (l - 0.42) / 0.58) : l < 0.3 ? 0.88 : l;
      const A = L < 0.5 ? Math.min(1, a * 1.2) : a;
      out = `hsla(${h.toFixed(1)}, ${Math.round(Math.min(s, 0.9) * 100)}%, ${Math.round((L < 0.5 ? L * gold : L) * 100)}%, ${+A.toFixed(3)})`;
    }
  }
  cache.set(value, out);
  return out;
}

/** A dark-card colour with a little more contrast: muted text and outlines brighter. */
export function darkColor(value) {
  if (typeof value !== 'string') return value;
  const key = `d:${value}`;
  if (cache.has(key)) return cache.get(key);
  const c = parse(value.trim());
  let out = value;
  if (c) {
    const [r, g, b, a] = c;
    if (Math.max(r, g, b) - Math.min(r, g, b) < 40) {
      const l = (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
      // Outline greys and muted text greys step up; panels and white stay put.
      const up = l >= 0.15 && l < 0.35 ? 0.05 : l >= 0.35 && l < 0.8 ? 0.1 : 0;
      if (up || (a < 1 && l > 0.6)) {
        const v = Math.round(Math.min(1, l + up) * 255);
        const A = a < 1 && l > 0.6 ? Math.min(1, a * 1.2) : a;
        out = `rgba(${v}, ${v}, ${v}, ${+A.toFixed(3)})`;
      }
    }
  }
  cache.set(key, out);
  return out;
}

/** The canvas context for a card in the chosen colours. */
export function cardContext(canvas, theme = 'dark') {
  const ctx = canvas.getContext('2d');
  if (theme !== 'light') {
    // Dark cards: only the fills and strokes of text and lines get the contrast step.
    ctx.keep = 0;
    for (const prop of ['fillStyle', 'strokeStyle']) {
      const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, prop);
      Object.defineProperty(ctx, prop, {
        get: () => d.get.call(ctx),
        set: (v) => d.set.call(ctx, ctx.keep ? v : darkColor(v)),
      });
    }
    return ctx;
  }
  ctx.cardTheme = 'light';
  ctx.keep = 0;
  const map = (v) => (ctx.keep ? v : lightColor(v));
  for (const prop of ['fillStyle', 'strokeStyle']) {
    const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, prop);
    // Gradients come wrapped (below), so they're unwrapped when used.
    Object.defineProperty(ctx, prop, { get: () => d.get.call(ctx), set: (v) => d.set.call(ctx, v?.raw ?? map(v)) });
  }
  // Shadows stay dark but soften on the pale background.
  const sh = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowColor');
  Object.defineProperty(ctx, 'shadowColor', {
    get: () => sh.get.call(ctx),
    set: (v) => {
      const c = !ctx.keep && typeof v === 'string' ? parse(v) : null;
      sh.set.call(ctx, c ? `rgba(28, 28, 30, ${c[3] * 0.35})` : v);
    },
  });
  for (const make of ['createLinearGradient', 'createRadialGradient', 'createConicGradient']) {
    const base = CanvasRenderingContext2D.prototype[make];
    if (!base) continue;
    ctx[make] = (...args) => {
      const g = base.apply(ctx, args);
      const kept = ctx.keep;
      return new Proxy(g, {
        get: (t, k) =>
          k === 'raw' ? t : k === 'addColorStop' ? (o, v) => t.addColorStop(o, kept ? v : lightColor(v)) : t[k],
      });
    };
  }
  return ctx;
}

/** Draw something (art, an icon disc, a QR code) with its colours as they are. */
export function keepColors(ctx, draw) {
  if (ctx.keep == null) return draw();
  ctx.keep += 1;
  try {
    return draw();
  } finally {
    ctx.keep -= 1;
  }
}

/** A drawing function (ctx first) that always keeps its own colours. */
export const kept =
  (draw) =>
  (ctx, ...args) =>
    keepColors(ctx, () => draw(ctx, ...args));
