// Matcha's two tails, drawn as lines that start behind her body and bend toward
// the tip, so they stay attached however far they swing. Same 360×347 grid as
// her body pictures.
import { useEffect, useRef } from 'react';

const TAU = Math.PI * 2;
const STEPS = 26;

/** Even steps along a smooth curve through the points, kept as directions so the line can be bent. */
function spine(points) {
  const fine = [];
  for (let k = 0; k <= 80; k++) {
    const u = (k / 80) * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(u));
    const f = u - i;
    const [a, b, c, d] = [
      points[Math.max(0, i - 1)],
      points[i],
      points[i + 1],
      points[Math.min(points.length - 1, i + 2)],
    ];
    fine.push(
      [0, 1].map(
        (j) =>
          0.5 *
          (2 * b[j] +
            (c[j] - a[j]) * f +
            (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f +
            (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f),
      ),
    );
  }
  const dist = [0];
  for (let i = 1; i < fine.length; i++)
    dist.push(dist[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const total = dist[dist.length - 1];
  const even = [];
  for (let k = 0, i = 0; k <= STEPS; k++) {
    const at = (total * k) / STEPS;
    while (i < dist.length - 2 && dist[i + 1] < at) i++;
    const f = (at - dist[i]) / (dist[i + 1] - dist[i]);
    even.push([0, 1].map((j) => fine[i][j] + (fine[i + 1][j] - fine[i][j]) * f));
  }
  return {
    root: even[0],
    step: total / STEPS,
    turns: even.slice(1).map((p, i) => Math.atan2(p[1] - even[i][1], p[0] - even[i][0])),
  };
}

const TAILS = [
  {
    line: spine([
      [250, 196],
      [279, 174],
      [302, 150],
      [312, 122],
      [311, 101],
    ]),
    swing: 0.36,
    lag: 0,
  },
  {
    line: spine([
      [248, 214],
      [284, 211.5],
      [315, 208],
      [336, 196],
      [345, 179],
      [345, 161],
    ]),
    swing: 0.42,
    lag: 1.1,
  },
];

/** The tail's points when bent; the first fifth is hidden behind her body and stays put. */
function bend({ root, step, turns }, swing, phase) {
  let [x, y] = root;
  const points = [[x, y]];
  turns.forEach((turn, i) => {
    const free = Math.max(0, ((i + 1) / STEPS - 0.22) / 0.78);
    const angle = turn + swing * free * Math.sin(phase - 1.5 * free);
    x += Math.cos(angle) * step;
    y += Math.sin(angle) * step;
    points.push([x, y]);
  });
  return points;
}
const path = (points) => `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}`;

/** Outline, fur, green tip and the shine along the top, in drawing order. */
function shapes({ line, swing, lag }, phase) {
  const all = bend(line, swing, phase - lag);
  const mid = all.slice(Math.round(STEPS * 0.4), Math.round(STEPS * 0.62));
  const shine = mid.map(([x, y], i) => {
    const a = mid[Math.max(0, i - 1)];
    const b = mid[Math.min(mid.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [x + ((b[1] - a[1]) / len) * 4.2, y - ((b[0] - a[0]) / len) * 4.2];
  });
  return [path(all), path(all), path(all.slice(Math.round(STEPS * 0.73))), path(shine)];
}
const STROKES = [
  ['#1c281e', 29.5],
  ['#f0eee0', 18.6],
  ['#9ccb84', 18.6],
  ['#fffdf4', 3.2],
];

/** `seconds`: how long one sway takes. `still` holds the tails at rest. */
export default function MatchaTails({ seconds, still }) {
  const ref = useRef(null);
  const pace = useRef(seconds);
  pace.current = seconds;
  useEffect(() => {
    if (still || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lines = [...ref.current.querySelectorAll('path')];
    let phase = 0;
    let last = performance.now();
    let id = requestAnimationFrame(function sway(now) {
      phase = (phase + (Math.min(100, now - last) / 1000 / pace.current) * TAU) % TAU;
      last = now;
      TAILS.flatMap((t) => shapes(t, phase)).forEach((d, i) => lines[i].setAttribute('d', d));
      id = requestAnimationFrame(sway);
    });
    return () => cancelAnimationFrame(id);
  }, [still]);
  return (
    <svg className="music-matcha__tails" ref={ref} viewBox="0 0 360 347" aria-hidden="true">
      {TAILS.map((t) =>
        shapes(t, 0).map((d, i) => (
          <path key={`${t.lag}-${i}`} d={d} stroke={STROKES[i][0]} strokeWidth={STROKES[i][1]} />
        )),
      )}
    </svg>
  );
}
