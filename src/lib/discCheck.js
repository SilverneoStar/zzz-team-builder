// Disc checker (Tools): is one Drive Disc worth keeping, and for whom?
//
// Every Agent gets a preset from their guide build: substats in three tiers
// (T1 / T2 / T3, read from the build's "A > B > C" line), the main stats it takes
// on slots 4–6, and its 4-piece and 2-piece sets. Players can edit a copy of any
// preset, add more than one (e.g. a variant for a particular team), and have it
// replace the guide one. A disc is then scored against each preset:
//
//   actual     rolls on the preset's stats, weighted by tier (T1 1, T2 0.6, T3 0.3;
//              a flat stat counts 0.4× when its % version is in a tier), against a
//              realistic great disc for that preset (as discGrade.js does).
//   main stat  slots 4–6: 30% of the score when it's one the preset takes.
//   set        in the preset's 4-piece sets: full marks; 2-piece only: −5%;
//              neither: −15% (a useful off-set piece still shows).
//   potential  a disc below +15 still has upgrades to come: "expected" spreads
//              them evenly over its substats, "best" puts them all on its best one.
//
// Grades use thresholds the player can change (defaults as discGrade.js).
import { AGENT_BY_ID, AGENTS, ATTRIBUTE_BY_ID, DRIVE_DISC_BY_ID } from '../data/game.js';
import { UPCOMING } from '../data/upcoming.js';
import { showBeta } from './betaInfo.js';
import { gearBuildOf, subPriorityOf } from './builds.js';
import { SUB_STATS } from './discs.js';
import { MAIN_PATTERNS, slot5Close } from './synergy.js';

export const TIERS = ['T1', 'T2', 'T3'];
const TIER_WEIGHT = { T1: 1, T2: 0.6, T3: 0.3 };
const FLAT_OF = { ATK: 'ATK%', HP: 'HP%', DEF: 'DEF%' };
const FLAT_SHARE = 0.4;

export const DEFAULT_THRESHOLDS = { S: 80, A: 65, B: 50, C: 35, useful: 'B' };
export const GRADE_LETTERS = ['S', 'A', 'B', 'C', 'D'];

// Mains that can roll on slots 4–6 (Attribute DMG carries its attribute on the disc).
export const SLOT_MAINS = {
  4: ['HP%', 'ATK%', 'DEF%', 'CRIT Rate', 'CRIT DMG', 'Anomaly Proficiency'],
  5: ['HP%', 'ATK%', 'DEF%', 'PEN Ratio', 'Attribute DMG'],
  6: ['HP%', 'ATK%', 'DEF%', 'Anomaly Mastery', 'Impact', 'Energy Regen'],
};
// Attributes a slot-5 disc can carry (variants use their base: Frost → Ice).
export const DISC_ATTRS = ['physical', 'fire', 'ice', 'electric', 'ether', 'wind'];
// An Agent's base attribute.
export const baseAttr = (agent) => ATTRIBUTE_BY_ID[agent?.attribute]?.base ?? agent?.attribute ?? null;

// ---- presets ----

const KEY = 'zzz-team-builder:discPresets';
const TH_KEY = 'zzz-team-builder:discThresholds';

const read = (k, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};

/** Players' own presets: [{ id, agentId, name, team: [ids], replaces, tiers, mains, four, two }]. */
export const loadPresets = () => (Array.isArray(read(KEY, [])) ? read(KEY, []) : []);
// Saved presets and grade thresholds.
export const savePresets = (list) => write(KEY, list);
export const loadThresholds = () => ({ ...DEFAULT_THRESHOLDS, ...read(TH_KEY, {}) });
export const saveThresholds = (t) => write(TH_KEY, t);

/** The guide build as a preset, or null for an Agent without one. */
export function guidePreset(agentId) {
  const b = gearBuildOf(agentId);
  if (!b) return null;
  const fav = subPriorityOf(b.substats);
  const tiers = { T1: [], T2: [], T3: [] };
  for (const [stat, t] of fav) tiers[TIERS[Math.min(2, t)]].push(stat);
  const a = AGENT_BY_ID[agentId];
  const mains = {};
  for (const slot of [4, 5, 6]) {
    const rec = b.main?.[slot] ?? '';
    mains[slot] = SLOT_MAINS[slot].filter((m) => MAIN_PATTERNS[m]?.test(rec) || (slot === 5 && slot5Close(a, m, rec)));
  }
  return {
    id: `guide:${agentId}`,
    agentId,
    name: 'Guide build',
    guide: true,
    team: [],
    tiers,
    mains,
    four: [...(b.fourPiece ?? [])],
    two: [...(b.twoPiece ?? [])],
  };
}

/** Every preset to check against: guide ones (unless replaced) plus the player's. */
export function allPresets(custom = loadPresets()) {
  const replaced = new Set(custom.filter((p) => p.replaces).map((p) => p.agentId));
  // Beta-only builds stay hidden unless beta info is on.
  const guide = AGENTS.filter((a) => !UPCOMING[a.id]?.beta || showBeta())
    .map((a) => (replaced.has(a.id) ? null : guidePreset(a.id)))
    .filter(Boolean);
  return [...guide, ...custom.filter((p) => AGENT_BY_ID[p.agentId])];
}

/** A fresh custom preset copied from the guide one. */
export function copyPreset(agentId, from = guidePreset(agentId)) {
  const base = from ?? { tiers: { T1: [], T2: [], T3: [] }, mains: { 4: [], 5: [], 6: [] }, four: [], two: [] };
  return {
    id: `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    agentId,
    name: from?.guide ? 'My build' : `${from?.name ?? 'My build'} (copy)`,
    team: [...(from?.team ?? [])],
    replaces: false,
    tiers: { T1: [...base.tiers.T1], T2: [...base.tiers.T2], T3: [...base.tiers.T3] },
    mains: { 4: [...(base.mains[4] ?? [])], 5: [...(base.mains[5] ?? [])], 6: [...(base.mains[6] ?? [])] },
    four: [...base.four],
    two: [...base.two],
  };
}

// ---- scoring ----

const tierOf = (p, stat) => TIERS.find((t) => p.tiers[t]?.includes(stat)) ?? null;

/** What one roll of `stat` is worth to this preset (0–1), and its tier label. */
function rollValue(p, stat) {
  const t = tierOf(p, stat);
  if (t) return { w: TIER_WEIGHT[t], tier: t };
  const pct = FLAT_OF[stat] && tierOf(p, FLAT_OF[stat]);
  return pct ? { w: FLAT_SHARE * TIER_WEIGHT[pct], tier: `${pct}·flat` } : { w: 0, tier: null };
}

/**
 * Upgrades still to come: from the disc's level when known (0–15), else none
 * once its upgrades are used up. A disc that dropped with three substats gets
 * its fourth at +3 (that roll isn't an upgrade).
 */
export function upgradesLeft(disc) {
  const used = (disc.subs ?? []).reduce((n, x) => n + (x.up ?? 0), 0);
  if (Number.isFinite(disc.level)) {
    const steps = Math.floor((15 - Math.max(0, Math.min(15, disc.level))) / 3);
    const newSub = (disc.subs ?? []).length < 4 ? 1 : 0;
    return { ups: Math.max(0, steps - newSub), newSub };
  }
  const max = disc.four ? 5 : 4;
  return { ups: Math.max(0, max - used), newSub: Math.max(0, 4 - (disc.subs ?? []).length) };
}

// A percentage as a letter grade.
export const gradeOf = (pct, th = DEFAULT_THRESHOLDS) =>
  pct * 100 >= th.S ? 'S' : pct * 100 >= th.A ? 'A' : pct * 100 >= th.B ? 'B' : pct * 100 >= th.C ? 'C' : 'D';

/**
 * Scores `disc` (with `slot`, and `attr` for an Attribute DMG main) against a
 * preset: { pct, expPct, bestPct, grade, expGrade, bestGrade, mainOk, setFit,
 * rolls: [{ stat, up, tier, w }], active, notes }.
 */
export function scoreDisc(disc, slot, p, th = DEFAULT_THRESHOLDS) {
  const a = AGENT_BY_ID[p.agentId];
  const main = slot <= 3 ? ['HP', 'ATK', 'DEF'][slot - 1] : disc.main;
  const notes = [];
  const subs = disc.subs ?? [];
  const rolls = subs.map((x) => ({ ...x, ...rollValue(p, x.stat) }));
  const got = rolls.reduce((n, r) => n + r.w * (1 + (r.up ?? 0)), 0);

  // A realistic great disc for this preset: its four best stats (not the main),
  // and every upgrade split over the best two.
  const pool = SUB_STATS.filter((s) => s !== main)
    .map((s) => rollValue(p, s).w)
    .sort((x, y) => y - x);
  const ideal = pool.slice(0, 4).reduce((n, w) => n + w, 0) + 4 * ((pool[0] + (pool[1] ?? pool[0])) / 2);
  const subPct = (v) => (ideal ? Math.min(1, v / ideal) : 0);

  // Upgrades still to come.
  const { ups, newSub } = upgradesLeft(disc);
  const free = SUB_STATS.filter((s) => s !== main && !subs.some((x) => x.stat === s));
  const avgFree = free.length ? free.reduce((n, s) => n + rollValue(p, s).w, 0) / free.length : 0;
  const bestFree = free.length ? Math.max(...free.map((s) => rollValue(p, s).w)) : 0;
  const slots = [...rolls.map((r) => r.w), ...Array(newSub).fill(avgFree)];
  const avgRoll = slots.length ? slots.reduce((n, w) => n + w, 0) / slots.length : 0;
  const bestRoll = Math.max(0, ...rolls.map((r) => r.w), newSub ? bestFree : 0);
  const exp = got + newSub * avgFree + ups * avgRoll;
  const best = got + newSub * bestFree + ups * bestRoll;

  // Main stat on slots 4–6.
  let mainOk = true;
  if (slot >= 4) {
    const takes = p.mains?.[slot] ?? [];
    mainOk =
      !takes.length || (takes.includes(main) && (main !== 'Attribute DMG' || !disc.attr || disc.attr === baseAttr(a)));
    if (!mainOk)
      notes.push(
        main === 'Attribute DMG' && takes.includes('Attribute DMG')
          ? `${ATTRIBUTE_BY_ID[disc.attr]?.name ?? 'Other'} DMG: ${a?.name ?? 'they'} need${a ? 's' : ''} ${ATTRIBUTE_BY_ID[baseAttr(a)]?.name} DMG`
          : `main stat isn’t one this build takes on slot ${slot}`,
      );
  }
  const withMain = (s) => (slot >= 4 ? 0.3 * (mainOk ? 1 : 0) + 0.7 * s : s);

  // Set.
  const setFit = !disc.set ? 'none' : p.four.includes(disc.set) ? '4pc' : p.two.includes(disc.set) ? '2pc' : 'off';
  const setMul = setFit === '4pc' || setFit === 'none' ? 1 : setFit === '2pc' ? 0.95 : 0.85;
  if (setFit === '2pc') notes.push('fits as a 2-piece');
  if (setFit === 'off')
    notes.push(`${DRIVE_DISC_BY_ID[disc.set]?.name ?? 'This set'} isn’t in the build (an off-set piece)`);

  const off = rolls.filter((r) => !r.w).map((r) => r.stat);
  if (off.length) notes.push(`${off.join(', ')} unused`);

  const fin = (v) => Math.max(0, Math.min(1, withMain(subPct(v)) * setMul));
  const pct = fin(got);
  const expPct = fin(exp);
  const bestPct = fin(best);
  return {
    pct,
    expPct,
    bestPct,
    grade: gradeOf(pct, th),
    expGrade: gradeOf(expPct, th),
    bestGrade: gradeOf(bestPct, th),
    mainOk,
    setFit,
    rolls,
    active: rolls.reduce((n, r) => n + (r.w ? 1 + (r.up ?? 0) : 0), 0),
    upsLeft: ups + newSub,
    notes,
  };
}

/**
 * Checks a disc against every preset: [{ preset, agent, owned, wanted, ...scoreDisc }],
 * best first (by `sort`: 'score' | 'potential' | 'name').
 */
export function checkDisc(
  disc,
  slot,
  { presets = allPresets(), owned = new Set(), wanted = new Set(), th = DEFAULT_THRESHOLDS, sort = 'score' } = {},
) {
  if (!disc || !(disc.subs ?? []).length) return [];
  const out = presets.map((p) => ({
    preset: p,
    agent: AGENT_BY_ID[p.agentId],
    owned: owned.has(p.agentId),
    wanted: wanted.has(p.agentId),
    ...scoreDisc(disc, slot, p, th),
  }));
  const by = {
    score: (x, y) => y.pct - x.pct || y.bestPct - x.bestPct,
    potential: (x, y) => y.expPct - x.expPct || y.bestPct - x.bestPct,
    name: (x, y) => x.agent.name.localeCompare(y.agent.name),
  }[sort];
  return out.sort(by);
}

/** Whether a grade clears the "useful" bar. */
export const clears = (grade, th = DEFAULT_THRESHOLDS) =>
  GRADE_LETTERS.indexOf(grade) <= GRADE_LETTERS.indexOf(th.useful);
