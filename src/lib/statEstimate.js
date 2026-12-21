// Works out an Agent's stats from a saved or imported build, the way the game's
// Agent screen shows them (out of combat): Lv.60 base + Core Skill (data from
// Enka, tools/enka/make_stats.py) + W-Engine at Lv.60 + Drive Discs + 2-piece
// bonuses. Conditional buffs (4-pieces, passives, team) aren't counted.
// The manual version of these steps is in the "Stat calculation" guide.
import { AGENT_STATS as RELEASED } from '../data/agentStats.js';
import { AGENT_STATS_BETA } from '../data/agentStatsBeta.js';
import { SET_FIT } from '../data/discFit.js';
import { AGENT_BY_ID, DRIVE_DISC_BY_ID, W_ENGINE_BY_ID } from '../data/game.js';
import { discBonuses, discStatTotals, normaliseDiscs } from './discs.js';
import { goalsOf, loadMyStats } from './statGoals.js';

const AGENT_STATS = { ...AGENT_STATS_BETA, ...RELEASED };

// How the numbers are worked out (the same steps as the manual guide):
//
//   1. Base: the Agent's Lv.60 stats plus their Core Skill level (data/agentStats.js).
//   2. Bonuses: every Drive Disc main stat and substat, the W-Engine's advanced
//      stat, each 2-piece bonus, and any extra the caller passes in. Percent
//      bonuses are kept apart from flat ones ('ATK%' vs 'ATK').
//   3. Totals:
//        HP  = round(base HP × (1 + HP%)) + flat HP
//        ATK = round((base ATK + W-Engine base ATK) × (1 + ATK%)) + flat ATK
//        DEF = round((base DEF + W-Engine base DEF) × (1 + DEF%)) + flat DEF
//        Impact, Anomaly Mastery = floor(base × (1 + %))
//        Energy Regen = base × (1 + ER%), to 2 decimals
//        CRIT Rate, CRIT DMG, PEN Ratio = base % + bonus %, to 1 decimal
//        Anomaly Proficiency, PEN = base + bonus
//      Rupture Agents also get Sheer Force = floor(30% ATK + 10% Max HP).
//
// Out of combat only: 4-piece effects, W-Engine passives and team buffs aren't
// counted, like the game's Agent screen.

/** "1,234" or "24%" to a number. */
const num = (v) => (v == null ? 0 : Number(String(v).replace(/[,%]/g, '')) || 0);
// W-Engine data names a few stats differently from the disc data.
const ALIAS = { 'Crit Rate': 'CRIT Rate', Attack: 'ATK', Defense: 'DEF' };
// Stats whose percent bonus multiplies a base value; the key the % is kept under.
const PCT_KEY = {
  ATK: 'ATK%',
  HP: 'HP%',
  DEF: 'DEF%',
  'Anomaly Mastery': 'Anomaly Mastery%',
  'Energy Regen': 'Energy Regen%',
  Impact: 'Impact%',
};
// Disc main stats for these are always percents, though named without the %.
const DISC_PCT = { 'Anomaly Mastery': 'Anomaly Mastery%', 'Energy Regen': 'Energy Regen%', Impact: 'Impact%' };
// A 2-piece's stat key (data/discFit.js) -> the bonus it adds to.
const TWO = {
  atk: 'ATK%',
  hp: 'HP%',
  def: 'DEF%',
  critRate: 'CRIT Rate',
  critDmg: 'CRIT DMG',
  ap: 'Anomaly Proficiency',
  am: 'Anomaly Mastery%',
  er: 'Energy Regen%',
  pen: 'PEN Ratio',
  impact: 'Impact%',
};
const round1 = (n) => Math.round(n * 10) / 10;
const round2 = (n) => Math.round(n * 100) / 100;

/**
 * Step 1. The Agent's Lv.60 stats with their Core Skill level added, in the
 * game's own units: CRIT Rate, CRIT DMG and PEN Ratio in percent, Energy Regen
 * per second, HP%/ATK% from the Core Skill in percent. Null for an unknown Agent.
 * core: 0 none … 6 F; unknown counts as F (what most guides assume).
 */
export function baseStats(agentId, core) {
  const s = AGENT_STATS[agentId];
  if (!s) return null;
  // The data keeps CRIT, PEN Ratio, Energy Regen and HP%/ATK% in hundredths (500 = 5%).
  const raw = { ...s.base };
  for (const [k, v] of Object.entries(s.core[core ?? 6] ?? {})) raw[k] = (raw[k] ?? 0) + v;
  return {
    hp: raw.hp ?? 0,
    atk: raw.atk ?? 0,
    def: raw.def ?? 0,
    hpPct: (raw.hpPct ?? 0) / 100,
    atkPct: (raw.atkPct ?? 0) / 100,
    critRate: (raw.critRate ?? 0) / 100,
    critDmg: (raw.critDmg ?? 0) / 100,
    penRatio: (raw.penRatio ?? 0) / 100,
    ap: raw.ap ?? 0,
    am: raw.am ?? 0,
    er: (raw.er ?? 0) / 100,
    impact: raw.impact ?? 0,
  };
}

/**
 * Step 2. Every bonus the gear gives, as { stat: total }, plus the W-Engine's
 * base ATK/DEF (which joins the base before percents apply).
 */
export function gearBonuses(loadout, extra = null) {
  const bonus = {};
  const plus = (k, v) => (bonus[k] = (bonus[k] ?? 0) + v);
  const discs = normaliseDiscs(loadout.discs ?? []);
  // Disc main stats and substats.
  for (const t of discStatTotals(discs)) plus(DISC_PCT[t.stat] ?? t.stat, t.value);
  // W-Engine at Lv.60: base ATK (or DEF for Armorers) and the advanced stat.
  // One without stats yet (newly added) adds nothing rather than breaking the sum.
  const wBase = { ATK: 0, DEF: 0 };
  const w = W_ENGINE_BY_ID[loadout.wEngine];
  if (w?.base && w.advanced) {
    wBase[ALIAS[w.base.stat] ?? w.base.stat] = num(w.base.max);
    const st = ALIAS[w.advanced.stat] ?? w.advanced.stat;
    const isPct = String(w.advanced.max).includes('%');
    plus(isPct && PCT_KEY[st] ? PCT_KEY[st] : st, num(w.advanced.max));
  }
  // 2-piece bonuses: the number in the set's 2-piece text ("ATK +10%").
  for (const id of discBonuses(discs).twos) {
    const k = TWO[SET_FIT[id]?.two];
    const m = DRIVE_DISC_BY_ID[id]?.twoPiece?.match(/\+([\d.]+)/);
    if (k && m) plus(k, Number(m[1]));
  }
  // In-combat extras the caller adds (the set comparison's 4-piece buffs).
  for (const [k, v] of Object.entries(extra ?? {})) plus(k, v);
  return { bonus, wBase };
}

/**
 * { HP, ATK, 'Sheer Force', DEF, 'CRIT Rate', 'CRIT DMG', 'Anomaly Proficiency',
 *   'Anomaly Mastery', 'Energy Regen', Impact, 'PEN Ratio', PEN } or null when
 * there's nothing to go on (unknown Agent, or no discs and no W-Engine).
 * extra: { stat: value } added on top, e.g. { 'ATK%': 25 } for an in-combat buff.
 */
export function estimateStats(agentId, loadout, core, extra = null) {
  const b = baseStats(agentId, core);
  if (!b || !loadout) return null;
  const discs = normaliseDiscs(loadout.discs ?? []);
  const hasDiscs = discs.some((d) => d.set || d.main || (d.subs ?? []).length);
  if (!hasDiscs && !loadout.wEngine) return null;

  const { bonus, wBase } = gearBonuses(loadout, extra);
  const g = (k) => bonus[k] ?? 0;
  // base × (1 + percent bonus); the game rounds HP/ATK/DEF to the nearest point
  // (HoYoLAB: 5,736 HP +4,077) and drops the fraction on Impact and Anomaly Mastery.
  const grow = (base, pct) => base * (1 + pct / 100);

  const hp = Math.round(grow(b.hp, g('HP%') + b.hpPct)) + g('HP');
  const atk = Math.round(grow(b.atk + wBase.ATK, g('ATK%') + b.atkPct)) + g('ATK');
  const def = Math.round(grow(b.def + wBase.DEF, g('DEF%'))) + g('DEF');
  const critDmg = round1(b.critDmg + g('CRIT DMG'));
  // Sunbringer's Core Passive turns each 1% of CRIT DMG into 0.35% CRIT Rate,
  // and the Agent screen counts it.
  const critFromDmg = agentId === 'sunbringer' ? critDmg * 0.35 : 0;
  // Rupture Agents: Sheer Force is 30% of ATK, and every current one also gets
  // 0.1 per point of Max HP from their Core Passive.
  const rupture = AGENT_BY_ID[agentId]?.specialty === 'rupture';
  return {
    HP: hp,
    ATK: atk,
    'Sheer Force': rupture ? Math.floor(atk * 0.3 + hp * 0.1) : undefined,
    DEF: def,
    'CRIT Rate': round1(b.critRate + g('CRIT Rate') + critFromDmg),
    'CRIT DMG': critDmg,
    'Anomaly Proficiency': b.ap + g('Anomaly Proficiency'),
    'Anomaly Mastery': Math.floor(grow(b.am, g('Anomaly Mastery%'))),
    'Energy Regen': round2(grow(b.er, g('Energy Regen%'))),
    Impact: Math.floor(grow(b.impact, g('Impact%'))),
    'PEN Ratio': round1(b.penRatio + g('PEN Ratio')),
    PEN: g('PEN'),
  };
}

/**
 * How many stat goals one build meets: { met, total } from its own gear, or
 * from typed stats when the Agent can't be worked out; null with neither.
 */
export function buildGoals(agentId, loadout, core) {
  const goals = goalsOf(agentId);
  if (!goals.length) return null;
  const vals = estimateStats(agentId, loadout, core) ?? loadMyStats(agentId);
  const known = goals.filter((g) => Number.isFinite(vals[g.stat]));
  if (!known.length) return null;
  return { met: known.filter((g) => vals[g.stat] >= g.value).length, total: goals.length };
}

/**
 * A lookup for the build's number on one stat: the number typed on the Build tab
 * first, else worked out from the discs (once, on first use).
 */
export function statLookup(agentId, loadout, core) {
  const typed = loadMyStats(agentId);
  let est;
  return (stat) => {
    if (Number.isFinite(typed[stat])) return typed[stat];
    if (est === undefined) {
      try {
        est = estimateStats(agentId, loadout, core) ?? null;
      } catch {
        est = null;
      }
    }
    return est?.[stat];
  };
}
