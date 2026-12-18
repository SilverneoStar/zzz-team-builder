// A and B-Rank W-Engines that never drop from a Signal Search.
// Event rewards (each from one event, with its own upgrade materials):
export const EVENT_ENGINES = new Set([
  'gilded-blossom', // 1.1
  'marcato-desire', // 1.4, Into That Pale Wasteland
  'reel-projector', // 2.0, Gravitational Attraction
  'cauldron-of-clarity', // 2.5, Sword Seeker Chronicles
  'the-simmering-pot', // 2.7
  'candlelit-scheme', // 3.3, Halloween
]);
// New Eridu City Fund (Battle Pass) picks:
export const PASS_ENGINES = new Set([
  'electro-lip-gloss',
  'spring-embrace',
  'six-shooter',
  'unfettered-game-ball',
  'cannon-rotor',
  'radiowave-journey', // 2.0
  'boisterous-echoes', // 3.0
  'bloodmarrow-coffer', // 3.2
]);
// True when a W-Engine can come from the W-Engine Channel.
export const inSignalSearch = (id) => !EVENT_ENGINES.has(id) && !PASS_ENGINES.has(id);
