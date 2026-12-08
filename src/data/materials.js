// What each Agent needs to reach level 60, max every skill and finish their
// Core Skill (A–F), and where to farm it. Every Agent's costs are the same;
// only the items change: the promotion seals follow their specialty, the
// skill chips their attribute, and each has their own Expert Challenge and
// Notorious Hunt drops. From the Zenless Zone Zero Wiki (October 2026);
// see NOTICE.md.

// [seal type, chip type, Higher Dimensional Data, Notorious Hunt drop]
export const AGENT_MATS = {
  'alexandrina-sebastiane': ["Support", "Shock", "Destructive Advance", "Finale Dance Shoes"],
  'alice-thymefield': ["Anomaly", "Physical", "Toxic Edge", "Sycophant's Refinement"],
  'anby-demara': ["Stun", "Shock", "Murderous Obituary", "Ferocious Grip"],
  'anton-ivanov': ["Attack", "Shock", "Destructive Advance", "Living Drive"],
  'aria': ["Anomaly", "Ether", "Falling Fist", "Clouded Crystalline Substance"],
  'asaba-harumasa': ["Attack", "Shock", "Thunderous Dragon", "Sycophant's Refinement"],
  'astra-yao': ["Support", "Ether", "Thunderous Dragon", "Finale Dance Shoes"],
  'banyue': ["Rupture", "Burn", "Miasmic Elytron", "Crimson Miasma Spike"],
  'ben-bigger': ["Defense", "Burn", "Steel Malice", "Living Drive"],
  'billy-kid': ["Attack", "Physical", "Ethereal Pursuit", "Ferocious Grip"],
  'burnice-white': ["Anomaly", "Burn", "Stealth Phantom", "Scarlet Engine"],
  'caesar-king': ["Defense", "Physical", "Stealth Phantom", "Scarlet Engine"],
  'cissia': ["Attack", "Shock", "Bloodstained Miasma Feather", "Exuvia of Refinement"],
  'claret-flint': ["Armorer", "Shock", "Imitation Core", "Counterfeit Nucleus"],
  'corin-wickes': ["Attack", "Physical", "Crimson Awe", "Finale Dance Shoes"],
  'dialyn': ["Stun", "Physical", "Stealth Phantom", "Exuvia of Refinement"],
  'ellen-joe': ["Attack", "Freeze", "Murderous Obituary", "Ferocious Grip"],
  'evelyn-chevalier': ["Attack", "Burn", "Steel Malice", "Scarlet Engine"],
  'grace-howard': ["Anomaly", "Shock", "Destructive Advance", "Living Drive"],
  'hoshimi-miyabi': ["Anomaly", "Freeze", "Thunderous Dragon", "Sycophant's Refinement"],
  'hugo-vlad': ["Attack", "Freeze", "Murderous Obituary", "Finale Dance Shoes"],
  'jane-doe': ["Anomaly", "Physical", "Falling Fist", "Ferocious Grip"],
  'ju-fufu': ["Stun", "Burn", "Miasmic Elytron", "Exuvia of Refinement"],
  'koleda-belobog': ["Stun", "Burn", "Steel Malice", "Living Drive"],
  'komano-manato': ["Rupture", "Burn", "Corrupted Dreamsteel", "Crimson Miasma Spike"],
  'lighter': ["Stun", "Burn", "Crimson Awe", "Scarlet Engine"],
  'lucia-elowen': ["Support", "Ether", "Corrupted Dreamsteel", "Crimson Miasma Spike"],
  'luciana-de-montefio': ["Support", "Burn", "Steel Malice", "Ferocious Grip"],
  // Released in 3.3.
  'phoenix-reffaella': ["Anomaly", "Burn", "Bloodstained Miasma Feather", "Counterfeit Nucleus"],
  // 3.3 phase 2 (data in the game already).
  'severian-lowell': ["Attack", "Windbite", "Imitation Core", "Timeworn Husk"],
  // 3.4: Core Skill drops from HoYoLAB's Agent Upgrade Guide and in-game icons.
  'sunbringer': ["Armorer", "Burn", "Tattered Dreamveil", "Doomsday Blade"],
  'kafka': ["Anomaly", "Shock", "Toxic Edge", "Marrow-Draining Thorn"],
  'robin-hsr': ["Defense", "Ether", "Tattered Dreamveil", "Doomsday Blade"],
  // 3.5: seals and chips follow specialty and attribute; Core Skill drops not known yet.
  'cecilia': ["Support", "Windbite", null, null],
  'hugie-hermond': ["Rupture", "Freeze", null, null],
  'nangong-yu': ["Stun", "Ether", "Spiked Corruption Core", "Marrow-Draining Thorn"],
  'nekomiya-mana': ["Attack", "Physical", "Crimson Awe", "Ferocious Grip"],
  'nicole-demara': ["Support", "Ether", "Murderous Obituary", "Ferocious Grip"],
  'norma-hollowell': ["Stun", "Burn", "Deep Erosion Circuit", "Timeworn Husk"],
  'orphie-magnusson-and-magus': ["Attack", "Burn", "Miasmic Elytron", "Scarlet Engine"],
  'pan-yinhu': ["Defense", "Physical", "Miasmic Elytron", "Exuvia of Refinement"],
  'piper-wheel': ["Anomaly", "Physical", "Crimson Awe", "Finale Dance Shoes"],
  'promeia': ["Anomaly", "Freeze", "Toxic Edge", "Marrow-Draining Thorn"],
  'pulchra-fellini': ["Stun", "Physical", "Stealth Phantom", "Scarlet Engine"],
  'pyrois': ["Attack", "Ether", "Deep Erosion Circuit", "Timeworn Husk"],
  'qingyi': ["Stun", "Shock", "Ethereal Pursuit", "Living Drive"],
  'remielle-dan': ["Anomaly", "Lumiflux", "Deep Erosion Circuit", "Timeworn Husk"],
  'roxy-ifrita-pryce': ["Stun", "Windbite", "Imitation Core", "Counterfeit Nucleus"],
  'seed': ["Attack", "Shock", "Mortal Cleave", "Exuvia of Refinement"],
  'seth-lowell': ["Defense", "Shock", "Falling Fist", "Living Drive"],
  'sigrid-de-lazur': ["Attack", "Freeze", "Corrupted Dreamsteel", "Crimson Miasma Spike"],
  'soldier-0-anby': ["Attack", "Shock", "Mortal Cleave", "Living Drive"],
  'soldier-11': ["Attack", "Burn", "Destructive Advance", "Finale Dance Shoes"],
  'soukaku': ["Support", "Freeze", "Murderous Obituary", "Finale Dance Shoes"],
  'starlight-billy-kid': ["Rupture", "Physical", "Bloodstained Miasma Feather", "Clouded Crystalline Substance"],
  'sunna': ["Support", "Physical", "Bloodstained Miasma Feather", "Clouded Crystalline Substance"],
  'trigger': ["Stun", "Shock", "Mortal Cleave", "Ferocious Grip"],
  'tsukishiro-yanagi': ["Anomaly", "Shock", "Destructive Advance", "Living Drive"],
  'ukinami-yuzuha': ["Support", "Physical", "Toxic Edge", "Sycophant's Refinement"],
  'velina-airgid': ["Anomaly", "Windbite", "Deep Erosion Circuit", "Timeworn Husk"],
  'vivian-banshee': ["Anomaly", "Ether", "Thunderous Dragon", "Sycophant's Refinement"],
  'von-lycaon': ["Stun", "Freeze", "Ethereal Pursuit", "Finale Dance Shoes"],
  'ye-shunguang': ["Attack", "Physical", "Spiked Corruption Core", "Clouded Crystalline Substance"],
  'yidhari-murphy': ["Rupture", "Freeze", "Corrupted Dreamsteel", "Crimson Miasma Spike"],
  'yixuan': ["Rupture", "Ether", "Miasmic Elytron", "Exuvia of Refinement"],
  'zhao': ["Defense", "Freeze", "Spiked Corruption Core", "Clouded Crystalline Substance"],
  'zhu-yuan': ["Attack", "Ether", "Ethereal Pursuit", "Living Drive"]
};

const SEAL_TOP = {
  Attack: "Pioneer's", Stun: 'Buster', Anomaly: 'Controller', Support: 'Ruler',
  Defense: 'Defender', Rupture: 'Arbiter', Armorer: 'Bladebearer',
};
const CHIP_TEST = {
  Shock: 'Current Test', Physical: 'Rigidity Test', Ether: 'Resonance Test', Burn: 'Heating Test',
  Freeze: 'Icing Test', Windbite: 'Gale Test', Lumiflux: 'Light Tuning Test',
};
const CHIP_ATTR = {
  Shock: 'Electric', Physical: 'Physical', Ether: 'Ether', Burn: 'Fire', Freeze: 'Ice', Windbite: 'Wind', Lumiflux: 'Lumiflux',
};

// Higher Dimensional Data → Expert Challenge enemy.
export const EXPERT = {
  'Murderous Obituary': 'Notorious Dullahan',
  'Imitation Core': 'Conqueror',
  'Mortal Cleave': 'Lumberjack',
  'Bloodstained Miasma Feather': 'Sacrifice - Covenant Guardian',
  'Ethereal Pursuit': 'Notorious Armored Hati',
  'Destructive Advance': 'Typhon Slugger',
  'Thunderous Dragon': 'Thracian',
  'Crimson Awe': 'Troublemaker - Wanted Enforcer',
  'Toxic Edge': 'Sacrifice - Heretic Jester',
  'Miasmic Elytron': 'Miasma Ravager - Avarus',
  'Deep Erosion Circuit': 'Airspace Sentinel',
  'Spiked Corruption Core': 'Miasma Walker - Scorpse',
  'Stealth Phantom': 'Doppelganger - Jane',
  'Steel Malice': 'Hans - Energized',
  'Corrupted Dreamsteel': 'Miasmic Komano Manato',
  'Falling Fist': 'Rampant Brute',
  // New in 3.4 (names from HoYoLAB's Agent Upgrade Guide); the enemy isn't named yet.
  'Tattered Dreamveil': 'new 3.4 enemy, not named yet',
};

// Core Skill drop → Notorious Hunt boss (weekly).
export const HUNT = {
  'Ferocious Grip': 'Newborn Dead End Butcher',
  "Sycophant's Refinement": 'Sacrifice - Bringer',
  'Scarlet Engine': 'Corrupted Overlord - Pompey',
  'Clouded Crystalline Substance': 'Ye Shiyuan the Thrall',
  'Living Drive': 'Unknown Corruption Complex',
  'Marrow-Draining Thorn': 'Sanguine Sweeper',
  'Exuvia of Refinement': 'Miasma Priest',
  'Timeworn Husk': 'Girtablullu',
  'Counterfeit Nucleus': 'Kusarikku',
  'Finale Dance Shoes': 'Twin Marionettes',
  'Crimson Miasma Spike': 'Wandering Hunter',
  // New in 3.4 (from HoYoLAB's Agent Upgrade Guide); the boss isn't named yet.
  'Doomsday Blade': 'new 3.4 boss, not named yet',
};

// Agents whose Core Skill drops are estimates until release.
// Upcoming Agents whose Core Skill drops come from beta screenshots (Kafka's
// Core Skill material cost shows Marrow-Draining Thorn and Toxic Edge).
export const ESTIMATED_MATS = new Set(['kafka']);

/** True when the Core Skill drops (Expert Challenge and Notorious Hunt) are known. */
export const AGENT_MATS_KNOWN = (id) => Boolean(AGENT_MATS[id]?.[2] && AGENT_MATS[id]?.[3]);

export const SKILL_COUNT = 5; // Basic, Dodge, Assist, Special and Chain Attack

/**
 * The full shopping list for one Agent, in three parts:
 * promotion (level 1 → 60), skills (each skill 1 → 12) and Core Skill (A–F).
 * Each item: { name, qty, source, kind }.
 */
export function materialsFor(id) {
  const m = AGENT_MATS[id];
  if (!m) return null;
  const [seal, chip, hdd, boss] = m;
  const drill = `Combat Simulation · ${seal} Drill`;
  const test = `Combat Simulation · ${CHIP_TEST[chip]}`;
  const denny = 'Commissions, Combat Simulation, Random Play';
  return {
    seal,
    chipAttr: CHIP_ATTR[chip],
    promotion: [
      { name: `Basic ${seal} Certification Seal`, qty: 4, source: drill, kind: 'seal' },
      { name: `Advanced ${seal} Certification Seal`, qty: 32, source: drill, kind: 'seal' },
      { name: `${SEAL_TOP[seal]} Certification Seal`, qty: 30, source: drill, kind: 'seal' },
      { name: 'Denny', qty: 800000, source: denny, kind: 'denny' },
    ],
    skill: [
      { name: `Basic ${chip} Chip`, qty: 5, source: test, kind: 'chip' },
      { name: `Advanced ${chip} Chip`, qty: 15, source: test, kind: 'chip' },
      { name: `Specialized ${chip} Chip`, qty: 50, source: test, kind: 'chip' },
      { name: 'Hamster Cage Pass', qty: 1, source: 'Events, New Eridu City Fund', kind: 'pass' },
      { name: 'Denny', qty: 500000, source: denny, kind: 'denny' },
    ],
    core: [
      hdd
        ? { name: `Higher Dimensional Data: ${hdd}`, qty: 60, source: `Expert Challenge · ${EXPERT[hdd]}`, kind: 'hdd', key: hdd }
        : { name: 'Higher Dimensional Data', qty: 60, source: 'Expert Challenge · not announced yet', kind: 'hdd', key: null },
      boss
        ? { name: boss, qty: 9, source: `Notorious Hunt · ${HUNT[boss]} (weekly)`, kind: 'boss', key: boss }
        : { name: 'Notorious Hunt drop', qty: 9, source: 'Notorious Hunt · not announced yet (weekly)', kind: 'boss', key: null },
      { name: 'Denny', qty: 405000, source: denny, kind: 'denny' },
    ],
  };
}

/** Other Agents who farm the same Expert Challenge or Notorious Hunt drop. */
export function sharedWith(id, index) {
  const mine = AGENT_MATS[id]?.[index];
  if (!mine) return [];
  return Object.keys(AGENT_MATS).filter((o) => o !== id && !ESTIMATED_MATS.has(o) && AGENT_MATS[o][index] === mine);
}

// ---- Step costs, for planning from one level to another (S-rank; totals match materialsFor) ----

// Promotions: [level reached before promoting, seal tier (0 Basic, 1 Advanced, 2 top), seals, Denny].
export const PROMO_STEPS = [
  [10, 0, 4, 24000],
  [20, 1, 12, 56000],
  [30, 1, 20, 120000],
  [40, 2, 10, 200000],
  [50, 2, 20, 400000],
];
// One skill, level n → n+1 (index n−1): [chip tier, chips, Denny, Hamster Cage Pass].
export const SKILL_STEPS = [
  [0, 2, 2000, 0], [0, 3, 3000, 0], [1, 2, 6000, 0], [1, 3, 9000, 0], [1, 4, 12000, 0], [1, 6, 18000, 0],
  [2, 5, 45000, 0], [2, 8, 67500, 0], [2, 10, 90000, 0], [2, 12, 112500, 0], [2, 15, 135000, 1],
];
// Core Skill, to A … F (index 0–5): [Higher Dimensional Data, Notorious Hunt drop, Denny].
export const CORE_STEPS = [
  [0, 0, 5000], [2, 0, 12000], [4, 0, 28000], [9, 2, 60000], [15, 3, 100000], [30, 4, 200000],
];

/**
 * What it takes from one point to another: { promotion, skill, core } item lists,
 * like materialsFor. plan = { level: [from, to] (1–60), skills: [[from, to], …]
 * (one pair per skill, levels 1–12), core: [from, to] (0 none … 6 F) }.
 */
export function planFor(id, plan) {
  const m = materialsFor(id);
  if (!m) return null;
  const pick = (list, kinds) => list.filter((x) => kinds.includes(x.kind));
  const seals = pick(m.promotion, ['seal']);
  const chips = pick(m.skill, ['chip']);
  const tally = new Map();
  const add = (bucket, base, qty) => {
    if (!qty) return;
    const key = `${bucket}:${base.name}`;
    const cur = tally.get(key) ?? { ...base, qty: 0, bucket };
    cur.qty += qty;
    tally.set(key, cur);
  };
  const denny = m.promotion.find((x) => x.kind === 'denny');
  const [lf, lt] = plan.level;
  for (const [at, tier, n, d] of PROMO_STEPS) {
    if (lf <= at && lt > at) {
      add('promotion', seals[tier], n);
      add('promotion', denny, d);
    }
  }
  const pass = m.skill.find((x) => x.kind === 'pass');
  for (const [sf, st] of plan.skills) {
    for (let lv = Math.max(1, sf); lv < Math.min(12, st); lv++) {
      const [tier, n, d, p] = SKILL_STEPS[lv - 1];
      add('skill', chips[tier], n);
      add('skill', pass, p);
      add('skill', denny, d);
    }
  }
  const [hdd, boss] = m.core;
  const [cf, ct] = plan.core;
  for (let c = Math.max(0, cf); c < Math.min(6, ct); c++) {
    const [h, b, d] = CORE_STEPS[c];
    add('core', hdd, h);
    add('core', boss, b);
    add('core', denny, d);
  }
  // Same order as the full lists (seals by tier, Denny last).
  const order = (list) => (x) => list.findIndex((y) => y.name === x.name);
  const of = (bucket) => {
    const ref = m[bucket];
    return [...tally.values()].filter((x) => x.bucket === bucket).sort((x, y) => order(ref)(x) - order(ref)(y));
  };
  return { ...m, promotion: of('promotion'), skill: of('skill'), core: of('core') };
}
