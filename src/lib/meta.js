// How strong and flexible each Agent is, for pull values (Worth pulling):
//   meta: how often they're in the site's best teams for the current Deadly
//     Assault bosses and Shiyu Defense rooms (lib/endgame.js), 0–1.
//   versatility: how many recommended teams (all Agents' lists) they're in,
//     and how many Agents list them as a best teammate, 0–1.
// Agents whose kit is out but who aren't in the team lists yet get an estimate
// from their recommended teams; ones not out at all stay neutral (null).
import { BUILDS } from '../data/builds.js';
import { DEADLY_ASSAULT, SHIYU_DEFENSE } from '../data/endgame.js';
import { AGENTS } from '../data/game.js';
import { UPCOMING } from '../data/upcoming.js';
import { PASSIVES } from '../data/passives.js';
import { bestBuff, scoreTeam, suggestTeams } from './endgame.js';

let metaCache = null;
const estCache = new Map();

// Every endgame target this rotation, with the buffs it's played with.
function targets() {
  const out = [];
  for (const b of DEADLY_ASSAULT.bosses ?? []) {
    const buff = bestBuff(b, DEADLY_ASSAULT.buffs ?? []);
    out.push([b, buff ? [buff] : []]);
  }
  for (const st of SHIYU_DEFENSE.stages ?? [])
    for (const side of st.sides ?? []) out.push([side, [...(st.buffs ?? []), ...(side.buffs ?? [])]]);
  return out;
}

/**
 * For an Agent whose kit is out but who isn't in the site's team lists yet
 * (playable in 3.4 content before their banner, say): how their recommended
 * teams score against this rotation next to the best teams, 0–1.
 */
function estimateMeta(id) {
  if (estCache.has(id)) return estCache.get(id);
  const mine = (UPCOMING[id]?.teams ?? []).map((t) => t.members);
  let sum = 0;
  let n = 0;
  for (const [target, buffs] of targets()) {
    const best =
      suggestTeams(target, buffs, 5).find((t) => !t.reasons?.includes('Recommended pick')) ??
      suggestTeams(target, buffs, 1)[0];
    const top = best ? (scoreTeam(best.ids, target, buffs)?.score ?? 0) : 0;
    const hers = Math.max(0, ...mine.map((ids) => scoreTeam(ids, target, buffs)?.score ?? 0));
    if (top > 0) {
      sum += Math.max(0, Math.min(1, (hers / top - 0.7) / 0.3));
      n += 1;
    }
  }
  const v = mine.length && n ? sum / n : null;
  estCache.set(id, v);
  return v;
}
let versCache = null;

function normalise(counts) {
  const vals = [...counts.values()].sort((a, b) => a - b);
  // Scale to the 90th percentile so one outlier doesn't flatten everyone else.
  const top = vals[Math.floor(vals.length * 0.9)] || 1;
  return new Map([...counts].map(([k, v]) => [k, Math.min(1, v / top)]));
}

// How often each Agent appears in recommended teams.
export function metaScores() {
  if (metaCache) return metaCache;
  const n = new Map();
  const add = (teams) =>
    teams.forEach((t, i) => t.ids.forEach((id) => n.set(id, (n.get(id) ?? 0) + (i === 0 ? 1.5 : 1))));
  for (const b of DEADLY_ASSAULT.bosses ?? []) {
    const buff = bestBuff(b, DEADLY_ASSAULT.buffs ?? []);
    add(suggestTeams(b, buff ? [buff] : [], 5));
  }
  for (const st of SHIYU_DEFENSE.stages ?? [])
    for (const side of st.sides ?? []) add(suggestTeams(side, [...(st.buffs ?? []), ...(side.buffs ?? [])], 5));
  metaCache = normalise(n);
  return metaCache;
}

// How many different teams each Agent fits.
export function versatilityScores() {
  if (versCache) return versCache;
  const lists = [
    ...Object.entries(BUILDS).map(([id, b]) => [id, b.teams]),
    ...Object.entries(UPCOMING).map(([id, u]) => [id, (u.teams ?? []).map((t) => t.members)]),
  ];
  const teams = new Map();
  const listedBy = new Map();
  for (const [owner, ts] of lists)
    for (const t of ts ?? []) {
      const members = t.includes(owner) ? t : [owner, ...t];
      teams.set(members.slice().sort().join('|'), members);
      for (const m of members) if (m !== owner) listedBy.set(m, new Set([...(listedBy.get(m) ?? []), owner]));
    }
  const n = new Map(AGENTS.map((a) => [a.id, 0]));
  for (const members of teams.values()) for (const m of members) n.set(m, (n.get(m) ?? 0) + 1);
  for (const [m, s] of listedBy) n.set(m, (n.get(m) ?? 0) + s.size * 1.5);
  versCache = normalise(n);
  return versCache;
}

const vnum = (v) => v.split('.').reduce((n, x, i) => n + Number(x) / 100 ** i, 0);
// The newest version with released Agents: their teams are still being worked out.
const NEWEST = Math.max(...AGENTS.filter((a) => !a.upcoming && a.version).map((a) => vnum(a.version)));

/** { meta: 0–1 or null, versatility: 0–1, isNew, estimated } for an Agent. */
export function strengthOf(agent) {
  // Out but not in the team lists yet (or playable before their banner): estimate from their teams.
  const kitOut = PASSIVES[agent.id] && !PASSIVES[agent.id].beta;
  const listed = metaScores().get(agent.id);
  const meta = listed != null ? listed : kitOut ? estimateMeta(agent.id) : agent.upcoming ? null : 0;
  const isNew = Boolean(agent.upcoming || (agent.version && vnum(agent.version) >= NEWEST));
  const vers = versatilityScores().get(agent.id) ?? 0;
  // New Agents are on few lists yet, so don't count that against them.
  const estimated = listed == null && kitOut && meta != null;
  // An estimate for a new Agent leans on few teams too, so it doesn't go below the middle-low either.
  return {
    meta: estimated && isNew ? Math.max(meta, 0.4) : meta,
    versatility: isNew ? Math.max(vers, 0.4) : vers,
    isNew,
    estimated,
  };
}
