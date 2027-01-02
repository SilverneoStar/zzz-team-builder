// "What to press": the short version of how to play one Agent, or a whole team.
import { AGENT_BY_ID } from '../data/game.js';
import { PRESS, PRESS_KEY } from '../data/press.js';
import Plain, { ButtonChanges } from './Plain.jsx';
import Portrait from './Portrait.jsx';
import '../press.css';

const kind = (b) =>
  /^Swap|^Teammates|^That Agent/.test(b)
    ? 'swap'
    : /Ultimate|Chain/.test(b)
      ? 'ult'
      : /Special/.test(b)
        ? 'skill'
        : /Dodge/.test(b)
          ? 'dodge'
          : 'atk';

const Steps = ({ id }) => (
  <ol className="press__steps">
    {PRESS[id].steps.map(([button, what], i) => (
      <li key={i} className={`press__step press__step--${kind(button)}`}>
        <b>{button}</b>
        <span>
          <Plain id={id}>{what}</Plain>
        </span>
      </li>
    ))}
  </ol>
);

const Key = () => (
  <p className="press__key muted small">
    {PRESS_KEY.map(([k, v]) => (
      <span key={k}>
        <b>{k}:</b> {v}
      </span>
    ))}
  </p>
);

export default function PressCard({ agent: a }) {
  const p = PRESS[a.id];
  if (!p) return null;
  return (
    <section className="press">
      <h3 className="mini-title">What to press</h3>
      <p className="press__job">{p.job}</p>
      <Steps id={a.id} />
      {p.after && (
        <p>
          <Plain id={a.id}>{p.after}</Plain>
        </p>
      )}
      <p className="press__remember">
        <b>If you remember one thing:</b> <Plain id={a.id}>{p.remember}</Plain>
      </p>
      <ButtonChanges agent={a} />
      <Key />
      <p className="small press__more">
        A simple way to play, not the best rotation.{' '}
        <a href={`#damage-sim-${a.id}`}>See what each button does in numbers →</a>
      </p>
    </section>
  );
}

// Buffs and shields first, then the Stun, and the damage dealers last.
const ORDER = ['support', 'defense', 'stun', 'anomaly', 'armorer', 'rupture', 'attack'];

/** The same for a team, in the order they usually come in. */
export function TeamPress({ members }) {
  const team = members
    .filter((id) => id && PRESS[id])
    .map((id) => AGENT_BY_ID[id])
    .sort((x, y) => ORDER.indexOf(x.specialty) - ORDER.indexOf(y.specialty));
  if (!team.length) return null;
  return (
    <section className="share teampress" aria-labelledby="teampress-title">
      <h2 id="teampress-title">What to press</h2>
      <p className="muted small">
        Buffs first, then the Stun, damage last. It’s a starting point, not the best rotation.
      </p>
      <ol className="teampress__list">
        {team.map((a) => (
          <li key={a.id} className="teampress__row">
            <a className="teampress__who" href={`#agent-${a.id}`}>
              <Portrait agent={a} />
              <span>
                <b>{a.name}</b>
                <span className="muted small">{PRESS[a.id].job}</span>
              </span>
            </a>
            <Steps id={a.id} />
          </li>
        ))}
      </ol>
      <Key />
    </section>
  );
}
