// What's New: the current version's banners, free rewards, events and extras,
// with a countdown to the next phase or version (data in data/news.js).
import { AGENT_BY_ID, signatureOf } from '../data/game.js';
import { BANNERS } from '../data/banners.js';
import { CHANNEL_NOTE, CODES, EVENTS, EXTRAS, FREE, FUTURE, MILESTONES, AGENT_IMAGES, VERSION } from '../data/news.js';
import Carousel from './Carousel.jsx';
import Countdown from './Countdown.jsx';
import Fold from './Fold.jsx';
import Portrait from './Portrait.jsx';
import WEngineArt from './WEngineArt.jsx';

const BASE = import.meta.env.BASE_URL;
const day = (iso) =>
  new Date(`${iso}T12:00:00+08:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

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

// A news card: image, title and text.
function Card({ image, title, kicker, text }) {
  return (
    <article className="news-card">
      {image && <img className="news-img" src={`${BASE}${image}`} alt="" loading="lazy" decoding="async" />}
      <strong>{title}</strong>
      {kicker && <span className="news-kicker">{kicker}</span>}
      <span className="news-small">{text}</span>
    </article>
  );
}

// One Agent on the channel: their channel art, name, dates and W-Engine.
function ChannelAgent({ x }) {
  const a = AGENT_BY_ID[x.id];
  const w = signatureOf(x.id);
  if (!a) return null;
  return (
    <li>
      {AGENT_IMAGES[x.id] && (
        <img
          className="news-img news-img--channel"
          src={`${BASE}${AGENT_IMAGES[x.id].src}`}
          alt={AGENT_IMAGES[x.id].alt}
          loading="lazy"
          decoding="async"
        />
      )}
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
}

// The What's New page.
export default function NewsPage() {
  return (
    <div className="page news">
      <header className="page__head">
        <h2 className="page__title">What’s New</h2>
        <p className="muted">
          Version {VERSION.id}, out since {VERSION.release}. From the official {VERSION.id} Special Program and banner
          posts.
        </p>
      </header>

      <Countdown milestones={MILESTONES} />

      <section className="news-hero">
        <img src={`${BASE}${VERSION.image}`} alt="" decoding="async" />
        <div className="news-hero__text">
          <span className="news-kicker">Version {VERSION.id}</span>
          <strong>{VERSION.title}</strong>
          <span className="muted">{VERSION.story}</span>
        </div>
      </section>

      <Fold
        id="news-channel"
        sticker="stickers/sunbringer-eldreda.webp"
        title="Exclusive Channel"
        sub="this version’s Agents and W-Engines"
      >
        <Carousel steady label="Exclusive Channel phases" perView={1} perViewWide={2}>
          {phases().map(({ phase, list }) => (
            <article key={phase} className="news-card">
              <p className="news-kicker">Phase {phase}</p>
              <ul className="news-boards">
                {list.map((x) => (
                  <ChannelAgent key={x.id} x={x} />
                ))}
              </ul>
            </article>
          ))}
        </Carousel>
        <p className="muted news-sub">{CHANNEL_NOTE}</p>
        <p className="muted news-sub">
          See which suit your account in <a href="#worth-pulling">Worth pulling</a>, or your odds in the{' '}
          <a href="#pull-calculator">Pull calculator</a>.
        </p>
      </Fold>

      <Fold
        id="news-free"
        sticker="matcha/starry.webp"
        title="Free this version"
        sub="claims, check-in and gifts"
        count={FREE.length}
      >
        <Carousel steady label="Free this version" perView={1} perViewWide={3}>
          {FREE.map((f) => (
            <Card key={f.name} image={f.image} title={f.name} text={f.text} />
          ))}
        </Carousel>
        <p className="muted news-sub">
          Redeem codes: {CODES.list.length ? CODES.list.map((c) => c.code).join(', ') : CODES.note}
        </p>
      </Fold>

      <Fold
        id="news-events"
        sticker="matcha/happy.webp"
        title="Events"
        sub="what’s on this version"
        count={EVENTS.length}
      >
        <Carousel steady label="Events" perView={1} perViewWide={3}>
          {EVENTS.map((e) => (
            <Card key={e.name} image={e.image} title={e.name} kicker={e.when} text={e.text} />
          ))}
        </Carousel>
      </Fold>

      <Fold id="news-extras" sticker="stickers/cortado-chill.webp" title="Outfits and changes" defaultOpen={false}>
        <Carousel steady label="Outfits and changes" perView={1} perViewWide={3}>
          {EXTRAS.flatMap((g) =>
            g.items.map((x) => <Card key={x.name} image={x.image} title={x.name} kicker={g.title} text={x.text} />),
          )}
        </Carousel>
      </Fold>

      <Fold id="news-later" sticker="mascot.svg" title="Coming later" sub="announced or expected" defaultOpen={false}>
        <ul className="news-list">
          {FUTURE.map(([name, text]) => (
            <li key={name} className="news-card">
              <strong>{name}</strong>
              <span className="news-small">{text}</span>
            </li>
          ))}
        </ul>
      </Fold>
    </div>
  );
}
