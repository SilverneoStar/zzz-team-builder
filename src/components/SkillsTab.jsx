import { useEffect, useState } from 'react';
import { useShowBeta } from '../lib/betaInfo.js';
import BetaHidden from './BetaHidden.jsx';
import Plain, { NameList } from './Plain.jsx';
import { AGENTS } from '../data/agents.js';
import { passiveCondition, passiveStatus } from '../lib/analyze.js';

// One small JSON file per Agent, loaded only when their Skills tab opens.
const FILES = import.meta.glob('../data/skills/*.json', { import: 'default' });
const fileFor = (id) => FILES[`../data/skills/${id}.json`];

/** Starts loading an Agent's skill summaries early (AgentDetail calls this on open). */
export const prefetchSkills = (id) => fileFor(id)?.().catch(() => {});
// True when the Agent has skill data.
export const hasSkills = (id) => Boolean(fileFor(id));

const CATS = ['Basic Attack', 'Dodge', 'Assist', 'Special Attack', 'Chain Attack'];
const ICON = {
  'Basic Attack': 'basic',
  Dodge: 'dodge',
  Assist: 'assist',
  'Special Attack': 'special',
  'Chain Attack': 'chain',
  'Core Passive': 'core',
};
// The in-game skill-type icons in public/skills/<name>.webp.
const SkillIcon = ({ cat }) =>
  ICON[cat] ? (
    <img
      className="skills__icon"
      src={`${import.meta.env.BASE_URL}skills/${ICON[cat]}.webp`}
      alt=""
      width="28"
      height="28"
      loading="lazy"
      decoding="async"
    />
  ) : null;

const LEVELS = ['Base', 'A', 'B', 'C', 'D', 'E', 'F'];
const WIKI = 'https://zenless-zone-zero.fandom.com/wiki/';

// Puts the numbers for the chosen level into "{0}", "{1}" … in a summary.
function fill(text, values) {
  return text.split(/(\{\d+\})/).map((part, i) => {
    const m = part.match(/^\{(\d+)\}$/);
    return m ? (
      <b key={i} className="skills__num">
        {values[Number(m[1])] ?? '?'}
      </b>
    ) : (
      part
    );
  });
}

// Each paragraph, with the game's names explained (Plain).
const paras = (id, text, values = []) =>
  text.split('\n').map((line, i) => (
    <p key={i}>
      <Plain id={id} rest={(s) => fill(s, values)}>
        {line}
      </Plain>
    </p>
  ));

// A skill with several versions (like Pyrois's four Ultimates): each one's
// effect in short and when it's best to use.
const Parts = ({ parts }) => (
  <ol className="skills__parts">
    {parts.map((p) => (
      <li key={p.name}>
        <div className="skills__part-head">
          {p.dir && <span className="card__tag">{p.dir}</span>}
          <b>{p.name}</b>
        </div>
        <p>{p.what}</p>
        {p.best && (
          <p className="skills__best">
            <b>Best used:</b> {p.best}
          </p>
        )}
      </li>
    ))}
  </ol>
);

// A recommended combo or rotation, step by step: who acts, which skill (with
// its icon), the skill's name or Ultimate branch, and a short note.
const SKILL_ICON = {
  basic: 'basic',
  dodge: 'dodge',
  assist: 'assist',
  special: 'special',
  chain: 'chain',
  ult: 'chain',
};
const nameOf = (id) => AGENTS.find((x) => x.id === id)?.name ?? id;
const Rotation = ({ r, agentId }) => (
  <details className="skills__group rotation" open>
    <summary>
      <span className="skills__cat">Recommended rotation</span>
      <span className="skills__peek">{r.title}</span>
    </summary>
    {r.before && (
      <p className="rotation__before">
        <b>Before:</b> {r.before}
      </p>
    )}
    <ol className="rotation__steps">
      {r.steps.map((st, i) => (
        <li key={i} className={st.skill === 'ult' ? 'is-ult' : undefined}>
          <span className="rotation__num">{i + 1}</span>
          <img
            className={`rotation__who${st.who === agentId ? '' : ' is-other'}`}
            src={`${import.meta.env.BASE_URL}agents/${st.who}.webp`}
            alt={nameOf(st.who)}
            title={nameOf(st.who)}
            width="32"
            height="32"
            loading="lazy"
          />
          <img
            className="skills__icon"
            src={`${import.meta.env.BASE_URL}skills/${SKILL_ICON[st.skill]}.webp`}
            alt=""
            width="28"
            height="28"
            loading="lazy"
          />
          <div className="rotation__body">
            <div className="rotation__act">
              <b>{st.act}</b>
              {st.branch && <span className="card__tag">{st.branch}</span>}
              {st.name && <span className="rotation__name">{st.name}</span>}
            </div>
            {st.note && <p>{st.note}</p>}
          </div>
        </li>
      ))}
    </ol>
    {r.why && (
      <p className="skills__best rotation__why">
        <b>Why it works:</b> {r.why}
      </p>
    )}
    {r.from && <p className="muted small">{r.from}.</p>}
  </details>
);

// The Agent page's Skills tab: every skill in short, the Core Passive at each
// level (Base, A–F), the Additional Ability and whether the current team turns
// it on, Mindscapes, and Potential where the Agent has one.
export default function SkillsTab({ agent: a, team }) {
  const [kit, setKit] = useState(null);
  const [failed, setFailed] = useState(false);
  const showBeta = useShowBeta();

  useEffect(() => {
    let live = true;
    setKit(null);
    setFailed(false);
    const load = fileFor(a.id);
    if (load)
      load()
        .then((k) => live && setKit(k))
        .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [a.id]);

  if (!fileFor(a.id)) {
    return (
      <section className="skills">
        <h3 className="mini-title">Skills</h3>
        <p className="muted small">
          {a.upcoming
            ? `${a.name}’s skills arrive here once they’re released.`
            : `${a.name}’s skill summaries are on the way.`}
        </p>
      </section>
    );
  }
  if (failed)
    return <p className="muted small">Couldn’t load the skills. Check your connection and reopen this tab.</p>;
  if (!kit)
    return (
      <p className="muted small" role="status">
        Loading skills…
      </p>
    );

  if (kit.beta && !showBeta)
    return (
      <section className="skills">
        <h3 className="mini-title">Skills</h3>
        <BetaHidden what={`${a.name}’s kit`} />
      </section>
    );

  const inTeam = team?.members.includes(a.id);
  const mindscape = inTeam ? (team.loadouts?.[a.id]?.mindscape ?? 0) : null;

  return (
    <section className="skills">
      <h3 className="mini-title">Skills</h3>
      <p className="muted small">Short summaries in plain words, with the game’s numbers. Tap a section to open it.</p>

      {CATS.map((cat) => {
        const list = kit.skills.filter((s) => s[0] === cat);
        if (!list.length) return null;
        return (
          <details key={cat} className="skills__group">
            <summary>
              <SkillIcon cat={cat} />
              <span className="skills__cat">{cat}</span>
              <span className="skills__peek">{[...new Set(list.map((s) => s[2]))].join(' · ')}</span>
            </summary>
            <ul className="skills__list">
              {list.map(([, kind, name, text, parts]) => (
                <li key={kind + name}>
                  <span className="skills__kind">{kind}</span>
                  <b className="skills__name">{name}</b>
                  <p>
                    <Plain id={a.id}>{text}</Plain>
                  </p>
                  {parts && <Parts parts={parts} />}
                </li>
              ))}
            </ul>
          </details>
        );
      })}

      {kit.rotations?.map((r) => (
        <Rotation key={r.title} r={r} agentId={a.id} />
      ))}

      <Core id={a.id} core={kit.core} />
      {kit.ability && <Ability agent={a} ability={kit.ability} team={inTeam ? team : null} />}
      {kit.mindscapes?.length > 0 && <Mindscapes id={a.id} list={kit.mindscapes} current={mindscape} />}
      {kit.potential && (
        <Potential
          id={a.id}
          potential={kit.potential}
          current={inTeam ? (team.loadouts?.[a.id]?.potential ?? 0) : null}
        />
      )}
      {kit.potentialBeta &&
        (showBeta ? <PotentialBeta p={kit.potentialBeta} /> : <BetaHidden what={`${a.name}’s upcoming Potential`} />)}

      <NameList agent={a} />

      {kit.source ? (
        <p className="muted small skills__src">
          {kit.beta && (
            <>
              <span className="card__tag card__tag--warn">Beta</span>{' '}
            </>
          )}
          {a.upcoming && !a.version && !kit.beta && (
            <>
              <span className="card__tag card__tag--warn">Subject to change</span>{' '}
            </>
          )}
          {kit.source}
        </p>
      ) : (
        <p className="muted small skills__src">
          Skill details from the{' '}
          <a href={WIKI + a.name.replace(/ /g, '_')} target="_blank" rel="noreferrer">
            Zenless Zone Zero Wiki
          </a>{' '}
          (CC BY-SA), summarised.
        </p>
      )}
    </section>
  );
}

// Level buttons.
function LevelPicker({ labels, value, onChange, name }) {
  return (
    <div className="skills__levels" role="radiogroup" aria-label={name}>
      {labels.map((l, i) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={value === i}
          className={`skills__level${value === i ? ' is-on' : ''}`}
          onClick={() => onChange(i)}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

// The Core Passive, with a level picker.
function Core({ id, core }) {
  const [lv, setLv] = useState(LEVELS.length - 1);
  const keys = Object.keys(core.values);
  const vals = keys.map((k) => core.values[k][lv]);
  const used = new Set([...core.text.matchAll(/\{(\d+)\}/g)].map((m) => Number(m[1])));
  const extra = keys.filter((_, i) => !used.has(i));
  return (
    <details className="skills__group">
      <summary>
        <SkillIcon cat="Core Passive" />
        <span className="skills__cat">Core Passive</span>
        <span className="skills__peek">{core.name}</span>
      </summary>
      <div className="skills__body">
        {keys.length > 0 && <LevelPicker labels={LEVELS} value={lv} onChange={setLv} name="Core Passive level" />}
        {paras(id, core.text, vals)}
        {extra.length > 0 && (
          <dl className="skills__values">
            {extra.map((k) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{core.values[k][lv]}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </details>
  );
}

// The Additional Ability and whether the team turns it on.
function Ability({ agent: a, ability, team }) {
  const s = team ? passiveStatus(team.members, team.loadouts ?? {}).byId[a.id] : null;
  return (
    <details className="skills__group">
      <summary>
        <span className="skills__cat">Additional Ability</span>
        <span className="skills__peek">{ability.name}</span>
        {s && <span className={`skills__state${s.active ? ' is-on' : ''}`}>{s.active ? 'On' : 'Off'}</span>}
      </summary>
      <div className="skills__body">
        {paras(a.id, ability.text)}
        <p className="muted small">
          {s
            ? s.active
              ? `On in your current team, thanks to ${s.via.join(', ')}.`
              : `Off in your current team. Turns on with: ${passiveCondition(a.id)}.`
            : `Turns on with: ${passiveCondition(a.id)}.`}
        </p>
      </div>
    </details>
  );
}

// The Mindscapes list.
function Mindscapes({ id, list, current }) {
  return (
    <details className="skills__group">
      <summary>
        <span className="skills__cat">Mindscapes</span>
        <span className="skills__peek">{current == null ? 'M1–M6' : `Your team: M${current}`}</span>
      </summary>
      <ol className="skills__ms">
        {list.map((t, i) => (
          <li key={i} className={current != null && i < current ? 'is-on' : ''}>
            <span className="skills__ms-n">M{i + 1}</span>
            <p>
              <Plain id={id}>{t}</Plain>
            </p>
          </li>
        ))}
      </ol>
    </details>
  );
}

/** A Potential or buff announced for an Agent, from beta information. */
function PotentialBeta({ p }) {
  return (
    <details className="skills__group">
      <summary>
        <span className="skills__cat">Potential</span>
        <span className="skills__peek">
          <span className="card__tag card__tag--warn">Beta</span> {p.name}
        </span>
      </summary>
      <div className="skills__body">
        {p.changes.length > 0 && (
          <ul className="skills__list">
            {p.changes.map(([kind, text]) => (
              <li key={kind + text}>
                <span className="skills__kind">{kind}</span>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        )}
        {p.note && <p className="muted small">{p.note}</p>}
        <p className="muted small">{p.source}</p>
      </div>
    </details>
  );
}

// Potential, with a level picker.
function Potential({ id, potential: p, current }) {
  const [lv, setLv] = useState(current || 1);
  const aw = p.awakened;
  const awIdx = lv - (aw?.from ?? 2);
  return (
    <details className="skills__group">
      <summary>
        <span className="skills__cat">Potential</span>
        <span className="skills__peek">
          {p.name}
          {current != null
            ? ` · Your team: ${current ? ['I', 'II', 'III', 'IV', 'V', 'VI'][current - 1] : 'none'}`
            : ''}
        </span>
      </summary>
      <div className="skills__body">
        <LevelPicker
          labels={['I', 'II', 'III', 'IV', 'V', 'VI']}
          value={lv - 1}
          onChange={(i) => setLv(i + 1)}
          name="Potential level"
        />
        <p className="small">
          <b>
            {p.name} {['I', 'II', 'III', 'IV', 'V', 'VI'][lv - 1]}:
          </b>{' '}
          {p.levels[lv - 1]}
        </p>
        <h4 className="micro-title">Upgraded skills</h4>
        {p.note && <p className="muted small">{p.note}</p>}
        <ul className="skills__list">
          {p.skills.map(([kind, name, text]) => (
            <li key={kind + name}>
              <span className="skills__kind">{kind}</span>
              <b className="skills__name">{name}</b>
              <p>
                <Plain id={id}>{text}</Plain>
              </p>
            </li>
          ))}
        </ul>
        {aw && (
          <>
            <h4 className="micro-title">Awakened Potential · {aw.name}</h4>
            {awIdx >= 0 ? (
              paras(
                id,
                aw.text,
                aw.values.map((v) => v[awIdx]),
              )
            ) : (
              <p className="muted small">Unlocks at {p.name} II.</p>
            )}
          </>
        )}
      </div>
    </details>
  );
}
