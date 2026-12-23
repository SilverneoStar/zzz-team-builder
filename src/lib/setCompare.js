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
//   ATK × crit × DMG% × PEN × RES ignored (Rupture: Sheer Force × crit × DMG% × RES
//   ignored, as Sheer DMG ignores DEF); Anomaly: ATK × Anomaly Proficiency × DMG%
//   × PEN × RES ignored; Stun: Impact × Daze. Support and Defense have none.
// - Fit: 0–100 from what the gear gives, not from guide rankings:
//   - what it does for this Agent (40): how many of its effects turn on,
//     weighted by the stats their role uses (effectFit);
//   - stat goals reached (25);
//   - Output against the other side (35). Support and Defense swap Output for
//     squad buffs; Stun splits it 21 Daze, 14 squad buffs. Squad buffs count by
//     how many teammates they help, when a team is picked.
import { SET_FIT } from '../data/discFit.js';
import { SET_COMBAT } from '../data/setCombat.js';
import { AGENT_BY_ID, DRIVE_DISC_BY_ID, W_ENGINE_BY_ID, baseAttribute, shortName } from '../data/game.js';
import { kitBuffs, wPassiveBuffs } from './wPassive.js';
import { activeStats, gearBuildOf, loadoutFromBuild, subPriorityOf } from './builds.js';
import { normaliseDiscs } from './discs.js';
import { estimateStats } from './statEstimate.js';
import { goalsOf } from './statGoals.js';

// The build guides cover gear up to this version. Later gear isn't in them yet.
const GUIDES_UP_TO = 3.3;
/** True when a W-Engine or disc set came out after the build guides. */
export const newerThanGuides = (item) => Number.parseFloat(item?.version ?? '0') > GUIDES_UP_TO;

const CRIT_DEALERS = new Set(['attack', 'rupture', 'armorer']);
const DEALERS = new Set(['attack', 'anomaly', 'rupture', 'armorer']);

/** Whether a squad buff helps this Agent. */
export function helps(e, agent) {
  if (!agent) return false;
  const sp = agent.specialty;
  if (e.attr && e.attr !== baseAttribute(agent.attribute)) return false;
  if (e.for) return [e.for].flat().includes(sp);
  if (e.stat === 'CRIT DMG' || e.stat === 'CRIT Rate') return CRIT_DEALERS.has(sp);
  // Sheer DMG already ignores all DEF, so DEF ignored adds nothing for Rupture Agents.
  if (e.stat === 'PEN Ratio' && sp === 'rupture') return false;
  if (e.stat === 'Anomaly Proficiency') return sp === 'anomaly';
  if (e.stat === 'Daze%' || e.stat === 'Impact%' || e.stat === 'Impact') return sp === 'stun';
  return DEALERS.has(sp);
}

// How much each stat matters to a role (1 = core, 0 = unused). Stats in the
// Agent's own substat priority always count as 1.
const USE = {
  attack: { 'ATK%': 1, ATK: 1, 'CRIT Rate': 1, 'CRIT DMG': 1, 'DMG%': 1, 'PEN Ratio': 1, 'Energy Regen': 0.3 },
  rupture: { 'Sheer Force': 1, 'ATK%': 0.8, 'HP%': 0.6, 'CRIT Rate': 1, 'CRIT DMG': 1, 'DMG%': 1, 'Energy Regen': 0.3 },
  armorer: { 'DEF%': 1, 'CRIT Rate': 1, 'CRIT DMG': 1, 'DMG%': 1, 'PEN Ratio': 1, 'ATK%': 0.3, 'Energy Regen': 0.3 },
  anomaly: {
    'ATK%': 1,
    ATK: 1,
    'Anomaly Proficiency': 1,
    'Anomaly Mastery': 0.7,
    'DMG%': 1,
    'PEN Ratio': 1,
    'CRIT Rate': 0.2,
    'CRIT DMG': 0.2,
  },
  stun: {
    'Daze%': 1,
    'Impact%': 1,
    Impact: 1,
    'Energy Regen': 0.6,
    'CRIT Rate': 0.4,
    'CRIT DMG': 0.3,
    'DMG%': 0.3,
    'ATK%': 0.3,
  },
  support: {
    'Energy Regen': 0.9,
    'ATK%': 0.6,
    'DMG%': 0.3,
    'CRIT Rate': 0.3,
    'CRIT DMG': 0.3,
    'Anomaly Proficiency': 0.3,
    'Daze%': 0.3,
  },
  defense: {
    'DEF%': 0.8,
    'HP%': 0.6,
    Shield: 0.9,
    'Energy Regen': 0.7,
    'ATK%': 0.4,
    'Impact%': 0.5,
    'Daze%': 0.4,
    'DMG%': 0.3,
  },
};
// A 2-piece's SET_FIT key as the stat it gives.
const TWO_STAT = {
  atk: 'ATK%',
  hp: 'HP%',
  def: 'DEF%',
  critRate: 'CRIT Rate',
  critDmg: 'CRIT DMG',
  ap: 'Anomaly Proficiency',
  am: 'Anomaly Mastery',
  pen: 'PEN Ratio',
  er: 'Energy Regen',
  impact: 'Impact%',
  shield: 'Shield',
};

/**
 * How well a side's gear works for the Agent, 0–1 per piece and overall:
 * each effect that turns on counts by how much the role uses its stat (squad
 * buffs by how many teammates they help); effects that stay off count 0.
 */
export function effectFit(side, agent, team = []) {
  const own = activeStats(agent.id);
  const weight = (st) => (own.has(st) ? 1 : (USE[agent.specialty]?.[st] ?? 0.2));
  const mates = team.map((id) => AGENT_BY_ID[id]).filter(Boolean);
  const value = (e) => {
    if (!e.on) return 0;
    let v = weight(e.stat);
    if (e.squad) v = Math.max(v, mates.length ? mates.filter((m) => helps(e, m)).length / mates.length : 0.7);
    return e.part ? v * 0.75 : v;
  };
  const piece = (slot) => {
    const list = side.effects.filter((e) => e.slot === slot && !e.other && e.stat);
    if (!list.length) return side.effects.some((e) => e.slot === slot) ? 0.5 : 0;
    // The best effect counts most: a set is good if it does one thing well.
    const vals = list.map(value).sort((x, y) => y - x);
    return Math.min(1, vals[0] * 0.7 + (vals.slice(1).reduce((t, v) => t + v, 0) / Math.max(1, vals.length - 1)) * 0.3);
  };
  const we = W_ENGINE_BY_ID[side.w];
  const w = we ? (we.specialty === agent.specialty ? 0.4 : 0.1) + 0.6 * piece('w') : 0;
  const four = side.needOk ? piece('four') : 0;
  const two = piece('two');
  return { w, four, two, all: 0.3 * w + 0.45 * four + 0.25 * two };
}

const TYPE_WORD = /(Attack|Stun|Anomaly|Support|Defense|Rupture|Armorer) Agents/;
const NICE = { 'DMG%': 'DMG', 'Daze%': 'Daze', 'ATK%': 'ATK', 'Impact%': 'Impact', 'PEN Ratio': 'DEF ignore' };
const listText = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/**
 * What a disc set's 4-piece is for, in one plain line, from its effects:
 * who it suits, what the wearer gets and what the squad gets. E.g. "For Stun
 * Agents. The wearer gets CRIT DMG and Daze, and Armorer teammates get Sharp DMG."
 */
export function setPurpose(id) {
  const d = DRIVE_DISC_BY_ID[id];
  if (!d) return null;
  const list = SET_COMBAT[id] ?? [];
  const needs = SET_FIT[id]?.needs;
  // Who it suits: the set's own rule, an Agent type its conditions name, an attribute, or the roles its stats serve.
  let who = null;
  if (needs) who = needs === 'ether' ? 'Ether Agents' : `${needs[0].toUpperCase()}${needs.slice(1)} Agents`;
  const typed = list.map((e) => e.why?.match(TYPE_WORD)?.[1]).find(Boolean);
  if (!who && typed) who = `${typed} Agents`;
  const attr = list
    .map((e) => e.why?.match(/\((Physical|Fire|Ice|Electric|Ether|Wind)\)|^(Fire|Ice|Electric|Ether|Physical|Wind)/))
    .find(Boolean);
  if (!who && attr) who = `${attr[1] ?? attr[2]} Agents`;
  // A 2-piece of one attribute's DMG points to that attribute.
  const el = SET_FIT[id]?.two?.startsWith('el:') ? SET_FIT[id].two.slice(3) : null;
  if (!who && el) who = `${el[0].toUpperCase()}${el.slice(1)} Agents`;
  const own = [...new Set(list.filter((e) => !e.squad).map((e) => NICE[e.stat] ?? e.stat))];
  if (!who && own.length) {
    const roles = Object.entries(USE)
      .filter(([, u]) => list.filter((e) => !e.squad).every((e) => (u[e.stat] ?? 0) >= 0.8))
      .map(([r]) => `${r[0].toUpperCase()}${r.slice(1)}`);
    if (roles.length && roles.length < 5) who = `${listText(roles)} Agents`;
  }
  const squad = list.filter((e) => e.squad);
  const squadText = squad.length
    ? `${squad.some((e) => e.for) ? `${listText([...new Set(squad.map((e) => e.for).filter(Boolean))].map((f) => `${f[0].toUpperCase()}${f.slice(1)}`))} teammates get` : 'the whole squad gets'} ${listText([...new Set(squad.map((e) => (e.for === 'armorer' && e.stat === 'DMG%' ? 'Sharp DMG' : (NICE[e.stat] ?? e.stat))))])}`
    : null;
  const gets = own.length ? `The wearer gets ${listText(own)}` : null;
  const body = [gets, squadText].filter(Boolean);
  const text = body.length ? `${body.join(', and ').replace(/^the/, 'The')}.` : `${d.fourShort}.`;
  return `${who ? `For ${who}. ` : ''}${text}`;
}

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
    RES: 0,
  };
  const squad = { 'DMG%': 0, 'CRIT DMG': 0, ATK: 0 };
  // Every squad buff this side gives, for the team view: [{ stat, value, for, attr, from }].
  const squadList = [];
  const effects = [];

  // 2-piece bonuses that aren't on the Agent screen: Attribute and move DMG, Daze.
  for (const id of new Set([four, two])) {
    const k = SET_FIT[id]?.two;
    const v = twoValue(id);
    if (!k) continue;
    const name = DRIVE_DISC_BY_ID[id].name;
    const slot = id === four ? 'four' : 'two';
    const text = `${name} 2-pc: ${DRIVE_DISC_BY_ID[id].twoPiece}`;
    if (k.startsWith('el:')) {
      const ok = k.slice(3) === ctx.attr;
      if (ok) combat['DMG%'] += v;
      effects.push({ set: id, slot, stat: 'DMG%', value: v, text, on: ok, why: ok ? null : 'not their attribute' });
    } else if (k === 'basic' || k === 'aftershock') {
      combat['DMG%'] += v / 2;
      effects.push({ set: id, slot, stat: 'DMG%', value: v, text, on: true, part: true });
    } else if (k === 'daze') {
      combat['Daze%'] += v;
      effects.push({ set: id, slot, stat: 'Daze%', value: v, text, on: true });
    } else if (TWO_STAT[k]) {
      // Already on the Agent screen; listed so each side shows what it gives.
      effects.push({ set: id, slot, stat: TWO_STAT[k], value: v, text, on: true, screen: true });
    }
  }
  // 4-piece buffs.
  const fourName = DRIVE_DISC_BY_ID[four]?.name;
  for (const e of SET_COMBAT[four] ?? []) {
    const ok = !e.when || e.when(ctx);
    const v = e.part ? e.value / 2 : e.value;
    if (ok) {
      if (e.squad && !e.for && (e.stat === 'DMG%' || e.stat === 'CRIT DMG')) squad[e.stat] += e.value;
      if (e.squad) squadList.push({ ...e, from: fourName, disc: true });
      // A buff for another Agent type (e.g. Sharp DMG for Armorers) isn't the equipper's own.
      if (!e.for || e.for === a.specialty) combat[e.stat] += v;
    }
    const label = `${e.stat === 'DMG%' ? 'DMG' : e.stat === 'Daze%' ? 'Daze' : e.stat === 'ATK%' ? 'ATK' : e.stat === 'PEN Ratio' ? 'DEF ignored' : e.stat} +${e.value}${e.stat === 'Anomaly Proficiency' ? '' : '%'}`;
    effects.push({
      set: four,
      slot: 'four',
      stat: e.stat,
      value: e.value,
      squad: e.squad,
      for: e.for,
      text: `${fourName} 4-pc: ${label}${e.note ? ` (${e.note})` : ''}${e.squad ? ' · squad' : ''}`,
      on: ok,
      why: ok ? null : e.why,
      part: e.part,
    });
  }
  if (!(SET_COMBAT[four] ?? []).length && four) {
    effects.push({
      set: four,
      slot: 'four',
      text: `${fourName} 4-pc: ${DRIVE_DISC_BY_ID[four].fourShort}`,
      on: true,
      other: true,
    });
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
      if (e.squad && (ok || e.others)) squadList.push({ ...e, from: label(e) });
      // Ignored RES is its own multiplier, not part of the DMG bonus.
      if (ok) combat[e.res ? 'RES' : e.stat] += e.part ? e.value / 2 : e.value;
      const text = e.res
        ? `ignores ${e.value}% of${e.attr ? ` ${cap(e.attr)}` : ''} RES`
        : `${nice[e.stat] ?? e.stat} +${e.value}${unit(e.stat)}${e.attr ? ` (${cap(e.attr)})` : ''}`;
      effects.push({
        set,
        slot: set,
        stat: e.stat,
        value: e.value,
        squad: e.squad,
        attr: e.attr,
        text: `${label(e)}: ${text}${e.squad ? ' · squad' : ''}`,
        on: ok,
        why,
        part: e.part,
      });
    }
  };
  const we = W_ENGINE_BY_ID[lo.wEngine];
  if (we) {
    const list = wPassiveBuffs(we, phase);
    apply(list, () => `${we.name} P${phase}`, 'w');
    if (!list.length)
      effects.push({
        set: 'w',
        slot: 'w',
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
  // PEN Ratio, from the game's DEF formula: a Lv.60 attacker (level value 794) against
  // a typical endgame enemy with 953 DEF. Next to no PEN, 24% is about +15% damage and 40% +28%.
  const penRatio = Math.min(100, (screen['PEN Ratio'] ?? 0) + combat['PEN Ratio']);
  const pen = (794 + 953) / (794 + 953 * (1 - penRatio / 100));
  // Each 1% of RES ignored is about 1% more damage against an enemy without RES to that attribute.
  const res = 1 + combat.RES / 100;
  let output = null;
  let outputName = null;
  if (base.specialty === 'rupture') {
    // Sheer DMG ignores DEF, so PEN Ratio and DEF ignored change nothing.
    output = (atk * 0.3 + screen.HP * 0.1 + combat['Sheer Force']) * crit * dmg * res;
    outputName = 'Damage';
  } else if (base.specialty === 'armorer') {
    // Armorers' Sharp DMG scales with DEF.
    output = screen.DEF * crit * dmg * pen * res;
    outputName = 'Damage';
  } else if (base.specialty === 'attack') {
    output = atk * crit * dmg * pen * res;
    outputName = 'Damage';
  } else if (base.specialty === 'anomaly') {
    output = atk * (ap / 100) * dmg * pen * res;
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
      'RES ignored': Math.round(combat.RES * 10) / 10,
    },
    squad,
    squadList,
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

/**
 * Both sides, scored against each other. Null when the Agent can't be worked out.
 * team: the teammates' ids, so squad buffs count by who they help.
 */
export function compareSets(agentId, loadout, a, b, core, kit = null, mindscape = 0, potential = 0, team = []) {
  const A = sideOf(agentId, loadout, a, core, kit, mindscape, potential);
  const B = sideOf(agentId, loadout, b, core, kit, mindscape, potential);
  if (!A || !B) return null;
  const agent = AGENT_BY_ID[agentId];
  const mates = team.map((id) => AGENT_BY_ID[id]).filter(Boolean);
  const best = Math.max(A.output ?? 0, B.output ?? 0);
  // Squad buffs, each by the share of teammates it helps (all of them with no team picked).
  // Flat squad ATK counts as about 1% per 30 ATK (a ~3,000 ATK damage dealer).
  const share = (e) => (mates.length ? mates.filter((m) => helps(e, m)).length / mates.length : 1);
  const sqOf = (s) => s.squadList.reduce((t, e) => t + (e.stat === 'ATK' ? e.value / 30 : e.value) * share(e), 0);
  const squadBest = Math.max(sqOf(A), sqOf(B));
  for (const s of [A, B]) {
    s.effectFit = effectFit(s, agent, team);
    s.helped = s.squadList.map((e) => ({ ...e, who: mates.filter((m) => helps(e, m)).map((m) => m.id) }));
    const does = 40 * s.effectFit.all;
    const goals = s.goalScore == null ? 18 : 25 * s.goalScore;
    let out;
    const sq = sqOf(s);
    if (s.output != null && best > 0 && s.outputName === 'Daze')
      // Stun Agents: Daze and what they give the squad both count.
      out = 21 * (s.output / best) ** 4 + (squadBest > 0 ? 14 * (sq / squadBest) : 14);
    else if (s.output != null && best > 0)
      out = 35 * (s.output / best) ** 4; // a 5% gap ≈ 7 points
    else out = squadBest > 0 ? 35 * (sq / squadBest) : 26;
    s.fit = Math.round(does + goals + out);
    s.parts = { does: Math.round(does), goals: Math.round(goals), out: Math.round(out) };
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
  const side = sideOfLoadout(agentId, loadout, core, kit, mindscape, potential);
  return side ? { ...side.inCombat, effects: side.effects.filter((e) => e.on && !e.other) } : null;
}

/**
 * The whole comparison side for a loadout as it stands (stats, in-combat
 * stats, effects, output), for comparing two different builds. Null when
 * the loadout has no sets or W-Engine.
 */
export function sideOfLoadout(agentId, loadout, core, kit, mindscape = 0, potential = 0) {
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
  return side;
}
