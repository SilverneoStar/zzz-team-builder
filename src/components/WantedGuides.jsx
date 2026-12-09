import { useEffect, useState } from 'react';
import { AGENT_BY_ID, W_ENGINE_BY_ID, shortName } from '../data/game.js';
import { loadAccount, saveAccount, setCopies } from '../lib/account.js';
import { availabilityLine } from '../lib/availability.js';
import { checkEngine } from '../lib/wCheck.js';
import { ENGINE_TAG } from '../lib/alternatives.js';
import Portrait from './Portrait.jsx';

const SKILL_FILES = import.meta.glob('../data/skills/*.json', { import: 'default' });
const MARK = { start: 'M0W1: where most stop', goal: 'Long-term goal', fan: 'For favourites' };

/** Mindscape texts for an Agent, loaded on demand (null until then). */
function useMindscapes(id) {
  const [list, setList] = useState(null);
  useEffect(() => {
    let live = true;
    const load = SKILL_FILES[`../data/skills/${id}.json`];
    if (load) load().then((k) => live && setList(k?.mindscapes ?? []));
    return () => {
      live = false;
    };
  }, [id]);
  return list;
}

/** A small bar: how close a W-Engine is to the Agent's best. */
function Closeness({ pct, label }) {
  return (
    <span className="wcheck__meter" title={`About ${pct}% as good as their best W-Engine (a rough guide)`}>
      <span className="wcheck__bar" aria-hidden="true">
        <span style={{ width: `${pct}%` }} />
      </span>
      <b>{label}</b>
    </span>
  );
}

/** "Your copies" for one Agent: Mindscape, W-Engine and Phase, saved to Your account. */
export function CopiesEditor({ agentId, options, onChange }) {
  const [acc, setAcc] = useState(loadAccount);
  const mine = acc.agents[agentId] ?? null;
  const set = (patch) => {
    const next = setCopies(acc, agentId, patch);
    if (saveAccount(next)) {
      setAcc(next);
      onChange?.();
    }
  };
  const engines = [...new Set([...(options ?? []).map((o) => o.id), mine?.wEngine].filter(Boolean))];
  const check = mine?.wEngine ? checkEngine(agentId, mine.wEngine, mine.refinement ?? 1) : null;
  return (
    <div className="copies">
      <span className="copies__label">Your copies</span>
      <select
        aria-label="Mindscape"
        value={mine?.mindscape ?? ''}
        onChange={(e) => set(e.target.value === '' ? null : { mindscape: Number(e.target.value) })}
      >
        <option value="">Not set</option>
        {[0, 1, 2, 3, 4, 5, 6].map((m) => (
          <option key={m} value={m}>
            M{m}
          </option>
        ))}
      </select>
      <select
        aria-label="W-Engine"
        value={mine?.wEngine ?? ''}
        onChange={(e) => set({ wEngine: e.target.value || null })}
      >
        <option value="">No W-Engine set</option>
        {engines.map((id) => (
          <option key={id} value={id}>
            {W_ENGINE_BY_ID[id]?.name ?? id}
          </option>
        ))}
      </select>
      {mine?.wEngine && (
        <select
          aria-label="Phase"
          value={mine.refinement ?? 1}
          onChange={(e) => set({ refinement: Number(e.target.value) })}
        >
          {[1, 2, 3, 4, 5].map((r) => (
            <option key={r} value={r}>
              Phase {r}
            </option>
          ))}
        </select>
      )}
      {mine?.from === 'uid' && <span className="small muted">from your showcase</span>}
      {check && (
        <p className="small copies__check">
          <Closeness pct={check.pct} label={check.label} /> {check.notes.join(' ')}
        </p>
      )}
    </div>
  );
}

/** The M0–M6 gauge: what each Mindscape typically adds, and where to stop. */
function Gauge({ guide, current }) {
  const texts = useMindscapes(guide.entry.agent.id);
  const [open, setOpen] = useState(null);
  return (
    <div className="mgauge">
      <div className="mgauge__row" role="list">
        {guide.gauge.map((g) => (
          <button
            key={g.m}
            type="button"
            role="listitem"
            className={`mgauge__cell is-${g.mark}${current != null && g.m <= current ? ' is-have' : ''}${open === g.m ? ' is-open' : ''}`}
            onClick={() => setOpen(open === g.m ? null : g.m)}
            aria-label={`M${g.m}: ${MARK[g.mark]}`}
          >
            <span className="mgauge__bar" style={{ height: `${20 + g.gain * 80}%` }} aria-hidden="true" />
            <b>M{g.m}</b>
          </button>
        ))}
      </div>
      <p className="small muted mgauge__legend">
        <span className="mgauge__key is-start" /> M0W1, where most stop
        <span className="mgauge__key is-goal" /> {guide.longTerm ? 'M2, worth it for a long-term Agent' : 'M1–M2'}
        <span className="mgauge__key is-fan" /> for favourites. Taller bars usually add more. Tap one to read it.
      </p>
      {open != null && (
        <p className="small mgauge__text">
          <b>M{open}:</b>{' '}
          {open === 0
            ? 'The Agent at base: with their W-Engine (W1) this is where most players stop.'
            : (texts?.[open - 1] ?? 'Loading…')}
        </p>
      )}
    </div>
  );
}

/** One Wanted Agent's guide card. */
function WantedCard({ guide, onChange }) {
  const { entry: e, pull } = guide;
  const a = e.agent;
  const have = guide.mine;
  const done = e.teams.slice(0, 3).map((t) => t.members.filter((m) => m !== a.id).map((m) => shortName(AGENT_BY_ID[m])).join(' + '));
  return (
    <li className="wanted">
      <div className="wanted__head">
        <Portrait agent={a} size="sm" />
        <div>
          <b>{a.name}</b>{' '}
          {pull && <span className={`pullval is-${pull.verdict}`}>{pull.label ?? { pull: 'Worth pulling', maybe: 'Your call', skip: 'Save for another' }[pull.verdict]}</span>}
          <p className="small muted">
            {availabilityLine(e.avail) ?? ''}
            {e.offers?.length ? ` · ${e.offers[0].text}` : ''}
          </p>
        </div>
      </div>
      <p className="wanted__h">At M0</p>
      <ul className="wanted__list small">
        {guide.engines.map((o) => (
          <li key={o.id} className="wanted__engine">
            <span className="wanted__tag">{ENGINE_TAG[o.kind]}</span>
            <span className="wanted__name">{o.check.engine.name}</span>
            <Closeness pct={o.check.pct} label={o.kind === 'signature' ? 'Best' : `≈${o.check.pct}%`} />
          </li>
        ))}
        <li>
          {done.length
            ? `Teams you can run: ${done.join('; ')}${e.teams.length > 3 ? ` and ${e.teams.length - 3} more` : ''}.`
            : 'No full recommended team with your Agents yet.'}
          {e.near?.length ? ` ${e.near.length} more are one Agent short.` : ''}
        </li>
      </ul>
      <p className="wanted__h">Copies</p>
      <Gauge guide={guide} current={have?.mindscape ?? null} />
      <p className="small">
        Suggested stop: <b>{guide.stop}</b>
        {guide.longTerm
          ? ' — they look set to stay useful, so M2 is worth it if you’ll keep using them.'
          : ' — their W-Engine usually adds more than extra copies.'}
      </p>
      {guide.owned && <CopiesEditor agentId={a.id} options={guide.engines} onChange={onChange} />}
    </li>
  );
}

// "Agents you want" (Worth pulling): every Agent marked Wanted, with how to
// make the most of them at M0 and how far copies are worth going.
export default function WantedGuides({ guides, onChange }) {
  if (!guides.length) return null;
  return (
    <section className="wantedguides" aria-labelledby="wanted-title">
      <p id="wanted-title" className="mini-title">
        Agents you want <span>making the most of them</span>
      </p>
      <ul>
        {guides.map((g) => (
          <WantedCard key={g.entry.agent.id} guide={g} onChange={onChange} />
        ))}
      </ul>
    </section>
  );
}
