// What each 4-piece adds in combat, for the Build tab's set comparison: the
// stat buffs at full stacks, read from the set text in data/driveDiscs.js.
// `when(ctx)` says whether the Agent can turn it on (ctx: { attr, specialty,
// screen }), `why` is shown when it can't. `squad` marks buffs for the whole
// squad, `part` buffs that only cover some hits (counted at half), `for` the
// Agent type a squad buff helps (e.g. Sharp DMG: Armorer).
//
// Stats: 'ATK%', 'CRIT Rate', 'CRIT DMG', 'DMG%', 'Anomaly Proficiency', 'Daze%',
// 'PEN Ratio' (ignored DEF).
const is = (...attrs) => (c) => attrs.includes(c.attr);
const spec = (...s) => (c) => s.includes(c.specialty);

export const SET_COMBAT = {
  'astral-voice': [{ stat: 'DMG%', value: 24, squad: true, part: true, note: 'Quick Assist entries' }],
  'branch-and-blade-song': [
    { stat: 'CRIT DMG', value: 30, when: (c) => (c.screen?.['Anomaly Mastery'] ?? 0) >= 115, why: 'needs 115 Anomaly Mastery', note: 'at 115+ Anomaly Mastery' },
    { stat: 'CRIT Rate', value: 12, when: is('ice'), why: 'needs Freeze or Shatter', note: 'after Freeze or Shatter' },
  ],
  'bunny-in-wonderland': [{ stat: 'DMG%', value: 18, squad: true, when: spec('defense'), why: 'Defense Agents only', note: 'squad, Defense only' }],
  'chaos-jazz': [{ stat: 'DMG%', value: 15, when: is('fire', 'electric'), why: 'Fire or Electric only' }],
  'chaotic-metal': [
    { stat: 'CRIT DMG', value: 20 },
    { stat: 'CRIT DMG', value: 33, when: is('ether'), why: 'needs Corruption (Ether)', note: 'with Corruption, 6 stacks' },
  ],
  'crimson-wing-nocturne': [
    { stat: 'CRIT DMG', value: 30 },
    { stat: 'Daze%', value: 5 },
    { stat: 'DMG%', value: 8, squad: true, for: 'armorer', when: (c) => c.specialty === 'stun' && (c.screen?.['CRIT Rate'] ?? 0) >= 50, why: 'Stun Agents at 50%+ CRIT Rate', note: 'Sharp DMG, so Armorer hits' },
  ],
  'dawns-bloom': [
    { stat: 'DMG%', value: 20, part: true, note: 'Basic Attacks' },
    { stat: 'DMG%', value: 20, part: true, when: spec('attack'), why: 'Attack Agents only', note: 'Basic Attacks, after an EX Special or Ultimate' },
  ],
  'fanged-metal': [{ stat: 'DMG%', value: 35, when: is('physical'), why: 'needs Assault (Physical)', note: 'after Assault' }],
  'feathered-fate': [
    { stat: 'Anomaly Proficiency', value: 50 },
    { stat: 'DMG%', value: 15, when: is('lumiflux'), why: 'Lumiflux only', note: 'Anomaly DMG' },
  ],
  'freedom-blues': [],
  'hormone-punk': [{ stat: 'ATK%', value: 25, note: 'for 10s on entering' }],
  'inferno-metal': [{ stat: 'CRIT Rate', value: 28, when: is('fire'), why: 'needs Burning (Fire)', note: 'on Burning enemies' }],
  'king-of-the-summit': [
    { stat: 'CRIT DMG', value: 15, squad: true, when: spec('stun'), why: 'Stun Agents only' },
    { stat: 'CRIT DMG', value: 15, squad: true, when: (c) => c.specialty === 'stun' && (c.screen?.['CRIT Rate'] ?? 0) >= 50, why: 'needs 50% CRIT Rate', note: 'at 50%+ CRIT Rate' },
  ],
  'moonlight-lullaby': [{ stat: 'DMG%', value: 18, squad: true, when: spec('support'), why: 'Support Agents only' }],
  'notes-from-the-chained': [
    { stat: 'Anomaly Proficiency', value: 48, when: is('ice'), why: 'needs Abloom', note: 'after Abloom' },
    { stat: 'DMG%', value: 16, when: is('ice'), why: 'needs Freeze', note: 'Anomaly DMG after Freeze' },
  ],
  'phaethons-melody': [
    { stat: 'Anomaly Proficiency', value: 45, note: 'after any EX Special' },
    { stat: 'DMG%', value: 25, when: is('ether'), why: 'Ether only', note: 'when a teammate uses an EX Special' },
  ],
  'polar-metal': [
    { stat: 'DMG%', value: 20, part: true, note: 'Basic and Dash Attacks' },
    { stat: 'DMG%', value: 20, part: true, when: is('ice'), why: 'needs Freeze or Shatter', note: 'after Freeze or Shatter' },
  ],
  'proto-punk': [{ stat: 'DMG%', value: 15, squad: true, note: 'after a Defensive or Evasive Assist' }],
  'puffer-electro': [
    { stat: 'DMG%', value: 20, part: true, note: 'Ultimates' },
    { stat: 'ATK%', value: 15, note: 'after an Ultimate' },
  ],
  'rank-stele': [
    { stat: 'CRIT Rate', value: 12 },
    { stat: 'PEN Ratio', value: 16, when: is('fire'), why: 'Fire Sharp DMG only', note: 'DEF ignored on Fire Sharp DMG' },
  ],
  'shadow-harmony': [
    { stat: 'ATK%', value: 12, note: '3 stacks from Aftershocks or Dash Attacks' },
    { stat: 'CRIT Rate', value: 12, note: '3 stacks' },
  ],
  'shining-aria': [
    { stat: 'Anomaly Proficiency', value: 36, note: 'after a Basic Attack' },
    { stat: 'DMG%', value: 25, note: 'while an enemy is Stunned' },
  ],
  'shockstar-disco': [{ stat: 'Daze%', value: 20, part: true, note: 'Basic, Dash and Dodge Counters' }],
  'soul-rock': [],
  'swing-jazz': [{ stat: 'DMG%', value: 15, squad: true, note: 'after a Chain Attack or Ultimate' }],
  'the-sky-ablaze': [
    { stat: 'CRIT DMG', value: 30, when: is('ether'), why: 'Ether only' },
    { stat: 'ATK%', value: 10, note: 'after an EX Special or Ultimate' },
  ],
  'thorned-rose': [
    { stat: 'DMG%', value: 15 },
    { stat: 'CRIT Rate', value: 8, when: (c) => (c.screen?.DEF ?? 0) >= 1000, why: 'needs 1,000 DEF', note: 'at 1,000+ DEF' },
    { stat: 'CRIT Rate', value: 8, when: (c) => (c.screen?.DEF ?? 0) >= 1800, why: 'needs 1,800 DEF', note: 'at 1,800+ DEF' },
  ],
  'thunder-metal': [{ stat: 'ATK%', value: 28, when: is('electric'), why: 'needs Shock (Electric)', note: 'while an enemy is Shocked' }],
  'white-water-ballad': [
    { stat: 'CRIT Rate', value: 10, note: 'in an Ether Veil' },
    { stat: 'CRIT Rate', value: 10, when: spec('attack'), why: 'Attack Agents only', note: 'after making an Ether Veil' },
    { stat: 'ATK%', value: 10, when: spec('attack'), why: 'Attack Agents only', note: 'after making an Ether Veil' },
  ],
  'woodpecker-electro': [{ stat: 'ATK%', value: 18, note: 'from crits, 2 of 3 buffs up' }],
  'wuthering-salon': [
    { stat: 'Anomaly Proficiency', value: 50, note: '2 EX Specials' },
    { stat: 'DMG%', value: 18, when: is('wind'), why: 'needs Windswept (Wind)', note: 'after Windswept' },
  ],
  'yunkui-tales': [
    { stat: 'CRIT Rate', value: 12, note: '3 stacks from EX, Chain or Ultimate' },
    { stat: 'DMG%', value: 10, when: spec('rupture'), why: 'Rupture only', note: 'Sheer DMG at 3 stacks' },
  ],
};
