// Where a limited character stands right now, from the banner history
// (data/banners.js): on a banner now, on an announced one, or waiting for a
// rerun since their last one ended. Used by "Worth pulling".
import { BANNERS } from '../data/banners.js';
import { INVITATION_EXCHANGE, OFFERS } from '../data/offers.js';
import { AGENT_BY_ID, shortName } from '../data/game.js';

const DAY = 86400000;
// A channel runs to the end of its last day.
const startOf = (d) => Date.parse(`${d}T00:00:00Z`);
const endOf = (d) => Date.parse(`${d}T23:59:59Z`);

/**
 * { state: 'now' | 'soon' | 'gone' | null, banner, rerun, runs, days }
 * state now: on a banner today (banner = it, days = days left);
 * soon: on an announced banner that hasn't started (days = days until);
 * gone: every run has ended (banner = the last, days = days since).
 * runs: how many banners they've had so far. rerun: whether `banner` is a rerun.
 */
export function availability(id, now = Date.now()) {
  const mine = BANNERS.filter((b) => b.agents?.includes(id) || b.reruns?.includes(id));
  if (!mine.length) return { state: null, runs: 0 };
  const tag = (b) => ({ banner: b, rerun: Boolean(b.reruns?.includes(id)) });
  const runs = mine.filter((b) => startOf(b.start) <= now).length;
  const live = mine.find((b) => startOf(b.start) <= now && now <= endOf(b.end));
  if (live) return { state: 'now', ...tag(live), runs, days: Math.max(0, Math.ceil((endOf(live.end) - now) / DAY)) };
  const next = mine.find((b) => startOf(b.start) > now);
  if (next) return { state: 'soon', ...tag(next), runs, days: Math.ceil((startOf(next.start) - now) / DAY) };
  const last = mine.filter((b) => endOf(b.end) < now).at(-1);
  return { state: 'gone', ...tag(last), runs, days: Math.floor((now - endOf(last.end)) / DAY) };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDay = (d) => {
  const [y, m, day] = d.split('-').map(Number);
  return `${day} ${MONTHS[m - 1]} ${y}`;
};

function ago(days) {
  if (days < 14) return `${days} day${days === 1 ? '' : 's'} ago`;
  if (days < 60) return `${Math.round(days / 7)} weeks ago`;
  const m = Math.round(days / 30.4);
  return m < 24 ? `${m} months ago` : `${Math.round(days / 365)} years ago`;
}

/** One short line for a pick, e.g. "Rerun now, until 12 Jan 2027". */
export function availabilityLine(a) {
  if (!a?.state) return null;
  const kind = a.rerun ? 'Rerun' : 'Banner';
  if (a.state === 'now') return `${kind} until ${fmtDay(a.banner.end)} (${a.days} day${a.days === 1 ? '' : 's'} left)`;
  if (a.state === 'soon') return `${kind} from ${fmtDay(a.banner.start)} (v${a.banner.v})`;
  return `${kind} ended ${fmtDay(a.banner.end)} (v${a.banner.v}, ${ago(a.days)})${
    a.runs > 1 ? ` · ${a.runs - 1} rerun${a.runs > 2 ? 's' : ''} so far` : ' · no rerun yet'
  }`;
}

/** How much availability moves a pick: on a banner now first, long-gone ones last. */
export const availabilityWeight = (a) =>
  a?.state === 'now' ? 1.35 : a?.state === 'soon' ? 1.15 : a?.state === 'gone' ? 0.75 : 1;

/**
 * Selector events and exchanges an Agent is in: [{ text, state: 'now' | 'soon' | 'gone' | 'any' }].
 * Running events first, then the Collectible Exchange, then past events.
 */
export function offersFor(id, now = Date.now()) {
  const out = [];
  for (const o of OFFERS.filter((x) => x.agents.includes(id))) {
    const how = o.kind === 'paid' ? 'earned through top-ups' : 'free';
    const names = o.agents.map((x) => (AGENT_BY_ID[x] ? shortName(AGENT_BY_ID[x]) : x));
    const one = o.choose === 1 ? ` Only one can be chosen: ${names.slice(0, -1).join(', ')} or ${names.at(-1)}.` : '';
    if (now > endOf(o.end))
      out.push({ state: 'gone', paid: o.kind === 'paid', text: `Was a choice in the ${o.name} (${how}, v${o.v}).` });
    else if (now < startOf(o.start))
      out.push({
        state: 'soon',
        paid: o.kind === 'paid',
        text: `Will be a choice in the ${o.name} (${how}) from ${fmtDay(o.start)}.${one}`,
      });
    else
      out.push({
        state: 'now',
        paid: o.kind === 'paid',
        text: `A choice in the ${o.name} (${how}) until ${fmtDay(o.end)}.${one}`,
      });
  }
  if (INVITATION_EXCHANGE.has(id))
    out.push({ state: 'any', text: 'Can also be traded for with Special Invitation Letters (Collectible Exchange).' });
  const order = { now: 0, soon: 1, any: 2, gone: 3 };
  return out.sort((a, b) => order[a.state] - order[b.state]);
}
