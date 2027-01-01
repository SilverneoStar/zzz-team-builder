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
  id: '3.4.3',
  label: 'Deadly Assault 3.4.3',
  start: '2027-01-01',
  // The in-game timer read 13 days on 1 Jan.
  end: '2027-01-15',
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
    // Same boss as 3.4.2. Armorer (Sunbringer or Claret) or Anomaly (Phoenix, or Kafka) teams.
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
      name: 'Peak',
      icon: 'enemies/da-3-4-3-buff-1.webp',
      text: [
        'With a Defense Agent in the squad, the whole squad’s DEF rises by 15% and its attacks ignore 10% of the enemy’s Fire DMG RES (no stacking).',
        'When an Armorer Agent lands a critical hit, they restore 300 Decibels and their Sharp DMG rises by 15% for 15s. The Decibels can come once every 15s.',
      ],
      favors: { specialty: { armorer: 2, defense: 1.5 }, attribute: { fire: 1 } },
    },
    {
      id: 'da-2',
      name: 'Ionize',
      icon: 'enemies/da-3-4-3-buff-2.webp',
      text: [
        'Anomaly Agents deal 10% more Attribute Anomaly DMG and 30% more Disorder DMG.',
        'When an Agent inflicts an Electric Anomaly, the enemy’s DEF drops by 25% and its All-Attribute DMG RES by 10% for 15s. Repeated triggers reset the duration.',
      ],
      favors: { specialty: { anomaly: 2 }, attribute: { electric: 2 }, anyAttribute: true },
    },
    {
      id: 'da-3',
      name: 'Flame Bloom',
      icon: 'enemies/da-3-4-3-buff-3.webp',
      text: [
        'Anomaly Agents build Fire and Ether Anomaly 15% faster.',
        'When an Agent’s Attribute Anomaly DMG lands a critical hit, the whole squad restores 20 Energy and gains 15% Attribute Anomaly DMG for 20s. This can trigger once every 20s.',
      ],
      favors: { specialty: { anomaly: 2 }, attribute: { fire: 1.5, ether: 1.5 } },
    },
  ],
  bosses: [
    {
      id: 'da-3-4-3-1',
      name: 'Kusarikku',
      type: 'Ethereal',
      about: 'Suited to Armorer Agents: Defensive Assists and Stuns stack Exposed, raising the Laceration DMG it takes. Attribute Anomaly DMG does 40% less.',
      tip: 'Once its Corruptive Barrier is up, counter every Rift Assault with a Defensive Assist, then Stun it for 2 more Exposed stacks.',
      gimmicks: [
        'Once it smashes the spatial fissures with its Meteor Hammer and raises its Corruptive Barrier, it keeps slipping into the fissures for Rift Assaults. Counter them with Defensive Assists.',
        'It takes 40% less Attribute Anomaly DMG.',
        'A Defensive Assist against its Rift Assault applies 1 stack of Exposed, and Stunning it applies 2. Each stack makes it take 15% more Laceration DMG, up to 4 stacks for 40s (repeated triggers reset the duration).',
        'Performance Points: 1,000 for countering a Rift Assault with a Defensive Assist during its Corruptive Barrier and leaving it Impaired, 700 per Rift Assault countered with a Defensive Assist, and more for a Shutdown on its Control Skill.',
      ],
      art: 'enemies/da-3-4-3-1.webp',
      weak: ['fire', 'electric'],
      resist: ['ice'],
      suits: ['armorer'],
      tough: [{ specialty: 'anomaly', text: 'It takes 40% less Attribute Anomaly DMG' }],
      planner: [
        { kind: 'taken', dmg: 'sharp', value: 60, needs: 'armorer', text: 'Exposed: up to 60% more Laceration DMG taken (4 stacks).' },
        { kind: 'barrier', text: 'Corruptive Barrier: counter its Rift Assaults with Defensive Assists.' },
      ],
      ranked: true,
      buff: 'da-1',
      // HoYoverse's Inter-Knot picks: Sunbringer with Robin and a Stunner, then Ye Shunguang or Claret.
      picks: [
        ['sunbringer', 'ju-fufu', 'robin-hsr'],
        ['sunbringer', 'trigger', 'robin-hsr'],
        ['sunbringer', 'roxy-ifrita-pryce', 'robin-hsr'],
        ['ye-shunguang', 'dialyn', 'zhao'],
        ['claret-flint', 'roxy-ifrita-pryce', 'alexandrina-sebastiane'],
      ],
    },
    {
      id: 'da-3-4-3-2',
      name: 'Autonomous Assault Unit – Typhon Destroyer',
      type: 'Machine',
      about: 'Electric and Wind weak: Defensive Assists stack Overwhelmed for more Daze, and it takes more Chain Attack and Ultimate DMG while Stunned.',
      tip: 'Land Defensive Assists to stack Overwhelmed, Stun it, then spend Chain Attacks and Ultimates. Assist Points are free here.',
      gimmicks: [
        'It chains even stronger combos, and most of its skills can’t be countered with Perfect Assists.',
        'A Defensive Assist hit gives it 1 stack of Overwhelmed, and 3 Defensive Assist hits that leave it Impaired give 3. Each stack raises Daze by 15%, and Chain Attack and Ultimate DMG it takes while Stunned by 10%.',
        'While charging it repairs its Impaired parts and resets the Impairment level, and it clears Overwhelmed when it recovers from a Stun.',
        'Assist Points aren’t used up in this battle.',
      ],
      art: 'enemies/da-3-4-3-2.webp',
      weak: ['electric', 'wind'],
      resist: ['fire'],
      planner: [
        { kind: 'taken', dmg: 'any', value: 30, needs: 'stun', text: 'Overwhelmed: Chain Attacks and Ultimates deal up to 30% more while it’s Stunned.' },
      ],
      ranked: true,
      buff: 'da-2',
      // HoYoverse's Inter-Knot picks: Kafka's Electric Disorder, Sigrid, or Cissia with Norma.
      picks: [
        ['kafka', 'vivian-banshee', 'ukinami-yuzuha'],
        ['sigrid-de-lazur', 'dialyn', 'astra-yao'],
        ['cissia', 'norma-hollowell', 'alexandrina-sebastiane'],
        ['cissia', 'norma-hollowell', 'astra-yao'],
        ['kafka', 'vivian-banshee', 'remielle-dan'],
      ],
    },
    {
      id: 'da-3-4-3-3',
      name: 'Etheric Other – Truvia',
      type: 'Ethereal',
      about: 'Suited to Anomaly Agents: Anomalies build its Afterglow Marks, and its Wax Wings state makes it take more Attribute Anomaly DMG.',
      tip: 'Stack Anomalies to put it in Wax Wings (or Stun it), and Chain Parry its big skills.',
      gimmicks: [
        'It fights in human form with a longsword: watch for high-intensity skills that need a Chain Parry. Later it shifts into mermaid form and wields the sword the other way round.',
        'Attacks on it build Anomaly 10% faster. Each Attribute Anomaly gives it 1 Afterglow Mark. At 3 they’re used up and it enters Wax Wings for 30s.',
        'In Wax Wings it takes 30% more Attribute Anomaly DMG and takes an extra 5% Daze each time it gets an Attribute Anomaly. Stunning it puts it in Wax Wings straight away (or resets the timer).',
      ],
      art: 'enemies/da-3-4-3-3.webp',
      weak: ['fire'],
      resist: ['ice'],
      suits: ['anomaly'],
      planner: [
        { kind: 'taken', dmg: 'anomaly', value: 30, needs: 'anomaly', text: 'Wax Wings: 30% more Attribute Anomaly DMG taken for 30s.' },
      ],
      ranked: true,
      buff: 'da-3',
      // HoYoverse's Inter-Knot picks: Remielle and Velina with a Fire, Physical or Ether Anomaly Agent.
      picks: [
        ['remielle-dan', 'burnice-white', 'velina-airgid'],
        ['remielle-dan', 'jane-doe', 'velina-airgid'],
        ['remielle-dan', 'phoenix-reffaella', 'velina-airgid'],
        ['remielle-dan', 'aria', 'velina-airgid'],
        ['velina-airgid', 'ukinami-yuzuha', 'phoenix-reffaella'],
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
