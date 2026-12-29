// Tools' Inventory (#inventory): type in the materials you own, pick who you are
// farming for, and see what is left. The sums are in lib/inventory.js.
import { useMemo, useState } from 'react';
import { AGENTS, shortName } from '../data/game.js';
import { useShowBeta } from '../lib/betaInfo.js';
import { loadOwned } from '../lib/collection.js';
import { materialIcon } from '../lib/materialIcons.js';
import Portrait from './Portrait.jsx';
import {
  CRAFT_NOTE,
  GROUPS,
  MONEY,
  PLUS_HINT,
  WHO,
  canPlan,
  clearHave,
  fieldsOf,
  groupLeft,
  newPlan,
  planCost,
  removePlan,
  setCraft,
  setHave,
  setPlan,
  totalNeed,
  useInventory,
} from '../lib/inventory.js';
import '../inventory.css';

const fmt = (n) => n.toLocaleString('en');

function Amount({ name }) {
  const { have } = useInventory();
  return (
    <input
      className="inv__in"
      type="text"
      inputMode="numeric"
      value={have[name] ? fmt(have[name]) : ''}
      placeholder="0"
      aria-label={`${name}: how many you own`}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setHave(name, Math.min(999999999, Number(e.target.value.replace(/[^0-9]/g, '')) || 0))}
    />
  );
}

/** A dropdown whose options are [value, label]. */
function Pick({ label, value, options, onChange }) {
  const number = typeof options[0][0] === 'number';
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(number ? +e.target.value : e.target.value)}>
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}

function Field({ f, p, up }) {
  if (f.type === 'range')
    return (
      <div className="inv__row">
        <span>{f.label}</span>
        <Pick
          label={`${f.label} now`}
          value={p[f.from]}
          options={f.options}
          onChange={(v) => up({ [f.from]: v, [f.to]: Math.max(v, p[f.to]) })}
        />
        <i aria-hidden="true">→</i>
        <Pick
          label={`${f.label} goal`}
          value={p[f.to]}
          options={f.options.filter(([v]) => v >= p[f.from])}
          onChange={(v) => up({ [f.to]: v })}
        />
      </div>
    );
  if (f.type === 'select')
    return (
      <div className="inv__row inv__row--one">
        <span>{f.label}</span>
        <Pick label={f.label} value={p[f.key]} options={f.options} onChange={(v) => up({ [f.key]: v })} />
      </div>
    );
  if (f.type === 'check')
    return (
      <label className="inv__check">
        <input type="checkbox" checked={p[f.key]} onChange={(e) => up({ [f.key]: e.target.checked })} /> {f.label}
      </label>
    );
  const lowest = Math.min(...p[f.key]);
  return (
    <div className="inv__skills">
      {f.names.map((n, i) => (
        <label key={n}>
          <span>{n}</span>
          <Pick
            label={`${n} level now`}
            value={p[f.key][i]}
            options={f.options}
            onChange={(v) => up({ [f.key]: p[f.key].map((x, j) => (j === i ? v : x)) })}
          />
        </label>
      ))}
      <label className="inv__goal">
        <span>{f.goalLabel}</span>
        <Pick
          label={f.goalLabel}
          value={Math.max(p[f.goal], lowest)}
          options={f.options.filter(([v]) => v >= lowest)}
          onChange={(v) => up({ [f.goal]: v })}
        />
      </label>
    </div>
  );
}

function Plan({ c, plan }) {
  const p = { ...newPlan(), ...plan };
  return (
    <article className="inv__plan">
      <header>
        <Portrait agent={c} />
        <div>
          <h4>{c.name}</h4>
          <p className="muted small">
            {fmt(planCost(c.id, p)[MONEY] ?? 0)} {MONEY}
          </p>
        </div>
        <button
          type="button"
          className="btn btn--quiet btn--small"
          onClick={() => removePlan(c.id)}
          aria-label={`Remove ${c.name}`}
        >
          Remove
        </button>
      </header>
      {fieldsOf(c.id, p).map((f) => (
        <Field key={f.label ?? f.key} f={f} p={p} up={(patch) => setPlan(c.id, patch)} />
      ))}
    </article>
  );
}

function Card({ g, r, planning }) {
  const exp = g.kind === 'exp';
  const items = exp ? g.items : r.rows;
  return (
    <article className={`inv__card${planning && r.want && r.done ? ' inv__card--done' : ''}`}>
      <header>
        <h4>{g.name}</h4>
        {planning &&
          exp &&
          r.want > 0 &&
          (r.done ? (
            <b className="inv__ok">✓ done</b>
          ) : (
            <b>
              {fmt(r.items)} more {g.best}
              {r.items === 1 ? '' : 's'}
            </b>
          ))}
      </header>
      <ul className="inv__items" style={{ '--n': Math.max(2, Math.min(3, items.length)) }}>
        {items.map((it) => (
          <li key={it.name}>
            <span className={`inv__pic inv__pic--${it.tier}`} title={it.name}>
              {g.tba && <b>×{fmt(it.want)}</b>}
              {materialIcon(it.name) && (
                <img src={materialIcon(it.name)} alt="" width="46" height="46" loading="lazy" />
              )}
            </span>
            <span className="inv__label">{it.label}</span>
            {!g.tba && <Amount name={it.name} />}
            {exp && <small>{fmt(it.exp)} EXP</small>}
            {g.tba && <small className="muted">{it.from}</small>}
            {planning && !exp && !g.tba && (
              <>
                {it.want > 0 && <small>needs {fmt(it.want)}</small>}
                {!it.want ? (
                  <small className="muted">not needed</small>
                ) : it.left ? (
                  <small className="inv__left">{fmt(it.left)} left</small>
                ) : (
                  <small className="inv__ok">✓ done</small>
                )}
                {it.crafted > 0 && <small className="inv__ok">+{fmt(it.crafted)} crafted</small>}
              </>
            )}
          </li>
        ))}
      </ul>
      {planning && exp && r.want > 0 && (
        <p className="muted small">
          {fmt(r.got)} of {fmt(r.want)} EXP
        </p>
      )}
      <p className="muted small inv__from">{g.from}</p>
    </article>
  );
}

export default function Inventory() {
  const inv = useInventory();
  const beta = useShowBeta();
  const [show, setShow] = useState('needed');
  const roster = useMemo(() => {
    const owned = loadOwned() ?? new Set();
    return AGENTS.filter((c) => canPlan(c.id) && (!c.beta || beta)).sort(
      (a, b) => owned.has(b.id) - owned.has(a.id) || shortName(a).localeCompare(shortName(b)),
    );
  }, [beta]);
  const planned = roster.filter((c) => inv.plans[c.id]);
  const planning = planned.length > 0;
  const need = totalNeed(Object.fromEntries(planned.map((c) => [c.id, inv.plans[c.id]])));
  const cards = GROUPS.map((g) => ({ g, r: groupLeft(g, need, inv.have, inv.craft) })).filter(
    // Drops without a name yet show only when someone needs them, last.
    ({ g, r }) => !g.tba || r.want > 0,
  );
  cards.sort((a, b) => !!a.g.tba - !!b.g.tba);
  const wanted = cards.filter((x) => x.r.want > 0);
  const mode = planning ? show : 'all';
  const list = mode === 'all' ? cards : mode === 'left' ? wanted.filter((x) => !x.r.done) : wanted;
  // Single items drop the ones nobody needs.
  const trim = ({ g, r }) =>
    mode === 'all' || g.kind !== 'single'
      ? { g, r }
      : { g, r: { ...r, rows: r.rows.filter((x) => (mode === 'left' ? x.left : x.want)) } };
  const named = wanted.filter((x) => !x.g.tba);
  const moneyLeft = Math.max(0, (need[MONEY] ?? 0) - (inv.have[MONEY] ?? 0));
  return (
    <div className="inv">
      <section className="tool">
        <h3 className="mini-title">Who are you farming for?</h3>
        <p className="muted small">
          Pick any {WHO}, set where they are now and your goal, then type in what you own below. It all stays in this
          browser.
        </p>
        <div className="inv__who">
          {roster.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`inv__face${inv.plans[c.id] ? ' is-on' : ''}`}
              aria-pressed={!!inv.plans[c.id]}
              onClick={() => (inv.plans[c.id] ? removePlan(c.id) : setPlan(c.id, {}))}
            >
              <Portrait agent={c} />
              <span>{shortName(c)}</span>
            </button>
          ))}
        </div>
        {planning && (
          <>
            <p className="muted small">{PLUS_HINT} In between two levels? Pick the lower one.</p>
            <div className="inv__plans">
              {planned.map((c) => (
                <Plan key={c.id} c={c} plan={inv.plans[c.id]} />
              ))}
            </div>
          </>
        )}
      </section>
      <section className="tool">
        <h3 className="mini-title">
          Your materials{planning ? ` · ${named.filter((x) => x.r.done).length} of ${named.length} ready` : ''}
        </h3>
        <div className="inv__bar">
          <label className="inv__money">
            <span className="inv__pic inv__pic--0">
              <img src={materialIcon(MONEY)} alt="" width="36" height="36" />
            </span>
            <span>{MONEY}</span>
            <Amount name={MONEY} />
            {planning &&
              (moneyLeft ? (
                <small className="inv__left">
                  {fmt(moneyLeft)} left of {fmt(need[MONEY])}
                </small>
              ) : (
                <small className="inv__ok">✓ done</small>
              ))}
          </label>
          {planning && (
            <div className="inv__show" role="radiogroup" aria-label="Show">
              {[
                ['needed', 'Needed'],
                ['left', 'Still to farm'],
                ['all', 'All'],
              ].map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={k === show}
                  className={`chip${k === show ? ' is-on' : ''}`}
                  onClick={() => setShow(k)}
                >
                  {l}
                </button>
              ))}
            </div>
          )}
          {planning && (
            <label className="inv__check" title={CRAFT_NOTE}>
              <input type="checkbox" checked={inv.craft} onChange={(e) => setCraft(e.target.checked)} /> Craft spares up
              (3 into 1)
            </label>
          )}
        </div>
        <div className="inv__cards">
          {list.map(trim).map(({ g, r }) => (
            <Card key={g.id} g={g} r={r} planning={planning} />
          ))}
        </div>
        {!list.length && <p>Everything on the list is ready.</p>}
        {planning && inv.craft && <p className="muted small">{CRAFT_NOTE}</p>}
        {Object.keys(inv.have).length > 0 && (
          <button
            type="button"
            className="btn btn--quiet btn--small"
            onClick={() => window.confirm('Clear every amount you typed in?') && clearHave()}
          >
            Clear amounts
          </button>
        )}
      </section>
    </div>
  );
}
