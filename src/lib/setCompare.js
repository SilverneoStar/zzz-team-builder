// Compares two gear picks (a W-Engine, a 4-piece and a 2-piece) on one Agent,
// for the Build tab. Both sides use the same discs (the player's saved build, or
// the recommended main stats when there's none) with only the gear swapped, so
// any difference comes from the gear.
//
// Numbers:
// - Agent screen: the game's out-of-combat stats (lib/statEstimate.js).
// - In combat: plus each 4-piece's buffs at full stacks that this Agent can
//   turn on (data/setCombat.js), the W-Engine's passive at its Phase and the
//   Agent's Core Passive, Additional Ability and Mindscapes (lib/wPassive.js);
//   buffs that only cover some hits count at half.
// - Output: a relative number for what the Agent does most. Damage dealers:
//   ATK (Sheer Force for Rupture) × crit × DMG% × PEN; Anomaly: ATK × Anomaly
//   Proficiency × DMG% × PEN; Stun: Impact × Daze. Support and Defense have none.
// - Fit: 0–100 from the community build's ranking of the W-Engine and sets (40), stat
//   goals reached (30) and Output against the other side (30). Support and
//   Defense swap Output for squad buffs; Stun splits it 18 Daze, 12 squad buffs.
import { SET_FIT } from '../data/discFit.js';
import { SET_COMBAT } from '../data/setCombat.js';
import { AGENT_BY_ID, DRIVE_DISC_BY_ID, W_ENGINE_BY_ID, baseAttribute, shortName } from '../data/game.js';
import { kitBuffs, wPassiveBuffs } from './wPassive.js';
import { gearBuildOf, loadoutFromBuild, subPriorityOf } from './builds.js';
import { normaliseDiscs } from './discs.js';
import { estimateStats } from './statEstimate.js';
import { goalsOf } from './statGoals.js';

const twoValue = (id) => Number(DRIVE_DISC_BY_ID[id]?.twoPiece?.match(/\+([\d.]+)/)?.[1] ?? 0);

/** The loadout with slots 1–4 on `four` and 5–6 on `two`. */
export function withSets(loadout, four, two) {
  const discs = normaliseDiscs(loadout?.discs ?? []).map((d, i) => ({
    ...d,
    set: i < 4 ? four : two,
    rank: d.rank ?? 'S',
  }));
  return { ...loadout, discs };
}

/** The discs to compare on: the player's build when it has any, else the recommended one. */
export function compareBase(agentId, mine) {
  const has = mine?.discs?.some((d) => d?.subs?.length);
  if (has) return { loadout: mine, own: true };
  // No saved discs: the recommended main stats plus typical substats (each
  // disc gets the build's top four that aren't its main stat, with two
  // upgrades on the top two), so crit and ATK land near a real build.
  const gb = gearBuildOf(agentId);
  const lo = loadoutFromBuild(gb);
  if (!lo) return { loadout: null, own: false };
  const order = [...subPriorityOf(gb.substats)].sort((x, y) => x[1] - y[1]).map(([st]) => st);
  const discs = lo.discs.map((d) => ({
    ...d,
    subs: order
      .filter((st) => st !== d.main)
      .slice(0, 4)
      .map((stat, i) => ({ stat, up: [1, 1, 0, 0][i] })),
  }));
  return { loadout: { ...lo, discs }, own: false };
}

function sideOf(agentId, loadout, { w, four, two, phase = 1 }, core, kit, mindscape, potential) {
  const a = AGENT_BY_ID[agentId];
  const lo = { ...withSets(loadout, four, two), wEngine: w ?? loadout?.wEngine ?? null };
  const screen = estimateStats(agentId, lo, core);
  if (!screen) return null;
  const ctx = { attr: baseAttribute(a.attribute), specialty: a.specialty, screen };

  const combat = {
    'ATK%': 0,
    ATK: 0,
    'CRIT Rate': 0,
    'CRIT DMG': 0,
    'DMG%': 0,
    'Anomaly Proficiency': 0,
    'Daze%': 0,
    'Impact%': 0,
    Impact: 0,
    'Sheer Force': 0,
    'PEN Ratio': 0,
  };
  const squad = { 'DMG%': 0, 'CRIT DMG': 0, ATK: 0 };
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
      effects.push({
        set: id,
        text: `${name} 2-pc: ${DRIVE_DISC_BY_ID[id].twoPiece}`,
        on: ok,
        why: ok ? null : 'not their attribute',
      });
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
    const label = `${e.stat === 'DMG%' ? 'DMG' : e.stat === 'Daze%' ? 'Daze' : e.stat === 'ATK%' ? 'ATK' : e.stat === 'PEN Ratio' ? 'DEF ignored' : e.stat} +${e.value}${e.stat === 'Anomaly Proficiency' ? '' : '%'}`;
    effects.push({
      set: four,
      text: `${fourName} 4-pc: ${label}${e.note ? ` (${e.note})` : ''}${e.squad ? ' · squad' : ''}`,
      on: ok,
      why: ok ? null : e.why,
      part: e.part,
    });
  }
  if (!(SET_COMBAT[four] ?? []).length && four) {
    effects.push({ set: four, text: `${fourName} 4-pc: ${DRIVE_DISC_BY_ID[four].fourShort}`, on: true, other: true });
  }

  // W-Engine passive at its Phase, and the Agent's own kit (Core Passive,
  // Additional Ability, Mindscapes), both read from their texts.
  const unit = (st) =>
    st === 'Anomaly Proficiency' || st === 'Impact' || st === 'Sheer Force' || st === 'ATK' ? '' : '%';
  const nice = { 'DMG%': 'DMG', 'Daze%': 'Daze', 'Impact%': 'Impact', 'ATK%': 'ATK', 'PEN Ratio': 'DEF ignored' };
  const cap = (x) => `${x[0].toUpperCase()}${x.slice(1)}`;
  const apply = (list, label, set) => {
    for (const e of list) {
      let why = null;
      if (e.only && e.only !== ctx.attr && e.only !== a.specialty) why = `${cap(e.only)} Agents only`;
      else if (e.attr && e.attr !== ctx.attr) why = `${cap(e.attr)} hits only`;
      else if (e.anomalyOnly && a.specialty !== 'anomaly') why = 'Anomaly DMG only';
      else if (e.others) why = 'for the other squad members';
      const ok = !why;
      if (e.squad && (ok || e.others) && e.stat in squad) squad[e.stat] += e.value;
      if (ok) combat[e.stat] += e.part ? e.value / 2 : e.value;
      const text = e.res
        ? `ignores ${e.value}% of${e.attr ? ` ${cap(e.attr)}` : ''} RES`
        : `${nice[e.stat] ?? e.stat} +${e.value}${unit(e.stat)}${e.attr ? ` (${cap(e.attr)})` : ''}`;
      effects.push({ set, text: `${label(e)}: ${text}${e.squad ? ' · squad' : ''}`, on: ok, why, part: e.part });
    }
  };
  const we = W_ENGINE_BY_ID[lo.wEngine];
  if (we) {
    const list = wPassiveBuffs(we, phase);
    apply(list, () => `${we.name} P${phase}`, 'w');
    if (!list.length)
      effects.push({
        set: 'w',
        text: `${we.name}: nothing this comparison counts (${we.passive?.name ?? 'passive'})`,
        on: true,
        other: true,
      });
  }
  // A buff of a share of initial ATK (up to a cap) takes its value from the Agent screen.
  const kb = kitBuffs(kit, core, mindscape, potential).map((e) =>
    e.ofInitial ? { ...e, value: Math.round(Math.min(e.value, (screen.ATK * e.ofInitial) / 100)) } : e,
  );
  apply(kb, (e) => `${shortName(a)}’s ${e.from}`, 'kit');

  const base = AGENT_BY_ID[agentId];
  const fight =
    combat['ATK%'] || combat['Impact%']
      ? estimateStats(agentId, lo, core, { 'ATK%': combat['ATK%'], 'Impact%': combat['Impact%'] })
      : screen;
  const atk = fight.ATK + combat.ATK;
  const impact = fight.Impact + combat.Impact;
  // Armorers roll CRIT twice, so their CRIT Rate counts up to 200%.
  const cr = Math.min(a.specialty === 'armorer' ? 200 : 100, screen['CRIT Rate'] + combat['CRIT Rate']);
  const cd = screen['CRIT DMG'] + combat['CRIT DMG'];
  const ap = screen['Anomaly Proficiency'] + combat['Anomaly Proficiency'];
  // DMG% adds to the same bucket as team and W-Engine buffs, so a typical
  // +40% already in the fight keeps a set's +10% from counting as a full 10%.
  const dmg = 1 + (40 + combat['DMG%']) / 100;
  const crit = 1 + (cr / 100) * (cd / 100);
  // PEN Ratio against a typical endgame enemy's DEF: about half its value as DMG.
  const penRatio = (screen['PEN Ratio'] ?? 0) + combat['PEN Ratio'];
  const pen = 1 + penRatio / 200;
  let output = null;
  let outputName = null;
  if (base.specialty === 'rupture') {
    output = (atk * 0.3 + screen.HP * 0.1 + combat['Sheer Force']) * crit * dmg * pen;
    outputName = 'Damage';
  } else if (base.specialty === 'armorer') {
    // Armorers' Sharp DMG scales with DEF.
    output = screen.DEF * crit * dmg * pen;
    outputName = 'Damage';
  } else if (base.specialty === 'attack') {
    output = atk * crit * dmg * pen;
    outputName = 'Damage';
  } else if (base.specialty === 'anomaly') {
    output = atk * (ap / 100) * dmg * pen;
    outputName = 'Anomaly DMG';
  } else if (base.specialty === 'stun') {
    output = impact * (1 + combat['Daze%'] / 100);
    outputName = 'Daze';
  }

  const goals = goalsOf(agentId).map((g) => ({ ...g, have: screen[g.stat] }));
  const known = goals.filter((g) => Number.isFinite(g.have));
  const goalScore = known.length ? known.reduce((s, g) => s + Math.min(1, g.have / g.value), 0) / known.length : null;

  const b = gearBuildOf(agentId);
  const r4 = b?.fourPiece.indexOf(four) ?? -1;
  const r2 = b?.twoPiece.indexOf(two) ?? -1;
  const rw = b?.wEngines.indexOf(lo.wEngine) ?? -1;
  const needs = SET_FIT[four]?.needs;
  const needOk = !needs || (needs === 'ether' ? ctx.attr === 'ether' : needs === base.specialty);

  return {
    four,
    two,
    screen,
    inCombat: {
      ATK: Math.round(atk),
      'Sheer Force':
        base.specialty === 'rupture' ? Math.round(atk * 0.3 + screen.HP * 0.1 + combat['Sheer Force']) : undefined,
      'CRIT Rate': Math.round(cr * 10) / 10,
      'CRIT DMG': Math.round(cd * 10) / 10,
      'DMG%': Math.round(combat['DMG%'] * 10) / 10,
      'Anomaly Proficiency': ap,
      'Daze%': combat['Daze%'],
      Impact: impact,
      'PEN Ratio': Math.round(penRatio * 10) / 10,
    },
    squad,
    effects,
    output,
    outputName,
    goals: known,
    goalScore,
    w: lo.wEngine,
    rankW: rw,
    rank4: r4,
    rank2: r2,
    needOk,
  };
}

const recPoints = (rw, r4, r2, needOk) =>
  (rw === 0 ? 12 : rw === 1 ? 10 : rw > 1 ? 8 : 3) +
  (needOk ? (r4 === 0 ? 20 : r4 === 1 ? 16 : r4 > 1 ? 12 : 5) : 0) +
  (r2 === 0 ? 8 : r2 > 0 ? 6 : 2);

/** Both sides, scored against each other. Null when the Agent can't be worked out. */
export function compareSets(agentId, loadout, a, b, core, kit = null, mindscape = 0, potential = 0) {
  const A = sideOf(agentId, loadout, a, core, kit, mindscape, potential);
  const B = sideOf(agentId, loadout, b, core, kit, mindscape, potential);
  if (!A || !B) return null;
  const best = Math.max(A.output ?? 0, B.output ?? 0);
  // Flat squad ATK counted as about 1% per 30 ATK (a ~3,000 ATK damage dealer).
  const sqOf = (s) => s.squad['DMG%'] + s.squad['CRIT DMG'] + s.squad.ATK / 30;
  const squadBest = Math.max(sqOf(A), sqOf(B));
  for (const s of [A, B]) {
    const rec = recPoints(s.rankW, s.rank4, s.rank2, s.needOk);
    const goals = s.goalScore == null ? 22 : 30 * s.goalScore;
    let out;
    const sq = sqOf(s);
    if (s.output != null && best > 0 && s.outputName === 'Daze')
      // Stun Agents: Daze and what they give the squad both count.
      out = 18 * (s.output / best) ** 4 + (squadBest > 0 ? 12 * (sq / squadBest) : 12);
    else if (s.output != null && best > 0)
      out = 30 * (s.output / best) ** 4; // a 5% gap ≈ 6 points
    else out = squadBest > 0 ? 30 * (sq / squadBest) : 22;
    s.fit = Math.round(rec + goals + out);
    s.parts = { rec, goals: Math.round(goals), out: Math.round(out) };
  }
  const gain = A.output && B.output ? (B.output / A.output - 1) * 100 : null;
  return { A, B, gain, outputName: A.outputName };
}

/**
 * In-combat stats for a loadout as it stands (its own sets, W-Engine and
 * Phase, plus the Agent's kit): { ATK, 'CRIT Rate', … } from sideOf, or null.
 * The set that fills 4+ slots counts as the 4-piece, the next 2+ as the 2-piece.
 * Team buffs aren't included.
 */
export function inCombatOf(agentId, loadout, core, kit, mindscape = 0, potential = 0) {
  const discs = loadout?.discs ?? [];
  if (!discs.some((d) => d?.set) || !loadout?.wEngine) return null;
  const n = {};
  discs.forEach((d) => d?.set && (n[d.set] = (n[d.set] ?? 0) + 1));
  const ranked = Object.entries(n).sort((x, y) => y[1] - x[1]);
  const four = ranked[0]?.[1] >= 4 ? ranked[0][0] : null;
  const two = ranked.find(([id, c]) => id !== four && c >= 2)?.[0] ?? null;
  // Keep the real discs (sideOf re-sets them), so only pass sets that are there.
  const lo = { ...loadout, discs: discs.map((d, i) => ({ ...d, set: i < 4 ? (four ?? d.set) : (two ?? d.set) })) };
  const side = sideOf(
    agentId,
    lo,
    {
      w: loadout.wEngine,
      four: four ?? lo.discs[0]?.set,
      two: two ?? lo.discs[4]?.set,
      phase: loadout.refinement ?? 1,
    },
    core,
    kit,
    mindscape,
    potential,
  );
  return side ? { ...side.inCombat, effects: side.effects.filter((e) => e.on && !e.other) } : null;
}
