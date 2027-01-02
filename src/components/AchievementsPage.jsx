// The Achievements page: groups, categories, medals and a per-browser progress
// tracker with the Polychromes still to earn.
import { useMemo, useState } from 'react';
import { ACHIEVEMENTS, ACHIEVEMENT_CATEGORIES, ACHIEVEMENT_GROUPS, NEWEST, TIERS } from '../data/achievements.js';
import { useAchievementProgress } from '../lib/achievementProgress.js';

const TIER = Object.fromEntries(TIERS.map((t) => [t.id, t]));
const TIER_RANK = { G: 0, S: 1, B: 2 };
const CAT_INDEX = Object.fromEntries(ACHIEVEMENT_CATEGORIES.map((c, i) => [c.id, i]));
const CAT = Object.fromEntries(ACHIEVEMENT_CATEGORIES.map((c) => [c.id, c]));
const num = (n) => n.toLocaleString('en-US');

const SORTS = [
  { id: 'game', label: 'Category order' },
  { id: 'todo', label: 'Not done first' },
  { id: 'tier-high', label: 'Gold first' },
  { id: 'tier-low', label: 'Bronze first' },
  { id: 'name', label: 'Name A–Z' },
];

// An achievement's medal.
function Medal({ tier }) {
  return (
    <span className={`medal medal--${tier.toLowerCase()}`} title={TIER[tier].label}>
      <span className="sr-only">{TIER[tier].label}</span>
    </span>
  );
}

// A progress bar with a count.
function ProgressBar({ value, total, label }) {
  const pct = total ? Math.floor((value / total) * 100) : 0;
  return (
    <div className="ach-progress">
      <div
        className="ach-progress__bar"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={value}
      >
        <span className={value ? 'is-started' : undefined} style={{ width: `${pct}%` }} />
      </div>
      <span className="ach-progress__num">
        {value} / {total} <span className="muted">({pct}%)</span>
      </span>
    </div>
  );
}

// Done and total counts, and Polychromes, for a list.
function tally(list, done) {
  const t = { done: 0, total: list.length, earned: 0, worth: 0 };
  for (const a of list) {
    const p = TIER[a.tier].polychromes;
    t.worth += p;
    if (done.has(a.id)) {
      t.done += 1;
      t.earned += p;
    }
  }
  return t;
}

// The Achievements page. `section`: a group or category id from the URL.
export default function AchievementsPage({ section }) {
  const cat = CAT[section] ?? null;
  const groupId = cat?.group ?? (ACHIEVEMENT_GROUPS.some((g) => g.id === section) ? section : 'all');
  const { done, toggle, setMany, reset } = useAchievementProgress();
  const [tier, setTier] = useState('all');
  const [status, setStatus] = useState('all');
  const [onlyNew, setOnlyNew] = useState(false);
  const [sort, setSort] = useState('game');
  const [query, setQuery] = useState('');

  const inSection = useMemo(
    () =>
      ACHIEVEMENTS.filter((a) =>
        cat ? a.category === cat.id : groupId === 'all' || CAT[a.category].group === groupId,
      ),
    [cat, groupId],
  );

  const stats = useMemo(() => {
    const of = (fn) => tally(ACHIEVEMENTS.filter(fn), done);
    return {
      all: of(() => true),
      tier: Object.fromEntries(TIERS.map((t) => [t.id, of((a) => a.tier === t.id)])),
      cat: Object.fromEntries(ACHIEVEMENT_CATEGORIES.map((c) => [c.id, of((a) => a.category === c.id)])),
      group: Object.fromEntries(ACHIEVEMENT_GROUPS.map((g) => [g.id, of((a) => CAT[a.category].group === g.id)])),
    };
  }, [done]);

  const list = useMemo(() => {
    // Typed straight quotes should find the names' curly ones.
    const plain = (s) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
    const q = plain(query.trim());
    const filtered = inSection.filter(
      (a) =>
        (tier === 'all' || a.tier === tier) &&
        (status === 'all' || (status === 'done') === done.has(a.id)) &&
        (!onlyNew || a.version === NEWEST) &&
        (!q || plain(a.name).includes(q) || plain(a.text).includes(q)),
    );
    const byGame = (a, b) => CAT_INDEX[a.category] - CAT_INDEX[b.category] || a.order - b.order;
    const cmp = {
      game: byGame,
      'tier-high': (a, b) => TIER_RANK[a.tier] - TIER_RANK[b.tier] || byGame(a, b),
      'tier-low': (a, b) => TIER_RANK[b.tier] - TIER_RANK[a.tier] || byGame(a, b),
      name: (a, b) => a.name.localeCompare(b.name, 'en', { numeric: true, ignorePunctuation: true }),
      todo: (a, b) => Number(done.has(a.id)) - Number(done.has(b.id)) || byGame(a, b),
    }[sort];
    return filtered.sort(cmp);
  }, [inSection, tier, status, onlyNew, query, sort, done]);

  const shown = tally(list, done);
  const filtersOn = tier !== 'all' || status !== 'all' || onlyNew || query.trim() !== '';
  const cats = ACHIEVEMENT_CATEGORIES.filter((c) => c.group === groupId);

  const markShown = (value) => {
    const ids = list.map((a) => a.id);
    const n = ids.filter((id) => done.has(id) !== value).length;
    if (n === 0) return;
    if (n > 10 && !window.confirm(value ? `Mark ${n} achievements as done?` : `Clear ${n} achievements?`)) return;
    setMany(ids, value);
  };

  return (
    <div className="page achievements">
      <header className="page__head">
        <h2 className="page__title">Achievements</h2>
        <p className="muted">
          {ACHIEVEMENTS.length} achievements in {ACHIEVEMENT_CATEGORIES.length} categories, up to Version {NEWEST}. Tick
          them off as you go: your progress is saved in this browser on this device.
        </p>
      </header>

      <section className="ach-summary" aria-label="Your progress">
        <ProgressBar value={stats.all.done} total={stats.all.total} label="All achievements done" />
        <ul className="ach-tiers">
          {TIERS.map((t) => (
            <li key={t.id}>
              <Medal tier={t.id} />
              <span>{t.label}</span>
              <strong>
                {stats.tier[t.id].done}/{stats.tier[t.id].total}
              </strong>
            </li>
          ))}
          <li className="ach-left">
            <span>Polychromes left</span>
            <strong>{num(stats.all.worth - stats.all.earned)}</strong>
            <span className="muted">of {num(stats.all.worth)}</span>
          </li>
        </ul>
      </section>

      <nav className="type-tabs" aria-label="Achievement groups">
        {[{ id: 'all', label: 'All' }, ...ACHIEVEMENT_GROUPS].map((g) => {
          const s = g.id === 'all' ? stats.all : stats.group[g.id];
          return (
            <a
              key={g.id}
              className="type-tab"
              aria-current={groupId === g.id ? 'page' : undefined}
              href={g.id === 'all' ? '#achievements' : `#achievements-${g.id}`}
            >
              {g.label}{' '}
              <span>
                {s.done}/{s.total}
              </span>
            </a>
          );
        })}
      </nav>

      {groupId !== 'all' && (
        <nav className="chips ach-cats" aria-label="Categories">
          <a className="chip" aria-current={cat ? undefined : 'page'} href={`#achievements-${groupId}`}>
            Every category
          </a>
          {cats.map((c) => (
            <a
              key={c.id}
              className="chip"
              aria-current={cat?.id === c.id ? 'page' : undefined}
              href={`#achievements-${c.id}`}
            >
              {c.label}{' '}
              <small>
                {stats.cat[c.id].done}/{stats.cat[c.id].total}
              </small>
            </a>
          ))}
        </nav>
      )}

      {cat && (
        <div className="ach-cat">
          <p className="muted">{cat.blurb}</p>
          <ProgressBar
            value={stats.cat[cat.id].done}
            total={stats.cat[cat.id].total}
            label={`${cat.label} achievements done`}
          />
        </div>
      )}

      <div className="filters filters--page filters--row ach-filters">
        <label className="sr-only" htmlFor="ach-search">
          Search achievements
        </label>
        <input
          id="ach-search"
          className="search search--inline"
          type="search"
          placeholder="Search name or what to do"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chips" role="group" aria-label="Filter by medal">
          <button className="chip" aria-pressed={tier === 'all'} onClick={() => setTier('all')}>
            Any medal
          </button>
          {TIERS.map((t) => (
            <button
              key={t.id}
              className="chip chip--medal"
              aria-pressed={tier === t.id}
              onClick={() => setTier(tier === t.id ? 'all' : t.id)}
            >
              <span className={`medal medal--${t.id.toLowerCase()}`} aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </div>
        <div className="chips" role="group" aria-label="Filter by progress">
          {[
            ['all', 'All'],
            ['todo', 'Not done'],
            ['done', 'Done'],
          ].map(([id, label]) => (
            <button key={id} className="chip" aria-pressed={status === id} onClick={() => setStatus(id)}>
              {label}
            </button>
          ))}
        </div>
        <button className="chip" aria-pressed={onlyNew} onClick={() => setOnlyNew(!onlyNew)}>
          New in {NEWEST}
        </button>
        <label className="ach-select">
          <span>Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="ach-bar">
        <span className="muted small" role="status">
          Showing {shown.total} · {shown.done} done · {num(shown.worth - shown.earned)} Polychromes left
        </span>
        <div className="ach-bar__actions">
          <button
            type="button"
            className="btn btn--quiet"
            onClick={() => markShown(true)}
            disabled={shown.done === shown.total}
          >
            Mark shown as done
          </button>
          <button type="button" className="btn btn--quiet" onClick={() => markShown(false)} disabled={shown.done === 0}>
            Clear shown
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <p className="empty">
          No achievements match these filters.
          {filtersOn && ' Try clearing the search or a filter.'}
        </p>
      ) : (
        <ul className="ach-list">
          {list.map((a) => {
            const isDone = done.has(a.id);
            return (
              <li key={a.id} className={`ach${isDone ? ' ach--done' : ''}`}>
                <input
                  id={`ach-${a.id}`}
                  type="checkbox"
                  className="ach__check"
                  checked={isDone}
                  onChange={() => toggle(a.id)}
                />
                <Medal tier={a.tier} />
                <div className="ach__body">
                  <label htmlFor={`ach-${a.id}`} className="ach__name">
                    {a.name}
                  </label>
                  <p className="ach__text">{a.text}</p>
                </div>
                <span className="ach__meta">
                  {!cat && <span className="ach__cat">{CAT[a.category].label}</span>}
                  {a.version && <span className="ach__tier">New in {a.version}</span>}
                  <span className="ach__tier">{TIER[a.tier].polychromes} Polychromes</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <div className="ach-foot">
        <p className="muted small">
          List compiled from community trackers (checked Jan 2, 2027). What to do is summed up in short; the game has
          the exact wording. Achievements that come in either/or versions are one entry, since you can only earn one of
          them.
        </p>
        <button
          type="button"
          className="btn btn--quiet"
          onClick={() => {
            if (window.confirm('Clear all achievement progress saved in this browser?')) reset();
          }}
          disabled={stats.all.done === 0}
        >
          Reset all progress
        </button>
      </div>
    </div>
  );
}
