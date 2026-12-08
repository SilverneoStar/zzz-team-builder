// Which Agents the player has recruited, kept in this browser only, and which
// missing ones would add the most to their account if they come back (rerun).
import { availability, availabilityWeight, offersFor } from './availability.js';
import { BUILDS } from '../data/builds.js';
import { AGENTS, AGENT_BY_ID, CUSTOM_SEARCH, NEW_PLAYER_PICKS, acquisition, shortName } from '../data/game.js';
import { UPCOMING } from '../data/upcoming.js';

const KEY = 'zzz-team-builder:owned';

export function loadOwned() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return Array.isArray(v) ? new Set(v) : null; // null: never set up
  } catch {
    return null;
  }
}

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
export function loadWanted() {
  try {
    const v = JSON.parse(localStorage.getItem(WANT_KEY) ?? '[]');
    return new Set(Array.isArray(v) ? v : []);
  } catch {
    return new Set();
  }
}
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
export function worthPulling(owned) {
  const out = [];
  for (const a of AGENTS) {
    if (owned.has(a.id)) continue;
    const done = TEAMS.filter((t) => t.members.includes(a.id) && t.members.every((m) => m === a.id || owned.has(m)));
    // Your Agents whose best teams include them (new Agents' teams are in UPCOMING until their builds are in).
    const bestOf = (id) => BUILDS[id]?.teams ?? UPCOMING[id]?.teams?.map((t) => t.members) ?? [];
    const listedBy = [...owned].filter((id) => bestOf(id).some((t) => t.includes(a.id)));
    if (a.upcoming && !UPCOMING[a.id]) continue;
    const partners = new Map();
    done.forEach((t) => t.members.forEach((m) => m !== a.id && partners.set(m, (partners.get(m) ?? 0) + 1)));
    // Better-ranked teams count more; being on your Agents' lists counts too.
    const fit = done.reduce((s, t) => s + 1 / (1 + t.rank * 0.5), 0) + listedBy.length * 0.6 + (a.rank === 'S' ? 0.3 : 0);
    if (!done.length && !listedBy.length) continue;
    const how = a.upcoming ? 'upcoming' : acquisition(a);
    const avail = how === 'limited' || how === 'upcoming' ? availability(a.id) : null;
    // Ones you can pick after a lost 50/50 stay in reach, so a long-gone banner doesn't count against them.
    const custom = how === 'limited' && CUSTOM_SEARCH.has(a.id);
    // A running selector event or the invitation exchange keeps them in reach too.
    const offers = offersFor(a.id);
    const inReach = custom || offers.some((o) => o.state === 'now' || o.state === 'any');
    const score =
      fit * (inReach ? Math.max(offers.some((o) => o.state === 'now') ? 1.15 : 1, availabilityWeight(avail)) : availabilityWeight(avail));
    out.push({
      agent: a,
      teams: done,
      partners: [...partners.entries()].sort((x, y) => y[1] - x[1]).map(([id]) => AGENT_BY_ID[id]),
      listedBy: listedBy.map((id) => AGENT_BY_ID[id]),
      how:
        avail?.state === 'now'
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
      avail,
      offers,
      score,
    });
  }
  return out.sort((x, y) => y.score - x.score);
}
