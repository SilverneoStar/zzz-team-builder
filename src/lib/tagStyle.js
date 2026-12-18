import { useSyncExternalStore } from 'react';

// How pull value tags read, picked in Worth pulling: 'tiers' (a percentage and
// one of five tiers, the default) or 'classic' (Worth pulling / Your call /
// Save for another, no number). Kept in this browser.
const KEY = 'zzz-team-builder:tagStyle';
const subs = new Set();
const read = () => {
  try {
    return localStorage.getItem(KEY) === 'classic' ? 'classic' : 'tiers';
  } catch {
    return 'tiers';
  }
};
let current = read();

// Set the tag style.
export function setTagStyle(style) {
  current = style === 'classic' ? 'classic' : 'tiers';
  try {
    localStorage.setItem(KEY, current);
  } catch {
    /* not remembered */
  }
  subs.forEach((f) => f());
}

// Hook: the tag style.
export const useTagStyle = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => current,
    () => 'tiers',
  );

export const CLASSIC = {
  pull: 'Worth pulling',
  maybe: 'Your call',
  skip: 'Save for another',
  claim: 'Claim it free',
  owned: 'Recruited',
};
