// Each Agent's role and, where the guide gives them, the in-combat stat
// targets to build towards.
// From the community ZZZ Agent Build Guide (Google Sheets), see NOTICE.md.
// `version` is the game version that guide entry was last updated for.
export const GUIDE_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vTj2PaPq6Py_1B5fsOPj_Moc-tN_7mut7fICczI6lz1njyEIAInTnfB7lAraX4pYCRGNbaHGlIbFZ90/pubhtml';

export const STAT_TARGETS = {
  'starlight-billy-kid': {
    version: '3.2',
    role: 'On-Field DPS',
    targets: ['HP 17,000–20,000+ with an HP main-stat W-Engine, 15,000–17,000+ otherwise', 'CRIT Rate 64–88%', 'CRIT DMG 130%+'],
    goals: [
      { stat: 'CRIT Rate', value: 67.4, pct: true, hint: 'HoYoLAB Agent Upgrade Guide', combat: { value: 99, from: '+20% from his signature W-Engine, +12% from Yunkui Tales 4-pc' } },
      { stat: 'CRIT DMG', value: 142.8, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'HP', value: 19530, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'sunna': {
    version: '2.7',
    role: 'Support · Ether Veil Enabler',
    targets: ['ATK 3,300–3,500 (maximizes her teamwide ATK buffs)'],
    goals: [
      { stat: 'ATK', value: 3500, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Energy Regen', value: 2.6, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'ye-shunguang': {
    version: '2.6',
    role: 'On-Field DPS',
    targets: ['ATK 3,200–3,400+ with an ATK main-stat W-Engine, 2,700–3,000+ otherwise', 'CRIT Rate 50%', 'CRIT DMG 160–200%+'],
    goals: [
      { stat: 'CRIT Rate', value: 50.6, pct: true, hint: 'HoYoLAB Agent Upgrade Guide', combat: { value: 101, from: '+30% from her Core Passive, +20% from White Water Ballad 4-pc' } },
      { stat: 'CRIT DMG', value: 238.8, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2711, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'dialyn': {
    version: '2.6',
    role: 'Burst Stunner',
    targets: ['CRIT Rate 80–100% without the signature W-Engine, 100% with it (100% maximizes the Impact% self-buff)', 'Energy Regen about 1.92–2.5 for more EX Specials (more Daze); Yesterday Calls adds off-field Energy'],
    goals: [
      { stat: 'CRIT Rate', value: 100, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'alice-thymefield': {
    version: '3.1',
    role: 'On-Field DPS · Quick-Swap DPS',
    targets: ['ATK 2,500–2,900+ with an ATK main-stat W-Engine, 2,300–2,700+ otherwise', 'Anomaly Proficiency 400–420+ with an Anomaly Proficiency main-stat W-Engine, 320–350+ otherwise'],
    goals: [
      { stat: 'Anomaly Mastery', value: 195, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 390, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 3000, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'severian-lowell': {
    version: '3.3',
    role: 'On-Field DPS',
    targets: ['CRIT Rate 100% in combat: about 80% from gear, +20% from his signature W-Engine'],
    goals: [
      { stat: 'ATK', value: 2800, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 79.4, pct: true, hint: 'HoYoLAB Agent Upgrade Guide', combat: { value: 99, from: '+20% from his signature W-Engine' } },
      { stat: 'CRIT DMG', value: 150, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'phoenix-reffaella': {
    version: '3.3',
    role: 'On-Field DPS · Anomaly',
    targets: ['ATK 2,500–2,700+ with an ATK main-stat W-Engine, 2,200–2,500+ otherwise', 'Anomaly Proficiency 400–420+ with an Anomaly Proficiency main-stat W-Engine, 330–350+ otherwise', 'Anomaly Mastery 255 caps the CRIT Rate her Core Passive gives Attribute Anomalies'],
    goals: [
      { stat: 'ATK', value: 2600, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 380, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Mastery', value: 255, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'ukinami-yuzuha': {
    version: '3.0',
    role: 'Anomaly Support',
    targets: ['ATK 3,000 (maximizes her teamwide ATK buffs)', 'Energy Regen about 1.92–2.5 for buff uptime: slot 6 Energy Regen + Moonlight Lullaby 2-piece'],
    goals: [
      { stat: 'ATK', value: 3200, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Mastery', value: 171, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Energy Regen', value: 2, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'caesar-king': {
    version: '3.1',
    role: 'Support · Shielder',
    targets: ['CRIT Rate 50%+', 'CRIT DMG 100%+', 'Anomaly Proficiency 220+'],
    goals: [
      { stat: 'Impact', value: 158, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 50, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2300, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'jane-doe': {
    version: '3.1',
    role: 'On-Field DPS',
    targets: ['ATK 2,700–2,900+ with an ATK main-stat W-Engine, 2,300–2,500+ otherwise', 'Anomaly Proficiency 410–440+ with an Anomaly Proficiency main-stat W-Engine, 350–380+ otherwise'],
    goals: [
      { stat: 'Anomaly Mastery', value: 140, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 375, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2200, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'nekomiya-mana': {
    version: '3.1',
    role: 'On-Field DPS',
    targets: ['ATK 3,100–3,400+ with an ATK main-stat W-Engine, 2,800–3,200+ otherwise', 'CRIT Rate 70–100%', 'CRIT DMG 130–150%+'],
    goals: [
      { stat: 'CRIT Rate', value: 80, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT DMG', value: 160, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2600, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'pan-yinhu': {
    version: '2.7',
    role: 'Rupture Support',
    targets: ['ATK 3,000 (maximizes his Flat Sheer Force buff)', 'Energy Regen is secondary: only once he’s at 3,000 ATK and Meridian Flow still drops'],
    goals: [
      { stat: 'ATK', value: 3014, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Energy Regen', value: 2.8, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'pulchra-fellini': {
    version: '2.6',
    role: 'Off-Field Stunner · Support',
    targets: ['Impact 168–193', 'CRIT Rate 50%+ (needed for the 4-piece King of the Summit)', 'CRIT DMG 100%+'],
    goals: [
      { stat: 'CRIT Rate', value: 50, pct: true, hint: '50% turns on King of the Summit’s extra squad CRIT DMG' },
      { stat: 'CRIT DMG', value: 75, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Impact', value: 189, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 1900, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'billy-kid': {
    version: '3.0',
    role: 'On-Field DPS',
    targets: ['ATK 2,700–3,000+ with an ATK main-stat W-Engine, 2,600–2,800+ otherwise', 'CRIT Rate 60–70%+', 'CRIT DMG 125–150%+'],
    goals: [
      { stat: 'ATK', value: 2400, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 70, pct: true, hint: 'Guides: 70–80% (no in-combat CRIT Rate in his kit)' },
      { stat: 'CRIT DMG', value: 160, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'piper-wheel': {
    version: '3.1',
    role: 'On-Field DPS · Quick-Swap DPS',
    targets: ['ATK 2,400–2,550+ with an ATK main-stat W-Engine, 2,200–2,400+ otherwise', 'Anomaly Proficiency 350–400+ with an Anomaly Proficiency main-stat W-Engine, 330–350+ otherwise', 'Energy Regen (no cap) keeps her at 20 Power stacks (EX Special about every 6s) for +18% squad DMG'],
    goals: [
      { stat: 'ATK', value: 2200, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Mastery', value: 140, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 350, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'corin-wickes': {
    version: '2.6',
    role: 'On-Field DPS',
    targets: ['ATK 2,700–3,000+ with an ATK main-stat W-Engine, 2,600–2,800+ otherwise', 'CRIT Rate 70–80%+', 'CRIT DMG 120–160%+'],
    goals: [
      { stat: 'CRIT Rate', value: 80, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT DMG', value: 160, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2700, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'norma-hollowell': {
    version: '3.2',
    role: 'Off-Field Stunner · Off-Field DPS',
    targets: ['CRIT Rate 80–100% without the signature W-Engine, 100% with it (100% maximizes the Daze% and CD% self-buffs)'],
    goals: [
      { stat: 'CRIT Rate', value: 80, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT DMG', value: 120, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Impact', value: 150, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Energy Regen', value: 1.6, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'banyue': {
    version: '3.2',
    role: 'On-Field DPS',
    targets: ['HP 17,000–20,000+ with an HP main-stat W-Engine, 15,000–17,000+ otherwise', 'CRIT Rate 68–88%', 'CRIT DMG 130%+'],
    goals: [
      { stat: 'CRIT Rate', value: 68, pct: true, hint: 'Agent screen; about 100% in combat', combat: { value: 100, from: '+20% from his signature W-Engine, +12% from Yunkui Tales 4-pc' } },
      { stat: 'CRIT DMG', value: 160, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Sheer Force', value: 2400, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'orphie-magnusson-and-magus': {
    version: '3.2',
    role: 'Off-Field DPS',
    targets: ['ATK 2,200–2,500+', 'CRIT Rate 38–63% · CRIT DMG 120–150%+', 'Energy Regen about 3.66 to cap Zeroed In (+700 squad ATK) and fire more off-field EX Specials'],
    goals: [
      { stat: 'Energy Regen', value: 3.7, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 43.4, pct: true, hint: 'HoYoLAB Agent Upgrade Guide', combat: { value: 100, from: '+25% from her Core Passive, +20% from her signature W-Engine, +12% from Shadow Harmony 4-pc' } },
      { stat: 'CRIT DMG', value: 174.8, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2254, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'ju-fufu': {
    version: '3.0',
    role: 'Off-Field Stunner · Support',
    targets: ['ATK 3,100–3,300+ without the signature W-Engine, 3,400 with it (maximizes the teamwide CD%)', 'CRIT Rate 50% (50% maximizes the 4-piece King of the Summit)'],
    goals: [
      { stat: 'ATK', value: 3400, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 50, pct: true, hint: '50% turns on King of the Summit’s extra squad CRIT DMG' },
      { stat: 'CRIT DMG', value: 120, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'evelyn-chevalier': {
    version: '3.2',
    role: 'On-Field DPS',
    targets: ['ATK 3,200–3,400+ with an ATK main-stat W-Engine, 2,700–3,000+ otherwise', 'CRIT Rate 55–75%', 'CRIT DMG 130–160%+'],
    goals: [
      { stat: 'CRIT Rate', value: 75.4, pct: true, hint: 'HoYoLAB Agent Upgrade Guide', combat: { value: 100, from: '+25% from her Core Passive in Binding Seal' } },
      { stat: 'CRIT DMG', value: 186, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2973, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'lighter': {
    version: '3.0',
    role: 'Burst Stunner · Fire/Ice Support',
    targets: ['CRIT Rate 50%+ (50% maximizes the 4-piece King of the Summit)', 'CRIT DMG 100%+'],
    goals: [
      { stat: 'ATK', value: 1900, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 50, pct: true, hint: '50% turns on King of the Summit’s extra squad CRIT DMG' },
      { stat: 'CRIT DMG', value: 140, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Impact', value: 194, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'burnice-white': {
    version: '3.1',
    role: 'Off-Field DPS',
    targets: ['ATK 2,500–2,800+ with an ATK main-stat W-Engine, 2,300–2,500+ otherwise', 'Anomaly Proficiency 390–440+ with an Anomaly Proficiency main-stat W-Engine, 320–370+ otherwise', 'Energy Regen on slot 6 helps her chain abilities (her Potential scales off it)'],
    goals: [
      { stat: 'ATK', value: 2500, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Mastery', value: 153, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 300, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'soldier-11': {
    version: '3.0',
    role: 'On-Field DPS',
    targets: ['ATK 3,100–3,300+ with an ATK main-stat W-Engine, 2,600–3,000+ otherwise', 'CRIT Rate 70–100%', 'CRIT DMG 100–160%+'],
    goals: [
      { stat: 'ATK', value: 3000, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 72, pct: true, hint: 'Agent screen; about 100% in combat', combat: { value: 100, from: '+28% from Inferno Metal 4-pc on Burning enemies' } },
      { stat: 'CRIT DMG', value: 160, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'koleda-belobog': {
    version: '3.2',
    role: 'Burst Stunner',
    targets: ['CRIT Rate 50%+ (50% maximizes the 4-piece King of the Summit)', 'CRIT DMG 100%+'],
    goals: [
      { stat: 'CRIT Rate', value: 50, pct: true, hint: '50% turns on King of the Summit’s extra squad CRIT DMG' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'komano-manato': {
    version: '2.8',
    role: 'On-Field DPS',
    targets: ['HP 17,000–20,000+ with an HP main-stat W-Engine, 15,000–17,000+ otherwise', 'CRIT Rate 54–78%', 'CRIT DMG 130–150%+'],
    goals: [
      { stat: 'CRIT DMG', value: 142.8, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 62.6, pct: true, hint: 'HoYoLAB Agent Upgrade Guide', combat: { value: 100, from: '+10% from his Core Passive, +15% from his signature W-Engine when his HP drops, +12% from Yunkui Tales 4-pc' } },
      { stat: 'HP', value: 19092, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'luciana-de-montefio': {
    version: '2.6',
    role: 'Support',
    targets: ['ATK 2,367 at EX 11, 2,265 at EX 12, 2,083 at EX 14, 1,922 at EX 16 (maximizes the ATK buff)', 'Anomaly Proficiency 250+', 'Energy Regen about 1.92–2.5 for buff uptime: slot 6 Energy Regen + Moonlight Lullaby 2-piece'],
    goals: [
      { stat: 'ATK', value: 2418, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 63.4, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT DMG', value: 126.8, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'ben-bigger': {
    version: '2.7',
    role: 'Shielder',
    targets: ['CRIT Rate 50%+ · CRIT DMG 100%+', 'Energy Regen (no cap) keeps his shield and its +16% CRIT Rate for an ally up: slot 6 Energy Regen or DEF%'],
    goals: [
      { stat: 'DEF', value: 1600, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 45, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT DMG', value: 130, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'sigrid-de-lazur': {
    version: '3.2',
    role: 'On-Field DPS',
    targets: ['ATK 3,000–3,400+ with an ATK main-stat W-Engine, 2,800–3,200+ otherwise', 'CRIT Rate 34%', 'CRIT DMG 170–210%+'],
    goals: [
      { stat: 'CRIT Rate', value: 33.8, pct: true, hint: 'HoYoLAB Agent Upgrade Guide', combat: { value: 100, from: '+66% from her Core Passive' } },
      { stat: 'CRIT DMG', value: 160, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 3500, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'promeia': {
    version: '3.1',
    role: 'On-Field DPS',
    targets: ['ATK 2,600+ with an ATK main-stat W-Engine, 2,400+ otherwise', 'Anomaly Proficiency 370–400+ with an Anomaly Proficiency main-stat W-Engine, 300–330+ otherwise'],
    goals: [
      { stat: 'Anomaly Mastery', value: 204, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 314, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2639, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'zhao': {
    version: '2.7',
    role: 'Support · Ether Veil Enabler',
    targets: ['HP 23,000–27,000 with an HP main-stat W-Engine, 21,000–25,000+ otherwise (maximizes the teamwide DMG%)'],
    goals: [
      { stat: 'HP', value: 27000, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'yidhari-murphy': {
    version: '2.8',
    role: 'On-Field DPS',
    targets: ['HP 17,000–20,000+ with an HP main-stat W-Engine, 15,000–17,000+ otherwise', 'CRIT Rate 64–88%', 'CRIT DMG 130%+'],
    goals: [
      { stat: 'CRIT Rate', value: 68, pct: true, hint: 'HoYoLAB Agent Upgrade Guide', combat: { value: 100, from: '+20% from her signature W-Engine at 50% HP or below, +12% from Yunkui Tales 4-pc' } },
      { stat: 'CRIT DMG', value: 150, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Sheer Force', value: 2500, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'hugo-vlad': {
    version: '3.2',
    role: 'Burst DPS',
    targets: ['ATK 2,800–3,400+ with an ATK main-stat W-Engine, 2,700–3,200+ otherwise', 'CRIT Rate 68–88%', 'CRIT DMG 120–150%+'],
    goals: [
      { stat: 'CRIT Rate', value: 88, pct: true, hint: 'Agent screen; about 100% in combat', combat: { value: 100, from: '+12% from his Core Passive' } },
      { stat: 'CRIT DMG', value: 150, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2800, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'hoshimi-miyabi': {
    version: '2.8',
    role: 'On-Field DPS',
    targets: ['ATK 2,800–3,200+ with an ATK main-stat W-Engine, 2,700–3,200+ otherwise, 2,300–2,600+ with an Anomaly Mastery slot 6', 'CRIT Rate 68–88%', 'CRIT DMG 110–150%+'],
    goals: [
      { stat: 'CRIT Rate', value: 80, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT DMG', value: 145, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2500, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'ellen-joe': {
    version: '3.0',
    role: 'On-Field DPS',
    targets: ['ATK 2,750–3,450+ with an ATK main-stat W-Engine, 2,700–3,000+ otherwise', 'CRIT Rate 80–100%', 'CRIT DMG 120%+'],
    goals: [
      { stat: 'ATK', value: 3100, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 80, pct: true, hint: 'Agent screen; about 100% in combat', combat: { value: 100, from: '+20% from her signature W-Engine after a Basic Attack and an Ice Dash Attack' } },
      { stat: 'CRIT DMG', value: 180, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'von-lycaon': {
    version: '3.2',
    role: 'Burst Stunner · Off-Field Stunner · Support',
    targets: ['CRIT Rate 50%+ (50% maximizes the 4-piece King of the Summit)', 'Anomaly Proficiency 250+'],
    goals: [
      { stat: 'Impact', value: 190, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 50, pct: true, hint: '50% turns on King of the Summit’s extra squad CRIT DMG' },
      { stat: 'CRIT DMG', value: 120, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'soukaku': {
    version: '3.1',
    role: 'Support',
    targets: ['ATK 2,500 at Core F, 2,623 at Core E, 2,778 at Core D (maximizes the ATK buff)', 'Anomaly Proficiency 250+', 'Energy Regen about 1.92–2.5 for buff uptime: slot 6 Energy Regen + Moonlight Lullaby 2-piece'],
    goals: [
      { stat: 'ATK', value: 2800, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Energy Regen', value: 2.4, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 40, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT DMG', value: 80, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'kafka': {
    version: '3.4',
    role: 'On-Field DPS · Disorder',
    targets: [
      'Energy Regen 2.88 with her signature W-Engine: +140 Anomaly Mastery in combat, the most her Additional Ability gives (about 2.16 without it)',
      'Anomaly Proficiency as high as you can: most of her damage is Disorder',
    ],
    note: 'Each 0.12 Energy Regen above 1.2 gives +10 Anomaly Mastery, up to +140 at 2.88, so more than that only helps her Energy. Requiem Araneae, an Energy Regen disc 6 and an Energy Regen 2-piece reach it. With her signature, Chaos Jazz, Feathered Fate and Freedom Blues 4-piece are about equal: use the one with the best substats. Without it, Freedom Blues is the pick: it lowers the enemy’s Anomaly Buildup RES after her EX Specials. Her Additional Ability needs a Support or another Anomaly Agent. Requiem Araneae is also one of the W-Engines you can pick in the Filmgoer Thank-You Gift. HoYoverse’s own teams with Vivian use her with her Potential unlocked.',
    goals: [
      { stat: 'Energy Regen', value: 2.88, hint: 'Caps the Anomaly Mastery from her Additional Ability' },
    ],
    goalsFrom: 'her Additional Ability and community guides',
    from: 'her kit’s own numbers and community guides (January 2027)',
  },
  'sunbringer': {
    version: '3.4',
    role: 'On-Field DPS · Armorer',
    targets: [
      'CRIT Rate 128% (148% without her signature): 200% in combat, the Armorer cap',
      'DEF 2,400+ (her Sharp DMG scales with DEF)',
    ],
    note: 'Armorer Agents can reach 200% CRIT Rate in combat: anything over 100% rolls a second CRIT, so at 200% every hit CRITs twice, and anything past 200% is wasted. In combat she gets +40% from Eternal Day (her kit), +20% from Dragonfire Mirage and +12% from Monument of the Star 4-pc. Her kit turns each 1% of initial CRIT DMG into 0.35% initial CRIT Rate, and that is already counted in the Agent-screen number. Once CRIT Rate is there, build DEF %, then CRIT DMG, PEN and flat DEF.',
    goals: [
      { stat: 'DEF', value: 2400, hint: 'Her Sharp DMG scales with DEF' },
      {
        stat: 'CRIT Rate',
        value: 128,
        pct: true,
        hint: '148% without Dragonfire Mirage',
        combat: { value: 200, from: '+40% from Eternal Day (her kit), +20% from Dragonfire Mirage, +12% from Monument of the Star 4-pc: the 200% Armorer cap; anything more is wasted' },
      },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide and community guides',
  },
  'robin-hsr': {
    version: '3.4',
    role: 'Defense · Off-Field Shielder',
    targets: ['HP 26,000: Guardian Aria gives the squad +80 DEF per 1,000 HP above 16,000, up to +800 DEF at 26,000', 'Enough Energy Regen for Seismic Chorus'],
    goals: [
      { stat: 'HP', value: 26000, hint: 'HoYoLAB Agent Upgrade Guide · caps Guardian Aria’s +800 DEF' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'claret-flint': {
    version: '3.2',
    role: 'On-Field DPS',
    targets: ['DEF 2,200–2,400+', 'CRIT Rate 120%+'],
    note: 'CRIT Rate caps at 200% in combat; Armorer Agents roll for CRIT twice, once up to 100% and again from 100–200%.',
    goals: [
      { stat: 'DEF', value: 2500, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 129, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'cissia': {
    version: '3.0',
    role: 'Quick-Swap DPS',
    targets: ['ATK 2,700–3,200+ with an ATK main-stat W-Engine, 2,200–2,700+ otherwise', 'CRIT Rate 57–82% · CRIT DMG 110%+', 'Energy Regen about 1.92 (slot 6 + Swing Jazz 2-piece) to fire more EX Specials'],
    goals: [
      { stat: 'Energy Regen', value: 3.7, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2618, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 57.8, pct: true, hint: 'HoYoLAB Agent Upgrade Guide', combat: { value: 101, from: '+18% from her Core Passive (3 Corrode Bone stacks), +25% from her signature W-Engine' } },
      { stat: 'CRIT DMG', value: 107.6, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'seed': {
    version: '3.0',
    role: 'Quick-Swap DPS',
    targets: ['ATK 2,800–3,000+ with an ATK main-stat W-Engine, 2,500–2,700+ otherwise', 'CRIT Rate 60–100%', 'CRIT DMG 120%+'],
    goals: [
      { stat: 'CRIT Rate', value: 85, pct: true, hint: 'HoYoLAB Agent Upgrade Guide', combat: { value: 100, from: '+15% from her signature W-Engine' } },
      { stat: 'CRIT DMG', value: 170, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 3100, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'trigger': {
    version: '3.2',
    role: 'Off-Field Stunner · Support',
    targets: ['CRIT Rate 60–90% without the signature W-Engine, 90% with it (90% maximizes the Aftershock Daze% self-buff)'],
    goals: [
      { stat: 'ATK', value: 2000, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 90, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'soldier-0-anby': {
    version: '3.0',
    role: 'On-Field DPS',
    targets: ['ATK 2,800–3,100+ with an ATK main-stat W-Engine, 2,700–3,000+ otherwise', 'CRIT Rate 58–78%', 'CRIT DMG 120–160%+'],
    goals: [
      { stat: 'ATK', value: 2800, hint: 'HoYoLAB Agent Upgrade Guide' },
      // 78% on the Agent screen: Shadow Harmony 4-pc (+12%) and her
      // Additional Ability (+10%) take it to 100% in combat.
      { stat: 'CRIT Rate', value: 78, pct: true, hint: '100% in combat', combat: { value: 100, from: '+12% from Shadow Harmony 4-pc, +10% from her Additional Ability' } },
      { stat: 'CRIT DMG', value: 180, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'asaba-harumasa': {
    version: '3.2',
    role: 'On-Field DPS',
    targets: ['ATK 3,000–3,300+ with an ATK main-stat W-Engine, 2,700–3,000+ otherwise', 'CRIT Rate 28–75%', 'CRIT DMG 130–180%+'],
    goals: [
      { stat: 'CRIT Rate', value: 60, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT DMG', value: 160, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2800, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'tsukishiro-yanagi': {
    version: '3.1',
    role: 'On-Field DPS · Quick-Swap DPS',
    targets: ['ATK 2,500–2,700+ with an ATK main-stat W-Engine, 2,300–2,400+ otherwise', 'Anomaly Proficiency 400–420+ with an Anomaly Proficiency main-stat W-Engine, 350–375+ otherwise'],
    goals: [
      { stat: 'ATK', value: 3000, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 400, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'qingyi': {
    version: '2.6',
    role: 'On-Field Stunner',
    targets: ['CRIT Rate 50%+ (50% maximizes the 4-piece King of the Summit)', 'CRIT DMG 100%+'],
    goals: [
      { stat: 'ATK', value: 2000, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Impact', value: 193, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 50, pct: true, hint: '50% turns on King of the Summit’s extra squad CRIT DMG' },
      { stat: 'CRIT DMG', value: 122, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'grace-howard': {
    version: '3.1',
    role: 'On-Field DPS · Quick-Swap DPS',
    targets: ['ATK 2,500–2,700+ with an ATK main-stat W-Engine, 2,200–2,400+ otherwise', 'Anomaly Proficiency 400–420+ with an Anomaly Proficiency main-stat W-Engine, 330–350+ otherwise'],
    goals: [
      { stat: 'ATK', value: 2600, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Mastery', value: 151, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 410, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'alexandrina-sebastiane': {
    version: '3.1',
    role: 'Support',
    targets: ['PEN Ratio 72% to cap her team PEN Ratio buff at 30%', 'CRIT Rate 50%+ · CRIT DMG 100%+ · Anomaly Proficiency 250+', 'Energy Regen about 1.92–2.5 for buff uptime: slot 6 Energy Regen + Moonlight Lullaby 2-piece'],
    goals: [
      { stat: 'PEN Ratio', value: 70.4, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2314, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 418, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 19.4, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'seth-lowell': {
    version: '2.7',
    role: 'Shielder · Anomaly Support',
    targets: ['ATK 2,200–2,600+', 'Energy Regen is secondary: ATK first (his shield scales off it), Energy Regen only if the shield still drops'],
    goals: [
      { stat: 'ATK', value: 2500, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 150, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT DMG', value: 140, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'anton-ivanov': {
    version: '2.4',
    role: 'On-Field DPS',
    targets: ['ATK 2,700–3,000+ with an ATK main-stat W-Engine, 2,400–2,700+ otherwise', 'CRIT Rate 60–70%+', 'CRIT DMG 130–170%+'],
    goals: [
      { stat: 'ATK', value: 2800, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 70, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT DMG', value: 160, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'anby-demara': {
    version: '3.2',
    role: 'Burst Stunner · On-Field Stunner',
    targets: ['CRIT Rate 50%+ (50% maximizes the 4-piece King of the Summit)', 'CRIT DMG 100%+'],
    goals: [
      { stat: 'Impact', value: 168, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2200, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 50, pct: true, hint: '50% turns on King of the Summit’s extra squad CRIT DMG' },
      { stat: 'CRIT DMG', value: 80, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'pyrois': {
    version: '3.2',
    role: 'On-Field DPS',
    targets: ['ATK 3,200–3,700+', 'CRIT Rate 72%', 'CRIT DMG 120–140%+'],
    goals: [
      { stat: 'ATK', value: 3200, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 80, pct: true, hint: 'Agent screen, M0; 72% from M1 (+8%)', combat: { value: 100, from: '+20% from his signature W-Engine; at M1 another +8%, so 72% is enough' } },
      { stat: 'CRIT DMG', value: 152.4, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'nangong-yu': {
    version: '3.0',
    role: 'Anomaly Stunner · Anomaly Support · Quick-Swap DPS',
    targets: ['ATK 2,000–2,500+', 'Anomaly Proficiency 300–330+'],
    goals: [
      { stat: 'Anomaly Mastery', value: 173, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 325, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2000, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'aria': {
    version: '3.1',
    role: 'On-Field DPS',
    targets: ['ATK 2,500–2,700+ with an ATK main-stat W-Engine, 2,300–2,500+ otherwise', 'Anomaly Proficiency 400–420+ with an Anomaly Proficiency main-stat W-Engine, 330–350+ otherwise'],
    goals: [
      { stat: 'ATK', value: 2600, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 350, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Mastery', value: 208, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'lucia-elowen': {
    version: '2.8',
    role: 'Rupture Support',
    targets: ['HP 22,000–24,000 (maximizes her teamwide Sheer Force)', 'Energy Regen (no cap) keeps Ether Veil and Dreamer’s Nursery Rhyme refreshed: Moonlight Lullaby 2-piece'],
    goals: [
      { stat: 'HP', value: 24000, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Energy Regen', value: 2.8, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'yixuan': {
    version: '2.6',
    role: 'On-Field DPS',
    targets: ['HP 17,000–20,000+ with an HP main-stat W-Engine, 15,000–17,000+ otherwise', 'CRIT Rate 68–88%', 'CRIT DMG 130%+'],
    goals: [
      // HoYoLAB's plan for her (57.8% / 200.4% / 18,444) is an M1–6 + W1
      // build, so these are the community guide's M0 floors instead.
      { stat: 'CRIT Rate', value: 68, pct: true, hint: 'Community guide, M0 (68–88%)', combat: { value: 100, from: '+20% from her signature W-Engine, +12% from Yunkui Tales 4-pc' } },
      { stat: 'CRIT DMG', value: 130, pct: true, hint: 'Community guide, M0 (130%+)' },
      { stat: 'HP', value: 15000, hint: 'Community guide, M0 (17,000+ with an HP main-stat W-Engine)' },
    ],
    goalsFrom: 'the community Agent Build Guide, for M0 (HoYoLAB’s plan is for M1–6 + W1)',
  },
  'vivian-banshee': {
    version: '2.8',
    role: 'Off-Field DPS',
    targets: ['ATK 2,500–2,700+ with an ATK main-stat W-Engine, 2,200–2,400+ otherwise', 'Anomaly Proficiency 430–450+ with an Anomaly Proficiency main-stat W-Engine, 350–370+ otherwise'],
    goals: [
      { stat: 'ATK', value: 2200, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 460, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Mastery', value: 198, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'astra-yao': {
    version: '3.0',
    role: 'Support',
    targets: ['ATK 3,429 (maximizes her teamwide ATK buffs)', 'Energy Regen about 1.92–2.5 for buff uptime: slot 6 Energy Regen + Moonlight Lullaby 2-piece'],
    goals: [
      { stat: 'ATK', value: 3429, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Energy Regen', value: 3.5, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'zhu-yuan': {
    version: '3.2',
    role: 'On-Field DPS',
    targets: ['ATK 2,800–3,300+ with an ATK main-stat W-Engine, 2,700–3,300+ otherwise', 'CRIT Rate 28–70%', 'CRIT DMG 150–200%+'],
    goals: [
      { stat: 'ATK', value: 2700, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 55, pct: true, hint: 'Agent screen; about 100% in combat', combat: { value: 100, from: '+30% from her Additional Ability after an EX Special, Chain or Ultimate, +15% from her signature W-Engine' } },
      { stat: 'CRIT DMG', value: 250, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'nicole-demara': {
    version: '2.2',
    role: 'Support',
    targets: ['CRIT Rate 50%+ · CRIT DMG 100%+', 'Anomaly Proficiency 250+', 'Energy Regen about 1.92–2.5 for buff uptime: slot 6 Energy Regen + Moonlight Lullaby 2-piece'],
    goals: [
      { stat: 'Anomaly Mastery', value: 117, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 320, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Energy Regen', value: 2.6, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'roxy-ifrita-pryce': {
    version: '3.2',
    role: 'Off-Field Stunner · Off-Field DPS',
    targets: ['ATK 2,000–2,500+', 'CRIT Rate 76–85%+ (100% in-combat maximizes the teamwide buffs)', 'CRIT DMG 80–100%+'],
    goals: [
      { stat: 'ATK', value: 2200, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT Rate', value: 77, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'CRIT DMG', value: 102.4, pct: true, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Energy Regen', value: 3.1, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'velina-airgid': {
    version: '3.1',
    role: 'Off-Field DPS',
    targets: ['ATK 2,500–2,700+ with an ATK main-stat W-Engine, 2,200–2,500+ otherwise', 'Anomaly Proficiency 410–430+ with an Anomaly Proficiency main-stat W-Engine, 340–360+ otherwise', 'Energy Regen 2.88 to cap her Core Passive (+35% DMG, +84 Anomaly Mastery); 2.16 max without Joyau Dore'],
    goals: [
      { stat: 'Anomaly Proficiency', value: 437, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'ATK', value: 2680, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Energy Regen', value: 2.8, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
  },
  'remielle-dan': {
    version: '3.1',
    role: 'Burst DPS · Anomaly Support',
    targets: ['ATK 3,400–3,600+ without the signature W-Engine, 3,800–4,000 with it (maximizes her teamwide ATK buff with 3 Anomaly Agents)', 'Anomaly Proficiency 400–430+'],
    // The progress bars use HoYoLAB's Agent Upgrade Guide goals (a player's guide).
    goals: [
      { stat: 'ATK', value: 4050, hint: 'HoYoLAB Agent Upgrade Guide' },
      { stat: 'Anomaly Proficiency', value: 475, hint: 'HoYoLAB Agent Upgrade Guide' },
    ],
    goalsFrom: 'HoYoLAB’s Agent Upgrade Guide (a player’s guide)',
    note: 'She gets Voidflares from Anomaly triggers, so Anomaly Mastery (Phaethon’s Melody 2-piece) only helps at M6, when she can be played on field.',
  },
};
