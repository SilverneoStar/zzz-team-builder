import { useEffect, useMemo, useState } from 'react';
import { gearBuildOf } from '../lib/builds.js';
import { DRIVE_DISC_BY_ID, W_ENGINES, W_ENGINE_BY_ID, discSets, shortName } from '../data/game.js';
import { showBeta, useShowBeta } from '../lib/betaInfo.js';
import { BETA_POTENTIAL, ROMAN, hasPotential } from '../data/potentials.js';
import WEngineArt from './WEngineArt.jsx';
import { discBonuses, normaliseDiscs } from '../lib/discs.js';
import { myBuildOf, myExtrasOf } from '../lib/myBuilds.js';
import { compareBase, compareSets } from '../lib/setCompare.js';
import DiscArt from './DiscArt.jsx';

const SKILL_FILES = import.meta.glob('../data/skills/*.json', { import: 'default' });

// Build tab: pick two 4-piece + 2-piece pairs and see which suits the Agent
// better, on the same discs (the player's saved build, or the recommended
// main stats). How it scores is in lib/setCompare.js.

const fmtStat = (k, v) => {
  if (v == null) return '—';
  if (k === 'ATK' || k === 'Sheer Force' || k === 'Impact' || k === 'Anomaly Proficiency')
    return Math.round(v).toLocaleString('en');
  return `${Math.round(v * 10) / 10}%`;
};

function defaults(agentId, mine) {
  const b = gearBuildOf(agentId);
  const four = b?.fourPiece ?? [];
  const two = b?.twoPiece ?? [];
  const pickTwo = (f, skip) => two.find((id) => id !== f && id !== skip) ?? discSets().find((d) => d.id !== f)?.id;
  const w0 = (mine?.wEngine && W_ENGINE_BY_ID[mine.wEngine] ? mine.wEngine : null) ?? b?.wEngines?.[0] ?? null;
  let A = four[0] ? { four: four[0], two: pickTwo(four[0]) } : null;
  if (mine) {
    const { four: f, twos } = discBonuses(normaliseDiscs(mine.discs ?? []));
    const t = twos.find((id) => id !== f);
    if (f && t) A = { four: f, two: t };
  }
  A ??= { four: discSets()[0].id, two: discSets()[1].id };
  const ph = mine?.refinement ?? 1;
  A = { w: w0, phase: ph, ...A };
  const altFour = four.find((id) => id !== A.four);
  const B = {
    w: w0,
    phase: ph,
    ...(altFour ? { four: altFour, two: pickTwo(altFour) } : { four: A.four, two: pickTwo(A.four, A.two) }),
  };
  return { A, B };
}

// Pick a W-Engine and disc sets to compare.
function SetPicker({ label, value, onChange, agent }) {
  const agentId = agent.id;
  const b = gearBuildOf(agentId);
  const recW = b?.wEngines ?? [];
  const engines = W_ENGINES.filter((w) => !w.beta || showBeta());
  const sameType = engines.filter((w) => !recW.includes(w.id) && w.specialty === agent.specialty);
  const otherW = engines.filter((w) => !recW.includes(w.id) && w.specialty !== agent.specialty);
  const rec4 = b?.fourPiece ?? [];
  const rec2 = b?.twoPiece ?? [];
  const all = discSets();
  const options = (rec, skip) => (
    <>
      {rec.length > 0 && (
        <optgroup label="In the recommended build">
          {rec
            .filter((id) => id !== skip)
            .map((id) => (
              <option key={id} value={id}>
                {DRIVE_DISC_BY_ID[id].name}
              </option>
            ))}
        </optgroup>
      )}
      <optgroup label="Other sets">
        {all
          .filter((d) => !rec.includes(d.id) && d.id !== skip)
          .map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
      </optgroup>
    </>
  );
  return (
    <div className="setcmp__side" data-side={label}>
      <span className="setcmp__badge">{label}</span>
      <div className="setcmp__art">
        {value.w && <WEngineArt w={W_ENGINE_BY_ID[value.w]} size={40} />}
        <DiscArt id={value.four} size={40} />
        <DiscArt id={value.two} size={26} />
      </div>
      <div className="setcmp__wrow">
        <label className="setcmp__field">
          <span>W-Engine</span>
          <select value={value.w ?? ''} onChange={(e) => onChange({ ...value, w: e.target.value })}>
            {recW.length > 0 && (
              <optgroup label="In the recommended build">
                {recW.map((id) => (
                  <option key={id} value={id}>
                    {W_ENGINE_BY_ID[id].name}
                    {W_ENGINE_BY_ID[id].signatureOf === agentId ? ' (signature)' : ''}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Same type">
              {sameType.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.rank})
                </option>
              ))}
            </optgroup>
            <optgroup label="Other types">
              {otherW.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.rank})
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <label className="setcmp__field setcmp__phase">
          <span>Phase</span>
          <select value={value.phase ?? 1} onChange={(e) => onChange({ ...value, phase: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5].map((p) => (
              <option key={p} value={p}>
                P{p}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="setcmp__field">
        <span>4-piece</span>
        <select
          value={value.four}
          onChange={(e) =>
            onChange({ ...value, four: e.target.value, two: value.two === e.target.value ? '' : value.two })
          }
        >
          {options(rec4)}
        </select>
      </label>
      <label className="setcmp__field">
        <span>2-piece</span>
        <select value={value.two} onChange={(e) => onChange({ ...value, two: e.target.value })}>
          {!value.two && <option value="">Pick a set</option>}
          {options(rec2, value.four)}
        </select>
      </label>
    </div>
  );
}

function rankText(r, kind) {
  if (r === 0) return `#1 ${kind}`;
  if (r > 0) return `#${r + 1} ${kind}`;
  return `Not in the build`;
}

// Compare two gear setups side by side.
export default function SetCompare({ agent: a, bare = false }) {
  const mine = useMemo(() => myBuildOf(a.id), [a.id]);
  const [{ A, B }, setPair] = useState(() => defaults(a.id, mine));
  const base = useMemo(() => compareBase(a.id, mine), [a.id, mine]);
  const core = myExtrasOf(a.id).core;
  const [mindscape, setMindscape] = useState(() => mine?.mindscape ?? 0);
  const [potential, setPotential] = useState(() => mine?.potential ?? 0);
  const beta = useShowBeta();
  const canPotential = hasPotential(a.id) || (BETA_POTENTIAL.has(a.id) && beta);
  const [kit, setKit] = useState(null);
  useEffect(() => {
    let live = true;
    setKit(null);
    SKILL_FILES[`../data/skills/${a.id}.json`]?.().then((k) => live && setKit(k));
    return () => {
      live = false;
    };
  }, [a.id]);
  const res = useMemo(
    () =>
      A.two && B.two && base.loadout
        ? compareSets(a.id, base.loadout, A, B, core, kit, mindscape, canPotential ? potential : 0)
        : null,
    [a.id, A, B, base, core, kit, mindscape, potential, canPotential],
  );
  const name = shortName(a);

  let verdict = null;
  if (res) {
    const d = res.B.fit - res.A.fit;
    const g = res.gain;
    const out =
      res.outputName && g != null
        ? `${res.outputName} in combat: B is ${Math.abs(g) < 0.05 ? 'level with' : `${Math.abs(g).toFixed(1)}% ${g > 0 ? 'higher than' : 'lower than'}`} A.`
        : 'From the recommended build, stat goals and squad buffs.';
    verdict =
      Math.abs(d) <= 2
        ? { text: `About even for ${name}`, sub: `${out} Pick whichever you have better discs in.` }
        : { win: d > 0 ? 'B' : 'A', text: `${d > 0 ? 'B' : 'A'} fits ${name} better`, sub: out };
  }

  const rows = res
    ? (() => {
        const sp = a.specialty;
        const keys =
          sp === 'anomaly'
            ? ['ATK', 'Anomaly Proficiency', 'DMG%', 'PEN Ratio']
            : sp === 'stun'
              ? ['Impact', 'Daze%', 'ATK', 'CRIT Rate']
              : sp === 'support' || sp === 'defense'
                ? ['ATK', 'CRIT Rate', 'DMG%']
                : sp === 'rupture'
                  ? ['Sheer Force', 'CRIT Rate', 'CRIT DMG', 'DMG%']
                  : ['ATK', 'CRIT Rate', 'CRIT DMG', 'DMG%', 'PEN Ratio'];
        return keys.map((k) => {
          const va = res.A.inCombat[k] ?? 0;
          const vb = res.B.inCombat[k] ?? 0;
          const max = Math.max(
            va,
            vb,
            k === 'CRIT Rate' ? 100 : k === 'PEN Ratio' || k === 'DMG%' || k === 'Daze%' ? 30 : 1,
          );
          return { k, va, vb, max };
        });
      })()
    : [];

  return (
    <section className={`setcmp${bare ? ' setcmp--bare' : ''}`}>
      {!bare && <h4 className="micro-title">Compare gear</h4>}
      <p className="muted small">
        Both sides use{' '}
        {base.own
          ? 'the discs in your saved build'
          : 'the recommended main stats with typical substats (save a build on My build to use your own discs)'}
        , with only the W-Engine and sets swapped. Their Core Passive, Additional Ability, Mindscapes and Potential
        count on both sides.
      </p>
      <div className="setcmp__agentrow">
        <label className="setcmp__field">
          <span>Mindscape</span>
          <select value={mindscape} onChange={(e) => setMindscape(Number(e.target.value))}>
            {[0, 1, 2, 3, 4, 5, 6].map((m) => (
              <option key={m} value={m}>
                M{m}
              </option>
            ))}
          </select>
        </label>
        {canPotential && (
          <label className="setcmp__field">
            <span>Potential</span>
            <select value={potential} onChange={(e) => setPotential(Number(e.target.value))}>
              {[0, 1, 2, 3, 4, 5, 6].map((p) => (
                <option key={p} value={p}>
                  {p === 0 ? 'None' : ROMAN[p]}
                </option>
              ))}
            </select>
          </label>
        )}
        <span className="muted small">{name}’s own, the same on both sides.</span>
      </div>
      <div className="setcmp__picks">
        <SetPicker label="A" value={A} agent={a} onChange={(v) => setPair({ A: v, B })} />
        <span className="setcmp__vs" aria-hidden="true">
          vs
        </span>
        <SetPicker label="B" value={B} agent={a} onChange={(v) => setPair({ A, B: v })} />
      </div>

      {!res && <p className="muted small">Pick a 2-piece set on both sides to compare.</p>}
      {res && (
        <>
          <div className={`setcmp__verdict${verdict.win ? ` is-${verdict.win}` : ''}`} role="status">
            <b>{verdict.text}</b>
            <span>{verdict.sub}</span>
          </div>

          <div className="setcmp__kpis">
            {[
              ['A', res.A],
              ['B', res.B],
            ].map(([k, s]) => (
              <div key={k} className={`setcmp__kpi${verdict.win === k ? ' is-win' : ''}`}>
                <div className="setcmp__fit">
                  <span className="setcmp__badge">{k}</span>
                  <b>{s.fit}</b>
                  <span className="muted small">/100 fit</span>
                </div>
                <div className="setcmp__meter" aria-hidden="true">
                  <i style={{ width: `${s.fit}%` }} />
                </div>
                <dl>
                  {res.outputName && (
                    <div>
                      <dt>{res.outputName}</dt>
                      <dd>{k === 'A' ? '100' : (100 + res.gain).toFixed(1)}</dd>
                    </div>
                  )}
                  {s.goals.length > 0 && (
                    <div>
                      <dt>Stat goals</dt>
                      <dd>
                        {s.goals.filter((g) => g.have >= g.value * 0.95).length}/{s.goals.length}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>W-Engine</dt>
                    <dd>{rankText(s.rankW, 'pick')}</dd>
                  </div>
                  <div>
                    <dt>4-piece</dt>
                    <dd>{s.needOk ? rankText(s.rank4, 'pick') : 'Can’t turn on'}</dd>
                  </div>
                  <div>
                    <dt>2-piece</dt>
                    <dd>{rankText(s.rank2, 'pick')}</dd>
                  </div>
                  {(s.squad['DMG%'] > 0 || s.squad['CRIT DMG'] > 0 || s.squad.ATK > 0) && (
                    <div>
                      <dt>Squad buff</dt>
                      <dd>
                        {[
                          s.squad.ATK && `ATK +${s.squad.ATK}`,
                          s.squad['DMG%'] && `DMG +${s.squad['DMG%']}%`,
                          s.squad['CRIT DMG'] && `CRIT DMG +${s.squad['CRIT DMG']}%`,
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            ))}
          </div>

          <h5 className="setcmp__chart-title">In combat, at full stacks</h5>
          <div className="setcmp__chart">
            {rows.map((r) => (
              <div key={r.k} className="setcmp__row">
                <span className="setcmp__label">
                  {r.k === 'DMG%' ? 'DMG bonus' : r.k === 'Daze%' ? 'Daze bonus' : r.k === 'PEN Ratio' ? 'PEN%' : r.k}
                </span>
                <div className="setcmp__bars">
                  {[
                    ['A', r.va],
                    ['B', r.vb],
                  ].map(([k, v]) => (
                    <div key={k} className={`setcmp__bar setcmp__bar--${k}`}>
                      <span className="setcmp__track">
                        <i style={{ width: `${Math.max(2, (v / r.max) * 100)}%` }} />
                      </span>
                      <span className="setcmp__val">
                        <b>{k}</b> {fmtStat(r.k, v)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <details className="setcmp__effects">
            <summary>What each side turns on</summary>
            {[
              ['A', res.A.effects.filter((e) => e.set !== 'kit')],
              ['B', res.B.effects.filter((e) => e.set !== 'kit')],
              [`${name} (both sides)`, res.A.effects.filter((e) => e.set === 'kit')],
            ].map(([k, list]) => (
              <ul key={k}>
                <li className="setcmp__effects-head">
                  {k.length === 1 ? <span className="setcmp__badge">{k}</span> : <b>{k}</b>}
                </li>
                {k.length > 1 && !list.length && (
                  <li className="is-off">Nothing in their kit this comparison counts.</li>
                )}
                {list.map((e, i) => (
                  <li key={i} className={e.on ? 'is-on' : 'is-off'}>
                    <span aria-hidden="true">{e.on ? '✓' : '✕'}</span> {e.text}
                    {e.part && <em> · counted at half, only some hits</em>}
                    {!e.on && e.why && <em> · {e.why}</em>}
                  </li>
                ))}
              </ul>
            ))}
          </details>
          <p className="muted small">
            Fit: 40 from where the W-Engine and sets sit in the recommended build, 30 from stat goals on the Agent
            screen, 30 from{' '}
            {res.outputName === 'Daze'
              ? 'Daze (18) and squad buffs (12)'
              : res.outputName
                ? `${res.outputName} in combat`
                : 'squad buffs'}
            . Buffs are at full stacks, with W-Engine passives grown 15% per Phase, so real fights land a bit lower for
            both.
          </p>
        </>
      )}
    </section>
  );
}
