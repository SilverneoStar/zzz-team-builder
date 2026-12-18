// Pull calculator and simulator (Tools → Pull calculator).
//
// Official rates (Signal Search details):
//   Exclusive Channel: S-Rank 0.6% (1.6% including the guarantee), an S-Rank
//     by the 90th search, 50% featured, and the next S-Rank is featured after
//     a miss.
//   W-Engine Channel: S-Rank 1.0% (2.0% including the guarantee), an S-Rank by
//     the 80th search, 75% featured, then guaranteed.
// Soft pity isn't published: the rate is taken to rise by 6% a search from the
// 74th (Agents) and 65th (W-Engines), which gives the official 1.6% and 2.0%
// overall. One search costs 160 Polychromes or one Encrypted Master Tape, and
// pity and the guarantee carry over between banners of the same channel.

export const CHANNELS = {
  agent: { name: 'Exclusive Channel', base: 0.006, softFrom: 74, step: 0.06, hard: 90, featured: 0.5, max: 7 },
  engine: { name: 'W-Engine Channel', base: 0.01, softFrom: 65, step: 0.06, hard: 80, featured: 0.75, max: 5 },
};
export const POLY_PER_PULL = 160;

/** The S-Rank chance on the nth search since the last S-Rank (1-based). */
export function rateAt(ch, n) {
  const c = CHANNELS[ch];
  if (n >= c.hard) return 1;
  return Math.min(1, c.base + (n >= c.softFrom ? c.step * (n - c.softFrom + 1) : 0));
}

/** Chances that the next S-Rank comes k searches from now (index k), given `pity` searches since the last. */
function nextS(ch, pity) {
  const c = CHANNELS[ch];
  const out = new Float64Array(c.hard - pity + 1);
  let left = 1;
  for (let k = 1; pity + k <= c.hard; k++) {
    const p = rateAt(ch, pity + k);
    out[k] = left * p;
    left *= 1 - p;
  }
  return out;
}

function convolve(a, b) {
  const out = new Float64Array(a.length + b.length - 1);
  for (let i = 0; i < a.length; i++) {
    if (!a[i]) continue;
    for (let j = 0; j < b.length; j++) out[i + j] += a[i] * b[j];
  }
  return out;
}

/** Chances that the next featured copy comes k searches from now. */
function nextFeatured(ch, pity, guaranteed) {
  const first = nextS(ch, pity);
  if (guaranteed) return first;
  const win = CHANNELS[ch].featured;
  // Miss: the next S-Rank after it is featured, from pity 0.
  const miss = convolve(first, nextS(ch, 0));
  const out = new Float64Array(miss.length);
  for (let k = 0; k < miss.length; k++) out[k] = (k < first.length ? win * first[k] : 0) + (1 - win) * miss[k];
  return out;
}

/** Chances that `copies` featured copies take k searches in all, starting from this pity and guarantee. */
export function copiesDist(ch, copies, pity = 0, guaranteed = false) {
  if (copies <= 0) return Float64Array.of(1);
  let d = nextFeatured(ch, pity, guaranteed);
  const fresh = nextFeatured(ch, 0, false);
  for (let i = 1; i < copies; i++) d = convolve(d, fresh);
  return d;
}

/**
 * A goal of `agents` Agent copies (M0 = 1) and `engines` W-Engine copies (W1 =
 * 1), from the given pity on each channel. { cdf, chance(n), at(q), mean, worst }:
 * cdf[n] is the chance to have it within n searches.
 */
export function plan({
  agents = 0,
  engines = 0,
  agentPity = 0,
  agentGuaranteed = false,
  enginePity = 0,
  engineGuaranteed = false,
}) {
  const d = convolve(
    copiesDist('agent', agents, agentPity, agentGuaranteed),
    copiesDist('engine', engines, enginePity, engineGuaranteed),
  );
  const cdf = new Float64Array(d.length);
  let run = 0;
  let mean = 0;
  for (let k = 0; k < d.length; k++) {
    run += d[k];
    cdf[k] = Math.min(1, run);
    mean += k * d[k];
  }
  const worst = d.length - 1;
  return {
    cdf,
    mean,
    worst,
    chance: (n) => (n >= worst ? 1 : n < 0 ? 0 : cdf[Math.floor(n)]),
    at: (q) => {
      for (let k = 0; k < cdf.length; k++) if (cdf[k] >= q) return k;
      return worst;
    },
  };
}

/** Searches you can make: Encrypted Master Tapes plus Polychromes (160 each). */
export const pullsFrom = (poly, tapes) =>
  Math.max(0, Math.floor((Number(poly) || 0) / POLY_PER_PULL) + (Number(tapes) || 0));

/**
 * One search on a channel. state { pity, guaranteed } → { rank: 'S' | 'A' | 'B',
 * featured, state } — pity counts searches since the last S-Rank. A-Ranks come
 * at least every 10 searches (rates from the channel details, roughly).
 */
export function pullOnce(ch, state, rng = Math.random) {
  const c = CHANNELS[ch];
  const n = state.pity + 1;
  const aPity = (state.aPity ?? 0) + 1;
  if (rng() < rateAt(ch, n)) {
    const featured = state.guaranteed || rng() < c.featured;
    return { rank: 'S', featured, state: { pity: 0, guaranteed: !featured, aPity } };
  }
  const aRate = ch === 'engine' ? 0.15 : 0.094;
  if (aPity >= 10 || rng() < aRate) return { rank: 'A', state: { ...state, pity: n, aPity: 0 } };
  return { rank: 'B', state: { ...state, pity: n, aPity } };
}

/**
 * Plays a whole plan once: Agent copies first, then W-Engine copies, until the
 * goal is met or the searches run out. { used, agents, engines, log: [{ ch, at, featured }] }.
 */
export function simulatePlan(
  { pulls, agents = 0, engines = 0, agentPity = 0, agentGuaranteed = false, enginePity = 0, engineGuaranteed = false },
  rng = Math.random,
) {
  const out = { used: 0, agents: 0, engines: 0, log: [] };
  const run = (ch, want, start) => {
    let st = { ...start };
    let got = 0;
    while (got < want && out.used < pulls) {
      const r = pullOnce(ch, st, rng);
      out.used += 1;
      st = r.state;
      if (r.rank === 'S') {
        out.log.push({ ch, at: out.used, featured: r.featured });
        if (r.featured) got += 1;
      }
    }
    return got;
  };
  out.agents = run('agent', agents, { pity: agentPity, guaranteed: agentGuaranteed });
  out.engines = run('engine', engines, { pity: enginePity, guaranteed: engineGuaranteed });
  return out;
}

/** "M1W1"-style name for a goal: Agent copies (1 = M0) and W-Engine copies. */
export const goalName = (agents, engines) =>
  `${agents ? `M${agents - 1}` : ''}${engines ? `W${engines}` : ''}` || 'Nothing';
