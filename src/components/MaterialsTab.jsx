import { useState } from 'react';
import { materialIcon } from '../lib/materialIcons.js';
import { ATTRIBUTE_BY_ID, SPECIALTY_BY_ID, shortName, signatureOf } from '../data/game.js';
import { AGENT_MATS_KNOWN, ESTIMATED_MATS, SKILL_COUNT, materialsFor, planFor, sharedWith } from '../data/materials.js';
import { canPlan, track } from '../lib/inventory.js';
import { CORE_LETTERS, SKILL_ORDER, myBuildOf, myExtrasOf } from '../lib/myBuilds.js';
import MiniAgents from './MiniAgents.jsx';
import WEngineArt from './WEngineArt.jsx';
import { mergeItems, wEngineMaterials } from '../data/levelMats.js';

const fmt = (n) => n.toLocaleString('en');
// Short marks on each item's colour tile.
const KIND_MARK = { seal: 'S', chip: 'C', hdd: 'D', boss: 'H', pass: 'P', denny: '$', exp: 'X' };

// The Agent page's Materials tab: what to farm to reach level 60, max the
// skills and finish the Core Skill, with where each item drops and who else
// farms the same bosses.
export default function MaterialsTab({ agent: a }) {
  // The plan: from where the Agent is now to where you want them (defaults: a full build).
  const [level, setLevel] = useState([1, 60]);
  const [skill, setSkill] = useState([1, 12]);
  const [allSkills, setAllSkills] = useState(true);
  const [mine, setMine] = useState(null); // per-skill levels read from My build
  const [core, setCore] = useState([0, 6]);
  const full = materialsFor(a.id);
  const extras = myExtrasOf(a.id);
  const mindscape = myBuildOf(a.id)?.mindscape ?? 0;
  // My build's skill levels include Mindscape bonuses (+2 at M3 and M5); the cost is on the base level.
  const baseLevels = extras.skills
    ? SKILL_ORDER.map((k) =>
        Math.max(1, Math.min(12, (extras.skills[k] ?? 1) - (mindscape >= 5 ? 4 : mindscape >= 3 ? 2 : 0))),
      )
    : null;
  const skillPairs = mine
    ? mine.map((f) => [f, Math.max(f, skill[1])])
    : Array(allSkills ? SKILL_COUNT : 1).fill(skill);
  const m = full && planFor(a.id, { level, skills: skillPairs, core });
  const isFull =
    level[0] === 1 &&
    level[1] === 60 &&
    !mine &&
    skill[0] === 1 &&
    skill[1] === 12 &&
    allSkills &&
    core[0] === 0 &&
    core[1] === 6;
  if (!m) {
    return (
      <section className="mats">
        <h3 className="mini-title">Materials</h3>
        <p className="muted small">
          {a.upcoming
            ? `${a.name}’s materials are listed here once they’re released.`
            : `No material list for ${a.name} yet.`}
        </p>
      </section>
    );
  }
  const sig = signatureOf(a.id);
  const sigMats = sig && !sig.upcoming ? wEngineMaterials(sig) : null;
  const total = mergeItems([m.promotion, m.skill, m.core, isFull ? (sigMats ?? []) : []]);
  const none = (list) => (list.length ? null : <p className="muted small">Nothing needed for this step.</p>);

  return (
    <section className="mats">
      <h3 className="mini-title">Materials</h3>
      <p className="muted small">
        Everything to take {shortName(a)} from where they are to where you want them, and where it drops. Starts as a
        full build: set your current levels to see only what’s left.
      </p>

      {canPlan(a.id) && (
        <a className="btn btn--quiet btn--small" href="#inventory" onClick={() => track(a.id)}>
          Track what I’m missing
        </a>
      )}

      <div className="mats__plan" aria-label="Plan">
        <PlanRow label="Level" from={level[0]} to={level[1]} options={LEVELS} onChange={setLevel} />
        <PlanRow
          label="Skills"
          from={mine ? null : skill[0]}
          to={skill[1]}
          options={SKILL_LEVELS}
          onChange={(v) => {
            setSkill(v);
          }}
          fromLabel={mine ? 'Your build' : null}
          extra={
            <span className="mats__switch" role="radiogroup" aria-label="Skills to count">
              {[['all', `All ${SKILL_COUNT}`], ['one', 'One'], ...(baseLevels ? [['mine', 'From my build']] : [])].map(
                ([v, l]) => {
                  const on = v === 'mine' ? !!mine : !mine && (v === 'all') === allSkills;
                  return (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      className={`skills__level${on ? ' is-on' : ''}`}
                      onClick={() => {
                        if (v === 'mine') {
                          setMine(baseLevels);
                          // Its Core Skill too, when the build has one.
                          if (extras.core != null) setCore([extras.core, Math.max(extras.core, core[1])]);
                        } else {
                          setMine(null);
                          setAllSkills(v === 'all');
                        }
                      }}
                    >
                      {l}
                    </button>
                  );
                },
              )}
            </span>
          }
        />
        <PlanRow label="Core Skill" from={core[0]} to={core[1]} options={CORE_OPTS} onChange={setCore} />
        {!isFull && (
          <button
            type="button"
            className="btn btn--quiet btn--small"
            onClick={() => {
              setLevel([1, 60]);
              setSkill([1, 12]);
              setAllSkills(true);
              setMine(null);
              setCore([0, 6]);
            }}
          >
            Full build
          </button>
        )}
      </div>

      <Group title="Level up" note={`Promotions, level ${level[0]} → ${level[1]}`} items={m.promotion}>
        {none(m.promotion)}
        <p className="muted small mats__foot">
          <span className="mats__exp">
            <img src={materialIcon('Trainee Investigator Log')} alt="" width="22" height="22" />
            <img src={materialIcon('Senior Investigator Log')} alt="" width="22" height="22" />
            <img src={materialIcon('Official Investigator Log')} alt="" width="22" height="22" />
          </span>
          Agent EXP: Trainee, Senior and Official Investigator Logs from Combat Simulation · Investigation
          Specialization.
        </p>
      </Group>

      <Group
        title="Skills"
        note={
          mine
            ? `From your build (${mine.join(', ')}) → ${skill[1]}`
            : allSkills
              ? `All ${SKILL_COUNT} skills, level ${skill[0]} → ${skill[1]}`
              : `One skill, level ${skill[0]} → ${skill[1]}`
        }
        items={m.skill}
      >
        {none(m.skill)}
        <p className="muted small mats__foot">
          {m.chipAttr} skill chips. The Hamster Cage Pass is only for level 11 → 12.
        </p>
      </Group>

      <Group title="Core Skill" note={`${CORE_LETTERS[core[0]]} → ${CORE_LETTERS[core[1]]}`} items={m.core}>
        {none(m.core)}
        {ESTIMATED_MATS.has(a.id) && (
          <p className="muted small mats__foot">
            <span className="passive__est">Estimated</span> {a.name} isn’t released yet. The promotion seals and skill
            chips follow other {ATTRIBUTE_BY_ID[a.attribute]?.name} {SPECIALTY_BY_ID[a.specialty]?.name} Agents;{' '}
            {AGENT_MATS_KNOWN(a.id)
              ? 'the Core Skill drops come from community reports until they’re confirmed in game.'
              : 'the Expert Challenge and Notorious Hunt drops haven’t been announced yet.'}
          </p>
        )}
        <Shared label="Same Expert Challenge" ids={sharedWith(a.id, 2)} />
        <Shared label="Same Notorious Hunt" ids={sharedWith(a.id, 3)} />
      </Group>

      {sigMats && (
        <Group title="Signature W-Engine" note={`${sig.name}, level 1 → 60`} items={sigMats}>
          <p className="muted small mats__foot">
            <a href={`#w-engine-${sig.id}`} className="mats__sig">
              <WEngineArt w={sig} size={22} />
              {sig.name}
            </a>{' '}
            Promotion components follow its type ({SPECIALTY_BY_ID[sig.specialty]?.name}).
          </p>
        </Group>
      )}

      <Group
        closed
        title={isFull ? 'Full build total' : 'Plan total'}
        note={isFull ? (sigMats ? 'Agent + signature W-Engine' : 'Agent') : 'Agent, for the plan above'}
        items={total}
      >
        <p className="muted small mats__foot">The same items added up across every section above.</p>
      </Group>

      <p className="muted small">
        Costs and drop locations from the{' '}
        <a href="https://zenless-zone-zero.fandom.com/" target="_blank" rel="noreferrer">
          Zenless Zone Zero Wiki
        </a>
        .
      </p>
    </section>
  );
}

const LEVELS = [1, 10, 20, 30, 40, 50, 60].map((v) => [v, String(v)]);
const SKILL_LEVELS = Array.from({ length: 12 }, (_, i) => [i + 1, String(i + 1)]);
const CORE_OPTS = CORE_LETTERS.map((l, i) => [i, l]);

/** "Level  [from] → [to]": the target never goes below the start. */
function PlanRow({ label, from, to, options, onChange, extra, fromLabel }) {
  return (
    <div className="mats__planrow">
      <span className="mats__planlabel">{label}</span>
      {fromLabel ? (
        <span className="mats__planfixed">{fromLabel}</span>
      ) : (
        <select
          aria-label={`${label} from`}
          value={from}
          onChange={(e) => onChange([Number(e.target.value), Math.max(Number(e.target.value), to)])}
        >
          {options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      )}
      <span aria-hidden="true">→</span>
      <select
        aria-label={`${label} to`}
        value={to}
        onChange={(e) => onChange([Math.min(from ?? 0, Number(e.target.value)), Number(e.target.value)])}
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      {extra}
    </div>
  );
}

// The item's icon where we have one, else a colour tile with a letter.
export function MatIcon({ item }) {
  const src = materialIcon(item.name);
  if (src)
    return <img className="mats__icon" src={src} alt="" width="34" height="34" loading="lazy" decoding="async" />;
  return (
    <span className="mats__dot" aria-hidden="true">
      {KIND_MARK[item.kind] ?? ''}
    </span>
  );
}

/** A list of items with icon, name, where it drops and how many. */
export function MatList({ items }) {
  return (
    <ul className="mats__list">
      {items.map((x) => (
        <li key={x.name} className={`mats__item mats__item--${x.kind}`}>
          <MatIcon item={x} />
          <span className="mats__name">
            <b>{x.name}</b>
            <span className="muted small">{x.source}</span>
          </span>
          <span className="mats__qty">×{fmt(x.qty)}</span>
        </li>
      ))}
    </ul>
  );
}

// A collapsible group of materials.
function Group({ title, note, items, action, children, closed = false }) {
  return (
    <details className="skills__group" open={!closed}>
      <summary>
        <span className="skills__cat">{title}</span>
        <span className="skills__peek">{note}</span>
      </summary>
      <div className="skills__body">
        {action}
        <MatList items={items} />
        {children}
      </div>
    </details>
  );
}

// Agents who farm the same thing.
function Shared({ label, ids }) {
  if (!ids.length) return null;
  return (
    <div className="mats__shared">
      <h4 className="micro-title">{label}</h4>
      <MiniAgents ids={ids} />
    </div>
  );
}
