// Teams for the Guide card in four tiers: Premium (the guides' first team),
// two Solid ones whose teammates are standard S-Ranks or A-Ranks (the ones
// you get from losing a 50/50, or for free), and an F2P one with A-Ranks
// only. Taken from the Agent's listed teams first; when the list has none for
// a tier, the closest listed team has each harder-to-get teammate swapped for
// one of the same specialty, preferring someone who turns on the Agent's
// Additional Ability and shares an attribute.
import { AGENTS, AGENT_BY_ID, acquisition, baseAttribute } from '../data/game.js';
import { passiveStatus } from './analyze.js';

const OK = {
  solid: new Set(['standard', 'a-rank', 'free']),
  f2p: new Set(['a-rank', 'free']),
};

const fits = (team, self, tier) => team.every((id) => id === self || OK[tier].has(acquisition(AGENT_BY_ID[id] ?? {})));

function swapIn(team, self, tier) {
  const me = AGENT_BY_ID[self];
  const out = [...team];
  out.forEach((id, i) => {
    if (id === self) return;
    const m = AGENT_BY_ID[id];
    if (!m || OK[tier].has(acquisition(m))) return;
    const pool = AGENTS.filter(
      (c) => !c.upcoming && !c.beta && c.specialty === m.specialty && OK[tier].has(acquisition(c)) && !out.includes(c.id),
    );
    let best = null;
    let bestScore = -1;
    for (const c of pool) {
      const trial = out.map((x, j) => (j === i ? c.id : x));
      let s = 0;
      if (passiveStatus(trial).byId[self]?.active) s += 4;
      if (passiveStatus(trial).byId[c.id]?.active) s += 2;
      if (baseAttribute(c.attribute) === baseAttribute(m.attribute)) s += 2;
      if (baseAttribute(c.attribute) === baseAttribute(me.attribute)) s += 1;
      if (tier === 'solid' && acquisition(c) === 'standard') s += 3;
      if (s > bestScore) {
        bestScore = s;
        best = c.id;
      }
    }
    if (best) out[i] = best;
  });
  return out;
}

/** [{ tier: 'premium' | 'solid' | 'f2p', label, team, swapped }] for the Guide card, up to four. */
export function teamTiers(self, teams) {
  if (!teams?.length) return [];
  const key = (t) => [...t].sort().join();
  const used = new Set();
  const out = [];
  const add = (tier, label, team, swapped = false) => {
    if (!team || used.has(key(team))) return false;
    used.add(key(team));
    out.push({ tier, label, team, swapped });
    return true;
  };
  add('premium', 'Premium', teams[0]);
  for (const [tier, label, n] of [
    ['solid', 'Solid · standard S / A-Ranks', 2],
    ['f2p', 'F2P · A-Ranks', 1],
  ]) {
    let got = 0;
    for (const t of teams) if (got < n && fits(t, self, tier) && add(tier, label, t)) got += 1;
    for (const t of teams) {
      if (got >= n) break;
      const s = swapIn(t, self, tier);
      if (fits(s, self, tier) && add(tier, label, s, true)) got += 1;
    }
  }
  return out;
}
