// A slot 4–6 main stat that isn't in the recommended build can still be the
// right pick: when the recommendation is there to reach a capped stat's goal
// (CRIT Rate, Energy Regen, Impact, PEN Ratio, Anomaly Proficiency / Mastery)
// and the build already reaches that goal without it, a main stat the Agent
// also uses (from its other slots or substat priority) is the better choice.
import { BUILDS } from '../data/builds.js';
import { goalsOf } from './statGoals.js';

const USES = {
  'HP%': /\bHP\b/,
  'ATK%': /\bATK\b/,
  'DEF%': /\bDEF\b/,
  'CRIT Rate': /CRIT Rate/,
  'CRIT DMG': /CRIT DMG/,
  'Anomaly Proficiency': /Anomaly Proficiency/,
  'Anomaly Mastery': /Anomaly Mastery/,
  'PEN Ratio': /\bPEN\b/,
  'Attribute DMG': /\b(Physical|Fire|Ice|Electric|Ether|Wind|Attribute) DMG/,
  Impact: /Impact/,
  'Energy Regen': /Energy Regen/,
};
const CAPPED = {
  'CRIT Rate': /CRIT Rate/,
  'Energy Regen': /Energy Regen/,
  Impact: /Impact/,
  'PEN Ratio': /\bPEN\b/,
  'Anomaly Proficiency': /Anomaly Proficiency/,
  'Anomaly Mastery': /Anomaly Mastery/,
};

/**
 * The goals that make main stat `m` fine on `slot` ([{ stat, value, pct }]), or
 * null when it isn't. `have(stat)` gives the build's number for a stat.
 */
export function mainSwapOk(agentId, slot, m, have) {
  const b = BUILDS[agentId];
  const rec = b?.main[slot];
  if (!rec || !USES[m]) return null;
  const text = [b.main[4], b.main[5], b.main[6], b.substats].join(' ');
  if (!USES[m].test(text)) return null;
  const capped = Object.keys(CAPPED).filter((st) => CAPPED[st].test(rec));
  if (!capped.length) return null;
  // Every non-capped option in the recommendation must be a different stat
  // than m (else it would already match) — so only the capped ones decide.
  const goals = goalsOf(agentId);
  const covered = [];
  for (const st of capped) {
    const g = goals.find((x) => x.stat === st);
    if (!g) return null;
    const h = have(st);
    if (!Number.isFinite(h) || h < g.value * 0.95) return null;
    covered.push(g);
  }
  return covered;
}
