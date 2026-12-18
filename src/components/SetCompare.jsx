import { useEffect, useMemo, useState } from 'react';
import { gearBuildOf } from '../lib/builds.js';
import { AGENT_BY_ID, DRIVE_DISC_BY_ID, W_ENGINES, W_ENGINE_BY_ID, discSets, shortName } from '../data/game.js';
import { showBeta, useShowBeta } from '../lib/betaInfo.js';
import { BETA_POTENTIAL, ROMAN, hasPotential } from '../data/potentials.js';
import WEngineArt from './WEngineArt.jsx';
import { discBonuses, normaliseDiscs } from '../lib/discs.js';
import { myBuildOf, myExtrasOf } from '../lib/myBuilds.js';
import { compareBase, compareSets, newerThanGuides, setPurpose } from '../lib/setCompare.js';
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

// Where a piece sits in the guide's build, or that it's newer than the guides.
function guideText(r, item) {
  if (r >= 0) return `#${r + 1} guide pick`;
  if (newerThanGuides(item)) return `New in ${item.version}`;
  return 'Not a guide pick';
}

const STAT_NAME = { 'DMG%': 'DMG', 'Daze%': 'Daze', 'ATK%': 'ATK', 'Impact%': 'Impact', 'PEN Ratio': 'DEF ignored' };
const TYPE_NAME = { armorer: 'Armorer', attack: 'Attack', anomaly: 'Anomaly', stun: 'Stun', rupture: 'Rupture' };

// A squad buff in a few words, e.g. "Sharp DMG +8%" or "CRIT DMG +30%".
function buffText(e) {
  const name = e.for === 'armorer' && e.stat === 'DMG%' ? 'Sharp DMG' : (STAT_NAME[e.stat] ?? e.stat);
  const unit = e.stat === 'ATK' || e.stat === 'Impact' || e.stat === 'Anomaly Proficiency' ? '' : '%';
  return `${name} +${e.value}${unit}`;
}

// One piece of a side (W-Engine, 4-piece or 2-piece): what it does, and what turns on for the Agent.
function Piece({ title, item, extra, purpose, lines, effects, name }) {
  return (
    <div className="setcmp__piece">
      <b className="setcmp__piece-name">
        {title}
        {newerThanGuides(item) && <span className="setcmp__new">New in {item.version}</span>}
      </b>
      {extra && <span className="muted small">{extra}</span>}
      {purpose && <p className="setcmp__purpose">{purpose}</p>}
      {lines.map((l, i) => (
        <p key={i} className="setcmp__piece-text">
          {l}
        </p>
      ))}
      {effects.length > 0 && <span className="setcmp__piece-for">For {name}</span>}
      {effects.length > 0 && (
        <ul className="setcmp__piece-fx" aria-label={`For ${name}`}>
          {effects.map((e, i) => (
            <li key={i} className={e.on ? 'is-on' : 'is-off'}>
              <span aria-hidden="true">{e.on ? '✓' : '✕'}</span> {e.text.replace(/^[^:]+:\s*/, '')}
              {e.part && <em> · only some hits</em>}
              {!e.on && e.why && <em> · {e.why}</em>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// How one side works: each piece, then what it gives the team. Also used by the Compare tool.
export function HowItWorks({ k, s, name, mates = [] }) {
  const we = W_ENGINE_BY_ID[s.w];
  const four = DRIVE_DISC_BY_ID[s.four];
  const two = DRIVE_DISC_BY_ID[s.two];
  // A squad buff meant for another Agent type (Sharp DMG for Armorers) is listed under the team, not the wearer.
  const fx = (slot) => s.effects.filter((e) => e.slot === slot && !e.other && !(e.squad && e.for));
  // The same buff from one source in steps (King of the Summit's 15% + 15%) shows as one line.
  const helped = [];
  for (const e of s.helped) {
    const same = helped.find((h) => h.from === e.from && h.stat === e.stat && h.for === e.for);
    if (same) same.value += e.value;
    else helped.push({ ...e });
  }
  return (
    <div className="setcmp__how-side">
      <span className="setcmp__badge">{k}</span>
      {we && (
        <Piece
          title={we.name}
          item={we}
          extra={`${we.rank}-rank ${we.specialty[0].toUpperCase()}${we.specialty.slice(1)} W-Engine · ${we.passive?.name ?? ''}`}
          purpose={
            we.signatureOf && AGENT_BY_ID[we.signatureOf]
              ? `${shortName(AGENT_BY_ID[we.signatureOf])}’s signature.`
              : null
          }
          lines={we.passive?.effect ?? []}
          effects={fx('w')}
          name={name}
        />
      )}
      {four && (
        <Piece
          title={four.name}
          item={four}
          extra="4-piece"
          purpose={setPurpose(four.id)}
          lines={[four.fourPiece]}
          effects={s.needOk ? fx('four') : [{ text: `: ${name} can’t turn on this 4-piece`, on: false }]}
          name={name}
        />
      )}
      {two && (
        <Piece
          title={two.name}
          item={two}
          extra={`2-piece · ${two.twoPiece}`}
          lines={[]}
          effects={fx('two')}
          name={name}
        />
      )}
      <div className="setcmp__team">
        <b>For the team</b>
        {!helped.length ? (
          <p className="muted small">No squad buffs from this side.</p>
        ) : (
          <ul>
            {helped.map((e, i) => (
              <li key={i}>
                <span>
                  {buffText(e)} <em>· {e.from.replace(/ P\d$/, '')}</em>
                </span>
                <span className="setcmp__who">
                  {mates.length
                    ? e.who.length
                      ? `helps ${e.who.map((id) => shortName(AGENT_BY_ID[id])).join(' and ')}`
                      : 'no one in this team uses it'
                    : e.for
                      ? `helps ${TYPE_NAME[e.for] ?? e.for} teammates`
                      : 'helps the squad'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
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
  // The teammates squad buffs are counted for: one of the Agent's best teams, or none.
  const teams = useMemo(
    () =>
      (gearBuildOf(a.id)?.teams ?? [])
        .map((t) => t.filter((id) => id !== a.id && AGENT_BY_ID[id]))
        .filter((t) => t.length),
    [a.id],
  );
  const [teamIx, setTeamIx] = useState(0);
  const mates = useMemo(() => teams[teamIx] ?? [], [teams, teamIx]);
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
        ? compareSets(a.id, base.loadout, A, B, core, kit, mindscape, canPotential ? potential : 0, mates)
        : null,
    [a.id, A, B, base, core, kit, mindscape, potential, canPotential, mates],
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
      {teams.length > 0 && (
        <label className="setcmp__field setcmp__teampick">
          <span>Team</span>
          <select value={teamIx} onChange={(e) => setTeamIx(Number(e.target.value))}>
            {teams.map((t, i) => (
              <option key={i} value={i}>
                With {t.map((id) => shortName(AGENT_BY_ID[id])).join(' and ')}
              </option>
            ))}
            <option value={-1}>No team (squad buffs count in full)</option>
          </select>
        </label>
      )}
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
                    <dt title={`How much of what the gear does turns on for ${name}`}>Gear fit</dt>
                    <dd>{Math.round(s.effectFit.all * 100)}%</dd>
                  </div>
                  <div>
                    <dt>W-Engine</dt>
                    <dd>{guideText(s.rankW, W_ENGINE_BY_ID[s.w])}</dd>
                  </div>
                  <div>
                    <dt>4-piece</dt>
                    <dd>{s.needOk ? guideText(s.rank4, DRIVE_DISC_BY_ID[s.four]) : 'Can’t turn on'}</dd>
                  </div>
                  <div>
                    <dt>2-piece</dt>
                    <dd>{guideText(s.rank2, DRIVE_DISC_BY_ID[s.two])}</dd>
                  </div>
                  {s.helped.length > 0 && (
                    <div>
                      <dt>Team buffs</dt>
                      <dd>{[...new Set(s.helped.map((e) => e.from))].length} from this side</dd>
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

          <h5 className="setcmp__chart-title">How each side works</h5>
          <div className="setcmp__how">
            <HowItWorks k="A" s={res.A} name={name} mates={mates} />
            <HowItWorks k="B" s={res.B} name={name} mates={mates} />
          </div>
          {res.A.effects.some((e) => e.set === 'kit') && (
            <details className="setcmp__effects">
              <summary>{name}’s own buffs (both sides)</summary>
              <ul>
                {res.A.effects
                  .filter((e) => e.set === 'kit')
                  .map((e, i) => (
                    <li key={i} className={e.on ? 'is-on' : 'is-off'}>
                      <span aria-hidden="true">{e.on ? '✓' : '✕'}</span> {e.text}
                      {e.part && <em> · only some hits</em>}
                      {!e.on && e.why && <em> · {e.why}</em>}
                    </li>
                  ))}
              </ul>
            </details>
          )}
          <p className="muted small">
            Fit: 20 from what the gear does for {name}, 20 from the guide picks (gear newer than the guides is rated on
            what it does instead), 30 from stat goals on the Agent screen, 30 from{' '}
            {res.outputName === 'Daze'
              ? 'Daze (18) and squad buffs (12)'
              : res.outputName
                ? `${res.outputName} in combat`
                : 'squad buffs'}
            {mates.length
              ? `, with squad buffs counted for ${mates.map((id) => shortName(AGENT_BY_ID[id])).join(' and ')}`
              : ''}
            . Buffs are at full stacks, with W-Engine passives grown 15% per Phase, so real fights land a bit lower for
            both.
          </p>
        </>
      )}
    </section>
  );
}
