// Endgame modes for the Ethereals tab: the current Deadly Assault and Shiyu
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

export const DEADLY_ASSAULT = {
  id: '3.4.1',
  label: 'Deadly Assault 3.4.1',
  start: '2026-12-02',
  // The in-game timer read 15 days on 2 Dec.
  end: '2026-12-18',
  note: 'Pick one buff for each boss (the same buff can be picked more than once). An Agent can only be used against one boss per run.',
  // Score needed on each boss for 1, 2 and 3 stars (3 stars = S rank).
  stars: [6000, 14000, 20000],
  // The extra boss for players who earn all 9 stars.
  bonus: {
    title: 'Adversity',
    unlock: 'Unlocks once you earn all 9 stars (3 stars on each of the three bosses). Level 70, 3-minute limit; stars at 10,000, 20,000 and 30,000 points. Score = damage + Performance Points; your best score of the season is kept.',
    name: 'Integrated – Kusarikku',
    art: 'enemies/da-3-4-1-adversity.webp',
    weak: ['fire'],
    resist: [],
    mechanics: [
      'Suited to Armorer Agents.',
      'A Defensive Assist against its Rift Assault applies 1 stack of Exposed; Stunning it applies 2. Each stack makes it take 5% more Laceration DMG and raises the whole squad’s Sharp DMG by 15%, up to 4 stacks for 30s (repeat triggers reset the duration).',
    ],
    favors: { specialty: { armorer: 2 }, attribute: { fire: 1.5 } },
    // Armorer teams, as Exposed boosts Sharp and Laceration DMG.
    ranked: true,
    picks: [
      ['sunbringer', 'roxy-ifrita-pryce', 'robin-hsr'],
      ['claret-flint', 'roxy-ifrita-pryce', 'alexandrina-sebastiane'],
    ],
  },
  buffs: [
    {
      id: 'da-1',
      name: 'Temper',
      icon: 'enemies/da-3-4-1-buff-1.webp',
      text: [
        'Armorer Agents’ DEF increases by 7.5%, and their Fire DMG by 35%.',
        'When an Agent lands a CRIT, Laceration DMG increases by 10% for 5s. Repeated triggers reset the duration.',
      ],
      favors: { specialty: { armorer: 2 }, attribute: { fire: 2 } },
    },
    {
      id: 'da-2',
      name: 'Encircle',
      icon: 'enemies/da-3-4-1-buff-2.webp',
      text: [
        'Anomaly Agents’ ATK increases by 15%, and their Ice and Ether DMG by 30%.',
        'Anomaly Agents’ Disorder DMG increases by 35%, and their Abloom DMG by 20%.',
      ],
      favors: { specialty: { anomaly: 2 }, attribute: { ice: 1.5, ether: 1.5 }, anomalyPair: true },
    },
    {
      id: 'da-3',
      name: 'Blazing Oblivion',
      icon: 'enemies/da-3-4-1-buff-3.webp',
      text: [
        'Agents’ Fire DMG increases by 20%, and Fire Anomaly Buildup Rate by 10%.',
        'When an Agent deals Attribute Anomaly DMG and lands a CRIT, the whole squad’s Attribute Anomaly DMG increases by 20% for a short time.',
      ],
      favors: { specialty: { anomaly: 2 }, attribute: { fire: 2 }, anyAttribute: true },
    },
  ],
  bosses: [
    {
      id: 'da-3-4-1-1',
      name: 'Newborn Chain',
      type: 'Ethereal',
      isNew: true,
      about: 'An Armorer stage: Fractured Core boosts the squad’s Sharp DMG, and Anomaly DMG taken is cut by 40%.',
      tip: 'Defensive Assist its split clones’ attacks to knock them into the Creator Ritual Swords, and destroy every sword to stop its big attack.',
      gimmicks: [
        'It fights alongside split clones. When it summons two Creator Ritual Swords and charges up, Defensive Assist the clones’ attacks to knock them back and shatter the swords in their path; destroying all the swords stops its powerful attack.',
        'Breaking its enhanced part with a Defensive Assist, or Stunning a split clone, gives 1 stack of Fractured Core (max 2). Each stack raises its Stun DMG Multiplier by 10% and the whole squad’s Sharp DMG by 15%.',
        'It takes 40% less Anomaly DMG.',
        'Performance Points: 2,000 for Stunning a split clone, 2,000 for a Shutdown on its Control Skill and 1,500 per Creator Ritual Sword broken, up to 5,000.',
      ],
      art: 'enemies/da-3-4-1-1.webp',
      weak: ['fire'],
      resist: ['ice'],
      ranked: true,
      buff: 'da-1',
      picks: [
        ['sunbringer', 'roxy-ifrita-pryce', 'robin-hsr'],
        ['claret-flint', 'roxy-ifrita-pryce', 'alexandrina-sebastiane'],
      ],
    },
    {
      id: 'da-3-4-1-2',
      name: 'Phaethon of the Scorched Horizon',
      type: 'Ethereal',
      about: 'Suited to Anomaly Agents: every Anomaly you inflict strips its damage buff and makes it take more Abloom DMG.',
      tip: 'Keep inflicting Anomalies to strip Into Flames, and knock it down while it attacks in mid-air.',
      gimmicks: [
        'It reconstructs itself to copy different Etheric Irregularities. Gale Scorcher whips up tornadoes and puts it in Windswept; another Attribute Anomaly then triggers Vortex and leaves it Impaired.',
        'After it activates Gale Scorcher, it gains 5 stacks of Into Flames. Each stack raises its DMG dealt by 10% and cuts the CRIT DMG it takes by 25%.',
        'Each Anomaly you inflict removes 1 stack of Into Flames, and it then takes 10% more Abloom DMG for 15s (up to 3 stacks; repeat triggers reset the duration).',
        'Performance Points: 1,250 for Impairing it in Gale Scorcher state, 1,500 for striking it down while it attacks in mid-air, and 2,000 for a Shutdown on its Control Skill, up to 5,000.',
      ],
      art: 'enemies/da-3-4-1-2.webp',
      weak: ['ice', 'wind'],
      resist: ['physical'],
      ranked: true,
      buff: 'da-2',
      // Promeia's Ice Anomaly team, or the Angels of Delusion.
      picks: [
        ['promeia', 'ukinami-yuzuha', 'nangong-yu'],
        ['aria', 'nangong-yu', 'sunna'],
      ],
    },
    {
      id: 'da-3-4-1-3',
      name: 'Etheric Other – Truvia',
      type: 'Ethereal',
      isNew: true,
      about: 'Suited to Anomaly Agents: Anomalies build its Afterglow Marks, and its Wax Wings state makes it take more Attribute Anomaly DMG.',
      tip: 'Stack Anomalies to put it in Wax Wings (or Stun it), and Chain Parry its big skills.',
      gimmicks: [
        'It fights in human form with a longsword: watch for high-intensity skills that need a Chain Parry. Later it shifts into mermaid form, wields the sword as a staff and drags the Agent into the Singularity Leakage, raising a Corruptive Barrier and attacking with its clones.',
        'Attacks on it build Anomaly 10% faster. Each Attribute Anomaly gives it 1 Afterglow Mark; at 3 they’re used up and it enters Wax Wings for 30s.',
        'In Wax Wings it takes 30% more Attribute Anomaly DMG and takes an extra 5% Daze each time it gets an Attribute Anomaly. Stunning it puts it in Wax Wings straight away (or resets the timer).',
        'Performance Points: 1,000 per Chain Parry.',
      ],
      art: 'enemies/da-3-4-1-3.webp',
      weak: ['fire'],
      resist: ['ice'],
      ranked: true,
      buff: 'da-3',
      // Phoenix's Fire Anomaly team first; Burnice's as another Fire option.
      picks: [
        ['phoenix-reffaella', 'velina-airgid', 'remielle-dan'],
        ['burnice-white', 'alice-thymefield', 'ukinami-yuzuha'],
      ],
    },
  ],
};

export const SHIYU_DEFENSE = {
  id: '2026-11-27',
  label: 'Shiyu Defense: Critical Node',
  start: '2026-11-27',
  // Two-week rotation, like the last one (13–26 Nov).
  end: '2026-12-10',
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
          // Three waves, with City Guardboo, Airspace Patrolboo and Special Anti-Riotboo.
          name: 'Conqueror',
          art: 'enemies/sd-1127-1.webp',
          weak: ['electric', 'wind'],
          resist: ['physical'],
          buffs: [
            {
              id: 'sd-1127-1',
              name: 'Room 1',
              text: [
                'Attack Agents’ Wind DMG +30% and CRIT DMG +40%.',
                'After an Agent uses an EX Special Attack, attacks ignore 20% of the enemy’s Wind RES for 15s (repeat triggers reset the duration).',
              ],
              favors: { specialty: { attack: 3, stun: 1 }, attribute: { wind: 3, electric: 1.5 } },
            },
          ],
          // Made for Severian (Wind Attack); Electric Attack teams also hit its weakness.
          ranked: true,
          picks: [
            ['severian-lowell', 'roxy-ifrita-pryce', ['astra-yao', 'sunna']],
            ['severian-lowell', 'norma-hollowell', 'astra-yao'],
            ['asaba-harumasa', 'trigger', 'astra-yao'],
            ['soldier-0-anby', 'trigger', 'orphie-magnusson-and-magus'],
          ],
        },
        {
          // Two waves, with Lahmu and Doppelganger – Pulchra. (Doppelganger – Starlight – Billy was
          // listed here by mistake in the game's description; kept for later: weak to Fire and
          // Electric, resists Physical, art in enemies/doppelganger-starlight-billy.webp.)
          name: 'Miasmic – Terror Raptor',
          art: 'enemies/sd-1127-2.webp',
          weak: ['fire', 'electric'],
          resist: ['ether'],
          buffs: [
            {
              id: 'sd-1127-2',
              name: 'Room 2',
              text: [
                'Armorer Agents’ DEF +15%, and Sharp DMG +15%.',
                'When an Agent’s attack hits an enemy, it ignores 10% of the enemy’s Fire RES and Electric RES.',
              ],
              favors: { specialty: { armorer: 3, attack: 1, stun: 1 }, attribute: { fire: 2, electric: 2 } },
            },
          ],
          // An Armorer room: Claret, or Sunbringer once she's out (2 Dec); Fire Attack as a fallback.
          ranked: true,
          picks: [
            ['claret-flint', 'roxy-ifrita-pryce', 'alexandrina-sebastiane'],
            ['sunbringer', 'roxy-ifrita-pryce', 'robin-hsr'],
            ['claret-flint', 'norma-hollowell', 'alexandrina-sebastiane'],
            ['evelyn-chevalier', 'ju-fufu', 'astra-yao'],
          ],
        },
        {
          // Two waves, with Ionized – Farbauti and Ionized – Dullahan.
          name: 'Miasmic – Thracian',
          art: 'enemies/sd-1127-3.webp',
          weak: ['wind', 'ether'],
          resist: ['electric'],
          buffs: [
            {
              id: 'sd-1127-3',
              name: 'Room 3',
              text: [
                'Agents’ Anomaly Proficiency +30. After an enemy is Stunned, its Stun recovery rate drops by 10% for 15s (repeat triggers reset the duration).',
                'In Ether Veil, Agents’ ATK +15% and attacks ignore 20% of the enemy’s Ether RES.',
              ],
              favors: { specialty: { anomaly: 3, stun: 1 }, attribute: { ether: 2, wind: 2 }, anomalyPair: true },
            },
          ],
          // Ether or Wind Anomaly; Nangong Yu and Sunna both bring Ether Veil.
          ranked: true,
          picks: [
            ['aria', 'nangong-yu', 'sunna'],
            ['aria', 'nangong-yu', 'ukinami-yuzuha'],
            ['vivian-banshee', 'jane-doe', 'ukinami-yuzuha'],
            ['velina-airgid', 'remielle-dan', 'ukinami-yuzuha'],
          ],
        },
      ],
    },
  ],
};
