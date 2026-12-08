// Cortado's checks (as on the NTE builder): plain facts about a team, beside the
// Synergy score. Only things that are missing or don't work in game: an empty
// slot or gear, a W-Engine of another specialty, a 4-piece effect the wearer
// can't switch on, squad buffs that don't stack. No judging of which team is best.
import { AGENT_BY_ID, BANGBOO_BY_ID, DRIVE_DISC_BY_ID, SPECIALTY_BY_ID, W_ENGINE_BY_ID } from '../data/game.js';
import { SET_FIT } from '../data/discFit.js';

const list = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const short = (a) => a.name.split(' ')[0];

/** Counts per set on a loadout's discs. */
function setCounts(lo) {
  const n = {};
  for (const d of lo?.discs ?? []) if (d?.set) n[d.set] = (n[d.set] ?? 0) + 1;
  return n;
}

/** What one Agent's gear is missing: short phrases. */
function missing(lo) {
  if (!lo) return ['a W-Engine', 'Drive Discs'];
  const out = [];
  if (!lo.wEngine) out.push('a W-Engine');
  const discs = (lo.discs ?? []).filter((d) => d?.set);
  if (!discs.length) out.push('Drive Discs');
  else if (discs.length < 6) out.push(`${6 - discs.length} Drive Disc${6 - discs.length > 1 ? 's' : ''}`);
  const noMain = [4, 5, 6].filter((s) => lo.discs?.[s - 1]?.set && !lo.discs[s - 1].main);
  if (noMain.length) out.push(`the main stat on slot${noMain.length > 1 ? 's' : ''} ${list(noMain.map(String))}`);
  return out;
}

/**
 * Checks for a team: [{ tone: 'ok' | 'warn' | 'bad' | 'tip', text }].
 * members: ids (null for an empty slot); loadouts: id → loadout.
 */
export function teamChecks(members, bangboo, loadouts = {}) {
  const team = members.filter(Boolean).map((id) => AGENT_BY_ID[id]).filter(Boolean);
  if (!team.length) return [];
  const out = [];
  const empty = members.length - team.length;
  if (empty) out.push({ tone: 'warn', text: `${empty} slot${empty > 1 ? 's are' : ' is'} still empty.` });
  if (!bangboo || !BANGBOO_BY_ID[bangboo]) out.push({ tone: 'tip', text: 'No Bangboo yet: one adds damage or support on top.' });

  const squadBuffs = {};
  for (const a of team) {
    const lo = loadouts[a.id];
    const gaps = missing(lo);
    if (gaps.length) out.push({ tone: 'warn', text: `${short(a)} is missing ${list(gaps)}.` });
    const w = W_ENGINE_BY_ID[lo?.wEngine];
    if (w && w.specialty !== a.specialty)
      out.push({
        tone: 'bad',
        text: `${w.name} is a ${SPECIALTY_BY_ID[w.specialty]?.name} W-Engine: its effect won’t work on ${short(a)} (${SPECIALTY_BY_ID[a.specialty]?.name}).`,
      });
    for (const [set, n] of Object.entries(setCounts(lo))) {
      const fit = SET_FIT[set];
      const name = DRIVE_DISC_BY_ID[set]?.name ?? set;
      if (n >= 4 && fit?.needs && fit.needs !== a.specialty)
        out.push({
          tone: 'bad',
          text: `${name}’s 4-piece needs a ${SPECIALTY_BY_ID[fit.needs]?.name} wearer: on ${short(a)} only its 2-piece works.`,
        });
      if (n === 3 || n === 5)
        out.push({ tone: 'tip', text: `${short(a)} has ${n} ${name} discs: the ${n === 3 ? 'third' : 'fifth'} adds nothing over ${n - 1}.` });
      if (n >= 4 && fit?.four?.includes('team') && (!fit.needs || fit.needs === a.specialty)) (squadBuffs[set] ??= []).push(short(a));
    }
  }
  // The same squad buff twice: passives of the same name don't stack.
  for (const [set, who] of Object.entries(squadBuffs)) {
    if (who.length > 1)
      out.push({
        tone: 'bad',
        text: `${list(who)} both wear 4-piece ${DRIVE_DISC_BY_ID[set]?.name}: its squad buff doesn’t stack, so only one counts.`,
      });
  }
  const engines = {};
  for (const a of team) {
    const w = loadouts[a.id]?.wEngine;
    if (w) (engines[w] ??= []).push(short(a));
  }
  for (const [w, who] of Object.entries(engines)) {
    if (who.length > 1)
      out.push({ tone: 'tip', text: `${list(who)} both use ${W_ENGINE_BY_ID[w]?.name}: squad effects of the same name don’t stack.` });
  }
  if (!out.some((x) => x.tone === 'warn' || x.tone === 'bad'))
    out.unshift({ tone: 'ok', text: 'Everyone’s geared up: nothing missing or clashing.' });
  return out;
}

export const issueCount = (checks) => checks.filter((x) => x.tone === 'warn' || x.tone === 'bad').length;
