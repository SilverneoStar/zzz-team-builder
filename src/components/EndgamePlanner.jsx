// Endgame › Endgame Planner (#endgame-planner): pick a boss or Shiyu room, a
// buff and a team, and see how well the team should do, with what helps and
// what holds it back. The scoring is in lib/planner.js.
import { useEffect, useMemo, useState } from 'react';
import { AGENTS, AGENT_BY_ID, BANGBOO, W_ENGINES, discSets, shortName } from '../data/game.js';
import { discBonuses, normaliseDiscs } from '../lib/discs.js';
import { withSets } from '../lib/setCompare.js';
import { DEADLY_ASSAULT, SHIYU_DEFENSE } from '../data/endgame.js';
import { useShowBeta } from '../lib/betaInfo.js';
import { bestBuff, suggestTeams } from '../lib/endgame.js';
import { defaultLoadout, estimateFromRuns, planTeam } from '../lib/planner.js';
import { BETA_POTENTIAL, MAX_POTENTIAL, ROMAN, hasPotential } from '../data/potentials.js';
import { loadState } from '../lib/storage.js';
import { loadoutOf } from '../lib/teamsReducer.js';
import { recommendedTeam } from '../lib/builds.js';
import Carousel from './Carousel.jsx';
import Portrait from './Portrait.jsx';

const SKILL_FILES = import.meta.glob('../data/skills/*.json', { import: 'default' });
const KEY = 'zzz-team-builder:planner';
const BASE = import.meta.env.BASE_URL;
// The reader's own results, per target: { [targetId]: [{ ids, bangboo, buff, score, at }] }.
const RUNS_KEY = 'zzz-team-builder:runs';
const loadRuns = () => {
  try {
    return JSON.parse(localStorage.getItem(RUNS_KEY)) ?? {};
  } catch {
    return {};
  }
};

// Every target the planner covers: the Deadly Assault bosses, the Adversity boss and the Shiyu rooms.
function targets() {
  const da = DEADLY_ASSAULT.bosses.map((b, i) => ({
    id: b.id,
    group: DEADLY_ASSAULT.label,
    label: `Boss ${i + 1}: ${b.name}`,
    target: b,
    buffs: DEADLY_ASSAULT.buffs,
    pick: true,
    stars: DEADLY_ASSAULT.stars,
  }));
  const bonus = DEADLY_ASSAULT.bonus?.name
    ? [
        {
          id: 'da-bonus',
          group: DEADLY_ASSAULT.label,
          label: `Adversity: ${DEADLY_ASSAULT.bonus.name}`,
          target: DEADLY_ASSAULT.bonus,
          buffs: DEADLY_ASSAULT.buffs,
          pick: true,
          stars: [10000, 20000, 30000],
        },
      ]
    : [];
  const stage = SHIYU_DEFENSE.stages.at(-1);
  const rooms = stage.sides.map((s, i) => ({
    id: `sd-${i}`,
    group: SHIYU_DEFENSE.label,
    label: `Room ${i + 1}: ${s.name}`,
    target: s,
    buffs: [...(stage.buffs ?? []), ...(s.buffs ?? [])],
    pick: false,
    ranks: stage.ranks,
  }));
  return [...da, ...bonus, ...rooms];
}

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
};

// Stars as filled and empty marks, halves rounded up for the range.
function Stars({ n }) {
  return (
    <span className="plan__stars" aria-label={`${n} stars`}>
      {[1, 2, 3].map((i) => (
        <i key={i} className={n >= i ? 'is-on' : n >= i - 0.5 ? 'is-half' : ''} aria-hidden="true">
          ★
        </i>
      ))}
    </span>
  );
}

// One card of the breakdown: a part's points and its lines.
function PartCard({ part }) {
  return (
    <div className="plan__card">
      <div className="plan__card-head">
        <b>{part.label}</b>
        <span>
          {Math.round(part.points)} / {part.max}
        </span>
      </div>
      <span className="plan__meter" aria-hidden="true">
        <i style={{ width: `${(part.points / part.max) * 100}%` }} />
      </span>
      <ul className="setcmp__piece-fx">
        {part.lines.map((l, i) => (
          <li key={i} className={l.ok === false ? 'is-off' : 'is-on'}>
            <span aria-hidden="true">{l.ok === true ? '✓' : l.ok === false ? '✕' : '•'}</span> {l.text}
            {l.why && <em> · {l.why}</em>}
          </li>
        ))}
      </ul>
    </div>
  );
}

const SOURCE = { yours: 'Your build', recommended: 'Recommended', team: 'Your team' };

// One member: the Agent, then their Mindscape, W-Engine and Phase.
function Member({ id, lo, agents, onAgent, onGear, showBeta }) {
  const a = AGENT_BY_ID[id];
  // Potential: only for Agents who have it (beta ones while beta info is shown).
  const pot = a && hasPotential(a.id) && (!BETA_POTENTIAL.has(a.id) || showBeta);
  // The Drive Disc sets on this loadout: its 4-piece and the other 2-piece.
  const sets = useMemo(() => {
    const { four, twos } = discBonuses(normaliseDiscs(lo?.discs ?? []));
    return { four, two: twos.find((t) => t !== four) ?? null };
  }, [lo?.discs]);
  const onSets = (four, two) => four && two && onGear({ discs: withSets(lo, four, two).discs });
  const engines = useMemo(
    () =>
      a
        ? W_ENGINES.filter((w) => w.specialty === a.specialty || w.id === lo?.wEngine).sort((x, y) =>
            x.rank === y.rank ? x.name.localeCompare(y.name) : x.rank === 'S' ? -1 : 1,
          )
        : [],
    [a, lo?.wEngine],
  );
  return (
    <div className="plan__member">
      <div className="plan__member-top">
        {a ? <Portrait agent={a} size="sm" /> : <span className="plan__member-empty" aria-hidden="true" />}
        <select aria-label="Agent" value={id ?? ''} onChange={(e) => onAgent(e.target.value || null)}>
          <option value="">Pick an Agent</option>
          {agents.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </div>
      {a && lo && (
        <div className="plan__gear">
          <select
            aria-label="Mindscape"
            value={lo.mindscape ?? 0}
            onChange={(e) => onGear({ mindscape: Number(e.target.value) })}
          >
            {[0, 1, 2, 3, 4, 5, 6].map((m) => (
              <option key={m} value={m}>
                M{m}
              </option>
            ))}
          </select>
          <select
            aria-label="W-Engine"
            value={lo.wEngine ?? ''}
            onChange={(e) => onGear({ wEngine: e.target.value || null })}
          >
            <option value="">No W-Engine</option>
            {engines.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Phase"
            value={lo.refinement ?? 1}
            onChange={(e) => onGear({ refinement: Number(e.target.value) })}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                P{n}
              </option>
            ))}
          </select>
          {pot && (
            <select
              aria-label="Potential"
              value={lo.potential ?? 0}
              onChange={(e) => onGear({ potential: Number(e.target.value) })}
            >
              {Array.from({ length: MAX_POTENTIAL + 1 }, (_, n) => (
                <option key={n} value={n}>
                  {n ? `Pot. ${ROMAN[n]}` : 'No Pot.'}
                </option>
              ))}
            </select>
          )}
          <span className="plan__source">{SOURCE[lo.source] ?? 'Edited'}</span>
        </div>
      )}
      {a && lo && (
        <div className="plan__discs">
          <select
            aria-label="4-piece Drive Disc set"
            value={sets.four ?? ''}
            onChange={(e) => onSets(e.target.value, sets.two)}
          >
            {!sets.four && <option value="">No 4-piece</option>}
            {discSets().map((d) => (
              <option key={d.id} value={d.id}>
                4 · {d.name}
              </option>
            ))}
          </select>
          <select
            aria-label="2-piece Drive Disc set"
            value={sets.two ?? ''}
            onChange={(e) => onSets(sets.four, e.target.value)}
          >
            {!sets.two && <option value="">No 2-piece</option>}
            {discSets()
              .filter((d) => d.id !== sets.four)
              .map((d) => (
                <option key={d.id} value={d.id}>
                  2 · {d.name}
                </option>
              ))}
          </select>
        </div>
      )}
    </div>
  );
}

// Hook: the skill data for a set of Agents, loaded on demand and kept.
function useKits(ids) {
  const [kits, setKits] = useState({});
  const key = [...new Set(ids)].filter(Boolean).sort().join('|');
  useEffect(() => {
    let live = true;
    const want = key.split('|').filter((id) => id && !(id in kits));
    if (!want.length) return undefined;
    Promise.all(
      want.map((id) => (SKILL_FILES[`../data/skills/${id}.json`]?.() ?? Promise.resolve(null)).then((k) => [id, k])),
    ).then((pairs) => live && setKits((old) => ({ ...old, ...Object.fromEntries(pairs) })));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return kits;
}

export default function EndgamePlanner({ onLoadTeam }) {
  const showBeta = useShowBeta();
  const list = useMemo(() => targets(), []);
  const saved = useMemo(load, []);
  const [targetId, setTargetId] = useState(() => (list.some((t) => t.id === saved.target) ? saved.target : list[0].id));
  const t = list.find((x) => x.id === targetId) ?? list[0];
  const [buffId, setBuffId] = useState(null);
  const buff = useMemo(
    () => (t.pick ? (t.buffs.find((b) => b.id === buffId) ?? bestBuff(t.target, t.buffs) ?? t.buffs[0]) : null),
    [t, buffId],
  );
  const buffs = useMemo(() => (t.pick ? (buff ? [buff] : []) : t.buffs), [t, buff]);
  const suggested = useMemo(() => suggestTeams(t.target, buffs, 4), [t, buffs]);
  const [team, setTeam] = useState(() =>
    saved.members?.length === 3 && saved.members.every(Boolean)
      ? { members: saved.members, bangboo: saved.bangboo ?? null, loadouts: null, from: null }
      : { members: suggested[0]?.ids ?? [null, null, null], bangboo: null, loadouts: null, from: null },
  );
  const agents = useMemo(
    () => AGENTS.filter((a) => !a.beta || showBeta).sort((x, y) => x.name.localeCompare(y.name)),
    [showBeta],
  );
  const mine = useMemo(
    () =>
      (loadState()?.teams ?? [])
        .filter((x) => x.members.filter(Boolean).length === 3)
        .map((x) => ({
          id: `mine:${x.id}`,
          label: x.name,
          members: x.members,
          bangboo: x.bangboo,
          loadouts: Object.fromEntries(x.members.map((id) => [id, { ...loadoutOf(x, id), source: 'team', core: 6 }])),
        })),
    [],
  );
  const [runs, setRuns] = useState(loadRuns);
  const myRuns = useMemo(() => runs[targetId] ?? [], [runs, targetId]);
  const [scoreInput, setScoreInput] = useState('');
  const kits = useKits([...team.members, ...suggested.flatMap((s) => s.ids), ...myRuns.flatMap((r) => r.ids)]);
  const plan = useMemo(
    () => (team.members.every(Boolean) ? planTeam(t.target, buffs, team, kits) : null),
    [t, buffs, team, kits],
  );
  const others = useMemo(
    () =>
      suggested
        .map((s) => ({ s, p: planTeam(t.target, buffs, { members: s.ids, bangboo: null }, kits) }))
        .filter((x) => x.p)
        .sort((a, b) => b.p.total - a.p.total),
    [suggested, t, buffs, kits],
  );
  const estimate = useMemo(
    () =>
      t.stars
        ? estimateFromRuns(
            plan,
            myRuns,
            (r) => planTeam(t.target, buffs, { members: r.ids, bangboo: r.bangboo ?? null }, kits),
            t.stars,
          )
        : null,
    [plan, myRuns, t, buffs, kits],
  );
  const saveRuns = (next) => {
    setRuns(next);
    try {
      localStorage.setItem(RUNS_KEY, JSON.stringify(next));
    } catch {
      /* not remembered */
    }
  };
  const logRun = () => {
    const score = Math.round(Number(String(scoreInput).replace(/[^\d.]/g, '')));
    if (!score || !team.members.every(Boolean)) return;
    const run = { ids: team.members, bangboo: team.bangboo, buff: buff?.id ?? null, score, at: Date.now() };
    saveRuns({ ...runs, [targetId]: [...myRuns, run] });
    setScoreInput('');
  };
  const dropRun = (at) => saveRuns({ ...runs, [targetId]: myRuns.filter((r) => r.at !== at) });
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ target: targetId, members: team.members, bangboo: team.bangboo }));
    } catch {
      /* not remembered */
    }
  }, [targetId, team]);

  const setMember = (i, id) =>
    setTeam((x) => ({ ...x, from: null, members: x.members.map((m, j) => (j === i ? id : m)) }));
  // Each member's gear: a change made here, else their saved or recommended build.
  const loOf = (id) => team.loadouts?.[id] ?? defaultLoadout(id);
  const setGear = (id, patch) =>
    setTeam((x) => ({
      ...x,
      loadouts: {
        ...(x.loadouts ?? {}),
        [id]: { ...(x.loadouts?.[id] ?? defaultLoadout(id)), ...patch, source: 'edited' },
      },
    }));
  const bestOther = others[0]?.p.total ?? null;
  const thresholds = t.stars
    ? t.stars.map((v, i) => `${'★'.repeat(i + 1)} ${v.toLocaleString('en')}`).join(' · ')
    : t.ranks?.map(([r, v]) => `${r} ${v.toLocaleString('en')}`).join(' · ');

  return (
    <section className="eg-mode plan">
      <h3 className="section-title eg-mode__title">Endgame Planner</h3>
      <p className="muted small">
        Pick a boss and a team to see how well it should do: weaknesses, what the boss does, the buff, synergy and the
        squad’s buffs and debuffs. Boss HP isn’t public, so this rates how well the team fits, not exact damage.
      </p>
      <div className="plan__pickers">
        <label className="setcmp__field">
          <span>Boss</span>
          <select
            value={targetId}
            onChange={(e) => {
              // A new boss starts with its top suggested team, unless the reader picked their own.
              const next = list.find((x) => x.id === e.target.value);
              setTargetId(next.id);
              setBuffId(null);
              if (!team.from || team.from.startsWith('s:')) {
                const nb = next.pick
                  ? [bestBuff(next.target, next.buffs) ?? next.buffs[0]].filter(Boolean)
                  : next.buffs;
                const top = suggestTeams(next.target, nb, 1)[0];
                if (top) setTeam({ members: top.ids, bangboo: null, loadouts: null, from: `s:${top.ids.join()}` });
              }
            }}
          >
            {[...new Set(list.map((x) => x.group))].map((g) => (
              <optgroup key={g} label={g}>
                {list
                  .filter((x) => x.group === g)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.label}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        {t.pick && (
          <label className="setcmp__field">
            <span>Buff</span>
            <select value={buff?.id ?? ''} onChange={(e) => setBuffId(e.target.value)}>
              {t.buffs.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                  {b.id === t.target.buff ? ' (suggested)' : ''}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="plan__target">
        {t.target.art && <img src={`${BASE}${t.target.art}`} alt="" loading="lazy" />}
        <div>
          <b>{t.target.name}</b>
          <span className="muted small">
            Weak: {t.target.weak.join(', ') || 'none'} · Resists: {t.target.resist.join(', ') || 'none'}
            {t.target.suits?.length ? ` · Good types: ${t.target.suits.join(', ')}` : ''}
            {t.target.tough?.length ? ` · Tough on: ${t.target.tough.map((x) => x.specialty).join(', ')}` : ''}
            {t.target.tanky ? ' · Tankier than the main bosses' : ''}
          </span>
          {!t.pick && t.buffs.length > 0 && (
            <span className="muted small">Room buff: {t.buffs.map((b) => b.text.join(' ')).join(' ')}</span>
          )}
          <span className="muted small">{thresholds}</span>
        </div>
      </div>

      <div className="plan__team">
        <label className="setcmp__field">
          <span>Load a team</span>
          <select
            value={team.from ?? ''}
            onChange={(e) => {
              const v = e.target.value;
              const s = suggested.find((x) => `s:${x.ids.join()}` === v);
              const m = mine.find((x) => x.id === v);
              if (s) setTeam({ members: s.ids, bangboo: null, loadouts: null, from: v });
              if (m) setTeam({ members: m.members, bangboo: m.bangboo, loadouts: m.loadouts, from: v });
            }}
          >
            <option value="">Pick below or load one</option>
            <optgroup label="Suggested for this boss">
              {suggested.map((x) => (
                <option key={x.ids.join()} value={`s:${x.ids.join()}`}>
                  {x.ids.map((id) => shortName(AGENT_BY_ID[id])).join(', ')}
                </option>
              ))}
            </optgroup>
            {mine.length > 0 && (
              <optgroup label="Your teams">
                {mine.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.label}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </label>
        <div className="plan__members">
          {[0, 1, 2].map((i) => (
            <Member
              key={i}
              id={team.members[i]}
              lo={team.members[i] ? loOf(team.members[i]) : null}
              agents={agents}
              onAgent={(id) => setMember(i, id)}
              onGear={(patch) => setGear(team.members[i], patch)}
              showBeta={showBeta}
            />
          ))}
          <label className="setcmp__field plan__bangboo">
            <span>Bangboo</span>
            <select
              value={team.bangboo ?? ''}
              onChange={(e) => setTeam((x) => ({ ...x, bangboo: e.target.value || null }))}
            >
              <option value="">None</option>
              {BANGBOO.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {!team.members.every(Boolean) ? (
        <p className="muted small">Pick three Agents to plan.</p>
      ) : !plan ? (
        <p className="muted small">This team has no damage dealer, so there’s nothing to plan.</p>
      ) : (
        <>
          <div className={`setcmp__verdict plan__verdict${plan.outlook.stars >= 2.5 ? ' is-A' : ''}`} role="status">
            <div className="plan__score">
              <b>{plan.total}</b>
              <span>/ 100</span>
            </div>
            <div>
              <b>{plan.outlook.label}</b>
              <Stars n={plan.outlook.stars} />
              <span>
                Main damage dealer: {shortName(AGENT_BY_ID[plan.main])}.
                {bestOther != null &&
                  (plan.total >= bestOther
                    ? ' On par with or above the suggested teams.'
                    : ` The best suggested team scores ${bestOther}.`)}
              </span>
            </div>
            {onLoadTeam && (
              <button
                type="button"
                className="btn plan__load"
                onClick={() => {
                  const rec = recommendedTeam(plan.ids[0], plan.ids);
                  onLoadTeam({ ...rec, bangboo: team.bangboo ?? rec.bangboo });
                }}
              >
                Load in builder
              </button>
            )}
          </div>
          {t.stars && (
            <div className="plan__runs">
              <div className="plan__runs-head">
                <b>Your results</b>
                {estimate ? (
                  <span>
                    {estimate.same ? 'Your best with this team: ' : 'Likely with this team: '}
                    <b>
                      {estimate.same
                        ? estimate.from.score.toLocaleString('en')
                        : `${estimate.low.toLocaleString('en')} to ${estimate.high.toLocaleString('en')}`}
                    </b>{' '}
                    <Stars n={estimate.stars} />
                  </span>
                ) : (
                  <span className="muted small">Log a score to turn the rating into points.</span>
                )}
              </div>
              {estimate && !estimate.same && (
                <p className="muted small">
                  Based on your {estimate.from.score.toLocaleString('en')} with{' '}
                  {estimate.from.ids.map((id) => shortName(AGENT_BY_ID[id])).join(', ')}. Your play can move it either
                  way.
                </p>
              )}
              <div className="plan__runs-log">
                <label className="setcmp__field">
                  <span>Score with this team</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="e.g. 25,518"
                    value={scoreInput}
                    onChange={(e) => setScoreInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && logRun()}
                  />
                </label>
                <button type="button" className="btn" onClick={logRun} disabled={!scoreInput.trim()}>
                  Log result
                </button>
              </div>
              {myRuns.length > 0 && (
                <ul className="plan__others plan__runs-list">
                  {[...myRuns]
                    .sort((a, b) => b.score - a.score)
                    .map((r) => (
                      <li key={r.at}>
                        <span className="plan__others-art">
                          {r.ids.map((id) => (
                            <Portrait key={id} agent={AGENT_BY_ID[id]} size="sm" />
                          ))}
                        </span>
                        <span className="plan__others-name">
                          {r.ids.map((id) => shortName(AGENT_BY_ID[id])).join(', ')}
                        </span>
                        <b>{r.score.toLocaleString('en')}</b>
                        <button
                          type="button"
                          className="chip"
                          aria-label="Remove this result"
                          onClick={() => dropRun(r.at)}
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          )}
          <Carousel label="What decides it" perView={1} perViewWide={2}>
            {plan.parts.map((p) => (
              <PartCard key={p.id} part={p} />
            ))}
          </Carousel>
          {others.length > 0 && (
            <>
              <h4 className="mini-title">Suggested teams, planned the same way</h4>
              <ul className="plan__others">
                {others.map(({ s, p }) => (
                  <li key={s.ids.join()}>
                    <span className="plan__others-art">
                      {p.ids.map((id) => (
                        <Portrait key={id} agent={AGENT_BY_ID[id]} size="sm" />
                      ))}
                    </span>
                    <span className="plan__others-name">
                      {p.ids.map((id) => shortName(AGENT_BY_ID[id])).join(', ')}
                      <em className="muted"> · {p.outlook.label}</em>
                    </span>
                    <b>{p.total}</b>
                    <button
                      type="button"
                      className="chip"
                      onClick={() =>
                        setTeam({ members: s.ids, bangboo: null, loadouts: null, from: `s:${s.ids.join()}` })
                      }
                    >
                      Plan
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="muted small">
            Out of 100: weakness and resistance 26, what the boss does 17, boss type and buff 13, synergy 21, team buffs
            and debuffs 8, and the main damage dealer’s build 15 (9 is the recommended build). Gear and Mindscapes come
            from your saved builds when you have them; change them above to try others.
          </p>
        </>
      )}
    </section>
  );
}
