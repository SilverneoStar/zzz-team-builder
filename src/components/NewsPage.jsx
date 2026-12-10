// What's New: the current version's banners, free rewards, events and extras,
// with a countdown to the next phase or version (data in data/news.js).
import { AGENT_BY_ID, signatureOf } from '../data/game.js';
import { BANNERS } from '../data/banners.js';
import { CODES, EVENTS, EXTRAS, FREE, FUTURE, MILESTONES, VERSION } from '../data/news.js';
import Countdown from './Countdown.jsx';
import Portrait from './Portrait.jsx';
import WEngineArt from './WEngineArt.jsx';

const BASE = import.meta.env.BASE_URL;
const day = (iso) => new Date(`${iso}T12:00:00+08:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

// This version's Exclusive Channel, a card per phase (phases can overlap).
function phases() {
  const rows = BANNERS.filter((b) => b.v === VERSION.id);
  const by = new Map();
  for (const b of rows) {
    const k = b.phase;
    if (!by.has(k)) by.set(k, []);
    for (const id of b.agents ?? []) by.get(k).push({ id, rerun: false, start: b.start, end: b.end });
    for (const id of b.reruns ?? []) by.get(k).push({ id, rerun: true, start: b.start, end: b.end });
  }
  return [...by.entries()].map(([phase, list]) => ({ phase, list }));
}

export default function NewsPage() {
  return (
    <div className="page news">
      <header className="page__head">
        <h2 className="page__title">What’s New</h2>
        <p className="muted">
          Version {VERSION.id}, out since {VERSION.release}. From the official {VERSION.id} Special Program and banner posts.
        </p>
      </header>

      <Countdown milestones={MILESTONES} />

      <section className="news-hero news-hero--agents">
        <div className="news-hero__faces" aria-hidden="true">
          {VERSION.heroes.map((id) => (
            <img key={id} src={`${BASE}agents/${id}.webp`} alt="" loading="lazy" decoding="async" />
          ))}
        </div>
        <div className="news-hero__text">
          <span className="news-kicker">Version {VERSION.id}</span>
          <strong>{VERSION.heroes.map((id) => AGENT_BY_ID[id]?.name.split(' ')[0]).join(' · ')}</strong>
          <span className="muted">{VERSION.story}</span>
        </div>
      </section>

      <section>
        <h3 className="section-title">Exclusive Channel</h3>
        <div className="news-phases">
          {phases().map(({ phase, list }) => (
            <article key={phase} className="news-card">
              <p className="news-kicker">Phase {phase}</p>
              <ul className="news-boards">
                {list.map((x) => {
                  const a = AGENT_BY_ID[x.id];
                  const w = signatureOf(x.id);
                  if (!a) return null;
                  return (
                    <li key={x.id}>
                      <a href={`#agent-${x.id}`} className="news-board">
                        <Portrait agent={a} size="sm" />
                        <span>
                          <strong>{a.name}</strong>
                          <span className="muted">
                            {x.rerun ? 'Rerun' : 'New'} · {day(x.start)} – {day(x.end)}
                          </span>
                        </span>
                      </a>
                      {w && (
                        <a href={`#w-engine-${w.id}`} className="news-engine">
                          <WEngineArt w={w} size={28} />
                          <span>{w.name}</span>
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </div>
        <p className="muted news-sub">
          See which suit your account in <a href="#worth-pulling">Worth pulling</a>, or your odds in the{' '}
          <a href="#pull-calculator">Pull calculator</a>.
        </p>
      </section>

      <section>
        <h3 className="section-title">Free this version</h3>
        <ul className="news-list">
          {FREE.map(([name, text]) => (
            <li key={name} className="news-card">
              <strong>{name}</strong>
              <span className="news-small">{text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="section-title">Redeem codes</h3>
        {CODES.list.length ? (
          <ul className="news-codes">
            {CODES.list.map((c) => (
              <li key={c.code} className="news-card news-code">
                <code>{c.code}</code>
                <span className="news-small">{c.rewards}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted news-sub">{CODES.note}</p>
        )}
      </section>

      <section>
        <h3 className="section-title">Events</h3>
        <ul className="news-list">
          {EVENTS.map((e) => (
            <li key={e.name} className="news-card">
              <strong>{e.name}</strong>
              <span className="news-kicker">{e.when}</span>
              <span className="news-small">{e.text}</span>
            </li>
          ))}
        </ul>
      </section>

      {EXTRAS.map((g) => (
        <section key={g.title}>
          <h3 className="section-title">{g.title}</h3>
          <ul className="news-list">
            {g.items.map(([name, text]) => (
              <li key={name} className="news-card">
                <strong>{name}</strong>
                <span className="news-small">{text}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section>
        <h3 className="section-title">Coming later</h3>
        <ul className="news-list">
          {FUTURE.map(([name, text]) => (
            <li key={name} className="news-card">
              <strong>{name}</strong>
              <span className="news-small">{text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
