// Shareable cards for one Agent, exported from their page:
//   build  1200×675  W-Engines, Drive Disc sets, main stats and Bangboo
//   farm   1200×675  everything to farm, grouped by what it's for
//   guide  1080×1350 one-page guide: build, best teams and what to farm
//   teams  1080×1350 best teams, who turns on what, and more teammates
// Build, farm and my-build cards also come in a tall 1080×1250 shape (my build 1080×1350) for
// Instagram and phones (same content, stacked).
// Same black / gray / white look as the team images.
import { cardContext, keepColors } from './cardTheme.js';
import {
  AGENTS,
  AGENT_BY_ID,
  ATTRIBUTE_BY_ID,
  BANGBOO_BY_ID,
  DRIVE_DISC_BY_ID,
  SPECIALTY_BY_ID,
  W_ENGINE_BY_ID,
  acquisition,
  shortName,
} from '../data/game.js';
import { BUILDS } from '../data/builds.js';
import { UPCOMING } from '../data/upcoming.js';
import { showBeta } from './betaInfo.js';
import { SKILL_COUNT, materialsFor } from '../data/materials.js';
import { mergeItems, wEngineMaterials } from '../data/levelMats.js';
import { wEngineArtStem } from '../components/WEngineArt.jsx';
import { DISCS_WITH_ART } from '../components/DiscArt.jsx';
import { BANGBOO_WITH_ART } from '../components/BangbooArt.jsx';
import { BANGBOO_SKILLS } from '../data/bangbooSkills.js';
import { PASSIVES } from '../data/passives.js';
import { kitLinks, passiveStatus, teammatesFor } from './analyze.js';
import { teamTiers } from './teamTiers.js';
// Agents' skill files (for the Additional Ability text), loaded when a card needs one.
const SKILL_FILES = import.meta.glob('../data/skills/*.json', { import: 'default' });
import { setColor } from '../components/DiscWheel.jsx';
import { STAT_TARGETS } from '../data/statTargets.js';
import { materialIcon } from './materialIcons.js';
import { factionLogo } from '../components/FactionLogo.jsx';
import { activeRolls, discBonuses, mainMax, mainStatOf, totalRolls } from './discs.js';
import { fmt as fmtStat, goalsOf, loadMyStats, suggestions } from './statGoals.js';
import { estimateStats } from './statEstimate.js';
import { buildCode } from './myBuilds.js';
import { activeStats } from './builds.js';
import { bestReroll, reviewBuild } from './buildReview.js';
import { discPlan, planLine } from './discPlan.js';
import { shownFaction } from './memberArt.js';
import { ROMAN, hasPotential } from '../data/potentials.js';
import { SKILL_PRIORITY } from '../data/skillPriority.js';
import { ENGINE_TAG, STANDARD_W_ENGINES, engineOptions } from './alternatives.js';

const loadFactionLogo = async (a, base) => {
  const src = factionLogo(shownFaction(a).logo, base);
  return src ? loadImage(src) : null;
};
import {
  DISPLAY,
  EXPORT_SCALE,
  FONT,
  MONO,
  background,
  fit,
  loadAgentArt,
  loadImage,
  loadRoleIcons,
  rankBadge,
  roleLine,
  roundRect,
  slantedArt,
  drawQR,
  qrText,
  rankFace,
  siteLine,
  matchaHeart,
} from './teamCard.js';

// Card types live in exportSettings.js; re-exported so older imports keep working.
export { AGENT_CARDS, MY_BUILD_CARD } from './exportSettings.js';
const SIZES = { build: [1200, 675], farm: [1200, 675], guide: [1080, 1350], teams: [1080, 1350], mine: [1200, 675] };
const TALL = [1080, 1250];
// My build's and the Build card's tall shape is Instagram's full 4:5 (room for stats and teams).
const TALL_MINE = [1080, 1350];

const K = {
  panel: 'rgba(24,24,24,0.94)',
  line: '#333',
  fg: '#f2f2f2',
  text: '#e6e6e6',
  // Labels and notes: light enough to read on a phone against the dark panels.
  muted: '#bdbdbd',
  dim: '#9d9d9d',
};
const fmt = (n) => n.toLocaleString('en');
const KIND = { seal: '#8fa3b8', chip: '#7fb89a', hdd: '#c9a56a', boss: '#d9826a', denny: '#9a9a9a', pass: '#b58fd0' };

/**
 * Wraps text onto at most `max` lines of `w` pixels. Text that doesn't fit is
 * shortened (first sentence, game shorthand, fewer clauses) before it's ever cut.
 */
function wrap(ctx, text, w, max = 3) {
  const lines = wrapRaw(ctx, text, w);
  if (lines.length <= max) return lines;
  for (const c of shortCandidates(text)) {
    const l = wrapRaw(ctx, c, w);
    if (l.length <= max) return l;
  }
  lines.length = max;
  lines[max - 1] = fit(ctx, `${lines[max - 1]}…`, w);
  return lines;
}

function wrapRaw(ctx, text, w) {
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
  return lines;
}

function panel(ctx, x, y, w, h, title, note) {
  ctx.fillStyle = K.panel;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = K.line;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = K.muted;
  ctx.font = `600 14px ${MONO}`;
  ctx.fillText(title.toUpperCase(), x + 20, y + 30);
  if (note) {
    const tw = ctx.measureText(title.toUpperCase()).width;
    ctx.textAlign = 'right';
    ctx.fillStyle = K.dim;
    ctx.font = `500 13px ${FONT}`;
    ctx.fillText(fit(ctx, note, w - 52 - tw), x + w - 20, y + 30);
    ctx.textAlign = 'left';
  }
}

function circleImage(ctx, img, cx, cy, r, ring) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#20252d';
  ctx.fill();
  ctx.clip();
  if (img) {
    const s = Math.max((r * 2) / img.width, (r * 2) / img.height);
    ctx.drawImage(img, cx - (img.width * s) / 2, cy - r, img.width * s, img.height * s);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = ring;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function engineIcon(ctx, img, x, y, size) {
  if (!img) return;
  const s = Math.min(size / img.width, size / img.height);
  ctx.drawImage(img, x + (size - img.width * s) / 2, y + (size - img.height * s) / 2, img.width * s, img.height * s);
}

async function head(ctx, W, a, base, subtitle) {
  const grad = ctx.createLinearGradient(40, 0, W - 40, 0);
  ['#4a4f5c', '#9ea4b1', '#c3c8d2', '#6b7180', '#464b57'].forEach((c, i, arr) =>
    grad.addColorStop(i / (arr.length - 1), c),
  );
  ctx.fillStyle = grad;
  roundRect(ctx, 40, 32, W - 80, 6, 3);
  ctx.fill();
  ctx.fillStyle = K.muted;
  ctx.font = `500 15px ${MONO}`;
  const line = `ZENLESS ZONE ZERO · ${subtitle.toUpperCase()}`;
  ctx.fillText(line, 40, 72);
  if (FOOT_UID) {
    // The player's showcase UID after the title line, brighter so it reads as theirs.
    const x = 40 + ctx.measureText(line).width;
    ctx.fillStyle = K.fg;
    ctx.fillText(` · ${FOOT_UID}`, x, 72);
  }
  const mascot = await loadImage(`${base}mascot.svg`);
  if (mascot) ctx.drawImage(mascot, W - 130, 46, 90, 90);
}

// The build's showcase UID, when the player chose to show it (set per card render; drawn in head()).
let FOOT_UID = '';

async function foot(ctx, W, H, base) {
  ctx.font = `500 14px ${FONT}`;
  // A little Matcha with a heart leads the line.
  await matchaHeart(ctx, base, 40 + 38, H - 16, 48);
  siteLine(ctx, 40 + 50, H - 30, K.muted);
  ctx.fillStyle = K.muted;
  ctx.textAlign = 'right';
  ctx.fillText('salman-SilverStarneo', W - 40, H - 30);
  ctx.textAlign = 'left';
}

async function loadEngines(ids, base) {
  const out = {};
  await Promise.all(
    ids.map(async (id) => {
      if (wEngineArtStem(id)) out[id] = await loadImage(`${base}w-engines/${wEngineArtStem(id)}.webp`);
    }),
  );
  return out;
}

async function loadDiscs(ids, base) {
  const out = {};
  await Promise.all(
    [...new Set(ids)].map(async (id) => {
      if (DISCS_WITH_ART.has(id)) out[id] = await loadImage(`${base}discs/${id}.webp`);
    }),
  );
  return out;
}

/** Agent name block with portrait, used at the top of every card. */
function agentBlock(
  ctx,
  a,
  art,
  x,
  y,
  { w = 150, h = 190, lean = 28, nameSize = 52, nameW = 760, roles = null, minSize = 32 } = {},
) {
  const color = ATTRIBUTE_BY_ID[a.attribute]?.color ?? '#888';
  slantedArt(ctx, { x, y, w, h, lean, art, agent: a, color, radius: 10, border: 8, metal: true });
  // In the open corner beside the frame's slanted bottom-right edge.
  rankBadge(ctx, a.rank, x + w - lean + 24, y + h - 16, 16);
  const tx = x + w + 28;
  ctx.fillStyle = K.fg;
  // Shrink a long name to fit before cutting it short.
  let size = nameSize;
  ctx.font = `800 ${size}px ${DISPLAY}`;
  while (size > minSize && ctx.measureText(a.name.toUpperCase()).width > nameW) {
    size -= 2;
    ctx.font = `800 ${size}px ${DISPLAY}`;
  }
  ctx.fillText(fit(ctx, a.name.toUpperCase(), nameW), tx, y + nameSize);
  ctx.fillStyle = K.muted;
  ctx.font = `500 18px ${FONT}`;
  roleLine(ctx, a, roles, tx, y + nameSize + 30, 22);
  return { tx, ty: y + nameSize + 30, color };
}

/** A rounded label; returns its width. */
function pill(
  ctx,
  text,
  x,
  y,
  { h = 28, size = 14, fg = K.text, bg = 'rgba(255,255,255,0.06)', line = '#3a3a3a' } = {},
) {
  ctx.font = `600 ${size}px ${FONT}`;
  const w = ctx.measureText(text).width + 24;
  ctx.fillStyle = bg;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.fillText(text, x + 12, y + h / 2 + size * 0.36);
  return w;
}

/** Role, faction and version chips, then the stat targets to aim for. */
/** Role, faction and version chips, then the stat targets to aim for. Returns where they end on the right. */
function infoBlock(ctx, a, x, y, w, targetLines = 1, logo = null) {
  const t = STAT_TARGETS[a.id];
  let px = x;
  [
    t?.role,
    shownFaction(a).name,
    a.upcoming
      ? a.version
        ? `Ver ${a.version}${a.phase ? ` · phase ${a.phase}` : ''} · upcoming`
        : 'Upcoming'
      : `Ver ${a.version}`,
  ]
    .filter(Boolean)
    .forEach((label) => {
      if (label === shownFaction(a).name && logo) {
        // Faction logo just before its chip.
        ctx.drawImage(logo, px, y - 4, 36, 36);
        px += 40;
      }
      px += pill(ctx, label, px, y) + 8;
    });
  if (t?.targets?.length) {
    ctx.fillStyle = K.dim;
    ctx.font = `500 13px ${MONO}`;
    ctx.fillText('AIM FOR', x, y + 58);
    ctx.fillStyle = K.text;
    if (targetLines > 1) {
      // One target per line (up to three), shrunk to fit rather than cut short.
      // All lines at the size the longest needs, so they match.
      const lines = t.targets.slice(0, 3);
      let size = 16;
      for (const tg of lines) {
        shrink(ctx, tg, w - 90, 500, size, 12);
        size = Math.min(size, parseFloat(ctx.font.match(/([\d.]+)px/)[1]));
      }
      ctx.font = `500 ${size}px ${FONT}`;
      // The bolder numbers need a little room: measure at that weight.
      lines.forEach((tg, i) => fillNumbers(ctx, fit(ctx, tg, w - 96), x + 90, y + 58 + i * 21));
      return x + w;
    }
    // One line: the goals as chips ("ATK 2,900+"), short enough to fit whole, rather
    // than the guide's long sentences cut off.
    const goals = goalsOf(a.id);
    if (targetLines === 1 && goals.length) {
      let cx = x + 90;
      ctx.font = `600 15px ${FONT}`;
      for (const g of goals) {
        const label = `${g.stat} ${fmtStat(g.value, g.pct)}+`;
        const cw = ctx.measureText(label).width + 22;
        if (cx + cw > x + w) break;
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        roundRect(ctx, cx, y + 58 - 19, cw, 27, 13.5);
        ctx.fill();
        fillNumbers(ctx, label, cx + 11, y + 58);
        cx += cw + 8;
      }
      return Math.max(px, cx);
    }
    ctx.font = `500 16px ${FONT}`;
    wrap(ctx, t.targets.join(' · '), w - 96, targetLines).forEach((l, i) =>
      fillNumbers(ctx, l, x + 90, y + 58 + i * 22),
    );
    return x + w;
  }
  return px;
}

/** Text with its numbers ("128%", "2,400+", "100–200%") picked out in orange. */
const NUM = /(\d[\d,.]*(?:\s?[–-]\s?\d[\d,.]*)?%?\+?)/;
function fillNumbers(ctx, text, x, y) {
  const base = ctx.font;
  const bold = base.replace(/^(italic )?\d+ /, (m, it) => `${it ?? ''}700 `);
  let cx = x;
  for (const part of text.split(NUM)) {
    if (!part) continue;
    const isNum = NUM.test(part) && /^\d/.test(part);
    ctx.font = isNum ? bold : base;
    ctx.fillStyle = isNum ? '#ffaa44' : K.text;
    ctx.fillText(part, cx, y);
    cx += ctx.measureText(part).width;
  }
  ctx.font = base;
}

// ---------- placeholder text for Agents without a build yet ----------

/** A titled panel of short verses (e.g. Sunbringer's reveal text), wrapped to fit. Returns its height. */
function drawQuote(ctx, quote, x, y, w, maxH) {
  const size = w > 900 ? 17 : 18;
  const lh = size * 1.38;
  ctx.font = `italic 500 ${size}px ${FONT}`;
  const blocks = quote.stanzas.map((st) => st.flatMap((line) => wrap(ctx, line, w - 48, 4)));
  const needed = 72 + blocks.reduce((n, b) => n + b.length * lh + 12, 0);
  const h = Math.min(maxH, needed);
  panel(ctx, x, y, w, h, '');
  // The title as written, rather than the panels' usual small caps.
  ctx.fillStyle = K.fg;
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText(quote.title, x + 24, y + 36);
  let ty = y + 72;
  blocks.forEach((lines) => {
    lines.forEach((l, i) => {
      if (ty > y + h - 12) return;
      // The first line of each verse names the child; it's set brighter.
      ctx.fillStyle = i === 0 ? K.fg : K.text;
      ctx.font = `${i === 0 ? 'italic 700' : 'italic 500'} ${size}px ${FONT}`;
      ctx.fillText(l, x + 24, ty);
      ty += lh;
    });
    ty += 12;
  });
  return h;
}

// ---------- skill priority ----------

const SKILL_SHORT = {
  core: 'Core',
  basic: 'Basic',
  dodge: 'Dodge',
  assist: 'Assist',
  special: 'Special',
  chain: 'Chain',
};

async function loadSkillIcons(ids, base) {
  const out = {};
  await Promise.all(ids.map(async (id) => (out[id] = await loadImage(`${base}skills/${id}.webp`))));
  return out;
}

/**
 * Skill icons in levelling order, best first, spread across `w` with › between.
 * Stacked puts each name under its icon; otherwise the name sits beside it.
 */
function drawPriority(ctx, ids, icons, x, y, w, size = 30, stacked = true) {
  const step = w / ids.length;
  ids.forEach((id, i) => {
    const cx = x + step * i + step / 2;
    const first = i === 0;
    ctx.font = `${first ? 700 : 500} ${stacked ? 13 : 14}px ${FONT}`;
    const label = SKILL_SHORT[id];
    const lw = ctx.measureText(label).width;
    if (first) {
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      if (stacked) roundRect(ctx, cx - step / 2 + 4, y - 4, step - 8, size + 30, 8);
      else roundRect(ctx, cx - (size + 6 + lw) / 2 - 8, y - 4, size + 6 + lw + 16, size + 8, (size + 8) / 2);
      ctx.fill();
    }
    const ix = stacked ? cx - size / 2 : cx - (size + 6 + lw) / 2;
    if (icons[id]) ctx.drawImage(icons[id], ix, y, size, size);
    ctx.fillStyle = first ? K.fg : i < 3 ? K.text : K.muted;
    if (stacked) {
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, y + size + 17);
      ctx.textAlign = 'left';
    } else {
      ctx.fillText(label, ix + size + 6, y + size / 2 + 5);
    }
    if (i < ids.length - 1) {
      ctx.fillStyle = K.dim;
      ctx.font = `600 16px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('›', x + step * (i + 1), y + size / 2 + 6);
      ctx.textAlign = 'left';
    }
  });
}

// ---------- build data ----------

/**
 * The build a card shows: the recommended build, or for an Agent who isn't out
 * yet, the estimated one from upcoming.js (beta ones only with beta info on).
 * Upcoming builds carry `upcoming` and `label` ('Beta' or 'Estimate').
 */
function cardBuild(a) {
  if (BUILDS[a.id]) return BUILDS[a.id];
  const up = UPCOMING[a.id];
  const t = up?.trial;
  if (!t?.fourPiece || (up.beta && !showBeta())) return null;
  return {
    upcoming: true,
    label: up.beta ? 'Beta' : 'Estimate',
    wEngines: (up.engines ?? []).filter((id) => W_ENGINE_BY_ID[id] && (!W_ENGINE_BY_ID[id].beta || showBeta())),
    fourPiece: t.fourPiece,
    twoPiece: t.twoPiece ?? [],
    main: t.main,
    substats: t.substats.replace(/\s*\((estimate|estimated)\)$/i, ''),
    // The same squad can be listed twice with different setups; a card shows it once.
    teams: [
      ...new Map(
        (up.teams ?? []).filter((x) => showBeta() || x.source !== 'Beta').map((x) => [x.members.join(), x.members]),
      ).values(),
    ],
    cardTeams: up.cardTeams,
    bangboo: up.bangboo ?? [],
    skills: t.skills?.every((k) => typeof k === 'string') ? t.skills : null,
  };
}

/** Which skills to level first: the guide's order, or an upcoming Agent's estimate. */
const skillOrder = (a, b) => SKILL_PRIORITY[a.id] ?? b?.skills ?? null;

// ---------- build ----------

/** The build card's W-Engine list: signature, similar, standard, A-Rank, then the rest. */
function engineList(a, b) {
  if (b.upcoming) {
    // Not out yet: the estimated list as is, tagged by kind.
    const tag = (id) => {
      const w = W_ENGINE_BY_ID[id];
      if (w.signatureOf === a.id) return 'Signature';
      if (w.rank === 'A') return ENGINE_TAG['a-rank'];
      return STANDARD_W_ENGINES.has(id) ? ENGINE_TAG.standard : 'Similar';
    };
    return { ids: b.wEngines, tags: Object.fromEntries(b.wEngines.map((id) => [id, tag(id)])) };
  }
  const opts = engineOptions(a.id);
  const ids = [...new Set([...opts.map((o) => o.id), ...b.wEngines])];
  const tags = Object.fromEntries(opts.map((o) => [o.id, ENGINE_TAG[o.kind]]));
  ids.forEach((id) => (tags[id] ??= 'Also good'));
  return { ids, tags };
}

function drawEngineRows(ctx, ids, icons, x, y, w, rowH, count, tags = {}, effects = false) {
  // Effects start just after the longest name, so there's no dead gap between the columns.
  ctx.font = `700 20px ${FONT}`;
  const nameW = Math.max(0, ...ids.slice(0, count).map((id) => ctx.measureText(W_ENGINE_BY_ID[id]?.name ?? '').width));
  const effX = x + Math.round(Math.min(w * 0.46, Math.max(w * 0.34, rowH + 4 + nameW + 36)));
  ids.slice(0, count).forEach((id, i) => {
    const e = W_ENGINE_BY_ID[id];
    if (!e) return;
    const ry = y + i * rowH;
    engineIcon(ctx, icons[id], x, ry, rowH - 6);
    ctx.fillStyle = i === 0 ? K.fg : K.text;
    ctx.font = `${i === 0 ? 700 : 500} 20px ${FONT}`;
    ctx.fillText(fit(ctx, e.name, w - rowH - 60), x + rowH + 4, ry + rowH / 2 - 1);
    ctx.fillStyle = K.dim;
    ctx.font = `500 13px ${MONO}`;
    const stat = e.advanced ? `${e.advanced.stat} ${e.advanced.max}` : '';
    ctx.fillText(
      fit(
        ctx,
        `${(tags[id] ?? (i === 0 ? 'BEST' : `#${i + 1}`)).toUpperCase()}${stat ? ` · ${stat}` : ''}`,
        w - rowH - 60,
      ),
      x + rowH + 4,
      ry + rowH / 2 + 18,
    );
    rankBadge(ctx, e.rank, x + w - 18, ry + rowH / 2 - 4, 14);
    // Wide rows (tall card): the passive's first effect in the space on the right.
    // Short first effects get the next one too, while it fits on two lines.
    const all = e.passive?.effect ?? [];
    const eff = effects && (all[0]?.length < 60 && all[1] ? `${all[0]} ${all[1]}` : all[0]);
    if (eff) {
      const ex = effX;
      const ew = x + w - 48 - ex;
      ctx.fillStyle = K.muted;
      ctx.font = `500 14px ${FONT}`;
      const lines = wrap(ctx, eff, ew, 2);
      lines.forEach((l, k) => ctx.fillText(l, ex, ry + rowH / 2 + 4 - (lines.length - 1) * 9 + k * 18));
    }
  });
}

// Common stat names shortened for the bonus pills where space is tight.
const SHORT_STAT = [
  [/Anomaly Proficiency/g, 'AP'],
  [/Anomaly Mastery/g, 'AM'],
  [/Energy Regen/g, 'ER'],
];
const shortStat = (t) => SHORT_STAT.reduce((s, [re, to]) => s.replace(re, to), t);

/**
 * Drive Disc sets, one per row, each with a pill of its bonus in short (the 2-piece stat, or
 * the gist of the 4-piece). With `stack`, the pill sits under the name (rows need ~48px);
 * otherwise beside it, shortening stat names when it would not fit.
 */
function drawSets(ctx, ids, x, y, w, count, gap = 30, discs = {}, two = false, stack = false) {
  const size = stack ? 34 : Math.min(gap - 2, 32);
  // 2-pieces with the same bonus (Soul Rock and Thorned Rose, both DEF +16%)
  // share one row: their icons side by side, names joined, one bonus pill.
  const rows = [];
  for (const id of ids) {
    const d = DRIVE_DISC_BY_ID[id];
    if (!d) continue;
    const same = two && rows.find((r) => DRIVE_DISC_BY_ID[r[0]].twoPiece === d.twoPiece);
    if (same) same.push(id);
    else rows.push([id]);
  }
  rows.slice(0, count).forEach((row, i) => {
    const id = row[0];
    const d = { ...DRIVE_DISC_BY_ID[id], name: row.map((r) => DRIVE_DISC_BY_ID[r].name).join(' / ') };
    const ry = y + i * gap;
    const cy = stack ? ry + 1 : ry - 6;
    const step = size * 0.5;
    row.forEach((rid, k) => {
      const ix = x + k * step;
      if (discs[rid]) {
        ctx.drawImage(discs[rid], ix, cy - size / 2, size, size);
      } else {
        ctx.beginPath();
        ctx.arc(ix + size / 2, cy, 6, 0, Math.PI * 2);
        ctx.fillStyle = setColor(rid);
        ctx.fill();
      }
    });
    const iconsW = size + (row.length - 1) * step;
    const tx = x + iconsW + 10;
    const room = w - iconsW - 10;
    let bonus = two ? d.twoPiece : d.fourShort;
    ctx.font = `${i === 0 ? 700 : 500} 18px ${FONT}`;
    let ps = stack ? 11.5 : 12;
    const ph = stack ? 20 : 22;
    const pillW = (t) => ((ctx.font = `600 ${ps}px ${FONT}`), ctx.measureText(t).width + 16);
    let nameW;
    let px;
    let pyc;
    let pw;
    if (stack) {
      // Shared rows ("Soul Rock / Thorned Rose") shrink to fit before cutting.
      let fs = 17;
      ctx.font = `${i === 0 ? 700 : 500} ${fs}px ${FONT}`;
      while (row.length > 1 && fs > 13 && ctx.measureText(d.name).width > room) {
        fs -= 0.5;
        ctx.font = `${i === 0 ? 700 : 500} ${fs}px ${FONT}`;
      }
      ctx.fillStyle = i === 0 ? K.fg : K.text;
      ctx.fillText(fit(ctx, d.name, room), tx, ry - 9);
      if (!bonus) return;
      if (pillW(bonus) > room) bonus = shortStat(bonus);
      // Then a slightly smaller pill font before cutting the text short.
      while (pillW(bonus) > room && ps > 10) ps -= 0.5;
      px = tx;
      pyc = ry + 11;
      pw = Math.min(room, pillW(bonus));
    } else {
      const full = ctx.measureText(d.name).width;
      if (bonus && full + 8 + pillW(bonus) > room) bonus = shortStat(bonus);
      ctx.font = `${i === 0 ? 700 : 500} 18px ${FONT}`;
      nameW = bonus ? Math.min(full, Math.max(room * 0.45, room - 8 - pillW(bonus))) : Math.min(full, room);
      ctx.font = `${i === 0 ? 700 : 500} 18px ${FONT}`;
      ctx.fillStyle = i === 0 ? K.fg : K.text;
      ctx.fillText(fit(ctx, d.name, nameW + 1), tx, ry);
      if (!bonus) return;
      px = tx + nameW + 8;
      pyc = ry - 6;
      pw = Math.min(room - nameW - 8, pillW(bonus));
    }
    if (pw < 40) return;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, px, pyc - ph / 2, pw, ph, ph / 2);
    ctx.fill();
    ctx.strokeStyle = setColor(id);
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = K.text;
    ctx.font = `600 ${ps}px ${FONT}`;
    ctx.fillText(fit(ctx, bonus, pw - 16), px + 8, pyc + ps * 0.36);
  });
}

function drawMains(ctx, b, x, y, w, { chips = false, gap = 21, maxY = Infinity } = {}) {
  let ry = y;
  [4, 5, 6].forEach((s) => {
    ctx.fillStyle = K.dim;
    ctx.font = `500 13px ${MONO}`;
    ctx.fillText(`SLOT ${s}`, x, ry);
    ctx.fillStyle = K.text;
    ctx.font = `600 18px ${FONT}`;
    const lines = wrap(ctx, b.main[s].replace(/\bER\b/g, 'Energy Regen'), w - 80, 2);
    lines.forEach((l, i) => ctx.fillText(l, x + 80, ry + i * 21));
    ry += gap + lines.length * 21;
  });
  const sy = ry + 6;
  ctx.fillStyle = K.dim;
  ctx.font = `500 13px ${MONO}`;
  ctx.fillText('SUBSTATS', x, sy);
  ctx.fillStyle = K.text;
  ctx.font = `500 17px ${FONT}`;
  // Ranked chips, best first: "1 CRIT Rate / CRIT DMG", "2 ATK %", … (a text line when they'd run past maxY).
  const groups = b.substats.split(/\s*>\s*/).map((g) => g.replace(/\bER\b/g, 'Energy Regen'));
  const chipRows = () => {
    let cx = x;
    let rows = 1;
    ctx.font = `600 16px ${FONT}`;
    groups.forEach((g) => {
      const cw = Math.min(w, ctx.measureText(g).width + 50);
      if (cx > x && cx + cw > x + w) {
        cx = x;
        rows += 1;
      }
      cx += cw + 8;
    });
    return rows;
  };
  if (chips && sy + 14 + chipRows() * 40 - 8 > maxY) chips = false;
  ctx.font = `500 17px ${FONT}`;
  if (chips) {
    let cx = x;
    let cy = sy + 14;
    groups.forEach((g, i) => {
      ctx.font = `600 16px ${FONT}`;
      const tw = ctx.measureText(g).width;
      const cw = Math.min(w, tw + 50);
      if (cx > x && cx + cw > x + w) {
        cx = x;
        cy += 40;
      }
      ctx.fillStyle = i === 0 ? 'rgba(245,181,68,0.16)' : 'rgba(255,255,255,0.07)';
      roundRect(ctx, cx, cy, cw, 32, 16);
      ctx.fill();
      ctx.fillStyle = i === 0 ? '#f5b544' : K.dim;
      ctx.font = `800 14px ${MONO}`;
      ctx.fillText(String(i + 1), cx + 13, cy + 21);
      ctx.fillStyle = K.fg;
      ctx.font = `600 16px ${FONT}`;
      ctx.fillText(fit(ctx, g, cw - 46), cx + 34, cy + 22);
      cx += cw + 8;
    });
    return cy + 32;
  }
  const subLines = wrap(ctx, b.substats.replace(/\bER\b/g, 'Energy Regen'), w, 3);
  subLines.forEach((l, i) => ctx.fillText(l, x, sy + 26 + i * 22));
  return sy + 26 + (subLines.length - 1) * 22;
}

async function drawBuild(ctx, W, H, a, base, _lo, tall) {
  const b = cardBuild(a);
  await head(ctx, W, a, base, b?.upcoming ? `Build card · ${b.label}` : 'Build card');
  const art = await loadAgentArt(a, base);
  agentBlock(ctx, a, art, 56, 100, {
    w: 130,
    h: 170,
    lean: 24,
    nameSize: 46,
    nameW: W - 214 - 160,
    roles: await loadRoleIcons(base, [a]),
  });
  if (!b) {
    if (a.quote) drawQuote(ctx, a.quote, 40, 282, W - 80, 330);
    else {
      ctx.fillStyle = K.muted;
      ctx.font = `500 22px ${FONT}`;
      ctx.fillText('No recommended build yet.', 56, 340);
    }
    await foot(ctx, W, H, base);
    return;
  }
  const eng = engineList(a, b);
  const icons = await loadEngines(eng.ids.slice(0, 5), base);
  const discs = await loadDiscs([...b.fourPiece, ...b.twoPiece], base);
  const infoEnd = infoBlock(ctx, a, 214, 194, tall ? W - 254 : 860, 1, await loadFactionLogo(a, base));
  if (tall) return drawBuildTall(ctx, W, H, a, base, b, icons, discs, eng);
  // Wide: the top team in the open space right of the chips.
  const best = teamTiers(a.id, b.teams, b.cardTeams)[0];
  const gx = Math.max(infoEnd + 40, 760);
  if (best && W - 40 - gx >= 300) {
    const tArts = Object.fromEntries(
      await Promise.all(best.team.map(async (id) => [id, await loadAgentArt(id, base)])),
    );
    ctx.fillStyle = K.dim;
    ctx.font = `600 13px ${MONO}`;
    ctx.fillText(`TOP TEAM · ${best.label.split(' · ')[0].toUpperCase()}`, gx, 160);
    teamRow(ctx, best.team, tArts, gx - 14, 172, W - 40 - gx, a.id, { r: 26, step: Math.min(110, (W - 40 - gx) / 3) });
  }
  const top = 282;
  // The panels stop short of the footer so the Bangboo row clears Matcha.
  const ph = 284;
  panel(ctx, 40, top, 420, ph, 'W-Engines', 'best to budget');
  drawEngineRows(ctx, eng.ids, icons, 58, top + 42, 384, 47, 5, eng.tags);
  panel(ctx, 476, top, 330, ph, 'Drive Disc sets', 'best, then alternatives');
  ctx.fillStyle = K.dim;
  ctx.font = `500 13px ${MONO}`;
  ctx.fillText('4-PIECE', 494, top + 56);
  const n4w = Math.min(2, b.fourPiece.length);
  drawSets(ctx, b.fourPiece, 494, top + 88, 296, 2, 47, discs, false, true);
  const y2w = top + 88 + (n4w - 1) * 47 + 40;
  ctx.fillStyle = K.dim;
  ctx.font = `500 13px ${MONO}`;
  ctx.fillText('2-PIECE', 494, y2w);
  drawSets(ctx, b.twoPiece, 494, y2w + 32, 296, n4w > 1 ? 2 : 3, 47, discs, true, true);
  panel(ctx, 822, top, 338, ph, 'Main stats');
  drawMains(ctx, b, 840, top + 62, 304, { chips: true, gap: 17, maxY: top + ph - 12 });

  const bangboo = b.bangboo.map((id) => BANGBOO_BY_ID[id]).filter(Boolean)[0];
  if (bangboo) {
    const bArt = await loadImage(
      `${base}bangboo/${BANGBOO_WITH_ART.has(bangboo.id) ? bangboo.id : 'placeholder'}.webp`,
    );
    ctx.fillStyle = K.muted;
    ctx.font = `500 14px ${MONO}`;
    ctx.fillText('BANGBOO', 60, 600);
    if (bArt) ctx.drawImage(bArt, 160, 574, (bArt.width / bArt.height) * 40, 40);
    ctx.fillStyle = K.fg;
    ctx.font = `700 20px ${FONT}`;
    ctx.fillText(bangboo.name, 160 + (bArt ? (bArt.width / bArt.height) * 40 + 12 : 0), 601);
  }
  const order = skillOrder(a, b);
  if (order) {
    ctx.fillStyle = K.muted;
    ctx.font = `500 14px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.fillText('LEVEL FIRST', 600, 600);
    ctx.textAlign = 'left';
    drawPriority(ctx, order, await loadSkillIcons(order, base), 612, 582, W - 40 - 612, 24, false);
  }
  await foot(ctx, W, H, base);
}

/** Bangboo and skill levelling order in one row of panels; returns the row height. */
/** A Bangboo's Additional Ability in one sentence, numbers at max level ("+60% DMG"). */
function bangbooAbility(id) {
  const ab = BANGBOO_SKILLS[id]?.ability;
  if (!ab) return null;
  const cols = Object.values(ab[3] ?? {});
  const text = ab[2].replace(/\{(\d+)\}/g, (_, n) => cols[n]?.at(-1) ?? '');
  return { name: ab[0], text };
}

async function bangbooAndPriority(ctx, a, b, base, x, y, w, h = 104) {
  const bg = b.bangboo.map((id) => BANGBOO_BY_ID[id]).filter(Boolean)[0];
  const order = skillOrder(a, b);
  if (!bg && !order) return 0;
  const bw = bg && order ? Math.round(w * 0.4) : w;
  if (bg) {
    const bArt = await loadImage(`${base}bangboo/${BANGBOO_WITH_ART.has(bg.id) ? bg.id : 'placeholder'}.webp`);
    panel(ctx, x, y, bw, h, 'Bangboo');
    if (bArt) ctx.drawImage(bArt, x + 20, y + 42, (bArt.width / bArt.height) * 50, 50);
    ctx.fillStyle = K.fg;
    ctx.font = `700 22px ${FONT}`;
    const tx = x + 20 + (bArt ? (bArt.width / bArt.height) * 50 + 16 : 0);
    const ab = h >= 120 ? bangbooAbility(bg.id) : null;
    ctx.fillText(fit(ctx, bg.name, x + bw - 20 - tx), tx, y + (ab ? 66 : 76));
    if (ab) {
      // Taller panel: its Additional Ability under the name.
      ctx.fillStyle = K.muted;
      ctx.font = `500 13.5px ${FONT}`;
      wrap(ctx, ab.text, x + bw - 20 - tx, 2).forEach((l, k) => ctx.fillText(l, tx, y + 88 + k * 18));
    }
  }
  if (order) {
    const px = bg ? x + bw + 16 : x;
    const pw = x + w - px;
    panel(ctx, px, y, pw, h, 'Skill priority', a.upcoming ? 'subject to change' : 'level first →');
    drawPriority(
      ctx,
      order,
      await loadSkillIcons(order, base),
      px + 12,
      y + 44 + Math.max(0, (h - 116) / 2),
      pw - 24,
      bg ? 28 : 32,
    );
  }
  return h;
}

/** The build card stacked for a tall image: W-Engines, then sets and main stats, then Bangboo. */
async function drawBuildTall(ctx, W, H, a, base, b, icons, discs, eng) {
  const iw = W - 80;
  let y = 286;
  panel(ctx, 40, y, iw, 340, 'W-Engines', 'best to budget');
  drawEngineRows(ctx, eng.ids, icons, 60, y + 46, iw - 40, 56, 5, eng.tags, true);
  y += 340 + 14;
  const sw = 500;
  const ph = 322;
  panel(ctx, 40, y, sw, ph, 'Drive Disc sets', 'best, then alternatives');
  ctx.fillStyle = K.dim;
  ctx.font = `500 13px ${MONO}`;
  ctx.fillText('4-PIECE', 60, y + 60);
  const n4 = Math.min(3, b.fourPiece.length);
  // Fewer sets: roomier rows, so the panel doesn't end in a gap.
  const gap = n4 + Math.min(3, b.twoPiece.length) < 6 ? 44 : 36;
  drawSets(ctx, b.fourPiece, 60, y + 94, sw - 40, 3, gap, discs);
  const y2 = y + 94 + n4 * gap + 6;
  ctx.fillStyle = K.dim;
  ctx.font = `500 13px ${MONO}`;
  ctx.fillText('2-PIECE', 60, y2);
  drawSets(ctx, b.twoPiece, 60, y2 + 32, sw - 40, 3, gap - 2, discs, true);
  panel(ctx, 40 + sw + 16, y, iw - sw - 16, ph, 'Main stats');
  const mx = 40 + sw + 36;
  const mw = iw - sw - 56;
  drawMains(ctx, b, mx, y + 66, mw, { chips: true, maxY: y + ph - 12 });
  y += ph + 14;
  y += (await bangbooAndPriority(ctx, a, b, base, 40, y, iw, 124)) + 14;
  // Teams: the Additional Ability and what turns it on (left), an example team showing it (right).
  const th = H - 58 - y;
  const team = b.teams.find((t) => t.includes(a.id)) ?? b.teams[0];
  if (team && th >= 120) {
    const p = PASSIVES[a.id];
    const ex = [a.id, ...team.filter((id) => id !== a.id)];
    const status = passiveStatus(ex).byId[a.id];
    const skillFile = SKILL_FILES[`../data/skills/${a.id}.json`];
    const abText = skillFile
      ? (await skillFile())?.ability?.text?.replace(/\s*\(.*?(wiki|numbers).*?\)\s*$/i, '')
      : null;
    const specs = p?.specialties ?? [];
    const [arts, specIcons, attrIcon, factionImg] = await Promise.all([
      Promise.all(ex.map(async (id) => [id, await loadAgentArt(id, base)])).then(Object.fromEntries),
      Promise.all(specs.map(async (sp) => [sp, await loadImage(`${base}specialties/${sp}.png`)])).then(
        Object.fromEntries,
      ),
      p?.attribute ? loadRoleIcons(base, [a]).then((r) => Object.values(r.attr)[0]) : null,
      p?.faction ? loadFactionLogo(a, base) : null,
    ]);
    panel(ctx, 40, y, iw, th, 'Team & Additional Ability', a.upcoming ? 'subject to change' : null);
    const half = Math.round(iw * 0.52);
    const lx = 60;
    const lw = half - 40;
    // Ability name, then "Turns on with" chips: each specialty, same attribute, same faction.
    ctx.fillStyle = K.fg;
    ctx.font = `700 18px ${FONT}`;
    ctx.fillText(fit(ctx, p?.name ?? 'Additional Ability', lw), lx, y + 64);
    let cx = lx;
    const cy = y + 76;
    ctx.fillStyle = K.dim;
    ctx.font = `500 12px ${MONO}`;
    ctx.fillText('ON WITH', cx, cy + 18);
    cx += ctx.measureText('ON WITH').width + 10;
    const chip = (img, label) => {
      ctx.font = `600 14px ${FONT}`;
      const w = (img ? 26 : 0) + ctx.measureText(label).width + 20;
      if (cx + w > lx + lw) return;
      ctx.fillStyle = 'rgba(92,201,138,0.14)';
      roundRect(ctx, cx, cy, w, 28, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(92,201,138,0.55)';
      ctx.stroke();
      if (img) ctx.drawImage(img, cx + 7, cy + 3, 22, 22);
      ctx.fillStyle = K.fg;
      ctx.fillText(label, cx + (img ? 32 : 10), cy + 19);
      cx += w + 6;
    };
    const SPEC = {
      attack: 'Attack',
      anomaly: 'Anomaly',
      rupture: 'Rupture',
      stun: 'Stun',
      armorer: 'Armorer',
      defense: 'Defense',
      support: 'Support',
    };
    if (p?.note) chip(null, p.note.replace(/^Any Agent who can /, ''));
    else specs.forEach((sp) => chip(specIcons[sp], SPEC[sp] ?? sp));
    if (p?.attribute) chip(attrIcon, 'Same attribute');
    if (p?.faction) chip(factionImg, 'Same faction');
    if (!p) {
      ctx.fillStyle = K.muted;
      ctx.font = `500 14px ${FONT}`;
      ctx.fillText('Condition not published yet', cx, cy + 19);
    }
    if (abText) {
      ctx.fillStyle = K.muted;
      ctx.font = `500 14px ${FONT}`;
      wrap(ctx, abText, lw, Math.max(1, Math.floor((y + th - 14 - (cy + 50)) / 18) + 1)).forEach((l, k) =>
        ctx.fillText(l, lx, cy + 50 + k * 18),
      );
    }
    ctx.strokeStyle = K.line;
    ctx.beginPath();
    ctx.moveTo(40 + half, y + 48);
    ctx.lineTo(40 + half, y + th - 14);
    ctx.stroke();
    // Example team: whoever turns the ability on gets a green tick.
    const via = new Set(status?.via ?? []);
    const ew = iw - half - 20;
    ctx.fillStyle = K.dim;
    ctx.font = `500 12px ${MONO}`;
    ctx.fillText('EXAMPLE', 40 + half + 20, y + 26);
    const estep = ew / 3;
    const ey = y + 38 + Math.max(0, (th - 130) / 2);
    ex.forEach((id, i) => {
      const m = AGENT_BY_ID[id];
      const ccx = 40 + half + 10 + estep * i + estep / 2;
      const on = via.has(m?.name);
      circleImage(ctx, arts[id], ccx, ey + 32, 32, id === a.id ? '#f2f2f2' : on ? '#5cc98a' : '#4a4a4a');
      if (on) {
        ctx.beginPath();
        ctx.arc(ccx + 24, ey + 56, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#3f9a64';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ccx + 19.5, ey + 56);
        ctx.lineTo(ccx + 23, ey + 59.5);
        ctx.lineTo(ccx + 28.5, ey + 52.5);
        ctx.stroke();
        ctx.lineWidth = 1;
      }
      ctx.fillStyle = id === a.id ? K.fg : K.text;
      ctx.font = `600 15px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(fit(ctx, shortName(m), estep - 6), ccx, ey + 84);
      ctx.textAlign = 'left';
    });
  }
  await foot(ctx, W, H, base);
}

// ---------- farm ----------

async function loadMatIcons(items, base) {
  const out = {};
  await Promise.all(
    items.map(async (it) => {
      const src = materialIcon(it.name, base);
      if (src && !(it.name in out)) out[it.name] = await loadImage(src);
    }),
  );
  return out;
}

// Card label for a material: "Chip" dropped so long names fit.
const cardName = (name) => name.replace(/ Chip$/, '');

function drawMatGroup(ctx, x, y, w, h, title, note, items, icons = {}) {
  panel(ctx, x, y, w, h, title, note);
  const rowH = Math.min(78, (h - 56) / items.length);
  items.forEach((it, i) => {
    const ry = y + 52 + i * rowH;
    if (icons[it.name]) {
      ctx.drawImage(icons[it.name], x + 14, ry + 4, 30, 30);
    } else {
      ctx.fillStyle = KIND[it.kind] ?? '#888';
      roundRect(ctx, x + 20, ry + 6, 6, rowH - 22, 3);
      ctx.fill();
    }
    ctx.fillStyle = K.text;
    ctx.font = `600 14.5px ${FONT}`;
    ctx.textAlign = 'right';
    const qty = `×${fmt(it.qty)}`;
    ctx.fillText(qty, x + w - 20, ry + 22);
    const qw = ctx.measureText(qty).width;
    ctx.textAlign = 'left';
    const hdd = it.kind === 'hdd';
    // Shrink a long name a little before cutting it short.
    const nm = cardName(hdd ? it.name.replace('Higher Dimensional Data: ', '') : it.name);
    for (let s = 14.5; s > 12.5 && ctx.measureText(nm).width > w - 76 - qw; s -= 0.5) ctx.font = `600 ${s}px ${FONT}`;
    ctx.fillText(fit(ctx, nm, w - 76 - qw), x + 52, ry + 22);
    ctx.fillStyle = K.dim;
    ctx.font = `500 12.5px ${FONT}`;
    // Two source lines when the row has room (and always for the last row), else one.
    const maxLines = i === items.length - 1 || rowH >= 58 ? 2 : 1;
    const src = wrap(ctx, hdd ? `Higher Dimensional Data · ${it.source}` : it.source, w - 72, maxLines);
    src.forEach((l, k) => ctx.fillText(l, x + 52, ry + 42 + k * 16));
  });
}

// The best W-Engine from the Agent's build and what it takes to reach level 60.
function bestEngineMats(a) {
  const id = cardBuild(a)?.wEngines?.[0];
  const w = id && W_ENGINE_BY_ID[id];
  const items = w && wEngineMaterials(w);
  if (!items) return null;
  // One-line sources for the card (the full ones are on the W-Engine page).
  const short = (it) => (it.kind === 'denny' ? it.source : 'Combat Simulation');
  return { w, items: items.map((it) => ({ ...it, source: short(it) })) };
}

// A short panel of tiles side by side: icon, amount, then the name (wide farm card).
function drawMatTiles(ctx, x, y, w, h, title, note, items, icons = {}) {
  panel(ctx, x, y, w, h, title, note);
  const cw = (w - 24) / items.length;
  items.forEach((it, i) => {
    const cx = x + 12 + i * cw + cw / 2;
    if (icons[it.name]) ctx.drawImage(icons[it.name], cx - 17, y + 44, 34, 34);
    ctx.textAlign = 'center';
    ctx.fillStyle = K.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.fillText(`×${fmt(it.qty)}`, cx, y + 96);
    ctx.fillStyle = K.dim;
    ctx.font = `500 12px ${FONT}`;
    wrap(ctx, cardName(it.name), cw - 8, 3).forEach((l, k) => ctx.fillText(l, cx, y + 114 + k * 14));
    ctx.textAlign = 'left';
  });
}

async function drawFarm(ctx, W, H, a, base, _lo, tall) {
  const m = materialsFor(a.id);
  const eng = bestEngineMats(a);
  await head(ctx, W, a, base, 'Farming card');
  const art = await loadAgentArt(a, base);
  // Wide card with a W-Engine: its panel sits top right, so the name gets less room.
  const engTop = eng && !tall;
  agentBlock(ctx, a, art, 56, 100, {
    w: 130,
    h: 170,
    lean: 24,
    nameSize: 46,
    nameW: engTop ? 400 : 760,
    minSize: engTop ? 24 : 32,
    roles: await loadRoleIcons(base, [a]),
  });
  if (!m) {
    ctx.fillStyle = K.muted;
    ctx.font = `500 22px ${FONT}`;
    ctx.fillText('No material list yet.', 56, 340);
    await foot(ctx, W, H, base);
    return;
  }
  const top = 290;
  const ph = 300;
  const w = 354;
  const icons = await loadMatIcons([...m.promotion, ...m.skill, ...m.core, ...(eng?.items ?? [])], base);
  if (tall) {
    // Stacked full width, one row per item; with a W-Engine, Core Skill and
    // W-Engine share the last row so everything fits the tall card.
    const rh = eng ? 48 : 56;
    let y = top;
    const skills = m.skill.map((x) => ({ ...x, qty: x.qty * SKILL_COUNT }));
    [
      ['Level up', 'level 1 → 60', m.promotion],
      ['Skills', `all ${SKILL_COUNT}, level 1 → 12`, skills],
    ].forEach(([title, note, items]) => {
      const h = 56 + items.length * rh;
      drawMatGroup(ctx, 40, y, W - 80, h, title, note, items, icons);
      y += h + 14;
    });
    if (eng) {
      const h = 56 + Math.max(m.core.length, eng.items.length) * rh;
      const half = (W - 80 - 16) / 2;
      drawMatGroup(ctx, 40, y, half, h, 'Core Skill', 'base → F', m.core, icons);
      drawMatGroup(ctx, 40 + half + 16, y, half, h, 'W-Engine', eng.w.name, eng.items, icons);
      y += h + 14;
    } else {
      const h = 56 + m.core.length * rh;
      drawMatGroup(ctx, 40, y, W - 80, h, 'Core Skill', 'base → F', m.core, icons);
      y += h + 14;
    }
    ctx.fillStyle = K.dim;
    ctx.font = `400 13px ${FONT}`;
    wrap(
      ctx,
      `${m.chipAttr} skill chips. The Hamster Cage Pass is only for level 11 → 12. Agent EXP: Investigator Logs from Combat Simulation.${eng ? ' W-Engine: best pick, level 1 → 60.' : ''}`,
      W - 80,
      2,
    ).forEach((l, i) => ctx.fillText(l, 40, y + 8 + i * 18));
    await foot(ctx, W, H, base);
    return;
  }
  drawMatGroup(ctx, 40, top, w, ph, 'Level up', 'level 1 → 60', m.promotion, icons);
  drawMatGroup(
    ctx,
    40 + w + 29,
    top,
    w,
    ph,
    'Skills',
    `all ${SKILL_COUNT}, level 1 → 12`,
    m.skill.map((x) => ({ ...x, qty: x.qty * SKILL_COUNT })),
    icons,
  );
  drawMatGroup(ctx, 40 + 2 * (w + 29), top, w, ph, 'Core Skill', 'base → F', m.core, icons);
  // The best W-Engine fills the space beside the name (under the mascot).
  if (eng) drawMatTiles(ctx, 640, 124, W - 40 - 640, 156, 'W-Engine', `${eng.w.name} · level 1 → 60`, eng.items, icons);
  ctx.fillStyle = K.dim;
  ctx.font = `400 13px ${FONT}`;
  ctx.fillText(
    `${m.chipAttr} skill chips. The Hamster Cage Pass is only for level 11 → 12. Agent EXP: Investigator Logs from Combat Simulation.${eng ? ' W-Engine materials from Combat Simulation.' : ''}`,
    40,
    616,
  );
  await foot(ctx, W, H, base);
}

// ---------- guide ----------

const KIND_TAG = {
  limited: ['Limited', '#e0b354'],
  standard: ['Standard', '#8fb3e0'],
  'a-rank': ['A-Rank', '#b58fd0'],
  free: ['Free', '#5cc98a'],
};

function teamRow(ctx, members, arts, x, y, w, current, { tags = false, r = 32, step = 140 } = {}) {
  const cy = y + r;
  members.forEach((id, i) => {
    const m = AGENT_BY_ID[id];
    const cx = x + 40 + i * step;
    const me = id === current;
    // The Agent the card is about: a thicker ring in their attribute colour.
    if (me) {
      ctx.beginPath();
      ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
      ctx.strokeStyle = ATTRIBUTE_BY_ID[m.attribute]?.color ?? '#f2f2f2';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.lineWidth = 1;
    }
    circleImage(ctx, arts[id], cx, cy, r, me ? '#f2f2f2' : '#4a4a4a');
    ctx.fillStyle = me ? K.fg : K.text;
    ctx.font = `${me ? 700 : 600} 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(fit(ctx, shortName(m), step - 16), cx, cy + r + 22);
    if (tags && m) {
      const [label, color] = KIND_TAG[acquisition(m)] ?? [];
      if (label) {
        ctx.fillStyle = color;
        ctx.font = `600 11px ${MONO}`;
        ctx.fillText(label.toUpperCase(), cx, cy + r + 38);
      }
    }
    ctx.textAlign = 'left';
  });
}

/**
 * How an Agent turns on their Additional Ability, as icons: their portrait +
 * a teammate of one of these specialties, or their attribute, or their
 * faction (guide card, under the W-Engines). Returns the height used.
 */
async function drawAbilityFormula(ctx, a, base, art, x, y, w) {
  const p = PASSIVES[a.id];
  ctx.fillStyle = K.dim;
  ctx.font = `500 12px ${MONO}`;
  ctx.fillText('ADDITIONAL ABILITY', x, y);
  ctx.fillStyle = K.fg;
  ctx.font = `700 17px ${FONT}`;
  ctx.fillText(fit(ctx, p?.name ?? 'Not published yet', w), x, y + 24);
  if (!p) return 30;
  const SPEC = {
    attack: 'Attack',
    anomaly: 'Anomaly',
    rupture: 'Rupture',
    stun: 'Stun',
    armorer: 'Armorer',
    defense: 'Defense',
    support: 'Support',
  };
  const specs = p.specialties ?? [];
  const [specIcons, roles, factionImg] = await Promise.all([
    Promise.all(specs.map(async (sp) => [sp, await loadImage(`${base}specialties/${sp}.png`)])).then(
      Object.fromEntries,
    ),
    p.attribute ? loadRoleIcons(base, [a]) : null,
    p.faction ? loadFactionLogo(a, base) : null,
  ]);
  // Options, each one icon with a label: a specialty, same attribute, same faction.
  const opts = [
    ...specs.map((sp) => ({ img: specIcons[sp], label: SPEC[sp] ?? sp })),
    ...(p.attribute ? [{ img: Object.values(roles?.attr ?? {})[0], label: 'Same attribute' }] : []),
    ...(p.faction ? [{ img: factionImg, label: 'Same faction' }] : []),
  ];
  const cy = y + 68;
  let cx = x + 28;
  circleImage(ctx, art, cx, cy - 2, 28, '#f2f2f2');
  cx += 38;
  ctx.fillStyle = K.fg;
  ctx.font = `700 26px ${FONT}`;
  ctx.fillText('+', cx, cy + 7);
  cx += 26;
  if (p.note) {
    ctx.fillStyle = K.text;
    ctx.font = `600 14px ${FONT}`;
    wrap(ctx, p.note, x + w - cx, 2).forEach((l, k) => ctx.fillText(l, cx, cy - 2 + k * 18));
    return 104;
  }
  opts.forEach((o, i) => {
    if (i) {
      ctx.fillStyle = K.dim;
      ctx.font = `500 13px ${MONO}`;
      ctx.fillText('or', cx, cy + 3);
      cx += ctx.measureText('or').width + 8;
    }
    ctx.font = `600 12px ${FONT}`;
    const tw = Math.max(56, ctx.measureText(o.label).width + 4);
    const ix = cx + tw / 2;
    ctx.fillStyle = 'rgba(92,201,138,0.14)';
    ctx.beginPath();
    ctx.arc(ix, cy - 2, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(92,201,138,0.55)';
    ctx.stroke();
    if (o.img) ctx.drawImage(o.img, ix - 18, cy - 20, 36, 36);
    ctx.fillStyle = K.text;
    ctx.font = `600 12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(o.label, ix, cy + 40);
    ctx.textAlign = 'left';
    cx += tw + 8;
  });
  return 112;
}

/** A compact materials table: icon, name, source, amount. */
function drawMatTable(ctx, x, y, w, title, items, icons, rh = 46) {
  ctx.fillStyle = K.dim;
  ctx.font = `500 12px ${MONO}`;
  ctx.fillText(fit(ctx, title.toUpperCase(), w), x, y);
  items.forEach((it, i) => {
    const ry = y + 14 + i * rh;
    if (i) {
      ctx.strokeStyle = K.line;
      ctx.beginPath();
      ctx.moveTo(x, ry - 4);
      ctx.lineTo(x + w, ry - 4);
      ctx.stroke();
    }
    // Short rows (a full card) drop the source line.
    const roomy = rh >= 40;
    const is = roomy ? 32 : 24;
    if (icons[it.name]) ctx.drawImage(icons[it.name], x, ry + 2, is, is);
    const tx = x + is + 10;
    ctx.fillStyle = K.text;
    ctx.font = `600 15px ${FONT}`;
    ctx.fillText(fit(ctx, cardName(it.name), w - is - 10 - 70), tx, ry + (roomy ? 17 : 19));
    if (roomy) {
      ctx.fillStyle = K.dim;
      ctx.font = `500 12px ${FONT}`;
      ctx.fillText(fit(ctx, it.source, w - 42 - 70), tx, ry + 34);
    }
    ctx.fillStyle = K.fg;
    ctx.font = `700 15px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`×${fmt(it.qty)}`, x + w, ry + (roomy ? 24 : 19));
    ctx.textAlign = 'left';
  });
}

async function drawGuide(ctx, W, H, a, base) {
  const b = cardBuild(a);
  const m = materialsFor(a.id);
  await head(ctx, W, a, base, b?.upcoming ? `Agent guide · ${b.label}` : 'Agent guide');
  const ids = [...new Set(teamTiers(a.id, b?.teams ?? [], b?.cardTeams).flatMap((t) => t.team))];
  const [art, icons, discs, ...rest] = await Promise.all([
    loadAgentArt(a, base),
    loadEngines(b?.wEngines.slice(0, 3) ?? [], base),
    loadDiscs(b ? [...b.fourPiece, ...b.twoPiece] : [], base),
    ...ids.map((id) => loadAgentArt(id, base)),
  ]);
  const arts = Object.fromEntries(ids.map((id, i) => [id, rest[i]]));
  agentBlock(ctx, a, art, 56, 100, {
    w: 150,
    h: 196,
    lean: 28,
    nameSize: 52,
    nameW: W - 234 - 160,
    roles: await loadRoleIcons(base, [a]),
  });
  infoBlock(ctx, a, 234, 206, 760, 2, await loadFactionLogo(a, base));
  let y = 322;
  if (b) {
    // Build: W-Engines with how the Additional Ability turns on under them,
    // the disc sets in the middle, main stats and substats on the right.
    const bh = 330;
    panel(ctx, 40, y, 1000, bh, 'Build');
    // Three columns, each under its own heading on one line, split by rules.
    const hy = y + 60;
    ctx.fillStyle = K.dim;
    ctx.font = `500 13px ${MONO}`;
    ctx.fillText('W-ENGINES', 58, hy);
    ctx.fillText('4-PIECE', 452, hy);
    ctx.fillText('MAIN STATS', 744, hy);
    ctx.strokeStyle = K.line;
    ctx.beginPath();
    [434, 726].forEach((lx) => {
      ctx.moveTo(lx, y + 44);
      ctx.lineTo(lx, y + bh - 18);
    });
    ctx.stroke();
    const ne = Math.min(3, b.wEngines.length);
    drawEngineRows(ctx, b.wEngines, icons, 58, hy + 8, 360, 42, 3);
    // The rule sits clear of the last W-Engine's tag line.
    const fy = hy + 8 + ne * 42 + 10;
    ctx.beginPath();
    ctx.moveTo(58, fy - 4);
    ctx.lineTo(418, fy - 4);
    ctx.stroke();
    await drawAbilityFormula(ctx, a, base, art, 58, fy + 12, 360);
    const n4g = Math.min(2, b.fourPiece.length);
    drawSets(ctx, b.fourPiece, 452, hy + 32, 260, 2, 54, discs, false, true);
    const y2g = hy + 32 + (n4g - 1) * 54 + 50;
    ctx.fillStyle = K.dim;
    ctx.font = `500 13px ${MONO}`;
    ctx.fillText('2-PIECE', 452, y2g);
    drawSets(ctx, b.twoPiece, 452, y2g + 32, 260, n4g > 1 ? 2 : 3, 54, discs, true, true);
    drawMains(ctx, b, 744, hy + 36, 276, { chips: true, maxY: y + bh - 14 });
    y += bh + 6;
    // Four teams by how easy the teammates are to get: Premium, two Solid
    // (standard S-Ranks or A-Ranks) and F2P (A-Ranks only), two per row.
    const tiers = teamTiers(a.id, b.teams, b.cardTeams);
    const tn = Math.ceil(tiers.length / 2);
    if (tn) {
      const rowH = 134;
      panel(ctx, 40, y, 1000, 50 + tn * rowH, 'Teams', 'premium → free to play');
      tiers.forEach((t, i) => {
        const tx = 56 + (i % 2) * 500;
        const ty = y + 58 + Math.floor(i / 2) * rowH;
        // The tier as an upright tag on the left, coloured like the S / A / B
        // rank badges (Premium S, Solid A, F2P B); the team takes the rest.
        const stops = {
          premium: ['#ffe866', '#ff9d3a', '#ff3d8f'],
          solid: ['#ff7ad9', '#e04cff', '#9c46ff'],
          f2p: ['#c35bff', '#7f7dff', '#47d9ff'],
        }[t.tier];
        const th = rowH - 16;
        const g = ctx.createLinearGradient(tx, ty - 6, tx, ty - 6 + th);
        stops.forEach((c, k) => g.addColorStop(k / (stops.length - 1), c));
        ctx.fillStyle = g;
        roundRect(ctx, tx, ty - 6, 28, th, 9);
        ctx.fill();
        ctx.save();
        ctx.translate(tx + 14, ty - 6 + th / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#141414';
        ctx.font = `800 13px ${MONO}`;
        ctx.textAlign = 'center';
        ctx.fillText(t.label.split(' · ')[0].toUpperCase(), 0, 5);
        ctx.restore();
        teamRow(ctx, t.team, arts, tx + 52, ty - 4, 420, a.id, { tags: true, r: 38, step: 150 });
      });
      if (tiers.length > 1) {
        ctx.strokeStyle = K.line;
        ctx.beginPath();
        ctx.moveTo(540, y + 48);
        ctx.lineTo(540, y + 36 + tn * rowH);
        ctx.stroke();
      }
      y += 50 + tn * rowH + 8;
    }
    // Bangboo (with its ability) and skill levelling order share one row.
    y += (await bangbooAndPriority(ctx, a, b, base, 40, y, 1000, 120)) + 8;
  }
  if (!b && a.quote) y += drawQuote(ctx, a.quote, 40, y, 1000, 420) + 18;
  // Materials: one container, the Agent's and the best W-Engine's side by side.
  const perSkill = (it) => ({ ...it, qty: it.qty * SKILL_COUNT });
  const agentItems = m ? [m.promotion[1], perSkill(m.skill[2]), m.core[0], m.core[1]].filter(Boolean) : [];
  const eng = bestEngineMats(a);
  const engItems = eng ? eng.items.filter((it) => it.kind !== 'denny') : [];
  // Also needed, in the panel's header: Hamster Cage Passes and all the Denny
  // (promotion, every skill, Core and the W-Engine) as one total.
  const extras = m
    ? [
        mergeItems(
          [...m.promotion, ...m.skill.map(perSkill), ...m.core, ...(eng?.items ?? [])]
            .filter((it) => it.kind === 'denny')
            .map((it) => [it]),
        )[0],
        perSkill(m.skill.find((it) => it.kind === 'pass')),
      ].filter(Boolean)
    : [];
  if (agentItems.length || engItems.length) {
    const rows = Math.max(agentItems.length, engItems.length);
    // A little padding under the last row so it doesn't sit on the panel's edge.
    const rh = Math.max(26, Math.min(46, Math.floor((H - 58 - y - 80) / rows)));
    const mh = 80 + rows * rh;
    panel(ctx, 40, y, 1000, mh, 'Farm first', '');
    const micons = await loadMatIcons([...agentItems, ...engItems, ...extras], base);
    // "Lv 60, skills and Core · [icon] Denny ×4,105,000 · [icon] Hamster Cage Pass ×5", right-aligned.
    {
      let rx = 1020;
      ctx.textAlign = 'right';
      for (const it of [...extras].reverse()) {
        ctx.font = `700 14px ${FONT}`;
        ctx.fillStyle = K.fg;
        const q = `×${fmt(it.qty)}`;
        ctx.fillText(q, rx, y + 30);
        rx -= ctx.measureText(q).width + 6;
        ctx.font = `500 14px ${FONT}`;
        ctx.fillStyle = K.text;
        ctx.fillText(it.name, rx, y + 30);
        rx -= ctx.measureText(it.name).width + 6;
        if (micons[it.name]) ctx.drawImage(micons[it.name], rx - 22, y + 13, 22, 22);
        rx -= 22 + 18;
      }
      ctx.fillStyle = K.dim;
      ctx.font = `500 13px ${FONT}`;
      ctx.fillText('Lv 60, skills and Core ·', rx + 8, y + 30);
      ctx.textAlign = 'left';
    }
    const cols = [
      agentItems.length && { title: shortName(a), items: agentItems },
      engItems.length && { title: `${eng.w.name} · W-Engine`, items: engItems },
    ].filter(Boolean);
    const cw = cols.length > 1 ? 466 : 960;
    cols.forEach((c, i) => drawMatTable(ctx, 60 + i * (cw + 28), y + 56, cw, c.title, c.items, micons, rh));
    if (cols.length > 1) {
      ctx.strokeStyle = K.line;
      ctx.beginPath();
      ctx.moveTo(540, y + 46);
      ctx.lineTo(540, y + mh - 14);
      ctx.stroke();
    }
  }
  await foot(ctx, W, H, base);
}

// ---------- my build ----------

/** Left edge of the W-Engine panel on a tall My build card. */
const EW_X = 680;

/** Sets a font that fits `text` in `w`, shrinking from `max` to `min` px. */
function shrink(ctx, text, w, weight, max, min) {
  let size = max;
  ctx.font = `${weight} ${size}px ${FONT}`;
  while (size > min && ctx.measureText(text).width > w) ctx.font = `${weight} ${(size -= 0.5)}px ${FONT}`;
}

/** The reader's own build: their W-Engine, each Drive Disc and the set bonuses. */
async function drawMine(ctx, W, H, a, base, lo, tall, { note = '', skills = null, core = null } = {}) {
  await head(ctx, W, a, base, 'My build');
  const art = await loadAgentArt(a, base);
  agentBlock(ctx, a, art, 56, 100, {
    w: 130,
    h: 170,
    lean: 24,
    nameSize: 46,
    nameW: tall ? EW_X - 214 - 24 : W - 214 - 160,
    minSize: tall ? 26 : 32,
    roles: await loadRoleIcons(base, [a]),
  });
  if (!lo) {
    ctx.fillStyle = K.muted;
    ctx.font = `500 22px ${FONT}`;
    ctx.fillText('No build saved yet.', 56, 340);
    await foot(ctx, W, H, base);
    return;
  }
  // Cortado's build review: the rank on his face screen, the score beside him.
  const review0 = reviewBuild(a.id, lo);
  // The re-roll pick is the card's NEXT line, so the notes skip it.
  const review = review0 && { ...review0, notes: review0.notes.filter((n) => !n.reroll) };
  if (review?.rank && review.score != null) {
    rankFace(ctx, review.rank, W - 130, 46, 90);
    const right = W - 142;
    ctx.textAlign = 'right';
    ctx.fillStyle = K.muted;
    ctx.font = `500 13px ${MONO}`;
    ctx.fillText('CORTADO’S REVIEW', right, 78);
    ctx.font = `600 16px ${FONT}`;
    const outW = ctx.measureText('/100').width;
    ctx.fillText('/100', right, 122);
    ctx.fillStyle = K.fg;
    ctx.font = `800 44px ${DISPLAY}`;
    ctx.fillText(String(review.score), right - outW - 4, 122);
    ctx.textAlign = 'left';
  }
  const attrName = ATTRIBUTE_BY_ID[a.attribute]?.name;
  const label = (st) => (st === 'Attribute DMG' ? `${attrName} DMG` : st);
  const e = lo.wEngine && W_ENGINE_BY_ID[lo.wEngine];
  const setIds = lo.discs.map((d) => d.set).filter(Boolean);
  const [engines, discArt, logo] = await Promise.all([
    loadEngines(e ? [e.id] : [], base),
    loadDiscs(setIds, base),
    loadFactionLogo(a, base),
  ]);

  // Mindscape / Potential chips beside the faction, in place of the stat targets.
  let px = 214;
  const chips = [`Mindscape M${lo.mindscape ?? 0}`];
  if (hasPotential(a.id)) chips.push(`Potential ${lo.potential ? ROMAN[lo.potential] : 'none'}`);
  if (logo) {
    ctx.drawImage(logo, px, 190, 36, 36);
    px += 40;
  }
  // On a tall image the W-Engine sits to the right, so chips that don't fit wrap to a second row.
  let py = 194;
  [shownFaction(a).name, ...chips].forEach((t, i) => {
    ctx.font = `600 14px ${FONT}`;
    if (tall && i > 0 && px + ctx.measureText(t).width + 24 > EW_X - 16) {
      px = 214;
      py += 38;
    }
    px += pill(ctx, t, px, py, i > 0 ? { fg: K.fg, bg: 'rgba(255,255,255,0.12)', line: '#5a5a5a' } : {}) + 8;
  });

  // Wide: the panels start just under the portrait, so its frame isn't covered.
  const top = tall ? 262 : 276;
  const ph = tall ? 274 : 262;
  const eh = 170;
  const stats = buildStats(a, lo, core);

  // Wide: the build's numbers in the open space between the chips and the QR code.
  if (!tall && stats?.shown.length) {
    const gx = Math.max(px + 28, 600);
    const gw = W - 40 - 124 - 28 - gx;
    if (gw >= 260) {
      ctx.strokeStyle = K.line;
      ctx.beginPath();
      ctx.moveTo(gx - 16, 112);
      ctx.lineTo(gx - 16, 236);
      ctx.stroke();
      ctx.fillStyle = K.dim;
      ctx.font = `600 13px ${MONO}`;
      ctx.fillText('STATS', gx, 122);
      const list = stats.shown.slice(0, 6);
      const colW = (gw - 20) / 2;
      list.forEach((r, i) => {
        const cx2 = gx + (i % 2) * (colW + 20);
        const cy2 = 156 + Math.floor(i / 2) * 36;
        ctx.fillStyle = K.muted;
        ctx.font = `500 15px ${FONT}`;
        // A narrow grid (long chips beside it) takes the shorter names.
        const val = r.stat === 'Energy Regen' ? r.have.toFixed(1) : fmtStat(r.have, r.pct);
        ctx.font = `700 20px ${FONT}`;
        const room = colW - ctx.measureText(val).width - 10;
        ctx.font = `500 15px ${FONT}`;
        const nm =
          ctx.measureText(statShort(r.stat)).width > room
            ? (TILE_SHORT[r.stat] ?? statShort(r.stat))
            : statShort(r.stat);
        shrink(ctx, nm, room, 500, 15, 12);
        ctx.fillText(nm, cx2, cy2);
        ctx.fillStyle = K.fg;
        ctx.font = `700 20px ${FONT}`;
        ctx.textAlign = 'right';
        ctx.fillText(val, cx2 + colW, cy2);
        ctx.textAlign = 'left';
      });
    }
  }

  // The player's own note, under the chips: up to three lines on a tall image
  // (beside the W-Engine), one on a wide one.
  const memo = (note ?? '').trim().replace(/\s+/g, ' ');
  // Tall without a note: the disc plan (what to keep or re-roll) fills the space under the chips.
  const nextUp = tall && !memo && stats?.next;
  if (nextUp) drawNext(ctx, stats.next, 214, py + 64, EW_X - 24 - 214, 2);
  if (memo) {
    const nx = 214;
    ctx.fillStyle = K.dim;
    ctx.font = `600 12px ${MONO}`;
    if (tall) {
      const ny = py + 64;
      ctx.fillText('NOTES', nx, ny);
      ctx.fillStyle = K.text;
      ctx.font = `italic 500 15px ${FONT}`;
      wrap(ctx, memo, EW_X - 24 - nx, 3).forEach((l, i) => ctx.fillText(l, nx, ny + 21 + i * 20));
    } else {
      const ny = py + 54;
      ctx.fillText('NOTES', nx, ny);
      const lw = ctx.measureText('NOTES').width + 10;
      ctx.fillStyle = K.text;
      ctx.font = `italic 500 15px ${FONT}`;
      ctx.fillText(fit(ctx, memo, W - 190 - nx - lw), nx + lw, ny);
    }
  }

  // W-Engine: a panel on the left, or beside the Agent's name on a tall image.
  if (tall) {
    const ex = EW_X;
    const ew = W - 40 - ex;
    const ey = 146;
    panel(ctx, ex, ey, ew, eh, 'W-Engine', e ? `Phase ${lo.refinement ?? 1}` : null);
    if (e) {
      engineIcon(ctx, engines[e.id], ex + 14, ey + 46, 100);
      rankBadge(ctx, e.rank, ex + 100, ey + 136, 14);
      const tx = ex + 128;
      const tw2 = ew - 128 - 18;
      ctx.fillStyle = K.fg;
      ctx.font = `700 20px ${FONT}`;
      const lines = wrap(ctx, e.name, tw2, 2);
      lines.forEach((l, i) => ctx.fillText(l, tx, ey + 70 + i * 24));
      ctx.fillStyle = K.muted;
      ctx.font = `500 15px ${FONT}`;
      [e.base && `Base ${e.base.stat} ${e.base.max}`, e.advanced && `${e.advanced.stat} ${e.advanced.max}`]
        .filter(Boolean)
        .forEach((t, i) => ctx.fillText(fit(ctx, t, tw2), tx, ey + 76 + lines.length * 24 + i * 20));
      if (e.specialty !== a.specialty) {
        ctx.fillStyle = '#d9a35a';
        ctx.font = `500 13px ${FONT}`;
        ctx.fillText(fit(ctx, 'Other specialty: passive won’t apply', ew - 36), ex + 18, ey + eh - 12);
      }
    } else {
      ctx.fillStyle = K.muted;
      ctx.font = `500 18px ${FONT}`;
      ctx.fillText('None equipped', ex + 20, ey + 80);
    }
  } else panel(ctx, 40, top, 264, ph, 'W-Engine');
  if (tall) {
    /* drawn above */
  } else if (e) {
    engineIcon(ctx, engines[e.id], 56, top + 48, 100);
    rankBadge(ctx, e.rank, 172, top + 66, 16);
    ctx.fillStyle = K.fg;
    ctx.font = `800 30px ${DISPLAY}`;
    ctx.fillText(`P${lo.refinement ?? 1}`, 196, top + 76);
    ctx.fillStyle = K.dim;
    ctx.font = `500 13px ${MONO}`;
    ctx.fillText('PHASE', 196, top + 98);
    // Active modifiers under the phase, to fill the space beside the art.
    const fav2 = activeStats(a.id);
    const mods2 = lo.discs.reduce((n, d) => n + activeRolls(d, fav2), 0);
    ctx.fillStyle = K.fg;
    ctx.font = `800 22px ${DISPLAY}`;
    ctx.fillText(String(mods2), 196, top + 132);
    ctx.fillStyle = K.dim;
    ctx.font = `500 13px ${MONO}`;
    ctx.fillText('ACTIVE MODS', 196, top + 150);
    ctx.fillStyle = K.fg;
    ctx.font = `700 21px ${FONT}`;
    const lines = wrap(ctx, e.name, 224, 2);
    lines.forEach((l, i) => ctx.fillText(l, 60, top + 184 + i * 26));
    const stats = [
      e.base && `Base ${e.base.stat} ${e.base.max}`,
      e.advanced && `${e.advanced.stat} ${e.advanced.max}`,
    ].filter(Boolean);
    ctx.fillStyle = K.muted;
    ctx.font = `500 15px ${FONT}`;
    stats.forEach((t, i) => ctx.fillText(fit(ctx, t, 224), 60, top + 186 + lines.length * 26 + i * 20));
    if (e.specialty !== a.specialty) {
      ctx.fillStyle = '#d9a35a';
      ctx.font = `500 13px ${FONT}`;
      ctx.fillText(fit(ctx, 'Other specialty: passive won’t apply', 224), 60, top + ph - 10);
    }
  } else {
    ctx.fillStyle = K.muted;
    ctx.font = `500 18px ${FONT}`;
    ctx.fillText('None equipped', 60, top + 80);
  }

  const fav = activeStats(a.id);
  const grades = Object.fromEntries(discPlan(a.id, lo).map((p) => [p.slot, p.grade]));
  // Drive Discs: six tiles, 3 × 2 (2 × 3 on a tall image, each tile one row:
  // disc, set and main stat, then its substats in a column).
  const dx = tall ? 40 : 320;
  const dw = tall ? W - 80 : 530;
  const dtop = tall ? 332 : top;
  const cols = tall ? 2 : 3;
  const th = tall ? 104 : 99;
  const dh = tall ? 46 + 3 * th + 2 * 10 + 20 : ph;
  panel(ctx, dx, dtop, dw, dh, 'Drive Discs');
  const tw = (dw - 40 - 8 * (cols - 1)) / cols;
  const ic = tall ? 56 : 46;
  lo.discs.forEach((d, i) => {
    const slot = i + 1;
    // Tall: slots 1–3 down the left, 4–6 down the right. Wide: 1–3 on top, 4–6 below.
    const col = tall ? Math.floor(i / 3) : i % cols;
    const row = tall ? i % 3 : Math.floor(i / cols);
    const tx = dx + 20 + col * (tw + 8);
    const ty = dtop + 46 + row * (th + 10);
    if (tall) {
      drawDiscRow(ctx, d, slot, discArt, fav, label, tx, ty, tw, th, ic, grades[slot]);
      return;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    roundRect(ctx, tx, ty, tw, th, 10);
    ctx.fill();
    ctx.strokeStyle = d.set ? setColor(d.set) : '#3a3a3a';
    ctx.globalAlpha = d.set ? 0.55 : 1;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
    const img = d.set && discArt[d.set];
    if (img) ctx.drawImage(img, tx + 10, ty + 10, ic, ic);
    if (grades[slot]) gradeBadge(ctx, grades[slot], tx + 10 + ic - 2, ty + 14, 12);
    if (!img) {
      ctx.beginPath();
      ctx.arc(tx + 10 + ic / 2, ty + 10 + ic / 2, ic / 2 - 2, 0, Math.PI * 2);
      ctx.strokeStyle = '#4a4a4a';
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Beside the disc: the slot, then the main stat; under them the
    // four substats in two columns (the set shows by its art and in Set bonuses).
    const lx = tx + ic + 18;
    ctx.fillStyle = K.dim;
    ctx.font = `600 12px ${MONO}`;
    ctx.fillText(`SLOT ${slot}`, lx, ty + 24);
    const st = mainStatOf(slot, d);
    const max = d.set ? mainMax(slot, d) : null;
    ctx.fillStyle = K.fg;
    let mainText = st ? `${statShort(label(st))}${max ? ` ${max}` : ''}` : d.set ? 'Main not set' : 'Empty';
    const mw = tx + tw - 10 - lx;
    ctx.font = `700 12px ${FONT}`;
    // A variant attribute (Genesis Flare) falls back to its base one (Fire), as the game's disc says.
    const baseAttr = ATTRIBUTE_BY_ID[ATTRIBUTE_BY_ID[a.attribute]?.base]?.name;
    if (st === 'Attribute DMG' && baseAttr && ctx.measureText(mainText).width > mw)
      mainText = `${baseAttr} DMG${max ? ` ${max}` : ''}`;
    shrink(ctx, mainText, mw, 700, 15, 11);
    ctx.fillText(mainText, lx, ty + 46);
    const subs = (d.subs ?? []).slice(0, 4);
    const cw2 = (tw - 20 - 8) / 2;
    if (!subs.length && d.set) {
      ctx.fillStyle = K.dim;
      ctx.font = `500 12px ${FONT}`;
      ctx.fillText('No substats set', tx + 10, ty + 78);
    }
    subs.forEach((sub, k) => {
      const sx2 = tx + 10 + (k % 2) * (cw2 + 8);
      const sy2 = ty + 72 + Math.floor(k / 2) * 18;
      ctx.fillStyle = fav.has(sub.stat) ? '#f5b544' : K.dim;
      ctx.font = `600 12.5px ${FONT}`;
      const up = sub.up ? `+${sub.up}` : '';
      const upW = up ? ctx.measureText(up).width + 4 : 0;
      ctx.fillText(fit(ctx, TILE_SHORT[sub.stat] ?? statShort(sub.stat), cw2 - upW), sx2, sy2);
      if (up) {
        ctx.textAlign = 'right';
        ctx.fillText(up, sx2 + cw2, sy2);
        ctx.textAlign = 'left';
      }
    });
  });

  // Set bonuses: beside the discs, or under them on a tall image.
  const bx = tall ? 40 : 866;
  const bw = W - 40 - bx;
  const btop = tall ? dtop + dh + 16 : top;
  const { twos, counts } = discBonuses(lo.discs);
  // The 4-piece bonus cut to its first sentence: the full text is on the site.
  const bonusParts = (id) => {
    const set = DRIVE_DISC_BY_ID[id];
    const n = counts.find((c) => c.id === id).count;
    return n >= 4 ? [`2: ${set.twoPiece}`, `4: ${firstSentence(set.fourPiece)}`] : [`2: ${set.twoPiece}`];
  };
  // On a tall image: one tile per set, two side by side (like the discs), each a
  // row with the disc beside its name and bonuses. The panel fits the tiles.
  let bh = ph;
  // Mindscapes and Potential unlocked: short lines beside (tall) or under (wide) the sets.
  const unlocks = await unlockLines(a, lo);
  const mTitle = `Mindscape M${lo.mindscape ?? 0}${hasPotential(a.id) && lo.potential ? ` · Potential ${ROMAN[lo.potential]}` : ''}`;
  if (tall && unlocks.length) {
    const sets = twos.slice(0, 3);
    const lw2 = Math.round((W - 80 - 16) * 0.42);
    const rx = bx + lw2 + 16;
    const rw = W - 40 - rx;
    bh = Math.max(46 + Math.max(1, sets.length) * 54 + 6, 46 + unlocks.length * 26 + 8);
    panel(ctx, bx, btop, lw2, bh, 'Set bonuses');
    if (!sets.length) {
      ctx.fillStyle = K.muted;
      ctx.font = `500 15px ${FONT}`;
      wrap(ctx, 'No set bonus yet: two discs of a set give its 2-piece bonus.', lw2 - 40, 3).forEach((l, i) =>
        ctx.fillText(l, bx + 20, btop + 74 + i * 20),
      );
    }
    sets.forEach((id, i) =>
      drawSetCompact(
        ctx,
        id,
        counts.find((c) => c.id === id).count,
        discArt[id],
        bx + 20,
        btop + 72 + i * 54,
        lw2 - 40,
        14,
      ),
    );
    panel(ctx, rx, btop, rw, bh, mTitle);
    drawUnlocks(ctx, unlocks, rx + 20, btop + 70, rw - 40, 26, 15, btop + bh - 10);
  } else if (tall) {
    const sets = twos.slice(0, 4);
    const bc = Math.min(2, Math.max(1, sets.length));
    const inner = bw - 40 - 8 * (bc - 1);
    // A 4-piece next to a 2-piece gets the wider tile: it has the longer text.
    const four = (id) => (counts.find((c) => c.id === id)?.count ?? 0) >= 4;
    const tileW = (i) => {
      if (bc === 1) return inner;
      const row = sets.slice(i - (i % 2), i - (i % 2) + 2);
      if (row.length === 2 && four(row[0]) !== four(row[1])) return inner * (four(sets[i]) ? 0.62 : 0.38);
      return inner / 2;
    };
    const textWOf = (i) => tileW(i) - 24 - 48 - 12;
    ctx.font = `500 15px ${FONT}`;
    const tileH = (id, i) => 44 + bonusParts(id).reduce((k, t) => k + wrap(ctx, t, textWOf(i), 4).length * 20, 0) + 12;
    const rowsH = [];
    sets.forEach((id, i) => {
      const r = Math.floor(i / bc);
      rowsH[r] = Math.max(rowsH[r] ?? 0, Math.max(76, tileH(id, i)));
    });
    bh = sets.length ? 46 + rowsH.reduce((k, h) => k + h + 8, 0) + 12 : 112;
    panel(ctx, bx, btop, bw, bh, 'Set bonuses');
    if (!sets.length) {
      ctx.fillStyle = K.muted;
      ctx.font = `500 16px ${FONT}`;
      ctx.fillText(
        fit(ctx, 'No set bonus yet: two discs of a set give its 2-piece bonus.', bw - 40),
        bx + 20,
        btop + 74,
      );
    }
    let ry = btop + 46;
    sets.forEach((id, i) => {
      const r = Math.floor(i / bc);
      if (i % bc === 0 && r > 0) ry += rowsH[r - 1] + 8;
      const tx = bx + 20 + (i % bc ? tileW(i - 1) + 8 : 0);
      const btw = tileW(i);
      const textW = textWOf(i);
      const th2 = rowsH[r];
      const set = DRIVE_DISC_BY_ID[id];
      const n = counts.find((c) => c.id === id).count;
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      roundRect(ctx, tx, ry, btw, th2, 10);
      ctx.fill();
      ctx.strokeStyle = setColor(id);
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (discArt[id]) ctx.drawImage(discArt[id], tx + 12, ry + (th2 - 48) / 2, 48, 48);
      const lx = tx + 12 + 48 + 12;
      // A shorter tile's text sits in the middle of its row, beside the disc.
      ctx.font = `500 15px ${FONT}`;
      const own = tileH(id, i);
      const oy = ry + Math.max(0, (th2 - own) / 2);
      ctx.fillStyle = K.fg;
      shrink(ctx, set.name, textW - 40, 700, 17, 13);
      ctx.fillText(fit(ctx, set.name, textW - 40), lx, oy + 28);
      ctx.fillStyle = K.dim;
      ctx.font = `600 13px ${MONO}`;
      ctx.textAlign = 'right';
      ctx.fillText(`×${n}`, tx + btw - 12, oy + 28);
      ctx.textAlign = 'left';
      ctx.fillStyle = K.text;
      ctx.font = `500 15px ${FONT}`;
      let ly = oy + 30;
      bonusParts(id).forEach((t) =>
        wrap(ctx, t, textW, 4).forEach((l) => {
          ly += 20;
          ctx.fillText(l, lx, ly);
        }),
      );
    });
  }
  if (!tall) panel(ctx, bx, btop, bw, bh, 'Set bonuses');
  let by = btop + 58;
  // Wide with unlocks: the sets as two short lines each, then the Mindscapes.
  const wideUnlocks = !tall && unlocks.length > 0;
  if (wideUnlocks) {
    by = btop + 52;
    twos.slice(0, 3).forEach((id) => {
      drawSetCompact(ctx, id, counts.find((c) => c.id === id).count, discArt[id], bx + 20, by + 4, bw - 40, 13);
      by += 40;
    });
    ctx.fillStyle = K.dim;
    ctx.font = `600 12px ${MONO}`;
    ctx.fillText(fit(ctx, mTitle.toUpperCase(), bw - 40), bx + 20, by + 4);
    drawUnlocks(ctx, unlocks, bx + 20, by + 24, bw - 40, 18, 12.5, top + ph - 12);
  }
  if (!tall && !twos.length) {
    ctx.fillStyle = K.muted;
    ctx.font = `500 16px ${FONT}`;
    wrap(ctx, 'No set bonus yet: two discs of a set give its 2-piece bonus.', bw - 40, 3).forEach((l, i) =>
      ctx.fillText(l, bx + 20, by + i * 22),
    );
  }
  (tall || wideUnlocks ? [] : twos.slice(0, 3)).forEach((id) => {
    const set = DRIVE_DISC_BY_ID[id];
    const n = counts.find((c) => c.id === id).count;
    if (discArt[id]) ctx.drawImage(discArt[id], bx + 20, by - 22, 30, 30);
    ctx.fillStyle = K.fg;
    shrink(ctx, set.name, bw - 106, 700, 17, 13);
    ctx.fillText(fit(ctx, set.name, bw - 106), bx + 58, by - 2);
    ctx.fillStyle = K.dim;
    ctx.font = `600 13px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.fillText(`×${n}`, bx + bw - 20, by - 2);
    ctx.textAlign = 'left';
    ctx.fillStyle = K.text;
    ctx.font = `500 ${tall ? 16 : 14}px ${FONT}`;
    const parts = bonusParts(id);
    by += 10;
    parts.forEach((t) => {
      const lines = wrap(ctx, t, bw - 40, tall ? 7 : twos.length > 1 ? (n >= 4 ? 5 : 2) : n >= 4 ? 7 : 3);
      lines.forEach((l) => {
        by += tall ? 23 : 19;
        ctx.fillText(l, bx + 20, by);
      });
    });
    by += 34;
  });
  const SKILL_IDS = ['basic', 'dodge', 'assist', 'special', 'chain'];
  const hasSkills = Boolean((skills && SKILL_IDS.some((k) => skills[k])) || core != null);
  const skillIcons = hasSkills ? await loadSkillIcons([...SKILL_IDS, 'core'], base) : {};
  // The build code goes in the QR code only (the text took too much room).
  const code = buildCode(a.id, lo);
  if (ctx.canvas.dataset) ctx.canvas.dataset.code = code;
  if (tall) {
    const Q = 104;
    let ay = btop + bh + 16;
    const st = stats && (nextUp ? { ...stats, next: null } : stats);
    let sh = 0;
    if (st) {
      const left = st.goals.length ? Math.min(4, st.goals.length) + 1 : 0;
      const right = Math.ceil(Math.min(8, st.shown.length + (left ? 0 : 1)) / 2);
      sh = 50 + Math.max(left, right) * 31 + 34 + (st.next ? 34 : 0);
    }
    // Cortado's notes get their own panel when there's room (down to the skill levels,
    // or beside the QR code without them); otherwise they go inside the stats panel.
    const nw = hasSkills ? W - 80 : W - 80 - Q - 20;
    const notesY = ay + (sh ? sh + 16 : 0);
    const ah = (hasSkills ? H - 160 : H - 56) - notesY;
    const notesPanel = ah >= 58 && (review?.notes?.length ?? 0) > 0;
    if (st) drawStatsPanel(ctx, st, 40, ay, W - 80, sh, notesPanel ? null : review);
    ay = notesY;
    if (notesPanel) {
      panel(ctx, 40, ay, nw, ah, 'Cortado’s notes', review?.score != null ? `${review.score}/100` : null);
      const short = ah < 110;
      drawReviewNotes(
        ctx,
        short ? { ...review, notes: (review?.notes ?? []).slice(0, 1) } : review,
        60,
        ay + (short ? 52 : 62),
        nw - 40,
        ah - 56,
        short ? 1 : 2,
      );
    }
    // Skill levels: a panel beside the QR code, filling the space down to the footer,
    // or a row under the notes panel.
    const pb = H - 70;
    const skillPanel = hasSkills && !notesPanel && pb - ay >= 84;
    if (skillPanel) {
      const pw = W - 80 - Q - 16;
      const ph2 = pb - ay;
      panel(ctx, 40, ay, pw, ph2, 'Skills');
      const size = Math.min(48, Math.max(34, ph2 - 70));
      drawSkillLevels(ctx, skillIcons, skills, core, 64, ay + 42 + (ph2 - 42 - size) / 2, pw - 48, size);
      // The QR code lines up with the panel's bottom.
      drawQR(ctx, qrText(code), W - 40 - Q, pb - Q, Q);
    } else {
      // QR code bottom right: opens the site with this build.
      drawQR(ctx, qrText(code), W - 40 - Q, H - 46 - Q, Q);
      if (hasSkills) {
        ctx.fillStyle = '#b5b5b5';
        ctx.font = `600 13px ${MONO}`;
        ctx.fillText('SKILLS', 40, H - 112);
        drawSkillLevels(ctx, skillIcons, skills, core, 40, H - 104, Math.min(720, W - 100 - Q), 40);
      }
    }
  } else {
    // One strip: goals and Cortado's top note on the left; skill levels (or what to work on next) on the right.
    const ay = top + ph + 12;
    const ah = H - 46 - ay;
    panel(ctx, 40, ay, W - 80, ah, 'Cortado’s notes');
    const right = hasSkills || stats?.next;
    const cw = right ? 380 : 0;
    const cx = W - 40 - cw;
    if (right) {
      ctx.strokeStyle = K.line;
      ctx.beginPath();
      ctx.moveTo(cx, ay + 12);
      ctx.lineTo(cx, ay + ah - 12);
      ctx.stroke();
    }
    const lw = cx - 230 - 16;
    // Row 1: the stat goals as chips, Cortado's top note after them.
    // Row 2: what to do next (the disc plan), or his note when there's no plan.
    const top1 = review?.notes?.[0];
    const hasChips = Boolean(stats?.goals.length);
    const chipEnd = hasChips ? drawGoalChips(ctx, stats, 230, ay + 32, lw) : 230;
    const besideChips = hasChips && chipEnd + 10 < 230 + lw - 180;
    // Without skill levels the NEXT line has the right-hand side to itself.
    const nextHere = Boolean(stats?.next && hasSkills);
    const one = (x, y) => drawReviewNotes(ctx, { ...review, notes: [top1] }, x, y, 230 + lw - x, 24, 1);
    if (top1 && besideChips) one(chipEnd + 10, ay + 33);
    else if (top1 && !hasChips) one(230, ay + 32);
    if (nextHere) drawNext(ctx, stats.next, 230, ay + 64, lw);
    else if (top1 && hasChips && !besideChips) one(230, ay + 64);
    else if (!top1) drawReviewNotes(ctx, review, 230, ay + (hasChips ? 64 : 32), lw, 24, 1);
    if (hasSkills) {
      ctx.fillStyle = '#b5b5b5';
      ctx.font = `600 13px ${MONO}`;
      ctx.fillText('SKILLS', cx + 20, ay + 26);
      drawSkillLevels(ctx, skillIcons, skills, core, cx + 20, ay + 34, cw - 40, 26);
    } else if (stats?.next) {
      drawNext(ctx, stats.next, cx + 20, ay + 32, cw - 40, 2);
    }
    // QR code in the empty space under the mascot (the strip is too short for one).
    const Q = 124;
    drawQR(ctx, qrText(code), W - 40 - Q, top - 8 - Q, Q);
  }
  await foot(ctx, W, H, base);
}

// ---- Stats on My build: the build's own numbers next to the Agent's stat goals ----

// The stats worth showing for each specialty, after the goals.
const SPEC_STATS = {
  attack: ['HP', 'ATK', 'DEF', 'CRIT Rate', 'CRIT DMG', 'PEN Ratio', 'Energy Regen'],
  anomaly: ['HP', 'ATK', 'DEF', 'Anomaly Proficiency', 'Anomaly Mastery', 'PEN Ratio', 'Energy Regen'],
  stun: ['HP', 'ATK', 'DEF', 'Impact', 'CRIT Rate', 'CRIT DMG', 'Energy Regen'],
  support: ['HP', 'ATK', 'DEF', 'CRIT Rate', 'CRIT DMG', 'Energy Regen', 'Anomaly Proficiency'],
  defense: ['HP', 'ATK', 'DEF', 'Impact', 'CRIT Rate', 'CRIT DMG', 'Energy Regen'],
  rupture: ['HP', 'ATK', 'Sheer Force', 'DEF', 'CRIT Rate', 'CRIT DMG', 'Energy Regen'],
  // Armorers build Sharpness, not Energy.
  armorer: ['HP', 'ATK', 'DEF', 'CRIT Rate', 'CRIT DMG', 'PEN Ratio', 'Impact'],
};
const PCT_STATS = new Set(['CRIT Rate', 'CRIT DMG', 'PEN Ratio']);
// Short names the community uses, so long stat names aren't cut off.
const STAT_SHORT = {
  'PEN Ratio': 'PEN%',
  'Energy Regen': 'ER',
  'Anomaly Proficiency': 'AP',
  'Anomaly Mastery': 'AM',
  'Sheer Force': 'Sheer Force',
};
const statShort = (st) => STAT_SHORT[st] ?? st;
// Tighter still for the wide card's disc tiles (the usual community shorthand).
const TILE_SHORT = {
  'CRIT Rate': 'CRIT%',
  'CRIT DMG': 'C.DMG',
  'Anomaly Proficiency': 'AP',
  'Anomaly Mastery': 'AM',
  'PEN Ratio': 'PEN%',
  'Energy Regen': 'ER',
};

/**
 * The build's stats (worked out the way the Agent screen shows them at Lv.60 out of combat,
 * a number the player typed on the Build tab taking its place), its stat goals and its
 * active modifiers. Null when there's nothing to work from.
 */
function buildStats(a, lo, core) {
  const est = estimateStats(a.id, lo, core) ?? {};
  const typed = loadMyStats(a.id);
  const have = (st) => (Number.isFinite(typed[st]) ? typed[st] : est[st]);
  const goals = goalsOf(a.id)
    .map((g) => ({ ...g, have: have(g.stat), typed: Number.isFinite(typed[g.stat]) }))
    .filter((g) => Number.isFinite(g.have));
  const shown = (SPEC_STATS[a.specialty] ?? SPEC_STATS.attack)
    .filter(
      (st) => !goals.some((g) => g.stat === st) && Number.isFinite(have(st)) && !(st === 'Energy Regen' && !have(st)),
    )
    .map((st) => ({ stat: st, have: have(st), pct: PCT_STATS.has(st) }));
  const fav = activeStats(a.id);
  const mods = lo.discs.reduce((n, d) => n + activeRolls(d, fav), 0);
  const rolls = lo.discs.reduce((n, d) => n + totalRolls(d), 0);
  if (!goals.length && !shown.length) return null;
  // What to work on next: the biggest gap to a goal, as the Build tab's "What to work on" says it.
  const tips = suggestions(goalsOf(a.id), Object.fromEntries(goals.map((g) => [g.stat, g.have])));
  const focus = tips.find((t) => t.kind === 'focus');
  // Best disc to re-roll first; otherwise the biggest gap to a goal.
  const rr = bestReroll(a.id, lo);
  // Each disc's grade and what to do with it, in one line when any needs work.
  const plan = discPlan(a.id, lo);
  const next = plan.some((p) => p.action === 'reroll' || p.action === 'replace')
    ? { stat: 'Discs', text: `${planLine(plan)}.` }
    : rr
      ? {
          stat: `Re-roll slot ${rr.slot}`,
          text: `${rr.wasted} of ${rr.total} rolls on ${rr.off.join(', ')}. Aim for ${rr.aim.join(', ')}.${rr.then ? ` Slot ${rr.then} next.` : ''}`,
        }
      : focus
        ? { stat: focus.stat, text: focus.text }
        : goals.length
          ? { stat: null, text: 'All stat goals reached.' }
          : null;
  return { goals, shown, mods, rolls, next };
}

/** One goal as a bar: stat, the build's number / the goal, filled up to the goal. */
function drawGoalBar(ctx, g, x, y, w) {
  const met = g.have >= g.value;
  const labelW = 118;
  ctx.fillStyle = K.fg;
  ctx.font = `600 15px ${FONT}`;
  ctx.fillText(fit(ctx, statShort(g.stat), labelW - 8), x, y + 15);
  const bx = x + labelW;
  const bw = w - labelW - 30;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  roundRect(ctx, bx, y, bw, 22, 11);
  ctx.fill();
  const f = Math.max(0.06, Math.min(1, g.have / g.value));
  // The filled part and its white numbers keep their colours on both cards.
  keepColors(ctx, () => {
    // `plain`: a count, not a goal (active modifiers): amber, no tick ring.
    ctx.fillStyle = g.plain ? '#b9782a' : met ? '#2f8a55' : '#3264c8';
    roundRect(ctx, bx, y, bw * f, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `${g.typed || g.plain ? '700' : 'italic 700'} 13px ${FONT}`;
    const t = g.plain ? `${g.have} of ${g.value}` : `${fmtStat(g.have, g.pct)} / ${fmtStat(g.value, g.pct)}`;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 3;
    ctx.fillText(fit(ctx, t, bw - 20), bx + 10, y + 15.5);
    ctx.restore();
  });
  if (g.plain) return;
  // A tick when it's reached, an empty ring when not.
  ctx.beginPath();
  ctx.arc(x + w - 11, y + 11, 9, 0, Math.PI * 2);
  ctx.strokeStyle = met ? '#5cc98a' : '#6a6a6a';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (met) {
    ctx.beginPath();
    ctx.moveTo(x + w - 15.5, y + 11);
    ctx.lineTo(x + w - 12, y + 14.5);
    ctx.lineTo(x + w - 6.5, y + 7.5);
    ctx.stroke();
  }
  ctx.lineWidth = 1;
}

/** The stats panel on a tall My build card: goals as bars, the other stats in a grid. */
function drawStatsPanel(ctx, st, x, y, w, h, review = null) {
  const met = st.goals.filter((g) => g.have >= g.value).length;
  panel(ctx, x, y, w, h, 'Stats', st.goals.length ? `${met}/${st.goals.length} goals` : null);
  const half = st.goals.length ? (w - 60) * 0.52 : 0;
  const gy = y + 50;
  const goals = st.goals.slice(0, 4);
  goals.forEach((g, i) => drawGoalBar(ctx, g, x + 20, gy + i * 31, half));
  const mods = { stat: 'Active modifiers', text: `${st.mods} of ${st.rolls}` };
  let ly = gy + goals.length * 31;
  if (half) {
    // Active modifiers as a bar under the goals: how many of the rolls count for this Agent.
    drawGoalBar(ctx, { stat: 'Active mods', have: st.mods, value: st.rolls, plain: true }, x + 20, ly, half);
    ly += 31;
  }
  // The other stats: two columns, label and number.
  const sx = x + 20 + (half ? half + 26 : 0);
  const sw = x + w - 20 - sx;
  const bottom = y + h - (st.next ? 40 : 0) - 30;
  if (half) {
    ctx.strokeStyle = K.line;
    ctx.beginPath();
    ctx.moveTo(sx - 13, y + 46);
    ctx.lineTo(sx - 13, bottom);
    ctx.stroke();
  }
  const cols = 2;
  const cw = (sw - 16) / cols;
  const rows = half ? st.shown : [...st.shown, mods];
  rows.slice(0, 8).forEach((r, i) => {
    const cx = sx + (i % cols) * (cw + 16);
    const cy = gy + 16 + Math.floor(i / cols) * 31;
    ctx.fillStyle = K.muted;
    ctx.font = `500 14px ${FONT}`;
    ctx.fillText(fit(ctx, r.stat === 'Active modifiers' ? r.stat : statShort(r.stat), cw * 0.58), cx, cy);
    ctx.fillStyle = K.fg;
    ctx.font = `700 16px ${FONT}`;
    ctx.textAlign = 'right';
    // Energy Regen keeps a decimal, as the game shows it (1.2).
    ctx.fillText(r.text ?? (r.stat === 'Energy Regen' ? r.have.toFixed(1) : fmtStat(r.have, r.pct)), cx + cw, cy);
    ctx.textAlign = 'left';
  });
  // Room left under the left column: Cortado's notes.
  const notes = review?.notes ?? [];
  const nx = x + 20;
  const nw = half ? half : w - 40;
  const ny = (half ? ly : gy + 16 + Math.ceil(rows.length / 2) * 31) + 10;
  // Only with room for at least one line under the heading.
  if (notes.length && bottom - ny >= 50) {
    ctx.fillStyle = K.dim;
    ctx.font = `600 12px ${MONO}`;
    ctx.fillText('CORTADO’S NOTES', nx, ny);
    drawReviewNotes(ctx, review, nx, ny + 24, nw, bottom - ny - 24, 2);
  }
  if (st.next) drawNext(ctx, st.next, x + 20, y + h - 40, w - 40);
  ctx.fillStyle = K.dim;
  ctx.font = `500 12px ${FONT}`;
  ctx.fillText(
    fit(
      ctx,
      'Worked out from the build at Lv.60, out of combat (no 4-piece or team buffs). Slanted numbers are estimates; upright ones you typed in.',
      w - 40,
    ),
    x + 20,
    y + h - 14,
  );
}

/** "NEXT  CRIT DMG · 68.8% short: about 15 more CRIT DMG rolls." on one line, or two when `lines` is 2. */
function drawNext(ctx, next, x, y, w, lines = 1) {
  ctx.fillStyle = next.stat ? '#f5b544' : '#5cc98a';
  ctx.font = `600 13px ${MONO}`;
  ctx.fillText('NEXT', x, y);
  const lx = x + ctx.measureText('NEXT').width + 12;
  ctx.font = `600 15px ${FONT}`;
  // Short stat names (AP, PEN%) so the note fits.
  const shorten = (txt) => Object.entries(STAT_SHORT).reduce((v, [k, to]) => v.replaceAll(k, to), txt);
  const t = shorten(next.stat ? `${next.stat} · ${next.text}` : next.text);
  ctx.fillStyle = K.fg;
  // One line: shrink a little before cutting it short.
  if (lines === 1) shrink(ctx, t, x + w - lx, 600, 15, 12.5);
  wrap(ctx, t, x + w - lx, lines).forEach((l, i) => ctx.fillText(l, lx, y + i * 20));
}

/** Goals in one row of chips (wide My build card): "ATK 3,853 / 3,200 ✓". */
function drawGoalChips(ctx, st, x, y, w) {
  let cx = x;
  ctx.font = `600 13px ${FONT}`;
  // Goals still to reach first, so they always make the row.
  const order = [...st.goals].sort((p, q) => (p.have >= p.value) - (q.have >= q.value));
  for (const g of order) {
    const met = g.have >= g.value;
    const t = `${statShort(g.stat)} ${fmtStat(g.have, g.pct)}/${fmtStat(g.value, g.pct)}${met ? ' ✓' : ''}`;
    const cw = ctx.measureText(t).width + 20;
    if (cx + cw > x + w) break;
    ctx.fillStyle = met ? 'rgba(92,201,138,0.16)' : 'rgba(61,111,214,0.2)';
    roundRect(ctx, cx, y - 17, cw, 26, 13);
    ctx.fill();
    ctx.strokeStyle = met ? '#5cc98a' : '#5b8be6';
    ctx.globalAlpha = 0.7;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = K.fg;
    ctx.fillText(t, cx + 10, y + 1);
    cx += cw + 6;
  }
  return cx - 6;
}

/** The first sentence of a set bonus ("…by 20%. When equipped…" → "…by 20%."). */
const firstSentence = (t) => (t.match(/^.*?[.!](?=\s|$)/)?.[0] ?? t).trim();

// ---- Mindscapes and Potential unlocked, as short lines (My build) ----

const KITS = import.meta.glob('../data/skills/*.json', { import: 'default' });
async function kitOf(id) {
  const f = KITS[`../data/skills/${id}.json`];
  try {
    return f ? await f() : null;
  } catch {
    return null;
  }
}

/**
 * One Mindscape as a short line: the skill-level ones say so; short ones stay whole;
 * long ones keep their most telling sentence (squad buffs, then DMG / CRIT / RES /
 * DEF numbers), which the card then fits to its width.
 */
export function mindShort(t) {
  const text = String(t ?? '').trim();
  if (/^(Basic Attack, Dodge|Skill levels)/.test(text) && /Lv\.?\s*\+\s*2|\+2/.test(text)) return 'Skill levels +2';
  if (text.length <= 72) return text.replace(/\.$/, '');
  const parts = text.split(/(?<=[.!])\s+/).filter(Boolean);
  const score = (p) =>
    (/squad|all (Agents|squad)/i.test(p) ? 3 : 0) +
    (/DMG|CRIT|RES|DEF|ATK|Daze|Energy|Decibel|Proficiency|Mastery/.test(p) ? 2 : 0) +
    (/\d+%/.test(p) ? 1 : 0) -
    (p.length > 150 ? 1 : 0);
  const best = parts.reduce((x, p) => (score(p) > score(x) ? p : x), parts[0]);
  return best.replace(/\.$/, '');
}

/** [{ tag: 'M1'…'M6' | 'P II', text }] for what this build has unlocked. */
async function unlockLines(a, lo) {
  const kit = await kitOf(a.id);
  if (!kit) return [];
  const m = Math.min(6, lo.mindscape ?? 0);
  const out = (kit.mindscapes ?? []).slice(0, m).map((t, i) => ({ tag: `M${i + 1}`, text: mindShort(t) }));
  const p = hasPotential(a.id) ? (lo.potential ?? 0) : 0;
  const pot = kit.potential;
  if (p && pot) {
    const aw = pot.awakened;
    let text = mindShort(pot.levels?.[0] ?? '');
    if (aw && p >= (aw.from ?? 2)) {
      const k = Math.min(p - (aw.from ?? 2), (aw.values?.[0]?.length ?? 1) - 1);
      text = aw.text.replace(/\{(\d+)\}/g, (_, j) => aw.values?.[j]?.[k] ?? '?');
    }
    out.push({ tag: `P ${ROMAN[p]}`, text: text.replace(/\.$/, '') });
  }
  return out;
}

// Game shorthand for squeezing a line, longest phrases first.
const SHORTER = [
  [/\s*\((once|lasting|up to|max|stacks?)[^)]*\)/gi, ''],
  [/\s*\([^)]*\)/g, ''],
  [/All-Attribute DMG RES/g, 'All-RES'],
  [/Anomaly Proficiency/g, 'AP'],
  [/Anomaly Mastery/g, 'AM'],
  [/Anomaly Buildup/g, 'Buildup'],
  [/Energy Regen(eration)?/g, 'ER'],
  [/Energy Generation Rate/g, 'Energy Gen'],
  [/EX Special Attacks?/g, 'EX Special'],
  [/Special Attacks?/g, 'Special'],
  [/Basic Attacks?/g, 'Basic'],
  [/Chain Attacks?/g, 'Chain'],
  [/Dash Attacks?/g, 'Dash'],
  [/Assist Follow-Ups?/g, 'Follow-Up'],
  [/Defensive Assists?/g, 'Def. Assist'],
  [/\b(the |an |a )?(enemy|target)'s /gi, ''],
  [/\bof (the )?(enemy|target|enemies)\b/gi, ''],
  [/\b(on|to|against) (the )?(enemy|enemies|target)\b/gi, ''],
  [/\b[Hh]er (own )?/g, ''],
  [/\b[Hh]is (own )?/g, ''],
  [/\balso /g, ''],
  [/ in the squad\b/g, ''],
  [/\beveryone else\b/g, 'others'],
  [/\b(gain|gains|get|gets) (?=[+−-]?\d)/g, ''],
  [/\bincreases? by\b/g, '+'],
  [/ for (\d+)s\b/g, ' ($1s)'],
  [/\s{2,}/g, ' '],
];
const compress = (t) => {
  let out = t;
  for (const [re, to] of SHORTER) out = out.replace(re, to);
  out = out.trim().replace(/^[a-z]/, (c) => c.toUpperCase());
  return out.replace(/\s+([,.;])/g, '$1');
};

/**
 * A description that fits `w` without an ellipsis: the whole text, then its first
 * sentence, then game shorthand, then fewer clauses, then a slightly smaller font.
 * Sets ctx.font itself (`weight`, `size` → down to `min`).
 */
/** Shorter and shorter versions of a text, for when it doesn't fit. */
function shortCandidates(text) {
  const t = String(text ?? '').trim();
  const first = t.split(/(?<=[.!])\s+/)[0];
  const short = compress(first.replace(/\.$/, ''));
  const clauses = short.split(/,\s+|;\s+|:\s+|\s+and\s+/);
  const out = [first, compress(t), short];
  for (let k = clauses.length - 1; k >= 1; k -= 1) out.push(clauses.slice(0, k).join(', '));
  return out.filter((c, i) => c && out.indexOf(c) === i);
}

// Shorten text until it fits the width.
export function shortenToFit(ctx, text, w, size = 14, weight = 500, min = 11.5) {
  const t = String(text ?? '')
    .trim()
    .replace(/\.$/, '');
  const tries = [t, ...shortCandidates(t).map((c) => c.replace(/\.$/, ''))];
  for (let fs = size; fs >= min; fs -= 0.5) {
    ctx.font = `${weight} ${fs}px ${FONT}`;
    const hit = tries.find((c) => c && ctx.measureText(c).width <= w);
    if (hit) return hit;
  }
  // Last resort: whole words only, no ellipsis.
  const words = tries[tries.length - 1].split(' ');
  while (words.length > 1 && ctx.measureText(words.join(' ')).width > w) words.pop();
  return words.join(' ');
}

/** Tag pills and their lines, one per row, shortened to fit. Returns the y after the last row. */
function drawUnlocks(ctx, lines, x, y, w, step = 20, fs = 14, maxY = Infinity) {
  let ly = y;
  for (const l of lines) {
    if (ly > maxY) break;
    ctx.font = `700 11.5px ${MONO}`;
    const tw = ctx.measureText(l.tag).width + 12;
    ctx.fillStyle = l.tag.startsWith('P') ? 'rgba(185,120,42,0.35)' : 'rgba(110,140,255,0.22)';
    roundRect(ctx, x, ly - 13, tw, 17, 8);
    ctx.fill();
    ctx.fillStyle = K.fg;
    ctx.fillText(l.tag, x + 6, ly);
    ctx.fillStyle = K.text;
    ctx.fillText(shortenToFit(ctx, l.text, w - tw - 8, fs, 500, fs - 2), x + tw + 8, ly);
    ly += step;
  }
  return ly;
}

/** One set as two lines: disc, name and count; then its bonuses, short. */
function drawSetCompact(ctx, id, n, art, x, y, w, fs = 14) {
  const set = DRIVE_DISC_BY_ID[id];
  if (art) ctx.drawImage(art, x, y - 20, 26, 26);
  ctx.fillStyle = K.fg;
  shrink(ctx, set.name, w - 70, 700, 16, 12.5);
  ctx.fillText(fit(ctx, set.name, w - 70), x + 34, y - 1);
  ctx.fillStyle = K.dim;
  ctx.font = `600 12px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText(`×${n}`, x + w, y - 1);
  ctx.textAlign = 'left';
  ctx.fillStyle = K.text;
  const two = `2: ${set.twoPiece}`;
  if (n < 4) {
    ctx.fillText(shortenToFit(ctx, two, w, fs, 500, fs - 2), x, y + fs + 6);
    return;
  }
  // Both bonuses on one line, shortened; when that can't fit whole, 2 and 4 split the width.
  const both = `${two} · 4: ${set.fourShort ?? firstSentence(set.fourPiece)}`;
  ctx.font = `500 ${fs - 1}px ${FONT}`;
  if (ctx.measureText(both).width <= w) {
    ctx.fillText(both, x, y + fs + 6);
    return;
  }
  const t2 = shortenToFit(ctx, compress(set.twoPiece), w * 0.36, fs - 1, 500, fs - 2.5);
  ctx.fillText(`2: ${t2}`, x, y + fs + 6);
  const x4 = x + ctx.measureText(`2: ${t2}`).width + 10;
  const lead = ctx.measureText('· 4: ').width;
  const t4 = shortenToFit(ctx, set.fourShort ?? firstSentence(set.fourPiece), x + w - x4 - lead, fs - 1, 500, fs - 2.5);
  ctx.fillText(`· 4: ${t4}`, x4, y + fs + 6);
}

/** Five skill icons with their levels, then the Core Skill letter. */
function drawSkillLevels(ctx, icons, skills, core, x, y, w, size = 34) {
  const ids = ['basic', 'dodge', 'assist', 'special', 'chain', 'core'];
  const step = w / ids.length;
  ids.forEach((id, i) => {
    const ix = x + i * step;
    if (icons[id]) ctx.drawImage(icons[id], ix, y, size, size);
    const v = id === 'core' ? (core ? 'ABCDEF'[core - 1] : core === 0 ? '–' : null) : skills?.[id];
    ctx.fillStyle = v == null ? K.dim : id === 'core' ? '#f5b544' : K.fg;
    ctx.font = `800 ${Math.round(size * 0.62)}px ${DISPLAY}`;
    ctx.fillText(v == null ? '–' : String(v), ix + size + 6, y + size * 0.78);
  });
}

/** Cortado's review notes, a coloured dot each (good / worth a look / weak). */
function drawReviewNotes(ctx, review, x, y, w, h, perNote = 2) {
  const notes = review?.notes ?? [];
  if (!notes.length) {
    ctx.fillStyle = K.muted;
    ctx.font = `500 15px ${FONT}`;
    // A reviewed build with nothing left to flag is on track; no review means no substats yet.
    const t =
      review?.score != null
        ? 'Nothing else to flag: the build is on track.'
        : 'Add main stats and substats to your discs and Cortado will review them.';
    ctx.fillText(fit(ctx, t, w), x, y + 4);
    return;
  }
  const DOT = { good: '#5cc98a', warn: '#f5b544', bad: '#e2654a' };
  ctx.font = `500 15px ${FONT}`;
  let ly = y;
  for (const n of notes) {
    const lines = wrap(ctx, n.text, w - 20, perNote);
    if (ly + (lines.length - 1) * 20 > y + h - 8) break;
    ctx.fillStyle = DOT[n.tone] ?? K.dim;
    ctx.beginPath();
    ctx.arc(x + 5, ly - 5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = K.text;
    lines.forEach((l, i) => ctx.fillText(l, x + 18, ly + i * 20));
    ly += lines.length * 20 + 8;
  }
}

/** One disc as a wide row (tall image): disc, slot, set, main stat | substats. */
/** A disc's grade (S–D) as a small round badge, coloured like the rank badges. */
const GRADE_STOPS = {
  S: ['#ffe866', '#ff9d3a', '#ff3d8f'],
  A: ['#ff7ad9', '#e04cff', '#9c46ff'],
  B: ['#c35bff', '#7f7dff', '#47d9ff'],
  C: ['#9aa0a8', '#7a8088'],
  D: ['#62676e', '#4c5157'],
};
function gradeBadge(ctx, grade, cx, cy, r) {
  const stops = GRADE_STOPS[grade];
  if (!stops) return;
  const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#141414';
  ctx.stroke();
  ctx.fillStyle = grade === 'S' || grade === 'C' ? '#141414' : '#ffffff';
  ctx.font = `900 ${Math.round(r * 1.15)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(grade, cx, cy + r * 0.42);
  ctx.textAlign = 'left';
}

function drawDiscRow(ctx, d, slot, discArt, fav, label, tx, ty, tw, th, ic, grade = null) {
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  roundRect(ctx, tx, ty, tw, th, 10);
  ctx.fill();
  ctx.strokeStyle = d.set ? setColor(d.set) : '#3a3a3a';
  ctx.globalAlpha = d.set ? 0.55 : 1;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.globalAlpha = 1;
  const iy = ty + (th - ic) / 2;
  const img = d.set && discArt[d.set];
  if (img) ctx.drawImage(img, tx + 12, iy, ic, ic);
  else {
    ctx.beginPath();
    ctx.arc(tx + 12 + ic / 2, iy + ic / 2, ic / 2 - 2, 0, Math.PI * 2);
    ctx.strokeStyle = '#4a4a4a';
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (grade) gradeBadge(ctx, grade, tx + 12 + ic - 2, iy + 4, 13);
  // Substats column on the right; the left part gets the rest.
  const sw = 190;
  const sx = tx + tw - sw - 12;
  const lx = tx + 12 + ic + 12;
  const lw = sx - 14 - lx;
  // The set shows by its disc art (and in Set bonuses), so the tile keeps to the
  // slot, how many rolls count, and the main stat.
  ctx.fillStyle = K.dim;
  ctx.font = `600 13px ${MONO}`;
  ctx.fillText(`SLOT ${slot}`, lx, ty + 34);
  const n = activeRolls(d, fav);
  if (d.subs?.length) {
    ctx.fillStyle = n ? '#f5b544' : K.dim;
    ctx.fillText(fit(ctx, `${n} ACTIVE`, lw), lx, ty + 54);
  } else if (!d.set) {
    ctx.fillText('EMPTY', lx, ty + 54);
  }
  const st = mainStatOf(slot, d);
  const max = d.set ? mainMax(slot, d) : null;
  ctx.fillStyle = K.fg;
  const mainText = st ? `${label(st)}${max ? ` ${max}` : ''}` : 'Main stat not set';
  shrink(ctx, mainText, lw, 700, 19, 12);
  ctx.fillText(fit(ctx, mainText, lw), lx, ty + 84);
  ctx.strokeStyle = K.line;
  ctx.beginPath();
  ctx.moveTo(sx - 8, ty + 14);
  ctx.lineTo(sx - 8, ty + th - 14);
  ctx.stroke();
  const subs = d.subs ?? [];
  if (!subs.length) {
    ctx.fillStyle = K.dim;
    ctx.font = `500 13px ${FONT}`;
    ctx.fillText('No substats set', sx + 4, ty + th / 2 + 5);
    return;
  }
  // Favoured substats bright, like the game's orange; the rest dim.
  subs.slice(0, 4).forEach((sub, k) => {
    ctx.fillStyle = fav.has(sub.stat) ? '#f5b544' : K.dim;
    ctx.font = `600 14px ${FONT}`;
    const up = sub.up ? ` +${sub.up}` : '';
    const nameW = sw - 4 - ctx.measureText(up).width;
    ctx.fillText(fit(ctx, sub.stat, nameW), sx + 4, ty + 24 + k * 21);
    if (up) {
      ctx.textAlign = 'right';
      ctx.fillText(up.trim(), sx + sw, ty + 24 + k * 21);
      ctx.textAlign = 'left';
    }
  });
}

// Teams: up to six of the Agent's best teams, a row each with how easy the
// teammates are to get, whose Additional Abilities turn on and which kits link
// up, then the Bangboo and more teammates who fit.
async function drawTeams(ctx, W, H, a, base) {
  const b = cardBuild(a);
  await head(ctx, W, a, base, b?.upcoming ? `Agent teams · ${b.label}` : 'Agent teams');
  const key = (t) => [...t].sort().join();
  // Premium to F2P first, as on the Guide card, then the rest of the listed teams.
  const tiers = b ? teamTiers(a.id, b.teams, b.cardTeams) : [];
  const seen = new Set(tiers.map((t) => key(t.team)));
  const teams = [
    ...tiers,
    ...(b?.teams ?? []).filter((t) => !seen.has(key(t))).map((team) => ({ tier: 'more', label: 'More', team })),
  ].slice(0, 6);
  const inTeams = new Set(teams.flatMap((t) => t.team));
  const others = teammatesFor(a, AGENTS)
    .filter((m) => !inTeams.has(m.agent.id) && !m.agent.upcoming && !m.agent.beta && m.on)
    .slice(0, 6);
  const ids = [...new Set([...inTeams, ...others.map((m) => m.agent.id)])];
  const [art, ...rest] = await Promise.all([loadAgentArt(a, base), ...ids.map((id) => loadAgentArt(id, base))]);
  const arts = Object.fromEntries(ids.map((id, i) => [id, rest[i]]));
  agentBlock(ctx, a, art, 56, 100, {
    w: 150,
    h: 196,
    lean: 28,
    nameSize: 52,
    nameW: W - 234 - 160,
    roles: await loadRoleIcons(base, [a]),
  });
  infoBlock(ctx, a, 234, 206, 760, 2, await loadFactionLogo(a, base));
  let y = 322;
  const bottom = H - 66;
  const mateH = others.length ? 156 : 0;
  const bangH = b?.bangboo?.length || (b && skillOrder(a, b)) ? 120 : 0;
  const n = teams.length;
  if (n) {
    const room = bottom - y - 52 - (mateH ? mateH + 8 : 0) - (bangH ? bangH + 8 : 0);
    const rowH = Math.min(132, room / n);
    const ph = 52 + n * rowH;
    panel(ctx, 40, y, 1000, ph, 'Best teams', 'premium → free to play');
    teams.forEach((t, i) => {
      const ty = y + 48 + i * rowH;
      const th = rowH - 14;
      const stops = {
        premium: ['#ffe866', '#ff9d3a', '#ff3d8f'],
        solid: ['#ff7ad9', '#e04cff', '#9c46ff'],
        f2p: ['#c35bff', '#7f7dff', '#47d9ff'],
        more: ['#d5d9e2', '#8d93a3'],
      }[t.tier];
      const g = ctx.createLinearGradient(0, ty, 0, ty + th);
      stops.forEach((c, k) => g.addColorStop(k / (stops.length - 1), c));
      ctx.fillStyle = g;
      roundRect(ctx, 56, ty, 28, th, 9);
      ctx.fill();
      ctx.save();
      ctx.translate(70, ty + th / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#141414';
      ctx.font = `800 13px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.fillText(t.label.split(' · ')[0].toUpperCase(), 0, 5);
      ctx.restore();
      const r = Math.min(38, (th - 42) / 2);
      teamRow(ctx, t.team, arts, 116, ty + 2, 440, a.id, { tags: true, r, step: 146 });
      // On the right: what makes the team work.
      const on = passiveStatus(t.team);
      const links = kitLinks(t.team);
      const lx = 568;
      let px = lx;
      px += pill(ctx, `Abilities ${on.active}/${on.total}`, px, ty + 4, { h: 26, size: 13 }) + 8;
      for (const k of links) {
        ctx.font = `600 13px ${FONT}`;
        if (px + ctx.measureText(k.name).width + 24 > 1020) break;
        px += pill(ctx, k.name, px, ty + 4, { h: 26, size: 13, fg: '#ffd84d', line: '#6b5a1e' }) + 8;
      }
      // The Agent's own kit link, if there is one, else what each member does.
      const why = links.flatMap((k) => k.payoff).find((p) => p.agent.id === a.id) ?? links[0]?.payoff[0];
      const room = Math.max(1, Math.floor((th - 32) / 18));
      ctx.font = `500 14.5px ${FONT}`;
      if (why) {
        ctx.fillStyle = K.text;
        wrap(ctx, `${shortName(why.agent)}: ${why.text}`, 1020 - lx, room).forEach((l, k) =>
          ctx.fillText(l, lx, ty + 50 + k * 18),
        );
      } else
        t.team.slice(0, room).forEach((id, k) => {
          const m = AGENT_BY_ID[id];
          const st = on.byId[id];
          const ly = ty + 50 + k * 18;
          ctx.font = `700 14.5px ${FONT}`;
          ctx.fillStyle = id === a.id ? K.fg : K.text;
          ctx.fillText(shortName(m), lx, ly);
          const nw = ctx.measureText(shortName(m)).width;
          ctx.font = `500 14.5px ${FONT}`;
          ctx.fillStyle = K.muted;
          const role = STAT_TARGETS[id]?.role ?? SPECIALTY_BY_ID[m.specialty]?.name ?? '';
          const off = st?.known && !st.active ? ' · Ability off here' : '';
          ctx.fillText(fit(ctx, `${role}${off}`, 1020 - lx - nw - 12), lx + nw + 12, ly);
        });
      if (i) {
        ctx.strokeStyle = K.line;
        ctx.beginPath();
        ctx.moveTo(100, ty - 7);
        ctx.lineTo(1020, ty - 7);
        ctx.stroke();
      }
    });
    y += ph + 8;
  }
  if (bangH) y += (await bangbooAndPriority(ctx, a, b, base, 40, y, 1000, bangH)) + 8;
  if (others.length) {
    panel(ctx, 40, y, 1000, mateH, 'Also fits', 'turns on the Additional Ability');
    teamRow(
      ctx,
      others.map((m) => m.agent.id),
      arts,
      80,
      y + 44,
      960,
      a.id,
      { tags: true, r: 34, step: 160 },
    );
  }
  await foot(ctx, W, H, base);
}
const DRAW = { build: drawBuild, farm: drawFarm, guide: drawGuide, teams: drawTeams, mine: drawMine };

/** Renders one of the Agent cards onto a canvas. */
export async function renderAgentCard(
  agent,
  {
    base = '/',
    kind = 'build',
    scale = EXPORT_SCALE,
    theme = 'dark',
    loadout = null,
    shape = 'wide',
    note = '',
    skills = null,
    core = null,
    source = null,
  } = {},
) {
  await document.fonts?.ready;
  const id = DRAW[kind] ? kind : 'build';
  const tall = shape === 'tall' && id !== 'guide' && id !== 'teams';
  const [W, H] = tall ? (id === 'mine' || id === 'build' ? TALL_MINE : TALL) : SIZES[id];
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
  // Only on the player's own build image, and only when they ticked it.
  FOOT_UID =
    (id === 'mine' || id === 'build') && source?.show && source.uid
      ? `UID ${source.uid}${source.name ? ` · ${source.name}` : ''}`
      : '';
  try {
    await DRAW[id](ctx, W, H, agent, base, loadout, tall, { note, skills, core });
  } finally {
    FOOT_UID = '';
  }
  return canvas;
}
