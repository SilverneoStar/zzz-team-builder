// Teams for the Guide card in four tiers, by how hard the teammates are to get:
//   Premium  the Agent with limited S-Ranks only (the guides' first such team)
//   Solid    a limited S-Rank with a standard S-Rank (two of these)
//   F2P      standard S-Ranks and/or A-Ranks only, no limited ones
// Standard S-Ranks come from the permanent channel (a lost 50/50); A-Ranks
// are easy to get. Taken from the Agent's listed teams first; when the list
// has none for a tier, a listed team has teammates swapped for ones of the
// same specialty, preferring someone who turns on the Agent's Additional
// Ability and shares an attribute.
import { AGENTS, AGENT_BY_ID, acquisition, baseAttribute } from '../data/game.js';
import { passiveStatus } from './analyze.js';

const kind = (id) => acquisition(AGENT_BY_ID[id] ?? {});
const mates = (team, self) => team.filter((id) => id !== self);
const isLimited = (id) => kind(id) === 'limited';
const isStandard = (id) => kind(id) === 'standard';
const isEasy = (id) => ['standard', 'a-rank', 'free'].includes(kind(id));

const TIER = {
  premium: (m) => m.length > 0 && m.every(isLimited),
  solid: (m) => m.some(isLimited) && m.some(isStandard),
  f2p: (m) => m.length > 0 && m.every(isEasy),
};

/** The best stand-in for `team[i]` among `pool` (same specialty). */
function bestFor(team, i, self, accept) {
  const me = AGENT_BY_ID[self];
  const m = AGENT_BY_ID[team[i]];
  let best = null;
  let bestScore = -1;
  for (const c of AGENTS) {
    if (c.upcoming || c.beta || c.specialty !== m.specialty || team.includes(c.id) || !accept(c.id)) continue;
    const trial = team.map((x, j) => (j === i ? c.id : x));
    const st = passiveStatus(trial).byId;
    let s = 0;
    if (st[self]?.active) s += 4;
    if (st[c.id]?.active) s += 2;
    if (baseAttribute(c.attribute) === baseAttribute(m.attribute)) s += 2;
    if (baseAttribute(c.attribute) === baseAttribute(me.attribute)) s += 1;
    if (isStandard(c.id)) s += 1;
    if (s > bestScore) {
      bestScore = s;
      best = c.id;
    }
  }
  return best;
}

/** Solid from a team: one limited teammate swapped for a standard S-Rank. */
function toSolid(team, self) {
  const out = [...team];
  if (mates(out, self).some(isStandard)) return out;
  // Two limited teammates: the second becomes a standard S-Rank. One limited
  // and an easy one: the easy one does, so a limited S-Rank stays.
  const lim = out.map((id, i) => (id !== self && isLimited(id) ? i : -1)).filter((i) => i >= 0);
  const swapAt = lim.length >= 2 ? lim[lim.length - 1] : out.findIndex((id) => id !== self && !isLimited(id));
  if (swapAt < 0) return out;
  const c = bestFor(out, swapAt, self, isStandard);
  if (c) out[swapAt] = c;
  return out;
}

/** F2P from a team: every limited teammate swapped for a standard S-Rank or an A-Rank. */
function toF2P(team, self) {
  const out = [...team];
  out.forEach((id, i) => {
    if (id === self || isEasy(id)) return;
    const c = bestFor(out, i, self, isEasy);
    if (c) out[i] = c;
  });
  return out;
}

const LABEL = {
  premium: 'Premium · limited S-Ranks',
  solid: 'Solid · limited + standard S',
  f2p: 'F2P · standard S / A-Ranks',
};

/** [{ tier, label, team }] for the Guide card, up to four. `pinned` ([{ tier, team }]) sets them by hand. */
export function teamTiers(self, teams, pinned) {
  if (pinned?.length) return pinned.slice(0, 4).map((p) => ({ tier: p.tier, label: LABEL[p.tier], team: p.team }));
  if (!teams?.length) return [];
  const key = (t) => [...t].sort().join();
  const used = new Set();
  const out = [];
  // A team only counts when the Agent's own Additional Ability is on in it
  // (a shared attribute or faction alone doesn't turn most of them on).
  const on = (team) => {
    const st = passiveStatus(team).byId[self];
    return !st?.known || st.active;
  };
  const add = (tier, label, team) => {
    if (!team || used.has(key(team)) || !TIER[tier](mates(team, self)) || !on(team)) return false;
    used.add(key(team));
    out.push({ tier, label, team });
    return true;
  };
  for (const [tier, label, n, make] of [
    ['premium', 'Premium · limited S-Ranks', 1, null],
    ['solid', 'Solid · limited + standard S', 2, toSolid],
    ['f2p', 'F2P · standard S / A-Ranks', 1, toF2P],
  ]) {
    let got = 0;
    for (const t of teams) if (got < n && add(tier, label, t)) got += 1;
    if (make) for (const t of teams) if (got < n && add(tier, label, make(t, self))) got += 1;
  }
  // No limited teammates anywhere (a budget-only list): its first team leads.
  const lead = teams.find((t) => on(t) && !used.has(key(t)));
  if (!out.some((t) => t.tier === 'premium') && lead) out.unshift({ tier: 'premium', label: 'Premium', team: lead });
  return out.slice(0, 4);
}
