// A live countdown to the next phase or version (What's New). `milestones`:
// [{ label, at (ISO time with its offset), detail?, expected? }]. Shows the
// next one large and the one after it small; ticks every second.
import { useEffect, useState } from 'react';

const parts = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
};
const pad = (n) => String(n).padStart(2, '0');
const local = (iso) =>
  new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

// Live countdown to the next milestone.
export default function Countdown({ milestones }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const next = milestones.filter((x) => new Date(x.at).getTime() > now).sort((a, b) => new Date(a.at) - new Date(b.at));
  if (!next.length) return null;
  const [first, second] = next;
  const p = parts(new Date(first.at).getTime() - now);
  return (
    <section className="countdown" aria-label="Countdown">
      <div className="countdown__main">
        <span className="countdown__kicker">Next{first.expected ? ' (expected)' : ''}</span>
        <strong className="countdown__label">{first.label}</strong>
        {first.detail && <span className="countdown__detail">{first.detail}</span>}
        <div className="countdown__clock" role="timer" aria-live="off">
          {[
            [p.d, p.d === 1 ? 'day' : 'days'],
            [pad(p.h), 'hrs'],
            [pad(p.m), 'min'],
            [pad(p.s), 'sec'],
          ].map(([n, u]) => (
            <span key={u} className="countdown__unit">
              <b>{n}</b>
              <small>{u}</small>
            </span>
          ))}
        </div>
        <span className="countdown__when">{local(first.at)} your time</span>
      </div>
      {second && (
        <div className="countdown__then">
          <span className="countdown__kicker">Then{second.expected ? ' (expected)' : ''}</span>
          <strong>{second.label}</strong>
          <span>
            in {parts(new Date(second.at).getTime() - now).d} days · {local(second.at)}
          </span>
        </div>
      )}
    </section>
  );
}
