// Damage sim (#damage-sim): what every button does in numbers, with your stats.
import { useEffect, useRef, useState } from 'react';
import { AGENT_BY_ID, ATTRIBUTE_BY_ID, W_ENGINE_BY_ID, baseAttribute } from '../data/game.js';
import { ECHO, ENEMIES, KIND_LABEL, MOVES } from '../data/moves.js';
import { gearBuildOf } from '../lib/builds.js';
import { simulate } from '../lib/damage.js';
import { baseStats } from '../lib/statEstimate.js';
import { goalsOf, loadMyStats } from '../lib/statGoals.js';
import Plain from './Plain.jsx';
import Portrait from './Portrait.jsx';
import '../sim.css';

const KEY = 'zzz-team-builder:sim';
const START = { agent: 'kafka', of: {}, enemy: 'neutral' };
const read = () => {
  try {
    const s = { ...START, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    return MOVES[s.agent] ? s : START;
  } catch {
    return START;
  }
};

// Newest Agents first.
const AGENT_IDS = Object.keys(MOVES).sort((x, y) => Number(AGENT_BY_ID[y].version) - Number(AGENT_BY_ID[x].version));

const ROLES = [
  ['attack', 'Attack'],
  ['anomaly', 'Anomaly'],
  ['rupture', 'Rupture'],
  ['armorer', 'Armorer'],
  ['stun', 'Stun'],
  ['support', 'Support'],
  ['defense', 'Defense'],
];

// Stat names on the site → the sim's fields.
const NAME = {
  ATK: 'atk',
  HP: 'hp',
  DEF: 'def',
  'Energy Regen': 'er',
  Impact: 'imp',
  'CRIT Rate': 'critRate',
  'CRIT DMG': 'critDmg',
  'Anomaly Proficiency': 'ap',
  'Anomaly Mastery': 'am',
  'PEN Ratio': 'penRatio',
};
const byField = (list) =>
  Object.fromEntries(list.filter(([k, v]) => NAME[k] && Number(v) > 0).map(([k, v]) => [NAME[k], Number(v)]));

const signatureOf = (id) => W_ENGINE_BY_ID[gearBuildOf(id)?.wEngines?.[0]] ?? null;
/** Lv. 60 base ATK and HP with an S-Rank W-Engine, for what ATK % and HP % add. */
const bases = (id) => {
  const b = baseStats(id);
  const engine = Object.values(W_ENGINE_BY_ID).find((w) => w.signatureOf === id) ?? signatureOf(id);
  const extra = Number(engine?.base?.max) || 713;
  const isDef = engine?.base?.stat === 'DEF';
  return { ...b, atk: b.atk + (isDef ? 0 : extra), def: b.def + (isDef ? extra : 0) };
};
/** A well-built Agent: the site's stat goals, and a fair guess for the rest. */
const usualStats = (id) => {
  const b = bases(id);
  const goals = goalsOf(id);
  const atk = Math.round((b.atk * 1.3 + 316) / 10) * 10;
  const sheer = goals.find((g) => g.stat === 'Sheer Force')?.value;
  return {
    atk,
    hp: sheer ? Math.round((sheer - 0.3 * atk) / 10) * 100 : Math.round((b.hp * 1.3 + 2200) / 100) * 100,
    def: Math.round((b.def * 1.3) / 10) * 10,
    er: b.er,
    imp: b.impact,
    critRate: b.critRate,
    critDmg: b.critDmg,
    ap: id === 'kafka' ? 380 : b.ap,
    am: b.am,
    element: 30,
    ...byField(goals.map((g) => [g.stat, g.value])),
  };
};

const FIELDS = [
  ['atk', 'ATK', null, 'atk'],
  ['def', 'DEF', null, 'defStat'],
  ['hp', 'Max HP', null, 'hp'],
  ['critRate', 'CRIT Rate %'],
  ['critDmg', 'CRIT DMG %', null, 'atk'],
  ['er', 'Energy Regen', null, 'er'],
  ['imp', 'Impact', null, 'imp'],
  ['ap', 'Anomaly Proficiency', null, 'anomaly'],
  ['am', 'Anomaly Mastery', null, 'am'],
  ['element', 'element'],
  ['penRatio', 'PEN Ratio %', null, 'def'],
  ['pen', 'PEN', null, 'def'],
];
const FIGHT = [
  ['fightAtk', 'ATK %', null, 'atk'],
  ['dmg', 'DMG %'],
  ['defCut', 'Enemy DEF ignored or cut %', null, 'def'],
  ['resCut', 'Enemy RES ignored or cut %'],
  ['taken', 'Enemy takes more DMG %'],
  ['anomalyDmg', 'Attribute Anomaly DMG %', null, 'anomaly'],
  ['disorderDmg', 'Disorder DMG %', null, 'anomaly'],
];
const MORE = Object.entries(KIND_LABEL).map(([k, v]) => [k, `${v} DMG %`]);
// One S-Rank substat roll.
const ROLLS = [
  ['ATK %', 'atk', 3, 'atk'],
  ['DEF %', 'def', 4.8, 'def'],
  ['CRIT Rate', 'critRate', 2.4],
  ['CRIT DMG', 'critDmg', 4.8],
  ['Anomaly Proficiency', 'ap', 9],
  ['PEN', 'pen', 9],
  ['HP %', 'hp', 3, 'hp'],
];
const num = (v) => Math.min(99999, Math.max(0, parseFloat(String(v).replace(/[^0-9.]/g, '')) || 0));
const int = (n) => Math.round(n).toLocaleString('en-US');
const pct = (n) => `${Number(n.toFixed(1)).toLocaleString('en-US')}%`;
const OF = { atk: 'ATK', sheer: 'Sheer Force', ap: 'Anomaly Proficiency', sharp: 'DEF', def: 'DEF', hp: 'Max HP' };

function Field({ k, label, hint, stats, set, placeholder = '0' }) {
  return (
    <label className="sim__field">
      <span>{label}</span>
      <input
        inputMode="decimal"
        key={k + (stats[k] ?? '')}
        defaultValue={stats[k] ?? ''}
        placeholder={placeholder}
        onBlur={(e) => set({ [k]: e.target.value.trim() === '' ? undefined : num(e.target.value) })}
        onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
      />
      {hint && <em className="muted small">{hint}</em>}
    </label>
  );
}

/** A section you can fold: open on computers, closed on phones until tapped. */
function SimFold({ title, closed, children }) {
  const [open, setOpen] = useState(() => !closed && !window.matchMedia('(max-width: 760px)').matches);
  return (
    <details className="sim__fold" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{title}</summary>
      {children}
    </details>
  );
}

const Check = ({ on, set, children }) => (
  <label className="sim__check">
    <input type="checkbox" checked={!!on} onChange={(e) => set(e.target.checked)} />
    <span>{children}</span>
  </label>
);

/** "1,445.9% of ATK", "236.3% of ATK + 2,000% of Anomaly Proficiency". */
const numbers = (m) =>
  [m.percent > 0 && `${pct(m.percent)} of ${OF[m.of]}`, m.apPart > 0 && `${pct(m.apPart)} of Anomaly Proficiency`]
    .filter(Boolean)
    .join(' + ');

/** agentId: open on this Agent (from an Agent's page) instead of the last one. */
export default function DamageSim({ agentId }) {
  const [s, setS] = useState(() => (MOVES[agentId] ? { ...read(), agent: agentId } : read()));
  const set = (patch) => {
    const n = { ...s, ...patch };
    setS(n);
    try {
      localStorage.setItem(KEY, JSON.stringify(n));
    } catch {
      /* not remembered */
    }
  };
  const [role, setRole] = useState(() => AGENT_BY_ID[s.agent].specialty);
  const who = useRef(null);
  // On phones the Agents are one row that scrolls sideways: bring the chosen one into view.
  useEffect(() => {
    const row = who.current;
    const on = row?.querySelector('.is-on');
    if (on && row.scrollWidth > row.clientWidth)
      row.scrollLeft = on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
  }, [s.agent, role]);

  const kit = MOVES[s.agent];
  const a = AGENT_BY_ID[s.agent];
  const element = ATTRIBUTE_BY_ID[baseAttribute(a.attribute)].name;
  const engine = Object.values(W_ENGINE_BY_ID).find((w) => w.signatureOf === a.id);
  const mine = { counts: {}, mind: 0, ability: true, option: !!kit.optionOn, ...(s.of[a.id] ?? {}) };
  const stats = { ...usualStats(a.id), ...(mine.stats ?? {}) };
  const setMine = (patch) => set({ of: { ...s.of, [a.id]: { ...mine, ...patch } } });
  const setStats = (patch) => setMine({ stats: { ...(mine.stats ?? {}), ...patch } });
  const saved = byField(Object.entries(loadMyStats(a.id)));

  const asks = (k) => !!kit.uses?.includes(k);
  const uses = {
    hp: kit.by === 'sheer' || asks('hp'),
    def: kit.by !== 'sheer',
    atk: kit.by !== 'sharp',
    sharp: kit.by === 'sharp',
    defStat: kit.by === 'sharp' || asks('def'),
    anomaly: !!kit.disorder || asks('anomaly'),
    am: asks('am'),
    er: asks('er'),
    imp: asks('imp'),
  };
  const shown = (list) => list.filter((f) => !f[3] || uses[f[3]]);
  const run = (st, patch = {}) => simulate(kit, st, mine.counts, { ...mine, enemy: s.enemy, ...patch });
  const r = run(stats);
  const top = Math.max(1, ...r.rows.map((x) => x.total));
  const share = (n) => (r.total ? Math.round((n / r.total) * 100) : 0);
  const base = bases(a.id);
  const needs = { hp: 'hp', ap: 'anomaly', pen: 'def', atk: 'atk', def: 'defStat' };
  const gains = ROLLS.filter(([, k]) => !needs[k] || uses[needs[k]])
    .map(([name, k, step, of]) => {
      const st = { ...stats, [k]: (stats[k] || 0) + (of ? (base[of] * step) / 100 : step) };
      // Armorers turn each 1% CRIT DMG into 0.35% CRIT Rate.
      if (uses.sharp && k === 'critDmg') st.critRate = (stats.critRate || 0) + step * 0.35;
      return {
        name,
        step,
        unit: k === 'ap' || k === 'pen' ? '' : '%',
        gain: r.total ? run(st).total / r.total - 1 : 0,
      };
    })
    .sort((x, y) => y.gain - x.gain);
  const diff = mine.kept ? (r.total / mine.kept - 1) * 100 : 0;

  return (
    <section className="tool sim" style={{ '--el': ATTRIBUTE_BY_ID[a.attribute].color }}>
      <h3 className="mini-title">Damage sim</h3>
      <p className="muted small">
        What each button does in numbers, with your own stats. All {AGENT_IDS.length} released Agents.
      </p>
      <p className="sim__warn">
        <b>The combos here are simple examples, not the best ones.</b> Use them to compare builds on one Agent and see
        where the damage comes from, not as what you should expect to hit: that depends on your timing, team and enemy.
        Combos differ in length, so the totals don’t rank Agents against each other.
      </p>
      <div className="sim__roles" role="group" aria-label="Specialty">
        {ROLES.map(([id, label]) => (
          <button key={id} type="button" className="chip" aria-pressed={role === id} onClick={() => setRole(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="sim__who" ref={who} role="radiogroup" aria-label="Agent">
        {AGENT_IDS.filter((id) => AGENT_BY_ID[id].specialty === role).map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={id === a.id}
            className={id === a.id ? 'is-on' : ''}
            onClick={() => set({ agent: id })}
          >
            <Portrait agent={AGENT_BY_ID[id]} size="sm" />
            <span>{AGENT_BY_ID[id].name}</span>
          </button>
        ))}
      </div>

      <div className="sim__total" aria-live="polite">
        <p>
          <b>{int(r.total)}</b>{' '}
          <span className="muted">
            average damage<span className="sim__wide"> for the example combo below</span>
          </span>
        </p>
        <div>
          {mine.kept > 0 && (
            <span className={diff >= 0 ? 'sim__up' : 'sim__down'}>
              {diff >= 0 ? '+' : ''}
              {diff.toFixed(1)}% <span className="sim__wide">against your saved build </span>({int(mine.kept)})
            </span>
          )}
          <button type="button" className="btn btn--quiet" onClick={() => setMine({ kept: r.total })}>
            Save<span className="sim__wide">{mine.kept ? ' this one instead' : ' to compare'}</span>
          </button>
        </div>
      </div>

      <div className="sim__set">
        <label className="setcmp__field">
          <span>Enemy</span>
          <select value={s.enemy} onChange={(e) => set({ enemy: e.target.value })}>
            {Object.entries(ENEMIES).map(([id, e]) => (
              <option key={id} value={id}>
                {e.label} ({e.res}% RES)
              </option>
            ))}
          </select>
        </label>
        <div className="sim__mind" role="group" aria-label="Mindscapes">
          <span className="muted small">Mindscape</span>
          {[0, 1, 2, 3, 4, 5, 6].map((m) => {
            const gain = m > mine.mind && r.total ? run(stats, { mind: m }).total / r.total - 1 : 0;
            return (
              <button
                key={m}
                type="button"
                className="chip"
                aria-pressed={mine.mind === m}
                onClick={() => setMine({ mind: m })}
              >
                M{m}
                {gain > 0.0005 && <span className="muted"> +{(gain * 100).toFixed(0)}%</span>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="sim__checks">
        <Check on={mine.stunned} set={(stunned) => setMine({ stunned })}>
          Enemy is Stunned
        </Check>
        {kit.ability && (
          <Check on={mine.ability} set={(ability) => setMine({ ability })}>
            Additional Ability on
          </Check>
        )}
        {kit.option && (
          <Check on={mine.option} set={(option) => setMine({ option })}>
            {kit.option.label}
          </Check>
        )}
        {kit.signature && engine && (
          <Check on={mine.signature} set={(signature) => setMine({ signature })}>
            {engine.name}’s passive
          </Check>
        )}
      </div>

      <h4>What each button does</h4>
      <ul className="sim__moves">
        {r.rows.map((m) => (
          <li key={m.id} className={m.count ? '' : 'is-off'}>
            <div className="sim__what">
              <b>{m.press}</b>
              <span>
                <Plain id={a.id}>{m.does}</Plain>
              </span>
              <span className="muted small sim__nums">
                {m.kind === ECHO ? 'Adds up by itself' : numbers(m)} · {int(m.plain)}
                {m.crit ? ` normal, ${int(m.crit)} CRIT` : m.kind !== ECHO && ', never CRITs'}
                {m.twice && `, ${int(m.twice)} double CRIT`}
              </span>
            </div>
            <div className="sim__count">
              <button
                type="button"
                aria-label={`One less: ${m.press}`}
                disabled={!m.count}
                onClick={() => setMine({ counts: { ...mine.counts, [m.id]: m.count - 1 } })}
              >
                −
              </button>
              <span>{m.count}×</span>
              <button
                type="button"
                aria-label={`One more: ${m.press}`}
                disabled={m.count >= 99}
                onClick={() => setMine({ counts: { ...mine.counts, [m.id]: m.count + 1 } })}
              >
                +
              </button>
            </div>
            <div className="sim__bar">
              <i style={{ width: `${(m.total / top) * 100}%` }} />
            </div>
            <span className="sim__share">{share(m.total)}%</span>
          </li>
        ))}
      </ul>
      <p className="muted small">
        Example combo: {kit.note[0].toLowerCase() + kit.note.slice(1)}{' '}
        {Object.keys(mine.counts).length > 0 && (
          <button type="button" className="sim__link" onClick={() => setMine({ counts: {} })}>
            Back to the example combo
          </button>
        )}
      </p>

      <div className="sim__cols">
        <div>
          <h4>Your stats</h4>
          <p className="muted small">
            From the Agent screen, out of combat. {a.name}’s own passives are added for you.{' '}
            {Object.keys(saved).length > 0 && (
              <button type="button" className="sim__link" onClick={() => setStats(saved)}>
                Use the stats I saved for {a.name}
              </button>
            )}
          </p>
          <div className="sim__grid">
            {shown(FIELDS).map(([k, label, hint]) => (
              <Field
                key={k}
                k={k}
                label={label === 'element' ? `${element} DMG %` : label}
                hint={hint}
                stats={stats}
                set={setStats}
              />
            ))}
            {kit.disorder && (
              <Field
                k="left"
                label="Seconds left on the Anomaly"
                hint={`For Disorder, up to ${kit.disorder.max}`}
                placeholder={String(kit.left)}
                stats={stats}
                set={setStats}
              />
            )}
          </div>
          {mine.stats && (
            <p className="muted small">
              <button type="button" className="sim__link" onClick={() => setMine({ stats: undefined })}>
                Back to the starting stats
              </button>
            </p>
          )}
          <SimFold title="Buffs in the fight">
            <p className="muted small">From teammates, 4-piece sets and other W-Engines.</p>
            <div className="sim__grid">
              {shown(FIGHT).map(([k, label, hint]) => (
                <Field key={k} k={k} label={label} hint={hint} stats={stats} set={setStats} />
              ))}
              <Field k="stun" label="Stun DMG Multiplier %" placeholder="150" stats={stats} set={setStats} />
            </div>
          </SimFold>
          <SimFold title="DMG Bonuses for one kind of move" closed>
            <div className="sim__grid">
              {MORE.map(([k, label]) => (
                <Field key={k} k={k} label={label} stats={stats} set={setStats} />
              ))}
            </div>
          </SimFold>
        </div>
        <div className="sim__next">
          <h4>What to raise next</h4>
          <p className="muted small">One more S-Rank substat roll, for {a.name} with these stats:</p>
          <ol className="sim__gains">
            {gains.map((g) => (
              <li key={g.name}>
                <span>
                  {g.name.replace(' %', '')}{' '}
                  <span className="muted small">
                    +{g.step}
                    {g.unit}
                  </span>
                </span>
                <b>+{(g.gain * 100).toFixed(2)}%</b>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <SimFold title="What’s counted, and what isn’t">
        <p className="muted small">
          {kit.missing} Lv. 60 with skills at Lv. 12 and the Core Skill at F, against one enemy with 953 DEF. Attacks
          that mix two Attributes count as {a.name}’s own. How fast Anomalies build up, Daze and teammates’ own hits
          aren’t counted, and the passives above count as always on. Use it to compare builds, not to predict exact
          numbers.
        </p>
      </SimFold>
    </section>
  );
}
