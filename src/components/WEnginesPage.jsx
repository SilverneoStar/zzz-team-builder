// The W-Engines tab: every W-Engine by specialty and rank, with search, and
// the selected W-Engine's stats, passive, materials and who can use it.
import { passiveTextAt } from '../lib/wPassive.js';
import { setShowBeta, useShowBeta } from '../lib/betaInfo.js';
import SpecialtyIcon, { SpecialtyTag } from './SpecialtyIcon.jsx';
import { useMemo, useState } from 'react';
import {
  AGENTS,
  AGENT_BY_ID,
  SPECIALTIES,
  SPECIALTY_BY_ID,
  W_ENGINES as ALL_W_ENGINES,
  W_ENGINE_BY_ID,
  shortName,
} from '../data/game.js';
import { navigate } from '../lib/route.js';
import Portrait from './Portrait.jsx';
import MiniAgents, { MINI_LIMIT } from './MiniAgents.jsx';
import { MatList } from './MaterialsTab.jsx';
import { wEngineMaterials } from '../data/levelMats.js';
import RankBadge from './RankBadge.jsx';
import WEngineArt from './WEngineArt.jsx';

const RANKS = ['S', 'A', 'B'];
const RANK_ORDER = { S: 0, A: 1, B: 2 };

// Beta W-Engines show only when the reader turns beta info on.
export default function WEnginesPage({ specialty: routeSpecialty, wEngineId }) {
  const beta = useShowBeta();
  const W_ENGINES = beta ? ALL_W_ENGINES : ALL_W_ENGINES.filter((w) => !w.beta);
  const picked = wEngineId ? W_ENGINE_BY_ID[wEngineId] : null;
  const selected = picked?.beta && !beta ? null : picked;
  const specialty = selected ? selected.specialty : SPECIALTY_BY_ID[routeSpecialty] ? routeSpecialty : 'all';
  const [rank, setRank] = useState('all');
  const [query, setQuery] = useState('');
  const [allUsers, setAllUsers] = useState(false);
  const counts = Object.fromEntries(
    SPECIALTIES.map((s) => [s.id, W_ENGINES.filter((w) => w.specialty === s.id).length]),
  );

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return W_ENGINES.filter(
      (w) =>
        (specialty === 'all' || w.specialty === specialty) &&
        (rank === 'all' || w.rank === rank) &&
        (!q ||
          w.name.toLowerCase().includes(q) ||
          (w.signatureOf && AGENT_BY_ID[w.signatureOf]?.name.toLowerCase().includes(q))),
    ).sort(
      (a, b) =>
        RANK_ORDER[a.rank] - RANK_ORDER[b.rank] ||
        (b.base?.max ?? 0) - (a.base?.max ?? 0) ||
        a.name.localeCompare(b.name),
    );
  }, [specialty, rank, query, beta]);

  const users = specialty === 'all' ? [] : AGENTS.filter((a) => a.specialty === specialty && !a.upcoming);

  return (
    <div className="page">
      <header className="page__head">
        <h2 className="page__title">W-Engines</h2>
        <p className="muted">
          An Agent can equip any W-Engine, but its passive only works when the W-Engine matches their specialty.
        </p>
        {ALL_W_ENGINES.some((w) => w.beta) && (
          <p className="muted small">
            <span className="card__tag card__tag--warn">Beta</span>{' '}
            {beta
              ? 'Showing W-Engines from beta information, which may change before release.'
              : 'Upcoming W-Engines from beta information are hidden.'}{' '}
            <button type="button" className="rec-btn" onClick={() => setShowBeta(!beta)}>
              {beta ? 'Hide beta info' : 'Show beta info'}
            </button>
          </p>
        )}
      </header>

      {selected && <WEngineDetail w={selected} onClose={() => navigate(`w-engines-${selected.specialty}`)} />}

      <div className="type-tabs" role="tablist" aria-label="Specialty">
        <a className="type-tab" role="tab" aria-selected={specialty === 'all'} href="#w-engines">
          All <span>{W_ENGINES.length}</span>
        </a>
        {SPECIALTIES.map((s) => (
          <a key={s.id} className="type-tab" role="tab" aria-selected={specialty === s.id} href={`#w-engines-${s.id}`}>
            <SpecialtyIcon specialty={s.id} size={18} />
            {s.name} <span>{counts[s.id]}</span>
          </a>
        ))}
      </div>

      {users.length > 0 && (
        <div className="wielders">
          <span className="mini-title">{SPECIALTY_BY_ID[specialty].name} Agents</span>
          <ul>
            {(allUsers ? users : users.slice(0, MINI_LIMIT)).map((a) => (
              <li key={a.id}>
                <a href={`#agent-${a.id}`} className="wielder">
                  <Portrait agent={a} size="sm" />
                  {a.name}
                </a>
              </li>
            ))}
            {users.length > MINI_LIMIT && (
              <li>
                <button
                  type="button"
                  className="wielder mates__more"
                  onClick={() => setAllUsers(!allUsers)}
                  aria-expanded={allUsers}
                >
                  {allUsers ? 'Show fewer' : `+${users.length - MINI_LIMIT} more`}
                </button>
              </li>
            )}
          </ul>
        </div>
      )}

      <div className="filters filters--page filters--row">
        <label className="sr-only" htmlFor="engine-search">
          Search W-Engines
        </label>
        <input
          id="engine-search"
          className="search search--inline"
          type="search"
          placeholder="Search name or Agent"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chips" role="group" aria-label="Filter by rank">
          <button className="chip" aria-pressed={rank === 'all'} onClick={() => setRank('all')}>
            Any rank
          </button>
          {RANKS.map((r) => (
            <button key={r} className="chip" aria-pressed={rank === r} onClick={() => setRank(rank === r ? 'all' : r)}>
              {r}-rank
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="empty">No W-Engines match these filters.</p>
      ) : (
        <ul className="arc-grid arc-grid--engines">
          {list.map((w) => {
            const sig = w.signatureOf && AGENT_BY_ID[w.signatureOf];
            return (
              <li
                key={w.id}
                className="arc-card arc-card--engine arc-card--link"
                aria-current={selected?.id === w.id ? 'true' : undefined}
                onClick={(e) => {
                  if (!e.target.closest('a, button')) navigate(`w-engine-${w.id}`);
                }}
              >
                <a className="arc-card__link" href={`#w-engine-${w.id}`}>
                  <span className="arc-card__icon">
                    <WEngineArt w={w} size={64} />
                  </span>
                  <span className="arc-card__top">
                    <h3 className="arc-card__name">
                      <NameWithRank name={w.name} rank={w.rank} />
                    </h3>
                    {specialty === 'all' && (
                      <span className="arc-card__type">
                        <SpecialtyTag specialty={w.specialty} size={15} />
                      </span>
                    )}
                    {(w.upcoming || w.provisional) && (
                      <span className="arc-card__tags">
                        {w.upcoming && <span className="card__tag">Upcoming</span>}
                        {w.provisional && <span className="card__tag card__tag--warn">Subject to change</span>}
                      </span>
                    )}
                  </span>
                </a>
                <dl className="gear-stats">
                  <div>
                    <dt>Base {w.base?.stat ?? 'stat'}</dt>
                    <dd>{w.base?.max ?? '—'}</dd>
                  </div>
                  <div>
                    <dt>{w.advanced?.stat ?? 'Advanced'}</dt>
                    <dd>{w.advanced?.max ?? '—'}</dd>
                  </div>
                </dl>
                {sig && (
                  <div className="arc-card__users">
                    <a href={`#agent-${sig.id}`} className="arc-user" title={`Signature: ${sig.name}`}>
                      <span className="arc-tag arc-tag--sig">Sig</span>
                      <Portrait agent={sig} size="sm" />
                      {shortName(sig)}
                    </a>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="muted small">Stats at level 60. “—” means not published yet.</p>
    </div>
  );
}

// The name with its rank badge flowing after it. The badge is tied to the last
// word so it can't wrap onto a line of its own, unless that word is so long
// the pair wouldn't fit a card anyway.
function NameWithRank({ name, rank }) {
  const cut = name.lastIndexOf(' ');
  const last = name.slice(cut + 1);
  const badge = <RankBadge rank={rank} size={16} />;
  if (last.length > 10)
    return (
      <>
        {name} {badge}
      </>
    );
  return (
    <>
      {cut > 0 ? `${name.slice(0, cut)} ` : ''}
      <span className="nowrap">
        {last} {badge}
      </span>
    </>
  );
}

// One W-Engine's details.
// The passive's text at a chosen Phase, with its exact numbers.
function PassiveAt({ w }) {
  const [phase, setPhase] = useState(1);
  const known = passiveTextAt(w, 5);
  return (
    <>
      {known && (
        <div className="chips" role="radiogroup" aria-label="Phase">
          {[1, 2, 3, 4, 5].map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              className="chip chip--small"
              aria-checked={p === phase}
              aria-pressed={p === phase}
              onClick={() => setPhase(p)}
            >
              P{p}
            </button>
          ))}
        </div>
      )}
      <ul>
        {passiveTextAt(w, phase).map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
      {!known && <p className="muted small">Phase 1 values. A higher Phase strengthens them.</p>}
    </>
  );
}

function WEngineDetail({ w, onClose }) {
  const sig = w.signatureOf && AGENT_BY_ID[w.signatureOf];
  const fits = AGENTS.filter((a) => a.specialty === w.specialty && a.id !== w.signatureOf && !a.upcoming);
  const mats = w.upcoming ? null : wEngineMaterials(w);
  return (
    <article className="detail detail--compact" aria-labelledby="engine-name">
      <header className="detail__head">
        <WEngineArt w={w} size={64} />
        <div className="detail__title">
          <p className="eyebrow">
            <span>
              {w.rank}-rank · <SpecialtyTag specialty={w.specialty} size={15} />
            </span>
            <span className="eyebrow__ver">Ver {w.version}</span>
          </p>
          <h2 id="engine-name" className="detail__name">
            {w.name}
          </h2>
        </div>
        <div className="detail__head-actions">
          <button className="btn btn--quiet detail__close" onClick={onClose} aria-label="Close details">
            ×
          </button>
        </div>
      </header>
      <dl className="facts">
        <div>
          <dt>Base {w.base?.stat ?? 'stat'}</dt>
          <dd>{w.base ? `${w.base.lv1} → ${w.base.max}` : 'Not published yet'}</dd>
        </div>
        <div>
          <dt>Advanced stat</dt>
          <dd>{w.advanced ? `${w.advanced.stat} ${w.advanced.lv1} → ${w.advanced.max}` : 'Not published yet'}</dd>
        </div>
        <div>
          <dt>Signature of</dt>
          <dd>{sig ? <a href={`#agent-${sig.id}`}>{sig.name}</a> : 'None'}</dd>
        </div>
        {w.event && (
          <div>
            <dt>How to get</dt>
            <dd>{w.event}</dd>
          </div>
        )}
      </dl>
      {w.passive && (
        <section className="passive-text">
          <h3 className="mini-title">Passive · {w.passive.name}</h3>
          <PassiveAt key={w.id} w={w} />
          <p className="muted small">Only {SPECIALTY_BY_ID[w.specialty]?.name} Agents get the passive.</p>
        </section>
      )}
      {w.provisional && (
        <p className="muted small">
          <span className="card__tag card__tag--warn">Subject to change</span> These stats are from{' '}
          {w.provisionalSource ?? 'test-server data'} ahead of its release and may change before Version {w.version}{' '}
          goes live.
        </p>
      )}
      {mats && (
        <section className="mats">
          <h3 className="mini-title">Materials · level 1 → 60</h3>
          <MatList items={mats} />
          {w.rank !== 'S' && (
            <p className="muted small mats__foot">
              EXP: W-Engine Energy Modules, Power Supplies or Batteries (fewer than an S-rank needs).
            </p>
          )}
        </section>
      )}
      {fits.length > 0 && (
        <>
          <h3 className="mini-title">Other {SPECIALTY_BY_ID[w.specialty]?.name} Agents who can use its passive</h3>
          <MiniAgents ids={fits.map((a) => a.id)} full />
        </>
      )}
    </article>
  );
}
