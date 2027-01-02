import { startTransition, useEffect, useState } from 'react';

// Tiny hash router: #builder, #my-agents, #agents, #agent-<id>, #w-engines,
// #w-engines-<specialty>, #w-engine-<id>, #drive-discs, #drive-disc-<id>,
// #news, #bangboo, #ethereals (or #endgame), #achievements, #achievements-<group or category>,
// #glossary, #tools, #tools-<agentId>. Hashes stay plain tokens so links work wherever the
// app is hosted.
export const VIEWS = [
  { id: 'builder', label: 'Team Builder' },
  { id: 'news', label: 'What’s New' },
  { id: 'my-agents', label: 'My Agents' },
  { id: 'agents', label: 'Agents' },
  { id: 'w-engines', label: 'W-Engines' },
  { id: 'drive-discs', label: 'Drive Discs' },
  { id: 'bangboo', label: 'Bangboo' },
  { id: 'ethereals', label: 'Endgame' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'tools', label: 'Tools' },
  { id: 'glossary', label: 'Glossary' },
];

// Turn the URL hash into a route.
export function parseHash(hash) {
  const h = (hash || '').replace(/^#/, '');
  // The hidden Tea Room (not in the menu: Matcha leads there).
  if (h === 'music') return { view: 'music' };
  // #endgame is the Endgame tab's newer name; #collection is Tools' Agent collection.
  if (h === 'collection') return { view: 'tools', tool: 'collection' };
  // #disc-checker: Tools' Disc checker.
  if (h === 'disc-checker') return { view: 'tools', tool: 'discs' };
  // #damage-sim: Tools' Damage sim (what each button does in numbers).
  // #damage-sim-<agentId> opens it on that Agent.
  if (h === 'damage-sim') return { view: 'tools', tool: 'damage' };
  if (h.startsWith('damage-sim-')) return { view: 'tools', tool: 'damage', agentId: h.slice(11) };
  // #pull-calculator: Tools' Pull calculator.
  if (h === 'pull-calculator') return { view: 'tools', tool: 'pulls' };
  // #compare: Tools' Compare (two teams, Agents or builds).
  if (h === 'compare') return { view: 'tools', tool: 'compare' };
  // #pull-simulator: Tools' Pull simulator (search for fun).
  if (h === 'pull-simulator') return { view: 'tools', tool: 'sim' };
  // #inventory: Tools' Inventory (materials you own and what's left to farm).
  if (h === 'inventory') return { view: 'tools', tool: 'inventory' };
  // #worth-pulling: Tools' Worth pulling (banner and Agent advice).
  if (h === 'worth-pulling') return { view: 'tools', tool: 'worth' };
  if (h === 'endgame') return { view: 'ethereals' };
  // #endgame-planner: the Endgame Planner mode of the Endgame tab.
  if (h === 'endgame-planner') return { view: 'ethereals', mode: 'planner' };
  // #agent-<id>~mine opens straight on a tab (My build).
  if (h.startsWith('agent-')) {
    const [agentId, tab] = h.slice(6).split('~');
    return { view: 'agents', agentId, tab };
  }
  if (h.startsWith('w-engines-')) return { view: 'w-engines', specialty: h.slice(10) };
  if (h.startsWith('w-engine-')) return { view: 'w-engines', wEngineId: h.slice(9) };
  if (h.startsWith('drive-disc-')) return { view: 'drive-discs', discId: h.slice(11) };
  if (h.startsWith('bangboo-')) return { view: 'bangboo', bangbooId: h.slice(8) };
  // #achievements-<group or category>, e.g. #achievements-story or #achievements-trust.
  if (h.startsWith('achievements-')) return { view: 'achievements', section: h.slice(13) };
  if (h.startsWith('tools-')) return { view: 'tools', agentId: h.slice(6) };
  if (VIEWS.some((v) => v.id === h)) return { view: h };
  return { view: 'builder' };
}

// Go to a route.
export function navigate(target) {
  if (window.location.hash !== `#${target}`) window.location.hash = target;
}

// Hook: the current route.
export function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    let last = parseHash(window.location.hash).view;
    const onChange = () => {
      // A transition keeps the current page on screen while the next one's
      // code downloads, instead of flashing a "Loading…" placeholder.
      const next = parseHash(window.location.hash);
      startTransition(() => setRoute(next));
      // Switching achievement category keeps your place, so the tabs stay in reach.
      if (!(next.view === 'achievements' && last === 'achievements')) window.scrollTo({ top: 0 });
      last = next.view;
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
