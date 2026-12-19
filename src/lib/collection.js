// Which Agents the player has recruited, kept in this browser only, and which
// missing ones would add the most to their account if they come back (rerun).
import { availability, availabilityWeight, offersFor } from './availability.js';
import { strengthOf } from './meta.js';
import { passiveStatus } from './analyze.js';
import { synergyScore } from './synergy.js';
import { BUILDS } from '../data/builds.js';
import {
  AGENTS,
  AGENT_BY_ID,
  ATTRIBUTE_BY_ID,
  CUSTOM_SEARCH,
  FREE_FOR_NOW,
  NEW_PLAYER_PICKS,
  SPECIALTIES,
  acquisition,
  baseAttribute,
  shortName,
} from '../data/game.js';
import { PASSIVES } from '../data/passives.js';
import { W_ENGINES } from '../data/wEngines.js';
import { DEADLY_ASSAULT, SHIYU_DEFENSE } from '../data/endgame.js';
import { bestBuff, disjointTeams, scoreTeam } from './endgame.js';
import { copiesOf } from './account.js';
import { checkEngine, engineChoices, signatureWorth } from './wCheck.js';

// Specialties that lead a team as its on-field damage.
const LEAD_SPECIALTIES = new Set(['attack', 'anomaly', 'rupture', 'armorer']);
import { UPCOMING } from '../data/upcoming.js';

const KEY = 'zzz-team-builder:owned';

// Read owned Agents.
export function loadOwned() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return Array.isArray(v) ? new Set(v) : null; // null: never set up
  } catch {
    return null;
  }
}

// Save owned Agents.
export function saveOwned(set) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...set]));
    return true;
  } catch {
    return false;
  }
}

// Agents the player wants (to pull or to build later), upcoming ones included.
const WANT_KEY = 'zzz-team-builder:wanted';
// Read wanted Agents.
export function loadWanted() {
  try {
    const v = JSON.parse(localStorage.getItem(WANT_KEY) ?? '[]');
    return new Set(Array.isArray(v) ? v : []);
  } catch {
    return new Set();
  }
}
// Save wanted Agents.
export function saveWanted(set) {
  try {
    localStorage.setItem(WANT_KEY, JSON.stringify([...set]));
    return true;
  } catch {
    return false;
  }
}

/** Agents shown in the collection: released ones, then announced ones last. */
export const COLLECTION = [...AGENTS].sort(
  (a, b) => (a.upcoming ? 1 : 0) - (b.upcoming ? 1 : 0) || shortName(a).localeCompare(shortName(b)),
);

// Every recommended team once (each Agent's best teams, all three members).
const TEAMS = (() => {
  const seen = new Map();
  for (const b of Object.values(BUILDS))
    b.teams.forEach((t, i) => {
      const key = [...t].sort().join('|');
      // Keep the best rank a team gets on any of its members' lists.
      if (!seen.has(key) || seen.get(key).rank > i) seen.set(key, { members: t, rank: i });
    });
  // Announced Agents' teams (official reveals and beta), after the released ones.
  for (const u of Object.values(UPCOMING))
    (u.teams ?? []).forEach((t, i) => {
      const key = [...t.members].sort().join('|');
      if (!seen.has(key)) seen.set(key, { members: t.members, rank: i });
    });
  return [...seen.values()];
})();

/**
 * Missing Agents worth pulling, best first: [{ agent, teams, partners, listedBy,
 * how, avail, score }]. how 'custom': limited, but also a pick after a lost 50/50;
 * 'newpick': limited, but one of the new-player picks. avail: banner status from availability(); Agents on a
 * banner now rank higher, and ones whose banner is long gone rank lower. teams: recommended teams this Agent would complete with
 * Agents you have; partners: who they'd team with most; listedBy: your Agents
 * whose best teams include them; how: 'limited' (wait for a rerun),
 * 'standard' (permanent channel), 'a-rank' or 'free'.
 */
/** One Agent's entry for Worth pulling (see worthPulling), or null if they're upcoming with nothing known. */
export function scoreAgent(a, owned, { paid = false } = {}) {
  // Free Agents (Pyrois, or Robin while she's free to claim) count as ones you can have.
  const have = (m) =>
    owned.has(m) || (AGENT_BY_ID[m] && !AGENT_BY_ID[m].upcoming && acquisition(AGENT_BY_ID[m]) === 'free');
  const done = TEAMS.filter((t) => t.members.includes(a.id) && t.members.every((m) => m === a.id || have(m)));
  // Teams that would still be one Agent short.
  const near = TEAMS.filter(
    (t) => t.members.includes(a.id) && t.members.filter((m) => m !== a.id && !have(m)).length === 1,
  );
  // Your Agents whose best teams include them (new Agents' teams are in UPCOMING until their builds are in).
  const bestOf = (id) => BUILDS[id]?.teams ?? UPCOMING[id]?.teams?.map((t) => t.members) ?? [];
  const listedBy = [...owned].filter((id) => id !== a.id && bestOf(id).some((t) => t.includes(a.id)));
  if (a.upcoming && !UPCOMING[a.id]) return null;
  const partners = new Map();
  done.forEach((t) => t.members.forEach((m) => m !== a.id && partners.set(m, (partners.get(m) ?? 0) + 1)));
  // Better-ranked teams count more; being on your Agents' lists counts too.
  const fit = done.reduce((s, t) => s + 1 / (1 + t.rank * 0.5), 0) + listedBy.length * 0.6 + (a.rank === 'S' ? 0.3 : 0);
  const how = a.upcoming ? 'upcoming' : acquisition(a);
  const avail = how === 'limited' || how === 'upcoming' || FREE_FOR_NOW[a.id] ? availability(a.id) : null;
  // Ones you can pick after a lost 50/50 stay in reach, so a long-gone banner doesn't count against them.
  const custom = how === 'limited' && CUSTOM_SEARCH.has(a.id);
  // A running selector event or the invitation exchange keeps them in reach too.
  // Paid events (top-ups) only count for players who choose to spend.
  const offers = offersFor(a.id).map((o) => (o.paid && !paid && o.state === 'now' ? { ...o, state: 'paid-off' } : o));
  const inReach = custom || offers.some((o) => o.state === 'now' || o.state === 'any');
  // Strong in the current endgame and fitting many teams lifts them a little.
  const strength = strengthOf(a);
  const power = 0.85 + 0.15 * (strength.meta ?? 0.5) + 0.15 * strength.versatility;
  const score =
    fit *
    power *
    (inReach
      ? Math.max(offers.some((o) => o.state === 'now') ? 1.15 : 1, availabilityWeight(avail))
      : availabilityWeight(avail));
  return {
    agent: a,
    teams: done,
    near,
    partners: [...partners.entries()].sort((x, y) => y[1] - x[1]).map(([id]) => AGENT_BY_ID[id]),
    listedBy: listedBy.map((id) => AGENT_BY_ID[id]),
    how:
      how === 'free'
        ? 'free'
        : avail?.state === 'now'
          ? 'now'
          : offers.some((o) => o.state === 'now')
            ? offers.find((o) => o.state === 'now').paid
              ? 'offer-paid'
              : 'offer-free'
            : avail?.state === 'soon'
              ? 'soon'
              : custom
                ? 'custom'
                : how === 'limited' && NEW_PLAYER_PICKS.has(a.id)
                  ? 'newpick'
                  : how,
    acquisition: how,
    avail,
    offers,
    inReach,
    fit,
    strength,
    score,
  };
}

// Missing Agents, ranked by how much they'd add.
export function worthPulling(owned, opts = {}) {
  const out = [];
  for (const a of AGENTS) {
    if (owned.has(a.id)) continue;
    const e = scoreAgent(a, owned, opts);
    if (e && (e.teams.length || e.listedBy.length)) out.push({ ...e, pull: pullValue(e, owned, opts) });
  }
  return out.sort((x, y) => y.score - x.score);
}

const SPEC = (id) => SPECIALTIES.find((x) => x.id === id)?.name ?? id;
const orList = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`);

/** How a missing teammate is had, in a word or two. */
export function howToGet(id) {
  const a = AGENT_BY_ID[id];
  if (!a) return '';
  if (a.upcoming) return 'coming soon';
  const how = acquisition(a);
  if (how === 'free') return 'free';
  if (how === 'a-rank') return 'A-Rank';
  if (how === 'standard') return 'standard';
  if (CUSTOM_SEARCH.has(id)) return 'limited, or a lost 50/50 pick';
  const st = availability(id).state;
  return st === 'now' ? 'on a banner now' : st === 'soon' ? 'banner announced' : 'limited';
}

/**
 * The teammates an Agent works best with: the specialties that switch on their
 * Additional Ability, plus their own attribute when at least 40% of their
 * recommended teams add a teammate who shares it (Sunbringer and Fire, say).
 * { text, yours: [Agent] } — yours: your Agents who fit, best matches first.
 */
export function partnerNeeds(id, owned) {
  const a = AGENT_BY_ID[id];
  const p = PASSIVES[id];
  const specs = p && !p.beta ? (p.specialties ?? []) : [];
  const teams = BUILDS[id]?.teams ?? UPCOMING[id]?.teams?.map((t) => t.members) ?? [];
  const attr = baseAttribute(a.attribute);
  const shared = teams.filter((t) =>
    t.some((m) => m !== id && baseAttribute(AGENT_BY_ID[m]?.attribute) === attr),
  ).length;
  const wantAttr = p?.attribute || (teams.length && shared / teams.length >= 0.4);
  if (!specs.length && !wantAttr) return null;
  const attrName = ATTRIBUTE_BY_ID[attr]?.name ?? attr;
  const bits = [];
  if (specs.length) bits.push(`${orList(specs.map(SPEC))} teammates (they switch on their Additional Ability)`);
  if (wantAttr) bits.push(`${attrName} teammates`);
  const fits = (m) => (specs.includes(m.specialty) ? 1 : 0) + (wantAttr && baseAttribute(m.attribute) === attr ? 1 : 0);
  const yours = [...(owned ?? [])]
    .map((x) => AGENT_BY_ID[x])
    .filter((m) => m && m.id !== id && fits(m))
    .sort((x, y) => fits(y) - fits(x));
  return { text: bits.join(', and '), yours };
}

// ---- Weapons: does the Agent need their signature W-Engine? ----
const ENGINE_BY_ID = Object.fromEntries(W_ENGINES.map((w) => [w.id, w]));
/** 'easy' (A/B-Rank or event), 'standard' (a standard S-Rank's signature) or 'limited'. */
export function engineCost(eid) {
  const w = ENGINE_BY_ID[eid];
  if (!w) return null;
  if (w.event || w.rank !== 'S') return 'easy';
  const owner = AGENT_BY_ID[w.signatureOf];
  if (!owner) return 'standard';
  const how = acquisition(owner);
  return how === 'standard' || how === 'free' ? 'standard' : 'limited';
}
const COST_NAME = { easy: 'A-Rank or free', standard: 'standard', limited: 'limited' };

/** { best, alt, needsLimited }: their top W-Engine, the best non-limited stand-in in their top four. */
export function weaponNeed(id) {
  const list = BUILDS[id]?.wEngines ?? UPCOMING[id]?.engines ?? [];
  if (!list.length) return null;
  const best = list[0];
  const bestCost = engineCost(best);
  const alt = list.slice(1, 4).find((x) => engineCost(x) && engineCost(x) !== 'limited');
  return {
    best: ENGINE_BY_ID[best],
    bestCost,
    alt: alt ? ENGINE_BY_ID[alt] : null,
    altCost: alt ? engineCost(alt) : null,
    needsLimited: bestCost === 'limited' && !alt,
  };
}

// ---- Endgame: Deadly Assault bosses and Shiyu rooms each need their own squad ----
function endgameTargets() {
  const da = (DEADLY_ASSAULT.bosses ?? []).map((b) => {
    const buff = bestBuff(b, DEADLY_ASSAULT.buffs ?? []);
    return { target: b, buffs: buff ? [buff] : [] };
  });
  const st = (SHIYU_DEFENSE.stages ?? [])[0];
  const sd = (st?.sides ?? []).map((side) => ({ target: side, buffs: [...(st.buffs ?? []), ...(side.buffs ?? [])] }));
  return [da, sd].filter((x) => x.length);
}
const planCache = new Map();
/**
 * Your best no-repeat plan for the current Deadly Assault and Shiyu from
 * `pool`: { squads, score } (score: the teams' own scores added up).
 */
function plannedSquads(pool) {
  const key = [...pool].sort().join('|');
  if (planCache.has(key)) return planCache.get(key);
  const exclude = new Set(AGENTS.map((a) => a.id).filter((x) => !pool.has(x)));
  let squads = 0;
  let score = 0;
  const used = new Set();
  endgameTargets().forEach((targets) =>
    disjointTeams(targets, 6, exclude).forEach((t, i) => {
      if (!t) return;
      squads += 1;
      score += scoreTeam(t.ids, targets[i].target, targets[i].buffs)?.score ?? 0;
      t.ids.forEach((x) => used.add(x));
    }),
  );
  const out = { squads, score, used };
  planCache.set(key, out);
  return out;
}
/**
 * What they'd add to your endgame plan (no Agent twice per mode): { squads,
 * gain } — squads: more squads you could field; gain: how much better the
 * plan scores, as a share (0.1 = 10%). Null when they're not in the best plan.
 */
export function endgameGain(id, owned) {
  const pool = new Set([...owned].filter((x) => AGENT_BY_ID[x]));
  AGENTS.forEach((a) => !a.upcoming && acquisition(a) === 'free' && pool.add(a.id));
  if (AGENT_BY_ID[id]?.upcoming || pool.has(id)) return null;
  const before = plannedSquads(pool);
  const after = plannedSquads(new Set([...pool, id]));
  if (!after.used.has(id)) return null;
  return { squads: after.squads - before.squads, gain: before.score ? (after.score - before.score) / before.score : 1 };
}

// ---- Copies you already have: what the next Mindscape adds, typically ----
// M1–M2 usually change the most; M3 and M5 mostly raise skill levels; M6 is often a big step.
const NEXT_MINDSCAPE = [0, 0.75, 0.85, 0.3, 0.5, 0.3, 0.7];

/**
 * The best Synergy score they reach with two of your Agents (squads are
 * three), and whether their Additional Ability is on in it. Checks every pair,
 * so it's only worked out for the few Agents on banners.
 */
export function bestSynergyWith(id, owned) {
  const pool = [...owned].filter((x) => x !== id && AGENT_BY_ID[x]);
  let best = { score: 0, ids: [], on: false };
  for (let i = 0; i < pool.length; i++)
    for (let j = i + 1; j < pool.length; j++) {
      const ids = [id, pool[i], pool[j]];
      const sc = synergyScore(ids, null).score;
      if (sc > best.score) {
        const st = passiveStatus(ids).byId[id];
        best = { score: sc, ids: [pool[i], pool[j]], on: Boolean(st?.active), known: Boolean(st?.known) };
      }
    }
  return best;
}

// ---- Coverage: Attack, Stun and Support, and the partners some Agents can't do without ----
// A strong Agent of yours: picked in this rotation's endgame teams, on plenty of
// team lists, or recent (within about a year of versions). Potential isn't
// counted: it costs extra to unlock, so an older Agent with it still needs
// investment (Grace, for one). Meta alone only sees one Deadly Assault and Shiyu rotation,
// so it missed Agents like Ye Shunguang or Aria in weeks they aren't picked.
const vnum = (v) =>
  String(v ?? '0')
    .split('.')
    .reduce((n, x, i) => n + Number(x) / 100 ** i, 0);
const NEWEST = Math.max(...AGENTS.filter((a) => !a.upcoming && a.version).map((a) => vnum(a.version)));
export const isStrongAgent = (m) => {
  const st = strengthOf(m);
  return (st.meta ?? 0) >= 0.25 || st.versatility >= 0.35 || vnum(m.version) >= NEWEST - 1;
};
// Stun, and Support with Defense (both back a damage dealer up).
const BACKUP_GROUP = { stun: ['stun'], support: ['support', 'defense'], defense: ['support', 'defense'] };
const BACKUP_NAME = { stun: 'Stun', support: 'Support', defense: 'Support' };
const teamsOf = (id) => BUILDS[id]?.teams ?? UPCOMING[id]?.teams?.map((t) => t.members) ?? [];

/**
 * For a Stun, Support or Defense Agent: which of your S-Rank damage dealers they
 * join a recommended team with (either side's lists), and how well that kind
 * of backup is covered already.
 */
export function backupCoverage(id, owned) {
  const a = AGENT_BY_ID[id];
  const group = BACKUP_GROUP[a?.specialty];
  if (!group || !owned?.size) return null;
  const mine = [...owned].map((x) => AGENT_BY_ID[x]).filter(Boolean);
  // Your S-Rank damage dealers, strongest first.
  const carries = mine
    .filter((m) => m.rank === 'S' && LEAD_SPECIALTIES.has(m.specialty))
    .sort((x, y) => isStrongAgent(y) - isStrongAgent(x));
  const joins = carries.filter(
    (c) => teamsOf(c.id).some((t) => t.includes(id)) || teamsOf(id).some((t) => t.includes(c.id)),
  );
  const same = mine.filter((m) => m.rank === 'S' && group.includes(m.specialty));
  return { carries, joins, same, strongSame: same.filter(isStrongAgent), name: BACKUP_NAME[a.specialty] };
}

// Agents whose kit leans on certain partners: without them, the value is held at a ceiling.
const PARTNERS = {
  'remielle-dan': {
    cap: 54,
    check: (o) => {
      const anomaly = [...o]
        .map((x) => AGENT_BY_ID[x])
        .filter((m) => m && m.specialty === 'anomaly' && m.id !== 'remielle-dan');
      const miss = [];
      if (!o.has('velina-airgid')) miss.push('Velina');
      if (anomaly.length < 2) miss.push(`${2 - anomaly.length} more Anomaly Agent${anomaly.length ? '' : 's'}`);
      return miss.length
        ? `Her bonus needs an all-Anomaly squad, and her teams lean on Velina: you’re missing ${miss.join(' and ')}.`
        : null;
    },
  },
  'phoenix-reffaella': {
    cap: 69,
    check: (o) =>
      o.has('velina-airgid') || o.has('remielle-dan')
        ? null
        : 'At her best next to Velina or Remielle, and you have neither.',
  },
  'ye-shunguang': {
    cap: 69,
    check: (o) =>
      o.has('sunna') || o.has('zhao') ? null : 'Her best teams are built round Sunna or Zhao, and you have neither.',
  },
  'soldier-0-anby': {
    cap: 64,
    check: (o) =>
      o.has('trigger') || o.has('pulchra-fellini')
        ? null
        : 'Leans on Aftershock teammates (Trigger in every top team, Pulchra at a pinch), and you have neither.',
  },
};

// How a pull value reads (Worth pulling): five steps, each with its own colour.
export const TIERS = [
  { id: 'top', min: 85, label: 'Highly recommended' },
  { id: 'rec', min: 70, label: 'Recommended' },
  { id: 'consider', min: 55, label: 'Worth considering' },
  { id: 'optional', min: 45, label: 'Optional' },
  { id: 'save', min: -Infinity, label: 'Save for another' },
];
// The tier for a value.
export const tierOf = (value) => TIERS.find((t) => value >= t.min);

/**
 * How much a banner is worth pulling on for you: { value 0–100, verdict, why }
 * for an Agent on a banner now or announced, else null. Weighs how well they
 * fit your Agents, how strong they are in the current endgame (meta), how many
 * teams they fit (versatility), how rare their banners are, whether they lead
 * a team, their Synergy with your Agents, whether they fill a role you lack (or one few Agents have), Void
 * Hunters, how well a Stun or Support Agent backs up your damage dealers,
 * partners some Agents can't do without (a ceiling until you have them),
 * and whether you could get them another way. verdict: 'pull' (70+), 'maybe' (45–69) or 'skip'.
 */
export function pullValue(e, owned = null, { style = 'wide' } = {}) {
  const st = e.avail?.state;
  if (st !== 'now' && st !== 'soon') return null;
  if (e.acquisition === 'free' || owned?.has(e.agent.id)) return copyValue(e, owned, { style });
  const fitN = 1 - Math.exp(-(e.fit + 0.3 * e.near.length) / 3.5);
  const teamsN = Math.min(1, e.teams.length / 5);
  // Debuts and first reruns come round less often than Agents who've had a few.
  const scarcity = e.avail.runs <= 1 ? 0.85 : e.avail.runs === 2 ? 0.65 : 0.45;
  // Meta: how often they're in the best teams for the current endgame (neutral before release).
  const meta = e.strength.meta ?? 0.5;
  const vers = e.strength.versatility;
  // Role: Agents who lead a team (on-field damage) shape whole teams; supports
  // lean on how many teams they fit, already counted above.
  const lead = LEAD_SPECIALTIES.has(e.agent.specialty);
  // Synergy: how well your Agents work with their kit (e.g. Remielle wants an
  // all-Anomaly squad for her bonus). Neutral when we don't know your Agents.
  const syn = owned?.size >= 2 ? bestSynergyWith(e.agent.id, owned) : null;
  const synN = syn ? Math.max(0, Math.min(1, (syn.score - 50) / 45)) : 0.5;
  // Each factor's share of the value (max points add up to 100), kept for the breakdown.
  const factor = (label, max, n) => ({ label, max, points: Math.round(max * n) });
  const parts = [
    factor('Fit with your Agents', 32, fitN),
    factor('Teams it completes', 10, teamsN),
    factor('Synergy with your Agents', 12, synN),
    factor(
      e.strength.meta == null
        ? e.agent.upcoming
          ? 'Current endgame (not out yet)'
          : 'Current endgame (not in this rotation)'
        : e.strength.estimated
          ? 'Current endgame (estimated)'
          : 'Current endgame (meta)',
      14,
      meta,
    ),
    factor('Versatility', 10, vers),
    factor(lead ? 'Role: leads a team' : 'Role: supports a team', 12, lead ? 0.8 : 0.5),
    factor('Banner rarity', 10, scarcity),
  ];
  let value = parts.reduce((n, x) => n + x.points, 0);
  const sameRole = AGENTS.filter((x) => !x.upcoming && x.specialty === e.agent.specialty);
  const roleName = SPECIALTIES.find((x) => x.id === e.agent.specialty)?.name ?? e.agent.specialty;
  // Filling a role you don't have yet, especially one few Agents have.
  const roleGap = owned && ![...owned].some((id) => AGENT_BY_ID[id]?.specialty === e.agent.specialty);
  const why = [];
  const highlights = [];
  if (!e.teams.length && !e.listedBy.length) why.push('Doesn’t complete a team with your Agents yet.');
  else if (e.teams.length)
    why.push(`Completes ${e.teams.length} recommended team${e.teams.length > 1 ? 's' : ''} with your Agents.`);
  else why.push('On your Agents’ best-team lists, but completes no team yet.');
  if (e.near.length) {
    // Who those teams still need, and how they're had: not only reruns.
    const missing = [
      ...new Set(
        e.near.flatMap((t) =>
          t.members.filter(
            (m) => m !== e.agent.id && !owned?.has(m) && !(AGENT_BY_ID[m] && acquisition(AGENT_BY_ID[m]) === 'free'),
          ),
        ),
      ),
    ];
    const named = missing.slice(0, 3).map((m) => `${shortName(AGENT_BY_ID[m])} (${howToGet(m)})`);
    why.push(
      `${e.near.length} more team${e.near.length > 1 ? 's are' : ' is'} one Agent short: ${named.join(', ')}${
        missing.length > 3 ? ` and ${missing.length - 3} more` : ''
      }.`,
    );
  }
  if (e.strength.meta == null)
    why.push(
      e.agent.upcoming
        ? 'Not out yet, so no endgame results to go on.'
        : 'Not in this rotation’s suggested endgame teams, so no endgame results to go on.',
    );
  else if (e.strength.estimated)
    why.push(
      meta >= 0.7
        ? 'Their recommended teams score with the best for the current endgame.'
        : meta < 0.3
          ? 'Their recommended teams score below the best for the current endgame (this rotation).'
          : 'Their recommended teams score fairly well for the current endgame.',
    );
  else if (meta >= 0.7) why.push('Strong in the current Deadly Assault and Shiyu Defense.');
  else if (meta < 0.2) why.push('Rarely in the best teams for the current endgame.');
  if (vers >= 0.6) why.push('Fits many teams.');
  else if (e.strength.isNew && e.strength.meta != null) why.push('New, so few teams list them yet.');
  else if (vers < 0.2) why.push('Fits only a few teams.');
  if (syn?.ids.length) {
    const pair = syn.ids.map((x) => shortName(AGENT_BY_ID[x])).join(' and ');
    if (!syn.known) why.push(`Best Synergy ${syn.score}, with ${pair} (their Additional Ability isn’t known yet).`);
    else if (syn.on)
      why.push(`Your Agents switch on their Additional Ability (best with ${pair}, Synergy ${syn.score}).`);
    else
      why.push(`None of your Agents switch on their Additional Ability yet (best Synergy ${syn.score}, with ${pair}).`);
  }
  if (e.agent.voidHunter) {
    value += 10;
    parts.push({ label: 'Void Hunter', bonus: 10 });
    why.push('A Void Hunter: they tend to stay strong for a long while.');
    highlights.push('a Void Hunter');
  }
  // Weapons: an easy-to-get W-Engine that does the job keeps the pull cheaper.
  const wn = weaponNeed(e.agent.id);
  if (wn?.needsLimited) {
    value -= 5;
    parts.push({ label: 'Leans on a limited W-Engine', bonus: -5 });
    why.push(`Leans on a limited W-Engine (${wn.best.name}): no easy stand-in in their top picks.`);
    highlights.push('needs their limited W-Engine');
  } else if (wn && wn.bestCost !== 'limited') {
    value += 3;
    parts.push({ label: 'Best W-Engine is easy to get', bonus: 3 });
    why.push(`Their best W-Engine (${wn.best.name}) is ${COST_NAME[wn.bestCost]}.`);
  } else if (wn?.alt) {
    why.push(`${wn.best.name} is best, and ${wn.alt.name} (${COST_NAME[wn.altCost]}) does the job.`);
  }
  // Endgame: Deadly Assault and Shiyu each need their own squads (no Agent twice
  // per mode), so an Agent who lets you field another squad, or a better one, counts.
  if (owned?.size) {
    const g = endgameGain(e.agent.id, owned);
    if (g?.squads > 0) {
      const b = Math.min(12, g.squads * 6);
      value += b;
      parts.push({ label: `${g.squads} more endgame squad${g.squads > 1 ? 's' : ''}`, bonus: b });
      why.push(
        `Lets you field ${g.squads} more squad${g.squads > 1 ? 's' : ''} in Deadly Assault and Shiyu without repeating Agents.`,
      );
    } else if (g && g.gain >= 0.03) {
      const b = Math.min(10, Math.round(g.gain * 60));
      value += b;
      parts.push({ label: 'Stronger endgame plan', bonus: b });
      why.push(
        `Makes your best Deadly Assault and Shiyu squads (no repeats) about ${Math.round(g.gain * 100)}% stronger.`,
      );
    }
  }
  const attr = baseAttribute(e.agent.attribute);
  const attrName = ATTRIBUTE_BY_ID[attr]?.name ?? attr;
  let overlapped = false;
  // Overlap: their specialty is already covered by strong Agents of yours, and
  // one of yours covers their attribute in that specialty too (Alice next to
  // Aria and Phoenix, with Piper on Physical Anomaly at a pinch).
  if (lead && owned) {
    const mine = [...owned].map((x) => AGENT_BY_ID[x]).filter((m) => m && m.specialty === e.agent.specialty);
    const strongSame = mine.filter((m) => m.rank === 'S' && isStrongAgent(m));
    // Cover in their attribute: a strong S-Rank, or an A-Rank (cheap to build up, fine at a pinch).
    const sameAttr = mine.filter((m) => baseAttribute(m.attribute) === attr && (m.rank === 'A' || isStrongAgent(m)));
    if (strongSame.length >= 2 && sameAttr.length) {
      overlapped = true;
      value -= 10;
      parts.push({ label: 'Overlaps with your Agents', bonus: -10 });
      why.push(
        `Overlaps with your team: ${roleName} is covered by ${strongSame.slice(0, 2).map(shortName).join(' and ')}, and ${sameAttr
          .slice(0, 2)
          .map(shortName)
          .join(
            ' and ',
          )} cover${sameAttr.length > 1 ? '' : 's'} ${attrName} ${roleName}${sameAttr.every((m) => m.rank === 'A') ? ' at a pinch' : ''}.`,
      );
      highlights.push(`overlaps with ${strongSame.slice(0, 2).map(shortName).join(' and ')}`);
    }
  }
  // Attribute gap: a damage dealer of an attribute where none of yours is strong
  // (high meta or versatility), e.g. Kafka for an account with only Yanagi and Grace on Electric.
  if (lead && owned && !overlapped) {
    const same = [...owned]
      .map((x) => AGENT_BY_ID[x])
      .filter((m) => m && m.rank === 'S' && LEAD_SPECIALTIES.has(m.specialty) && baseAttribute(m.attribute) === attr);
    const strong = same.filter(isStrongAgent);
    if (!strong.length) {
      // Content of that attribute (weakness bosses, Shiyu sides) is hard without one.
      value += 10;
      parts.push({
        label: `Strong ${attrName} damage dealer you lack`,
        bonus: 10,
        gap: `a strong ${attrName} damage dealer you lack`,
      });
      highlights.push(`a strong ${attrName} damage dealer you lack`);
      why.push(
        same.length
          ? `Gives you a strong ${attrName} damage dealer: yours (${same.map(shortName).join(', ')}) rate lower in the current endgame and team lists.`
          : `Gives you a ${attrName} damage dealer: you don’t have an S-Rank one yet.`,
      );
    }
  }
  if (roleGap) {
    value += 8;
    parts.push({ label: `Fills a role you lack (${roleName})`, bonus: 8, gap: `your first ${roleName}` });
    why.push(`Fills a role you don’t have yet (${roleName}).`);
    highlights.push(`your first ${roleName}`);
  }
  // Stun and Support: worth more when they back up the damage dealers you have.
  const cov = backupCoverage(e.agent.id, owned);
  if (cov?.carries.length) {
    if (cov.joins.length) {
      const b = Math.min(8, cov.joins.length * 4);
      value += b;
      parts.push({ label: `Backs up ${cov.joins.length} of your damage dealers`, bonus: b });
      why.push(`In recommended teams with your ${cov.joins.slice(0, 3).map(shortName).join(', ')}.`);
    } else {
      value -= 6;
      parts.push({ label: 'Not in your damage dealers’ teams', bonus: -6 });
      why.push(
        `Not in a recommended team with any of your S-Rank damage dealers (${cov.carries.slice(0, 3).map(shortName).join(', ')}).`,
      );
      highlights.push('doesn’t back up your damage dealers');
    }
    if (!roleGap && cov.same.length && !cov.strongSame.length && cov.joins.length) {
      value += 6;
      parts.push({ label: `Strong ${cov.name} you lack`, bonus: 6, gap: `a strong ${cov.name} Agent you lack` });
      why.push(
        `Your ${cov.name} Agents (${cov.same.slice(0, 3).map(shortName).join(', ')}) rate lower in the current endgame and team lists.`,
      );
      highlights.push(`a strong ${cov.name} Agent you lack`);
    }
  }
  if (sameRole.length <= 3) {
    value += 5;
    parts.push({ label: `Rare role (${sameRole.length} ${roleName} Agents)`, bonus: 5 });
    why.push(`One of only ${sameRole.length} ${roleName} Agents so far.`);
  }
  if (style === 'deep') {
    value -= 5;
    parts.push({ label: 'You prefer deepening Agents you have', bonus: -5 });
  }
  if (e.inReach) {
    const cut = Math.round(value * 0.2);
    parts.push({ label: 'Can be had without pulling', bonus: -cut });
    value -= cut;
    why.push(
      CUSTOM_SEARCH.has(e.agent.id)
        ? 'You can also pick them after a lost 50/50.'
        : e.offers.some((o) => o.state === 'now')
          ? 'Also one of the choices in a running event.'
          : 'Also in the Collectible Exchange.',
    );
  }
  if (e.avail.runs >= 3) why.push('They’ve had several reruns, so another is likely.');
  // Partners they can't do without: held at a ceiling until you have them.
  const pn = owned?.size && PARTNERS[e.agent.id];
  const missingPartners = pn ? pn.check(owned) : null;
  if (missingPartners) {
    why.unshift(missingPartners);
    highlights.unshift('missing key partners');
    if (value > pn.cap) {
      parts.push({ label: 'Missing key partners (value capped)', bonus: pn.cap - Math.round(value) });
      value = pn.cap;
    }
  }
  value = Math.round(Math.max(0, Math.min(100, value)));
  const needs = partnerNeeds(e.agent.id, owned);
  const verdict = value >= 70 ? 'pull' : value >= 45 ? 'maybe' : 'skip';
  // One line for the panel; the rest opens on request.
  const teamBit = e.teams.length
    ? `completes ${e.teams.length} team${e.teams.length > 1 ? 's' : ''} with your Agents`
    : 'no full team with your Agents yet';
  // Short sentences, each starting with a capital.
  const summary = [teamBit, ...highlights]
    .slice(0, 3)
    .map((x) => `${x.replace(/^./, (c) => c.toUpperCase())}.`)
    .join(' ');
  return { value, verdict, tier: tierOf(value), why, parts, needs, summary };
}

/**
 * Pull value for another copy of an Agent you have (or can claim free). Most
 * players aim for M0W1 (the Agent and their signature W-Engine), then M2 only
 * for Agents likely to stay useful a long time, so the next target is W1, then
 * M2, and past M2 it's usually a save. Mindscape and W-Engine come from Your
 * account (lib/account.js), not My builds.
 */
export function copyValue(e, owned, { style = 'wide' } = {}) {
  const id = e.agent.id;
  // From Your account only (not My builds, which can follow someone else's build).
  const build = copiesOf(id);
  const free = e.acquisition === 'free' && !owned?.has(id);
  const m = Math.min(6, build?.mindscape ?? 0);
  const sig = W_ENGINES.find((w) => w.signatureOf === id);
  const hasSig = Boolean(sig && build?.wEngine === sig.id);
  // W-Engine Phase of their signature (W1 to W5), W0 with a stand-in.
  const phase = hasSig ? Math.max(1, Math.min(5, build?.refinement ?? 1)) : 0;
  const tag = `M${m}W${phase}`;
  // M6W5 is the most there is: every Mindscape and the signature at Phase 5.
  if (m >= 6 && !free && (!sig || phase >= 5))
    return {
      value: null,
      verdict: 'owned',
      tier: null,
      label: `Maxed out (${sig ? 'M6W5' : 'M6'})`,
      classicLabel: `Maxed out (${sig ? 'M6W5' : 'M6'})`,
      summary: `You have ${sig ? 'M6W5' : 'M6'}: every Mindscape${sig ? ' and W-Engine Phase' : ''} is on, so there’s nothing more to pull for here.`,
      why: [`Every Mindscape${sig ? ' and W-Engine Phase' : ''} is on. That’s the most an Agent can have.`],
      parts: [],
      copy: true,
    };
  const meta = e.strength.meta ?? 0.5;
  const vers = e.strength.versatility;
  const scarcity = e.avail.runs <= 1 ? 0.85 : e.avail.runs === 2 ? 0.65 : 0.45;
  const lead = LEAD_SPECIALTIES.has(e.agent.specialty);
  // Likely to stay useful a long time: a Void Hunter, strong now, fitting many teams, or a new damage dealer.
  const longTerm = Boolean(e.agent.voidHunter || meta >= 0.6 || vers >= 0.6 || (e.strength.isNew && lead));
  const longWhy = e.agent.voidHunter
    ? 'a Void Hunter'
    : meta >= 0.6
      ? 'strong in the current endgame'
      : vers >= 0.6
        ? 'in many teams'
        : 'a new damage dealer';
  const factor = (label, max, n) => ({ label, max, points: Math.round(max * n) });
  const have = free
    ? 'Free to claim (M0).'
    : `You have ${tag}${build ? '' : ' (update Your account above, or set their copies, for a better read)'}.`;
  let target;
  let step;
  let note;
  if (m >= 6) {
    // Every Mindscape is on: only their W-Engine's Phases are left, on its own banner.
    target = `W${phase + 1}`;
    step = style === 'deep' ? 0.5 : 0.1;
    note = hasSig
      ? `Every Mindscape is on. More copies of ${sig.name} raise its Phase, up to W5, from the W-Engine banner.`
      : `Every Mindscape is on. Their W-Engine (${sig.name}) is the one thing left, from the W-Engine banner.`;
  } else if (sig && !hasSig && engineCost(sig.id) === 'limited' && m < 2) {
    target = 'W1';
    // How much the signature adds over an easy stand-in moves this up or down.
    const worth = signatureWorth(id);
    const gapK = worth ? Math.max(0.5, Math.min(1.15, 0.55 + worth.gap / 40)) : 1;
    step = Math.min(1, (lead ? 0.9 : 0.65) * (style === 'deep' ? 1.1 : 1) * gapK);
    note = `Most players aim for M0W1 first: their W-Engine (${sig.name}) usually adds more than M1.${worth ? ` ${worth.text}` : ''}`;
  } else if (m < 2) {
    target = 'M2';
    step = (style === 'deep' ? (longTerm ? 1 : 0.55) : longTerm ? 0.85 : 0.2) * (m === 1 ? 1 : 0.9);
    note =
      (m === 0
        ? 'M2 is the usual next goal, two copies away. M1 alone is a smaller step. '
        : 'One more copy reaches M2, the usual stopping point. ') +
      (longTerm
        ? `Worth it if you’ll use them a long time, and they look set to stay useful (${longWhy}).`
        : style === 'deep'
          ? 'They may not stay at the top for long, but if they’re a favourite, more copies make them stronger.'
          : 'They may not stay at the top for long, so M0W1 covers most of their value.');
  } else {
    target = style === 'deep' && m < 6 ? (m < 4 ? 'M4' : 'M6') : `M${m + 1}`;
    step = style === 'deep' ? (longTerm ? 0.75 : 0.45) : 0.15;
    note =
      style === 'deep'
        ? `Going deep: ${target} is the next big step for an Agent you’ll keep using.`
        : 'Most players stop at M2. Going further is for favourites.';
  }
  const parts = [
    factor(`What ${target} adds (typical)`, 40, step),
    factor(e.strength.estimated ? 'Current endgame (estimated)' : 'Current endgame (meta)', 20, meta),
    factor('Versatility', 15, vers),
    factor(longTerm ? 'Likely to stay useful' : 'May not stay at the top', 15, longTerm ? 1 : 0.25),
    factor('Banner rarity', 10, scarcity),
  ];
  const value = Math.round(
    Math.min(
      100,
      parts.reduce((n, x) => n + x.points, 0),
    ),
  );
  const verdict = value >= 70 ? 'pull' : value >= 45 ? 'maybe' : 'skip';
  const label = free
    ? 'Claim it free'
    : tierOf(value).id === 'save'
      ? 'Save for another'
      : `${tierOf(value).label} for ${target}`;
  return {
    value,
    target,
    classicLabel: free
      ? 'Claim it free'
      : verdict === 'pull'
        ? `Pull for ${target}`
        : verdict === 'maybe'
          ? `${target}: your call`
          : 'Save for another',
    verdict: free ? 'claim' : verdict,
    tier: free ? null : tierOf(value),
    label,
    summary: free
      ? `Free to claim. For more: ${verdict === 'pull' ? `pulling for ${target} is worth it` : verdict === 'maybe' ? `${target} is worth considering` : 'better to save for another Agent'}.`
      : verdict === 'skip'
        ? `You have ${tag}: better to save for another Agent.`
        : `You have ${tag}: ${target} is the next goal.`,
    why: [have, note],
    parts,
    copy: true,
  };
}

/**
 * For an Agent marked Wanted: how to make the most of them at M0 and how far
 * copies are worth going. { entry, pull, engines: [{ kind, id, check }],
 * mine: { mindscape, wEngine, check } | null, gauge: [{ m, gain, mark }],
 * longTerm, stop } — gauge gain: what each Mindscape typically adds (0–1);
 * mark: 'start' (M0W1, where most stop), 'goal' (M2 for long-term Agents),
 * 'fan' (past that, for favourites). stop: the suggested stopping point.
 */
export function wantedGuide(id, owned, opts = {}) {
  const a = AGENT_BY_ID[id];
  if (!a) return null;
  const entry = scoreAgent(a, owned, opts);
  if (!entry) return null;
  const pull = entry.avail?.state === 'now' || entry.avail?.state === 'soon' ? pullValue(entry, owned, opts) : null;
  const meta = entry.strength.meta ?? 0.5;
  const vers = entry.strength.versatility;
  const lead = LEAD_SPECIALTIES.has(a.specialty);
  const longTerm = Boolean(a.voidHunter || meta >= 0.6 || vers >= 0.6 || (entry.strength.isNew && lead));
  const have = owned?.has(id) ? copiesOf(id) : null;
  const gauge = NEXT_MINDSCAPE.map((gain, m) => ({
    m,
    gain: m === 0 ? 1 : gain,
    mark: m === 0 ? 'start' : m <= 2 ? (longTerm ? 'goal' : 'fan') : 'fan',
  }));
  return {
    entry,
    pull,
    owned: Boolean(owned?.has(id)),
    engines: engineChoices(id),
    worth: signatureWorth(id),
    mine: have?.wEngine ? { ...have, check: checkEngine(id, have.wEngine, have.refinement ?? 1) } : have,
    gauge,
    longTerm,
    stop: longTerm ? 'M2' : 'M0W1',
  };
}

// After a pull value changes: its verdict, tier and labels again.
function relabel(pull) {
  const { value, target } = pull;
  const verdict = value >= 70 ? 'pull' : value >= 45 ? 'maybe' : 'skip';
  const tier = tierOf(value);
  const have = pull.summary.match(/^You have ([^:]+):/)?.[1];
  return {
    ...pull,
    verdict,
    tier,
    label: tier.id === 'save' ? 'Save for another' : `${tier.label} for ${target}`,
    classicLabel:
      verdict === 'pull' ? `Pull for ${target}` : verdict === 'maybe' ? `${target}: your call` : 'Save for another',
    summary: have
      ? verdict === 'skip'
        ? `You have ${have}: better to save for another Agent.`
        : `You have ${have}: ${target} is the next goal.`
      : pull.summary,
  };
}

/**
 * The banners running now and announced, judged for your account: [{ entry,
 * pull, wait }], best first. wait: a better-valued Agent announced after this
 * one, worth saving for.
 */
export function bannerVerdicts(owned, opts = {}) {
  const rows = [];
  for (const a of AGENTS) {
    const st = availability(a.id).state;
    if (st !== 'now' && st !== 'soon') continue;
    const e = scoreAgent(a, owned, opts);
    if (!e) continue;
    rows.push({ entry: e, pull: pullValue(e, owned, opts) });
  }
  for (const r of rows) {
    if (r.entry.avail.state !== 'now' || r.pull?.value == null) continue;
    const better = rows.find(
      (x) => x.entry.avail.state === 'soon' && x.pull?.value != null && x.pull.value >= r.pull.value + 10,
    );
    if (better) r.wait = better.entry;
  }
  // More copies of an Agent you have weigh less while another banner fills a
  // gap in your account (say Kafka when your Electric is weak): a new Agent
  // usually opens more content than M2 does.
  const gaps = rows.filter((x) => !x.pull?.copy && x.pull?.parts?.some((p) => p.gap) && (x.pull.value ?? 0) >= 45);
  for (const r of rows) {
    if (!r.pull?.copy || r.pull.value == null || r.pull.verdict === 'claim' || !gaps.length) continue;
    const g = gaps.reduce((a, b) => (b.pull.value > a.pull.value ? b : a));
    const what = g.pull.parts.find((p) => p.gap).gap;
    const cut = opts.style === 'deep' ? 6 : 12;
    const name = g.entry.agent.name.split(' ')[0];
    r.pull = relabel({
      ...r.pull,
      value: Math.max(0, r.pull.value - cut),
      parts: [...r.pull.parts, { label: `${name}’s banner fills a gap (${what})`, bonus: -cut }],
      why: [...r.pull.why, `${name} would give you ${what}, which usually opens more content than another copy.`],
    });
  }
  const rank = (r) => (r.pull?.value ?? -1) + (r.entry.avail.state === 'now' ? 0.5 : 0);
  return rows.sort((x, y) => rank(y) - rank(x));
}
