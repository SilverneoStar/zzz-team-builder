// Favourite and hidden songs, by YouTube id. The NTE and ZZZ Tea Rooms and the
// café's Music Room are on the same address, so they share one list in this
// browser: a song hearted or hidden in one is hearted or hidden in all three.
import { useCallback, useEffect, useState } from 'react';

const KEY = 'cafe-music-songs';
const ids = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    return { favs: ids(v.favs), hidden: ids(v.hidden) };
  } catch {
    return { favs: [], hidden: [] };
  }
}
function write(v) {
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    /* not kept: fine */
  }
}

/** Brings over the list and hidden songs a room kept for itself before they were shared (once). */
export function adoptPicks(mine, hidden) {
  const old = { favs: ids(mine), hidden: ids(hidden) };
  if (!old.favs.length && !old.hidden.length) return;
  const now = read();
  write({ favs: [...new Set([...now.favs, ...old.favs])], hidden: [...new Set([...now.hidden, ...old.hidden])] });
}

/** Hook: { favs, hidden, toggle(kind, id) }, kept in step with other open tabs. */
export function useSongPicks() {
  const [picks, setPicks] = useState(read);
  useEffect(() => {
    const on = (e) => e.key === KEY && setPicks(read());
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);
  const toggle = useCallback((kind, id) => {
    // Read again first, so two open tabs don't undo each other. With storage
    // blocked there's nothing to read: the list lasts until the page closes.
    setPicks((p) => {
      let now = p;
      try {
        if (localStorage.getItem(KEY)) now = read();
      } catch {
        /* keep what we have */
      }
      const n = { ...now, [kind]: now[kind].includes(id) ? now[kind].filter((x) => x !== id) : [...now[kind], id] };
      write(n);
      return n;
    });
  }, []);
  return { ...picks, toggle };
}
