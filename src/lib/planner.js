// The Endgame Planner (#endgame-planner): how well a team should do against
// one endgame target (a Deadly Assault boss, the Adversity boss or a Shiyu
// Defense room). It weighs the game facts in data/endgame.js against the team:
//   - Matchup (26): the main damage dealer hitting a weakness, members it resists;
//   - Boss mechanics (17): what the boss does (`planner` in the data) that the
//     team can use (more CRIT DMG taken while Stunned needs a Stunner) or that
//     works against it (higher Anomaly Buildup RES slows Anomaly teams);
//   - Boss type and buff (13): whether the team has the specialty the boss
//     suits (`suits`), and what the picked buff rewards (its `favors`);
//   - Synergy (21): the team's synergy score (lib/synergy.js);
//   - Team buffs and debuffs (8): squad buffs, DEF and RES shred from the
//     members' kits, Mindscapes and W-Engines that reach the main damage dealer;
//   - Main damage dealer's build (15): their damage in combat (discs, W-Engine,
//     Mindscapes, own buffs; lib/setCompare.js) against the same Agent on the
//     recommended build. 9 points = the recommended build.
// Each member's gear and Mindscape come from the team's loadouts: the reader's
// saved build when there is one (defaultLoadout), else the recommended build.
// The total gives a likely star range. Boss HP isn't public, so this rates
// fit, not damage: tanky bosses (`tanky`) just need a higher total.
import { AGENT_BY_ID, W_ENGINE_BY_ID, baseAttribute, shortName } from '../data/game.js';
import { kitBuffs, wPassiveBuffs } from './wPassive.js';
import { compareBase, helps, sideOfLoadout } from './setCompare.js';
import { myBuildOf, myExtrasOf } from './myBuilds.js';
import { synergyScore } from './synergy.js';
import { passiveStatus } from './analyze.js';
import { recommendedLoadout } from './builds.js';
import { TEAM_BUFFS } from '../data/teamBuffs.js';
import { showBeta } from './betaInfo.js';

const W_NAME = (id) => W_ENGINE_BY_ID[id]?.name ?? id;

// Armorers (Claret, Sunbringer) carry teams too, so they count as damage dealers.
const DAMAGE = new Set(['attack', 'anomaly', 'rupture', 'armorer']);
const CRIT = new Set(['attack', 'rupture', 'armorer']);
const SUB_DPS = new Set(['orphie-magnusson-and-magus']);
const attr = (a) => baseAttribute(a.attribute);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const r1 = (v) => Math.round(v * 10) / 10;

// How much a buff matters to the main damage dealer, in points (1 point ≈ a small but real gain).
function buffWeight(e) {
  if (e.res) return e.value / 4;
  if (e.stat === 'PEN Ratio') return e.value / 4;
  if (e.stat === 'DMG%') return e.value / (e.part ? 12 : 8);
  if (e.stat === 'CRIT DMG') return e.value / 10;
  if (e.stat === 'CRIT Rate') return e.value / 5;
  if (e.stat === 'ATK%') return e.value / 6;
  if (e.stat === 'ATK') return e.value / 300;
  if (e.stat === 'Anomaly Proficiency') return e.value / 40;
  if (e.stat === 'Sheer Force') return e.value / 150;
  return 0;
}

// A buff in a few words: "ATK +1,200", "Ice RES ignored 15%".
export function buffLabel(e) {
  if (e.res) return `${e.attr ? `${e.attr[0].toUpperCase()}${e.attr.slice(1)} ` : ''}RES ignored ${e.value}%`;
  if (e.stat === 'PEN Ratio') return `DEF ignored ${e.value}%`;
  const name = { 'DMG%': 'DMG', 'ATK%': 'ATK' }[e.stat] ?? e.stat;
  const unit = e.stat === 'ATK' || e.stat === 'Anomaly Proficiency' || e.stat === 'Sheer Force' ? '' : '%';
  return `${name} +${Number(e.value).toLocaleString('en')}${unit}`;
}

/**
 * An Agent's gear and Mindscape for planning: their active saved build when
 * there is one (source 'yours', with their Core Skill level), else the
 * recommended build with typical substats (source 'recommended').
 */
export function defaultLoadout(id) {
  const mine = myBuildOf(id);
  if (mine?.wEngine || mine?.discs?.some((d) => d?.main))
    return { ...mine, source: 'yours', core: myExtrasOf(id).core ?? 6 };
  const lo = compareBase(id, null).loadout ?? recommendedLoadout(id);
  return lo ? { mindscape: 0, refinement: 1, ...lo, source: 'recommended', core: 6 } : null;
}

/** What a buff rewards in one Agent, from its `favors`. */
function favorScore(a, favors = {}) {
  let s = favors.specialty?.[a.specialty] ?? 0;
  s += favors.attribute?.[attr(a)] ?? 0;
  s += Math.max(0, ...(a.attackType ?? []).map((t) => favors.attackType?.[t] ?? 0));
  return s;
}

/**
 * Plan one team against one target.
 * target: { name, weak, resist, planner?, tanky?, stars? }
 * buffs: the buffs in play (Deadly Assault: the picked one; Shiyu: the room's)
 * team: { members: [id×3], bangboo, loadouts? }
 * kits: { [agentId]: skill data } for the members (team buffs need them)
 * Returns null without a damage dealer.
 */
export function planTeam(target, buffs, team, kits = {}) {
  const ids = team.members.filter((id) => AGENT_BY_ID[id]);
  const agents = ids.map((id) => AGENT_BY_ID[id]);
  const dealers = agents.filter((a) => DAMAGE.has(a.specialty) && !SUB_DPS.has(a.id));
  if (!dealers.length) return null;
  const main = dealers.find((a) => target.weak.includes(attr(a))) ?? dealers[0];
  const has = (sp) => agents.some((a) => a.specialty === sp);
  const anomalies = agents.filter((a) => a.specialty === 'anomaly').length;
  const loadouts = Object.fromEntries(ids.map((id) => [id, team.loadouts?.[id] ?? defaultLoadout(id)]));
  const parts = [];

  // 1. Matchup: weaknesses and resistances.
  {
    const lines = [];
    let p;
    if (target.weak.includes(attr(main))) {
      p = 22;
      lines.push({ ok: true, text: `${shortName(main)} hits its ${attr(main)} weakness (+20% DMG).` });
    } else if (target.resist.includes(attr(main))) {
      p = 0;
      lines.push({ ok: false, text: `${shortName(main)} is ${attr(main)}, which it resists (−20% DMG).` });
    } else {
      p = 10;
      lines.push({ ok: false, text: `${shortName(main)} doesn’t hit a weakness (${attr(main)} is neutral).` });
    }
    agents.forEach((a) => {
      if (a === main) return;
      if (target.weak.includes(attr(a)) && DAMAGE.has(a.specialty)) {
        p += 5;
        lines.push({ ok: true, text: `${shortName(a)} also hits a weakness.` });
      } else if (target.weak.includes(attr(a))) {
        p += 3;
        lines.push({ ok: true, text: `${shortName(a)}’s hits land on a weakness too.` });
      }
      if (target.resist.includes(attr(a))) {
        p -= DAMAGE.has(a.specialty) ? 4 : 2;
        lines.push({ ok: false, text: `${shortName(a)} is ${attr(a)}, which it resists.` });
      }
    });
    parts.push({ id: 'matchup', label: 'Weakness and resistance', points: clamp(p, 0, 30), max: 30, lines });
  }

  // 2. Boss mechanics.
  {
    const lines = [];
    let p = 10;
    for (const m of target.planner ?? []) {
      let gain = 0;
      let ok = null;
      let why = '';
      if (m.kind === 'taken' && m.dmg === 'crit') {
        ok = has('stun') && CRIT.has(main.specialty);
        why = !has('stun') ? 'no Stun Agent to keep it Stunned' : `${shortName(main)} isn’t a CRIT damage dealer`;
        gain = ok ? m.value / 10 : 0;
      } else if (m.kind === 'taken' && m.dmg === 'anomaly') {
        ok = anomalies >= 1;
        why = 'no Anomaly Agent';
        gain = ok ? (m.value / 6) * (main.specialty === 'anomaly' ? 1 : 0.5) : 0;
      } else if (m.kind === 'taken' && m.dmg === 'vortex') {
        ok = anomalies >= 2;
        why = 'needs two Anomaly Agents for Vortex';
        gain = ok ? m.value / 7 : 0;
      } else if (m.kind === 'def') {
        ok = main.specialty !== 'rupture';
        why = `${shortName(main)} deals Sheer DMG, which ignores DEF anyway`;
        gain = ok ? m.value / 8 : 0;
      } else if (m.kind === 'buildupRes') {
        ok = main.specialty !== 'anomaly';
        why = `slows ${shortName(main)}’s Anomalies`;
        gain = ok ? 0 : -m.value / 9;
      } else if (m.kind === 'teamBuff') {
        ok = m.needs ? has(m.needs) : true;
        why = `needs ${m.needs === 'armorer' ? 'an Armorer' : 'an Anomaly Agent'}`;
        gain = ok ? Math.min(5, m.value / 16) : 0;
      } else if (m.kind === 'noDaze') {
        ok = !has('stun') || main.specialty === 'anomaly';
        why = 'the Stunner waits until the first barrier breaks';
        gain = ok ? 0 : -2;
      }
      p += gain;
      lines.push({
        ok,
        text: m.text,
        why: ok === false ? why : null,
        gain: r1(gain),
      });
    }
    parts.push({ id: 'boss', label: 'What the boss does', points: clamp(p, 0, 20), max: 20, lines });
  }

  // 3. What the boss suits and the buffs on offer.
  {
    const lines = [];
    let pts = 0;
    const suits = target.suits ?? [];
    // Agent types the boss resists: the main damage dealer being one hurts most.
    for (const t of target.tough ?? []) {
      const who = agents.filter((a) => a.specialty === t.specialty);
      const name = `${t.specialty[0].toUpperCase()}${t.specialty.slice(1)}`;
      if (who.includes(main)) pts -= 4;
      else if (who.length) pts -= 1.5;
      lines.push({
        ok: !who.length,
        text: `Tough on ${name} Agents: ${t.text}.`,
        why: who.length ? `${who.map((a) => shortName(a)).join(', ')} ${who.length > 1 ? 'are' : 'is'} one` : null,
      });
    }
    if (suits.length) {
      const names = suits.map((x) => `${x[0].toUpperCase()}${x.slice(1)}`).join(' or ');
      const fans = agents.filter((a) => suits.includes(a.specialty));
      if (suits.includes(main.specialty)) {
        pts += 7;
        lines.push({ ok: true, text: `Weak to ${names} Agents, and ${shortName(main)} is one.` });
      } else if (fans.length) {
        pts += 3;
        lines.push({ ok: true, text: `Weak to ${names} Agents: ${fans.map((a) => shortName(a)).join(', ')} fits.` });
      } else lines.push({ ok: false, text: `Weak to ${names} Agents, and this team has none.` });
    }
    let bp = 0;
    for (const b of buffs) {
      const f = b.favors ?? {};
      const fans = agents.filter((a) => favorScore(a, f) > 0);
      // A buff that names a specialty pays off most when the main damage dealer has it.
      agents.forEach((a) => (bp += favorScore(a, f) * (a === main ? 1.5 : 0.75)));
      if (f.specialty && !f.specialty[main.specialty]) bp -= 2;
      if (f.anomalyPair && anomalies >= 2) bp += anomalies === 3 ? 4 : 3;
      lines.push({
        ok: fans.length > 0 || (f.anomalyPair && anomalies >= 2),
        text: `${b.name}: ${
          fans.length ? `rewards ${fans.map((a) => shortName(a)).join(', ')}` : 'rewards no one in this team'
        }${f.anomalyPair && anomalies >= 2 ? `, and ${anomalies} Anomaly Agents unlock its squad ATK` : ''}.`,
      });
    }
    const buffMax = suits.length ? 8 : 15;
    pts += buffs.length ? clamp(2 + bp, 0, buffMax) : buffMax / 2;
    parts.push({
      id: 'buff',
      label:
        target.suits || target.tough
          ? 'Agent types and buff'
          : buffs.some((b) => /^Room/.test(b.name))
            ? 'Room buff'
            : buffs.length > 1
              ? 'Buffs'
              : 'Buff',
      points: clamp(pts, 0, 15),
      max: 15,
      lines: lines.length ? lines : [{ ok: null, text: 'No buff to pick here.' }],
    });
  }

  // 4. Synergy.
  const syn = synergyScore(team.members, team.bangboo ?? null, loadouts);
  {
    const idle = passiveStatus(ids, loadouts);
    const off = agents.filter((a) => idle.byId[a.id]?.known && !idle.byId[a.id].active);
    parts.push({
      id: 'synergy',
      label: 'Synergy',
      points: (syn.score / 100) * 25,
      max: 25,
      lines: [
        { ok: syn.score >= 70, text: `Synergy score ${syn.score} / 100 (${syn.rank}).` },
        off.length
          ? { ok: false, text: `Additional Ability off: ${off.map((a) => shortName(a)).join(', ')}.` }
          : { ok: true, text: 'Every Additional Ability is on.' },
      ],
    });
  }

  // 5. Team buffs and debuffs reaching the main damage dealer: the known
  // squad buffs (data/teamBuffs.js), then numbers parsed from the other
  // members' kits and W-Engines.
  const teamBuffs = [];
  const known = [];
  const buckets = new Set();
  TEAM_BUFFS.forEach((b) => {
    if ((b.beta && !showBeta()) || b.agent === main.id || !ids.includes(b.agent)) return;
    if (b.kind === 'general' && buckets.has(b.bucket)) return;
    const t = b.to;
    const reaches =
      (!t.specialties || t.specialties.includes(main.specialty)) &&
      (!t.attributes || t.attributes.includes(attr(main))) &&
      (!t.notRupture || main.specialty !== 'rupture');
    if (!reaches) return;
    if (b.kind === 'general') buckets.add(b.bucket);
    known.push(b);
  });
  const givers = new Set(known.map((b) => b.agent));
  agents.forEach((a) => {
    if (givers.has(a.id)) return;
    const lo = loadouts[a.id];
    const list = [
      ...kitBuffs(kits[a.id] ?? null, 6, lo?.mindscape ?? 0, lo?.potential ?? 0),
      ...(lo?.wEngine ? wPassiveBuffs(lo.wEngine, lo.refinement ?? 1).map((b) => ({ ...b, from: 'W-Engine' })) : []),
    ];
    list.forEach((e) => {
      const debuff = e.res || e.stat === 'PEN Ratio';
      if (a === main && !debuff) return; // the dealer's own buffs are already in their damage
      if (!e.squad && !debuff && a !== main) return;
      if (e.anomalyOnly && main.specialty !== 'anomaly') return;
      if (e.attr && e.attr !== attr(main)) return;
      if (e.squad && !helps(e, main) && !debuff) return;
      teamBuffs.push({ ...e, by: a.id, debuff });
    });
  });
  // Squad buffs from the other members' Drive Disc 4-pieces (King of the
  // Summit, Moonlight Lullaby…), when the wearer turns them on.
  agents.forEach((a) => {
    if (a === main) return;
    const lo = loadouts[a.id];
    if (!lo) return;
    const side = sideOfLoadout(a.id, lo, lo.core ?? 6, kits[a.id] ?? null, lo.mindscape ?? 0, lo.potential ?? 0);
    (side?.squadList ?? [])
      .filter((e) => e.disc && (e.for ? e.for === main.specialty : helps(e, main)))
      .forEach((e) => teamBuffs.push({ ...e, by: a.id, from: `${e.from} 4-pc`, debuff: false }));
  });
  // The same buff in steps (King of the Summit's 15% + 15%) shows as one line.
  for (let i = teamBuffs.length - 1; i > 0; i--) {
    const e = teamBuffs[i];
    const same = teamBuffs.findIndex(
      (x, j) =>
        j < i && x.by === e.by && x.from === e.from && x.stat === e.stat && x.attr === e.attr && !!x.res === !!e.res,
    );
    if (same >= 0) {
      teamBuffs[same] = { ...teamBuffs[same], value: r1(teamBuffs[same].value + e.value) };
      teamBuffs.splice(i, 1);
    }
  }
  {
    const pts = known.length * 3 + teamBuffs.reduce((t, e) => t + buffWeight(e), 0);
    const lines = [
      ...known.map((b) => ({ ok: true, text: `${shortName(AGENT_BY_ID[b.agent])}: ${b.text}.` })),
      ...teamBuffs.map((e) => ({
        ok: true,
        text: `${shortName(AGENT_BY_ID[e.by])} (${e.from}): ${buffLabel(e)}${e.debuff ? ' on the boss' : ` for ${shortName(main)}`}.`,
      })),
    ];
    parts.push({
      id: 'buffs',
      label: 'Team buffs and debuffs',
      points: clamp(pts, 0, 10),
      max: 10,
      lines: lines.length ? lines : [{ ok: false, text: `No squad buffs or debuffs reach ${shortName(main)}.` }],
    });
  }

  // 6. The main damage dealer's build against their recommended build.
  {
    const lo = loadouts[main.id];
    const kit = kits[main.id] ?? null;
    const own = lo ? sideOfLoadout(main.id, lo, lo.core ?? 6, kit, lo.mindscape ?? 0, lo.potential ?? 0) : null;
    const base = compareBase(main.id, null).loadout;
    const ref = base ? sideOfLoadout(main.id, base, 6, kit, 0, 0) : null;
    const lines = [];
    let pts = 9;
    if (own?.output && ref?.output) {
      const r = own.output / ref.output;
      pts = 9 + (r - 1) * 25;
      const pct = Math.round(r * 100);
      lines.push({
        ok: r >= 0.98,
        text: `${shortName(main)}’s ${own.outputName === 'Damage' || !own.outputName ? 'damage' : own.outputName} in combat: ${pct}% of the recommended build${lo.source === 'yours' ? ' (your saved build)' : ''}.`,
      });
    } else
      lines.push({
        ok: null,
        text: `${shortName(main)}’s build couldn’t be worked out, so it counts as the recommended one.`,
      });
    const gear = [
      lo?.wEngine && `${W_NAME(lo.wEngine)} P${lo.refinement ?? 1}`,
      `M${lo?.mindscape ?? 0}`,
      lo?.potential ? `Potential ${lo.potential}` : null,
    ].filter(Boolean);
    lines.push({ ok: null, text: `Gear: ${gear.join(' · ')}.` });
    // The Mindscapes and own buffs that turn on, so it's clear what the build adds.
    (own?.effects ?? [])
      .filter((e) => e.on && !e.other && e.set === 'kit' && /’s (M\d|(?:Awakened )?Potential[^:]*):/.test(e.text))
      .slice(0, 5)
      .forEach((e) => lines.push({ ok: true, text: e.text.replace(/^.*’s /, '') }));
    parts.push({ id: 'build', label: `${shortName(main)}’s build`, points: clamp(pts, 0, 15), max: 15, lines });
  }

  // Scale the older parts to their share of 100 now that the build counts too.
  const SHARE = { matchup: 26, boss: 17, buff: 13, synergy: 21, buffs: 8 };
  parts.forEach((x) => {
    if (!SHARE[x.id]) return;
    x.points = (x.points / x.max) * SHARE[x.id];
    x.max = SHARE[x.id];
  });
  const total = Math.round(parts.reduce((t, x) => t + x.points, 0));
  // Tanky targets need more to reach the same stars. Set from real runs: a
  // team rated 76 got full stars on the main bosses but one star on Adversity.
  const need = target.tanky ? 15 : 0;
  const outlook =
    total >= 75 + need
      ? { stars: 3, label: 'Likely full stars' }
      : total >= 62 + need
        ? { stars: 2.5, label: 'Two to three stars' }
        : total >= 50 + need
          ? { stars: 1.5, label: 'One to two stars' }
          : { stars: 0.5, label: 'An uphill fight' };
  return {
    ids: [main.id, ...ids.filter((id) => id !== main.id)],
    main: main.id,
    total,
    outlook,
    parts: parts.map((x) => ({ ...x, points: r1(x.points) })),
    synergy: syn.score,
  };
}

// Points from the reader's own logged runs. The same team gives its best
// score back. Another team scales the closest run by how the two plans
// compare (squared, since better fit compounds over a fight). Shown as a
// range because the reader's play moves it either way.
export function estimateFromRuns(plan, runs, planOf, stars) {
  if (!plan || !runs?.length) return null;
  const key = [...plan.ids].sort().join();
  const same = runs.filter((r) => [...r.ids].sort().join() === key);
  let mid, from;
  if (same.length) {
    from = same.reduce((a, b) => (b.score > a.score ? b : a));
    mid = from.score;
  } else {
    const rated = runs.map((r) => ({ r, p: planOf(r) })).filter((x) => x.p);
    if (!rated.length) return null;
    const near = rated.reduce((a, b) => (Math.abs(b.p.total - plan.total) < Math.abs(a.p.total - plan.total) ? b : a));
    const ratio = Math.min(1.5, Math.max(0.5, plan.total / near.p.total));
    from = near.r;
    mid = near.r.score * ratio ** 2;
  }
  const round = (v) => Math.round(v / 500) * 500;
  const low = round(mid * 0.9);
  const high = round(mid * 1.1);
  const starsAt = (v) => (stars ? stars.filter((s) => v >= s).length : null);
  return { same: same.length > 0, from, low, high, mid: Math.round(mid), stars: starsAt(mid) };
}
