// Cortado rates a saved build's main stats and substats (lib/buildReview.js),
// with the player's Stat progress (stat goals) folded in underneath.
import { useMemo } from 'react';
import { RankCortado } from './SynergyScore.jsx';
import { reviewBuild } from '../lib/buildReview.js';
import { SYNERGY_MOODS } from '../lib/synergy.js';
import { AGENT_BY_ID } from '../data/game.js';
import { goalsOf } from '../lib/statGoals.js';
import StatProgress from './StatProgress.jsx';

// Cortado's notes on a saved build.
export default function BuildReview({ agentId, loadout }) {
  const r = useMemo(() => reviewBuild(agentId, loadout), [agentId, loadout]);
  const goals = goalsOf(agentId).length > 0;
  if (!r && !goals) return null;
  if (!r)
    return (
      <section className="syn review" aria-label="Stat goals">
        <div className="syn__body">
          <span className="syn__label">Cortado’s build review · stat goals</span>
          <StatProgress agent={AGENT_BY_ID[agentId]} compact loadout={loadout} />
        </div>
      </section>
    );
  return (
    <section
      className="syn review"
      aria-label={r.rank ? `Build review: ${r.score} out of 100, rank ${r.rank}` : 'Build review'}
    >
      {r.rank && <RankCortado rank={r.rank} />}
      <div className="syn__body">
        <span className="syn__label">Cortado’s build review</span>
        {r.rank && (
          <span className="syn__score">
            <b>{r.score}</b>
            <span className="muted">/100</span>
            <span className="syn__mood">
              {r.hasSubs ? `Cortado is ${SYNERGY_MOODS[r.rank].word.toLowerCase()}` : 'Main stats only so far'}
            </span>
            {r.penalty > 0 && (
              <span className="review__penalty" title="Points off for stat goals not reached">
                {r.base} − {r.penalty} for stat goals
              </span>
            )}
          </span>
        )}
        <ul className="review__notes">
          {r.notes.map((n) => (
            <li key={n.text} className={`review__note review__note--${n.tone}`}>
              {n.points ? (
                <>
                  <b className="review__minus">−{n.points}</b> {n.text.replace(/^−\d+ · /, '')}
                </>
              ) : (
                n.text
              )}
            </li>
          ))}
        </ul>
        <p className="muted small">
          Main stats count 40% and substats 60%{r.hasSubs ? '' : ' once you add them'}. Points come off for HoYoLAB stat
          goals missed by more than 5%, or passed by a lot on stats where extra does nothing (up to −20 in all), once
          all six discs are entered or you type your in-game numbers below. Rates the stats, not your levels.
        </p>
      </div>
      {goals && (
        <div className="review__goals">
          <span className="syn__label">Stat goals</span>
          <StatProgress agent={AGENT_BY_ID[agentId]} compact loadout={loadout} />
        </div>
      )}
    </section>
  );
}
