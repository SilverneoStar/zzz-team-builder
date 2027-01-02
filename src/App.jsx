// The whole site: the masthead and page tabs, the team builder (squad slots,
// gear panel, synergy and sharing), and the other pages, chosen by the address
// after # (see lib/route.js). Teams live in a reducer (lib/teamsReducer.js) and
// are saved in this browser (lib/storage.js).
import { useShowBeta } from './lib/betaInfo.js';
import { Suspense, useEffect, useMemo, useReducer, useState } from 'react';
import { AGENT_BY_ID, DATA_VERSION } from './data/game.js';
import { analyzeTeam, usageInOtherTeams } from './lib/analyze.js';
import { navigate, useHashRoute, VIEWS } from './lib/route.js';
import { SCALE_OPTIONS, useDisplayScale } from './lib/displayScale.js';
import { decodeTeam } from './lib/share.js';
import { decodeCardCode } from './lib/cardCode.js';
import { FILM_STRIPS } from './lib/filmStrips.js';
import { loadState, saveState } from './lib/storage.js';
import { initialState, loadoutOf, teamsReducer } from './lib/teamsReducer.js';
import Analysis from './components/Analysis.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import LoadoutPanel from './components/LoadoutPanel.jsx';
import Mascot from './components/Mascot.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { lazyPage } from './lib/lazyPage.js';
import Portrait from './components/Portrait.jsx';
import Roster from './components/Roster.jsx';
import PickerSheet from './components/PickerSheet.jsx';
import { TeamPress } from './components/PressCard.jsx';
import SharePanel from './components/SharePanel.jsx';
import SocialLinks from './components/SocialLinks.jsx';
import TeamSlots from './components/TeamSlots.jsx';
import TeamTabs from './components/TeamTabs.jsx';

// The team builder loads first; every other page (and the export dialog) is
// fetched only when it's opened, so the first visit downloads much less.
// Each page's code, by view id, so it can also be fetched ahead of time.
const PAGE_CODE = {
  agents: () => import('./components/AgentsPage.jsx'),
  'my-agents': () => import('./components/MyAgentsPage.jsx'),
  music: () => import('./components/MusicRoom.jsx'),
  bangboo: () => import('./components/BangbooPage.jsx'),
  'drive-discs': () => import('./components/DriveDiscsPage.jsx'),
  ethereals: () => import('./components/EtherealsPage.jsx'),
  achievements: () => import('./components/AchievementsPage.jsx'),
  glossary: () => import('./components/GlossaryPage.jsx'),
  tools: () => import('./components/ToolsPage.jsx'),
  'w-engines': () => import('./components/WEnginesPage.jsx'),
  news: () => import('./components/NewsPage.jsx'),
};
const AgentsPage = lazyPage(PAGE_CODE.agents);
const NewsPage = lazyPage(PAGE_CODE.news);
const BangbooPage = lazyPage(PAGE_CODE.bangboo);
const MyAgentsPage = lazyPage(PAGE_CODE['my-agents']);
const MusicRoom = lazyPage(PAGE_CODE.music);
const DriveDiscsPage = lazyPage(PAGE_CODE['drive-discs']);
const EtherealsPage = lazyPage(PAGE_CODE.ethereals);
const ExportDialog = lazyPage(() => import('./components/ExportDialog.jsx'));
const AchievementsPage = lazyPage(PAGE_CODE.achievements);
const GlossaryPage = lazyPage(PAGE_CODE.glossary);
const ToolsPage = lazyPage(PAGE_CODE.tools);
const WEnginesPage = lazyPage(PAGE_CODE['w-engines']);

/** Starts downloading a page's code (the browser caches it), e.g. on hover. */
const prefetchPage = (view) => PAGE_CODE[view]?.().catch(() => {});

// Once the first page has settled, quietly fetch the other pages so later
// tab switches are instant. Skipped when the reader asked to save data.
function prefetchAllPages() {
  if (navigator.connection?.saveData) return;
  const run = () => Object.keys(PAGE_CODE).forEach(prefetchPage);
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 4000 });
  else setTimeout(run, 2000);
}

/**
 * Shown while a page's code downloads. Quick loads show nothing; if it takes
 * a moment, Cortado's loading emote fades in (spinner eyes, filling bar).
 */
function PageLoading() {
  const base = import.meta.env.BASE_URL;
  return (
    <div className="page-loading" role="status">
      <picture>
        <source srcSet={`${base}cortado-loading-still.svg`} media="(prefers-reduced-motion: reduce)" />
        <img src={`${base}cortado-loading.svg`} alt="" width="112" height="112" />
      </picture>
      <span>Loading…</span>
    </div>
  );
}

// The app shell: header, menu and the page for the current route.
export default function App() {
  const [state, dispatch] = useReducer(teamsReducer, null, () => initialState(loadState()));
  const route = useHashRoute();
  const display = useDisplayScale();
  useEffect(prefetchAllPages, []);
  // Re-render everything (synergy checks, W-Engine lists) when beta info is shown or hidden.
  useShowBeta();
  const active = state.teams.find((t) => t.id === state.activeId);

  // Which squad slot's loadout is open. Closes when switching teams.
  const [selectedSlot, setSelectedSlot] = useState(null);
  // Phone picker sheet: which empty slot is being filled (null when closed).
  const [pickSlot, setPickSlot] = useState(null);
  const pickEmpty = (index) => {
    // Wide screens already show the Agents list beside the squad: just jump to its search.
    if (window.matchMedia('(min-width: 960px)').matches) {
      document.getElementById('roster-search')?.focus();
      return;
    }
    setPickSlot(index);
  };
  useEffect(() => setSelectedSlot(null), [state.activeId]);
  const [exporting, setExporting] = useState(false);
  // Leaving the team builder closes its export dialog.
  useEffect(() => {
    if (route.view !== 'builder') setExporting(false);
  }, [route.view]);
  const selectedAgent = selectedSlot != null ? AGENT_BY_ID[active.members[selectedSlot]] : null;

  // Each member's gear, for the synergy score's Gear part.
  const loadouts = useMemo(
    () => Object.fromEntries(active.members.filter(Boolean).map((id) => [id, loadoutOf(active, id)])),
    [active],
  );
  const analysis = useMemo(() => analyzeTeam(active.members, active.bangboo), [active.members, active.bangboo]);
  const usage = useMemo(() => usageInOtherTeams(state.teams, state.activeId), [state.teams, state.activeId]);

  useEffect(() => {
    saveState({ teams: state.teams, activeId: state.activeId });
  }, [state.teams, state.activeId]);

  // Opening a link ending in #zzz2~… (or #code=… from an image's QR code) adds that team.
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash);
    const card = hash.match(/^#code=([0-9A-Za-z-]+)$/);
    const team = card ? decodeCardCode(card[1]) : decodeTeam(hash);
    if (!team) return;
    dispatch({ type: 'import', ...team });
    try {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch {
      /* ignore */
    }
  }, []);

  function addFromIndex(agentId) {
    dispatch({ type: 'toggle', agentId });
    navigate('builder');
  }

  return (
    <div className="app">
      <div className="backdrop" aria-hidden="true">
        {FILM_STRIPS.map(([k, o]) => (
          <span key={k} style={{ '--k': k, '--o': o }} />
        ))}
      </div>
      <header className="masthead">
        <div className="masthead__line" aria-hidden="true" />
        <div className="masthead__row">
          <div className="brand-wrap">
            <Mascot />
            <h1 className="brand">
              <span className="brand__small">Zenless Zone Zero</span>
              Team Builder
            </h1>
          </div>
          <nav className="nav" aria-label="Sections">
            {VIEWS.map((v) => (
              <a
                key={v.id}
                href={`#${v.id}`}
                className="nav__link"
                aria-current={route.view === v.id ? 'page' : undefined}
                onPointerEnter={() => prefetchPage(v.id)}
                onFocus={() => prefetchPage(v.id)}
              >
                {v.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="masthead__meta-row">
          <p className="masthead__meta">
            <a className="hub-link" href="https://silverneostar.github.io/">
              ← All builders
            </a>{' '}
            · Unofficial fan project · Game data v{DATA_VERSION} · Not affiliated with HoYoverse
          </p>
          <div className="masthead__tools">
            <ThemeToggle />
            <label className="display-size">
              <span>Display size</span>
              <select id="display-size" value={display.setting} onChange={(e) => display.setSetting(e.target.value)}>
                {SCALE_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id === 'auto' ? `Auto (${Math.round(display.scale * 100)}%)` : o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>

      <ErrorBoundary resetKey={route.view}>
        <Suspense fallback={<PageLoading />}>
          {route.view === 'agents' && (
            <AgentsPage
              agentId={route.agentId}
              tab={route.tab}
              activeTeam={active}
              onAdd={addFromIndex}
              onApplyBuild={(agentId, loadout) => {
                dispatch({ type: 'setLoadout', agentId, patch: loadout });
                dispatch({
                  type: 'notice',
                  text: `Equipped the recommended build on ${AGENT_BY_ID[agentId].name} in “${active.name}”.`,
                });
              }}
              onLoadTeam={(team) => {
                dispatch({ type: 'import', ...team });
                navigate('builder');
              }}
            />
          )}
          {route.view === 'my-agents' && (
            <MyAgentsPage
              onLoadTeam={(team) => {
                dispatch({ type: 'import', ...team, name: team.name ?? 'Shared team' });
                navigate('builder');
              }}
            />
          )}
          {route.view === 'w-engines' && <WEnginesPage specialty={route.specialty} wEngineId={route.wEngineId} />}
          {route.view === 'drive-discs' && <DriveDiscsPage discId={route.discId} />}
          {route.view === 'music' && <MusicRoom />}
          {route.view === 'bangboo' && (
            <BangbooPage
              bangbooId={route.bangbooId}
              activeTeam={active}
              onPick={(id) => dispatch({ type: 'setBangboo', id })}
            />
          )}
          {route.view === 'ethereals' && (
            <EtherealsPage
              mode={route.mode}
              onLoadTeam={(team) => {
                dispatch({ type: 'import', ...team });
                navigate('builder');
              }}
            />
          )}
          {route.view === 'achievements' && <AchievementsPage section={route.section} />}
          {route.view === 'glossary' && <GlossaryPage />}
          {route.view === 'news' && <NewsPage />}
          {route.view === 'tools' && <ToolsPage agentId={route.agentId} tool={route.tool} />}
        </Suspense>
      </ErrorBoundary>

      {route.view === 'builder' && (
        <main className="layout">
          <div className="bench">
            <TeamTabs
              teams={state.teams}
              activeId={state.activeId}
              dispatch={dispatch}
              onExport={() => setExporting(true)}
            />

            {state.isExample && (
              <p className="banner">
                These two example teams are strong picks for the current version. Edit them or add your own with “New
                team”.
              </p>
            )}

            <TeamSlots
              team={active}
              selected={selectedAgent ? selectedSlot : null}
              onSelect={setSelectedSlot}
              dispatch={dispatch}
              onPickEmpty={pickEmpty}
            />

            {selectedAgent ? (
              <LoadoutPanel
                key={selectedAgent.id}
                agent={selectedAgent}
                loadout={loadoutOf(active, selectedAgent.id)}
                onChange={(patch) => dispatch({ type: 'setLoadout', agentId: selectedAgent.id, patch })}
                onClose={() => setSelectedSlot(null)}
              />
            ) : (
              active.members.some(Boolean) && (
                <p className="hint">Select a squad member to equip a W-Engine, Drive Discs and main stats.</p>
              )
            )}

            <p className="notice" role="status" aria-live="polite">
              {state.notice}
            </p>

            <Analysis analysis={analysis} bangboo={active.bangboo} loadouts={loadouts} members={active.members} />
            <TeamPress members={active.members} />
            <SharePanel team={active} dispatch={dispatch} />
          </div>

          <div className="side">
            <div className="mini" aria-hidden="true">
              <span className="mini__name">{active.name}</span>
              <span className="mini__slots">
                {active.members.map((id, i) =>
                  id ? (
                    <Portrait key={i} agent={AGENT_BY_ID[id]} size="sm" />
                  ) : (
                    <span key={i} className="mini__empty" />
                  ),
                )}
              </span>
              <span className="mini__count">{active.members.filter(Boolean).length}/3</span>
            </div>
            <Roster members={active.members} usage={usage} dispatch={dispatch} />
          </div>
        </main>
      )}

      {exporting && (
        <ErrorBoundary resetKey="export">
          <Suspense fallback={null}>
            <ExportDialog team={active} onClose={() => setExporting(false)} />
          </Suspense>
        </ErrorBoundary>
      )}
      {pickSlot != null && (
        <PickerSheet onClose={() => setPickSlot(null)}>
          <Roster
            sheet
            slot={pickSlot}
            members={active.members}
            usage={usage}
            dispatch={dispatch}
            onPick={() => setPickSlot(null)}
          />
        </PickerSheet>
      )}

      <footer className="foot">
        <SocialLinks>
          <p className="foot__notes">
            Your teams are saved only in this browser on this device. Nobody else can see or change them. Game data is
            compiled from community sources and may lag behind patches; only released and officially announced content
            is included.
          </p>
        </SocialLinks>
        <p className="foot__legal">
          Zenless Zone Zero and all related content belong to HoYoverse. This is a fan-made site.
        </p>
      </footer>
    </div>
  );
}
