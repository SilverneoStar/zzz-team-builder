// W-Engine check (Worth pulling): how a W-Engine suits an Agent, next to their
// best one. Uses the recommended list (best first, data/builds.js), the
// W-Engines' stats (base ATK and advanced stat at Lv 60) and their passives
// (lib/wPassive.js). A rough guide, not a damage calculation.
import { BUILDS } from '../data/builds.js';
import { UPCOMING } from '../data/upcoming.js';
import { AGENT_BY_ID, W_ENGINE_BY_ID, baseAttribute } from '../data/game.js';
import { engineOptions } from './alternatives.js';
import { wPassiveBuffs } from './wPassive.js';

// How close each place in the recommended list usually is to the best, roughly.
const BY_PLACE = [100, 88, 80, 72, 66, 60];

const listOf = (agentId) => (BUILDS[agentId]?.wEngines ?? UPCOMING[agentId]?.engines ?? []).filter((id) => W_ENGINE_BY_ID[id]);

/** The stats the Agent wants: their Disc 4–6 main stats and substat priorities (builds, or the trial build for new Agents). */
function wantedStats(agentId) {
  const b = BUILDS[agentId] ?? UPCOMING[agentId]?.trial ?? {};
  const main = b.main ?? {};
  // Disc 4–6 main stats plus the substat priority line.
  const words = [...(Array.isArray(main) ? main : Object.values(main)), b.substats ?? ''].join(' > ');
  return ['CRIT Rate', 'CRIT DMG', 'ATK', 'Anomaly Proficiency', 'Anomaly Mastery', 'PEN Ratio', 'Impact', 'Energy Regen', 'HP', 'DEF', 'Sheer Force'].filter(
    (st) => words.includes(st) || (st === 'PEN Ratio' && /\bPEN\b/.test(words)),
  );
}

const statOf = (w) => w?.advanced?.stat ?? null;
const maxNum = (x) => Number(String(x ?? '').replace('%', '')) || 0;

/** A one-line summary of a W-Engine's passive, from its parsed buffs (top two). */
export function passiveSummary(w, phase = 1) {
  const buffs = wPassiveBuffs(w, phase).filter((b) => b.value);
  if (!buffs.length) return w?.passive?.name ?? '';
  return buffs
    .slice(0, 2)
    .map((b) => `${b.stat} +${b.value}${/%|Ratio|Rate|DMG/.test(b.stat) && !/flat/i.test(b.stat) ? '%' : ''}${b.squad ? ' (squad)' : ''}`)
    .join(', ');
}

/**
 * How `wEngineId` suits `agentId`: { engine, best, place, pct, label, notes:
 * [text], fits } — pct: roughly how close to their best (100 = their best).
 * Null when either is unknown.
 */
export function checkEngine(agentId, wEngineId, refinement = 1) {
  const agent = AGENT_BY_ID[agentId];
  const w = W_ENGINE_BY_ID[wEngineId];
  if (!agent || !w) return null;
  const list = listOf(agentId);
  const best = W_ENGINE_BY_ID[list[0]] ?? null;
  const place = list.indexOf(wEngineId);
  const fitsSpecialty = w.specialty === agent.specialty;
  const fitsAttr = !w.attributes || w.attributes.includes(agent.attribute) || w.attributes.includes(baseAttribute(agent.attribute));
  let pct;
  if (place >= 0) pct = BY_PLACE[Math.min(place, BY_PLACE.length - 1)];
  else if (fitsSpecialty && fitsAttr) pct = w.rank === 'S' ? 60 : 50;
  else if (fitsSpecialty) pct = 40;
  else pct = 25;
  // Higher Refinement closes part of the gap (passives grow about 15% per Phase).
  if (place !== 0) pct = Math.min(99, Math.round(pct + (Math.max(1, refinement) - 1) * 2.5));
  const notes = [];
  if (place === 0) notes.push('Their best W-Engine.');
  else if (place > 0) notes.push(`No. ${place + 1} in their recommended W-Engines${best ? ` (best: ${best.name})` : ''}.`);
  else notes.push(`Not in their recommended W-Engines${best ? `; best: ${best.name}` : ''}.`);
  if (!fitsSpecialty) notes.push(`Made for ${w.specialty} Agents, so its passive may not work for them.`);
  else if (!fitsAttr) notes.push('Its passive favours another attribute.');
  const want = wantedStats(agentId);
  const sub = statOf(w);
  if (sub) {
    const good = want.includes(sub);
    notes.push(`Sub stat ${sub} ${w.advanced.max}: ${good ? 'one they want' : 'not one of their main stats'}.`);
  }
  if (best && place !== 0) {
    const atk = (w.base?.max ?? 0) - (best.base?.max ?? 0);
    if (Math.abs(atk) >= 20) notes.push(`Base ATK ${w.base.max} (${atk > 0 ? '+' : ''}${atk} next to ${best.name}).`);
    const bs = statOf(best);
    if (bs && bs !== sub) notes.push(`${best.name} gives ${bs} ${best.advanced.max} instead.`);
  }
  const p = passiveSummary(w, refinement);
  if (p) notes.push(`Passive at full stacks: ${p}${refinement > 1 ? ` (Phase ${refinement})` : ''}.`);
  const label = pct >= 95 ? 'Best' : pct >= 80 ? 'Great' : pct >= 65 ? 'Good' : pct >= 45 ? 'Works' : 'Poor fit';
  return { engine: w, best, place, pct, label, notes, fits: fitsSpecialty && fitsAttr };
}

/** Their W-Engine picks with a check each: signature, similar, standard, A-Rank (lib/alternatives.js). */
export function engineChoices(agentId) {
  return engineOptions(agentId)
    .map((o) => ({ ...o, check: checkEngine(agentId, o.id) }))
    .filter((o) => o.check);
}
