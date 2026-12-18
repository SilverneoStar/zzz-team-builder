// Tools: Agent collection and Worth pulling. Tick owned Agents, see which missing ones would add the most.
import PullTag, { TagStyleSwitch } from './PullTag.jsx';
import { useTagStyle } from '../lib/tagStyle.js';
import { useMemo, useState } from 'react';
import { FREE_FOR_NOW, FREE_FROM, shortName } from '../data/game.js';
import {
  COLLECTION,
  bannerVerdicts,
  loadOwned,
  loadWanted,
  saveOwned,
  saveWanted,
  wantedGuide,
  worthPulling,
} from '../lib/collection.js';
import { engineChoices } from '../lib/wCheck.js';
import AccountPanel from './AccountPanel.jsx';
import Fold from './Fold.jsx';
import Carousel from './Carousel.jsx';
import WantedGuides, { AgentGuide, CopiesEditor } from './WantedGuides.jsx';
import { allMyBuilds } from '../lib/myBuilds.js';
import Portrait from './Portrait.jsx';
import { availabilityLine } from '../lib/availability.js';

const HOW = {
  now: 'On a banner now',
  soon: 'Banner announced',
  limited: 'Limited: wait for a rerun',
  custom: 'Limited, or your pick on a lost 50/50',
  newpick: 'Limited, or a new-player pick',
  'offer-paid': 'In a paid event (top-ups)',
  'offer-free': 'In a free event',
  standard: 'Standard: Stable Channel, or your pick on a lost 50/50',
  'a-rank': 'A-Rank: any channel, or the Signal Shop',
  free: 'Free',
  upcoming: 'Upcoming',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (d) => {
  const [y, m, dd] = d.split('-').map(Number);
  return `${dd} ${MONTHS[m - 1]} ${y}`;
};
function howLabel(p) {
  const id = p.agent.id;
  if (p.how === 'free' && FREE_FOR_NOW[id])
    return `Free until ${day(FREE_FOR_NOW[id].until)} (${FREE_FOR_NOW[id].how}), then limited`;
  if (p.how === 'free' && FREE_FROM[id]) return `Free: from ${FREE_FROM[id]}`;
  return HOW[p.how];
}

// The total pull value, as a tier tag or a plain number.
function TotalNote({ value }) {
  const style = useTagStyle();
  return style === 'classic' ? (
    <>
      Total {value} out of 100: 70 or more is worth pulling, 45–69 your call, under 45 better saved for another. Bonuses
      can take it past the factors’ total, capped at 100.
    </>
  ) : (
    <>
      Total {value}%: 85% or more is highly recommended, 70–84% recommended, 55–69% worth considering, 45–54% optional,
      and under 45% better saved for another. Bonuses can take it past the factors’ total, capped at 100.
    </>
  );
}

// A banner's pull value tag.
function PullBadge({ pull }) {
  return <PullTag pull={pull} title="Pull value: how well this banner suits your account, out of 100%" />;
}

// The detail behind a verdict, folded away until asked for: the reasons, the
// teammates they work best with, and how the value is worked out.
function PullDetails({ pull, wait, agentId, onChange, guide }) {
  if (!pull?.parts) return null;
  return (
    <details className="pullwhy">
      <summary>Why</summary>
      <div className="pullwhy__cols">
        <section className="pullwhy__col">
          <p className="pullwhy__h">Reasons</p>
          <ul className="pullwhy__reasons">
            {pull.why.map((w) => (
              <li key={w}>{w}</li>
            ))}
            {wait && <li>Worth saving for {shortName(wait.agent)} instead.</li>}
            {pull.needs && (
              <li>
                Works best with {pull.needs.text}.{' '}
                {pull.needs.yours.length
                  ? `Yours: ${pull.needs.yours.slice(0, 4).map(shortName).join(', ')}${
                      pull.needs.yours.length > 4 ? ` and ${pull.needs.yours.length - 4} more` : ''
                    }.`
                  : 'You don’t have one yet.'}
              </li>
            )}
          </ul>
        </section>
        <section className="pullwhy__col">
          <p className="pullwhy__h">How it’s worked out</p>
          <ul>
            {pull.parts
              .filter((x) => x.bonus == null)
              .map((x) => (
                <li key={x.label}>
                  <span>{x.label}</span>
                  <span className="pullwhy__bar" aria-hidden="true">
                    <span style={{ width: `${(x.points / x.max) * 100}%` }} />
                  </span>
                  <b>
                    {Math.round(x.points)} / {x.max}
                  </b>
                </li>
              ))}
          </ul>
          {pull.parts.some((x) => x.bonus != null) && (
            <>
              <p className="pullwhy__h pullwhy__sub">Bonuses and penalties</p>
              <ul>
                {pull.parts
                  .filter((x) => x.bonus != null)
                  .map((x) => (
                    <li key={x.label} className={x.bonus < 0 ? 'is-bonus is-minus' : 'is-bonus'}>
                      <span>{x.label}</span>
                      <b>{x.bonus > 0 ? `+${x.bonus}` : `−${-x.bonus}`}</b>
                    </li>
                  ))}
              </ul>
            </>
          )}
          <p className="muted small pullwhy__total">
            <TotalNote value={pull.value} />
          </p>
        </section>
      </div>
      <div className="pullwhy__more">
        {pull.copy && agentId && (
          <CopiesEditor agentId={agentId} options={engineChoices(agentId)} onChange={onChange} />
        )}
        {/* The same details as Agents you want: they're part of what the value weighs. */}
        {guide && <AgentGuide guide={guide} onChange={onChange} copies={false} />}
      </div>
    </details>
  );
}

// "Agent collection" under Tools: tap Agents you've recruited, see who's
// missing, and which missing ones would complete the most recommended teams
// with the Agents you already have.
// mode 'pulls' is the Worth pulling tool (#worth-pulling): the same marks,
// showing only the pull advice.
export default function AgentCollection({ buildsVersion = 0, mode = 'collection' }) {
  const fromBuilds = useMemo(
    () => new Set(allMyBuilds().map((b) => b.agentId)),
    [buildsVersion], // eslint-disable-line react-hooks/exhaustive-deps
  );
  // First visit: start from the Agents you have builds for.
  const [owned, setOwned] = useState(() => loadOwned() ?? new Set(fromBuilds));
  const [wanted, setWanted] = useState(loadWanted);
  // What a tap marks: recruited, or wanted (to pull or build later).
  const [mark, setMark] = useState('owned');
  const pullsOnly = mode === 'pulls';
  const [view, setView] = useState(pullsOnly ? 'pulls' : 'all');
  const [note, setNote] = useState('');

  const update = (next) => {
    setOwned(next);
    if (!saveOwned(next)) setNote('Couldn’t save in this browser.');
  };
  const toggleOwned = (id) => {
    const next = new Set(owned);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    update(next);
  };
  const toggleWanted = (id) => {
    const next = new Set(wanted);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setWanted(next);
    if (!saveWanted(next)) setNote('Couldn’t save in this browser.');
  };
  const toggle = (id) => (mark === 'wanted' ? toggleWanted(id) : toggleOwned(id));

  const released = COLLECTION.filter((a) => !a.upcoming);
  const got = released.filter((a) => owned.has(a.id)).length;
  // Whether paid events (top-ups) count: off unless the player says they spend.
  const [paid, setPaid] = useState(() => {
    try {
      return localStorage.getItem('zzz-team-builder:countPaid') === '1';
    } catch {
      return false;
    }
  });
  const togglePaid = (v) => {
    setPaid(v);
    try {
      localStorage.setItem('zzz-team-builder:countPaid', v ? '1' : '0');
    } catch {
      /* not remembered */
    }
  };
  // Wide: more Agents; deep: more copies of the ones you have.
  const [style, setStyleState] = useState(() => {
    try {
      return localStorage.getItem('zzz-team-builder:pullStyle') === 'deep' ? 'deep' : 'wide';
    } catch {
      return 'wide';
    }
  });
  const setStyle = (v) => {
    setStyleState(v);
    try {
      localStorage.setItem('zzz-team-builder:pullStyle', v);
    } catch {
      /* not remembered */
    }
  };
  // Bumped when Your account changes, so the advice re-reads it.
  const [accVersion, setAccVersion] = useState(0);
  const bump = () => setAccVersion((v) => v + 1);
  const picks = useMemo(() => worthPulling(owned, { paid, style }).slice(0, 10), [owned, paid, style, accVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const banners = useMemo(() => bannerVerdicts(owned, { paid, style }), [owned, paid, style, accVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  // The Agents-you-want details for each banner, shown under its Why.
  const bannerGuides = useMemo(
    () =>
      Object.fromEntries(
        banners
          .map((b) => [b.entry.agent.id, wantedGuide(b.entry.agent.id, owned, { paid, style })])
          .filter(([, g]) => g),
      ),
    [banners], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const guides = useMemo(
    () => [...wanted].map((id) => wantedGuide(id, owned, { paid, style })).filter(Boolean),
    [wanted, owned, paid, style, accVersion], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const shown =
    view === 'got'
      ? COLLECTION.filter((a) => owned.has(a.id))
      : view === 'missing'
        ? COLLECTION.filter((a) => !owned.has(a.id))
        : view === 'wanted'
          ? COLLECTION.filter((a) => wanted.has(a.id))
          : COLLECTION;
  const unsynced = [...fromBuilds].filter((id) => !owned.has(id));

  return (
    <section className="collection" aria-label={pullsOnly ? 'Worth pulling' : 'Agent collection'}>
      <div className="collection__head">
        <h3 className="myagents__h">{pullsOnly ? 'Worth pulling' : 'Agent collection'}</h3>
        <span className="collection__count">
          <b>{got}</b> / {released.length} recruited
        </span>
      </div>
      {pullsOnly ? (
        <p className="muted small">
          Which banners suit your account, how far to take the Agents you want, and the missing Agents that fit best. It
          reads the Agents you’ve marked in the <a href="#collection">Agent collection</a>.
        </p>
      ) : (
        <p className="muted small">
          Tap the Agents you’ve recruited, or switch to Wanted and tap the ones you’d like to pull or build later (the
          disc checker uses both). Kept in this browser only.
          {unsynced.length > 0 && (
            <>
              {' '}
              <button
                type="button"
                className="btn btn--quiet btn--small"
                onClick={() => update(new Set([...owned, ...fromBuilds]))}
              >
                Add {unsynced.length} from my builds
              </button>
            </>
          )}
        </p>
      )}
      {note && (
        <p className="small" role="status">
          {note}
        </p>
      )}

      {!pullsOnly && (
        <>
          <div className="chips collection__mark" role="group" aria-label="A tap marks">
            <span className="muted small">Tap marks</span>
            <button type="button" className="chip" aria-pressed={mark === 'owned'} onClick={() => setMark('owned')}>
              ✓ Recruited
            </button>
            <button type="button" className="chip" aria-pressed={mark === 'wanted'} onClick={() => setMark('wanted')}>
              ♥ Wanted
            </button>
          </div>
          <div className="chips" role="group" aria-label="Show">
            {[
              ['all', 'All'],
              ['got', 'Recruited'],
              ['missing', 'Missing'],
              ['wanted', `Wanted${wanted.size ? ` (${wanted.size})` : ''}`],
            ].map(([id, label]) => (
              <button key={id} type="button" className="chip" aria-pressed={view === id} onClick={() => setView(id)}>
                {label}
              </button>
            ))}
          </div>
          <p className="small">
            Which to pull next? See <a href="#worth-pulling">Worth pulling</a>.
          </p>
        </>
      )}

      {view === 'pulls' && (
        <Fold id="account" sticker="mascot.svg" title="Your account" sub="so the advice matches your copies">
          <AccountPanel onChange={bump} onRecruited={(ids) => update(new Set([...owned, ...ids]))} />
        </Fold>
      )}
      {view === 'pulls' && banners.length > 0 && (
        <Fold
          id="pullskip"
          sticker="matcha/starry.webp"
          title="Pull or skip"
          sub="banners running now and announced"
          count={banners.length}
        >
          <div className="pullpanel">
            <div className="pullpanel__opts">
              <div className="chips" role="radiogroup" aria-label="How you like to pull">
                {[
                  ['wide', 'Wide: more Agents'],
                  ['deep', 'Deep: more copies'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    className="chip chip--small"
                    aria-checked={style === id}
                    aria-pressed={style === id}
                    onClick={() => setStyle(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <TagStyleSwitch />
              <label className="pullpanel__paid small">
                <input type="checkbox" checked={paid} onChange={(ev) => togglePaid(ev.target.checked)} /> Count paid
                events (top-ups)
              </label>
            </div>
            <ul>
              {banners.map(({ entry: e, pull, wait }) => (
                <li key={e.agent.id}>
                  <Portrait agent={e.agent} size="sm" />
                  <div>
                    <b>{e.agent.name}</b> <PullBadge pull={pull} />
                    <p className="small muted pullpanel__when">{availabilityLine(e.avail)}</p>
                    {(pull?.summary || pull?.why?.length > 0) && (
                      <p className="small pullpanel__sum">{pull?.summary ?? pull.why[0]}</p>
                    )}
                    <PullDetails
                      pull={pull}
                      wait={wait}
                      agentId={e.agent.id}
                      onChange={bump}
                      guide={bannerGuides[e.agent.id]}
                    />
                  </div>
                </li>
              ))}
            </ul>
            {got < 8 && <p className="small muted">Mark more of your Agents for a better read.</p>}
            <p className="small pullpanel__note">
              These verdicts are only a guide: everyone’s roster, budget and goals differ, and you don’t need to spend
              to enjoy the game. If you like an Agent, pull for them anyway: their teammates can come later, and many
              teams work with standard, free or A-Rank Agents, or ones still to come, not only reruns.
            </p>
          </div>
        </Fold>
      )}
      {view === 'pulls' && guides.length > 0 && (
        <Fold
          id="wanted"
          sticker="matcha/heart.webp"
          title="Agents you want"
          sub="making the most of them"
          count={guides.length}
        >
          <WantedGuides guides={guides} onChange={bump} />
        </Fold>
      )}
      {view === 'pulls' ? (
        <Fold
          id="missing"
          sticker="stickers/cortado-chill.webp"
          title="Missing Agents"
          sub="the ones that fit your account best"
          count={picks.length || null}
        >
          {picks.length ? (
            <Carousel label="Missing Agents" perView={1} perViewWide={2}>
              {picks.map((p) => (
                <div key={p.agent.id} className="collection__pick">
                  <button
                    type="button"
                    className="collection__tile is-missing"
                    onClick={() => toggleOwned(p.agent.id)}
                    title="Tap once recruited"
                  >
                    <Portrait agent={p.agent} size="md" />
                  </button>
                  <div>
                    <b>{p.agent.name}</b>
                    <span className={`collection__how is-${p.how}`}>{howLabel(p)}</span>
                    <PullBadge pull={p.pull} />
                    <p className="small">
                      {p.teams.length > 0
                        ? `Completes ${p.teams.length} recommended team${p.teams.length > 1 ? 's' : ''} with your Agents${
                            p.partners.length ? `, most with ${p.partners.slice(0, 3).map(shortName).join(', ')}` : ''
                          }.`
                        : ''}
                      {p.listedBy.length === 1 && ` On ${shortName(p.listedBy[0])}’s best-team list.`}
                      {p.listedBy.length > 1 &&
                        ` On the best-team lists of ${p.listedBy.slice(0, 3).map(shortName).join(', ')}${
                          p.listedBy.length > 3 ? ` and ${p.listedBy.length - 3} more` : ''
                        } of yours.`}
                    </p>
                    {p.offers.map((o) => (
                      <p key={o.text} className={`small collection__when is-${o.state === 'now' ? 'offer' : o.state}`}>
                        {o.text}
                      </p>
                    ))}
                    {availabilityLine(p.avail) ? (
                      <p className={`small collection__when is-${p.avail.state}`}>{availabilityLine(p.avail)}</p>
                    ) : (
                      p.agent.available && <p className="muted small">{p.agent.available}</p>
                    )}
                    <PullDetails pull={p.pull} />
                  </div>
                </div>
              ))}
            </Carousel>
          ) : (
            <p className="muted small">
              Tap the Agents you have first, and this lists the missing ones that fit your account best.
            </p>
          )}
          <p className="muted small">
            Ranked by how many recommended teams they’d complete with Agents you have, and how many of your Agents list
            them as a best teammate, weighed by banner, meta and the rest (see a banner’s Why). Tap a portrait once
            you’ve recruited them.
          </p>
        </Fold>
      ) : (
        <ul className="collection__grid">
          {shown.map((a) => {
            const has = owned.has(a.id);
            const want = wanted.has(a.id);
            return (
              <li key={a.id}>
                <button
                  type="button"
                  className={`collection__tile${has ? ' is-got' : ' is-missing'}${want ? ' is-wanted' : ''}${a.upcoming ? ' is-soon' : ''}`}
                  aria-pressed={mark === 'wanted' ? want : has}
                  onClick={() => toggle(a.id)}
                  title={
                    mark === 'wanted'
                      ? `${a.name}: ${want ? 'wanted (tap to undo)' : 'tap to mark as wanted'}`
                      : has
                        ? `${a.name}: recruited (tap to undo)`
                        : `${a.name}: tap once recruited`
                  }
                >
                  <Portrait agent={a} size="md" />
                  {has && (
                    <span className="collection__tick" aria-hidden="true">
                      ✓
                    </span>
                  )}
                  {want && (
                    <span className="collection__want" aria-label="Wanted">
                      ♥
                    </span>
                  )}
                  {a.upcoming && <span className="collection__soon">{a.version ?? 'Soon'}</span>}
                  <span className="collection__name">{shortName(a)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
