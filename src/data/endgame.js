// Endgame modes for the Endgame tab: the current Deadly Assault and Shiyu
// Defense rotations. Only game facts are kept here (dates, weaknesses,
// resistances, buff effects); which teams fit is worked out by the site in
// lib/endgame.js from these facts and the community team list in builds.js.
//
// A boss or side can list `picks`: hand-picked teams shown first. A slot can
// be a list of Agents (['seed', 'orphie-…']) when any of them works there.
// `favors` says what a buff rewards, for scoring teams:
//   specialty / attribute / attackType: { id: weight }
//   anomalyPair: true when 2+ Anomaly Agents in the squad unlock the buff
//   anyAttribute: true when the buff boosts Attribute Anomaly DMG of any element
//
// `planner` lists what a boss does that helps or hurts a team, for the Endgame
// Planner (lib/planner.js). Each entry:
//   kind: 'taken' (the boss takes more DMG of a kind), 'def' (its DEF drops),
//         'buildupRes' (Anomaly builds up slower), 'teamBuff' (the squad gains a
//         stat), 'adds' (extra enemies), 'barrier' (a shield or barrier to break),
//         'noDaze' (can't be Dazed for a while)
//   value: the size, in %; dmg: what kind of DMG ('crit', 'anomaly', 'sharp', 'vortex', 'any')
//   needs: what the team needs to use it ('stun', 'anomaly', 'armorer', 'crit', 'aoe')
//   text: one plain line for the page
// `suits`: the Agent types (specialties) a boss is weak to, from its description.
// `tough`: Agent types it resists, each with the reason, e.g.
//   { specialty: 'anomaly', text: 'Contract raises its Anomaly Buildup RES' }.

export const DEADLY_ASSAULT = {
  id: '3.4.2',
  label: 'Deadly Assault 3.4.2',
  start: '2026-12-18',
  // The in-game timer read 13 days on 18 Dec.
  end: '2027-01-01',
  note: 'Pick one buff for each boss (the same buff can be picked more than once). An Agent can only be used against one boss per run.',
  // Score needed on each boss for 1, 2 and 3 stars (3 stars = S rank).
  stars: [6000, 14000, 20000],
  // The extra boss for players who earn all 9 stars.
  bonus: {
    title: 'Adversity',
    unlock: 'Unlocks once you earn all 9 stars (3 stars on each of the three bosses). Level 70, 3-minute limit, stars at 10,000, 20,000 and 30,000 points. Score = damage + Performance Points, and your best score of the season is kept.',
    name: 'Integrated – Stagnant Aberrant',
    art: 'enemies/da-3-4-2-adversity.webp',
    weak: ['fire', 'electric'],
    resist: [],
    // Level 70 and tankier than the three bosses: its stars need 10,000 / 20,000 / 30,000.
    tanky: true,
    suits: ['armorer', 'anomaly'],
    tough: [{ specialty: 'stun', text: 'It can’t be Dazed during its first Corruptive Barrier' }],
    planner: [
      { kind: 'taken', dmg: 'anomaly', value: 30, needs: 'anomaly', text: 'Blight Marks: up to 30% more Attribute Anomaly DMG taken.' },
      { kind: 'teamBuff', dmg: 'sharp', value: 80, needs: 'armorer', text: 'Maim removing Gash: squad Sharp DMG +40% per stack (up to 2).' },
      { kind: 'teamBuff', dmg: 'anomaly', value: 15, needs: 'anomaly', text: 'Impaired or Shutdown: squad Anomaly Proficiency +40, Laceration DMG +15%.' },
      { kind: 'noDaze', needs: 'stun', text: 'Can’t be Dazed during its first Corruptive Barrier.' },
      { kind: 'barrier', text: 'Raises its Corruptive Barrier again and again, stronger each time.' },
    ],
    mechanics: [
      'Suited to Armorer and Anomaly Agents. It raises its Corruptive Barrier again and again and switches between many weapons. It can’t be Dazed during the first barrier, so break through and Stun it as soon as you can. Later barriers keep charging and grow stronger, and heavy damage holds the charge back.',
      'Each Attribute Anomaly gives it 1 Blight Mark of that attribute for 10s (up to 3, and the same attribute resets the timer). Each Blight Mark makes it take 10% more Attribute Anomaly DMG, and its Corruptive Barrier take 25% more DMG.',
      'When Maim removes its Gash, the whole squad’s Sharp DMG rises by 40% and its Corruptive Barrier takes 25% more DMG, up to 2 stacks for 60s.',
      'Impaired or Shutdown raises the whole squad’s Anomaly Proficiency by 40 and Laceration DMG by 15% for 15s.',
      'Performance Points: 1,000 for Impaired, 500 per counter of its Control Skill, 1,500 for stopping a Corruptive Barrier charge and leaving it Impaired, and a Shutdown with a Counter Assist during its Control Skill gives what’s left from that skill, up to 5,000.',
    ],
    favors: { specialty: { armorer: 2, anomaly: 2 }, attribute: { fire: 1.5, electric: 1.5 }, anyAttribute: true },
    ranked: true,
    // Armorer (Sunbringer or Claret) or Anomaly (Phoenix, or Kafka) teams.
    picks: [
      ['sunbringer', 'trigger', 'robin-hsr'],
      ['claret-flint', 'koleda-belobog', 'alexandrina-sebastiane'],
      ['phoenix-reffaella', 'velina-airgid', 'remielle-dan'],
      ['kafka', 'nangong-yu', 'ukinami-yuzuha'],
    ],
  },
  buffs: [
    {
      id: 'da-1',
      name: 'Pierce',
      icon: 'enemies/da-3-4-2-buff-1.webp',
      text: [
        'Armorer Agents gain 25% Fire and Sharp DMG, and their hits raise the enemy’s Stun DMG Multiplier by 15% for 10s (no stacking).',
        'Triggering Maim restores 300 Decibels, once every 10s.',
      ],
      favors: { specialty: { armorer: 2 }, attribute: { fire: 2 } },
    },
    {
      id: 'da-2',
      name: 'Ruinveil',
      icon: 'enemies/da-3-4-2-buff-2.webp',
      text: [
        'Daze dealt to enemies by Stun Agents increases by 15%.',
        'After an Agent uses their Ultimate, their DMG dealt increases by 30% and their CRIT DMG by 40% for 30s. Repeated triggers reset the duration.',
      ],
      favors: { specialty: { stun: 2 } },
    },
    {
      id: 'da-3',
      name: 'Reverse Surge',
      icon: 'enemies/da-3-4-2-buff-3.webp',
      text: [
        'When 2 or 3 Anomaly Agents are in the squad, the whole squad’s ATK increases by 10% or 20%.',
        'When an Agent inflicts an Attribute Anomaly on an enemy, the whole squad restores 10 Energy. This effect can trigger once every 15s.',
      ],
      favors: { specialty: { anomaly: 2 }, anomalyPair: true },
    },
  ],
  bosses: [
    {
      id: 'da-3-4-2-1',
      name: 'Newborn Chain',
      type: 'Ethereal',
      about: 'Fire weak and Ice resistant: an Armorer stage, with Pierce as its buff.',
      tip: 'Defensive Assist its split clones’ attacks to knock them into the Creator Ritual Swords, and destroy every sword to stop its big attack.',
      gimmicks: [
        'It fights alongside split clones, so use Defensive Assist to finish them off fast.',
        'At certain moments it summons two Creator Ritual Swords and builds up energy. Defensive Assist against the clones’ attacks then knocks them back and shatters every sword in their path. Destroying all the swords stops its powerful attacks.',
      ],
      art: 'enemies/da-3-4-2-1.webp',
      weak: ['fire'],
      resist: ['ice'],
      // What the boss suits (from its description), for the Endgame Planner.
      suits: ['armorer'],
      planner: [
        { kind: 'adds', needs: 'aoe', text: 'Fights with split clones: hits that reach several enemies clear them faster.' },
        { kind: 'barrier', text: 'Creator Ritual Swords must be destroyed (with Defensive Assists) to stop its big attack.' },
      ],
      ranked: true,
      buff: 'da-1',
      picks: [
        ['sunbringer', 'roxy-ifrita-pryce', 'robin-hsr'],
        ['claret-flint', 'norma-hollowell', 'alexandrina-sebastiane'],
      ],
    },
    {
      id: 'da-3-4-2-2',
      name: 'Ye Shiyuan the Thrall',
      type: 'Organic',
      isNew: true,
      about: 'Suited to Stun Agents: Self-Sacrifice lowers its DEF, and it takes 50% more CRIT DMG while Stunned.',
      tip: 'Stun the Thrall for the CRIT DMG bonus, and defend the final hit of Sobek’s combo to leave it Weakened.',
      gimmicks: [
        'It summons Miasma Ravager – Sobek as an ally. Sobek can’t be Stunned and doesn’t build up Anomaly. Each time Sobek is defeated, the Thrall revives it with an even stronger combo. Defend the final hit of that combo and Sobek is Weakened for a while.',
        'When Sobek and the Thrall take turns, the Thrall gains 1 stack each of Contract and Self-Sacrifice (up to 3). Each Contract stack raises its All-Attribute Anomaly Buildup RES by 15%, and each Self-Sacrifice stack lowers its DEF by 8%.',
        'While the Thrall is Stunned, it takes 50% more CRIT DMG.',
        'Performance Points: 1,500 for leaving Sobek and the Thrall Weakened and 2,000 for defeating Sobek, up to 5,000.',
      ],
      art: 'enemies/da-3-4-2-2.webp',
      weak: ['physical', 'ice', 'wind'],
      resist: ['electric'],
      suits: ['stun'],
      tough: [{ specialty: 'anomaly', text: 'Contract raises its Anomaly Buildup RES by up to 45%' }],
      planner: [
        { kind: 'taken', dmg: 'crit', value: 50, needs: 'stun', text: 'Takes 50% more CRIT DMG while Stunned.' },
        { kind: 'def', value: 24, text: 'Self-Sacrifice lowers its DEF by up to 24% (3 stacks).' },
        { kind: 'buildupRes', value: 45, text: 'Contract raises its Anomaly Buildup RES by up to 45%.' },
        { kind: 'adds', needs: 'aoe', text: 'Sobek fights alongside it and can’t be Stunned.' },
      ],
      ranked: true,
      buff: 'da-2',
      // Physical (Ye Shunguang), Ice (Hugo) or Wind (Severian), each with a Stunner.
      picks: [
        ['ye-shunguang', 'dialyn', 'sunna'],
        ['hugo-vlad', 'von-lycaon', 'lighter'],
        ['severian-lowell', 'qingyi', 'astra-yao'],
      ],
    },
    {
      id: 'da-3-4-2-3',
      name: 'Girtablullu',
      type: 'Ethereal',
      isNew: true,
      about: 'Suited to Anomaly Agents: every Anomaly adds a Shadow stack, making it take more Anomaly and Vortex DMG.',
      tip: 'Keep inflicting Anomalies, block its Corruptive Barrier attack with two Agents, and Chain Parry its final slam.',
      gimmicks: [
        'It tears through space with its own Ether wormholes to move and strike without warning. With its Corruptive Barrier up, it unleashes a powerful attack that two Agents must block together. Time a Chain Parry right for an extra reward.',
        'Each Anomaly you inflict gives it 1 stack of Shadow (up to 3, each timed on its own): it takes 7.5% more Anomaly DMG and 5% more Vortex DMG for 10s per stack.',
        'During Corruptive Barrier, each Shadow you apply also cuts the barrier by 20% of its max and builds 15% Daze (once every 15s). Breaking the barrier gives it max Shadow at once.',
        'Stunning it swaps its Shadow stacks for the same number of Laceration stacks: each lowers its Anomaly Buildup RES by 5% and raises its Stun DMG Multiplier by 10% until the Stun ends.',
        'Performance Points: 1,000 per parry of its downward smashes after the barrier goes up, and 1,000 more for a Chain Parry on the final slam.',
      ],
      art: 'enemies/da-3-4-2-3.webp',
      weak: ['wind'],
      resist: [],
      suits: ['anomaly'],
      planner: [
        { kind: 'taken', dmg: 'anomaly', value: 22.5, needs: 'anomaly', text: 'Shadow: up to 22.5% more Anomaly DMG taken (3 stacks).' },
        { kind: 'taken', dmg: 'vortex', value: 15, needs: 'anomaly', text: 'Shadow: up to 15% more Vortex DMG taken.' },
        { kind: 'barrier', needs: 'anomaly', text: 'Corruptive Barrier: each Anomaly cuts it by 20% and builds Daze.' },
      ],
      ranked: true,
      buff: 'da-3',
      // Velina's Wind Anomaly teams: with Remielle (who needs Velina), or Promeia and Yuzuha.
      picks: [
        ['velina-airgid', 'remielle-dan', 'aria'],
        ['velina-airgid', 'promeia', 'ukinami-yuzuha'],
      ],
    },
  ],
};

export const SHIYU_DEFENSE = {
  id: '2026-12-25',
  label: 'Shiyu Defense: Critical Node',
  start: '2026-12-25',
  // Two-week rotation, like the last ones.
  end: '2027-01-07',
  note: 'The score check is Stage 5: three rooms, each needing its own squad, so no Agent can be in two rooms.',
  stages: [
    {
      n: 5,
      name: 'Fifth Frontier',
      // Rank per room by score, best first.
      ranks: [['S', 25000], ['A', 16000], ['B', 8000]],
      // The top grade for the whole node.
      topRank: { rank: 'S+', total: 100000, need: 'S in all three rooms' },
      score:
        'Dealing DMG earns DMG Score and defeating a normal or elite enemy earns Elimination Score. Each room caps at 50,000, and points scored earlier in the fight get a bigger multiplier.',
      buffs: [],
      sides: [
        {
          // Two waves, with Assault Gunner and Guardian MK II. It packs Energy into a blade for
          // sweeping slashes, and when the blade overloads the escaping Energy leaves it open.
          name: 'Mirage Archer Unit',
          art: 'enemies/sd-1225-1.webp',
          // The other enemies in the room's two waves, from the in-game intel.
          enemies: [
            {
              name: 'Assault Gunner',
              art: 'enemies/sd-1225-1a.webp',
              weak: ['electric'],
              resist: ['fire'],
              note: 'Switches between laser cannons and frag grenades for steady long-range attacks.',
            },
            {
              name: 'Guardian MK II',
              art: 'enemies/sd-1225-1b.webp',
              weak: ['electric'],
              resist: ['fire'],
              note: 'Hits hard up close and has ranged attacks. Next to another unit, some give fire support from range.',
            },
          ],
          enemiesNote: 'Both are weak to Electric.',
          weak: ['physical', 'ether'],
          resist: ['fire'],
          buffs: [
            {
              id: 'sd-1225-1',
              name: 'Room 1',
              text: [
                'Anomaly Agents’ ATK +15%.',
                'When an Agent inflicts Electric Attribute Anomaly, the squad’s Disorder DMG +40% and Anomaly Proficiency +40 for 15s (repeat triggers reset the duration).',
              ],
              favors: {
                specialty: { anomaly: 3, support: 1, stun: 0.5 },
                attribute: { physical: 2.5, ether: 2.5, electric: 2 },
                anomalyPair: true,
              },
            },
          ],
          // An Anomaly room built around Disorder: an Electric Anomaly (Kafka, Yanagi) turns the buff on.
          ranked: true,
          picks: [
            ['remielle-dan', 'aria', 'velina-airgid'],
            ['kafka', 'vivian-banshee', 'ukinami-yuzuha'],
            ['kafka', 'ukinami-yuzuha', 'nangong-yu'],
            ['aria', 'nangong-yu', 'sunna'],
            ['remielle-dan', 'alice-thymefield', 'velina-airgid'],
          ],
        },
        {
          // Two waves, with Special Offensive – Lightfoot Rover and Miasmic Trooper – Shieldguard.
          // Defensive Assists against its hand attacks Impair its spiked hammers: it loses its
          // damage reduction and takes more Daze.
          name: 'Metamorphosed – Tepes',
          art: 'enemies/sd-1211-1.webp',
          enemies: [
            {
              name: 'Special Offensive – Lightfoot Rover',
              art: 'enemies/sd-1211-1a.webp',
              weak: ['fire', 'electric'],
              resist: ['ice'],
              note: 'Summons two drones that fly near a target and self-destruct.',
            },
            {
              name: 'Miasmic Trooper – Shieldguard',
              art: 'enemies/sd-1225-2b.webp',
              weak: ['fire', 'electric'],
              resist: [],
              note: 'Its shield cuts the DMG and Daze it takes, and it counterattacks.',
            },
          ],
          weak: ['fire', 'electric'],
          resist: ['ice'],
          buffs: [
            {
              id: 'sd-1225-2',
              name: 'Room 2',
              text: [
                'Agents’ Fire DMG +30%.',
                'After an Armorer Agent uses an EX Special Attack, their DEF +10% and Sharp DMG +20%, and the whole squad’s Daze +20% for 15s (repeat triggers reset the duration).',
              ],
              favors: { specialty: { armorer: 3, stun: 1.5, support: 1 }, attribute: { fire: 3, electric: 2 } },
            },
          ],
          // A Fire or Electric Armorer room: Sunbringer or Claret, with a Fire Stunner.
          ranked: true,
          picks: [
            ['sunbringer', 'koleda-belobog', 'robin-hsr'],
            ['sunbringer', 'roxy-ifrita-pryce', 'robin-hsr'],
            ['claret-flint', 'koleda-belobog', 'alexandrina-sebastiane'],
            ['claret-flint', 'norma-hollowell', 'alexandrina-sebastiane'],
            ['sunbringer', 'claret-flint', 'robin-hsr'],
          ],
        },
        {
          // Two waves, with Ionized – Farbauti and Ionized – Dullahan. It opens Miasmic Fields at
          // set moments for a big area attack, and its skills get stronger while one is up.
          name: 'Miasmic – Thracian',
          art: 'enemies/sd-1225-3.webp',
          enemies: [
            {
              name: 'Ionized – Farbauti',
              art: 'enemies/sd-1225-3a.webp',
              weak: ['ether'],
              resist: ['ice'],
              note: 'Hammers with its arms, which can be Staggered with enough hits. Charges Energy, then leaps in.',
            },
            {
              name: 'Ionized – Dullahan',
              art: 'enemies/sd-1225-3b.webp',
              weak: ['ether'],
              resist: ['ice'],
              note: 'Charges a longsword stab that a high-level attack can interrupt. Some skills build Ether Energy for follow-up blasts.',
            },
          ],
          enemiesNote: 'Both are weak to Ether and resist Ice.',
          weak: ['wind', 'ether'],
          resist: ['electric'],
          buffs: [
            {
              id: 'sd-1225-3',
              name: 'Room 3',
              text: [
                'Agents’ Max HP +15%, and Sheer DMG +30%.',
                'After a Rupture Agent uses their Ultimate, CRIT DMG +30% for 20s (repeat triggers reset the duration).',
              ],
              favors: { specialty: { rupture: 3, stun: 1, support: 1 }, attribute: { ether: 3, wind: 2.5 } },
            },
          ],
          // A Rupture room: Yixuan (Ether, which every enemy here is weak to) or Starlight Billy.
          ranked: true,
          picks: [
            ['starlight-billy-kid', 'dialyn', 'lucia-elowen'],
            ['yixuan', 'ju-fufu', 'lucia-elowen'],
            ['banyue', 'ju-fufu', 'pan-yinhu'],
            ['yidhari-murphy', 'norma-hollowell', 'lucia-elowen'],
            ['starlight-billy-kid', 'pan-yinhu', 'lucia-elowen'],
          ],
        },
      ],
    },
  ],
};
