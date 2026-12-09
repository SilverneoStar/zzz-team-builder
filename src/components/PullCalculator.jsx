import { useMemo, useState } from 'react';
import { CHANNELS, goalName, plan, pullOnce, pullsFrom, simulatePlan } from '../lib/gacha.js';

const KEY = 'zzz-team-builder:pullCalc';
const load = () => {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...DEFAULTS };
  }
};
const DEFAULTS = {
  poly: 0,
  tapes: 0,
  agents: 1,
  engines: 1,
  agentPity: 0,
  agentGuaranteed: false,
  enginePity: 0,
  engineGuaranteed: false,
};
const pct = (x) => `${x >= 0.995 && x < 1 ? '>99' : x > 0 && x < 0.005 ? '<1' : Math.round(x * 100)}%`;

function Num({ label, value, onChange, max, suffix }) {
  return (
    <label className="pc__field">
      <span>{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min="0"
        max={max}
        value={value}
        onChange={(e) => onChange(Math.max(0, Math.min(max ?? Infinity, Math.floor(Number(e.target.value) || 0))))}
      />
      {suffix && <small className="muted">{suffix}</small>}
    </label>
  );
}

/** The chance curve: how likely the goal is within n searches, with your searches marked. */
function Curve({ p, pulls }) {
  const W = 320;
  const H = 110;
  const max = p.worst;
  const pts = [];
  const stepN = Math.max(1, Math.round(max / 160));
  for (let n = 0; n <= max; n += stepN) pts.push(`${(n / max) * W},${H - p.chance(n) * H}`);
  pts.push(`${W},0`);
  const x = Math.min(W, (pulls / max) * W);
  return (
    <svg className="pc__curve" viewBox={`-2 -6 ${W + 4} ${H + 24}`} role="img" aria-label={`Chance curve up to ${max} searches`}>
      <line x1="0" y1={H} x2={W} y2={H} className="pc__axis" />
      <line x1="0" y1={H / 2} x2={W} y2={H / 2} className="pc__mid" />
      <polyline points={pts.join(' ')} className="pc__line" />
      <line x1={x} y1="0" x2={x} y2={H} className="pc__you" />
      <text x={Math.min(W - 40, Math.max(0, x + 4))} y="10" className="pc__label">
        you: {pulls}
      </text>
      <text x="0" y={H + 16} className="pc__label">
        0
      </text>
      <text x={W} y={H + 16} textAnchor="end" className="pc__label">
        {max} searches
      </text>
      <text x={W} y={H / 2 - 4} textAnchor="end" className="pc__label">
        50%
      </text>
    </svg>
  );
}

// Pull calculator (Tools): the chance of a goal like M0W1 or M2W1 with the
// searches you have, from your pity on each channel, plus a simulator.
export default function PullCalculator() {
  const [s, setS] = useState(load);
  const set = (patch) => {
    const next = { ...s, ...patch };
    setS(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* not remembered */
    }
  };
  const pulls = pullsFrom(s.poly, s.tapes);
  const goal = useMemo(() => plan(s), [s.agents, s.engines, s.agentPity, s.agentGuaranteed, s.enginePity, s.engineGuaranteed]); // eslint-disable-line react-hooks/exhaustive-deps
  // Steps on the way: M0, M0W1, M1W1… up to the goal (Agent copies first, then the W-Engine).
  const ladder = useMemo(() => {
    const steps = [];
    if (s.agents) {
      steps.push({ agents: 1, engines: 0 });
      if (s.engines) steps.push({ agents: 1, engines: s.engines });
      for (let a = 2; a <= s.agents; a++) steps.push({ agents: a, engines: s.engines });
    } else for (let e = 1; e <= s.engines; e++) steps.push({ agents: 0, engines: e });
    return steps.map((g) => ({ ...g, p: plan({ ...s, ...g }) }));
  }, [s]);

  const [sim, setSim] = useState(null);
  const [play, setPlay] = useState({ ch: 'agent', state: { pity: 0, guaranteed: false }, tiles: [], total: 0, s: 0, featured: 0 });
  const doPull = (n) => {
    let st = play.state;
    const tiles = [];
    let sCount = 0;
    let feat = 0;
    for (let i = 0; i < n; i++) {
      const r = pullOnce(play.ch, st);
      st = r.state;
      tiles.push(r);
      if (r.rank === 'S') {
        sCount += 1;
        if (r.featured) feat += 1;
      }
    }
    setPlay({ ...play, state: st, tiles, total: play.total + n, s: play.s + sCount, featured: play.featured + feat });
  };
  const chance = goal.chance(pulls);
  const none = !s.agents && !s.engines;

  return (
    <section className="tool pc">
      <h3 className="pc__h">Pull calculator</h3>
      <p className="muted small">
        Your chance of a goal like M0W1 or M2W1 with the searches you have, from your pity on each channel. Uses the
        official rates (Exclusive Channel 0.6%, S-Rank by 90, 50/50; W-Engine Channel 1.0%, S-Rank by 80, 75/25), with
        soft pity set so the overall rates match the official 1.6% and 2.0%. Kept in this browser.
      </p>

      <div className="pc__grid">
        <fieldset className="pc__box">
          <legend>Your searches</legend>
          <Num label="Polychromes" value={s.poly} onChange={(v) => set({ poly: v })} />
          <Num label="Encrypted Master Tapes" value={s.tapes} onChange={(v) => set({ tapes: v })} />
          <p className="pc__total">
            = <b>{pulls}</b> searches
          </p>
        </fieldset>
        <fieldset className="pc__box">
          <legend>Exclusive Channel</legend>
          <label className="pc__field">
            <span>Goal</span>
            <select value={s.agents} onChange={(e) => set({ agents: Number(e.target.value) })}>
              <option value={0}>No Agent</option>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>
                  M{n - 1}
                </option>
              ))}
            </select>
          </label>
          <Num label="Pity now" value={s.agentPity} max={89} onChange={(v) => set({ agentPity: v })} suffix="of 90" />
          <label className="pc__check">
            <input type="checkbox" checked={s.agentGuaranteed} onChange={(e) => set({ agentGuaranteed: e.target.checked })} />{' '}
            Guaranteed (lost the last 50/50)
          </label>
        </fieldset>
        <fieldset className="pc__box">
          <legend>W-Engine Channel</legend>
          <label className="pc__field">
            <span>Goal</span>
            <select value={s.engines} onChange={(e) => set({ engines: Number(e.target.value) })}>
              <option value={0}>No W-Engine</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  W{n}
                </option>
              ))}
            </select>
          </label>
          <Num label="Pity now" value={s.enginePity} max={79} onChange={(v) => set({ enginePity: v })} suffix="of 80" />
          <label className="pc__check">
            <input type="checkbox" checked={s.engineGuaranteed} onChange={(e) => set({ engineGuaranteed: e.target.checked })} />{' '}
            Guaranteed (lost the last 75/25)
          </label>
        </fieldset>
      </div>

      {!none && (
        <div className="pc__result" role="status">
          <div className="pc__big">
            <b>{pct(chance)}</b>
            <span>
              chance of <b>{goalName(s.agents, s.engines)}</b> with your {pulls} searches
            </span>
          </div>
          <dl className="pc__stats">
            <div>
              <dt>Half the time</dt>
              <dd>{goal.at(0.5)} searches</dd>
            </div>
            <div>
              <dt>9 times in 10</dt>
              <dd>{goal.at(0.9)} searches</dd>
            </div>
            <div>
              <dt>Worst case</dt>
              <dd>{goal.worst} searches</dd>
            </div>
            <div>
              <dt>Still needed (worst)</dt>
              <dd>{Math.max(0, goal.worst - pulls)} searches</dd>
            </div>
          </dl>
          <Curve p={goal} pulls={pulls} />
          {ladder.length > 1 && (
            <ul className="pc__ladder">
              {ladder.map((g) => (
                <li key={`${g.agents}-${g.engines}`}>
                  <span>{goalName(g.agents, g.engines)}</span>
                  <span className="pc__bar" aria-hidden="true">
                    <span style={{ width: `${g.p.chance(pulls) * 100}%` }} />
                  </span>
                  <b>{pct(g.p.chance(pulls))}</b>
                </li>
              ))}
            </ul>
          )}
          <p className="small muted">Pulling the Agent first, then the W-Engine.</p>
        </div>
      )}

      <div className="pc__sim">
        <h4 className="pc__h4">Simulate</h4>
        <div className="pc__simrow">
          <button
            type="button"
            className="btn btn--primary btn--small"
            disabled={none || !pulls}
            onClick={() => setSim(simulatePlan({ ...s, pulls }))}
          >
            Simulate my plan
          </button>
          {sim && (
            <span className="small">
              Got <b>{goalName(sim.agents, sim.engines)}</b> using {sim.used} of {pulls} searches
              {sim.agents >= s.agents && sim.engines >= s.engines ? ` (${pulls - sim.used} left).` : ', short of the goal.'}
            </span>
          )}
        </div>
        {sim?.log.length > 0 && (
          <ol className="pc__log small">
            {sim.log.map((l, i) => (
              <li key={i} className={l.featured ? 'is-win' : 'is-lose'}>
                Search {l.at}: S-Rank on the {CHANNELS[l.ch].name}, {l.featured ? 'the featured one' : `lost the ${l.ch === 'agent' ? '50/50' : '75/25'}`}
              </li>
            ))}
          </ol>
        )}

        <div className="pc__play">
          <div className="chips" role="radiogroup" aria-label="Channel">
            {Object.entries(CHANNELS).map(([id, c]) => (
              <button
                key={id}
                type="button"
                role="radio"
                className="chip chip--small"
                aria-checked={play.ch === id}
                aria-pressed={play.ch === id}
                onClick={() => setPlay({ ch: id, state: { pity: 0, guaranteed: false }, tiles: [], total: 0, s: 0, featured: 0 })}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div className="pc__simrow">
            <button type="button" className="btn btn--small" onClick={() => doPull(1)}>
              Search ×1
            </button>
            <button type="button" className="btn btn--small" onClick={() => doPull(10)}>
              Search ×10
            </button>
            <button
              type="button"
              className="btn btn--quiet btn--small"
              onClick={() => setPlay({ ...play, state: { pity: 0, guaranteed: false }, tiles: [], total: 0, s: 0, featured: 0 })}
            >
              Reset
            </button>
          </div>
          {play.tiles.length > 0 && (
            <ul className="pc__tiles" aria-label="Last searches">
              {play.tiles.map((t, i) => (
                <li key={i} className={`is-${t.rank}${t.rank === 'S' && !t.featured ? ' is-lost' : ''}`}>
                  {t.rank}
                  {t.rank === 'S' && <small>{t.featured ? 'featured' : 'lost'}</small>}
                </li>
              ))}
            </ul>
          )}
          <p className="small muted">
            {play.total} searches · {play.s} S-Rank{play.s === 1 ? '' : 's'} ({play.featured} featured) · pity {play.state.pity}
            {play.state.guaranteed ? ' · next S-Rank guaranteed' : ''}. Just for fun: real results use your account’s pity.
          </p>
        </div>
      </div>
    </section>
  );
}
