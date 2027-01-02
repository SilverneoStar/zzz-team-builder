import { useMemo } from 'react';
import { gearBuildOf } from '../lib/builds.js';
import { AGENTS, AGENT_BY_ID } from '../data/game.js';
import { useShowBeta } from '../lib/betaInfo.js';
import { navigate } from '../lib/route.js';
import MatchaPeek from './MatchaPeek.jsx';
import Portrait from './Portrait.jsx';
import SetCompare from './SetCompare.jsx';
import CompareTool from './CompareTool.jsx';
import Inventory from './Inventory.jsx';
import ToolSwitch from './ToolSwitch.jsx';
import AgentCollection from './AgentCollection.jsx';
import DamageSim from './DamageSim.jsx';
import DiscChecker from './DiscChecker.jsx';
import PullCalculator, { PullSimulator } from './PullCalculator.jsx';
import { allMyBuilds } from '../lib/myBuilds.js';

// Tools: bigger helpers that would crowd an Agent's page. Compare gear (two
// W-Engine + Drive Disc picks on one Agent; #tools-<agentId> opens it on that
// Agent) and the Agent collection (#collection).
export default function ToolsPage({ agentId, tool }) {
  const showBeta = useShowBeta();
  const agents = useMemo(
    () => AGENTS.filter((a) => gearBuildOf(a.id) && (!a.beta || showBeta)).sort((x, y) => x.name.localeCompare(y.name)),
    [showBeta],
  );
  const a = AGENT_BY_ID[agentId] && agents.includes(AGENT_BY_ID[agentId]) ? AGENT_BY_ID[agentId] : null;
  return (
    <div className="page">
      <header className="page__head page__head--peek">
        <MatchaPeek />
        <h2 className="page__title">Tools</h2>
        <p className="muted">Helpers for planning gear, farming and pulls, kept here so Agent pages stay tidy.</p>
        <ToolSwitch
          current={
            tool === 'collection'
              ? 'collection'
              : tool === 'discs'
                ? 'disc-checker'
                : tool === 'damage'
                  ? 'damage-sim'
                  : tool === 'pulls'
                    ? 'pull-calculator'
                    : tool === 'sim'
                      ? 'pull-simulator'
                      : tool === 'inventory'
                        ? 'inventory'
                        : tool === 'worth'
                          ? 'worth-pulling'
                          : tool === 'compare'
                            ? 'compare'
                            : 'tools'
          }
        />
      </header>
      {tool === 'compare' ? (
        <CompareTool />
      ) : tool === 'pulls' ? (
        <PullCalculator />
      ) : tool === 'sim' ? (
        <PullSimulator />
      ) : tool === 'damage' ? (
        <DamageSim key={agentId} agentId={agentId} />
      ) : tool === 'discs' ? (
        <DiscChecker />
      ) : tool === 'inventory' ? (
        <Inventory />
      ) : tool === 'worth' ? (
        <AgentCollection key="worth" buildsVersion={allMyBuilds().length} mode="pulls" />
      ) : tool === 'collection' ? (
        <AgentCollection buildsVersion={allMyBuilds().length} />
      ) : (
        <section className="tool">
          <h3 className="mini-title">Compare gear</h3>
          <p className="muted small">
            Pick an Agent, then two W-Engine and Drive Disc combinations to see which suits them better: a fit score,
            in-combat stats and what each piece turns on.
          </p>
          <label className="tool__agent">
            {a ? <Portrait agent={a} size="sm" /> : <span className="tool__agent-empty" aria-hidden="true" />}
            <span className="setcmp__field">
              <span>Agent</span>
              <select
                value={a?.id ?? ''}
                onChange={(e) => navigate(e.target.value ? `tools-${e.target.value}` : 'tools')}
              >
                <option value="">Pick an Agent</option>
                {agents.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </span>
            {a && (
              <a className="muted small tool__link" href={`#agent-${a.id}~build`}>
                {a.name}’s build →
              </a>
            )}
          </label>
          {a && <SetCompare key={a.id} agent={a} bare />}
        </section>
      )}
    </div>
  );
}
