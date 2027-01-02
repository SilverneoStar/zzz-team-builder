// What each button does in numbers, for the damage sim. Sources: SOURCES.md.
//
// moves: [id, button, what it does, % of ATK at skill Lv. 12, kind, uses in the default combo, opts]
//   kit.by 'sheer': % of Sheer Force instead (ignores DEF). opts.by 'ap': % of Anomaly Proficiency.
//   neutral: another Attribute than the Agent's own, so their Attribute DMG doesn't raise it.
//   fixed: grows with no skill level. need: only from that Mindscape on. crit: always CRITs.
//   veil: uses the enemy's Stun DMG Multiplier even when it isn't Stunned (Ye Shunguang).
// kinds ANOM, ABLOOM and DIS scale with Anomaly Proficiency and never use CRIT Rate:
//   ANOM: the % of the whole Attribute Anomaly. abloom: [share of one instance at Lv. 12, per level],
//   inst: that one instance. DIS: share (% of a full Disorder), ap: [% of Anomaly Proficiency, per level].
// disorder: { base, per, max }: % at once, % for each second left on the Anomaly, and the most seconds.
//
// A part is { dmg, atk, atkFlat, critRate, critDmg, res, def, pen, ap, am, anomRate, anomDmg,
//   disorder, anomaly, sheer } for everything, or `on` { dmg, res, def, pen, sheer, extra: { move: % } }.
//   if: only when that move is in the combo. stun: only on Stunned enemies. make(stats): worked out from stats.
const B = 'basic';
const D = 'dodge';
const S = 'special';
const C = 'chain';
const U = 'ult';
const A = 'assist';
const X = 'other';
export const ANOM = 'anomaly';
export const ABLOOM = 'abloom';
export const DIS = 'disorder';

export const KIND_LABEL = {
  basic: 'Basic Attack',
  dodge: 'Dash and Dodge Counter',
  special: 'EX Special',
  chain: 'Chain Attack',
  ult: 'Ultimate',
  assist: 'Assist',
};

// Skill Lv. 12 to 14 and 16 (Mindscapes 3 and 5): every multiplier is base × (1 + (level − 1) / 11).
export const LEVEL_STEP = 1 / 22;

export const ENEMIES = {
  neutral: { label: 'No weakness or resistance', res: 0 },
  weak: { label: 'Weak to it', res: -20 },
  resist: { label: 'Resists it', res: 20 },
};

const all = (ids, v) => Object.fromEntries(ids.split(' ').map((id) => [id, v]));

export const MOVES = {
  kafka: {
    always: { ap: 90 },
    left: 8,
    disorder: { base: 450, per: 125, max: 13 },
    // Her Core Passive: Disorder on enemies that aren't Stunned counts as 135%, and at least that when they are.
    disorderStun: 135,
    signature: { ap: 90, dmg: 30, disorder: 20 },
    note: 'Two rounds of Hunter’s Overture, then Discordant Echo and her Ultimate, on an enemy that is already Shocked.',
    missing: 'Kafka’s Assist attacks and the bounces to other enemies aren’t in yet.',
    moves: [
      ['ba', 'Attack ×4', 'Torture: four Electric hits', 1445.9, B, 1],
      ['bs', 'Attack, 4th hit on an Anomaly', 'Adds a small Lightning Surge', 0, DIS, 1, { share: 1, ap: [230, 10] }],
      ['de', 'Special with Energy', 'Delirium: enters Hunter’s Overture', 206.1, S, 2],
      ['re', 'Then Attack', 'Recitative: a slash that costs 20 Energy and gives 15 points', 838.1, S, 4],
      ['rf', 'Attack, 3rd time in a row', 'The last Recitative hits harder', 1124, S, 2],
      ['rs', 'Each Recitative on an Anomaly', 'Lightning Surge', 0, DIS, 6, { share: 15, ap: [2000, 80] }],
      ['ar', 'Or Special', 'Aria: shots that build Shock faster', 476.8, S, 0],
      ['ec', 'Hold Attack at 90 points', 'Discordant Echo', 2147, B, 1],
      ['ep', 'Discordant Echo on an Anomaly', 'Polarity Disorder, and the Anomaly stays', 0, DIS, 1, { share: 25, ap: [2800, 115] }],
      ['ult', 'Ultimate', 'Requiem for Yesterday', 3990.5, U, 1],
      ['up', 'Ultimate on an Anomaly', 'Polarity Disorder, and the Anomaly stays', 0, DIS, 1, { share: 25, ap: [2800, 115] }],
      ['co', 'The enemy attacks under an Anomaly', 'Lightning Surge by itself, once every 10 seconds', 0, DIS, 2, { share: 3, ap: [460, 0] }],
      ['sh', 'Shock she applies', 'All of its damage over 13 seconds', 1625, ANOM, 1],
      ['di', 'A teammate’s Anomaly over her Shock', 'Disorder', 0, DIS, 1, { share: 100 }],
      ['ch', 'Chain Attack', 'Moonlight Concerto', 2139.8, C, 1],
      ['m4', 'Chain Attack’s heavy hit on a Stunned Anomaly', 'Lightning Surge, once per Stun', 0, DIS, 1, { share: 60, need: 4 }],
      ['dc', 'Attack after a Perfect Dodge', 'Dodge Counter', 650.7, D, 0],
      ['da', 'Attack while dashing', 'Dash Attack', 201.6, D, 0],
    ],
    mind: [
      { disorder: 25, on: { res: all('bs rs co m4', 15) } },
      { ap: 35, dmg: 25 },
      {},
      {},
      {},
      { on: { def: all('re rf rs', 30) } },
    ],
  },

  'severian-lowell': {
    always: { critDmg: 60, dmg: 25 },
    option: { label: 'Another Wind Agent in the squad', part: { dmg: 30 } },
    ability: { make: ({ critRate }) => ({ atkFlat: 8.5 * Math.min(100, critRate) }) },
    signature: { critRate: 20, atk: 10, res: 15 },
    note: 'A burst with three Azure Wind’s Shadowhunts, fed by his Chain Attack, Ultimate and dodges.',
    missing: 'Wind anomalies (Windswept, Vortex) aren’t counted.',
    moves: [
      ['az', 'Hold Attack at 100 Flow', 'Azure Wind’s Shadowhunt: nonstop slashes', 4056.1, B, 3],
      ['ba', 'Attack ×4', 'Swift Edge: builds 20 Flow', 1184.5, B, 1],
      ['rw', 'Attack just before you’re hit', 'Raging Whirlwind: dodges and hits by itself', 677, B, 3],
      ['ex', 'Special with Energy, held', 'Swiftwind Rupture: claws, then the cannon', 1950.9, S, 1],
      ['ch', 'Chain Attack', 'Coldblade Reap: gives 35 Flow', 1743.7, C, 1],
      ['ult', 'Ultimate', 'Annihilating Windstorm: gives 100 Flow', 5353.8, U, 1],
      ['co', 'Switch in with Windborne', 'Clear Out', 309.2, A, 1],
      ['dc', 'Attack after a Perfect Dodge', 'Dodge Counter', 613.8, D, 1],
      ['fu', 'Attack after a parry', 'Assist Follow-Up', 729.9, A, 0],
      ['qa', 'Quick Assist', 'Field Orders', 129.1, A, 0],
      ['sp', 'Special without Energy', 'Gale Rend', 117.8, S, 0],
      ['da', 'Attack while dashing', 'Dash Attack', 215.2, D, 0],
    ],
    mind: [{ res: 15 }, { pen: 20 }, {}, { atk: 10 }, {}, { on: { extra: { az: 350 } } }],
  },

  'phoenix-reffaella': {
    always: {
      ap: 85,
      anomDmg: 25,
      make: ({ am }) => ({ anomRate: 30 + 0.7 * (Math.min(255, Math.max(155, am)) - 155) }),
    },
    ability: { anomDmg: 15 },
    left: 5,
    inst: 50,
    disorder: { base: 450, per: 100, max: 10 },
    signature: { ap: 90, dmg: 40 },
    note: 'Two rounds of her EX Specials, two Purifying Flames and her Ultimate, on an enemy that already has an Anomaly.',
    missing: 'Vortexes and the CRITs she gives teammates’ Anomalies aren’t counted.',
    moves: [
      ['df', 'Special with Energy', 'Dazzling Flare: a fast spin', 915.2, S, 2],
      ['so', 'Special again with Energy', 'Solar Plunge: gives 1 Promotion stack', 1246.7, S, 2],
      ['bs', 'Special with a Promotion stack', 'Blazing Slash', 761.1, S, 2],
      ['pf', 'Hold Attack at 90 Pyreflame', 'Purifying Flame', 1095.1, B, 2],
      ['pa', 'Purifying Flame on an Anomaly', 'Abloom', 0, ABLOOM, 2, { abloom: [445, 20], anomDmg: 40 }],
      ['ult', 'Ultimate', 'Spends all her HP on an explosion', 3627.8, U, 1],
      ['ss', 'She comes back in', 'Cinderfire Soulhunt: ends Life Drain', 191.2, U, 1],
      ['sa', 'Cinderfire Soulhunt on an Anomaly', 'Abloom', 0, ABLOOM, 1, { abloom: [597, 27], anomDmg: 40 }],
      ['m4', 'The same finishing moves', 'One extra Abloom each', 0, ABLOOM, 3, { abloom: [600, 0], need: 4 }],
      ['ba', 'Attack ×4', 'Sever Life: builds Pyreflame', 1302.9, B, 1],
      ['me', 'Special, then Attack', 'Meltdown', 356.3, B, 0],
      ['bu', 'Burn she applies', 'All of its damage over 10 seconds', 1000, ANOM, 1],
      ['di', 'A teammate’s Anomaly over her Burn', 'Disorder', 0, DIS, 1, { share: 100 }],
      ['se', 'Any Anomaly damage, then wait', 'Searing Corrosion: a hit every 8 seconds', 50, S, 2, { fixed: true }],
      ['ch', 'Chain Attack', 'Last Stand', 1766, C, 1],
      ['dc', 'Attack after a Perfect Dodge', 'Dodge Counter', 593.2, D, 0],
      ['fu', 'Attack after a parry', 'Assist Follow-Up', 853.3, A, 0],
      ['qa', 'Quick Assist', 'First Aid', 191.1, A, 0],
      ['sp', 'Special without Energy', 'Fire Snatch', 91.8, S, 0],
      ['da', 'Attack while dashing', 'Dash Attack', 208.5, D, 0],
    ],
    mind: [
      { anomDmg: 25 },
      { dmg: 30, on: { extra: { bu: 200 } } },
      {},
      {},
      {},
      { res: 15, on: { def: all('pa sa m4', 40) } },
    ],
  },

  'sigrid-de-lazur': {
    always: { critRate: 66 },
    stun: { stunPlus: 20 },
    ability: { atkFlat: 840 },
    extras: [{ if: 'ch', on: { dmg: all('c1 c2 c3', 20) } }],
    signature: { critDmg: 64, res: 20 },
    note: 'Two full Converging Spear cycles around both EX Specials, a Chain Attack and her Ultimate.',
    missing: 'The +15% DMG against Contaminated enemies and the extra hit from spare spear uses (Mindscape 1) aren’t counted.',
    moves: [
      ['c1', 'Hold Attack, stage 1', 'Converging Spear', 716.9, B, 2],
      ['c2', 'Hold Attack, stage 2', 'Converging Spear', 1218.5, B, 2],
      ['c3', 'Hold Attack, stage 3', 'Converging Spear: the big one', 1629.7, B, 2],
      ['ba', 'Attack ×4', 'The 4th hit gives a spear use', 1087.7, B, 1],
      ['e1', 'Special with Energy', 'Scattered Jade', 877.7, S, 1],
      ['e2', 'Special with Energy, lunging', 'Shattered Jade', 2096.1, S, 1],
      ['ch', 'Chain Attack', 'Then Converging Spear +20% DMG for 50 seconds', 1887.5, C, 1],
      ['ult', 'Ultimate', 'Frozen Heavens', 4379.9, U, 1],
      ['dc', 'Attack after a Perfect Dodge', 'Dodge Counter', 486.2, D, 1],
      ['fu', 'Attack after a parry', 'Assist Follow-Up', 1030.8, A, 0],
      ['qa', 'Quick Assist', 'Iron Sentinel', 80.4, A, 0],
      ['sp', 'Special without Energy', 'Frostflower', 107.6, S, 0],
      ['da', 'Attack while dashing', 'Dash Attack, Physical', 238.9, D, 0, { neutral: true }],
    ],
    mind: [
      { atk: 25 },
      { on: { pen: all('c1 c2 c3 e1 e2 ch ult dc fu', 24) } },
      {},
      { dmg: 18 },
      {},
      { on: { extra: { c1: 80, c2: 90, c3: 100 } } },
    ],
  },

  'ye-shunguang': {
    always: { critRate: 30, dmg: 25 },
    signature: { res: 20, dmg: 25, critDmg: 25 },
    veilNote: true,
    note: 'One Enlightened Mind from her Ultimate and one from Illuminating Darkness. Change the counts to match yours.',
    missing: 'How much Sword Force you really have isn’t checked against the counts.',
    moves: [
      ['ult', 'Ultimate', 'Chasing Storms: enters Enlightened Mind with 6 Force', 3850, U, 1, { veil: true }],
      ['il', 'Hold Assist at 6 Force', 'Illuminating Darkness: enters Enlightened Mind', 800.8, A, 1],
      ['sm', 'Attack in Enlightened Mind, with Force', 'Sunderlight Maximum: spends 1 Force', 1209.8, B, 4, { veil: true }],
      ['sa', 'Attack, rising', 'Skyward Ascent', 182.3, B, 4, { veil: true }],
      ['su', 'Attack in the air ×2', 'Sunderlight', 555.5, B, 4, { veil: true }],
      ['an', 'Attack in the air, with 2 Force', 'Sunderlight Annihilation: a huge strike', 1783.3, B, 4, { veil: true }],
      ['so', 'Hold Special in Enlightened Mind', 'Soaring Light: burns Force', 2116.2, S, 2, { veil: true }],
      ['rd', 'Special with no Force left', 'Return to Dust: ends Enlightened Mind', 2322.7, S, 1, { veil: true }],
      ['cl', 'Ultimate with no Force left', 'Cleaving Heavens: ends Enlightened Mind', 6168.7, U, 1, { veil: true }],
      ['lt', 'Chain Attack in Enlightened Mind', 'Lure Thunder', 1817.2, C, 1, { veil: true }],
      ['ch', 'Chain Attack', 'Smite the Wicked', 1743.9, C, 0],
      ['ga', 'Special with Energy', 'Gale Suppression: gives 1 Force', 2357.6, S, 1],
      ['ba', 'Attack ×4', 'Swiftedge', 1634.5, B, 1],
      ['dc', 'Attack after a Perfect Dodge', 'Dodge Counter', 692.8, D, 0],
      ['fu', 'Attack after a parry', 'Assist Follow-Up', 828.4, A, 0],
      ['da', 'Attack while dashing', 'Dash Attack', 210.6, D, 0],
    ],
    mind: [
      { dmg: 10, def: 20 },
      { on: { def: all('so cl', 40) } },
      {},
      {},
      {},
      { on: { extra: { rd: 1500, cl: 1500 } } },
    ],
  },

  yixuan: {
    by: 'sheer',
    always: { on: { dmg: all('aa qe e1 e2 e3 cs as fu ch ult et', 60) } },
    ability: { critDmg: 40 },
    stun: { needs: 'ability', on: { dmg: all('cs as', 30) } },
    signature: { critRate: 20, dmg: 16, on: { sheer: all('e1 e2 e3 cs as ult et', 20) } },
    note: 'Both Ultimates, the full EX Special chain and Cloud-Shaper.',
    missing: 'Her Additional Ability’s +40% CRIT DMG after an Ultimate is counted on everything.',
    moves: [
      ['ult', 'Ultimate', 'Qingming Skyshade', 3706.9, U, 1],
      ['et', 'Ultimate at 120 Technique Points', 'Endless Talisman Suppression', 2932.5, U, 1],
      ['cs', 'Hold Special', 'Cloud-Shaper, the full 2 seconds', 1343.9, S, 2],
      ['as', 'Cloud-Shaper ends', 'Ashen Ink Becomes Shadows: an imploding orb', 468.6, S, 2],
      ['e1', 'Special, fully charged', 'Ink Manifestation with its Talisman Attack', 899.8, S, 2],
      ['e2', 'Then press again', 'Celestial Cloud Blitz - Break', 741.3, S, 2],
      ['e3', 'And again, 20 Adrenaline', 'Qingming Eruption - Break', 853.2, S, 2],
      ['aa', 'Hold Attack with an Auric Ink Point', 'Auric Array: gives Adrenaline', 611, B, 2],
      ['qe', 'Auric Array ends', 'Qingming Eruption', 221.7, B, 2],
      ['ba', 'Attack ×5', 'Cirrus Strike', 837.1, B, 1],
      ['iv', 'Hold Attack', 'Ink-Veil Cloud Coalescence', 470.1, B, 0],
      ['ch', 'Chain Attack', 'Auric Ink Rush', 1066.6, C, 1],
      ['li', 'Switch out with a Perfect Assist', 'A lightning strike', 225, X, 0, { fixed: true }],
      ['m1', 'Any squad hit', 'A lightning strike, once every 6 seconds', 50, X, 5, { fixed: true, need: 1 }],
      ['m2', 'Spend Condensed Ink', 'A follow-up at its strongest', 1200, S, 1, { fixed: true, need: 2 }],
      ['dc', 'Attack after a Perfect Dodge', 'Dodge Counter', 439.6, D, 0],
      ['fu', 'Attack after a parry', 'Assist Follow-Up', 594, A, 0],
      ['qa', 'Quick Assist', 'Cloudstream Shadow', 202.4, A, 0],
      ['da', 'Attack while dashing', 'Dash Attack', 100.5, D, 0],
    ],
    mind: [
      { critRate: 10 },
      { on: { res: all('ult et e1 e2 e3 cs as m2', 15) } },
      {},
      { on: { dmg: all('cs as', 60) } },
      {},
      { sheer: 20 },
    ],
  },

  'hoshimi-miyabi': {
    ability: { on: { dmg: all('s1 s2 s3', 60), res: all('s1 s2 s3', 30) } },
    extras: [{ if: 'ult', on: { dmg: all('s1 s2 s3', 30) } }],
    left: 10,
    disorder: { base: 600, per: 75, max: 20 },
    signature: { critDmg: 50, dmg: 40 },
    note: 'Three full draws (6 Fallen Frost each), both EX Specials and her Ultimate, with Frostburn and a Disorder.',
    missing: 'Her draws count as coming after a Disorder (30% Ice RES ignored) and, with her Ultimate in the combo, within its 12 seconds of +30% Ice DMG.',
    moves: [
      ['s3', 'Hold Attack, 6 Fallen Frost', 'Shimotsuki, level 3 draw', 4282.8, B, 3],
      ['s2', 'Hold Attack, 4 Fallen Frost', 'Shimotsuki, level 2 draw', 1717.2, B, 0],
      ['s1', 'Hold Attack, 2 Fallen Frost', 'Shimotsuki, level 1 draw', 910.1, B, 0],
      ['e1', 'Special with Energy', 'Hisetsu: gives 2 Fallen Frost', 788.3, S, 2],
      ['e2', 'Special again with Energy', 'A heavier Hisetsu: 2 more', 967.2, S, 2],
      ['ult', 'Ultimate', 'Lingering Snow: gives 3 Fallen Frost', 4776.1, U, 1],
      ['fb', 'Frostbite on an Icefire target', 'Frostburn - Break', 1500, X, 1, { fixed: true }],
      ['fz', 'Frostbite she applies', 'Shatter', 500, ANOM, 1],
      ['di', 'Another Anomaly over her Frostbite', 'Disorder', 0, DIS, 1, { share: 100 }],
      ['k1', 'Attack, hits 1 and 2', 'Kazahana, Physical', 113.7, B, 1, { neutral: true }],
      ['k2', 'Attack, hits 3 to 5', 'Kazahana, Frost', 578.7, B, 1],
      ['ch', 'Chain Attack', 'Spring’s Call', 1258.3, C, 1],
      ['dc', 'Attack after a Perfect Dodge', 'Dodge Counter', 492.3, D, 0],
      ['fu', 'Attack after a parry', 'Assist Follow-Up', 676.6, A, 0],
      ['qa', 'Quick Assist', 'Dancing Petals', 209, A, 0],
      ['sp', 'Special without Energy', 'Miyuki', 72.1, S, 0],
      ['da', 'Attack while dashing', 'Dash Attack, Physical', 52.2, D, 0, { neutral: true }],
    ],
    mind: [
      { on: { def: all('s1 s2 s3', 36) } },
      { critRate: 15, on: { dmg: all('k1 k2 dc', 30) } },
      {},
      { on: { dmg: { fb: 30 } } },
      {},
      { on: { dmg: all('s1 s2 s3', 30) } },
    ],
  },

  'alice-thymefield': {
    ability: { make: ({ am }) => ({ ap: 1.6 * Math.max(0, am - 140) }) },
    left: 5,
    // 450% + 7.5% a second, plus her Core Passive's 18% a second.
    disorder: { base: 450, per: 25.5, max: 10 },
    signature: { am: 60, dmg: 40 },
    note: 'Three full Starshine Waltzes with their Polarized Assaults, two EX Specials and her Ultimate.',
    missing: 'Polarized Assaults that set off Disorder by themselves count only through the Disorder row.',
    moves: [
      ['s3', 'Hold Attack, 3 bars', 'Starshine Waltz, fully charged', 1931.5, B, 3],
      ['pa', 'Its Finishing Move', 'Polarized Assault', 713, ANOM, 3],
      ['as', 'Physical Anomaly fills up', 'Assault', 713, ANOM, 1],
      ['ti', 'Each tick under a Physical Anomaly', '2.5% of the Assault again, every 0.95 seconds', 17.825, ANOM, 20],
      ['di', 'Another Anomaly over her Assault', 'Disorder, raised by her Core Passive', 0, DIS, 1, { share: 100 }],
      ['ex', 'Special with Energy', 'Southern Cross: backstep, slash and thrust', 1064.4, S, 2],
      ['en', 'Forward and Special with Energy', 'Northern Cross: a piercing thrust', 920.9, S, 0],
      ['ult', 'Ultimate', 'Starfall Finale: gives 200 Blade Etiquette', 4524.7, U, 1],
      ['up', 'Ultimate’s Finishing Move', 'Polarized Assault', 713, ANOM, 1, { need: 2 }],
      ['m6', 'Squad hits in the Victory State', 'A follow-up that always CRITs', 3300, X, 6, { by: 'ap', fixed: true, crit: true, need: 6 }],
      ['ba', 'Attack ×5', 'Celestial Overture', 905.7, B, 1],
      ['be', 'Its 5th hit after an Assault', 'The extra damage of the enhanced hit', 176, B, 1],
      ['s2', 'Hold Attack, 2 bars', 'Starshine Waltz', 609.1, B, 0],
      ['s1', 'Hold Attack, 1 bar', 'Starshine Waltz', 378.1, B, 0],
      ['ch', 'Chain Attack', 'Starfall Intermission', 1332.9, C, 1],
      ['dc', 'Attack after a Perfect Dodge', 'Dodge Counter', 568.9, D, 0],
      ['fu', 'Attack after a parry', 'Assist Follow-Up', 666, A, 0],
      ['qa', 'Quick Assist', 'Intertwined Stab', 327.2, A, 0],
      ['sp', 'Special without Energy', 'Piercing Dawn', 125.1, S, 0],
      ['da', 'Attack while dashing', 'Dash Attack', 151.2, D, 0],
    ],
    mind: [{ def: 20 }, { anomaly: 15, disorder: 15 }, {}, { res: 10 }, {}, {}],
  },
};
