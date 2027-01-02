import { ABLOOM, ANOM, DIS, ECHO, ENEMIES, LEVEL_STEP } from '../data/moves.js';

// The game's damage formula for a Lv. 60 Agent, as the community worked it out
// (Zenless Optimizer; sources in SOURCES.md):
//   a hit = ATK × % × CRIT × DMG Bonus × DEF part × RES part × Stun DMG Multiplier × DMG taken
//   DEF part = 794 / (794 + DEF left × (1 − PEN Ratio) − PEN). Usual endgame enemies have 953 DEF.
//   Sheer DMG: Sheer Force instead of ATK, and no DEF part.
//   Sharp DMG (Armorers): DEF instead of ATK. A CRIT adds 150% Laceration DMG, and CRIT
//   Rate past 100% is the chance for it to multiply a second time.
//   Anomaly, Abloom and Disorder: × Anomaly Proficiency / 100 × 2 (Lv. 60), with no CRIT
//   unless something lets them CRIT.
const LEVEL_60 = 794;
const ENEMY_DEF = 953;
const LACERATION = 150;
const p = (x) => (Number(x) || 0) / 100;

/** Share of a hit that gets through DEF. */
export const defPart = (ignored = 0, penRatio = 0, pen = 0) =>
  LEVEL_60 / (LEVEL_60 + Math.max(0, ENEMY_DEF * Math.max(0, 1 - p(ignored)) * (1 - Math.min(1, p(penRatio))) - pen));

/** A whole combo with your stats, buffs and Mindscapes: average damage, CRITs included. */
export function simulate(kit, stats, counts = {}, opts = {}) {
  const {
    mind = 0,
    enemy = 'neutral',
    stunned = false,
    ability = true,
    signature = false,
    option = !!kit.optionOn,
  } = opts;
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
  const seen = {
    critRate: (stats.critRate || 0) + sum('critRate'),
    critDmg: (stats.critDmg || 0) + sum('critDmg'),
    am: (stats.am || 0) + sum('am'),
    ap: (stats.ap || 0) + sum('ap'),
    er: stats.er || 0,
    imp: stats.imp || 0,
    atk: stats.atk || 0,
    hp: stats.hp || 0,
    def: stats.def || 0,
    pen: stats.penRatio || 0,
    screenCrit: stats.critRate || 0,
  };
  for (const b of [...parts]) if (b.make) parts.push(b.make(seen));

  const atk = stats.atk * (1 + p(sum('atk') + (stats.fightAtk || 0))) + sum('atkFlat');
  const ap = (stats.ap || 0) + sum('ap');
  const sheer = 0.3 * atk + 0.1 * (stats.hp || 0) * (1 + p(sum('hp'))) + sum('sheerFlat');
  const isSharp = kit.by === 'sharp';
  const lac = p(LACERATION + sum('lac'));
  const again = isSharp ? Math.min(1, Math.max(0, p((stats.critRate || 0) + sum('critRate')) - 1)) : 0;
  const critRate = (stats.critRate || 0) + sum('critRate');
  const critMore = p((stats.critDmg || 0) + sum('critDmg'));
  const stunMult = p((stats.stun || 150) + (stunned ? sum('stunPlus') + sum('stunMore') : 0));
  const foe = ENEMIES[enemy] ?? ENEMIES.neutral;
  const taken = 1 + p((stats.taken || 0) + sum('taken'));
  const levels = (mind >= 3 ? 2 : 0) + (mind >= 5 ? 2 : 0);
  const left = Math.min(kit.disorder?.max ?? 0, Math.floor(stats.left ?? kit.left ?? 0));
  const fullDisorder = kit.disorder ? kit.disorder.base + kit.disorder.per * left : 0;

  const rows = moves.map(([id, press, does, ratio, kind, , o = {}]) => {
    const anomalous = [ANOM, ABLOOM, DIS].includes(kind);
    const grow = o.fixed || anomalous ? 1 : 1 + LEVEL_STEP * levels;
    const more = on('extra', id);
    let percent = ratio * grow + more;
    if (kind === ABLOOM)
      percent = o.abloomAm
        ? p(kit.inst) * o.abloomAm * (seen.am / 10)
        : o.abloomAp
          ? p(kit.inst) * o.abloomAp * (ap / 10)
          : o.abloom[0] + o.abloom[1] * levels + more + (o.perAp || 0) * ap;
    percent *= 1 + p(on('times', id));
    if (kind === DIS) percent = p(o.share + more) * fullDisorder;
    const apPart = o.ap ? o.ap[0] + o.ap[1] * levels : 0;
    const of = o.by ?? kit.by ?? 'atk';
    const base =
      { atk, sheer, ap, sharp: stats.def || 0, def: stats.def || 0, hp: stats.hp || 0 }[of] * p(percent) +
      ap * p(apPart);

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
    const sharpMore = 1 + p(isSharp ? sum('sharp') : 0);
    const kindMore =
      kind === DIS
        ? p(sum('disorder') + (stats.disorderDmg || 0) + on('anomaly', id))
        : anomalous
          ? p(sum('anomaly') + (stats.anomalyDmg || 0) + (kind === ABLOOM ? sum('abloom') : 0) + on('anomaly', id))
          : 0;
    const plain = base * bonus * def * res * stun * taken * sharpMore * (1 + kindMore) * (anomalous ? p(ap) * 2 : 1);

    const anomRate = sum('anomRate') + on('anomRate', id) + (kind === ABLOOM ? sum('abloomRate') : 0);
    const canCrit = !anomalous || anomRate > 0;
    const chance = o.crit ? 1 : anomalous ? Math.min(1, p(anomRate)) : Math.min(1, p(critRate + on('critRate', id)));
    const crit =
      plain *
      (1 +
        (anomalous
          ? p(sum('anomDmg') + on('anomDmg', id) + (o.anomDmg || 0) + (kind === ABLOOM ? sum('abloomDmg') : 0))
          : isSharp
            ? lac
            : critMore + p(on('critDmg', id))));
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
      twice: isSharp && again > 0 ? crit * (1 + lac) : null,
      total: (canCrit ? (plain + (crit - plain) * chance) * (1 + again * lac) : plain) * count,
    };
  });
  // Sunbringer's Embermark: a share of some rows, all at once when it bursts.
  const e = kit.echo;
  const burst = e && rows.find((r) => r.kind === ECHO);
  if (burst) {
    const main = e.main.split(' ');
    const marked = rows.reduce(
      (n, r) =>
        n + r.total * p(main.includes(r.id) ? e.share : r.id === e.maim ? 40 : r.kind === ECHO ? 0 : sum('echoRest')),
      0,
    );
    burst.plain = marked * (1 + p(sum('echoMore')));
    burst.crit = null;
    burst.twice = null;
    burst.total = burst.count ? burst.plain : 0;
  }
  return { rows, total: rows.reduce((n, r) => n + r.total, 0), atk, ap, sheer, critRate };
}
