// Well-known community team archetypes. Loading one copies it into the team
// you're editing, with each member's recommended W-Engine and Drive Discs on.
import { recommendedLoadout, recommendedTeam } from '../lib/builds.js';
import { signatureOf } from './game.js';

export const PRESETS = [
  // The first two are the example teams a new visitor starts with, so they
  // should be strong in the current version (checked for 3.4; see SOURCES.md).
  { name: 'Ye Shunguang · Dialyn · Sunna', members: ['ye-shunguang', 'dialyn', 'sunna'], bangboo: null },
  // Recommended in HoYoverse's official Phoenix reveal (Version 3.3).
  { name: 'Phoenix · Velina · Remielle', members: ['phoenix-reffaella', 'velina-airgid', 'remielle-dan'], bangboo: null },
  { name: 'Phoenix · Velina · Yuzuha', members: ['phoenix-reffaella', 'velina-airgid', 'ukinami-yuzuha'], bangboo: null },
  // Shown in the Version 3.3 livestream gameplay.
  { name: 'Severian · Norma · Astra', members: ['severian-lowell', 'norma-hollowell', 'astra-yao'], bangboo: null },
  { name: 'Miyabi Frost', members: ['hoshimi-miyabi', 'tsukishiro-yanagi', 'astra-yao'], bangboo: null },
  { name: 'Jane Assault', members: ['jane-doe', 'seth-lowell', 'caesar-king'], bangboo: null },
  { name: 'Zhu Yuan Ether', members: ['zhu-yuan', 'qingyi', 'nicole-demara'], bangboo: null },
  { name: 'Ellen Freeze', members: ['ellen-joe', 'von-lycaon', 'soukaku'], bangboo: 'sharkboo' },
];

// Each preset member in their recommended gear, or just their signature
// W-Engine when the site has no build for them.
export function presetLoadouts(members) {
  return Object.fromEntries(
    members.filter(Boolean).map((id) => [id, recommendedLoadout(id) ?? { wEngine: signatureOf(id)?.id ?? null }]),
  );
}

// The preset's own Bangboo, or the one recommended for its first Agent.
export const presetBangboo = (preset) => preset.bangboo ?? recommendedTeam(preset.members[0], preset.members).bangboo;

// The two example teams a new visitor starts with.
export const EXAMPLES = PRESETS.slice(0, 2);

// The example teams the site started with before Version 3.4, W-Engines only.
const OLD_EXAMPLES = ['Ellen Freeze', 'Zhu Yuan Ether'].map((name) => PRESETS.find((p) => p.name === name));

// True when a visitor's saved teams are still just those two, never changed,
// so they can be swapped for the current examples without losing anything.
export function onlyOldExamples(teams) {
  return (
    teams.length === OLD_EXAMPLES.length &&
    OLD_EXAMPLES.every((p, i) => {
      const t = teams[i];
      return (
        t.name === p.name &&
        (t.bangboo ?? null) === p.bangboo &&
        p.members.every((id, k) => {
          const lo = t.loadouts?.[id];
          return (
            t.members?.[k] === id &&
            lo?.wEngine === (signatureOf(id)?.id ?? null) &&
            (lo.refinement ?? 1) === 1 &&
            !lo.mindscape &&
            !lo.potential &&
            !(lo.discs ?? []).some((d) => d?.set || d?.main)
          );
        })
      );
    })
  );
}
