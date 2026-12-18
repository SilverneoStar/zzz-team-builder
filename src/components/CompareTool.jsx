// Tools: Compare (#compare). Two teams, two Agents or two builds side by side,
// with a short verdict and what makes the difference. Team scores come from
// lib/synergy.js and lib/endgame.js, Agent stats and build stats from
// lib/statEstimate.js and lib/setCompare.js.
import { useEffect, useMemo, useState } from 'react';
import {
  AGENTS,
  AGENT_BY_ID,
  BANGBOO,
  DRIVE_DISC_BY_ID,
  W_ENGINE_BY_ID,
  baseAttribute,
  shortName,
  signatureOf,
} from '../data/game.js';
import { PRESETS } from '../data/presets.js';
import { DEADLY_ASSAULT } from '../data/endgame.js';
import { useShowBeta } from '../lib/betaInfo.js';
import { synergyScore } from '../lib/synergy.js';
import { teamChecks } from '../lib/checks.js';
import { scoreTeam } from '../lib/endgame.js';
import { kitLinksBetween, passiveCondition, passiveStatus } from '../lib/analyze.js';
import { availability, availabilityLine } from '../lib/availability.js';
import { strengthOf } from '../lib/meta.js';
import { gearBuildOf, recommendedLoadout } from '../lib/builds.js';
import { estimateStats, buildGoals } from '../lib/statEstimate.js';
import { buildsOf, myExtrasOf } from '../lib/myBuilds.js';
import { loadoutOf } from '../lib/teamsReducer.js';
import { loadState } from '../lib/storage.js';
import { compareBase, setPurpose, sideOfLoadout, withSets } from '../lib/setCompare.js';
import { discBonuses, normaliseDiscs } from '../lib/discs.js';
import Portrait from './Portrait.jsx';
import RankBadge from './RankBadge.jsx';
import { AttributeTag } from './AttributeGlyph.jsx';
import { SpecialtyTag } from './SpecialtyIcon.jsx';
import { HowItWorks } from './SetCompare.jsx';

const SKILL_FILES = import.meta.glob('../data/skills/*.json', { import: 'default' });
const MODE_KEY = 'zzz-team-builder:compareMode';
const MODES = [
  { id: 'teams', label: 'Two teams' },
  { id: 'agents', label: 'Two Agents' },
  { id: 'builds', label: 'Two builds' },
];

// Numbers as the stat screen shows them.
const fmt = (k, v) => {
  if (v == null || !Number.isFinite(v)) return '—';
  if (k === 'Energy Regen') return `${Math.round(v * 100) / 100}/s`;
  return /%$|CRIT|Ratio|Regen/.test(k) && k !== 'Anomaly Proficiency'
    ? `${Math.round(v * 10) / 10}%`
    : Math.round(v).toLocaleString('en');
};

// Hook: an Agent's skill data (for their own buffs), loaded on demand.
function useKit(agentId) {
  const [kit, setKit] = useState(null);
  useEffect(() => {
    let live = true;
    setKit(null);
    SKILL_FILES[`../data/skills/${agentId}.json`]?.().then((k) => live && setKit(k));
    return () => {
      live = false;
    };
  }, [agentId]);
  return kit;
}

// Pick an Agent.
function AgentSelect({ value, onChange, label, agents, allowEmpty = false }) {
  return (
    <label className="setcmp__field">
      <span>{label}</span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
        {allowEmpty && <option value="">Empty</option>}
        {agents.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>
    </label>
  );
}

// A/B bars for a few numbers, like Compare gear's chart.
function Bars({ rows }) {
  return (
    <div className="setcmp__chart">
      {rows.map((r) => {
        const max = Math.max(r.a ?? 0, r.b ?? 0, r.min ?? 1);
        return (
          <div key={r.k} className="setcmp__row">
            <span className="setcmp__label">{r.label ?? r.k}</span>
            <div className="setcmp__bars">
              {[
                ['A', r.a],
                ['B', r.b],
              ].map(([k, v]) => (
                <div key={k} className={`setcmp__bar setcmp__bar--${k}`}>
                  <span className="setcmp__track">
                    <i style={{ width: `${Math.max(2, ((v ?? 0) / max) * 100)}%` }} />
                  </span>
                  <span className="setcmp__val">
                    <b>{k}</b> {r.fmt ? r.fmt(v) : fmt(r.k, v)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// The verdict box: which side wins and why.
function Verdict({ win, text, sub }) {
  return (
    <div className={`setcmp__verdict${win ? ` is-${win}` : ''}`} role="status">
      <b>{text}</b>
      {sub && <span>{sub}</span>}
    </div>
  );
}

// Two columns of plain rows: label, A's value, B's value.
function Table({ rows }) {
  return (
    <div className="cmp__table" role="table">
      <div className="cmp__tr cmp__head" role="row">
        <span role="columnheader" />
        <span role="columnheader">
          <span className="setcmp__badge">A</span>
        </span>
        <span role="columnheader">
          <span className="setcmp__badge cmp__badge-b">B</span>
        </span>
      </div>
      {rows.map((r) => (
        <div key={r.label} className="cmp__tr" role="row">
          <span role="rowheader">{r.label}</span>
          <span role="cell" className={r.win === 'A' ? 'is-win' : undefined}>
            {r.a ?? '—'}
          </span>
          <span role="cell" className={r.win === 'B' ? 'is-win' : undefined}>
            {r.b ?? '—'}
          </span>
        </div>
      ))}
    </div>
  );
}

const names = (ids) => ids.map((id) => shortName(AGENT_BY_ID[id])).join(', ');

// ---------- Two teams ----------

// The teams to load from: the reader's saved teams, then the presets.
function teamSources() {
  const mine = (loadState()?.teams ?? []).map((t) => ({
    id: `mine:${t.id}`,
    label: t.name,
    group: 'Your teams',
    members: t.members,
    bangboo: t.bangboo,
    loadouts: Object.fromEntries(t.members.filter(Boolean).map((id) => [id, loadoutOf(t, id)])),
  }));
  const presets = PRESETS.map((p, i) => ({ id: `preset:${i}`, label: p.name, group: 'Popular teams', ...p }));
  return [...mine, ...presets];
}

// One team's pickers: load a team, or pick three Agents and a Bangboo.
function TeamSide({ k, side, onChange, agents, sources }) {
  const set = (i, id) =>
    onChange({ ...side, from: null, loadouts: null, members: side.members.map((m, j) => (j === i ? id : m)) });
  const groups = [...new Set(sources.map((s) => s.group))];
  return (
    <div className="setcmp__side" data-side={k}>
      <span className="setcmp__badge">{k}</span>
      <div className="setcmp__art">
        {side.members.map((id, i) => (id ? <Portrait key={i} agent={AGENT_BY_ID[id]} size="sm" /> : null))}
      </div>
      <label className="setcmp__field">
        <span>Load a team</span>
        <select
          value={side.from ?? ''}
          onChange={(e) => {
            const src = sources.find((s) => s.id === e.target.value);
            if (src)
              onChange({
                from: src.id,
                members: [0, 1, 2].map((i) => src.members[i] ?? null),
                bangboo: src.bangboo ?? null,
                loadouts: src.loadouts ?? null,
              });
          }}
        >
          <option value="">Pick below or load one</option>
          {groups.map((g) => (
            <optgroup key={g} label={g}>
              {sources
                .filter((s) => s.group === g)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      {[0, 1, 2].map((i) => (
        <AgentSelect
          key={i}
          label={`Agent ${i + 1}`}
          value={side.members[i]}
          onChange={(id) => set(i, id)}
          agents={agents}
          allowEmpty
        />
      ))}
      <label className="setcmp__field">
        <span>Bangboo</span>
        <select value={side.bangboo ?? ''} onChange={(e) => onChange({ ...side, bangboo: e.target.value || null })}>
          <option value="">None</option>
          {BANGBOO.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

// Scores for one team: synergy, checks and the current Deadly Assault bosses.
function teamReport(side) {
  const ids = side.members.filter(Boolean);
  if (!ids.length) return null;
  // Without a saved team's gear, each Agent wears their recommended build, so checks aren't about missing gear.
  const loadouts =
    side.loadouts ??
    Object.fromEntries(ids.map((id) => [id, recommendedLoadout(id) ?? { wEngine: signatureOf(id)?.id ?? null }]));
  const syn = synergyScore(side.members, side.bangboo, loadouts);
  const checks = teamChecks(side.members, side.bangboo, loadouts);
  const bosses = [
    ...DEADLY_ASSAULT.bosses,
    ...(DEADLY_ASSAULT.bonus?.weak?.length
      ? [{ ...DEADLY_ASSAULT.bonus, id: 'bonus', name: DEADLY_ASSAULT.bonus.name }]
      : []),
  ];
  const assault = bosses.map((b) => ({
    boss: b,
    fit: ids.length === 3 ? scoreTeam(ids, b, DEADLY_ASSAULT.buffs ?? []) : null,
  }));
  const passives = passiveStatus(ids, loadouts);
  return { ids, syn, checks, assault, passives };
}

function CompareTeams({ agents }) {
  const sources = useMemo(() => teamSources(), []);
  const [A, setA] = useState(() => {
    const s = sources[0];
    return {
      from: s.id,
      members: [0, 1, 2].map((i) => s.members[i] ?? null),
      bangboo: s.bangboo ?? null,
      loadouts: s.loadouts ?? null,
    };
  });
  const [B, setB] = useState(() => {
    const same = (x) => x.members.every((id) => A.members.includes(id));
    const s = sources.find((x) => x.group === 'Popular teams' && !same(x)) ?? sources[1] ?? sources[0];
    return {
      from: s.id,
      members: [0, 1, 2].map((i) => s.members[i] ?? null),
      bangboo: s.bangboo ?? null,
      loadouts: s.loadouts ?? null,
    };
  });
  const ra = useMemo(() => teamReport(A), [A]);
  const rb = useMemo(() => teamReport(B), [B]);
  const shared = ra && rb ? ra.ids.filter((id) => rb.ids.includes(id)) : [];

  let verdict = null;
  if (ra && rb) {
    const d = rb.syn.score - ra.syn.score;
    const wins = ra.assault.map((x, i) => {
      const a = x.fit?.score ?? -99;
      const b = rb.assault[i].fit?.score ?? -99;
      return a === b ? null : a > b ? 'A' : 'B';
    });
    const aBoss = wins.filter((w) => w === 'A').length;
    const bBoss = wins.filter((w) => w === 'B').length;
    const da =
      aBoss === bBoss
        ? 'Even on the Deadly Assault bosses.'
        : `Deadly Assault: ${aBoss > bBoss ? 'A' : 'B'} fits more bosses (${Math.max(aBoss, bBoss)} to ${Math.min(aBoss, bBoss)}).`;
    const sub = `Synergy ${ra.syn.score} vs ${rb.syn.score}. ${da}`;
    verdict =
      Math.abs(d) <= 3
        ? { text: 'About even on synergy', sub }
        : { win: d > 0 ? 'B' : 'A', text: `${d > 0 ? 'B' : 'A'} works together better`, sub };
  }

  return (
    <>
      <div className="setcmp__picks">
        <TeamSide k="A" side={A} onChange={setA} agents={agents} sources={sources} />
        <span className="setcmp__vs" aria-hidden="true">
          vs
        </span>
        <TeamSide k="B" side={B} onChange={setB} agents={agents} sources={sources} />
      </div>
      {(!ra || !rb) && <p className="muted small">Pick at least one Agent on both sides.</p>}
      {ra && rb && (
        <>
          <Verdict {...verdict} />
          {shared.length > 0 && (
            <p className="muted small">
              Both teams use {names(shared)}, so they can’t run side by side in Deadly Assault or Shiyu Defense.
            </p>
          )}
          <h5 className="setcmp__chart-title">Synergy</h5>
          <Bars
            rows={[
              { k: 'Score', a: ra.syn.score, b: rb.syn.score, min: 100, fmt: (v) => `${v} / 100` },
              ...ra.syn.parts
                .filter((p) => !p.bonus && !p.penalty && p.max > 0)
                .map((p) => ({
                  k: p.id,
                  label: p.label,
                  a: p.points,
                  b: rb.syn.parts.find((q) => q.id === p.id)?.points ?? 0,
                  min: p.max,
                  fmt: (v) => `${Math.round((v ?? 0) * 10) / 10} / ${p.max}`,
                })),
            ]}
          />
          <h5 className="setcmp__chart-title">Deadly Assault {DEADLY_ASSAULT.id}</h5>
          <Table
            rows={ra.assault.map((x, i) => {
              const fa = x.fit;
              const fb = rb.assault[i].fit;
              const txt = (f, ids) =>
                ids.length < 3 ? 'Needs 3 Agents' : f ? `${f.score} · ${f.reasons[0]}` : 'No one hits its weakness';
              return {
                label: x.boss.name,
                a: txt(fa, ra.ids),
                b: txt(fb, rb.ids),
                win:
                  (fa?.score ?? -99) > (fb?.score ?? -99) ? 'A' : (fb?.score ?? -99) > (fa?.score ?? -99) ? 'B' : null,
              };
            })}
          />
          <h5 className="setcmp__chart-title">Additional Abilities</h5>
          <Table
            rows={[
              {
                label: 'Turned on',
                a: `${ra.passives.active} of ${ra.passives.total}`,
                b: `${rb.passives.active} of ${rb.passives.total}`,
                win:
                  ra.passives.active > rb.passives.active ? 'A' : rb.passives.active > ra.passives.active ? 'B' : null,
              },
              {
                label: 'Off',
                a: names(ra.ids.filter((id) => ra.passives.byId[id]?.known && !ra.passives.byId[id].active)) || 'None',
                b: names(rb.ids.filter((id) => rb.passives.byId[id]?.known && !rb.passives.byId[id].active)) || 'None',
              },
            ]}
          />
          <h5 className="setcmp__chart-title">Cortado’s checks</h5>
          <div className="setcmp__how">
            {[
              ['A', ra],
              ['B', rb],
            ].map(([k, r]) => (
              <div key={k} className="setcmp__how-side">
                <span className="setcmp__badge">{k}</span>
                <ul className="setcmp__piece-fx">
                  {r.checks.length === 0 && <li className="muted">Nothing to flag.</li>}
                  {r.checks.map((c, i) => (
                    <li key={i} className={c.tone === 'ok' || c.tone === 'tip' ? 'is-on' : 'is-off'}>
                      <span aria-hidden="true">{c.tone === 'ok' ? '✓' : c.tone === 'tip' ? '•' : '!'}</span> {c.text}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="muted small">
            Teams without saved gear are checked with each Agent’s recommended build. Deadly Assault scores need a
            damage dealer who hits the boss’s weakness.
          </p>
        </>
      )}
    </>
  );
}

// ---------- Two Agents ----------

// One Agent's numbers: Level 60 stats with their recommended build (Core F).
function agentReport(id) {
  const a = AGENT_BY_ID[id];
  if (!a) return null;
  const lo = recommendedLoadout(id);
  const stats = lo ? estimateStats(id, lo, 6) : null;
  const b = gearBuildOf(id);
  const st = strengthOf(a);
  const av = availability(id);
  const assault = DEADLY_ASSAULT.bosses.map((boss) => {
    const base = baseAttribute(a.attribute);
    const weak = boss.weak.includes(base);
    const resist = boss.resist.includes(base);
    return {
      boss,
      text: weak ? 'Hits its weakness' : resist ? 'Resisted' : 'Neutral',
      score: weak ? 1 : resist ? -1 : 0,
    };
  });
  return { a, stats, b, st, av, assault };
}

function CompareAgents({ agents }) {
  const [ids, setIds] = useState(() => ['koleda-belobog', 'lighter'].filter((x) => AGENT_BY_ID[x]));
  const [A, B] = [agentReport(ids[0]), agentReport(ids[1])];
  const keys = useMemo(() => {
    const sp = new Set([A?.a.specialty, B?.a.specialty]);
    const out = ['ATK', 'HP', 'DEF'];
    if (sp.has('stun')) out.push('Impact');
    if (sp.has('anomaly')) out.push('Anomaly Proficiency', 'Anomaly Mastery');
    out.push('CRIT Rate', 'CRIT DMG', 'PEN Ratio', 'Energy Regen');
    return out;
  }, [A?.a.specialty, B?.a.specialty]);
  const links = A && B ? kitLinksBetween(A.a, B.a) : [];
  const together =
    A && B
      ? (A.b?.teams ?? []).filter((t) => t.includes(B.a.id)).length +
        (B.b?.teams ?? []).filter((t) => t.includes(A.a.id)).length
      : 0;
  const pair = A && B ? passiveStatus([A.a.id, B.a.id]) : null;

  let verdict = null;
  if (A && B) {
    const ma = A.st.meta ?? 0;
    const mb = B.st.meta ?? 0;
    const sameRole = A.a.specialty === B.a.specialty;
    verdict = sameRole
      ? Math.abs(ma - mb) < 0.08
        ? {
            text: `Both are ${A.a.specialty} picks of about the same standing`,
            sub: 'Pick by your team, gear and which one is on a banner.',
          }
        : {
            win: ma > mb ? 'A' : 'B',
            text: `${shortName(ma > mb ? A.a : B.a)} is the stronger ${A.a.specialty} pick right now`,
            sub: 'From how often each turns up in recommended teams.',
          }
      : {
          text: `Different roles: ${A.a.specialty} and ${B.a.specialty}`,
          sub: together
            ? `They’re in ${together} recommended team${together > 1 ? 's' : ''} together.`
            : 'They can share a team, or fill different ones.',
        };
  }

  return (
    <>
      <div className="setcmp__picks">
        {[0, 1].map((i) => {
          const r = i ? B : A;
          return (
            <div key={i} className="setcmp__side" data-side={i ? 'B' : 'A'}>
              <span className="setcmp__badge">{i ? 'B' : 'A'}</span>
              <div className="cmp__agent">
                {r && <Portrait agent={r.a} size="md" />}
                {r && (
                  <div className="cmp__agent-tags">
                    <RankBadge rank={r.a.rank} size={20} />
                    <AttributeTag attribute={r.a.attribute} />
                    <SpecialtyTag specialty={r.a.specialty} />
                  </div>
                )}
              </div>
              <AgentSelect
                label="Agent"
                value={ids[i]}
                onChange={(id) => setIds(i ? [ids[0], id] : [id, ids[1]])}
                agents={agents}
              />
              {r && (
                <a className="small" href={`#agent-${r.a.id}`}>
                  {shortName(r.a)}’s page →
                </a>
              )}
            </div>
          );
        })}
      </div>
      {A && B && (
        <>
          <Verdict {...verdict} />
          <Table
            rows={[
              { label: 'Faction', a: A.a.faction, b: B.a.faction },
              { label: 'Released', a: A.a.version ? `v${A.a.version}` : '—', b: B.a.version ? `v${B.a.version}` : '—' },
              { label: 'Banner', a: availabilityLine(A.av) ?? 'Standard', b: availabilityLine(B.av) ?? 'Standard' },
              {
                label: 'Team usage',
                a: A.st.meta == null ? 'New' : `${Math.round(A.st.meta * 100)}%`,
                b: B.st.meta == null ? 'New' : `${Math.round(B.st.meta * 100)}%`,
                win:
                  (A.st.meta ?? 0) > (B.st.meta ?? 0) + 0.05
                    ? 'A'
                    : (B.st.meta ?? 0) > (A.st.meta ?? 0) + 0.05
                      ? 'B'
                      : null,
              },
              { label: 'Additional Ability', a: passiveCondition(A.a.id) ?? '—', b: passiveCondition(B.a.id) ?? '—' },
              {
                label: 'Signature W-Engine',
                a: signatureOf(A.a.id)?.name ?? 'None',
                b: signatureOf(B.a.id)?.name ?? 'None',
              },
              {
                label: 'Guide W-Engine',
                a: W_ENGINE_BY_ID[A.b?.wEngines?.[0]]?.name ?? '—',
                b: W_ENGINE_BY_ID[B.b?.wEngines?.[0]]?.name ?? '—',
              },
              {
                label: 'Guide discs',
                a: A.b
                  ? `${DRIVE_DISC_BY_ID[A.b.fourPiece[0]]?.name ?? '—'}: ${setPurpose(A.b.fourPiece[0]) ?? ''}`
                  : '—',
                b: B.b
                  ? `${DRIVE_DISC_BY_ID[B.b.fourPiece[0]]?.name ?? '—'}: ${setPurpose(B.b.fourPiece[0]) ?? ''}`
                  : '—',
              },
              {
                label: 'Best team',
                a: A.b?.teams?.[0] ? names(A.b.teams[0].filter((x) => x !== A.a.id)) : '—',
                b: B.b?.teams?.[0] ? names(B.b.teams[0].filter((x) => x !== B.a.id)) : '—',
              },
            ]}
          />
          {A.stats && B.stats && (
            <>
              <h5 className="setcmp__chart-title">Level 60, recommended build</h5>
              <Bars rows={keys.map((k) => ({ k, a: A.stats[k], b: B.stats[k], min: /CRIT Rate/.test(k) ? 100 : 1 }))} />
            </>
          )}
          <h5 className="setcmp__chart-title">Deadly Assault {DEADLY_ASSAULT.id}</h5>
          <Table
            rows={A.assault.map((x, i) => ({
              label: x.boss.name,
              a: x.text,
              b: B.assault[i].text,
              win: x.score > B.assault[i].score ? 'A' : B.assault[i].score > x.score ? 'B' : null,
            }))}
          />
          <h5 className="setcmp__chart-title">Together</h5>
          <ul className="setcmp__piece-fx cmp__together">
            <li className={together ? 'is-on' : 'is-off'}>
              <span aria-hidden="true">{together ? '✓' : '✕'}</span>{' '}
              {together
                ? `In ${together} recommended team${together > 1 ? 's' : ''} together`
                : 'Not in a recommended team together'}
            </li>
            {links.map((l) => (
              <li key={l} className="is-on">
                <span aria-hidden="true">✓</span> Kit link: {l}
              </li>
            ))}
            {[A.a, B.a].map((x) => {
              const p = pair.byId[x.id];
              return p?.known ? (
                <li key={x.id} className={p.active ? 'is-on' : 'is-off'}>
                  <span aria-hidden="true">{p.active ? '✓' : '✕'}</span> {shortName(x)}’s Additional Ability{' '}
                  {p.active ? 'is on with the other' : 'needs someone else'}
                </li>
              ) : null;
            })}
          </ul>
        </>
      )}
    </>
  );
}

// ---------- Two builds ----------

// The builds to pick from: the guide's first and second options (with typical
// substats) and the reader's saved ones.
function buildSources(agentId) {
  const rec = compareBase(agentId, null).loadout;
  const gb = gearBuildOf(agentId);
  const alt = [];
  if (rec && gb) {
    const w = gb.wEngines[1] ?? gb.wEngines[0];
    const four = gb.fourPiece[1] ?? gb.fourPiece[0];
    const two = gb.twoPiece.find((t) => t !== four && t !== gb.twoPiece[0]) ?? gb.twoPiece.find((t) => t !== four);
    if (w && four && two && (w !== rec.wEngine || four !== gb.fourPiece[0]))
      alt.push({ id: 'alt', label: 'Guide option 2', loadout: { ...withSets(rec, four, two), wEngine: w } });
  }
  const mine = buildsOf(agentId).builds.map((b) => ({
    id: b.id,
    label: `Yours: ${b.name}`,
    loadout: loadoutOf({ loadouts: { [agentId]: b.loadout } }, agentId),
  }));
  return [...(rec ? [{ id: 'rec', label: 'Recommended build', loadout: rec }] : []), ...alt, ...mine];
}

// A build's gear in one line each.
function gearLines(lo) {
  const { four, twos } = discBonuses(normaliseDiscs(lo?.discs ?? []));
  const discs = normaliseDiscs(lo?.discs ?? []);
  return [
    ['W-Engine', W_ENGINE_BY_ID[lo?.wEngine] ? `${W_ENGINE_BY_ID[lo.wEngine].name} P${lo.refinement ?? 1}` : '—'],
    ['4-piece', DRIVE_DISC_BY_ID[four]?.name ?? '—'],
    [
      '2-piece',
      twos
        .filter((t) => t !== four)
        .map((t) => DRIVE_DISC_BY_ID[t]?.name)
        .join(', ') || '—',
    ],
    [
      'Slots 4 / 5 / 6',
      discs
        .slice(3)
        .map((d) => d.main ?? '—')
        .join(' / '),
    ],
  ];
}

function CompareBuilds({ agents }) {
  const [agentId, setAgentId] = useState(
    () => agents.find((a) => buildsOf(a.id).builds.length)?.id ?? 'koleda-belobog',
  );
  const sources = useMemo(() => buildSources(agentId), [agentId]);
  const [pick, setPick] = useState(['rec', null]);
  useEffect(() => setPick([sources[0]?.id ?? null, sources[1]?.id ?? sources[0]?.id ?? null]), [sources]);
  const kit = useKit(agentId);
  const core = myExtrasOf(agentId).core;
  const a = AGENT_BY_ID[agentId];
  const sides = pick.map((id) => {
    const src = sources.find((s) => s.id === id);
    if (!src) return null;
    const lo = src.loadout;
    return {
      src,
      lo,
      screen: estimateStats(agentId, lo, core),
      side: sideOfLoadout(agentId, lo, core, kit, lo.mindscape ?? 0, lo.potential ?? 0),
      goals: buildGoals(agentId, lo, core),
    };
  });
  const [A, B] = sides;
  const keys = (() => {
    const sp = a?.specialty;
    if (sp === 'anomaly') return ['ATK', 'Anomaly Proficiency', 'Anomaly Mastery', 'PEN Ratio', 'Energy Regen'];
    if (sp === 'stun') return ['Impact', 'ATK', 'CRIT Rate', 'CRIT DMG', 'Energy Regen'];
    if (sp === 'support' || sp === 'defense') return ['ATK', 'HP', 'DEF', 'Energy Regen', 'CRIT Rate'];
    if (sp === 'rupture') return ['HP', 'ATK', 'CRIT Rate', 'CRIT DMG', 'Energy Regen'];
    if (sp === 'armorer') return ['DEF', 'ATK', 'CRIT Rate', 'CRIT DMG', 'PEN Ratio'];
    return ['ATK', 'CRIT Rate', 'CRIT DMG', 'PEN Ratio', 'Energy Regen'];
  })();

  let verdict = null;
  if (A?.side && B?.side) {
    const g = A.side.output && B.side.output ? (B.side.output / A.side.output - 1) * 100 : null;
    const ga = A.goals?.met ?? 0;
    const gb = B.goals?.met ?? 0;
    if (g != null && Math.abs(g) >= 1)
      verdict = {
        win: g > 0 ? 'B' : 'A',
        text: `${g > 0 ? 'B' : 'A'} ${A.side.outputName === 'Daze' ? 'builds more Daze' : A.side.outputName === 'Anomaly DMG' ? 'deals more Anomaly DMG' : 'hits harder'}`,
        sub: `${A.side.outputName} in combat: B is ${Math.abs(g).toFixed(1)}% ${g > 0 ? 'higher' : 'lower'} than A. Stat goals ${ga} vs ${gb}.`,
      };
    else if (ga !== gb)
      verdict = {
        win: gb > ga ? 'B' : 'A',
        text: `${gb > ga ? 'B' : 'A'} meets more stat goals`,
        sub: `${ga} vs ${gb}.`,
      };
    else
      verdict = {
        text: 'About even',
        sub: 'Same output and stat goals. Pick the one with better substats to roll on.',
      };
  }

  return (
    <>
      <label className="tool__agent">
        <Portrait agent={a} size="sm" />
        <AgentSelect
          label="Agent"
          value={agentId}
          onChange={(id) => id && setAgentId(id)}
          agents={agents.filter((x) => gearBuildOf(x.id))}
        />
      </label>
      {sources.length < 2 && (
        <p className="muted small">
          Only the guide’s builds so far. Save builds on {shortName(a)}’s My build tab to compare your own, or try{' '}
          <a href={`#tools-${agentId}`}>Compare gear</a> to swap sets on one build.
        </p>
      )}
      <div className="setcmp__picks">
        {[0, 1].map((i) => (
          <div key={i} className="setcmp__side" data-side={i ? 'B' : 'A'}>
            <span className="setcmp__badge">{i ? 'B' : 'A'}</span>
            <label className="setcmp__field">
              <span>Build</span>
              <select
                value={pick[i] ?? ''}
                onChange={(e) => setPick(i ? [pick[0], e.target.value] : [e.target.value, pick[1]])}
              >
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            {sides[i] && (
              <dl className="cmp__gear">
                {gearLines(sides[i].lo).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        ))}
      </div>
      {A && B && (
        <>
          {verdict && <Verdict {...verdict} />}
          {A.screen && B.screen && (
            <>
              <h5 className="setcmp__chart-title">Agent screen</h5>
              <Bars rows={keys.map((k) => ({ k, a: A.screen[k], b: B.screen[k], min: k === 'CRIT Rate' ? 100 : 1 }))} />
            </>
          )}
          {A.side && B.side && (
            <>
              <h5 className="setcmp__chart-title">In combat, at full stacks</h5>
              <Bars
                rows={['ATK', 'CRIT Rate', 'CRIT DMG', 'DMG%']
                  .concat(
                    a.specialty === 'stun'
                      ? ['Impact', 'Daze%']
                      : a.specialty === 'anomaly'
                        ? ['Anomaly Proficiency']
                        : [],
                  )
                  .map((k) => ({
                    k,
                    label: k === 'DMG%' ? 'DMG bonus' : k === 'Daze%' ? 'Daze bonus' : k,
                    a: A.side.inCombat[k],
                    b: B.side.inCombat[k],
                    min: k === 'CRIT Rate' ? 100 : 1,
                  }))}
              />
            </>
          )}
          <Table
            rows={[
              {
                label: 'Stat goals',
                a: A.goals ? `${A.goals.met} of ${A.goals.total}` : '—',
                b: B.goals ? `${B.goals.met} of ${B.goals.total}` : '—',
                win:
                  (A.goals?.met ?? 0) > (B.goals?.met ?? 0)
                    ? 'A'
                    : (B.goals?.met ?? 0) > (A.goals?.met ?? 0)
                      ? 'B'
                      : null,
              },
              {
                label: 'Team buffs',
                a: A.side?.squadList.length ? `${A.side.squadList.length}` : 'None',
                b: B.side?.squadList.length ? `${B.side.squadList.length}` : 'None',
              },
            ]}
          />
          {A.side && B.side && (
            <>
              <h5 className="setcmp__chart-title">What each build offers {shortName(a)}</h5>
              <div className="setcmp__how">
                {[
                  ['A', A.side],
                  ['B', B.side],
                ].map(([k, sd]) => (
                  <HowItWorks
                    key={k}
                    k={k}
                    s={{ ...sd, helped: sd.squadList.map((e) => ({ ...e, who: [] })) }}
                    name={shortName(a)}
                  />
                ))}
              </div>
            </>
          )}
          <p className="muted small">
            The guide’s builds use their main stats with typical substats. Your saved builds use your own discs.
          </p>
        </>
      )}
    </>
  );
}

// The Compare tool: a mode switch, then that comparison.
export default function CompareTool() {
  const showBeta = useShowBeta();
  const agents = useMemo(
    () => AGENTS.filter((a) => !a.beta || showBeta).sort((x, y) => x.name.localeCompare(y.name)),
    [showBeta],
  );
  const [mode, setMode] = useState(() => {
    try {
      return MODES.some((m) => m.id === localStorage.getItem(MODE_KEY)) ? localStorage.getItem(MODE_KEY) : 'teams';
    } catch {
      return 'teams';
    }
  });
  const choose = (m) => {
    setMode(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {
      /* not remembered */
    }
  };
  return (
    <section className="tool setcmp cmp">
      <h3 className="mini-title">Compare</h3>
      <p className="muted small">Put two teams, two Agents or two builds side by side and see what sets them apart.</p>
      <div className="cmp__modes" role="tablist" aria-label="What to compare">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            className="chip"
            aria-selected={mode === m.id}
            onClick={() => choose(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      {mode === 'teams' && <CompareTeams agents={agents} />}
      {mode === 'agents' && <CompareAgents agents={agents} />}
      {mode === 'builds' && <CompareBuilds agents={agents} />}
      <p className="muted small">
        For one Agent with two gear picks, use <a href="#tools">Compare gear</a>.
      </p>
    </section>
  );
}
