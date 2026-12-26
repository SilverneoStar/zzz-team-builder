// Shareable images for the Endgame tab: the current Deadly Assault and
// Shiyu Defense rotations, each enemy's weaknesses and the site's plan.
// Same black / grey / white look as the team and Agent cards.
import { cardContext } from './cardTheme.js';
import { AGENT_BY_ID, ATTRIBUTE_BY_ID, shortName } from '../data/game.js';
import { DEADLY_ASSAULT, SHIYU_DEFENSE } from '../data/endgame.js';
import { bestBuff, disjointTeams, suggestTeams } from './endgame.js';
import {
  BADGE,
  DISPLAY,
  EXPORT_SCALE,
  FONT,
  MONO,
  background,
  fit,
  loadAgentArt,
  loadImage,
  roundRect,
  siteLine,
  matchaHeart,
} from './teamCard.js';

const W = 1080;
const H = 1350;
const K = {
  panel: 'rgba(22,22,22,0.94)',
  line: '#333',
  fg: '#f2f2f2',
  text: '#e2e2e2',
  // Labels and notes: light enough to read on a phone against the dark panels.
  muted: '#cdcdcd',
  dim: '#a8a8a8',
};
const ICON_FILE = {
  physical: 'physical',
  fire: 'fire',
  ice: 'ice',
  electric: 'electric',
  ether: 'ether',
  wind: 'wind',
};

const ROLE = { stun: 'Stunner', support: 'Support', defense: 'Defense', anomaly: 'Anomaly' };
const ROLE_ORDER = ['Stunner', 'Support', 'Sub-DPS', '2nd Anomaly', 'Anomaly', 'Defense'];
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

/**
 * Team makeup in words, e.g. "Electric or Ether DMG, Stunner and Support".
 * Recommended teams name the enemy's weaknesses; a player's own team names
 * its main damage dealer's attribute.
 */
function teamComp(ids, target, own = false) {
  if (!ids?.length) return '';
  const [carry, ...rest] = ids.map((id) => AGENT_BY_ID[id]);
  const weak = (target.weak ?? []).map((w) => ATTRIBUTE_BY_ID[w]?.name ?? cap(w)).join(' or ');
  const attr = ATTRIBUTE_BY_ID[carry.attribute];
  const carryAttr = (attr?.base ? ATTRIBUTE_BY_ID[attr.base]?.name : attr?.name) ?? '';
  const isAnomaly = carry.specialty === 'anomaly';
  const head = `${own || !weak ? carryAttr : weak} ${isAnomaly ? 'Anomaly' : 'DMG'}`;
  if (!rest.length) return head;
  const roles = rest
    .map((a) => (a.specialty === 'anomaly' && isAnomaly ? '2nd Anomaly' : (ROLE[a.specialty] ?? 'Sub-DPS')))
    .sort((a, b) => ROLE_ORDER.indexOf(a) - ROLE_ORDER.indexOf(b));
  const PLURAL = {
    Stunner: '2 Stunners',
    Support: '2 Supports',
    'Sub-DPS': '2 Sub-DPS',
    Defense: '2 Defense',
    '2nd Anomaly': '2 more Anomaly',
    Anomaly: '2 Anomaly',
  };
  const words = roles.length === 2 && roles[0] === roles[1] ? [PLURAL[roles[0]] ?? `2 ${roles[0]}`] : roles;
  return `${head}, ${words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0]}`;
}

// Teams the reader picked themselves: what they used, or what they suggest.
const teamLabel = (custom) => (!custom ? 'REC. TEAM' : custom.kind === 'used' ? 'MY TEAM' : 'SUGGESTED TEAM');
const picked = (ids) => (ids?.some(Boolean) ? ids.filter(Boolean) : null);

/** Draws "label ......... score + stars/rank" on one line. */
function teamHead(ctx, label, x, y, w, score, mark, markColor = '#f5c542') {
  ctx.fillStyle = K.dim;
  ctx.font = `600 14px ${MONO}`;
  ctx.fillText(label, x, y);
  if (!score) return;
  ctx.textAlign = 'right';
  ctx.fillStyle = markColor;
  ctx.font = `900 16px ${FONT}`;
  const m = mark ?? '';
  ctx.fillText(m, x + w, y + 1);
  const mw = m ? ctx.measureText(m).width + 8 : 0;
  ctx.fillStyle = K.fg;
  ctx.font = `800 15px ${FONT}`;
  ctx.fillText(Number(score).toLocaleString('en-US'), x + w - mw, y + 1);
  ctx.textAlign = 'left';
}

// The usual rank colours: S gold, A purple, B blue, S+ silver into light blue.
const RANK_COLOR = { S: '#ffb72b', A: '#c66cff', B: '#3fa5ff' };
const RANK_STOPS = {
  'S+': ['#ffffff', '#c9d6e6', '#6fb8ff', '#2f74ff'],
  S: ['#fff27a', '#ffc21c', '#ff8a00'],
  A: ['#f6a8ff', '#c55cff', '#8b3dff'],
  B: ['#a8ecff', '#3fa5ff', '#2a62ff'],
};

/** A rank letter in heavy italic with a vertical gradient, like the game's ratings. */
function rankLetter(ctx, r, x, baseline, size) {
  ctx.save();
  ctx.font = `italic 900 ${size}px ${BADGE}`;
  const g = ctx.createLinearGradient(0, baseline - size * 0.78, 0, baseline);
  const stops = RANK_STOPS[r] ?? ['#fff', '#fff'];
  stops.forEach((c, k) => g.addColorStop(k / (stops.length - 1), c));
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillText(r, x, baseline + 2);
  ctx.fillStyle = g;
  ctx.fillText(r, x, baseline);
  const w = ctx.measureText(r).width;
  ctx.restore();
  return w;
}

const starsFor = (score, steps) => '★'.repeat(steps.filter((n) => score >= n).length);
const rankFor = (score, ranks) => ranks?.find(([, n]) => score >= n)?.[0] ?? '';

const fmtDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

function wrap(ctx, text, w, max = 3) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const word of words) {
    const t = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(t).width > w && cur) {
      lines.push(cur);
      cur = word;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  if (lines.length > max) {
    lines.length = max;
    lines[max - 1] = fit(ctx, `${lines[max - 1]}…`, w);
  }
  return lines;
}

function panel(ctx, x, y, w, h, accent) {
  ctx.fillStyle = K.panel;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = accent ?? K.line;
  ctx.lineWidth = accent ? 2 : 1;
  ctx.stroke();
}

function cover(ctx, img, x, y, w, h, r = 12, focusY = 0.3) {
  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  ctx.clip();
  ctx.fillStyle = '#111';
  ctx.fillRect(x, y, w, h);
  if (img) {
    const s = Math.max(w / img.width, h / img.height);
    const dw = img.width * s;
    const dh = img.height * s;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) * focusY, dw, dh);
  }
  ctx.restore();
}

async function loadIcons(base) {
  const out = {};
  await Promise.all(
    Object.entries(ICON_FILE).map(async ([id, f]) => (out[id] = await loadImage(`${base}attributes/${f}.png`))),
  );
  return out;
}

/** "Weak" / "Resist" row of attribute icons; returns the x after it. */
function attrRow(ctx, label, ids, icons, x, y, size = 26) {
  ctx.fillStyle = K.dim;
  ctx.font = `600 14px ${MONO}`;
  ctx.fillText(label, x, y + size * 0.68);
  let px = x + 70;
  if (!ids.length) {
    ctx.fillStyle = K.muted;
    ctx.font = `500 16px ${FONT}`;
    ctx.fillText('None', px, y + size * 0.7);
    return;
  }
  ids.forEach((id) => {
    const icon = icons[ICON_FILE[id] ? id : ATTRIBUTE_BY_ID[id]?.base];
    if (icon) ctx.drawImage(icon, px, y, size, size);
    px += size + 6;
  });
}

async function teamPortraits(ctx, ids, base, x, y, size, gap = 8, names = true) {
  if (!ids) return;
  const arts = await Promise.all(ids.map((id) => loadAgentArt(id, base)));
  ids.forEach((id, i) => {
    const cx = x + i * (size + gap);
    const a = AGENT_BY_ID[id];
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#20252d';
    ctx.fill();
    ctx.clip();
    if (arts[i]) {
      const s = Math.max(size / arts[i].width, size / arts[i].height);
      ctx.drawImage(arts[i], cx + (size - arts[i].width * s) / 2, y, arts[i].width * s, arts[i].height * s);
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    ctx.strokeStyle = ATTRIBUTE_BY_ID[a.attribute]?.color ?? '#888';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (names) {
      ctx.fillStyle = K.text;
      ctx.font = `600 13px ${FONT}`;
      ctx.textAlign = 'center';
      // Small portraits: a slightly smaller name before cutting it short.
      const nm = shortName(a);
      for (let fs = 13; fs > 11 && ctx.measureText(nm).width > size + gap; fs -= 0.5)
        ctx.font = `600 ${fs - 0.5}px ${FONT}`;
      ctx.fillText(fit(ctx, nm, size + gap), cx + size / 2, y + size + 17);
      ctx.textAlign = 'left';
    }
  });
}

async function header(ctx, base, logoSrc, title, dates) {
  const grad = ctx.createLinearGradient(40, 0, W - 40, 0);
  ['#4a4f5c', '#9ea4b1', '#c3c8d2', '#6b7180', '#464b57'].forEach((c, i, arr) =>
    grad.addColorStop(i / (arr.length - 1), c),
  );
  ctx.fillStyle = grad;
  roundRect(ctx, 40, 32, W - 80, 6, 3);
  ctx.fill();
  const [logo, mascot] = await Promise.all([loadImage(`${base}${logoSrc}`), loadImage(`${base}mascot.svg`)]);
  let tx = 40;
  if (logo) {
    const h = 84;
    const w = (logo.width / logo.height) * h;
    ctx.drawImage(logo, 40, 60, w, h);
    tx = 40 + w + 22;
  }
  ctx.fillStyle = K.muted;
  ctx.font = `500 15px ${MONO}`;
  ctx.fillText('ZENLESS ZONE ZERO · ENDGAME', tx, 84);
  ctx.fillStyle = K.fg;
  ctx.font = `800 44px ${DISPLAY}`;
  ctx.fillText(fit(ctx, title.toUpperCase(), W - tx - 170), tx, 126);
  ctx.fillStyle = K.muted;
  ctx.font = `600 16px ${MONO}`;
  ctx.fillText(dates, tx, 150);
  if (mascot) ctx.drawImage(mascot, W - 130, 50, 90, 90);
}

async function foot(ctx, custom, base) {
  ctx.fillStyle = K.muted;
  ctx.font = `500 13px ${FONT}`;
  ctx.fillText(
    custom
      ? 'Teams picked by the player. Other teams can clear too.'
      : 'Rec. = recommended. Not the only way to clear: with investment, other A- and S-rank teams can clear too.',
    40 + 50,
    H - 50,
  );
  ctx.font = `500 14px ${FONT}`;
  // A little Matcha with a heart leads the line.
  await matchaHeart(ctx, base, 40 + 38, H - 16, 48);
  siteLine(ctx, 40 + 50, H - 30, K.muted);
  ctx.fillStyle = K.muted;
  ctx.textAlign = 'right';
  ctx.fillText('salman-SilverStarneo', W - 40, H - 30);
  ctx.textAlign = 'left';
}

function star(ctx, cx, cy, r, color) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    ctx[i ? 'lineTo' : 'moveTo'](cx + rad * Math.cos(a), cy + rad * Math.sin(a));
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

async function drawDeadlyAssault(ctx, base, custom) {
  const da = DEADLY_ASSAULT;
  const tag = custom ? (custom.kind === 'used' ? ' · My run' : ' · My picks') : '';
  await header(
    ctx,
    base,
    'modes/deadly-assault.webp',
    'Deadly Assault',
    `${fmtDate(da.start)} – ${fmtDate(da.end)}${tag}`,
  );
  const icons = await loadIcons(base);
  const bosses = da.bosses.map((b, i) => ({
    boss: b,
    buff: custom ? (da.buffs.find((x) => x.id === custom.buffs?.[i]) ?? null) : bestBuff(b, da.buffs),
  }));
  const run = disjointTeams(bosses.map((x) => ({ target: x.boss, buffs: x.buff ? [x.buff] : [] })));
  const arts = await Promise.all(da.bosses.map((b) => loadImage(`${base}${b.art}`)));
  const buffIcons = Object.fromEntries(
    await Promise.all(da.buffs.map(async (b) => [b.id, b.icon ? await loadImage(`${base}${b.icon}`) : null])),
  );

  const colW = (W - 80 - 32) / 3;
  const top = 182;
  // The buff panels take only the height their text needs; the rest goes to the boss art.
  const bw = (W - 80 - 32) / 3;
  ctx.font = `500 15px ${FONT}`;
  const buffNeed = Math.max(
    150,
    ...da.buffs.map((b) => 56 + b.text.reduce((n, t) => n + wrap(ctx, t, bw - 32, 8).length * 20 + 8, 0) + 8),
  );
  const bh = Math.min(230, buffNeed);
  const extra = 230 - bh;
  const ph = 640 + extra;
  for (let i = 0; i < 3; i += 1) {
    const { boss, buff } = bosses[i];
    const x = 40 + i * (colW + 16);
    panel(ctx, x, top, colW, ph);
    cover(ctx, arts[i], x + 12, top + 12, colW - 24, 288 + extra, 12, 0.25);
    ctx.fillStyle = 'rgba(10,10,10,0.8)';
    roundRect(ctx, x + 22, top + 22, 74, 24, 12);
    ctx.fill();
    ctx.fillStyle = K.fg;
    ctx.font = `700 12px ${MONO}`;
    ctx.fillText(`BOSS ${i + 1}`, x + 32, top + 39);
    ctx.fillStyle = K.fg;
    ctx.font = `800 22px ${FONT}`;
    const nameLines = wrap(ctx, boss.name ?? 'To be announced', colW - 32, 2);
    nameLines.forEach((l, k) => ctx.fillText(l, x + 16, top + 330 + extra + k * 26));
    // Same height for every name, so the rows line up across the three columns.
    let y = top + 330 + extra + 2 * 26;
    attrRow(ctx, 'WEAK', boss.weak, icons, x + 16, y);
    attrRow(ctx, 'RESIST', boss.resist, icons, x + 16, y + 34);
    y += 82;
    if (buff) {
      ctx.fillStyle = K.dim;
      ctx.font = `600 13px ${MONO}`;
      ctx.fillText(custom ? 'BUFF' : 'BEST BUFF', x + 16, y);
      const bi = buffIcons[buff.id];
      if (bi) ctx.drawImage(bi, x + 104, y - 17, 24, 24);
      ctx.fillStyle = K.fg;
      ctx.font = `700 17px ${FONT}`;
      ctx.fillText(fit(ctx, buff.name, colW - 32 - 90 - (bi ? 30 : 0)), x + 106 + (bi ? 30 : 0), y + 1);
      y += 26;
    }
    const ids = custom ? picked(custom.teams?.[i]) : run[i]?.ids;
    const score = custom?.scores?.[i];
    teamHead(ctx, teamLabel(custom), x + 16, y + 8, colW - 32, score, score && starsFor(score, da.stars ?? []));
    const size = Math.min(70, (colW - 32 - 16) / 3);
    let comp = ids ? teamComp(ids, boss, Boolean(custom)) : custom ? 'Not filled in' : '';
    if (comp) {
      ctx.fillStyle = K.muted;
      ctx.font = `500 13px ${FONT}`;
      // Too long with every weakness named: name the lead's attribute instead.
      if (ids && ctx.measureText(comp).width > colW - 32) comp = teamComp(ids, boss, true);
      ctx.fillText(fit(ctx, comp, colW - 32), x + 16, y + 28);
    }
    await teamPortraits(ctx, ids, base, x + 16, y + 40, size, 8);
  }

  // Buffs
  let y = top + ph + 18;
  da.buffs.forEach((b, i) => {
    const x = 40 + i * (bw + 16);
    panel(ctx, x, y, bw, bh);
    const bi = buffIcons[b.id];
    if (bi) ctx.drawImage(bi, x + 14, y + 10, 30, 30);
    ctx.fillStyle = K.fg;
    ctx.font = `800 18px ${FONT}`;
    ctx.fillText(b.name, x + 16 + (bi ? 38 : 0), y + 31);
    ctx.fillStyle = K.text;
    ctx.font = `500 15px ${FONT}`;
    let ly = y + 56;
    b.text.forEach((t) => {
      wrap(ctx, t, bw - 32, 8).forEach((l) => {
        if (ly < y + bh - 10) ctx.fillText(l, x + 16, ly);
        ly += 20;
      });
      ly += 8;
    });
  });
  y += bh + 18;

  // Score needed on each boss for each star
  if (da.stars) {
    const sh = 72;
    panel(ctx, 40, y, W - 80, sh);
    ctx.fillStyle = K.dim;
    ctx.font = `600 13px ${MONO}`;
    ctx.fillText('STARS PER BOSS', 60, y + 26);
    ctx.fillStyle = K.muted;
    ctx.font = `500 13px ${FONT}`;
    ctx.fillText('3 stars on all three', 60, y + 45);
    ctx.fillText('unlock Adversity', 60, y + 61);
    const cw = (W - 80 - 220) / 3;
    da.stars.forEach((pts, i) => {
      const cx = 40 + 220 + i * cw;
      if (i) {
        ctx.fillStyle = K.line;
        ctx.fillRect(cx - 1, y + 14, 1, sh - 28);
      }
      // Stars and score centred together in their cell.
      ctx.font = `800 24px ${FONT}`;
      const label = pts.toLocaleString('en-US');
      const sw = (i + 1) * 26 - 4;
      const total = sw + 16 + ctx.measureText(label).width;
      const sx = cx + (cw - total) / 2;
      for (let k = 0; k <= i; k += 1) star(ctx, sx + 11 + k * 26, y + sh / 2, 11, '#f5c542');
      ctx.fillStyle = K.fg;
      ctx.fillText(label, sx + sw + 16, y + sh / 2 + 9);
    });
    y += sh + 18;
  }

  // Adversity
  const bonus = da.bonus;
  if (bonus) {
    const bh2 = H - 70 - y;
    panel(ctx, 40, y, W - 80, bh2, '#8c1f1f');
    const art = bonus.art ? await loadImage(`${base}${bonus.art}`) : null;
    if (art) cover(ctx, art, 54, y + 14, 120, bh2 - 28, 10, 0.2);
    const tx = art ? 194 : 60;
    ctx.fillStyle = '#8c1f1f';
    roundRect(ctx, tx, y + 18, 110, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `700 12px ${MONO}`;
    ctx.fillText((bonus.title ?? '').toUpperCase(), tx + 12, y + 35);
    ctx.fillStyle = K.fg;
    ctx.font = `800 22px ${FONT}`;
    ctx.fillText(bonus.name ?? 'To be announced', tx + 124, y + 38);
    if (bonus.weak?.length) {
      attrRow(ctx, 'WEAK', bonus.weak, icons, tx, y + 56);
      attrRow(ctx, 'RESIST', bonus.resist, icons, tx + 150, y + 56);
      const ids = custom ? picked(custom.bonus) : suggestTeams(bonus, [], 1)[0]?.ids;
      const rx = W - 80 - 3 * 60 - 8 - 24;
      ctx.textAlign = 'right';
      ctx.fillStyle = K.dim;
      ctx.font = `600 13px ${MONO}`;
      const head = custom?.bonusScore
        ? `${teamLabel(custom)} · ${Number(custom.bonusScore).toLocaleString('en-US')}`
        : teamLabel(custom);
      ctx.fillText(head, rx, y + 38);
      ctx.fillStyle = K.muted;
      ctx.font = `500 14px ${FONT}`;
      ctx.fillText(fit(ctx, ids ? teamComp(ids, bonus, Boolean(custom)) : 'Not filled in', 300), rx, y + 74);
      ctx.textAlign = 'left';
      if (ids) await teamPortraits(ctx, ids, base, W - 80 - 3 * 60 - 8, y + 12, 52, 8);
    }
  }
  await foot(ctx, custom, base);
}

async function drawShiyu(ctx, base, custom) {
  const sd = SHIYU_DEFENSE;
  const tag = custom ? (custom.kind === 'used' ? ' · My run' : ' · My picks') : '';
  await header(
    ctx,
    base,
    'modes/shiyu-defense.webp',
    'Shiyu Defense',
    `${fmtDate(sd.start)} – ${fmtDate(sd.end)} · Critical Node${tag}`,
  );
  const icons = await loadIcons(base);
  const st = sd.stages[sd.stages.length - 1];
  const plan = disjointTeams(st.sides.map((side) => ({ target: side, buffs: [...st.buffs, ...(side.buffs ?? [])] })));
  const arts = await Promise.all(st.sides.map((s) => (s.art ? loadImage(`${base}${s.art}`) : null)));

  let y = 186;
  const rh = 300;
  for (let i = 0; i < st.sides.length; i += 1) {
    const side = st.sides[i];
    panel(ctx, 40, y, W - 80, rh);
    cover(ctx, arts[i], 56, y + 16, 150, 150, 14, 0.4);
    ctx.fillStyle = K.dim;
    ctx.font = `600 14px ${MONO}`;
    ctx.fillText(`ROOM ${i + 1}`, 226, y + 40);
    ctx.fillStyle = K.fg;
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText(fit(ctx, side.name ?? '', 470), 226, y + 72);
    attrRow(ctx, 'WEAK', side.weak, icons, 226, y + 88, 28);
    attrRow(ctx, 'RESIST', side.resist, icons, 226, y + 126, 28);
    // Room buff, then the fight tip: full width under the art and the team,
    // larger and brighter so it reads on a phone.
    let ly = y + 224;
    const tw = W - 80 - 32;
    ctx.fillStyle = K.fg;
    ctx.font = `500 16px ${FONT}`;
    (side.buffs?.[0]?.text ?? []).slice(0, 2).forEach((t) => {
      wrap(ctx, t, tw, 2).forEach((l) => {
        ctx.fillText(l, 56, ly);
        ly += 22;
      });
    });
    if (side.tip && ly < y + rh - 14) {
      ly += 4;
      ctx.fillStyle = K.text;
      ctx.font = `italic 500 15px ${FONT}`;
      wrap(ctx, side.tip, tw, 1).forEach((l) => {
        ctx.fillText(l, 56, ly);
        ly += 20;
      });
    }
    // Team on the right
    const ids = custom ? picked(custom.teams?.[i]) : plan[i]?.ids;
    const score = custom?.scores?.[i];
    teamHead(
      ctx,
      teamLabel(custom),
      W - 40 - 340,
      y + 40,
      316,
      score,
      score && rankFor(score, st.ranks),
      RANK_COLOR[rankFor(score, st.ranks)],
    );
    let comp = ids ? teamComp(ids, side, Boolean(custom)) : custom ? 'Not filled in' : '';
    if (comp) {
      ctx.fillStyle = K.muted;
      ctx.font = `500 15px ${FONT}`;
      // Too long for the column: name only the lead's attribute instead of cutting it short.
      if (ids && ctx.measureText(comp).width > 340) comp = teamComp(ids, side, true);
      ctx.fillText(fit(ctx, comp, 340), W - 40 - 340, y + 62);
    }
    await teamPortraits(ctx, ids, base, W - 40 - 340, y + 76, 96, 12);
    y += rh + 16;
  }
  // Ranks: S+ for the whole node, then the score each room needs.
  const boxes = [
    ...(st.topRank ? [[st.topRank.rank, st.topRank.total, `total · ${st.topRank.need}`, true]] : []),
    ...(st.ranks ?? []).map(([r, n]) => [r, n, 'per room', false]),
  ];
  if (boxes.length) {
    const gap = 12;
    const bw = (W - 80 - gap * (boxes.length - 1)) / boxes.length;
    const bh = 58;
    boxes.forEach(([r, n, note, top], k) => {
      const bx = 40 + k * (bw + gap);
      panel(ctx, bx, y, bw, bh, top ? '#7fb8d6' : null);
      const rw = rankLetter(ctx, r, bx + 14, y + 41, 32);
      ctx.fillStyle = K.fg;
      ctx.font = `800 18px ${FONT}`;
      ctx.fillText(n.toLocaleString('en-US'), bx + 28 + rw, y + 27);
      ctx.fillStyle = K.muted;
      ctx.font = `500 12px ${FONT}`;
      ctx.fillText(fit(ctx, note, bw - 40 - rw), bx + 28 + rw, y + 45);
    });
    y += bh + 22;
  }
  ctx.fillStyle = K.muted;
  ctx.font = `500 14px ${FONT}`;
  // The score rules, on up to two lines.
  if (st.score) wrap(ctx, st.score, W - 80 - 260, 2).forEach((line, k) => ctx.fillText(line, 40, y + 6 + k * 19));
  if (custom && custom.scores?.some(Boolean)) {
    const total = custom.scores.reduce((a, b) => a + (Number(b) || 0), 0);
    ctx.fillStyle = '#f5c542';
    ctx.font = `800 22px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`Total ${total.toLocaleString('en-US')}`, W - 40, y + 10);
    ctx.textAlign = 'left';
  }
  await foot(ctx, custom, base);
}

export const ENDGAME_CARDS = { 'deadly-assault': drawDeadlyAssault, shiyu: drawShiyu };

/**
 * Renders the endgame card for a mode ('deadly-assault' or 'shiyu'). With
 * `custom`, it shows the reader's own teams instead of the recommended ones:
 * { kind: 'used' | 'suggest', teams: [[id, id, id] …], scores: [n …],
 *   buffs: [buffId …] (Deadly Assault), bonus: [ids], bonusScore }.
 */
export async function renderEndgameCard(
  mode,
  { base = '/', scale = EXPORT_SCALE, custom = null, theme = 'dark' } = {},
) {
  try {
    await document.fonts?.load(`italic 900 32px ${BADGE}`);
  } catch {
    /* fallback font */
  }
  await document.fonts?.ready;
  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = cardContext(canvas, theme);
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  background(ctx, W, H);
  await (ENDGAME_CARDS[mode] ?? drawDeadlyAssault)(ctx, base, custom);
  return canvas;
}
