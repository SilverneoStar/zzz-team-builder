// Agents with Potential Vision: six levels bought with Potential Silhouettes
// that upgrade some skills and unlock an Awakened Potential. From the Zenless
// Zone Zero Wiki (October 2026); see NOTICE.md.
export const POTENTIAL_AGENTS = new Set([
  'alexandrina-sebastiane',
  'asaba-harumasa',
  'burnice-white',
  'ellen-joe',
  'grace-howard',
  'jane-doe',
  'ju-fufu',
  'koleda-belobog',
  'nekomiya-mana',
  'soldier-0-anby',
  'soldier-11',
  'vivian-banshee',
  'von-lycaon',
]);
export const MAX_POTENTIAL = 6;

// Potential I widens some Additional Abilities: they also turn on with these
// specialties in the squad (from each Agent's Potential skills in data/skills/).
export const POTENTIAL_PASSIVE = {
  'ellen-joe': { specialties: ['stun'] },
  'grace-howard': { specialties: ['anomaly'] },
  'koleda-belobog': { specialties: ['armorer'] },
  'von-lycaon': { specialties: ['anomaly'] },
};
// True when the Agent has Potential.
export const hasPotential = (id) => POTENTIAL_AGENTS.has(id);
// Agents with an announced Potential that isn't out yet: it can be set in the
// team builder only while beta info is shown. (Ju Fufu's and Vivian's release
// with 3.4 on Dec 2, 2026.)
export const BETA_POTENTIAL = new Set([]);
export const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI'];
