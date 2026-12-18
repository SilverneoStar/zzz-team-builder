// What to do with each Drive Disc, in plain words, from its grade (lib/discGrade.js):
//   keep     A or S: a good disc for this build
//   fine     B: keep it until a better one drops
//   reroll   C or D with the right main stat: re-roll its substats
//   replace  a main stat the build doesn't use, or a D on a set it doesn't use
// Each also says to level it when it still has upgrades to come.
import { gearBuildOf, subPriorityOf } from './builds.js';
import { gradeDisc } from './discGrade.js';
import { mainStatOf, maxUpgrades, totalRolls, upgradesUsed } from './discs.js';
import { statLookup } from './statEstimate.js';

const FLAT = { 'ATK%': 'ATK', 'HP%': 'HP', 'DEF%': 'DEF' };

/** [{ slot, grade, pct, action, label, why, aim }] for the discs with substats. */
export function discPlan(agentId, lo) {
  const b = gearBuildOf(agentId);
  const fav = [...subPriorityOf(b?.substats)].sort((x, y) => x[1] - y[1]).map(([st]) => st);
  const have = lo ? statLookup(agentId, lo) : null;
  return (lo?.discs ?? [])
    .map((d, i) => {
      const slot = i + 1;
      const g = gradeDisc(agentId, slot, d, have);
      if (!g) return null;
      const own = mainStatOf(slot, d);
      // What to hope for: the build's top substats this disc can roll.
      const aim = [...new Set(fav.map((st) => (st === own && FLAT[st] ? FLAT[st] : st)))]
        .filter((st) => st !== own)
        .slice(0, 3);
      const left = maxUpgrades(d) - upgradesUsed(d);
      const { wrongMain, offSet } = g;
      const unused = (d.subs ?? []).filter((x) => g.off.includes(x.stat)).reduce((n, x) => n + 1 + (x.up ?? 0), 0);
      let action;
      let why;
      if (wrongMain) {
        action = 'replace';
        why = `main stat should be ${b.main[slot]}`;
      } else if (g.grade === 'D' && offSet) {
        action = 'replace';
        why = 'weak substats on a set the build doesn’t use';
      } else if (g.grade === 'C' || g.grade === 'D') {
        action = 'reroll';
        why = unused
          ? `${unused} of ${totalRolls(d)} rolls on stats this build doesn’t use`
          : 'few rolls on the stats that matter most';
      } else if (g.grade === 'B') {
        action = 'fine';
        why = 'keep it until a better one drops';
      } else {
        action = 'keep';
        why = g.grade === 'S' ? 'a great disc for this build' : 'a good disc for this build';
      }
      if (left > 0 && action !== 'replace') why += ` · level it to +15 (${left} upgrade${left > 1 ? 's' : ''} to come)`;
      const label = { keep: 'Keep', fine: 'Fine', reroll: 'Re-roll', replace: 'Replace' }[action];
      return { slot, grade: g.grade, pct: g.pct, action, label, why, aim };
    })
    .filter(Boolean);
}

/** One line for the card: "Keep 1–4 · Re-roll 5, 6 for ATK, CRIT Rate, CRIT DMG". */
export function planLine(plan) {
  const slots = (a) => plan.filter((p) => p.action === a).map((p) => p.slot);
  const list = (s) => {
    // Runs as "1–4".
    const out = [];
    for (let i = 0; i < s.length; i++) {
      let j = i;
      while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
      out.push(j - i >= 2 ? `${s[i]}–${s[j]}` : s.slice(i, j + 1).join(', '));
      i = j;
    }
    return out.join(', ');
  };
  const parts = [];
  const keep = [...slots('keep'), ...slots('fine')].sort((x, y) => x - y);
  if (keep.length) parts.push(`Keep ${keep.length > 1 ? 'slots' : 'slot'} ${list(keep)}`);
  const rr = plan.filter((p) => p.action === 'reroll');
  if (rr.length)
    parts.push(
      `Re-roll ${rr.length > 1 ? 'slots' : 'slot'} ${list(rr.map((p) => p.slot))} for ${rr[0].aim.join(', ')}`,
    );
  const rp = slots('replace');
  if (rp.length) parts.push(`Replace ${rp.length > 1 ? 'slots' : 'slot'} ${list(rp)}`);
  return parts.join(' · ');
}
