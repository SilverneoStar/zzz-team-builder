// Buffs an Agent gives squadmates that only pay off for certain kinds of
// damage, used by the synergy score (lib/synergy.js). Each entry: the Agent
// who gives it, what kind of damage it boosts, a short line for the breakdown,
// and which squadmates it helps.
//
// `to` picks the squadmates who benefit:
//   specialties  their specialty is one of these
//   attributes   their (base) attribute is one of these
//   notRupture   Rupture Agents excluded: their Sheer DMG already ignores DEF,
//                so PEN and DEF-ignore buffs do nothing for them
//   others       the giver doesn't count as their own beneficiary
//   aftershock   only squadmates who deal Aftershock DMG (data/kitLinks.js)
// `beta` marks buffs from beta kits (hidden with beta info).
//
// Compiled from the Agents' skill summaries in data/skills/; see NOTICE.md.

const DEALERS = ['attack', 'anomaly', 'armorer'];

export const TEAM_BUFFS = [
  // PEN Ratio and DEF ignore: everyone but Rupture Agents.
  { agent: 'alexandrina-sebastiane', kind: 'pen', text: 'raises the squad’s PEN Ratio', to: { specialties: DEALERS, notRupture: true } },
  { agent: 'burnice-white', kind: 'pen', text: 'Thermal Penetration adds squad PEN Ratio', to: { specialties: DEALERS, notRupture: true, others: true } },
  { agent: 'cissia', kind: 'pen', text: 'makes the squad’s Electric DMG ignore DEF', to: { specialties: DEALERS, attributes: ['electric'], notRupture: true, others: true } },
  { agent: 'jane-doe', kind: 'pen', text: 'squad Assaults on Gnawed enemies ignore DEF', to: { specialties: ['anomaly'], attributes: ['physical'], others: true } },
  { agent: 'remielle-dan', kind: 'pen', text: 'Anomaly DMG ignores DEF on Prismatic enemies', to: { specialties: ['anomaly'], others: true } },
  { agent: 'promeia', kind: 'pen', text: 'squad Abloom ignores DEF', to: { specialties: ['anomaly'], others: true } },

  // Sheer DMG and Sheer Force: Rupture Agents.
  { agent: 'lucia-elowen', kind: 'sheer', text: 'Darkbreaker gives Sheer Force and Sheer DMG', to: { specialties: ['rupture'] } },
  { agent: 'pan-yinhu', kind: 'sheer', text: 'Meridian Flow gives the next Agent Sheer Force', to: { specialties: ['rupture'] } },
  { agent: 'dialyn', kind: 'sheer', text: 'Rock, Scissors and Paper! adds DMG from a Rupture or Attack Agent', to: { specialties: ['rupture', 'attack'] } },

  // Sharp DMG and Laceration: Armorer Agents.
  { agent: 'claret-flint', kind: 'sharp', text: 'Remnant Edge: Armorer Agents get Laceration DMG on any Maim', to: { specialties: ['armorer'], others: true } },
  { agent: 'roxy-ifrita-pryce', kind: 'sharp', text: 'raises Armorer Agents’ Laceration DMG', to: { specialties: ['armorer'] } },
  { agent: 'sunbringer', kind: 'sharp', text: 'All Wishes United: Armorer Agents’ Laceration DMG +25%', to: { specialties: ['armorer'], others: true } },
  { agent: 'robin-hsr', kind: 'sharp', text: 'raises teammates’ DEF and restores extra Sharpness for Armorers; her signature adds squad Laceration DMG', to: { specialties: ['armorer'] } },

  // Chain Attacks and Ultimates.
  // `potential`: her Potential widens who it reaches, like her Additional Ability (data/potentials.js).
  // Tiger's Roar (her Core Passive) buffs the whole squad, Armorers included; only the
  // Decibels from her Additional Ability need an Attack or Rupture squadmate.
  { agent: 'ju-fufu', kind: 'chain', text: 'Tiger’s Roar: squad CRIT DMG, Chain and Ultimate DMG', to: { specialties: DEALERS.concat('rupture'), others: true } },

  // Aftershock teams. Soldier 0 – Anby's own Aftershock buff is the Aftershock
  // kit link, so it isn't counted again here.
  { agent: 'orphie-magnusson-and-magus', kind: 'aftershock', text: 'Forged in Flames: Aftershocks ignore 25% DEF', to: { specialties: DEALERS, aftershock: true, others: true } },

  // CRIT DMG for the squad.
  { agent: 'cissia', kind: 'crit', text: 'Festering Venom: squad CRIT DMG +40%', to: { specialties: DEALERS.concat('rupture'), others: true } },

  { agent: 'cecilia', kind: 'crit', text: 'Brigade Buff: squad CRIT DMG +30%', to: { specialties: DEALERS.concat('rupture'), others: true }, beta: true },

  // Buffs shared between two Agents.
  { agent: 'seed', kind: 'duo', text: 'Vanguard: she and an Attack squadmate trade ATK, CRIT DMG and DMG buffs', to: { specialties: ['attack'], others: true } },

  // Bigger or longer Stun windows: help damage dealers who burst during Stun
  // (Soldier 11 deals more DMG to Stunned enemies, for one).
  { agent: 'norma-hollowell', kind: 'stun', text: 'Tech Divide: higher Stun DMG Multiplier and longer Stuns', to: { specialties: DEALERS.concat('rupture'), others: true } },
  { agent: 'trigger', kind: 'stun', text: 'her Aftershocks raise the Stun DMG Multiplier', to: { specialties: DEALERS.concat('rupture'), others: true } },
  { agent: 'sunna', kind: 'stun', text: 'Delusion Reprise raises the Stun DMG Multiplier by 30%', to: { specialties: DEALERS.concat('rupture'), others: true } },
  { agent: 'cecilia', kind: 'stun', text: 'her EX Specials raise the Stun DMG Multiplier by 25%', to: { specialties: DEALERS.concat('rupture'), others: true }, beta: true },

  // Anomaly teams.
  { agent: 'phoenix-reffaella', kind: 'anomaly', text: 'lets the squad’s Anomaly and Abloom DMG crit (not Disorder)', to: { specialties: ['anomaly'], others: true } },
  { agent: 'velina-airgid', kind: 'anomaly', text: 'Vortex and Abloom add Wind Anomaly DMG and lower Anomaly Buildup RES', to: { specialties: ['anomaly'], others: true } },
  { agent: 'remielle-dan', kind: 'anomaly', text: 'stronger with every Anomaly Agent in the squad', to: { specialties: ['anomaly'], others: true } },
  { agent: 'kafka', kind: 'anomaly', text: 'the squad’s Disorder DMG gets +40% Stun DMG Multiplier on enemies that aren’t Stunned', to: { specialties: ['anomaly'], others: true } },

  // Lower enemy RES to an attribute (or its Anomaly Buildup RES).
  { agent: 'von-lycaon', kind: 'res', text: 'lowers enemy Ice RES by 25%', to: { specialties: DEALERS.concat('rupture'), attributes: ['ice'], others: true } },
  { agent: 'lighter', kind: 'res', text: 'lowers enemy Fire and Ice RES by 15%', to: { specialties: DEALERS.concat('rupture'), attributes: ['fire', 'ice'], others: true } },
  { agent: 'seth-lowell', kind: 'res', text: 'lowers enemy Anomaly Buildup RES to every attribute', to: { specialties: ['anomaly'], others: true } },

  // Attribute DMG for certain elements.
  { agent: 'lighter', kind: 'element', text: 'Elation raises Fire and Ice DMG (refreshed by Chain Attacks)', to: { specialties: DEALERS.concat('rupture'), attributes: ['fire', 'ice'] } },
  { agent: 'soukaku', kind: 'element', text: 'Fly the Flag raises the squad’s Ice DMG', to: { specialties: DEALERS.concat('rupture'), attributes: ['ice'], others: true } },

  // General squad buffs: help any damage dealer. The last field is the kind of
  // boost (atk: ATK, dmg: DMG%, def: enemy DEF down, taken: enemy takes more
  // DMG). Buffs of the same kind overlap, so the score counts one per kind.
  ...[
    ['astra-yao', 'raises squad DMG, CRIT DMG and ATK on swaps', 'dmg'],
    ['ukinami-yuzuha', 'Tanuki Wish: squad ATK and DMG', 'atk'],
    ['nicole-demara', 'lowers enemy DEF and raises Ether DMG', 'def'],
    ['dialyn', 'Overwhelmingly Positive: squad DMG +40%', 'dmg'],
    ['norma-hollowell', 'En-Nah Barrage: squad DMG +20%', 'dmg'],
    ['nangong-yu', 'squad DMG and an Ether Veil with ATK', 'dmg'],
    ['piper-wheel', 'squad DMG +18% at 20 Power', 'dmg'],
    ['zhao', 'squad DMG inside an Ether Veil', 'dmg'],
    ['lucia-elowen', 'Dreamer’s Nursery Rhyme: squad DMG', 'dmg'],
    ['caesar-king', 'enemies take more DMG from the squad', 'taken'],
    ['sunna', 'Ether Veil with squad ATK', 'atk'],
    ['aria', 'Ether Veil with squad ATK', 'atk'],
    ['luciana-de-montefio', 'Cheer On!: squad ATK', 'atk'],
    ['orphie-magnusson-and-magus', 'Zeroed In: squad ATK', 'atk'],
    ['remielle-dan', 'squad ATK with Anomaly Agents', 'atk'],
  ].map(([agent, text, bucket]) => ({ agent, kind: 'general', bucket, text, to: { specialties: DEALERS.concat('rupture'), others: true } })),
  { agent: 'cecilia', kind: 'general', bucket: 'atk', text: 'squad ATK +250, up to +1,150 at 100% initial CRIT Rate', to: { specialties: DEALERS.concat('rupture'), others: true }, beta: true },
];

// Drive Disc 4-pieces whose squad buff only pays off for certain damage, used
// in the Team buffs part like the Agent buffs above. `wearer` says who must
// wear it for the buff to work, `to` works as above.
export const DISC_TEAM_BUFFS = [
  {
    set: 'crimson-wing-nocturne',
    wearer: 'stun',
    text: '4-piece Bloodwing Nocturne: squad Sharp DMG +8% after EX and Chain Attacks',
    to: { specialties: ['armorer'] },
  },
];

// Gear that buffs the whole squad: 4-piece Drive Disc sets and W-Engine
// passives. `when` says who must wear it for the squad buff to work (a
// W-Engine's passive also needs a matching specialty, checked in synergy.js).
// Same-name effects don't stack, so each counts once per squad. Optional
// `squad` says who else must be in the squad for the buff to pay off.
const any = () => true;
const isAttr = (...attrs) => (a, base) => attrs.includes(base(a.attribute));
const isSpec = (spec) => (a) => a.specialty === spec;

export const GEAR_BUFFS = {
  discs: {
    'king-of-the-summit': { text: 'squad CRIT DMG on EX and Chain Attacks', when: isSpec('stun') },
    'moonlight-lullaby': { text: 'squad DMG +18% on EX and Ultimates', when: isSpec('support') },
    'bunny-in-wonderland': { text: 'squad DMG on EX and Defensive or Evasive Assists', when: isSpec('defense') },
    'astral-voice': { text: 'Astral: DMG for whoever comes in by Quick Assist', when: any },
    'swing-jazz': { text: 'squad DMG +15% after Chain Attacks and Ultimates', when: any },
    'proto-punk': { text: 'squad DMG +15% after Defensive or Evasive Assists', when: any },
    // Stun wearer only, and the Sharp DMG only matters with an Armorer in the squad.
    'crimson-wing-nocturne': {
      text: 'squad Sharp DMG +8% after EX and Chain Attacks, for the Armorers',
      when: isSpec('stun'),
      squad: (sq) => sq.some((m) => m.specialty === 'armorer'),
      squadMiss: 'has no Armorer to use its Sharp DMG',
    },
  },
  wEngines: {
    'reverb-mark-i': { text: 'squad Impact on EX', when: any },
    'reverb-mark-ii': { text: 'squad Anomaly Mastery and Proficiency', when: any },
    'reverb-mark-iii': { text: 'squad ATK after Chain Attacks and Ultimates', when: any },
    'bashful-demon': { text: 'squad ATK on EX', when: any },
    'kaboom-the-cannon': { text: 'squad ATK when anyone hits', when: any },
    'tusks-of-fury': { text: 'squad DMG and Daze on Interrupts and Perfect Dodges', when: any },
    'ice-jade-teapot': { text: 'squad DMG +20% at 15 Tea-riffic stacks', when: any },
    'elegant-vanity': { text: 'squad DMG +10% when spending Energy', when: any },
    'half-sugar-bunny': { text: 'squad ATK, Max HP and CRIT DMG with Ether Veils', when: any },
    'roaring-fur-nace': { text: 'squad DMG on Fire Chain Attacks and Ultimates', when: isAttr('fire') },
    'metanukimorphosis': { text: 'squad Anomaly Proficiency on Aftershocks', when: any },
    'dreamlit-hearth': { text: 'squad DMG and Max HP with Ether Veils', when: any },
    'yesterday-calls': { text: 'squad CRIT DMG +30% from Physical EX hits', when: isAttr('physical') },
    'thoughtbop': { text: 'squad DMG and ATK from Physical EX', when: isAttr('physical') },
    'neon-fantasies': { text: 'squad DMG from Ether EX and Basic Attacks', when: isAttr('ether') },
    'joyau-dore': { text: 'squad Anomaly Proficiency from Wind EX', when: isAttr('wind') },
    'chief-sidekick': { text: 'squad DMG from Fire EX', when: isAttr('fire') },
    'ode-of-resurrected-wings': { text: 'squad DMG +30% on Refringe', when: any },
    'crimson-moon-casket': { text: 'squad DMG +20% from Wind EX', when: isAttr('wind') },
    'blazing-laurel': { text: 'CRIT DMG of the squad’s Ice and Fire hits', when: any },
    'robin-hsr-signature': { text: 'squad Laceration DMG on shields, DMG on Aftershocks', when: any },
  },
};
