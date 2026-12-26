// Draws team images on a canvas, and the shared drawing helpers (fonts,
// backgrounds, Agent art, rank badges) that agentCards.js and
// endgameCards.js reuse. Loaded only when an image is exported.
import { cardContext, keepColors, kept, lightColor } from './cardTheme.js';
import { FILM_STRIPS } from './filmStrips.js';
import {
  AGENT_BY_ID,
  ATTRIBUTE_BY_ID,
  BANGBOO_BY_ID,
  DRIVE_DISC_BY_ID,
  SPECIALTY_BY_ID,
  W_ENGINE_BY_ID,
  baseAttribute,
  initials,
  shortName,
} from '../data/game.js';
import { encodeCardCode } from './cardCode.js';
import { loadoutOf } from './teamsReducer.js';
import { discBonuses } from './discs.js';
import { DISCS_WITH_ART } from '../components/DiscArt.jsx';
import { factionLogo } from '../components/FactionLogo.jsx';
import { BANGBOO_WITH_ART } from '../components/BangbooArt.jsx';
import { wEngineArtStem } from '../components/WEngineArt.jsx';
import { ROMAN, hasPotential } from '../data/potentials.js';
import { BANGBOO_FOCUS, DEFAULT_FOCUS } from '../data/bangbooFocus.js';
import { memberIndex, shownFaction } from './memberArt.js';
import { passiveStatus } from './analyze.js';
import { EXPORT_SCALE } from './exportSettings.js';
import QRCode, { QRErrorCorrectLevel } from './vendor/qrcode.js';
import { BANGBOO_SKILLS, needText } from '../data/bangbooSkills.js';
import { SYNERGY_MOODS, SYNERGY_RANK_STOPS, synergyScore } from './synergy.js';

// Re-exported so older imports keep working.
export { EXPORT_SCALE, EXPORT_SIZES, TEAM_LAYOUTS, canvasToBlob } from './exportSettings.js';

// Team images, in three layouts (see TEAM_LAYOUTS in exportSettings.js):
//   columns  1200×675  three gear columns (the original card)
//   squad    1200×675  big slanted Agent cards like the in-game squad screen
//   square   1080×1080 one row per Agent, for square posts
//   simple   1288×725  the simplified card: a Random Play video shelf with rental slips
const SIZES = { columns: [1200, 675], squad: [1200, 675], square: [1080, 1080], simple: [1288, 725] };

export const FONT = '"IBM Plex Sans", system-ui, sans-serif';
export const DISPLAY = '"Big Shoulders Display", "Arial Narrow", sans-serif';
export const MONO = '"IBM Plex Mono", ui-monospace, monospace';
export const BADGE = '"Inter", "Arial Black", sans-serif';

// Load an image (null on error).
export function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Draws `img` to cover the box like CSS object-fit: cover, then zooms in on `focus` ("x% y%"). */
function coverAt(ctx, img, x, y, w, h, focus = '50% 40%', zoom = 1) {
  const [fx, fy] = focus.split(' ').map((v) => parseFloat(v) / 100);
  const s = Math.max(w / img.width, h / img.height);
  const dw = img.width * s;
  const dh = img.height * s;
  const ox = x + fx * w;
  const oy = y + fy * h;
  const dx = x + (w - dw) * fx;
  const dy = y + (h - dh) * fy;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, ox + (dx - ox) * zoom, oy + (dy - oy) * zoom, dw * zoom, dh * zoom);
  ctx.restore();
}

/**
 * An Agent's art for the exported images. Agents with several members
 * (Sunbringer) follow the reader's pick: one member's art, or the collage of
 * all of them as three equal strips stacked top to bottom, each framed on a
 * face, the same as on the site. `stack: [w, h]` is the shape of the frame
 * the art goes into, so the strips fit it.
 */
export async function loadAgentArt(agentOrId, base, { stack = [480, 600] } = {}) {
  const a = typeof agentOrId === 'string' ? AGENT_BY_ID[agentOrId] : agentOrId;
  if (!a) return null;
  if (!a.members) return loadImage(`${base}agents/${a.id}.webp`);
  const i = memberIndex(a);
  if (i >= 0) return loadImage(`${base}agents/${a.id}-${a.members[i].key}.webp`);
  const imgs = await Promise.all(a.members.map((m) => loadImage(`${base}agents/${a.id}-${m.key}.webp`)));
  const [sw, sh] = stack;
  const W = 600;
  const H = Math.round((600 * sh) / sw);
  const gap = 5;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#121212';
  g.fillRect(0, 0, W, H);
  if (i === -2) {
    // Triangle: three wedges from the centre, one member on top and two below
    // (the same cut as the site's .frame__collage--tri).
    const P = (x, y) => [(x / 100) * W, (y / 100) * H];
    const wedges = [
      { poly: [P(50, 50), P(0, 21), P(0, 0), P(100, 0), P(100, 21)], dx: 0, dy: -0.1 },
      { poly: [P(50, 50), P(50, 100), P(0, 100), P(0, 21)], dx: -0.25, dy: 0.18 },
      { poly: [P(50, 50), P(100, 21), P(100, 100), P(50, 100)], dx: 0.25, dy: 0.18 },
    ];
    a.members.slice(0, 3).forEach((m, k) => {
      if (!imgs[k]) return;
      const w = wedges[k];
      g.save();
      g.beginPath();
      w.poly.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.clip();
      coverAt(g, imgs[k], w.dx * W, w.dy * H, W, H, m.stackFocus ?? m.focus, m.stackZoom ?? 1.1);
      g.restore();
    });
    g.strokeStyle = '#121212';
    g.lineWidth = gap;
    g.beginPath();
    [P(50, 100), P(0, 21), P(100, 21)].forEach(([x, y]) => {
      g.moveTo(W / 2, H / 2);
      g.lineTo(x, y);
    });
    g.stroke();
    return c;
  }
  const rowH = (H - gap * 2) / 3;
  a.members.slice(0, 3).forEach((m, k) => {
    // A light zoom keeps each face (eyes to chin) filling its strip.
    if (imgs[k]) coverAt(g, imgs[k], 0, k * (rowH + gap), W, rowH, m.stackFocus ?? m.focus, m.stackZoom ?? 1.1);
  });
  return c;
}

// Cut text to fit (last resort).
export function fit(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1);
  return `${t}…`;
}

// Draw a rounded rectangle path.
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// ---------- shared pieces ----------

export function background(ctx, W, H) {
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, W, H);
  // Same strips as the page backdrop: a fixed step apart from the centre,
  // each a slightly different brightness.
  FILM_STRIPS.forEach(([k, alpha]) => {
    const x = W / 2 + k * 190;
    if (x < -400 || x > W + 400) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, H / 2);
    ctx.rotate((14 * Math.PI) / 180);
    const sw = 150;
    const sh = H * 1.8;
    ctx.fillStyle = '#131313';
    ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
    for (let y = -sh / 2; y < sh / 2; y += 22) {
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(-sw / 2 + 9, y, 10, 10);
      ctx.fillRect(sw / 2 - 19, y, 10, 10);
    }
    for (let y = -sh / 2 + 6; y < sh / 2; y += 116) {
      ctx.fillStyle = '#1b1b1b';
      ctx.fillRect(-sw / 2 + 29, y, sw - 58, 104);
    }
    ctx.restore();
  });
}

async function header(ctx, W, team, base, { titleSize = 54, qr = true } = {}) {
  // The synergy score, for full squads only.
  const ids = team.members.filter(Boolean);
  const syn =
    ids.length === 3
      ? synergyScore(team.members, team.bangboo, Object.fromEntries(ids.map((id) => [id, loadoutOf(team, id)])))
      : null;
  // Leave room for Cortado, and for the score beside it.
  const room = W - (syn ? 330 : 260);
  const grad = ctx.createLinearGradient(40, 0, W - 40, 0);
  ['#4a4f5c', '#9ea4b1', '#c3c8d2', '#6b7180', '#464b57'].forEach((c, i, a) =>
    grad.addColorStop(i / (a.length - 1), c),
  );
  ctx.fillStyle = grad;
  roundRect(ctx, 40, 32, W - 80, 6, 3);
  ctx.fill();

  ctx.fillStyle = '#bdbdbd';
  ctx.font = `500 15px ${MONO}`;
  ctx.fillText('ZENLESS ZONE ZERO · TEAM BUILDER', 40, 74);
  ctx.fillStyle = '#f2f2f2';
  // Shrink a long team name to fit before cutting it short.
  const title = (team.name || 'Team').toUpperCase();
  let size = titleSize;
  ctx.font = `800 ${size}px ${DISPLAY}`;
  while (size > 34 && ctx.measureText(title).width > room) {
    size -= 2;
    ctx.font = `800 ${size}px ${DISPLAY}`;
  }
  ctx.fillText(fit(ctx, title, room), 40, 74 + titleSize);
  // The watermark sits up here, faded, when the QR code takes its corner below.
  if (qr) {
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#bdbdbd';
    ctx.font = `500 15px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.fillText('salman-SilverStarneo', W - (syn ? 350 : 170), 74);
    ctx.restore();
  }

  const mascot = await loadImage(`${base}mascot.svg`);
  if (!mascot) return;
  ctx.drawImage(mascot, W - 150, 50, 110, 110);
  if (!syn) return;
  // Cortado shows the synergy rank on its face screen, with the score beside it.
  rankFace(ctx, syn.rank, W - 150, 50, 110);
  const right = W - 162;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#bdbdbd';
  ctx.font = `500 13px ${MONO}`;
  ctx.fillText('SYNERGY', right, 86);
  ctx.font = `600 16px ${FONT}`;
  const outOf = '/100';
  ctx.fillText(outOf, right, 132);
  const outW = ctx.measureText(outOf).width;
  ctx.fillStyle = '#f2f2f2';
  ctx.font = `800 46px ${DISPLAY}`;
  ctx.fillText(String(syn.score), right - outW - 4, 132);
  ctx.textAlign = 'left';
}

/** Cortado's face screen (mascot drawn at x, y, size) with a synergy rank letter. */
// Kept in its own colours, so his dark screen stays dark on the Light card.
export const rankFace = kept(function rankFace(ctx, rank, x, y, size) {
  const k = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.fillStyle = '#2E1F17';
  roundRect(ctx, 20.2, 27.2, 23.6, 13.1, 6.5);
  ctx.fill();
  ctx.strokeStyle = '#9A8F88';
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.stroke(new Path2D(SYNERGY_MOODS[rank].brow));
  if (rank !== 'C') {
    ctx.fillStyle = '#F4A7A0';
    [22.6, 41.4].forEach((cx) => {
      ctx.beginPath();
      ctx.ellipse(cx, 38, 1.6, 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const g = ctx.createLinearGradient(0, 30, 0, 38.4);
  SYNERGY_RANK_STOPS[rank].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
  ctx.font = `italic 900 ${rank === 'S+' ? 9.4 : 10.4}px ${BADGE}`;
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(255,226,176,0.7)';
  ctx.shadowBlur = 0.8 * k;
  ctx.fillStyle = g;
  ctx.fillText(rank, 32, 38.4);
  if (rank === 'C') {
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#9fd4f0';
    const drop = new Path2D('M47 24 Q49.4 27.4 47 29 Q44.6 27.4 47 24 Z');
    ctx.fill(drop);
    ctx.strokeStyle = '#2B1D16';
    ctx.lineWidth = 0.5;
    ctx.stroke(drop);
  }
  ctx.restore();
});

// QR codes on images carry the team or build code ("ZZZ:" + the code), so
// "Read a code from an image" on the site reads it exactly, even from a
// re-shared or cropped picture. Letters, digits and ":" only, so the QR code
// uses its compact alphanumeric mode and stays small and easy to scan.
export const qrText = (code) => `ZZZ:${code.replace(/-/g, '')}`;

/** A QR code for `text` in a white box of `size` (quiet zone included), top-left at x, y. */
export function drawQR(ctx, text, x, y, size) {
  const q = new QRCode(-1, QRErrorCorrectLevel.L);
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  // Whole device pixels per module, so the squares stay crisp.
  const k = ctx.getTransform().a || 1;
  const m = Math.max(1, Math.floor((size * k) / (n + 4))) / k;
  const side = m * (n + 4);
  const ox = x + (size - side) / 2;
  const oy = y + (size - side) / 2;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, x, y, size, size, 6);
  ctx.fill();
  ctx.fillStyle = '#111111';
  for (let r = 0; r < n; r += 1)
    for (let c = 0; c < n; c += 1) if (q.isDark(r, c)) ctx.fillRect(ox + (c + 2) * m, oy + (r + 2) * m, m, m);
}

/**
 * The footer's site line: the link in gold-orange, the rest in `color`.
 * Returns where the line ends.
 */
export function siteLine(ctx, x, y, color) {
  const link = 'silverneostar.github.io/zzz-team-builder';
  const rest = ' · @SilverStarneo · @SSN_Cortado · Fan project, not affiliated with HoYoverse';
  ctx.fillStyle = '#f2a93b';
  ctx.fillText(link, x, y);
  const lw = ctx.measureText(link).width;
  ctx.fillStyle = color;
  ctx.fillText(rest, x + lw, y);
  return x + lw + ctx.measureText(rest).width;
}

/** A little Matcha holding a heart in her hands (matcha/heart.webp), standing on the footer line. */
export async function matchaHeart(ctx, base, right, bottom, size = 56) {
  const img = await loadImage(`${base}matcha/heart.webp`);
  if (!img) return;
  const h = size;
  const w = (size * img.width) / img.height;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, right - w, bottom - h, w, h);
  ctx.restore();
}

async function footer(ctx, W, H, team, base, { qr = true } = {}) {
  // The team code isn't written out (it got too long with substats): the QR
  // code and the PNG file carry it. Saved images keep the code for the reader.
  const code = encodeCardCode(team, loadoutOf);
  if (ctx.canvas.dataset) ctx.canvas.dataset.code = code;
  ctx.fillStyle = '#b5b5b5';
  ctx.font = `600 13px ${MONO}`;
  // In line with the site link, so Matcha leads both lines.
  ctx.fillText('SCAN THE QR CODE, OR UPLOAD THIS IMAGE ON THE SITE, TO LOAD THIS TEAM', 40 + 50, H - 62);
  ctx.font = `500 14px ${FONT}`;
  await matchaHeart(ctx, base, 40 + 38, H - 21, 44);
  siteLine(ctx, 40 + 50, H - 35, '#bdbdbd');
  if (qr) {
    // QR code in the bottom-right corner (the watermark moves to the header).
    const Q = 108;
    drawQR(ctx, qrText(code), W - 40 - Q, H - 22 - Q, Q);
    return;
  }
  ctx.fillStyle = '#bdbdbd';
  ctx.textAlign = 'right';
  ctx.fillText('salman-SilverStarneo', W - 40, H - 35);
  ctx.textAlign = 'left';
}

/** A slanted, rounded-ish frame with the art straightened inside it. */
export function slantedArt(ctx, { x, y, w, h, lean, art, agent, color, border = 3, radius = 0, metal = false }) {
  const path = () => {
    ctx.beginPath();
    if (radius) {
      // Rounded top-left and bottom-right corners, like the site's cards.
      ctx.moveTo(x + lean + radius, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w - lean, y + h - radius);
      ctx.quadraticCurveTo(x + w - lean - 2, y + h, x + w - lean - radius, y + h);
      ctx.lineTo(x, y + h);
      ctx.lineTo(x + lean - 2, y + radius * 0.6);
      ctx.quadraticCurveTo(x + lean, y, x + lean + radius, y);
    } else {
      ctx.moveTo(x + lean, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w - lean, y + h);
      ctx.lineTo(x, y + h);
    }
    ctx.closePath();
  };
  ctx.save();
  path();
  ctx.clip();
  const bg = ctx.createLinearGradient(0, y, 0, y + h);
  bg.addColorStop(0, '#2a3442');
  bg.addColorStop(1, '#1b2028');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  if (art) {
    // Cover the frame, anchored to the top so faces stay in view.
    const s = Math.max(w / art.width, h / art.height);
    const dw = art.width * s;
    ctx.drawImage(art, x + (w - dw) / 2, y, dw, art.height * s);
  } else {
    ctx.fillStyle = '#f2f2f2';
    ctx.font = `800 ${Math.round(h * 0.3)}px ${DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.fillText(initials(agent.name), x + w / 2, y + h / 2 + h * 0.1);
    ctx.textAlign = 'left';
  }
  ctx.restore();
  if (metal) {
    // A thick glossy metal frame with a thin line of the attribute colour inside it.
    ctx.save();
    path();
    ctx.clip();
    path();
    ctx.strokeStyle = color;
    ctx.lineWidth = border + 6;
    ctx.stroke();
    ctx.restore();
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    [
      [0, '#5d626b'],
      [0.18, '#f4f6f9'],
      [0.34, '#8d939d'],
      [0.52, '#e3e6eb'],
      [0.7, '#6b7079'],
      [0.86, '#d6dae0'],
      [1, '#4f545c'],
    ].forEach(([o, c]) => g.addColorStop(o, c));
    path();
    ctx.strokeStyle = g;
    ctx.lineWidth = border;
    ctx.lineJoin = 'round';
    ctx.stroke();
    // Gloss: a soft light along the top of the frame.
    ctx.save();
    path();
    const shine = ctx.createLinearGradient(0, y - border, 0, y + h * 0.45);
    shine.addColorStop(0, 'rgba(255,255,255,0.55)');
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = shine;
    ctx.lineWidth = border * 0.45;
    ctx.stroke();
    ctx.restore();
    return;
  }
  path();
  ctx.strokeStyle = color;
  ctx.lineWidth = border;
  ctx.stroke();
}

/** Small S/A/B badge drawn on the canvas, in the site's rank colours. */
// Kept in its own colours on both cards, like the game's rank icon.
export const rankBadge = kept(function rankBadge(ctx, rank, cx, cy, r) {
  const stops = {
    S: ['#ffe866', '#ff9d3a', '#ff3d8f'],
    A: ['#ff7ad9', '#e04cff', '#9c46ff'],
    B: ['#c35bff', '#7f7dff', '#47d9ff'],
  }[rank];
  if (!stops) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#16181d';
  ctx.fill();
  ctx.strokeStyle = '#5a5f68';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  stops.forEach((c, i) => g.addColorStop(i / 2, c));
  ctx.font = `italic 900 ${Math.round(r * 1.35)}px ${BADGE}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#e6e8ec';
  ctx.fillStyle = g;
  ctx.strokeText(rank, cx + 0.5, cy + 1);
  ctx.fillText(rank, cx + 0.5, cy + 1);
  ctx.restore();
});

/**
 * The rank badge on the simplified card's cases: the site's rank colours in a
 * dark disc with a brushed silver rim, the letter centred on its own ink
 * (italic letters lean, so the box is measured rather than the advance).
 */
function caseRank(ctx, rank, cx, cy, r) {
  const stops = {
    S: ['#ffe866', '#ff9d3a', '#ff3d8f'],
    A: ['#ff7ad9', '#e04cff', '#9c46ff'],
    B: ['#c35bff', '#7f7dff', '#47d9ff'],
  }[rank];
  if (!stops) return;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#16181d';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  // Silver rim: a light-to-dark metal sweep, with a thin bright inner line.
  const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  [
    [0, '#f4f6f9'],
    [0.3, '#9aa0aa'],
    [0.5, '#e6e9ee'],
    [0.75, '#6d727b'],
    [1, '#c9cdd4'],
  ].forEach(([o, c]) => rim.addColorStop(o, c));
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.stroke();
  // Letter, centred on its drawn shape.
  ctx.font = `italic 900 ${Math.round(r * 1.25)}px ${BADGE}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(rank);
  const w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
  const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const tx = cx - w / 2 + m.actualBoundingBoxLeft;
  const ty = cy + h / 2 - m.actualBoundingBoxDescent;
  const g = ctx.createLinearGradient(cx, cy - h / 2, cx, cy + h / 2);
  stops.forEach((c, i) => g.addColorStop(i / 2, c));
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#e6e8ec';
  ctx.fillStyle = g;
  ctx.strokeText(rank, tx, ty);
  ctx.fillText(rank, tx, ty);
  ctx.restore();
}

/** Everything the layouts print about one Agent's gear. */
function gearOf(team, a) {
  const lo = loadoutOf(team, a.id);
  const w = lo.wEngine && W_ENGINE_BY_ID[lo.wEngine];
  const bonus = discBonuses(lo.discs);
  const four = bonus.four && DRIVE_DISC_BY_ID[bonus.four];
  const twos = bonus.twos.filter((id) => id !== bonus.four).map((id) => DRIVE_DISC_BY_ID[id].name);
  const statName = (m) => (m === 'Attribute DMG' ? `${ATTRIBUTE_BY_ID[a.attribute]?.name} DMG` : m);
  const main = (slot) => statName(lo.discs[slot - 1].main) ?? '—';
  return {
    mindscape: `M${lo.mindscape}${hasPotential(a.id) && lo.potential ? ` · Potential ${ROMAN[lo.potential]}` : ''}`,
    wEngine: w ? `${w.name} · P${lo.refinement}` : '—',
    wEngineRank: w?.rank ?? null,
    wEngineId: w && wEngineArtStem(w.id) ? w.id : null,
    fourId: four?.id ?? null,
    twoIds: bonus.twos.filter((id) => id !== bonus.four),
    setIds: [four?.id, ...bonus.twos.filter((id) => id !== bonus.four)].filter(Boolean),
    four: four?.name ?? '—',
    two: twos.join(' + ') || '—',
    discs: [four && `4 ${four.name}`, ...twos.map((n) => `2 ${n}`)].filter(Boolean).join(' + ') || 'No set bonuses',
    mains: [4, 5, 6].map((s) => `${s} ${main(s)}`).join(' · '),
    mainsShort: [4, 5, 6].map((s) => `${s} ${SHORT_STAT[lo.discs[s - 1].main] ?? main(s)}`).join(' · '),
    main,
  };
}

// Short stat names for tight spaces.
const SHORT_STAT = {
  'Anomaly Proficiency': 'AP',
  'Anomaly Mastery': 'AM',
  'CRIT Rate': 'CR',
  'CRIT DMG': 'CD',
  'Energy Regen': 'ER',
  'PEN Ratio': 'PEN%',
  'Attribute DMG': 'Elem DMG',
};

// Attribute and specialty icons (public/attributes, public/specialties).
// Variant attributes (Frost, Honed Edge, Auric Ink) use their base icon.
const ATTR_ICONS = new Set([
  'physical',
  'fire',
  'ice',
  'electric',
  'ether',
  'wind',
  'lumiflux',
  'sunbringer-fire',
  'frost',
  'honed-edge',
  'auric-ink',
]);
const attrIconId = (id) =>
  ATTR_ICONS.has(id) ? id : ATTR_ICONS.has(ATTRIBUTE_BY_ID[id]?.base) ? ATTRIBUTE_BY_ID[id].base : null;

/** Loads the attribute and specialty icons the given Agents need. */
export async function loadRoleIcons(base, agents) {
  const attr = {};
  const spec = {};
  await Promise.all(
    agents.filter(Boolean).flatMap((a) => [
      (async () => {
        const id = attrIconId(a.attribute);
        if (id && !(id in attr)) attr[id] = await loadImage(`${base}attributes/${id}.png`);
      })(),
      (async () => {
        if (a.specialty && !(a.specialty in spec))
          spec[a.specialty] = await loadImage(`${base}specialties/${a.specialty}.png`);
      })(),
    ]),
  );
  return { attr, spec };
}

/**
 * "[icon] Electric · [icon] Stun · S-Rank" at (x, baseline y), in the current
 * font and fill. Returns the width drawn.
 */
/** Who a Bangboo is for, from its Additional Ability (e.g. "Sunbringer", "2 Physical Agents"). */
function bangbooBestWith(bangboo) {
  const need = BANGBOO_SKILLS[bangboo.id]?.ability?.[1];
  if (need?.agent)
    return [need.agent]
      .flat()
      .map((id) => AGENT_BY_ID[id]?.name ?? id)
      .join(' or ');
  const text = need && needText(need).replace(/ in the squad$/, '');
  if (text) return text;
  const attr = ATTRIBUTE_BY_ID[bangboo.attribute];
  return attr ? `${attr.name} squads` : 'Any squad';
}

export function roleLine(ctx, a, icons, x, y, size, { rank = true } = {}) {
  let cx = x;
  const icon = (img) => {
    if (!img) return;
    ctx.drawImage(img, cx, y - size * 0.82, size, size);
    cx += size + 5;
  };
  const text = (t) => {
    ctx.fillText(t, cx, y);
    cx += ctx.measureText(t).width;
  };
  icon(icons?.attr[attrIconId(a.attribute)]);
  text(ATTRIBUTE_BY_ID[a.attribute]?.name ?? '');
  text('  ·  ');
  icon(icons?.spec[a.specialty]);
  text(SPECIALTY_BY_ID[a.specialty]?.name ?? '');
  if (rank && a.rank) text(`  ·  ${a.rank}-Rank`);
  return cx - x;
}

async function loadArt(team, base, artOpts = {}) {
  const arts = await Promise.all(team.members.map((id) => (id ? loadAgentArt(id, base, artOpts) : null)));
  const engines = {};
  await Promise.all(
    team.members.map(async (id) => {
      const lo = id && loadoutOf(team, id);
      const wid = lo?.wEngine;
      if (wid && wEngineArtStem(wid) && !engines[wid])
        engines[wid] = await loadImage(`${base}w-engines/${wEngineArtStem(wid)}.webp`);
    }),
  );
  const discs = {};
  const setIds = new Set();
  team.members.forEach((id) => {
    const a = id && AGENT_BY_ID[id];
    if (a) gearOf(team, a).setIds.forEach((s) => DISCS_WITH_ART.has(s) && setIds.add(s));
  });
  await Promise.all(
    [...setIds].map(async (s) => {
      discs[s] = await loadImage(`${base}discs/${s}.webp`);
    }),
  );
  const b = team.bangboo && BANGBOO_BY_ID[team.bangboo];
  const bArt = b ? await loadImage(`${base}bangboo/${BANGBOO_WITH_ART.has(b.id) ? b.id : 'placeholder'}.webp`) : null;
  const roles = await loadRoleIcons(
    base,
    team.members.map((id) => id && AGENT_BY_ID[id]),
  );
  const factions = {};
  await Promise.all(
    team.members.map(async (id) => {
      const f = id && shownFaction(AGENT_BY_ID[id]).logo;
      const src = f && factionLogo(f, base);
      if (src && !(f in factions)) factions[f] = await loadImage(src);
    }),
  );
  return { arts, bangboo: b, bArt, engines, discs, roles, factions };
}

/** W-Engine icon, scaled to fit a size×size box whose top-left is (x, y). */
export function engineIcon(ctx, img, x, y, size) {
  if (!img) return;
  const s = Math.min(size / img.width, size / img.height);
  const w = img.width * s;
  const h = img.height * s;
  ctx.drawImage(img, x + (size - w) / 2, y + (size - h) / 2, w, h);
}

/** Shrinks text from `size` down to `min` px until it fits `w`, then draws it (cut only if still too long). */
function fitText(ctx, text, x, y, w, size, min, weight = 600, family = FONT) {
  let px = size;
  ctx.font = `${weight} ${px}px ${family}`;
  while (px > min && ctx.measureText(text).width > w) {
    px -= 0.5;
    ctx.font = `${weight} ${px}px ${family}`;
  }
  ctx.fillText(fit(ctx, text, w), x, y);
}

/** A faded faction logo inside a panel (clipped to it), behind its content. */
function factionWatermark(ctx, img, clip, x, y, size, alpha = 0.2) {
  if (!img) return;
  ctx.save();
  roundRect(ctx, clip.x, clip.y, clip.w, clip.h, clip.r);
  ctx.clip();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, x, y, size, size);
  ctx.restore();
}

/** Drive Disc set art in a row from (x, y top); returns the width used. */
export function discIcons(ctx, discs, ids, x, y, size, gap = 4) {
  let w = 0;
  ids.forEach((id) => {
    const img = discs[id];
    if (!img) return;
    ctx.drawImage(img, x + w, y, size, size);
    w += size + gap;
  });
  return w;
}

function bangbooLine(ctx, b, bArt, x, y) {
  ctx.fillStyle = '#b5b5b5';
  ctx.font = `600 14px ${MONO}`;
  ctx.fillText('BANGBOO', x, y);
  let bx = x + 100;
  if (bArt) {
    const h = 44;
    const w = (bArt.width / bArt.height) * h;
    ctx.drawImage(bArt, bx, y - 27, w, h);
    bx += w + 10;
  }
  ctx.fillStyle = '#f2f2f2';
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText(b ? `${b.name}${b.rank ? ` · ${b.rank}-Rank` : ''}` : 'None', bx, y + 1);
}

// ---------- layouts ----------

async function drawColumns(ctx, W, H, team, base) {
  await header(ctx, W, team, base);
  const { arts, bangboo, bArt, engines, discs, roles, factions } = await loadArt(team, base);
  const colW = 352;
  const gap = 22;
  const top = 168;
  team.members.forEach((id, i) => {
    const x = 40 + i * (colW + gap);
    const a = id && AGENT_BY_ID[id];
    ctx.fillStyle = 'rgba(24,24,24,0.92)';
    roundRect(ctx, x, top, colW, 360, 14);
    ctx.fill();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.stroke();
    if (!a) {
      ctx.fillStyle = '#555';
      ctx.font = `500 18px ${FONT}`;
      ctx.fillText('Empty slot', x + 24, top + 50);
      return;
    }
    const color = ATTRIBUTE_BY_ID[a.attribute]?.color ?? '#888';
    factionWatermark(
      ctx,
      factions[shownFaction(a).logo],
      { x, y: top, w: colW, h: 360, r: 14 },
      x + colW - 210,
      top + 140,
      240,
    );
    ctx.fillStyle = color;
    roundRect(ctx, x, top, colW, 5, 2);
    ctx.fill();

    // Portrait, about 15% bigger than before.
    slantedArt(ctx, {
      x: x + 20,
      y: top + 18,
      w: 86,
      h: 106,
      lean: 16,
      art: arts[i],
      agent: a,
      color,
      border: 5,
      metal: true,
    });

    ctx.fillStyle = '#f2f2f2';
    fitText(ctx, a.name, x + 122, top + 62, colW - 140, 22, 15, 700);
    ctx.fillStyle = '#bdbdbd';
    ctx.font = `500 15px ${FONT}`;
    roleLine(ctx, a, roles, x + 120, top + 88, 18, { rank: false });

    const g = gearOf(team, a);
    const rows = [
      ['Mindscape', g.mindscape],
      ['W-Engine', g.wEngine],
      ['4-piece', g.four],
      ['2-piece', g.two],
      ['Slot 4', g.main(4)],
      ['Slot 5', g.main(5)],
      ['Slot 6', g.main(6)],
    ];
    rows.forEach(([k, v], r) => {
      const y = top + 148 + r * 31;
      ctx.fillStyle = '#b5b5b5';
      ctx.font = `600 13px ${MONO}`;
      ctx.fillText(k.toUpperCase(), x + 22, y);
      const icon = k === 'W-Engine' && g.wEngineId && engines[g.wEngineId];
      if (icon) engineIcon(ctx, icon, x + 120, y - 23, 32);
      const setIds = k === '4-piece' ? [g.fourId].filter(Boolean) : k === '2-piece' ? g.twoIds : [];
      const dw = setIds.length ? discIcons(ctx, discs, setIds, x + 122, y - 22, 28, 4) : 0;
      const ix = icon ? 38 : dw ? dw + 6 : 0;
      ctx.fillStyle = '#f2f2f2';
      fitText(ctx, v, x + 122 + ix, y, colW - 136 - ix, 17, 11);
    });
  });
  bangbooLine(ctx, bangboo, bArt, 40, 572);
  await footer(ctx, W, H, team, base);
}

async function drawSquad(ctx, W, H, team, base) {
  // The header is short here: the QR code goes under the Bangboo instead.
  await header(ctx, W, team, base, { titleSize: 44, qr: false });
  const { arts, bangboo, bArt, engines, discs, roles, factions } = await loadArt(team, base, { stack: [262, 244] });
  // Three big leaning cards, then the Bangboo disc, like the squad screen.
  const cardW = 262;
  const artH = 244;
  const lean = 46;
  const gap = 28;
  const top = 136;
  team.members.forEach((id, i) => {
    const x = 52 + i * (cardW + gap);
    const a = id && AGENT_BY_ID[id];
    // Dark card behind the art and footer.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + lean, top - 8);
    ctx.lineTo(x + cardW + 10, top - 8);
    ctx.lineTo(x + cardW + 10 - lean - 14, top + artH + 76);
    ctx.lineTo(x - 14, top + artH + 76);
    ctx.closePath();
    ctx.fillStyle = '#161616';
    ctx.fill();
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    if (!a) {
      ctx.fillStyle = '#555';
      ctx.font = `800 20px ${FONT}`;
      ctx.fillText('+ EMPTY', x + 70, top + artH / 2);
      return;
    }
    const color = ATTRIBUTE_BY_ID[a.attribute]?.color ?? '#888';
    slantedArt(ctx, {
      x,
      y: top,
      w: cardW,
      h: artH,
      lean,
      art: arts[i],
      agent: a,
      color,
      border: 7,
      radius: 14,
      metal: true,
    });
    rankBadge(ctx, a.rank, x + cardW - lean - 26, top + artH - 26, 15);

    // Footer: name and specialty, italic like the game.
    const fy = top + artH + 30;
    ctx.save();
    ctx.transform(1, 0, -0.18, 1, 0, 0);
    const sx = x + 6 + 0.18 * fy;
    ctx.fillStyle = '#f2f2f2';
    ctx.font = `800 24px ${FONT}`;
    const flogo = factions[shownFaction(a).logo];
    ctx.fillText(fit(ctx, shortName(a), cardW - (flogo ? 90 : 40)), sx, fy);
    ctx.fillStyle = '#cfcfcf';
    ctx.font = `800 15px ${FONT}`;
    roleLine(ctx, a, roles, sx, fy + 24, 17, { rank: false });
    ctx.restore();
    // Faction badge beside the name, clear of the attribute and specialty line under it.
    if (flogo) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 6;
      ctx.drawImage(flogo, x + cardW - 80, fy - 31, 34, 34);
      ctx.restore();
    }

    // Gear under the card.
    const g = gearOf(team, a);
    const gy = top + artH + 108;
    const icon = g.wEngineId && engines[g.wEngineId];
    const ix = icon ? 40 : 0;
    if (icon) engineIcon(ctx, icon, x - 12, gy - 24, 36);
    ctx.fillStyle = '#f2f2f2';
    fitText(ctx, g.wEngine, x - 10 + ix, gy, cardW - 4 - ix, 17, 12.5, 700);
    // Each disc set on its own line: "4 Set" then "2 Set".
    const sets = [g.fourId && [4, g.fourId], ...g.twoIds.map((sid) => [2, sid])].filter(Boolean).slice(0, 2);
    let ly = gy + 28;
    ctx.fillStyle = '#d6d6d6';
    if (!sets.length) {
      ctx.font = `500 15px ${FONT}`;
      ctx.fillText('No set bonuses', x - 10, ly);
      ly += 26;
    }
    sets.forEach(([n, sid]) => {
      const dw = discIcons(ctx, discs, [sid], x - 10, ly - 19, 24);
      const tx = x - 10 + (dw ? dw + 4 : 0);
      ctx.fillStyle = '#d6d6d6';
      fitText(ctx, `${n} ${DRIVE_DISC_BY_ID[sid]?.name ?? ''}`, tx, ly, cardW - 4 - (tx - x + 10), 15, 12, 500);
      ly += 27;
    });
    ctx.fillStyle = '#b5b5b5';
    fitText(ctx, `${g.mindscape} · ${g.mainsShort}`, x - 10, ly, cardW - 4, 14, 11, 600, MONO);
  });

  // Bangboo disc.
  const cx = 52 + 3 * (cardW + gap) + 60;
  const cy = top + 170;
  ctx.beginPath();
  ctx.arc(cx, cy, 70, 0, Math.PI * 2);
  ctx.fillStyle = '#161616';
  ctx.fill();
  if (bArt) {
    // Zoomed in on the head and upper body, cropped to the disc.
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 66, 0, Math.PI * 2);
    ctx.clip();
    const h = 210;
    const w = (bArt.width / bArt.height) * h;
    const [fx, fy] = BANGBOO_FOCUS[BANGBOO_WITH_ART.has(bangboo.id) ? bangboo.id : 'placeholder'] ?? DEFAULT_FOCUS;
    ctx.drawImage(bArt, cx - fx * w, cy - fy * h, w, h);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 70, 0, Math.PI * 2);
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#2a2a2a';
  ctx.stroke();
  if (!bArt) {
    ctx.fillStyle = '#555';
    ctx.font = `800 40px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(bangboo ? bangboo.name.slice(0, 1) : '+', cx, cy + 14);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#bdbdbd';
  ctx.font = `500 13px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText('BANGBOO', cx, cy + 98);
  ctx.fillStyle = '#f2f2f2';
  ctx.font = `700 17px ${FONT}`;
  ctx.fillText(bangboo ? fit(ctx, bangboo.name, 150) : 'None', cx, cy + 122);
  ctx.textAlign = 'left';
  drawQR(ctx, qrText(encodeCardCode(team, loadoutOf)), cx - 55, cy + 142, 110);
  await footer(ctx, W, H, team, base, { qr: false });
}

async function drawSquare(ctx, W, H, team, base) {
  await header(ctx, W, team, base);
  const { arts, bangboo, bArt, engines, discs, roles, factions } = await loadArt(team, base);
  const top = 170;
  const rowH = 238;
  team.members.forEach((id, i) => {
    const y = top + i * (rowH + 14);
    const a = id && AGENT_BY_ID[id];
    ctx.fillStyle = 'rgba(24,24,24,0.92)';
    roundRect(ctx, 40, y, W - 80, rowH, 16);
    ctx.fill();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.stroke();
    if (!a) {
      ctx.fillStyle = '#555';
      ctx.font = `500 20px ${FONT}`;
      ctx.fillText('Empty slot', 70, y + rowH / 2 + 7);
      return;
    }
    const color = ATTRIBUTE_BY_ID[a.attribute]?.color ?? '#888';
    factionWatermark(
      ctx,
      factions[shownFaction(a).logo],
      { x: 40, y, w: W - 80, h: rowH, r: 16 },
      W - 80 - 200,
      y - 10,
      rowH + 20,
    );
    ctx.fillStyle = color;
    roundRect(ctx, 40, y, 6, rowH, 3);
    ctx.fill();
    slantedArt(ctx, {
      x: 64,
      y: y + 18,
      w: 170,
      h: rowH - 36,
      lean: 30,
      art: arts[i],
      agent: a,
      color,
      radius: 10,
      border: 7,
      metal: true,
    });
    // In the open corner beside the frame's slanted bottom-right edge.
    rankBadge(ctx, a.rank, 64 + 170 - 30 + 22, y + rowH - 30, 14);

    const tx = 262;
    ctx.fillStyle = '#f2f2f2';
    ctx.font = `700 30px ${FONT}`;
    ctx.fillText(fit(ctx, a.name, W - tx - 70), tx, y + 52);
    ctx.fillStyle = '#bdbdbd';
    ctx.font = `500 17px ${FONT}`;
    roleLine(ctx, a, roles, tx, y + 82, 20);

    const g = gearOf(team, a);
    const rows = [
      ['W-Engine', g.wEngine],
      ['Mindscape', g.mindscape],
      ['Discs', g.discs],
      ['Main stats', g.mains],
    ];
    rows.forEach(([k, v], r) => {
      const ry = y + 124 + r * 31;
      ctx.fillStyle = '#b5b5b5';
      ctx.font = `600 14px ${MONO}`;
      ctx.fillText(k.toUpperCase(), tx, ry);
      const icon = k === 'W-Engine' && g.wEngineId && engines[g.wEngineId];
      if (icon) engineIcon(ctx, icon, tx + 140, ry - 25, 34);
      const dw = k === 'Discs' ? discIcons(ctx, discs, g.setIds, tx + 142, ry - 23, 30, 5) : 0;
      const ix = (icon ? 44 : dw ? dw + 8 : 0) + 12;
      ctx.fillStyle = '#f2f2f2';
      ctx.font = `600 19px ${FONT}`;
      ctx.fillText(fit(ctx, v, W - tx - 200 - ix), tx + 130 + ix, ry);
    });
  });
  bangbooLine(ctx, bangboo, bArt, 40, top + 3 * (rowH + 14) + 30);
  await footer(ctx, W, H, team, base);
}

// ---------- simplified: the Random Play shelf ----------

const YELLOW = '#ffd84d';
// Anton, the tall poster face of video covers (loaded with the site's fonts).
const VHS = 'Anton, "Arial Narrow", sans-serif';

/** Text with letter spacing where the browser supports it. */
function spaced(ctx, text, x, y, px) {
  const had = 'letterSpacing' in ctx;
  if (had) ctx.letterSpacing = `${px}px`;
  ctx.fillText(text, x, y);
  const w = ctx.measureText(text).width;
  if (had) ctx.letterSpacing = '0px';
  return w;
}

/** A row of sprocket holes across (horizontal) or down (vertical) a strip. */
function sprockets(ctx, x, y, w, h, vertical) {
  ctx.fillStyle = vertical ? '#0a0a0a' : '#050505';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = vertical ? '#3a3a3a' : '#2a2a2a';
  if (vertical) {
    const n = 9;
    const step = h / n;
    for (let i = 0; i < n; i += 1) {
      roundRect(ctx, x + (w - 6) / 2, y + i * step + (step - 8) / 2, 6, 8, 1.5);
      ctx.fill();
    }
  } else {
    for (let cx = x + 10; cx < x + w; cx += 30) {
      roundRect(ctx, cx, y + 5, 16, 10, 2);
      ctx.fill();
    }
  }
}

/**
 * The "NOW SHOWING" cinema ticket centred on (cx, cy): an asphalt-dark ticket with
 * serrated ends, a film-frame camera mark, the synergy score and rank, a
 * details line, and NOW SHOWING up a safety-yellow stub.
 */
// The ticket, tapes and rental slips are props, so they keep their own colours
// on the Light card too (kept(): see cardTheme.js).
const ticket = kept(function ticket(ctx, cx, cy, deg, { syn, admit }) {
  const w = 268;
  const h = 86;
  const stub = 62;
  // Urban colours: asphalt body, safety-yellow stub and score, street-sign white.
  const BODY = '#1f1f22';
  const CREAM = '#f1efe9';
  const STUB = YELLOW;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((deg * Math.PI) / 180);
  const x = -w / 2;
  const y = -h / 2;
  // Outline with little bites down both ends, like a torn roll ticket.
  const path = new Path2D();
  const bite = 3.2;
  const step = (h - 8) / 9;
  path.moveTo(x, y);
  path.lineTo(x + w, y);
  for (let i = 0; i < 9; i += 1) path.arc(x + w, y + 4 + step * (i + 0.5), bite, -Math.PI / 2, Math.PI / 2, true);
  path.lineTo(x + w, y + h);
  path.lineTo(x, y + h);
  for (let i = 8; i >= 0; i -= 1) path.arc(x, y + 4 + step * (i + 0.5), bite, Math.PI / 2, -Math.PI / 2, true);
  path.closePath();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = BODY;
  ctx.fill(path);
  ctx.shadowColor = 'transparent';
  ctx.save();
  ctx.clip(path);
  // Grain on the asphalt, a hazard stripe along the foot, then the stub.
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let gy = y + 2; gy < y + h; gy += 3)
    for (let gx = x + ((gy * 7) % 5); gx < x + w - stub; gx += 6) ctx.fillRect(gx, gy, 1, 1);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y + h - 6, w - stub, 6);
  ctx.clip();
  ctx.fillStyle = STUB;
  ctx.fillRect(x, y + h - 6, w - stub, 6);
  ctx.fillStyle = '#111';
  for (let hx = x - 10; hx < x + w; hx += 12) {
    ctx.beginPath();
    ctx.moveTo(hx, y + h);
    ctx.lineTo(hx + 6, y + h - 6);
    ctx.lineTo(hx + 12, y + h - 6);
    ctx.lineTo(hx + 6, y + h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = STUB;
  ctx.fillRect(x + w - stub, y, stub, h);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.stroke(path);
  // Film-frame camera mark.
  const fx = x + 16;
  const fy = y + 14;
  const fs = 40;
  ctx.fillStyle = CREAM;
  ctx.fillRect(fx, fy, fs, fs);
  ctx.fillStyle = BODY;
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(fx + 2, fy + 3 + i * 7.6, 3, 4);
    ctx.fillRect(fx + fs - 5, fy + 3 + i * 7.6, 3, 4);
  }
  ctx.fillRect(fx + 8, fy + 3, fs - 16, fs - 6);
  ctx.fillStyle = CREAM;
  [fx + 15, fx + 25].forEach((rx) => {
    ctx.beginPath();
    ctx.arc(rx, fy + 11, 4.6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = BODY;
  [fx + 15, fx + 25].forEach((rx) => {
    ctx.beginPath();
    ctx.arc(rx, fy + 11, 1.6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = CREAM;
  roundRect(ctx, fx + 11, fy + 18, 15, 12, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(fx + 26, fy + 24);
  ctx.lineTo(fx + 31, fy + 19);
  ctx.lineTo(fx + 31, fy + 29);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = BODY;
  ctx.beginPath();
  ctx.moveTo(fx + 16.5, fy + 21);
  ctx.lineTo(fx + 21.5, fy + 24);
  ctx.lineTo(fx + 16.5, fy + 27);
  ctx.closePath();
  ctx.fill();
  // Main part: the synergy score, big, with its rank; one line of details under it.
  const tx = fx + fs + 14;
  if (syn) {
    ctx.fillStyle = '#bdbdbd';
    ctx.font = `700 8.5px ${MONO}`;
    spaced(ctx, 'SYNERGY', tx, y + 22, 2);
    ctx.fillStyle = YELLOW;
    ctx.font = `400 36px ${VHS}`;
    const score = String(syn.score);
    ctx.fillText(score, tx, y + 58);
    const sw0 = ctx.measureText(score).width;
    ctx.fillStyle = CREAM;
    ctx.font = `600 12px ${MONO}`;
    ctx.fillText('/100', tx + sw0 + 4, y + 58);
    // Rank in the site's rank colours, beside the score.
    const rk = syn.rank.replace('+', '');
    if (['S', 'A', 'B'].includes(rk)) rankBadge(ctx, rk, tx + sw0 + 56, y + 45, 12);
    else {
      ctx.fillStyle = CREAM;
      ctx.font = `400 20px ${VHS}`;
      ctx.fillText(syn.rank, tx + sw0 + 48, y + 52);
    }
  } else {
    ctx.fillStyle = YELLOW;
    ctx.font = `400 26px ${VHS}`;
    ctx.fillText('STAFF PICK', tx, y + 52);
  }
  ctx.fillStyle = CREAM;
  ctx.font = `700 8.5px ${MONO}`;
  spaced(ctx, `ADMIT ${admit || 1}  ·  RANDOM PLAY`, x + 16, y + 72, 1);
  // Stub: NOW SHOWING up the side, in black on safety yellow.
  ctx.save();
  ctx.translate(x + w - stub / 2, 0);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#111';
  ctx.textAlign = 'center';
  ctx.font = `400 19px ${VHS}`;
  ctx.fillText('NOW', 0, -4);
  ctx.fillText('SHOWING', 0, 15);
  ctx.restore();
  ctx.restore();
});

/** Hex colour to [h, s, l] (0–360, 0–100, 0–100). */
function hexHsl(hex) {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, sat * 100, l * 100];
}

/**
 * One VHS case standing on the shelf, face out: a black clamshell with a
 * hinge, the printed sleeve behind a clear plastic window (art, VHS logo,
 * title block) and a rank sticker. `who` is { name, sub, rank, color,
 * icons: [img], art, logo, bangboo, onField, tag }, or null for an empty slot.
 */
const CASE_W = 188;
const CASE_H = 252;
const vhsCase = kept(function vhsCase(ctx, x, y, who) {
  const W0 = CASE_W;
  const H0 = CASE_H;
  const R = 9;
  // The case stands square to the viewer and is extruded back up and to the
  // right, so the side and top line up with the rounded front corners.
  const DX = 14;
  const DY = -7;
  ctx.save();
  ctx.translate(x, y + 1);
  // Contact shadow on the shelf.
  const cs = ctx.createRadialGradient(W0 / 2 + 8, H0 + 2, 0, W0 / 2 + 8, H0 + 2, W0 * 0.62);
  cs.addColorStop(0, 'rgba(0,0,0,0.75)');
  cs.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = cs;
  ctx.save();
  ctx.scale(1, 0.16);
  ctx.fillRect(-20, (H0 - 40) / 0.16, W0 + 60, 80 / 0.16);
  ctx.restore();
  // Body: copies of the rounded front stacked from the back, so every corner turns cleanly.
  const steps = 14;
  for (let k = steps; k >= 1; k -= 1) {
    const t = k / steps;
    const v = Math.round(14 + (1 - t) * 10);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    roundRect(ctx, DX * t, DY * t, W0, H0, R);
    ctx.fill();
  }
  // Top face catches the light.
  const topG = ctx.createLinearGradient(0, DY, 0, 0);
  topG.addColorStop(0, 'rgba(255,255,255,0.16)');
  topG.addColorStop(1, 'rgba(255,255,255,0.04)');
  ctx.fillStyle = topG;
  ctx.beginPath();
  ctx.moveTo(R, 0);
  ctx.lineTo(R + DX, DY);
  ctx.lineTo(W0 - R + DX, DY);
  ctx.lineTo(W0 - R, 0);
  ctx.closePath();
  ctx.fill();
  // Spine printed on the right side, skewed to follow the depth, in shade.
  ctx.save();
  ctx.transform(1, DY / DX, 0, 1, W0, 0);
  ctx.beginPath();
  ctx.rect(0, R, DX, H0 - 2 * R);
  ctx.clip();
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(0, 0, DX, H0);
  if (who) {
    // Printed in the Agent's attribute colour, with the name at the top and SilverStarneo in the middle.
    const col = who.color || '#888888';
    const sg = ctx.createLinearGradient(0, 0, 0, H0);
    sg.addColorStop(0, col);
    sg.addColorStop(1, `hsl(${hexHsl(col)[0]}, 45%, 24%)`);
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, DX, H0);
    const ink = hexHsl(col)[2] > 55 ? '#111' : '#f7f7f7';
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, H0 * 0.42, DX, 1);
    ctx.fillRect(0, H0 * 0.82, DX, 1);
    ctx.save();
    // Rotated a quarter turn, letters rise towards +x, so the baseline sits left of centre.
    ctx.translate(DX / 2 - 4, R + 8);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = ink;
    ctx.font = `400 11px ${VHS}`;
    ctx.fillText(fit(ctx, who.name.toUpperCase(), H0 * 0.42 - R - 14), 0, 0);
    ctx.restore();
    ctx.save();
    ctx.translate(DX / 2 - 3, H0 * 0.62);
    ctx.rotate(Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = hexHsl(col)[2] > 55 ? '#111' : '#f2f2f2';
    ctx.font = `700 8px ${MONO}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '1px';
    ctx.fillText('SilverStarneo', 0, 0);
    ctx.restore();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(2.5, H0 - R - 16, DX - 5, 11);
    ctx.fillStyle = ink;
    ctx.font = `400 6.5px ${VHS}`;
    ctx.textAlign = 'center';
    ctx.fillText('VHS', DX / 2, H0 - R - 8);
    ctx.textAlign = 'left';
  }
  // A light shade only, so the print stays readable while the side still turns from the light.
  const shade = ctx.createLinearGradient(0, 0, DX, 0);
  shade.addColorStop(0, 'rgba(0,0,0,0.08)');
  shade.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, DX, H0);
  ctx.restore();
  // Shell.
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 10;
  const shell = ctx.createLinearGradient(0, 0, W0, 0);
  shell.addColorStop(0, '#0d0d0d');
  shell.addColorStop(0.08, '#262626');
  shell.addColorStop(1, '#161616');
  ctx.fillStyle = shell;
  roundRect(ctx, 0, 0, W0, H0, 9);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Bevel: light catches the top-left edge, the bottom-right falls into shade.
  const bevel = ctx.createLinearGradient(0, 0, W0, H0);
  bevel.addColorStop(0, 'rgba(255,255,255,0.35)');
  bevel.addColorStop(0.45, 'rgba(255,255,255,0.05)');
  bevel.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.strokeStyle = bevel;
  ctx.lineWidth = 2;
  roundRect(ctx, 1.5, 1.5, W0 - 3, H0 - 3, 8);
  ctx.stroke();
  // Hinge on the left: raised ridges.
  for (let hy = 16; hy < H0 - 16; hy += 6) {
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(3, hy, 7, 3);
    ctx.fillStyle = '#2c2c2c';
    ctx.fillRect(3, hy + 3, 7, 1);
  }
  // The sleeve under the clear window.
  const sx = 14;
  const sy = 7;
  const sw = W0 - sx - 7;
  const sh = H0 - 14;
  ctx.save();
  roundRect(ctx, sx, sy, sw, sh, 4);
  ctx.clip();
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(sx, sy, sw, sh);
  if (who) {
    // The site's Agent card layers: slate gradient, attribute glow, dots, faded faction logo.
    const g = ctx.createLinearGradient(0, sy, 0, sy + sh);
    g.addColorStop(0, '#2a3442');
    g.addColorStop(1, '#1d232c');
    ctx.fillStyle = g;
    ctx.fillRect(sx, sy, sw, sh);
    const glow = ctx.createRadialGradient(sx + sw / 2, sy + sh, 0, sx + sw / 2, sy + sh, sh * 0.9);
    glow.addColorStop(0, `${who.color}80`);
    glow.addColorStop(1, `${who.color}00`);
    ctx.fillStyle = glow;
    ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let dy = sy + 2; dy < sy + sh; dy += 5)
      for (let dx = sx + 2; dx < sx + sw; dx += 5) ctx.fillRect(dx, dy, 1, 1);
    if (who.logo) {
      ctx.globalAlpha = 0.34;
      const ls = Math.min((sw * 1.05) / who.logo.width, (sh * 0.75) / who.logo.height);
      const lw = who.logo.width * ls;
      ctx.drawImage(who.logo, sx + (sw - lw) / 2, sy + sh * 0.24, lw, who.logo.height * ls);
      ctx.globalAlpha = 1;
    }
    if (who.art) {
      const ah = sh * (who.bangboo ? 0.66 : 0.76);
      const aw = (who.art.width / who.art.height) * ah;
      ctx.drawImage(who.art, sx + (sw - aw) / 2, sy + sh - ah - 18, aw, ah);
    }
    // The faction logo again as a clear badge in the corner, over the art.
    if (who.logo) {
      const bs = 34;
      const ls = Math.min(bs / who.logo.width, bs / who.logo.height);
      const bw = who.logo.width * ls;
      const bh = who.logo.height * ls;
      const bx = sx + sw - 8 - bs;
      const by = sy + sh - 24 - bs;
      ctx.save();
      ctx.fillStyle = 'rgba(10,10,10,0.72)';
      ctx.beginPath();
      ctx.arc(bx + bs / 2, by + bs / 2, bs / 2 + 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 4;
      ctx.drawImage(who.logo, bx + (bs - bw) / 2, by + (bs - bh) / 2, bw, bh);
      ctx.restore();
    }
    // Tagline along the foot.
    const fade = ctx.createLinearGradient(0, sy + sh - 34, 0, sy + sh);
    fade.addColorStop(0, 'rgba(0,0,0,0)');
    fade.addColorStop(1, 'rgba(0,0,0,0.8)');
    ctx.fillStyle = fade;
    ctx.fillRect(sx, sy + sh - 34, sw, 34);
    ctx.fillStyle = YELLOW;
    ctx.fillRect(sx, sy + sh - 20, 3, 14);
    ctx.fillStyle = '#f2f2f2';
    ctx.font = `700 8.5px ${MONO}`;
    spaced(ctx, fit(ctx, who.foot ?? '', sw - 30), sx + 9, sy + sh - 9, 1);
    // Top: outlined VHS mark and the type icons.
    const topFade = ctx.createLinearGradient(0, sy, 0, sy + 66);
    topFade.addColorStop(0, 'rgba(10,12,16,0.85)');
    topFade.addColorStop(1, 'rgba(10,12,16,0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(sx, sy, sw, 66);
    ctx.strokeStyle = '#f2f2f2';
    ctx.lineWidth = 1.2;
    roundRect(ctx, sx + 7, sy + 7, 34, 15, 2);
    ctx.stroke();
    ctx.fillStyle = '#f2f2f2';
    ctx.font = `400 11px ${VHS}`;
    ctx.textAlign = 'center';
    ctx.fillText('VHS', sx + 24, sy + 19);
    ctx.textAlign = 'left';
    // The Agent on field is the lead: LEAD in gold beside the VHS mark.
    if (who.onField) {
      ctx.save();
      ctx.font = `400 15px ${VHS}`;
      const gl = ctx.createLinearGradient(0, sy + 6, 0, sy + 21);
      gl.addColorStop(0, '#ffe680');
      gl.addColorStop(1, '#f2b72a');
      ctx.fillStyle = gl;
      spaced(ctx, 'LEAD', sx + 48, sy + 20, 1.2);
      ctx.restore();
    }
    (who.icons ?? [])
      .filter(Boolean)
      .reverse()
      .forEach((img, i) => {
        const ix = sx + sw - 6 - 18 - i * 21;
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(ix + 9, sy + 14, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(img, ix + 1.5, sy + 6.5, 15, 15);
      });
    // Title.
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#ffffff';
    fitText(ctx, who.name.toUpperCase(), sx + 8, sy + 52, sw - 46, 28, 15, 400, VHS);
    ctx.restore();
  } else {
    ctx.fillStyle = '#555';
    ctx.font = `400 20px ${VHS}`;
    ctx.textAlign = 'center';
    ctx.fillText('NO TAPE', sx + sw / 2, sy + sh / 2);
    ctx.textAlign = 'left';
  }
  // Clear plastic: a soft diagonal glare and a bright top edge.
  const glare = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
  glare.addColorStop(0, 'rgba(255,255,255,0.16)');
  glare.addColorStop(0.28, 'rgba(255,255,255,0.03)');
  glare.addColorStop(0.5, 'rgba(255,255,255,0)');
  glare.addColorStop(0.72, 'rgba(255,255,255,0.06)');
  glare.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glare;
  ctx.fillRect(sx, sy, sw, sh);
  // Soft light from above, fading down the cover, and a little shade at the foot.
  const lit = ctx.createLinearGradient(0, sy, 0, sy + sh);
  lit.addColorStop(0, 'rgba(255,240,205,0.14)');
  lit.addColorStop(0.35, 'rgba(255,240,205,0)');
  lit.addColorStop(0.8, 'rgba(0,0,0,0)');
  lit.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = lit;
  ctx.fillRect(sx, sy, sw, sh);
  // A diagonal glint across the plastic.
  ctx.beginPath();
  ctx.moveTo(sx + sw * 0.55, sy);
  ctx.lineTo(sx + sw * 0.7, sy);
  ctx.lineTo(sx + sw * 0.2, sy + sh);
  ctx.lineTo(sx + sw * 0.05, sy + sh);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  roundRect(ctx, sx + 0.5, sy + 0.5, sw - 1, sh - 1, 4);
  ctx.stroke();
  if (who?.rank) caseRank(ctx, who.rank, W0 - 26, 50, 14);
  if (who?.tag) {
    ctx.font = `700 10px ${MONO}`;
    const tw = ctx.measureText(who.tag).width + 22;
    ctx.fillStyle = YELLOW;
    roundRect(ctx, (W0 - tw) / 2, H0 + 13, tw, 18, 3);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.textAlign = 'center';
    ctx.fillText(who.tag, W0 / 2, H0 + 26);
    ctx.textAlign = 'left';
  }
  ctx.restore();
});

/** Wraps text into at most `lines` lines of `w`, the last one cut with "…" if needed. */
function wrapLines(ctx, text, w, lines) {
  const out = [];
  let cur = '';
  for (const word of text.split(' ')) {
    const t = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(t).width <= w || !cur) cur = t;
    else {
      out.push(cur);
      cur = word;
    }
  }
  if (cur) out.push(cur);
  if (out.length > lines) out.splice(lines - 1, out.length, out.slice(lines - 1).join(' '));
  return out.map((l) => fit(ctx, l, w));
}

// Rank colours for gear tiles (W-Engines and discs).
const RANK_EDGE = { S: '#f2a93b', A: '#b56cff', B: '#3fa7ff' };

/**
 * A rental slip: paper with a notched top edge and the title, then
 * `body(x, y, w)` draws the contents below the dashed line.
 */
const slip = kept(function slip(ctx, x, y, w, h, title, no, body, bgColor) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#f0eee8';
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  // The punched holes show the wall behind, so they follow the card's colours.
  ctx.fillStyle = ctx.cardTheme === 'light' ? lightColor(bgColor) : bgColor;
  for (let nx = x + 6; nx < x + w; nx += 12) {
    ctx.beginPath();
    ctx.arc(nx, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1b1b1b';
  fitText(ctx, title.toUpperCase(), x + 14, y + 30, w - 110, 20, 14, 400, VHS);
  ctx.fillStyle = '#666';
  ctx.font = `600 10px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText(no, x + w - 14, y + 29);
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#999';
  ctx.setLineDash([4, 3]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 40);
  ctx.lineTo(x + w - 14, y + 40);
  ctx.stroke();
  ctx.setLineDash([]);
  body?.(x + 14, y + 48, w - 28);
});

/** Small tag pills in a row from (x, baseline y); `tags` are { text, color, filled }. */
function tagPills(ctx, tags, x, y, maxW) {
  ctx.font = `700 9.5px ${MONO}`;
  let cx = x;
  tags.forEach((t) => {
    const w = ctx.measureText(t.text).width + 12;
    if (cx + w > x + maxW) return;
    roundRect(ctx, cx, y - 10, w, 15, 4);
    if (t.filled) {
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.fillStyle = '#fff';
    } else {
      ctx.strokeStyle = t.color;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = t.color;
    }
    ctx.fillText(t.text, cx + 6, y + 1);
    cx += w + 5;
  });
}

/** The W-Engine as a framed tile with a rank edge, its name beside it, then tags (rank, refinement, SIG). */
function engineBlock(ctx, x, y, w, { img, name, rank, sig, refinement }) {
  const S = 52;
  ctx.fillStyle = '#e2ddd2';
  roundRect(ctx, x, y, S, S, 6);
  ctx.fill();
  ctx.strokeStyle = RANK_EDGE[rank] ?? '#aaa';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  if (img) engineIcon(ctx, img, x + 4, y + 4, S - 8);
  const tx = x + S + 12;
  const tw = w - S - 12;
  ctx.fillStyle = '#7a6a2a';
  ctx.font = `700 9.5px ${MONO}`;
  spaced(ctx, 'W-ENGINE', tx, y + 9, 0.8);
  ctx.fillStyle = '#1b1b1b';
  ctx.font = `700 13px ${FONT}`;
  wrapLines(ctx, name, tw, 2).forEach((l, i) => ctx.fillText(l, tx, y + 24 + i * 14));
  if (rank)
    tagPills(
      ctx,
      [
        { text: `${rank}-RANK`, color: { S: '#b9771a', A: '#8a3fd1', B: '#1f78c8' }[rank] ?? '#666' },
        { text: `P${refinement}`, color: '#555' },
        ...(sig ? [{ text: 'SIG', color: '#1f8a4c', filled: true }] : []),
      ],
      tx,
      y + 52,
      tw,
    );
}

/** Disc sets as record icons with a 4 or 2 count badge, each with its name. */
function discBlock(ctx, x, y, w, sets, discs) {
  const D = 26;
  if (!sets.length) {
    ctx.fillStyle = '#7a6a2a';
    ctx.font = `700 9.5px ${MONO}`;
    spaced(ctx, 'DISCS', x, y + 18, 0.8);
    ctx.fillStyle = '#1b1b1b';
    ctx.font = `500 11.5px ${MONO}`;
    ctx.fillText('No set bonuses', x + 70, y + 18);
    return;
  }
  sets.slice(0, 2).forEach((st, i) => {
    const cy = y + i * (D + 3);
    const img = discs[st.id];
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + D / 2, cy + D / 2, D / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#1b1b1b';
    ctx.fill();
    if (img) {
      ctx.clip();
      ctx.drawImage(img, x, cy, D, D);
    }
    ctx.restore();
    ctx.fillStyle = st.n === 4 ? YELLOW : '#d9d4c7';
    ctx.beginPath();
    ctx.arc(x + D - 1, cy + D - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1b1b1b';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#111';
    ctx.font = `700 9px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(st.n), x + D - 1, cy + D - 0.8);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1b1b1b';
    fitText(ctx, st.name, x + D + 10, cy + D / 2 + 4, w - D - 10, 12, 9.5, st.n === 4 ? 700 : 500, FONT);
  });
}

/** A dark tag panel with a yellow edge, a spaced heading and a content callback. */
function shelfPanel(ctx, x, y, w, h, title, draw) {
  ctx.fillStyle = '#1d1d1d';
  roundRect(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = YELLOW;
  ctx.fillRect(x, y, 5, h);
  ctx.font = `700 10px ${FONT}`;
  spaced(ctx, title, x + 19, y + 20, 2.8);
  draw(x + 19, y + 42);
}

/** An outlined chip; returns the x after it. */
function chip(ctx, text, x, y) {
  ctx.font = `500 12.5px ${MONO}`;
  const w = ctx.measureText(text).width + 16;
  ctx.strokeStyle = YELLOW;
  ctx.lineWidth = 1;
  roundRect(ctx, x, y - 14, w, 20, 3);
  ctx.stroke();
  ctx.fillStyle = '#ffe58a';
  ctx.fillText(text, x + 8, y);
  return x + w + 8;
}

async function drawSimple(ctx, W, H, team, base) {
  // The condensed display face and the mono face are only fetched once used; load them before drawing.
  await Promise.all(
    [`400 24px ${VHS}`, `500 12px ${MONO}`, `700 12px ${MONO}`].map((f) => document.fonts?.load(f).catch(() => null)),
  );
  // Backdrop: shelving slats with a warm glow over the shelf, film edges top and bottom.
  ctx.fillStyle = '#141414';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#131313';
  for (let x = 46; x < W; x += 48) ctx.fillRect(x, 0, 2, H);
  // The Light card skips the warm glow and spotlights (they turn into muddy
  // patches on white) and gets a soft grey vignette instead.
  const light = ctx.cardTheme === 'light';
  if (light)
    keepColors(ctx, () => {
      const v = ctx.createRadialGradient(W / 2, H * 0.4, H * 0.45, W / 2, H * 0.4, W * 0.8);
      v.addColorStop(0, 'rgba(28,28,30,0)');
      v.addColorStop(1, 'rgba(28,28,30,0.08)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);
    });
  const glow = ctx.createRadialGradient(W / 2, H * 0.34, 0, W / 2, H * 0.34, 640);
  glow.addColorStop(0, 'rgba(255,216,77,0.10)');
  glow.addColorStop(1, 'rgba(255,216,77,0)');
  ctx.fillStyle = glow;
  if (!light) ctx.fillRect(0, 0, W, H);
  // Soft spotlights from above, one on each case, for contrast against the dark wall.
  for (let i = 0; i < (light ? 0 : 4); i += 1) {
    const lx = 48 + i * ((W - 96 - 66) / 4 + 22) + (W - 96 - 66) / 8;
    const spot = ctx.createRadialGradient(lx, 200, 0, lx, 230, 240);
    spot.addColorStop(0, 'rgba(255,236,190,0.13)');
    spot.addColorStop(0.55, 'rgba(255,236,190,0.04)');
    spot.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.fillStyle = spot;
    ctx.fillRect(lx - 260, 120, 520, 300);
  }
  // A light vignette keeps the eye on the shelf.
  const vig = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.4, W / 2, H * 0.45, W * 0.75);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vig;
  if (!light) ctx.fillRect(0, 0, W, H);
  sprockets(ctx, 0, 0, W, 20, false);
  sprockets(ctx, 0, H - 20, W, 20, false);

  const { arts, bangboo, bArt, engines, discs, roles, factions } = await loadArt(team, base);
  const agents = team.members.map((id) => id && AGENT_BY_ID[id]);
  const squad = agents.filter(Boolean);
  const ids = team.members.filter(Boolean);
  const loadouts = Object.fromEntries(ids.map((id) => [id, loadoutOf(team, id)]));
  const syn = ids.length === 3 ? synergyScore(team.members, team.bangboo, loadouts) : null;
  const passives = passiveStatus(team.members, loadouts);

  // Header: kicker, title, a line about the squad, the stamp and Cortado.
  ctx.font = `600 11px ${FONT}`;
  ctx.fillStyle = '#a9a9a9';
  const kw = spaced(ctx, 'ZENLESS ZONE ZERO · RANDOM PLAY · ', 48, 51, 3.5);
  ctx.fillStyle = YELLOW;
  ctx.font = `700 11px ${FONT}`;
  spaced(ctx, 'STAFF PICK', 48 + kw, 51, 3.5);
  const [lead, ...rest] = squad;
  const line = lead
    ? rest.length
      ? `${shortName(lead)} on field, backed by ${rest.map((a) => shortName(a)).join(' and ')}.`
      : `${shortName(lead)} on field.`
    : '';
  ctx.font = `italic 400 17px ${FONT}`;
  const lw = ctx.measureText(line).width;
  ctx.fillStyle = '#c9c9c9';
  ctx.textAlign = 'right';
  ctx.fillText(line, W - 410, 101);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  fitText(ctx, (team.name || 'Team').toUpperCase(), 46, 106, Math.max(260, W - 410 - lw - 60), 60, 34, 400, VHS);
  ticket(ctx, W - 262, 72, -4, { syn, admit: squad.length });
  const mascot = await loadImage(`${base}mascot.svg`);
  if (mascot) {
    ctx.drawImage(mascot, W - 120, 34, 78, 78);
    if (syn) rankFace(ctx, syn.rank, W - 120, 34, 78);
  }
  ctx.fillStyle = '#333';
  ctx.fillRect(48, 126, W - 96, 1);

  // Shelf with the four tapes standing on it (a dark plank on both cards, like the tapes).
  keepColors(ctx, () => {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 10;
    const sg = ctx.createLinearGradient(0, 388, 0, 404);
    sg.addColorStop(0, '#3a3a3a');
    sg.addColorStop(1, '#1e1e1e');
    ctx.fillStyle = sg;
    ctx.fillRect(30, 388, W - 60, 16);
    ctx.restore();
    ctx.fillStyle = YELLOW;
    ctx.fillRect(30, 388, W - 60, 3);
  });
  const icon = (a) => [roles.attr[attrIconId(a.attribute)], roles.spec[a.specialty]];
  // Each case stands over its rental slip.
  const slipW = (W - 96 - 3 * 22) / 4;
  const caseX = (i) => 48 + i * (slipW + 22) + (slipW - CASE_W) / 2;
  agents.forEach((a, i) => {
    const lo = a && loadouts[a.id];
    const w = lo?.wEngine && W_ENGINE_BY_ID[lo.wEngine];
    vhsCase(
      ctx,
      caseX(i),
      136,
      a && {
        name: shortName(a),
        sub: `${SPECIALTY_BY_ID[a.specialty]?.name ?? ''} · ${ATTRIBUTE_BY_ID[a.attribute]?.name ?? ''}`,
        rank: a.rank,
        color: ATTRIBUTE_BY_ID[a.attribute]?.color ?? '#888',
        icons: icon(a),
        art: arts[i],
        logo: factions[shownFaction(a).logo],
        onField: i === 0,
        foot: `${SPECIALTY_BY_ID[a.specialty]?.name ?? ''} · ${ATTRIBUTE_BY_ID[a.attribute]?.name ?? ''}`.toUpperCase(),
        tag: `M${lo.mindscape}${w ? ` · P${lo.refinement}` : ''}`,
      },
    );
  });
  const bAttr = bangboo?.attribute && attrIconId(bangboo.attribute);
  const bIcon = bAttr ? (roles.attr[bAttr] ?? (await loadImage(`${base}attributes/${bAttr}.png`))) : null;
  vhsCase(
    ctx,
    caseX(3),
    136,
    bangboo && {
      name: bangboo.name,
      sub: `Bangboo${bangboo.attribute ? ` · ${ATTRIBUTE_BY_ID[bangboo.attribute]?.name ?? ''}` : ''}`,
      rank: bangboo.rank,
      color: ATTRIBUTE_BY_ID[bangboo.attribute]?.color ?? '#7f8a96',
      icons: [bIcon],
      art: bArt,
      bangboo: true,
      foot: `BANGBOO${bangboo.attribute ? ` · ${ATTRIBUTE_BY_ID[bangboo.attribute]?.name ?? ''}` : ''}`.toUpperCase(),
      tag: 'BANGBOO',
    },
  );

  // Rental slips: the W-Engine as a framed tile, disc sets as records, then the main stats.
  const sw = (W - 96 - 3 * 22) / 4;
  agents.forEach((a, i) => {
    const x = 48 + i * (sw + 22);
    if (!a) {
      slip(ctx, x, 424, sw, 186, 'Empty slot', `RENTAL 0${i + 1}`, null, '#141414');
      return;
    }
    const g = gearOf(team, a);
    const lo = loadouts[a.id];
    const w = lo.wEngine && W_ENGINE_BY_ID[lo.wEngine];
    const sets = [
      ...(g.fourId ? [{ id: g.fourId, n: 4, name: g.four }] : []),
      ...g.twoIds.map((d) => ({ id: d, n: 2, name: DRIVE_DISC_BY_ID[d]?.name ?? d })),
    ];
    const mains = lo.discs.slice(3, 6).some((d) => d.main)
      ? [4, 5, 6]
          .map((sl) => {
            const m = lo.discs[sl - 1].main;
            return m === 'Attribute DMG' ? g.main(sl) : (SHORT_STAT[m] ?? g.main(sl));
          })
          .join(' · ')
      : 'Not set';
    slip(
      ctx,
      x,
      424,
      sw,
      186,
      shortName(a),
      `RENTAL 0${i + 1}`,
      (bx, by, bw) => {
        engineBlock(ctx, bx, by, bw, {
          img: g.wEngineId && engines[g.wEngineId],
          name: w ? w.name : 'No W-Engine',
          rank: w?.rank,
          sig: w?.signatureOf === a.id,
          refinement: lo.refinement,
        });
        discBlock(ctx, bx, by + 60, bw, sets, discs);
        ctx.fillStyle = '#7a6a2a';
        ctx.font = `700 9.5px ${MONO}`;
        spaced(ctx, 'MAIN', bx, by + 128, 0.8);
        ctx.fillStyle = '#1b1b1b';
        fitText(ctx, mains, bx + 44, by + 128, bw - 44, 11, 9, 500, MONO);
      },
      '#141414',
    );
  });
  const bx = 48 + 3 * (sw + 22);
  const bRows = bangboo
    ? [
        ['RANK', `${bangboo.rank ?? '?'}-Rank Bangboo`],
        ['ATTRIBUTE', ATTRIBUTE_BY_ID[bangboo.attribute]?.name ?? 'None'],
        ['BEST WITH', bangbooBestWith(bangboo)],
        ...(bangboo.faction ? [['FACTION', bangboo.faction]] : []),
      ]
    : [];
  slip(
    ctx,
    bx,
    424,
    sw,
    186,
    bangboo ? bangboo.name : 'No Bangboo',
    'RENTAL 04',
    (x0, y0, w0) => {
      bRows.forEach(([k, v], i) => {
        const ry = y0 + 16 + i * 26;
        ctx.fillStyle = '#7a6a2a';
        ctx.font = `700 9.5px ${MONO}`;
        spaced(ctx, k, x0, ry, 0.8);
        let tx = x0 + 70;
        if (k === 'ATTRIBUTE' && bIcon) {
          ctx.drawImage(bIcon, tx, ry - 15, 20, 20);
          tx += 26;
        }
        ctx.fillStyle = '#1b1b1b';
        fitText(ctx, v, tx, ry, x0 + w0 - tx, 11.5, 9, 500, MONO);
      });
    },
    '#141414',
  );

  // Bottom panels: synergy, attributes, specialties.
  const unit = (W - 96 - 40) / 3.6;
  shelfPanel(ctx, 48, 616, unit * 1.6, 52, 'SYNERGY', (x, y) => {
    let cx = x;
    if (syn) cx = chip(ctx, `${syn.score} / 100`, cx, y);
    if (passives.total) cx = chip(ctx, `Additional Abilities ${passives.active} / ${passives.total}`, cx, y);
    ctx.fillStyle = '#e6e6e6';
    ctx.font = `500 12.5px ${MONO}`;
    if (lead) ctx.fillText(fit(ctx, `${shortName(lead)} on field`, 48 + unit * 1.6 - cx - 14), cx, y);
  });
  shelfPanel(ctx, 48 + unit * 1.6 + 20, 616, unit, 52, 'ATTRIBUTES', (x, y) => {
    const counts = new Map();
    squad.forEach((a) => {
      const k = baseAttribute(a.attribute);
      counts.set(k, (counts.get(k) ?? 0) + 1);
    });
    let cx = x;
    ctx.font = `500 12.5px ${MONO}`;
    [...counts].forEach(([k, n]) => {
      const img = roles.attr[attrIconId(k)];
      if (img) {
        ctx.drawImage(img, cx, y - 14, 18, 18);
        cx += 24;
      }
      ctx.fillStyle = '#e6e6e6';
      const t = `${ATTRIBUTE_BY_ID[k]?.name ?? k}${n > 1 ? ` ×${n}` : ''}`;
      ctx.fillText(t, cx, y);
      cx += ctx.measureText(t).width + 16;
    });
  });
  shelfPanel(ctx, 48 + unit * 2.6 + 40, 616, unit, 52, 'SPECIALTIES', (x, y) => {
    ctx.fillStyle = '#e6e6e6';
    ctx.font = `500 12.5px ${MONO}`;
    // Grouped, so three Anomaly Agents read "Anomaly ×3".
    const specs = new Map();
    squad.forEach((a) => specs.set(a.specialty, (specs.get(a.specialty) ?? 0) + 1));
    const t = [...specs].map(([k, n]) => `${SPECIALTY_BY_ID[k]?.name ?? k}${n > 1 ? ` ×${n}` : ''}`).join(' · ');
    ctx.fillText(fit(ctx, t, unit - 34), x, y);
  });

  // Footer: Matcha, credits and the link. The PNG keeps the team code for "upload this image".
  const code = encodeCardCode(team, loadoutOf);
  if (ctx.canvas.dataset) ctx.canvas.dataset.code = code;
  await matchaHeart(ctx, base, 82, H - 21, 34);
  ctx.font = `400 10.5px ${FONT}`;
  ctx.fillStyle = '#8d8d8d';
  ctx.fillText(
    'Made with the ZZZ Team Builder · fan-made, unofficial · character art © HoYoverse · SilverStarneo',
    88,
    H - 28,
  );
  ctx.fillStyle = '#f2a93b';
  ctx.textAlign = 'right';
  ctx.fillText('silverneostar.github.io/zzz-team-builder', W - 48, H - 28);
  ctx.textAlign = 'left';
}

const DRAW = { columns: drawColumns, squad: drawSquad, square: drawSquare, simple: drawSimple };

// Draw the team image.
export async function renderTeamCard(
  team,
  { base = '/', layout = 'columns', scale = EXPORT_SCALE, theme = 'dark' } = {},
) {
  await document.fonts?.ready;
  const id = DRAW[layout] ? layout : 'columns';
  const [W, H] = SIZES[id];
  // Drawn at `scale`× (same layout, more pixels; 2× by default) so text and icons stay sharp
  // when the image is zoomed, shared at full size or shown on high-DPI screens.
  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = cardContext(canvas, theme);
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  background(ctx, W, H);
  await DRAW[id](ctx, W, H, team, base);
  return canvas;
}
