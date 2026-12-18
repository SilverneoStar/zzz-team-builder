// A letter grade for one Drive Disc on one Agent, so it's clear whether the
// disc is worth keeping on that build (calibrated against zfae's disc grades,
// Dec 2026):
//   substats  every roll (a substat, plus each upgrade) on a stat the build
//             favours counts, more for higher priorities; a flat stat whose %
//             version is favoured (ATK for ATK %) counts 0.4× as much. Measured
//             against a realistic great disc: the top four favoured stats, with
//             the upgrades split over the top two.
//   main stat slots 4–6: worth 30% of the grade when the build recommends it
//             (the substats make up the other 70%); slots 1–3 are substats only.
//   set       a set the build doesn't list costs 15%.
// S 80%+ · A 65%+ · B 50%+ · C 35%+ · D below.
import { AGENT_BY_ID } from '../data/game.js';
import { gearBuildOf, subPriorityOf } from './builds.js';
import { mainStatOf, maxUpgrades } from './discs.js';
import { MAIN_PATTERNS, slot5Close } from './synergy.js';
import { mainSwapOk } from './mainSwap.js';

// Weight of a roll by its place in the substat priority (first, second, …).
const WEIGHT = [1, 0.75, 0.55, 0.4, 0.3];
const weightOf = (tier) => (tier == null ? 0 : (WEIGHT[tier] ?? 0.25));
// Flat stats count a little when their % version is favoured.
const FLAT_OF = { ATK: 'ATK%', HP: 'HP%', DEF: 'DEF%' };
const FLAT_SHARE = 0.4;

export const GRADES = [
  ['S', 0.8],
  ['A', 0.65],
  ['B', 0.5],
  ['C', 0.35],
  ['D', 0],
];

/** How much one roll of `stat` is worth to this build (0–1). */
function rollWeight(fav, stat) {
  if (fav.has(stat)) return weightOf(fav.get(stat));
  const pct = FLAT_OF[stat];
  return pct && fav.has(pct) ? FLAT_SHARE * weightOf(fav.get(pct)) : 0;
}

/** { grade, pct, notes, off, wrongMain, offSet } for the disc in `slot` (1–6), or null when it has no substats yet or the Agent has no build. */
export function gradeDisc(agentId, slot, disc, have) {
  // Substats are most of the grade: none entered, nothing to grade yet.
  if (!(disc?.subs ?? []).length) return null;
  // Upcoming Agents' builds live in upcoming.js, so read the line from either.
  const b = gearBuildOf(agentId);
  const fav = subPriorityOf(b?.substats);
  if (!fav.size || !b) return null;
  const own = mainStatOf(slot, disc);
  const notes = [];

  // Substats against a realistic great disc.
  const best = [...fav]
    .filter(([st]) => st !== own)
    .map(([, t]) => weightOf(t))
    .sort((x, y) => y - x);
  const top2 = ((best[0] ?? 0) + (best[1] ?? best[0] ?? 0)) / 2;
  const ideal = best.slice(0, 4).reduce((n, w) => n + w, 0) + maxUpgrades(disc) * top2;
  const got = (disc.subs ?? []).reduce((n, x) => n + rollWeight(fav, x.stat) * (1 + (x.up ?? 0)), 0);
  const subPct = ideal ? Math.min(1, got / ideal) : 0;
  const off = (disc.subs ?? []).filter((x) => !rollWeight(fav, x.stat)).map((x) => x.stat);
  if (off.length) notes.push(`${off.join(', ')} ${off.length > 1 ? 'aren’t' : 'isn’t'} used by this build`);

  // Main stat on slots 4–6: 30% of the grade when it's the right one.
  let pct = subPct;
  const rec = b.main?.[slot];
  if (slot >= 4 && disc.main && rec && MAIN_PATTERNS[disc.main]) {
    const a = AGENT_BY_ID[agentId];
    const ok =
      MAIN_PATTERNS[disc.main].test(rec) ||
      (slot === 5 && slot5Close(a, disc.main, rec)) ||
      (have && mainSwapOk(agentId, slot, disc.main, have));
    pct = 0.3 * (ok ? 1 : 0) + 0.7 * subPct;
    if (!ok) notes.push(`main stat isn’t recommended (${rec})`);
  }

  // Set.
  const sets = [...(b.fourPiece ?? []), ...(b.twoPiece ?? [])];
  if (disc.set && sets.length && !sets.includes(disc.set)) {
    pct *= 0.85;
    notes.push('set isn’t in the build');
  }

  pct = Math.max(0, Math.min(1, pct));
  const grade = GRADES.find(([, min]) => pct >= min)[0];
  return {
    grade,
    pct,
    notes,
    off,
    wrongMain: notes.some((n) => n.startsWith('main stat')),
    offSet: notes.includes('set isn’t in the build'),
  };
}
