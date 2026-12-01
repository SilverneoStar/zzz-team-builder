// Compares two Drive Disc set pairs (a 4-piece + a 2-piece) on one Agent, for
// the Build tab. Both sides use the same discs (the player's saved build, or
// the recommended main stats when there's none) with only the sets swapped, so
// any difference comes from the sets.
//
// Numbers:
// - Agent screen: the game's out-of-combat stats (lib/statEstimate.js).
// - In combat: plus each 4-piece's buffs at full stacks that this Agent can
//   turn on (data/setCombat.js); buffs that only cover some hits count at half.
// - Output: a relative number for what the Agent does most. Damage dealers:
//   ATK (Sheer Force for Rupture) × crit × DMG% × PEN; Anomaly: ATK × Anomaly
//   Proficiency × DMG% × PEN; Stun: Impact × Daze. Support and Defense have none.
// - Fit: 0–100 from the community build's ranking of the sets (40), stat
//   goals reached (30) and Output against the other side (30). Support and
//   Defense swap Output for squad buffs.
import { BUILDS } from '../data/builds.js';
import { SET_FIT } from '../data/discFit.js';
import { SET_COMBAT } from '../data/setCombat.js';
import { AGENT_BY_ID, DRIVE_DISC_BY_ID, baseAttribute } from '../data/game.js';
import { recommendedLoadout, subPriority } from './builds.js';
import { normaliseDiscs } from './discs.js';
import { estimateStats } from './statEstimate.js';
import { goalsOf } from './statGoals.js';

const twoValue = (id) => Number(DRIVE_DISC_BY_ID[id]?.twoPiece?.match(/\+([\d.]+)/)?.[1] ?? 0);

/** The loadout with slots 1–4 on `four` and 5–6 on `two`. */
export function withSets(loadout, four, two) {
  const discs = normaliseDiscs(loadout?.discs ?? []).map((d, i) => ({ ...d, set: i < 4 ? four : two, rank: d.rank ?? 'S' }));
  return { ...loadout, discs };
}

/** The discs to compare on: the player's build when it has any, else the recommended one. */
export function compareBase(agentId, mine) {
  const has = mine?.discs?.some((d) => d?.subs?.length);
  if (has) return { loadout: mine, own: true };
  // No saved discs: the recommended main stats plus typical substats (each
  // disc gets the build's top four that aren't its main stat, with two
  // upgrades on the top two), so crit and ATK land near a real build.
  const lo = recommendedLoadout(agentId);
  if (!lo) return { loadout: null, own: false };
  const order = [...subPriority(agentId)].sort((x, y) => x[1] - y[1]).map(([st]) => st);
  const discs = lo.discs.map((d) => ({
    ...d,
    subs: order.filter((st) => st !== d.main).slice(0, 4).map((stat, i) => ({ stat, up: [1, 1, 0, 0][i] })),
  }));
  return { loadout: { ...lo, discs }, own: false };
}

function sideOf(agentId, loadout, four, two, core) {
  const a = AGENT_BY_ID[agentId];
  const lo = withSets(loadout, four, two);
  const screen = estimateStats(agentId, lo, core);
  if (!screen) return null;
  const ctx = { attr: baseAttribute(a.attribute), specialty: a.specialty, screen };

  const combat = { 'ATK%': 0, 'CRIT Rate': 0, 'CRIT DMG': 0, 'DMG%': 0, 'Anomaly Proficiency': 0, 'Daze%': 0 };
  const squad = { 'DMG%': 0, 'CRIT DMG': 0 };
  const effects = [];

  // 2-piece bonuses that aren't on the Agent screen: Attribute and move DMG, Daze.
  for (const id of new Set([four, two])) {
    const k = SET_FIT[id]?.two;
    const v = twoValue(id);
    if (!k || !v) continue;
    const name = DRIVE_DISC_BY_ID[id].name;
    if (k.startsWith('el:')) {
      const ok = k.slice(3) === ctx.attr;
      if (ok) combat['DMG%'] += v;
      effects.push({ set: id, text: `${name} 2-pc: ${DRIVE_DISC_BY_ID[id].twoPiece}`, on: ok, why: ok ? null : 'not their attribute' });
    } else if (k === 'basic' || k === 'aftershock') {
      combat['DMG%'] += v / 2;
      effects.push({ set: id, text: `${name} 2-pc: ${DRIVE_DISC_BY_ID[id].twoPiece}`, on: true, part: true });
    } else if (k === 'daze') {
      combat['Daze%'] += v;
      effects.push({ set: id, text: `${name} 2-pc: ${DRIVE_DISC_BY_ID[id].twoPiece}`, on: true });
    }
  }
  // 4-piece buffs.
  const fourName = DRIVE_DISC_BY_ID[four]?.name;
  for (const e of SET_COMBAT[four] ?? []) {
    const ok = !e.when || e.when(ctx);
    const v = e.part ? e.value / 2 : e.value;
    if (ok) {
      if (e.squad && (e.stat === 'DMG%' || e.stat === 'CRIT DMG')) squad[e.stat] += e.value;
      combat[e.stat] += v;
    }
    const label = `${e.stat === 'DMG%' ? 'DMG' : e.stat} +${e.value}${e.stat === 'Anomaly Proficiency' ? '' : '%'}`;
    effects.push({ set: four, text: `${fourName} 4-pc: ${label}${e.note ? ` (${e.note})` : ''}${e.squad ? ' · squad' : ''}`, on: ok, why: ok ? null : e.why, part: e.part });
  }
  if (!(SET_COMBAT[four] ?? []).length && four) {
    effects.push({ set: four, text: `${fourName} 4-pc: ${DRIVE_DISC_BY_ID[four].fourShort}`, on: true, other: true });
  }

  const base = AGENT_BY_ID[agentId];
  const fight = combat['ATK%'] ? estimateStats(agentId, lo, core, { 'ATK%': combat['ATK%'] }) : screen;
  const atk = fight.ATK;
  const cr = Math.min(100, screen['CRIT Rate'] + combat['CRIT Rate']);
  const cd = screen['CRIT DMG'] + combat['CRIT DMG'];
  const ap = screen['Anomaly Proficiency'] + combat['Anomaly Proficiency'];
  // DMG% adds to the same bucket as team and W-Engine buffs, so a typical
  // +40% already in the fight keeps a set's +10% from counting as a full 10%.
  const dmg = 1 + (40 + combat['DMG%']) / 100;
  const crit = 1 + (cr / 100) * (cd / 100);
  // PEN Ratio against a typical endgame enemy's DEF: about half its value as DMG.
  const pen = 1 + (screen['PEN Ratio'] ?? 0) / 200;
  let output = null;
  let outputName = null;
  if (base.specialty === 'rupture') {
    output = (atk * 0.3 + screen.HP * 0.1) * crit * dmg * pen;
    outputName = 'Damage';
  } else if (base.specialty === 'attack' || base.specialty === 'armorer') {
    output = atk * crit * dmg * pen;
    outputName = 'Damage';
  } else if (base.specialty === 'anomaly') {
    output = atk * (ap / 100) * dmg * pen;
    outputName = 'Anomaly DMG';
  } else if (base.specialty === 'stun') {
    output = screen.Impact * (1 + combat['Daze%'] / 100);
    outputName = 'Daze';
  }

  const goals = goalsOf(agentId).map((g) => ({ ...g, have: screen[g.stat] }));
  const known = goals.filter((g) => Number.isFinite(g.have));
  const goalScore = known.length ? known.reduce((s, g) => s + Math.min(1, g.have / g.value), 0) / known.length : null;

  const b = BUILDS[agentId];
  const r4 = b?.fourPiece.indexOf(four) ?? -1;
  const r2 = b?.twoPiece.indexOf(two) ?? -1;
  const needs = SET_FIT[four]?.needs;
  const needOk = !needs || (needs === 'ether' ? ctx.attr === 'ether' : needs === base.specialty);

  return {
    four,
    two,
    screen,
    inCombat: { ATK: Math.round(atk), 'Sheer Force': base.specialty === 'rupture' ? Math.round(atk * 0.3 + screen.HP * 0.1) : undefined, 'CRIT Rate': Math.round(cr * 10) / 10, 'CRIT DMG': Math.round(cd * 10) / 10, 'DMG%': Math.round(combat['DMG%'] * 10) / 10, 'Anomaly Proficiency': ap, 'Daze%': combat['Daze%'], Impact: screen.Impact, 'PEN Ratio': screen['PEN Ratio'] },
    squad,
    effects,
    output,
    outputName,
    goals: known,
    goalScore,
    rank4: r4,
    rank2: r2,
    needOk,
  };
}

const recPoints = (r4, r2, needOk) =>
  (needOk ? (r4 === 0 ? 28 : r4 === 1 ? 23 : r4 > 1 ? 18 : 8) : 0) + (r2 === 0 ? 12 : r2 > 0 ? 9 : 3);

/** Both sides, scored against each other. Null when the Agent can't be worked out. */
export function compareSets(agentId, loadout, a, b, core) {
  const A = sideOf(agentId, loadout, a.four, a.two, core);
  const B = sideOf(agentId, loadout, b.four, b.two, core);
  if (!A || !B) return null;
  const best = Math.max(A.output ?? 0, B.output ?? 0);
  const squadBest = Math.max(A.squad['DMG%'] + A.squad['CRIT DMG'], B.squad['DMG%'] + B.squad['CRIT DMG']);
  for (const s of [A, B]) {
    const rec = recPoints(s.rank4, s.rank2, s.needOk);
    const goals = s.goalScore == null ? 22 : 30 * s.goalScore;
    let out;
    if (s.output != null && best > 0) out = 30 * (s.output / best) ** 4; // a 5% gap ≈ 6 points
    else out = squadBest > 0 ? 30 * ((s.squad['DMG%'] + s.squad['CRIT DMG']) / squadBest) : 22;
    s.fit = Math.round(rec + goals + out);
    s.parts = { rec, goals: Math.round(goals), out: Math.round(out) };
  }
  const gain = A.output && B.output ? (B.output / A.output - 1) * 100 : null;
  return { A, B, gain, outputName: A.outputName };
}
