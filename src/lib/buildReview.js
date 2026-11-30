// Cortado's review of one Agent's build (My build): how well the slot 4–6
// main stats and the substats suit them. Main stats are checked against the
// recommended build; substats by the Active Modifier Count (rolls on stats the
// Agent favours) against the count a top build reaches for their specialty.
// Then points come off for each HoYoLAB stat goal the build falls short of,
// more the further short, so the review says which stat to work on.
import { AGENT_BY_ID, DRIVE_DISC_BY_ID } from '../data/game.js';
import { BUILDS } from '../data/builds.js';
import { activeStats, subPriority } from './builds.js';
import { activeRolls, discBonuses, totalRolls } from './discs.js';
import { ACTIVE_FULL, MAIN_PATTERNS, SYNERGY_RANKS, slot5Close } from './synergy.js';
import { fmt, goalsOf, loadMyStats, suggestions } from './statGoals.js';
import { estimateStats } from './statEstimate.js';
import { myExtrasOf } from './myBuilds.js';

// Stat goal penalty, kept gentle: within 5% of a goal counts as reached. Past
// that, points come off by how far short it is (20 for the whole goal missing),
// at most 8 for one goal and 20 in all.
const SLACK = 0.05;
const PER_GOAL = 20;
const GOAL_CAP = 8;
const TOTAL_CAP = 20;
// Going a little past a goal is fine; well past it (more than 15%) on a stat where
// extra does nothing, the rolls could have gone elsewhere: up to 4 points off.
// Damage stats (ATK, HP, CRIT DMG, Sheer Force…) never lose points for more.
const OVER_OK = 0.15;
const OVER_CAP = 4;
const CAPPED = new Set(['CRIT Rate', 'Energy Regen', 'Impact', 'PEN Ratio', 'Anomaly Proficiency', 'Anomaly Mastery']);
/**
 * The build's numbers against its stat goals: [{ stat, have, value, pct, points, tip }]
 * for the goals it misses. A number typed on the Build tab counts as is; otherwise
 * the estimate counts only once all six discs have their main stat and substats,
 * so a half-entered build isn't marked down for discs not entered yet.
 */
export function goalPenalties(agentId, loadout) {
  const goals = goalsOf(agentId);
  if (!goals.length) return [];
  const discs = loadout.discs ?? [];
  const complete = discs.length >= 6 && discs.slice(0, 6).every((d) => d?.set && (d.subs ?? []).length) && [4, 5, 6].every((n) => discs[n - 1]?.main);
  const typed = loadMyStats(agentId);
  let est = null;
  try {
    est = complete ? estimateStats(agentId, loadout, myExtrasOf(agentId).core) : null;
  } catch {
    est = null;
  }
  const have = {};
  for (const g of goals) {
    if (Number.isFinite(typed[g.stat])) have[g.stat] = typed[g.stat];
    else if (Number.isFinite(est?.[g.stat])) have[g.stat] = est[g.stat];
  }
  const tips = Object.fromEntries(suggestions(goals, have).map((t) => [t.stat, t.text]));
  const out = [];
  for (const g of goals) {
    const h = have[g.stat];
    if (!Number.isFinite(h)) continue;
    const short = (g.value - h) / g.value;
    const over = (h - g.value) / g.value;
    if (short > SLACK)
      out.push({ stat: g.stat, have: h, value: g.value, pct: g.pct, kind: 'short', points: Math.max(1, Math.min(GOAL_CAP, Math.round(short * PER_GOAL))), tip: tips[g.stat] });
    else if (CAPPED.has(g.stat) && over > OVER_OK)
      out.push({
        stat: g.stat, have: h, value: g.value, pct: g.pct, kind: 'over',
        points: Math.max(1, Math.min(OVER_CAP, Math.round((over - OVER_OK) * 10))),
        tip: `${fmt(h - g.value, g.pct)} past the goal: those rolls do more on other stats.`,
      });
  }
  return out
    .sort((x, y) => y.points - x.points);
}


/** Returns { score, rank, notes: [{ tone: 'good'|'warn'|'bad', text }], hasSubs } or null. */
export function reviewBuild(agentId, loadout) {
  const a = AGENT_BY_ID[agentId];
  const b = BUILDS[agentId];
  if (!a || !b || !loadout) return null;
  const discs = loadout.discs ?? [];
  const notes = [];

  // Main stats, slots 4–6.
  let mainOk = 0;
  let mainSet = 0;
  [4, 5, 6].forEach((slot) => {
    const m = discs[slot - 1]?.main;
    const rec = b.main[slot];
    if (!m || !rec) return;
    mainSet += 1;
    const ok = MAIN_PATTERNS[m]?.test(rec) ?? false;
    if (ok) mainOk += 1;
    else if (slot === 5 && slot5Close(a, m, rec)) {
      // Close enough: counts as right, with a word on when it's better or worse.
      mainOk += 1;
      notes.push({
        tone: 'good',
        text:
          m === 'PEN Ratio'
            ? `Slot 5: PEN Ratio is within a few % of ${rec}: better against high-DEF bosses, weaker next to DEF Shred (like Nicole).`
            : `Slot 5: ${m} is within a few % of ${rec} in most content.`,
      });
    } else notes.push({ tone: 'bad', text: `Slot ${slot}: ${m} doesn’t suit them. Go for ${rec}.` });
  });
  if (mainSet && mainOk === mainSet) notes.unshift({ tone: 'good', text: `Main stats on slots 4–6 all match the recommended build.` });
  if (mainSet < 3) notes.push({ tone: 'warn', text: `Set the main stat on ${3 - mainSet === 1 ? 'one more slot' : `${3 - mainSet} more slots`} (4–6) for a full review.` });

  // Set bonuses: a 4-piece set at all.
  const { four } = discBonuses(discs);
  if (!four && discs.some((d) => d.set)) notes.push({ tone: 'warn', text: 'No 4-piece set yet: most builds want one.' });
  else if (four && !b.fourPiece.includes(four))
    notes.push({ tone: 'warn', text: `${DRIVE_DISC_BY_ID[four]?.name} isn’t one of their recommended 4-piece sets.` });

  // Substats.
  const fav = activeStats(agentId);
  const rolls = discs.reduce((n, d) => n + totalRolls(d), 0);
  const active = discs.reduce((n, d) => n + activeRolls(d, fav), 0);
  const target = ACTIVE_FULL[a.specialty];
  const hasSubs = rolls > 0;
  let subScore = null;
  if (hasSubs) {
    const best = [...subPriority(agentId).entries()].filter(([, t]) => t === 0).map(([s]) => s);
    // Judge only the discs with substats entered, so a half-filled build isn't
    // marked down for discs not entered yet.
    const entered = discs.filter((d) => (d.subs ?? []).length).length;
    if (target) {
      const aim = Math.round((target * entered) / 6);
      subScore = Math.min(1, active / aim);
      notes.push({
        tone: active >= aim ? 'good' : active >= aim * 0.75 ? 'warn' : 'bad',
        text:
          entered < 6
            ? `Active modifiers: ${active} of ${rolls} rolls on stats they favour, on the ${entered} disc${entered > 1 ? 's' : ''} entered (aim for about ${aim}; ${target}+ across all six is a top build).`
            : `Active modifiers: ${active} of ${rolls} rolls on stats they favour. A top build is about ${target}+.`,
      });
    } else {
      subScore = rolls ? active / rolls : 0;
      notes.push({ tone: 'warn', text: `Active modifiers: ${active} of ${rolls}. For Supports this says less: buffs and Energy Regen matter more.` });
    }
    // Discs that wasted the most upgrades.
    const weak = discs
      .map((d, i) => ({ slot: i + 1, d, wasted: totalRolls(d) - activeRolls(d, fav) }))
      .filter((x) => x.wasted >= 4)
      .sort((x, y) => y.wasted - x.wasted);
    weak.slice(0, 2).forEach(({ slot, d, wasted }) => {
      const off = (d.subs ?? []).filter((x) => !fav.has(x.stat)).map((x) => `${x.stat}${x.up ? ` +${x.up}` : ''}`);
      notes.push({ tone: 'bad', text: `Slot ${slot}: ${wasted} of ${totalRolls(d)} rolls on ${off.join(', ')}. Worth replacing.` });
    });
    if (best.length && !discs.some((d) => (d.subs ?? []).some((x) => best.includes(x.stat))))
      notes.push({ tone: 'warn', text: `None of their top substats (${best.join(', ')}) yet.` });
  } else {
    notes.push({ tone: 'warn', text: 'Add substats to your discs (tap a disc slot) and Cortado will rate them too.' });
  }

  if (!mainSet && !hasSubs) return { score: null, rank: null, notes, hasSubs, penalties: [], penalty: 0 };
  const mainScore = mainSet ? mainOk / 3 : 0;
  const base = Math.round((hasSubs ? mainScore * 0.4 + subScore * 0.6 : mainScore) * 100);

  // Stat goals: points off for each one missed, biggest gap first, with what to do about it.
  const penalties = goalPenalties(agentId, loadout);
  const penalty = Math.min(TOTAL_CAP, penalties.reduce((n, p) => n + p.points, 0));
  const goalNotes = penalties.map((p) => ({
    tone: p.kind === 'short' && p.points >= 5 ? 'bad' : 'warn',
    points: p.points,
    text: `−${p.points} · ${p.stat} ${fmt(p.have, p.pct)} (goal ${fmt(p.value, p.pct)}) · ${p.tip ?? 'below the goal.'}`,
  }));
  const goalsKnown = goalsOf(agentId).length && (penalties.length || Object.keys(loadMyStats(agentId)).length || (loadout.discs ?? []).filter((d) => (d.subs ?? []).length).length >= 6);
  if (goalsKnown && !penalties.length) notes.unshift({ tone: 'good', text: 'Every stat goal reached (or within 5%): no points off.' });
  // Missed goals go first after the main stats: they're what to fix next.
  const firstSub = notes.findIndex((n) => /^Active modifiers/.test(n.text));
  notes.splice(firstSub < 0 ? notes.length : firstSub, 0, ...goalNotes);

  const score = Math.max(0, base - penalty);
  const rank = SYNERGY_RANKS.find((r) => score >= r.min).rank;
  return { score, rank, notes, hasSubs, base, penalty, penalties };
}
