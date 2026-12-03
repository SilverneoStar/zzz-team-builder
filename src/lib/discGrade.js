// A letter grade for one Drive Disc on one Agent, so it's clear whether the
// disc is worth keeping on that build:
//   substats  every roll (a substat, plus each upgrade) on a stat the build
//             favours counts, more for higher priorities; measured against the
//             best this disc could have (the top four favoured stats, every
//             upgrade on the best one).
//   main stat slots 4–6: a main stat the build doesn't recommend halves it.
//   set       a set the build doesn't list costs 15%.
// S 80%+ · A 65%+ · B 50%+ · C 35%+ · D below.
import { AGENT_BY_ID } from '../data/game.js';
import { gearBuildOf, subPriorityOf } from './builds.js';
import { mainStatOf, maxUpgrades } from './discs.js';
import { MAIN_PATTERNS, slot5Close } from './synergy.js';
import { mainSwapOk } from './mainSwap.js';

// Weight of a roll by its place in the substat priority (first, second, …).
const WEIGHT = [1, 0.75, 0.55, 0.4, 0.3];
const weightOf = (tier) => (tier == null ? 0 : WEIGHT[tier] ?? 0.25);

export const GRADES = [
  ['S', 0.8],
  ['A', 0.65],
  ['B', 0.5],
  ['C', 0.35],
  ['D', 0],
];

/** { grade, pct, notes } for the disc in `slot` (1–6), or null when it has no substats yet or the Agent has no build. */
export function gradeDisc(agentId, slot, disc, have) {
  // Substats are most of the grade: none entered, nothing to grade yet.
  if (!(disc?.subs ?? []).length) return null;
  // Upcoming Agents' builds live in upcoming.js, so read the line from either.
  const b = gearBuildOf(agentId);
  const fav = subPriorityOf(b?.substats);
  if (!fav.size || !b) return null;
  const own = mainStatOf(slot, disc);
  const notes = [];

  // Substats against the best this disc could roll.
  const best = [...fav].filter(([st]) => st !== own).sort((x, y) => x[1] - y[1]);
  const ideal = best.slice(0, 4).reduce((n, [, t]) => n + weightOf(t), 0) + maxUpgrades(disc) * weightOf(best[0]?.[1]);
  const got = (disc.subs ?? []).reduce((n, x) => n + weightOf(fav.get(x.stat)) * (1 + (x.up ?? 0)), 0);
  let pct = ideal ? got / ideal : 0;
  const off = (disc.subs ?? []).filter((x) => !fav.has(x.stat)).map((x) => x.stat);
  if (off.length) notes.push(`${off.join(', ')} ${off.length > 1 ? 'aren’t' : 'isn’t'} used by this build`);

  // Main stat on slots 4–6.
  const rec = b.main?.[slot];
  if (slot >= 4 && disc.main && rec && MAIN_PATTERNS[disc.main]) {
    const a = AGENT_BY_ID[agentId];
    const ok = MAIN_PATTERNS[disc.main].test(rec) || (slot === 5 && slot5Close(a, disc.main, rec)) || (have && mainSwapOk(agentId, slot, disc.main, have));
    if (!ok) {
      pct *= 0.5;
      notes.push(`main stat isn’t recommended (${rec})`);
    }
  }

  // Set.
  const sets = [...(b.fourPiece ?? []), ...(b.twoPiece ?? [])];
  if (disc.set && sets.length && !sets.includes(disc.set)) {
    pct *= 0.85;
    notes.push('set isn’t in the build');
  }

  pct = Math.max(0, Math.min(1, pct));
  const grade = GRADES.find(([, min]) => pct >= min)[0];
  return { grade, pct, notes };
}
