import { useMemo, useState } from 'react';
import { AGENT_BY_ID, ATTRIBUTE_BY_ID, DRIVE_DISC_BY_ID, discSets, shortName } from '../data/game.js';
import { loadOwned, loadWanted } from '../lib/collection.js';
import {
  DEFAULT_THRESHOLDS,
  DISC_ATTRS,
  GRADE_LETTERS,
  SLOT_MAINS,
  TIERS,
  allPresets,
  baseAttr,
  checkDisc,
  clears,
  copyPreset,
  guidePreset,
  loadPresets,
  loadThresholds,
  savePresets,
  saveThresholds,
} from '../lib/discCheck.js';
import { SUB_STATS } from '../lib/discs.js';
import { fetchShowcase, validUid } from '../lib/enka.js';
import { allMyBuilds } from '../lib/myBuilds.js';
import { getMyUid } from '../lib/myUid.js';
import DiscArt from './DiscArt.jsx';
import Portrait from './Portrait.jsx';

// "Disc checker" under Tools: enter a Drive Disc (or pick one from your builds or
// your in-game showcase) and see which Agents it suits, now and once it's
// levelled, against the guide builds or presets of your own.

const LEVELS = [0, 3, 6, 9, 12, 15];
const blankSub = () => ({ stat: '', up: 0 });
const blank = () => ({
  set: '',
  rank: 'S',
  main: '',
  attr: '',
  level: 15,
  subs: [blankSub(), blankSub(), blankSub(), blankSub()],
});
const mainName = (main, attr) => (main === 'Attribute DMG' && attr ? `${ATTRIBUTE_BY_ID[attr]?.name} DMG` : main);
const pct = (v) => `${Math.round(v * 100)}%`;
const FIT = { '4pc': '4-piece set', '2pc': '2-piece only', off: 'Off-set', none: '' };

// A letter grade badge (S to D).
function Grade({ g, title }) {
  return (
    <span className={`disc-grade disc-grade--${g}`} title={title}>
      {g}
    </span>
  );
}

/** A disc picked from a build or a showcase: its set icon, slot and main. */
function DiscPick({ d, slot, onPick, active }) {
  if (!d?.set || !(d.subs ?? []).length) return null;
  return (
    <button
      type="button"
      className="dcheck__pick"
      aria-pressed={active}
      onClick={onPick}
      title={DRIVE_DISC_BY_ID[d.set]?.name}
    >
      <DiscArt id={d.set} size={28} />
      <span>
        <b>{slot}</b> {slot >= 4 ? mainName(d.main, d.attr) : ['HP', 'ATK', 'DEF'][slot - 1]}
      </span>
    </button>
  );
}

// Tools: the Disc checker.
export default function DiscChecker() {
  const [source, setSource] = useState('enter');
  const [form, setForm] = useState(blank);
  const [slot, setSlot] = useState(4);
  const [picked, setPicked] = useState(null); // { disc, slot, from }
  const [presets, setPresets] = useState(loadPresets);
  const [th, setTh] = useState(loadThresholds);
  const [group, setGroup] = useState('all');
  const [onlyUseful, setOnlyUseful] = useState(true);
  const [sort, setSort] = useState('score');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(null);
  const [uid, setUid] = useState(() => getMyUid().uid);
  const [show, setShow] = useState({ busy: false, error: '', found: null });
  const owned = useMemo(() => loadOwned() ?? new Set(), []);
  const wanted = useMemo(() => loadWanted(), []);

  // The disc being checked: the form, or a picked one.
  const entered = useMemo(() => {
    const subs = form.subs.filter((x) => x.stat).map((x) => ({ stat: x.stat, up: Number(x.up) || 0 }));
    return {
      set: form.set || null,
      rank: form.rank,
      main: slot >= 4 ? form.main || null : null,
      attr: form.main === 'Attribute DMG' ? form.attr || null : null,
      level: Number(form.level),
      subs,
      four: subs.length >= 4 && subs.reduce((n, x) => n + x.up, 0) > Math.floor(Number(form.level) / 3) - 1,
    };
  }, [form, slot]);
  const disc = source === 'enter' ? entered : picked?.disc;
  const dslot = source === 'enter' ? slot : picked?.slot;

  const results = useMemo(() => {
    if (!disc || !(disc.subs ?? []).length) return [];
    return checkDisc(disc, dslot, { presets: allPresets(presets), owned, wanted, th, sort });
  }, [disc, dslot, presets, owned, wanted, th, sort]);
  const shown = results.filter(
    (r) =>
      (group === 'all' ||
        (group === 'owned' && r.owned) ||
        (group === 'wanted' && r.wanted) ||
        (group === 'mine' && (r.owned || r.wanted))) &&
      (!onlyUseful || clears(r.grade, th) || clears(r.expGrade, th)) &&
      (!query || r.agent.name.toLowerCase().includes(query.toLowerCase())),
  );
  const usefulNow = results.filter((r) => clears(r.grade, th));

  const setSub = (i, patch) =>
    setForm((f) => ({ ...f, subs: f.subs.map((x, k) => (k === i ? { ...x, ...patch } : x)) }));
  const updatePresets = (list) => {
    setPresets(list);
    savePresets(list);
  };
  const updateTh = (patch) => {
    const next = { ...th, ...patch };
    setTh(next);
    saveThresholds(next);
  };

  const myBuilds = useMemo(() => allMyBuilds(), []);
  const lookUp = async () => {
    if (!validUid(uid)) return setShow({ busy: false, error: 'A UID is 8–10 digits.', found: null });
    setShow({ busy: true, error: '', found: null });
    try {
      setShow({ busy: false, error: '', found: await fetchShowcase(uid) });
    } catch (e) {
      setShow({ busy: false, error: e.message, found: null });
    }
  };
  const pick = (d, s, from, agentId) =>
    setPicked({
      // A build's Attribute DMG disc is that Agent's attribute.
      disc: { ...d, attr: d.attr ?? (d.main === 'Attribute DMG' ? baseAttr(AGENT_BY_ID[agentId]) : null) },
      slot: s,
      from,
    });

  const mains = SLOT_MAINS[slot] ?? [];
  const usedStats = new Set(form.subs.map((x) => x.stat).filter(Boolean));

  return (
    <section className="tool dcheck" aria-label="Disc checker">
      <h3 className="mini-title">Disc checker</h3>
      <p className="muted small">
        Check whether a Drive Disc is worth keeping, and for whom: every Agent’s build (or your own presets) scores it
        now and once it’s levelled. Owned and Wanted come from the Agent collection.
      </p>

      <div className="chips" role="tablist" aria-label="Disc from">
        {[
          ['enter', 'Enter a disc'],
          ['builds', 'From my builds'],
          ['uid', 'From my UID'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            className="chip"
            aria-selected={source === id}
            aria-pressed={source === id}
            onClick={() => setSource(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {source === 'enter' && (
        <div className="dcheck__form">
          <div className="dcheck__row">
            <label className="setcmp__field dcheck__set">
              <span>Set</span>
              <select value={form.set} onChange={(e) => setForm({ ...form, set: e.target.value })}>
                <option value="">Any set</option>
                {discSets()
                  .slice()
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </label>
            <div className="setcmp__field">
              <span>Slot</span>
              <div className="dcheck__seg" role="group" aria-label="Slot">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <button key={n} type="button" aria-pressed={slot === n} onClick={() => setSlot(n)}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <label className="setcmp__field">
              <span>Main stat</span>
              {slot <= 3 ? (
                <select disabled value="">
                  <option value="">{['HP', 'ATK', 'DEF'][slot - 1]} (fixed)</option>
                </select>
              ) : (
                <select
                  value={form.main === 'Attribute DMG' ? `attr:${form.attr}` : form.main}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v.startsWith('attr:')) setForm({ ...form, main: 'Attribute DMG', attr: v.slice(5) });
                    else setForm({ ...form, main: v, attr: '' });
                  }}
                >
                  <option value="">Pick one</option>
                  {mains.flatMap((m) =>
                    m === 'Attribute DMG'
                      ? DISC_ATTRS.map((at) => (
                          <option key={at} value={`attr:${at}`}>
                            {ATTRIBUTE_BY_ID[at].name} DMG
                          </option>
                        ))
                      : [
                          <option key={m} value={m}>
                            {m}
                          </option>,
                        ],
                  )}
                </select>
              )}
            </label>
            <label className="setcmp__field">
              <span>Level</span>
              <select value={form.level} onChange={(e) => setForm({ ...form, level: Number(e.target.value) })}>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    +{l}
                  </option>
                ))}
              </select>
            </label>
            <label className="setcmp__field">
              <span>Rank</span>
              <select value={form.rank} onChange={(e) => setForm({ ...form, rank: e.target.value })}>
                <option value="S">S</option>
                <option value="A">A</option>
              </select>
            </label>
          </div>
          <div className="dcheck__subs">
            {form.subs.map((x, i) => (
              <div key={i} className="dcheck__sub">
                <select
                  aria-label={`Substat ${i + 1}`}
                  value={x.stat}
                  onChange={(e) => setSub(i, { stat: e.target.value })}
                >
                  <option value="">{i === 3 ? 'Substat 4 (or none yet)' : `Substat ${i + 1}`}</option>
                  {SUB_STATS.filter((s) => s === x.stat || !usedStats.has(s)).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <div className="dcheck__seg dcheck__seg--ups" role="group" aria-label={`Upgrades on substat ${i + 1}`}>
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={(x.up ?? 0) === n}
                      disabled={!x.stat}
                      onClick={() => setSub(i, { up: n })}
                    >
                      +{n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div>
            <button type="button" className="btn btn--quiet btn--small" onClick={() => setForm(blank())}>
              Clear
            </button>
          </div>
        </div>
      )}

      {source === 'builds' && (
        <div className="dcheck__from">
          {myBuilds.length ? (
            myBuilds.map((b) => (
              <div key={`${b.agentId}-${b.id}`} className="dcheck__src">
                <span className="dcheck__src-who">
                  <Portrait agent={AGENT_BY_ID[b.agentId]} size="sm" />
                  <span>
                    {shortName(AGENT_BY_ID[b.agentId])}
                    <span className="muted micro"> {b.name}</span>
                  </span>
                </span>
                <span className="dcheck__picks">
                  {b.loadout.discs.map((d, i) => (
                    <DiscPick
                      key={i}
                      d={d}
                      slot={i + 1}
                      active={picked?.from === `${b.agentId}-${b.id}-${i}`}
                      onPick={() => pick(d, i + 1, `${b.agentId}-${b.id}-${i}`, b.agentId)}
                    />
                  ))}
                </span>
              </div>
            ))
          ) : (
            <p className="muted small">No saved builds yet: add one on an Agent’s My build tab.</p>
          )}
        </div>
      )}

      {source === 'uid' && (
        <div className="dcheck__from">
          <div className="code-row">
            <input
              className="code"
              inputMode="numeric"
              value={uid}
              placeholder="Your in-game UID"
              onChange={(e) => setUid(e.target.value.replace(/\D/g, '').slice(0, 10))}
              onKeyDown={(e) => e.key === 'Enter' && lookUp()}
            />
            <button className="btn" type="button" onClick={lookUp} disabled={show.busy || !uid}>
              {show.busy ? 'Loading…' : 'Look up'}
            </button>
          </div>
          <p className="muted micro">
            Reads the discs on the Agents in your in-game showcase, with their levels, through Enka.Network.
          </p>
          {show.error && (
            <p className="mybuild__error" role="alert">
              {show.error}
            </p>
          )}
          {show.found?.agents
            .filter((x) => x.agentId)
            .map((x) => (
              <div key={x.agentId} className="dcheck__src">
                <span className="dcheck__src-who">
                  <Portrait agent={AGENT_BY_ID[x.agentId]} size="sm" />
                  <span>{shortName(AGENT_BY_ID[x.agentId])}</span>
                </span>
                <span className="dcheck__picks">
                  {x.loadout.discs.map((d, i) => (
                    <DiscPick
                      key={i}
                      d={d}
                      slot={i + 1}
                      active={picked?.from === `uid-${x.agentId}-${i}`}
                      onPick={() => pick(d, i + 1, `uid-${x.agentId}-${i}`, x.agentId)}
                    />
                  ))}
                </span>
              </div>
            ))}
        </div>
      )}

      {disc && (disc.subs ?? []).length > 0 && source !== 'enter' && (
        <p className="dcheck__chosen small">
          <DiscArt id={disc.set} size={22} /> <b>{DRIVE_DISC_BY_ID[disc.set]?.name ?? 'Disc'}</b> · slot {dslot}
          {dslot >= 4 && ` · ${mainName(disc.main, disc.attr)}`}
          {Number.isFinite(disc.level) && ` · +${disc.level}`} ·{' '}
          {disc.subs.map((x) => `${x.stat}${x.up ? ` +${x.up}` : ''}`).join(', ')}
        </p>
      )}

      <Settings th={th} updateTh={updateTh} presets={presets} updatePresets={updatePresets} />

      <div className="dcheck__results">
        {!disc || !(disc.subs ?? []).length ? (
          <p className="muted small">
            {source === 'enter' ? 'Add at least one substat to see who the disc suits.' : 'Pick a disc above.'}
          </p>
        ) : (
          <>
            <p className="dcheck__summary">
              {usefulNow.length ? (
                <>
                  <b>Useful for {usefulNow.length}</b> build{usefulNow.length > 1 ? 's' : ''} at {th.useful} or better
                  {usefulNow.filter((r) => r.owned).length > 0 &&
                    `, ${usefulNow.filter((r) => r.owned).length} of them your Agents`}
                  . Best:{' '}
                  {usefulNow
                    .slice(0, 3)
                    .map((r) => shortName(r.agent))
                    .join(', ')}
                  .
                </>
              ) : (
                <>
                  <b>Not useful yet</b> for any build at {th.useful} or better
                  {results.some((r) => clears(r.expGrade, th))
                    ? ', but it could be once levelled.'
                    : '. Fine to use as upgrade material.'}
                </>
              )}
            </p>
            <div className="dcheck__filters">
              <div className="chips" role="group" aria-label="Agents">
                {[
                  ['all', 'All Agents'],
                  ['mine', 'Owned + wanted'],
                  ['owned', `Owned (${owned.size})`],
                  ['wanted', `Wanted (${wanted.size})`],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className="chip"
                    aria-pressed={group === id}
                    onClick={() => setGroup(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label className="dcheck__check small">
                <input type="checkbox" checked={onlyUseful} onChange={(e) => setOnlyUseful(e.target.checked)} />{' '}
                {th.useful} or better (now or levelled)
              </label>
              <input
                className="dcheck__search"
                type="search"
                placeholder="Search Agents"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <label className="setcmp__field dcheck__sort">
                <span>Sort</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="score">Score now</option>
                  <option value="potential">Once levelled</option>
                  <option value="name">Name</option>
                </select>
              </label>
            </div>
            {shown.length ? (
              <ol className="dcheck__list">
                {shown.map((r) => {
                  const key = r.preset.id;
                  const isOpen = open === key;
                  return (
                    <li key={key} className={`dcheck__item${isOpen ? ' is-open' : ''}`}>
                      <button
                        type="button"
                        className="dcheck__head"
                        aria-expanded={isOpen}
                        onClick={() => setOpen(isOpen ? null : key)}
                      >
                        <Portrait agent={r.agent} size="sm" />
                        <span className="dcheck__who">
                          <b>{r.agent.name}</b>
                          <span className="muted micro">
                            {r.preset.guide ? 'Guide build' : r.preset.name}
                            {r.preset.team?.length > 0 &&
                              ` · with ${r.preset.team.map((id) => shortName(AGENT_BY_ID[id])).join(', ')}`}
                            {r.owned ? ' · owned' : r.wanted ? ' · wanted' : ''}
                          </span>
                        </span>
                        <span className="dcheck__tags">
                          {r.setFit !== 'none' && <span className={`dcheck__fit is-${r.setFit}`}>{FIT[r.setFit]}</span>}
                          {!r.mainOk && <span className="dcheck__fit is-off">Main</span>}
                        </span>
                        <span className="dcheck__score">
                          <Grade g={r.grade} title={`Now: ${pct(r.pct)}`} />
                          <span className="micro">{pct(r.pct)}</span>
                        </span>
                        <span className="dcheck__pot" title="Once levelled: expected (best case)">
                          {r.upsLeft ? (
                            <>
                              → <Grade g={r.expGrade} /> <span className="micro muted">best {r.bestGrade}</span>
                            </>
                          ) : (
                            <span className="micro muted">maxed</span>
                          )}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="dcheck__detail">
                          <ul className="dcheck__rolls">
                            {r.rolls.map((x) => (
                              <li key={x.stat} className={x.w ? 'is-on' : 'is-off'}>
                                <span>{x.stat}</span>
                                <span className="micro">{x.up ? `+${x.up}` : ''}</span>
                                <span className={`dcheck__tier is-${(x.tier ?? 'none').split('·')[0]}`}>
                                  {x.tier
                                    ? x.tier.includes('flat')
                                      ? `${x.tier.split('·')[0]} (flat)`
                                      : x.tier
                                    : 'unused'}
                                </span>
                              </li>
                            ))}
                          </ul>
                          <p className="small">
                            Now <b>{pct(r.pct)}</b> ({r.active} active roll{r.active === 1 ? '' : 's'})
                            {r.upsLeft > 0 && (
                              <>
                                {' '}
                                · {r.upsLeft} roll{r.upsLeft > 1 ? 's' : ''} to come: expected <b>{pct(r.expPct)}</b>,
                                best case <b>{pct(r.bestPct)}</b>
                              </>
                            )}
                            .
                          </p>
                          {r.notes.length > 0 && (
                            <p className="muted small">
                              {r.notes.map((n) => n[0].toUpperCase() + n.slice(1)).join(' · ')}.
                            </p>
                          )}
                          <p className="muted micro">
                            Substats: T1 {r.preset.tiers.T1.join(', ') || '—'} · T2{' '}
                            {r.preset.tiers.T2.join(', ') || '—'} · T3 {r.preset.tiers.T3.join(', ') || '—'}
                            {dslot >= 4 && ` · Slot ${dslot}: ${(r.preset.mains[dslot] ?? []).join(' / ') || 'any'}`}
                          </p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="muted small">No builds match these filters.</p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

/** Rating thresholds and the presets editor, folded away until needed. */
function Settings({ th, updateTh, presets, updatePresets }) {
  const [agentId, setAgentId] = useState('');
  const [editing, setEditing] = useState(null);
  const agents = useMemo(
    () =>
      allPresets([])
        .map((p) => AGENT_BY_ID[p.agentId])
        .sort((a, b) => a.name.localeCompare(b.name)),
    [],
  );
  const mine = presets.filter((p) => p.agentId === agentId);
  const edit = presets.find((p) => p.id === editing);
  const put = (p) => updatePresets(presets.map((x) => (x.id === p.id ? p : x)));
  const setTier = (stat, tier) => {
    const tiers = Object.fromEntries(TIERS.map((t) => [t, edit.tiers[t].filter((s) => s !== stat)]));
    if (tier) tiers[tier] = [...tiers[tier], stat];
    put({ ...edit, tiers });
  };
  const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const a = AGENT_BY_ID[agentId];

  return (
    <details className="dcheck__settings">
      <summary>Presets and rating thresholds</summary>
      <div className="dcheck__th">
        <span className="small">Grade at</span>
        {['S', 'A', 'B', 'C'].map((g) => (
          <label key={g} className="dcheck__thin">
            <Grade g={g} />
            <input
              type="number"
              min="0"
              max="100"
              value={th[g]}
              onChange={(e) => updateTh({ [g]: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
            />
            %
          </label>
        ))}
        <label className="dcheck__thin">
          Useful from
          <select value={th.useful} onChange={(e) => updateTh({ useful: e.target.value })}>
            {GRADE_LETTERS.slice(0, 4).map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn--quiet btn--small" onClick={() => updateTh(DEFAULT_THRESHOLDS)}>
          Reset
        </button>
      </div>

      <div className="dcheck__presets">
        <label className="setcmp__field">
          <span>Presets for</span>
          <select
            value={agentId}
            onChange={(e) => {
              setAgentId(e.target.value);
              setEditing(null);
            }}
          >
            <option value="">Pick an Agent</option>
            {agents.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        {a && (
          <div className="dcheck__plist">
            <p className="micro muted">
              Guide build: T1 {guidePreset(a.id)?.tiers.T1.join(', ') || '—'} · T2{' '}
              {guidePreset(a.id)?.tiers.T2.join(', ') || '—'} · T3 {guidePreset(a.id)?.tiers.T3.join(', ') || '—'}
            </p>
            {mine.map((p) => (
              <div key={p.id} className="dcheck__prow">
                <button
                  type="button"
                  className="chip"
                  aria-pressed={editing === p.id}
                  onClick={() => setEditing(editing === p.id ? null : p.id)}
                >
                  {p.name}
                  {p.team?.length ? ` · with ${p.team.map((id) => shortName(AGENT_BY_ID[id])).join(', ')}` : ''}
                  {p.replaces ? ' · replaces guide' : ''}
                </button>
                <button
                  type="button"
                  className="btn btn--quiet btn--small"
                  onClick={() => updatePresets(presets.filter((x) => x.id !== p.id))}
                >
                  Delete
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn--small"
              onClick={() => {
                const p = copyPreset(a.id);
                updatePresets([...presets, p]);
                setEditing(p.id);
              }}
            >
              + New preset from the guide build
            </button>
          </div>
        )}
        {edit && (
          <div className="dcheck__edit">
            <div className="dcheck__row">
              <label className="setcmp__field">
                <span>Name</span>
                <input value={edit.name} onChange={(e) => put({ ...edit, name: e.target.value.slice(0, 40) })} />
              </label>
              <label className="setcmp__field">
                <span>For a team with (optional)</span>
                <select
                  value=""
                  onChange={(e) =>
                    e.target.value &&
                    put({ ...edit, team: [...new Set([...(edit.team ?? []), e.target.value])].slice(0, 2) })
                  }
                >
                  <option value="">
                    {edit.team?.length
                      ? `With ${edit.team.map((id) => shortName(AGENT_BY_ID[id])).join(', ')}`
                      : 'Any team'}
                  </option>
                  {agents
                    .filter((x) => x.id !== edit.agentId)
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                </select>
              </label>
              {edit.team?.length > 0 && (
                <button type="button" className="btn btn--quiet btn--small" onClick={() => put({ ...edit, team: [] })}>
                  Any team
                </button>
              )}
              <label className="dcheck__check small">
                <input
                  type="checkbox"
                  checked={!!edit.replaces}
                  onChange={(e) => put({ ...edit, replaces: e.target.checked })}
                />{' '}
                Use instead of the guide build
              </label>
            </div>
            <p className="micro muted">Substat tiers: T1 counts most, T2 about half as much, T3 a little.</p>
            <div className="dcheck__tiers">
              {SUB_STATS.map((s) => {
                const cur = TIERS.find((t) => edit.tiers[t].includes(s)) ?? '';
                return (
                  <div key={s} className="dcheck__tierrow">
                    <span>{s}</span>
                    <div className="dcheck__seg" role="group" aria-label={`${s} tier`}>
                      {['', ...TIERS].map((t) => (
                        <button key={t || 'none'} type="button" aria-pressed={cur === t} onClick={() => setTier(s, t)}>
                          {t || '—'}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            {[4, 5, 6].map((n) => (
              <div key={n} className="dcheck__mains">
                <span className="micro muted">Slot {n}</span>
                {SLOT_MAINS[n].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className="chip chip--small"
                    aria-pressed={(edit.mains[n] ?? []).includes(m)}
                    onClick={() => put({ ...edit, mains: { ...edit.mains, [n]: toggle(edit.mains[n] ?? [], m) } })}
                  >
                    {m === 'Attribute DMG'
                      ? `${ATTRIBUTE_BY_ID[baseAttr(AGENT_BY_ID[edit.agentId])]?.name ?? 'Attribute'} DMG`
                      : m}
                  </button>
                ))}
              </div>
            ))}
            {[
              ['four', '4-piece sets'],
              ['two', '2-piece sets'],
            ].map(([k, label]) => (
              <details key={k} className="dcheck__sets">
                <summary className="small">
                  {label}:{' '}
                  {edit[k]
                    .map((id) => DRIVE_DISC_BY_ID[id]?.name)
                    .filter(Boolean)
                    .join(', ') || 'none'}
                </summary>
                <div className="chips">
                  {discSets()
                    .slice()
                    .sort((x, y) => x.name.localeCompare(y.name))
                    .map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className="chip chip--small"
                        aria-pressed={edit[k].includes(s.id)}
                        onClick={() => put({ ...edit, [k]: toggle(edit[k], s.id) })}
                      >
                        {s.name}
                      </button>
                    ))}
                </div>
              </details>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}
