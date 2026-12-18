// "Your account" (Worth pulling): the copies and W-Engines the player really
// has, per Agent, kept apart from My builds so following someone else's build
// there doesn't change the pull advice. Filled from the player's own showcase
// (their UID, read through Enka.Network) or by hand. In this browser only.
//   { uid, name, updatedAt, agents: { [agentId]: { mindscape, wEngine, refinement, level, from } } }
//   from: 'uid' (their showcase) or 'manual'.
import { AGENT_BY_ID } from '../data/game.js';

const KEY = 'zzz-team-builder:account';

// Read the saved account.
export function loadAccount() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (v && typeof v === 'object' && v.agents && typeof v.agents === 'object') return v;
  } catch {
    /* fall through */
  }
  return { uid: '', name: '', updatedAt: 0, agents: {} };
}

// Save the account.
export function saveAccount(acc) {
  try {
    localStorage.setItem(KEY, JSON.stringify(acc));
    return true;
  } catch {
    return false;
  }
}

/** What the account says about one Agent, or null when it doesn't know. */
export function copiesOf(id, acc = loadAccount()) {
  return acc.agents[id] ?? null;
}

/** Sets an Agent's copies by hand: patch { mindscape?, wEngine?, refinement? }; null clears them. */
export function setCopies(acc, id, patch) {
  const agents = { ...acc.agents };
  if (patch == null) delete agents[id];
  else agents[id] = { mindscape: 0, wEngine: null, refinement: 1, ...agents[id], ...patch, from: 'manual' };
  return { ...acc, agents };
}

/**
 * Merges a showcase (lib/enka.js fetchShowcase) into the account: each Agent in
 * it gets their Mindscape, W-Engine, Refinement and level. Agents not in the
 * showcase keep what they had. Returns { acc, read: [agentId], unknown }.
 */
export function mergeShowcase(acc, uid, showcase) {
  const agents = { ...acc.agents };
  const read = [];
  let unknown = 0;
  for (const a of showcase.agents ?? []) {
    if (!a.agentId || !AGENT_BY_ID[a.agentId]) {
      unknown += 1;
      continue;
    }
    agents[a.agentId] = {
      mindscape: a.loadout?.mindscape ?? 0,
      wEngine: a.loadout?.wEngine ?? null,
      refinement: a.loadout?.refinement ?? 1,
      level: a.level ?? null,
      from: 'uid',
    };
    read.push(a.agentId);
  }
  return { acc: { ...acc, uid, name: showcase.nickname ?? acc.name, updatedAt: Date.now(), agents }, read, unknown };
}
