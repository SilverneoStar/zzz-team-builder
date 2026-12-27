import { useMemo, useState } from 'react';
import { CHANNELS, goalName, plan, pullOnce, pullsFrom, simulatePlan } from '../lib/gacha.js';
import { AGENTS, AGENT_BY_ID, STANDARD_S_RANKS, W_ENGINES, signatureOf } from '../data/game.js';
import { BANNERS } from '../data/banners.js';
import { inSignalSearch } from '../data/engineSources.js';
import Portrait from './Portrait.jsx';
import FullReveal, { reducedMotion } from './FullReveal.jsx';
import WEngineArt, { wEngineArtStem } from './WEngineArt.jsx';

const BASE = import.meta.env.BASE_URL;
// Limited Agents with a banner, newest first, and who's on the channel today.
const today = new Date().toISOString().slice(0, 10);
const NOW = BANNERS.filter((b) => b.start <= today && today <= b.end).flatMap((b) => [
  ...(b.agents ?? []),
  ...(b.reruns ?? []),
]);
const LIMITED = [
  ...new Set(
    BANNERS.slice()
      .reverse()
      .flatMap((b) => [...(b.agents ?? []), ...(b.reruns ?? [])]),
  ),
].filter((id) => AGENT_BY_ID[id]);
const STANDARD = [...STANDARD_S_RANKS].filter((id) => AGENT_BY_ID[id]);
// A and B-Ranks come from every banner: A-Rank Agents and W-Engines, B-Rank W-Engines.
const A_AGENTS = AGENTS.filter((a) => a.rank === 'A').map((a) => a.id);
// Event and New Eridu City Fund W-Engines never come from a search.
const inSearch = (w) => wEngineArtStem(w.id) && !w.upcoming && !w.event && inSignalSearch(w.id);
const A_ENGINES = W_ENGINES.filter((w) => w.rank === 'A' && inSearch(w)).map((w) => w.id);
const B_ENGINES = W_ENGINES.filter((w) => w.rank === 'B' && inSearch(w)).map((w) => w.id);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** A currency icon (public/materials/<slug>.webp); hides itself until the file is there. */
function Cur({ slug }) {
  const [gone, setGone] = useState(false);
  if (gone) return null;
  return <img className="pc__cur" src={`${BASE}materials/${slug}.webp`} alt="" onError={() => setGone(true)} />;
}

const KEY = 'zzz-team-builder:pullCalc';
const SIM_KEY = 'zzz-team-builder:pullSimAgent';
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
  agent: NOW[0] ?? LIMITED[0],
  agents: 1,
  engines: 1,
  agentPity: 0,
  agentGuaranteed: false,
  enginePity: 0,
  engineGuaranteed: false,
};
const pct = (x) => `${x >= 0.995 && x < 1 ? '>99' : x > 0 && x < 0.005 ? '<1' : Math.round(x * 100)}%`;

// A number field.
function Num({ label, value, onChange, max, suffix, icon }) {
  return (
    <label className="pc__field">
      <span className="pc__lbl">
        {icon && <Cur slug={icon} />}
        {label}
      </span>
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
    <svg
      className="pc__curve"
      viewBox={`-2 -6 ${W + 4} ${H + 24}`}
      role="img"
      aria-label={`Chance curve up to ${max} searches`}
    >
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

const sTag = (ch, t) => (t.featured ? 'Featured' : ch === 'agent' ? 'Lost 50/50' : 'Lost 75/25');

// What a search gave: its art (the Agent, or a W-Engine) and name.
function tileInfo(ch, t) {
  const engine = (w) =>
    w
      ? { art: <WEngineArt w={w} size={96} />, name: w.name, engine: true, specialty: w.specialty }
      : { name: `${t.rank}-Rank` };
  if (t.agentId && AGENT_BY_ID[t.agentId]) {
    const a = AGENT_BY_ID[t.agentId];
    return {
      art: <img src={`${BASE}agents/${a.id}.webp`} alt="" />,
      name: a.name,
      attribute: a.attribute,
      specialty: a.specialty,
    };
  }
  if (t.engineId) return engine(W_ENGINES.find((x) => x.id === t.engineId));
  const a = AGENT_BY_ID[t.who];
  if (!a) return { name: `${t.rank}-Rank` };
  if (ch === 'agent')
    return {
      art: <img src={`${BASE}agents/${a.id}.webp`} alt="" />,
      name: a.name,
      attribute: a.attribute,
      specialty: a.specialty,
    };
  return engine(signatureOf(a.id));
}

// Search results as a row of old TVs switching on, S-Rank first.
const MODE_KEY = 'zzz-team-builder:pullReveal';
const VIEW_KEY = 'zzz-team-builder:pullView';
// Pull results as TVs or a grid.
function TvResults({ ch, tiles }) {
  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem(VIEW_KEY) === 'grid' ? 'grid' : 'tv';
    } catch {
      return 'tv';
    }
  });
  const pickView = (v) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* not remembered */
    }
  };
  const order = { S: 0, A: 1, B: 2 };
  const sorted = tiles.map((t, i) => ({ t, i })).sort((a, b) => order[a.t.rank] - order[b.t.rank] || a.i - b.i);
  const sCount = tiles.filter((t) => t.rank === 'S').length;
  return (
    <div className="zz-reveal" role="status">
      <div className="zz-reveal__head">
        <b>Results ×{tiles.length}</b>
        {sCount > 0 && <span className="zz-reveal__s">{sCount} S-Rank</span>}
        <span className="zz-reveal__view" role="radiogroup" aria-label="Show results as">
          {[
            ['tv', 'TVs'],
            ['grid', 'Grid'],
          ].map(([v, label]) => (
            <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => pickView(v)}>
              {label}
            </button>
          ))}
        </span>
      </div>
      <ul className={`zz-reveal__grid${tiles.length === 1 ? ' is-one' : ''}${view === 'grid' ? ' is-grid' : ''}`}>
        {sorted.map(({ t, i }, n) => {
          const info = tileInfo(ch, t);
          return (
            <li
              key={`${i}-${t.rank}`}
              className={`zz-tv is-${t.rank}${info.engine ? ' is-engine' : ''}`}
              style={{ '--n': n }}
              title={info.name}
            >
              <span className="zz-tv__case">
                <span className="zz-tv__screen">
                  <span className="zz-tv__art">{info.art}</span>
                  <b className="zz-tv__rank">{t.rank}</b>
                  {t.rank === 'S' && <span className="zz-tv__tag">{sTag(ch, t)}</span>}
                </span>
                <span className="zz-tv__panel" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </span>
              <small className="zz-tv__name">{info.name}</small>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Every S-Rank so far this session, folded away until you open it.
function SRankLog({ ch, log }) {
  if (!log.length) return null;
  return (
    <details className="pc-slog">
      <summary>
        S-Ranks pulled <span className="pc-slog__n">{log.length}</span>
      </summary>
      <ol>
        {log.map((t, k) => {
          const info = tileInfo(ch, t);
          return (
            <li key={k} className={t.featured ? 'is-win' : 'is-lose'}>
              <span className="pc-slog__art">{info.art}</span>
              <span>
                <b>{info.name}</b>
                <small className="muted">
                  Search {t.at} · pity {t.pity} ·{' '}
                  {t.featured ? 'featured' : `lost the ${ch === 'agent' ? '50/50' : '75/25'}`}
                </small>
              </span>
            </li>
          );
        })}
      </ol>
    </details>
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
  const agent = AGENT_BY_ID[s.agent] ?? AGENT_BY_ID[LIMITED[0]];
  const engine = signatureOf(agent.id);
  const goal = useMemo(
    () => plan(s),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.agents, s.engines, s.agentPity, s.agentGuaranteed, s.enginePity, s.engineGuaranteed],
  );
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
  const chance = goal.chance(pulls);
  const none = !s.agents && !s.engines;

  return (
    <section className="tool pc">
      <h3 className="pc__h">Pull calculator</h3>
      <p className="muted small">
        Your chance of a goal like M0W1 or M2W1 with the searches you have, from your pity on each channel. The Agent
        and their W-Engine are on separate banners, each with its own pity and odds. Kept in this browser. For a search
        for fun, try the <a href="#pull-simulator">Pull simulator</a>.
      </p>

      <div className="pc__grid">
        <fieldset className="pc__box">
          <legend>Your searches</legend>
          <Num label="Polychromes" icon="polychrome" value={s.poly} onChange={(v) => set({ poly: v })} />
          <Num
            label="Encrypted Master Tapes"
            icon="encrypted-master-tape"
            value={s.tapes}
            onChange={(v) => set({ tapes: v })}
          />
          <p className="pc__total">
            = <b>{pulls}</b> searches
          </p>
        </fieldset>
        <fieldset className="pc__box">
          <legend>Exclusive Channel</legend>
          <p className="pc__rule">0.6% per search, 1.6% overall. S-Rank by 90. 50/50 for the featured Agent.</p>
          <div className="pc__who">
            <Portrait agent={agent} size="md" />
            <label className="pc__field pc__field--wide">
              <span className="sr-only">Agent</span>
              <select value={agent.id} onChange={(e) => set({ agent: e.target.value })}>
                {NOW.length > 0 && (
                  <optgroup label="On the channel now">
                    {NOW.map((id) => (
                      <option key={id} value={id}>
                        {AGENT_BY_ID[id]?.name ?? id}
                      </option>
                    ))}
                  </optgroup>
                )}
                <optgroup label="Other limited Agents">
                  {LIMITED.filter((id) => !NOW.includes(id)).map((id) => (
                    <option key={id} value={id}>
                      {AGENT_BY_ID[id].name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
          </div>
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
            <input
              type="checkbox"
              checked={s.agentGuaranteed}
              onChange={(e) => set({ agentGuaranteed: e.target.checked })}
            />{' '}
            Guaranteed (lost the last 50/50)
          </label>
        </fieldset>
        <fieldset className="pc__box">
          <legend>W-Engine Channel</legend>
          <p className="pc__rule">
            Its own banner. 1.0% per search, 2.0% overall. S-Rank by 80. 75/25 for the featured W-Engine.
          </p>
          <div className="pc__who">
            <WEngineArt w={engine} size={44} />
            <span className="pc__wname">{engine ? engine.name : `No signature W-Engine for ${agent.name} yet`}</span>
          </div>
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
            <input
              type="checkbox"
              checked={s.engineGuaranteed}
              onChange={(e) => set({ engineGuaranteed: e.target.checked })}
            />{' '}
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
                  <span className="pc__step">
                    {g.agents > 0 && <Portrait agent={agent} size="sm" />}
                    {g.engines > 0 && engine && <WEngineArt w={engine} size={22} />}
                    {goalName(g.agents, g.engines)}
                  </span>
                  <span className="pc__bar" aria-hidden="true">
                    <span style={{ width: `${g.p.chance(pulls) * 100}%` }} />
                  </span>
                  <b>{pct(g.p.chance(pulls))}</b>
                </li>
              ))}
            </ul>
          )}
          <p className="small muted">
            Spending on {agent.name} first, then on {engine ? engine.name : 'the W-Engine'} on the W-Engine Channel.
          </p>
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
              {sim.agents >= s.agents && sim.engines >= s.engines
                ? ` (${pulls - sim.used} left).`
                : ', short of the goal.'}
            </span>
          )}
        </div>
        {sim?.log.length > 0 && (
          <ol className="pc__log small">
            {sim.log.map((l, i) => (
              <li key={i} className={l.featured ? 'is-win' : 'is-lose'}>
                {l.ch === 'agent' && l.featured && <Portrait agent={agent} size="sm" />}
                {l.ch === 'engine' && l.featured && engine && <WEngineArt w={engine} size={22} />}
                <span>
                  Search {l.at}:{' '}
                  {l.featured
                    ? l.ch === 'agent'
                      ? agent.name
                      : (engine?.name ?? 'the featured W-Engine')
                    : `S-Rank on the ${CHANNELS[l.ch].name}, lost the ${l.ch === 'agent' ? '50/50' : '75/25'}`}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

// Pull simulator (Tools): search for fun on the Exclusive or W-Engine Channel,
// with the results switching on as TVs and every S-Rank kept in a list.
export function PullSimulator() {
  const [agentId, setAgentId] = useState(() => {
    try {
      return localStorage.getItem(SIM_KEY) || load().agent;
    } catch {
      return load().agent;
    }
  });
  const agent = AGENT_BY_ID[agentId] ?? AGENT_BY_ID[NOW[0]] ?? AGENT_BY_ID[LIMITED[0]];
  const engine = signatureOf(agent.id);
  const pickAgent = (id) => {
    setAgentId(id);
    setPlay((p) => fresh(p.ch));
    try {
      localStorage.setItem(SIM_KEY, id);
    } catch {
      /* not remembered */
    }
  };
  const fresh = (ch) => ({
    ch,
    state: { pity: 0, guaranteed: false },
    tiles: [],
    total: 0,
    s: 0,
    featured: 0,
    log: [],
  });
  const [play, setPlay] = useState(() => fresh('agent'));
  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem(MODE_KEY) === 'quick' ? 'quick' : 'full';
    } catch {
      return 'full';
    }
  });
  const [full, setFull] = useState(null); // { tiles, key } while the full reveal plays
  const pickMode = (m) => {
    setMode(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {
      /* not remembered */
    }
  };
  const doPull = (n) => {
    let st = play.state;
    const tiles = [];
    let sCount = 0;
    let feat = 0;
    const log = [];
    for (let i = 0; i < n; i++) {
      const pity = st.pity + 1;
      const r = pullOnce(play.ch, st);
      st = r.state;
      if (r.rank === 'S') r.who = r.featured ? agent.id : pick(STANDARD);
      // A-Ranks: mostly Agents on the Exclusive Channel, mostly W-Engines on the W-Engine Channel.
      else if (r.rank === 'A') {
        if (Math.random() < (play.ch === 'agent' ? 0.5 : 0.25)) r.agentId = pick(A_AGENTS);
        else r.engineId = pick(A_ENGINES);
      } else r.engineId = pick(B_ENGINES);
      tiles.push(r);
      if (r.rank === 'S') {
        sCount += 1;
        if (r.featured) feat += 1;
        log.push({ ...r, at: play.total + i + 1, pity });
      }
    }
    setFull(mode === 'full' && !reducedMotion() ? { tiles, key: Date.now() } : null);
    setPlay({
      ...play,
      state: st,
      tiles,
      total: play.total + n,
      s: play.s + sCount,
      featured: play.featured + feat,
      log: [...play.log, ...log],
    });
  };

  return (
    <section className="tool pc">
      <h3 className="pc__h">Pull simulator</h3>
      <p className="muted small">
        Search for fun with the real odds: 50/50 on the Exclusive Channel, 75/25 on the W-Engine Channel. A and B-Ranks
        come from every banner, without event or New Eridu City Fund W-Engines. Your odds for a goal are in the{' '}
        <a href="#pull-calculator">Pull calculator</a>.
      </p>
      <div className="pc__who">
        {play.ch === 'agent' ? <Portrait agent={agent} size="md" /> : <WEngineArt w={engine} size={44} />}
        <label className="pc__field pc__field--wide">
          <span className="sr-only">Featured Agent</span>
          <select value={agent.id} onChange={(e) => pickAgent(e.target.value)}>
            {NOW.length > 0 && (
              <optgroup label="On the channel now">
                {NOW.map((id) => (
                  <option key={id} value={id}>
                    {AGENT_BY_ID[id]?.name ?? id}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Other limited Agents">
              {LIMITED.filter((id) => !NOW.includes(id)).map((id) => (
                <option key={id} value={id}>
                  {AGENT_BY_ID[id].name}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        {play.ch === 'engine' && (
          <span className="pc__wname">{engine ? engine.name : `No signature W-Engine for ${agent.name} yet`}</span>
        )}
      </div>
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
              onClick={() => setPlay(fresh(id))}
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
          <button type="button" className="btn btn--quiet btn--small" onClick={() => setPlay(fresh(play.ch))}>
            Reset
          </button>
        </div>
        <div className="pc__mode">
          <span id="sim-reveal">Reveal</span>
          <div className="chips" role="radiogroup" aria-labelledby="sim-reveal">
            {[
              ['full', 'Full'],
              ['quick', 'Quick'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="radio"
                className="chip chip--small"
                aria-checked={mode === id}
                aria-pressed={mode === id}
                onClick={() => pickMode(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <small className="muted">
            {mode === 'full' ? 'The whole animation, full screen' : 'Straight to your results, right here'}
          </small>
        </div>
        {play.tiles.length > 0 && <TvResults ch={play.ch} tiles={play.tiles} />}
        {full && (
          <FullReveal
            key={full.key}
            items={full.tiles.map((t) => ({
              rank: t.rank,
              ...tileInfo(play.ch, t),
              tag: t.rank === 'S' ? sTag(play.ch, t) : null,
              won: t.featured,
            }))}
            again={`Search ×${full.tiles.length}`}
            onAgain={() => doPull(full.tiles.length)}
            onClose={() => setFull(null)}
          >
            <TvResults ch={play.ch} tiles={full.tiles} />
          </FullReveal>
        )}
        <SRankLog ch={play.ch} log={play.log} />
        <p className="small muted">
          {play.total} searches · {play.s} S-Rank{play.s === 1 ? '' : 's'} ({play.featured} featured) · pity{' '}
          {play.state.pity}
          {play.state.guaranteed ? ' · next S-Rank guaranteed' : ''}. Just for fun: real results use your account’s
          pity.
        </p>
      </div>
    </section>
  );
}
