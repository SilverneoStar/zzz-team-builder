import { ABLOOM, ANOM, DIS, ENEMIES, LEVEL_STEP } from '../data/moves.js';

// The game's damage formula for a Lv. 60 Agent, as the community worked it out
// (Zenless Optimizer; sources in SOURCES.md):
//   a hit = ATK × % × CRIT × DMG Bonus × DEF part × RES part × Stun DMG Multiplier × DMG taken
//   DEF part = 794 / (794 + DEF left × (1 − PEN Ratio) − PEN). Usual endgame enemies have 953 DEF.
//   Sheer DMG: Sheer Force instead of ATK, and no DEF part.
//   Anomaly, Abloom and Disorder: × Anomaly Proficiency / 100 × 2 (Lv. 60), with no CRIT
//   unless something lets them CRIT.
const LEVEL_60 = 794;
const ENEMY_DEF = 953;
const p = (x) => (Number(x) || 0) / 100;

/** Share of a hit that gets through DEF. */
export const defPart = (ignored = 0, penRatio = 0, pen = 0) =>
  LEVEL_60 / (LEVEL_60 + Math.max(0, ENEMY_DEF * Math.max(0, 1 - p(ignored)) * (1 - Math.min(1, p(penRatio))) - pen));

/** A whole combo with your stats, buffs and Mindscapes: average damage, CRITs included. */
export function simulate(kit, stats, counts = {}, opts = {}) {
  const { mind = 0, enemy = 'neutral', stunned = false, ability = true, signature = false, option = false } = opts;
  const moves = kit.moves.filter((m) => !(m[6]?.need > mind));
  const countOf = Object.fromEntries(moves.map(([id, , , , , n]) => [id, counts[id] ?? n]));
  const parts = [
    kit.always,
    ability && kit.ability,
    signature && kit.signature,
    option && kit.option?.part,
    stunned && (kit.stun?.needs !== 'ability' || ability) && kit.stun,
    ...(kit.extras ?? []).filter((x) => countOf[x.if] > 0),
    ...kit.mind.slice(0, mind),
  ].filter(Boolean);
  const sum = (k) => parts.reduce((n, b) => n + (b[k] || 0), 0);
  const on = (k, id) => parts.reduce((n, b) => n + (b.on?.[k]?.[id] || 0), 0);
  // Passives worked out from your stats, with the fight's own bonuses in.
  const seen = { critRate: (stats.critRate || 0) + sum('critRate'), am: (stats.am || 0) + sum('am') };
  for (const b of [...parts]) if (b.make) parts.push(b.make(seen));

  const atk = stats.atk * (1 + p(sum('atk') + (stats.fightAtk || 0))) + sum('atkFlat');
  const ap = (stats.ap || 0) + sum('ap');
  const sheer = 0.3 * atk + 0.1 * (stats.hp || 0);
  const rate = Math.min(1, p(seen.critRate));
  const critMore = p((stats.critDmg || 0) + sum('critDmg'));
  const stunMult = p((stats.stun || 150) + (stunned ? sum('stunPlus') : 0));
  const foe = ENEMIES[enemy] ?? ENEMIES.neutral;
  const taken = 1 + p(stats.taken);
  const levels = (mind >= 3 ? 2 : 0) + (mind >= 5 ? 2 : 0);
  const left = Math.min(kit.disorder?.max ?? 0, Math.floor(stats.left ?? kit.left ?? 0));
  const fullDisorder = kit.disorder ? kit.disorder.base + kit.disorder.per * left : 0;

  const rows = moves.map(([id, press, does, ratio, kind, , o = {}]) => {
    const anomalous = [ANOM, ABLOOM, DIS].includes(kind);
    const grow = o.fixed || anomalous ? 1 : 1 + LEVEL_STEP * levels;
    const more = on('extra', id);
    let percent = ratio * grow + more;
    if (kind === ABLOOM) percent = p(kit.inst) * (o.abloom[0] + o.abloom[1] * levels);
    if (kind === DIS) percent = p(o.share) * fullDisorder;
    const apPart = o.ap ? o.ap[0] + o.ap[1] * levels : 0;
    const of = o.by ?? kit.by ?? 'atk';
    const base = { atk, sheer, ap }[of] * p(percent) + ap * p(apPart);

    const bonus =
      1 + p(sum('dmg') + (stats.dmg || 0) + (o.neutral ? 0 : stats.element || 0) + (stats[kind] || 0) + on('dmg', id));
    const def =
      of === 'sheer'
        ? 1 + p(sum('sheer') + on('sheer', id))
        : defPart(
            sum('def') + (stats.defCut || 0) + on('def', id),
            (stats.penRatio || 0) + sum('pen') + on('pen', id),
            stats.pen || 0,
          );
    const res = 1 - p(foe.res) + p(sum('res') + (stats.resCut || 0) + on('res', id));
    let stun = stunned || o.veil ? stunMult : 1;
    if (kind === DIS && kit.disorderStun) stun = Math.max(stun, p(kit.disorderStun));
    const kindMore =
      kind === DIS
        ? p(sum('disorder') + (stats.disorderDmg || 0))
        : anomalous
          ? p(sum('anomaly') + (stats.anomalyDmg || 0))
          : 0;
    const plain = base * bonus * def * res * stun * taken * (1 + kindMore) * (anomalous ? p(ap) * 2 : 1);

    const canCrit = !anomalous || sum('anomRate') > 0;
    const chance = o.crit ? 1 : anomalous ? Math.min(1, p(sum('anomRate'))) : rate;
    const crit = plain * (1 + (anomalous ? p(sum('anomDmg') + (o.anomDmg || 0)) : critMore));
    const count = countOf[id];
    return {
      id,
      press,
      does,
      percent,
      apPart,
      of,
      kind,
      count,
      plain,
      crit: canCrit ? crit : null,
      total: (canCrit ? plain + (crit - plain) * chance : plain) * count,
    };
  });
  return { rows, total: rows.reduce((n, r) => n + r.total, 0), atk, ap, sheer, critRate: seen.critRate };
}
