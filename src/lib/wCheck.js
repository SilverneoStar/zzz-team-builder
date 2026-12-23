// W-Engine check (Worth pulling): how a W-Engine suits an Agent, next to their
// best one. Uses the recommended list (best first, data/builds.js), the
// W-Engines' stats (base ATK and advanced stat at Lv 60) and their passives
// (lib/wPassive.js). A rough guide, not a damage calculation.
import { BUILDS } from '../data/builds.js';
import { UPCOMING } from '../data/upcoming.js';
import { AGENT_BY_ID, W_ENGINE_BY_ID, baseAttribute } from '../data/game.js';
import { engineOptions } from './alternatives.js';
import { phaseGrowth, wPassiveBuffs } from './wPassive.js';

// Specialties that deal the team's damage.
const LEAD = new Set(['attack', 'anomaly', 'rupture', 'armorer']);

// How close each place in the recommended list usually is to the best, roughly.
const BY_PLACE = [100, 88, 80, 72, 66, 60];

const listOf = (agentId) =>
  (BUILDS[agentId]?.wEngines ?? UPCOMING[agentId]?.engines ?? []).filter((id) => W_ENGINE_BY_ID[id]);

/** The stats the Agent wants: their Disc 4–6 main stats and substat priorities (builds, or the trial build for new Agents). */
function wantedStats(agentId) {
  const b = BUILDS[agentId] ?? UPCOMING[agentId]?.trial ?? {};
  const main = b.main ?? {};
  // Disc 4–6 main stats plus the substat priority line.
  const words = [...(Array.isArray(main) ? main : Object.values(main)), b.substats ?? ''].join(' > ');
  return [
    'CRIT Rate',
    'CRIT DMG',
    'ATK',
    'Anomaly Proficiency',
    'Anomaly Mastery',
    'PEN Ratio',
    'Impact',
    'Energy Regen',
    'HP',
    'DEF',
    'Sheer Force',
  ].filter((st) => words.includes(st) || (st === 'PEN Ratio' && /\bPEN\b/.test(words)));
}

const statOf = (w) => w?.advanced?.stat ?? null;

/** A one-line summary of a W-Engine's passive, from its parsed buffs (top two). */
export function passiveSummary(w, phase = 1) {
  const buffs = wPassiveBuffs(w, phase).filter((b) => b.value);
  if (!buffs.length) return w?.passive?.name ?? '';
  return buffs
    .slice(0, 2)
    .map(
      (b) =>
        `${b.stat} +${b.value}${/%|Ratio|Rate|DMG/.test(b.stat) && !/flat/i.test(b.stat) ? '%' : ''}${b.squad ? ' (squad)' : ''}`,
    )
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
  const fitsAttr =
    !w.attributes || w.attributes.includes(agent.attribute) || w.attributes.includes(baseAttribute(agent.attribute));
  let pct;
  if (place >= 0) pct = BY_PLACE[Math.min(place, BY_PLACE.length - 1)];
  else if (fitsSpecialty && fitsAttr) pct = w.rank === 'S' ? 60 : 50;
  else if (fitsSpecialty) pct = 40;
  else pct = 25;
  // Damage dealers lean harder on their best W-Engine than supports do, so a
  // stand-in sits further behind for them and closes less of it per Phase.
  const lead = LEAD.has(agent.specialty);
  if (place !== 0 && lead) pct = Math.round(pct * 0.92);
  // Higher Phases close part of the gap, more for W-Engines whose passive doubles by Phase 5.
  const grow = (phaseGrowth(w) - 1) / 0.6;
  if (place !== 0)
    pct = Math.min(lead ? 95 : 99, Math.round(pct + (Math.max(1, refinement) - 1) * (lead ? 1.5 : 2.5) * grow));
  const notes = [];
  if (place === 0) notes.push('Their best W-Engine.');
  else if (place > 0)
    notes.push(`No. ${place + 1} in their recommended W-Engines${best ? ` (best: ${best.name})` : ''}.`);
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

/**
 * What their signature W-Engine is worth over the best easier stand-in
 * (standard, A-Rank or event): { sig, alt, gap, verdict, text } — gap: rough
 * points between them; verdict 'pull' (a big step), 'maybe' or 'skip' (the
 * stand-in does nearly as well). Null when they have no limited signature.
 */
export function signatureWorth(agentId) {
  const choices = engineChoices(agentId);
  const sig = choices.find((o) => o.kind === 'signature');
  if (!sig || sig.check.engine.rank !== 'S') return null;
  // Standard and A-Rank stand-ins are easy to merge, so they're judged at W5
  // (a W5 Weeping Cradle is easier to get than a limited W1).
  const alts = choices
    .filter((o) => o.kind === 'standard' || o.kind === 'a-rank')
    .map((o) => ({ ...o, w5: checkEngine(agentId, o.id, 5) }))
    .sort((x, y) => y.w5.pct - x.w5.pct);
  const alt = alts[0];
  if (!alt)
    return {
      sig: sig.check.engine,
      alt: null,
      gap: 30,
      verdict: 'pull',
      text: `${sig.check.engine.name} has no easy stand-in in their picks.`,
    };
  const gap = sig.check.pct - alt.w5.pct;
  const verdict = gap >= 15 ? 'pull' : gap >= 6 ? 'maybe' : 'skip';
  const kindName = alt.kind === 'a-rank' ? 'A-Rank' : 'standard';
  const altName = `${alt.check.engine.name} at W5 (${kindName}, ≈${alt.w5.pct}%)`;
  const text =
    verdict === 'pull'
      ? `${sig.check.engine.name} at W1 is a big step over ${altName}: worth pulling if you’ll main them.`
      : verdict === 'maybe'
        ? `${sig.check.engine.name} at W1 is a step over ${altName}: worth considering.`
        : `${altName} does nearly as well as ${sig.check.engine.name} at W1, and is far easier to get: you can skip it.`;
  return { sig: sig.check.engine, alt: alt.check.engine, gap, verdict, text };
}

/**
 * How many Phases (merged copies, P1–P5) of a W-Engine are worth getting:
 * { stop, steps: [{ p, text }], text } — how much a Phase adds differs per
 * W-Engine (data/enginePhases.js: P5 is 1.3 to 2 times P1). A limited signature: P1 for most players. An
 * A-Rank: P5, as its copies are easy to come by. A standard S-Rank: P1, more
 * as copies come from the Stable Channel or the shop.
 */
export function enginePhases(wEngineId, kind) {
  const w = W_ENGINE_BY_ID[wEngineId];
  if (!w) return null;
  const at = (ph) => passiveSummary(w, ph);
  const steps = [1, 2, 3, 4, 5].map((ph) => ({ p: ph, text: at(ph) }));
  const aRank = w.rank !== 'S';
  const stop = aRank ? 'P5' : 'P1';
  const text = aRank
    ? `An A-Rank: copies come easily, so merge it up to P5 (${at(5) || 'its passive'} at P5).`
    : kind === 'standard'
      ? `P1 does the job. More Phases come as you get copies from the Stable Channel or the shop (${at(1)} at P1, ${at(5)} at P5).`
      : `Most players stop at P1: each extra Phase adds about ${Math.round((phaseGrowth(w) - 1) * 25)}% of the passive (${at(1)} at P1, ${at(5)} at P5), and every Phase is another limited copy.`;
  return { stop, steps, text };
}
