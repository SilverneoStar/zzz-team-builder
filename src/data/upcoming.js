// What's known about upcoming Agents before release: teams shown by HoYoverse
// (official reveals, livestream gameplay) and teams that follow from them, plus
// the expected build style. Replaced by the full build data once they're out.
export const UPCOMING = {

  cecilia: {
    // Kit from the 3.5 beta shared by fan sites (hidden with beta info off).
    // Build and teams are estimates from her kit.
    beta: true,
    bangboo: ['biggest-fan', 'booressure'],
    style:
      'Wind Support who boosts the squad’s ATK and CRIT DMG and follows up from off-field. Her squad ATK buff grows with her initial CRIT Rate, so build CRIT Rate to 100% on the Agent screen.',
    trial: {
      source: 'Beta + estimate',
      fourPiece: ['moonlight-lullaby', 'swing-jazz'],
      twoPiece: ['woodpecker-electro', 'swing-jazz', 'hormone-punk'],
      main: { 4: 'CRIT Rate', 5: 'ATK % > Wind DMG', 6: 'Energy Regen > ATK %' },
      substats: 'CRIT Rate > ATK % > Energy Regen > ATK (estimate)',
      skills: ['core', 'special', 'chain', 'basic', 'assist', 'dodge'],
      targets: [
        'Initial CRIT Rate 100% (Agent screen): each 1% above 50% gives the squad +24 ATK, up to +1,200 on top of the base +400',
      ],
      notes: [
        'Her Core Skill already gives +14.4% CRIT Rate; Woodpecker Electro 2-piece and a CRIT Rate disc 4 cover most of the rest.',
        'EX Special Attack 01 gives the squad the Brigade Buff (CRIT DMG +30% for 30s) and sends her off-field to follow up when the on-field Agent Perfect Dodges, uses an Assist Follow-Up or attacks.',
        'With an Attack or Stun squadmate (or another Angel of Delusion), her EX Specials raise the target’s Stun DMG Multiplier by 25%.',
      ],
    },
    teams: [
      { members: ['cecilia', 'aria', 'nangong-yu'], source: 'Estimate · Angels of Delusion' },
      { members: ['cecilia', 'severian-lowell', 'nangong-yu'], source: 'Estimate · Wind Attack Agent and Stunner' },
      { members: ['cecilia', 'ye-shunguang', 'dialyn'], source: 'Estimate · CRIT-heavy Attack Agent and Stunner' },
    ],
  },

  'hugie-hermond': {
    // Only her Agent Record (New Eridu Archives) is out so far.
    style: 'Ice Rupture Agent from the Ridu Times. Her kit hasn’t been shown yet.',
  },


  kafka: {
    // Default Bangboo for her teams until a better fit is known.
    bangboo: ['booressure', 'snap'],
    // Kit shown in the 3.4 Special Program (Hunter's Overture, Lightning Surge,
    // Disorder); build from beta information shared by fan sites.
    style:
      'Electric Anomaly Agent built around Disorder. In Hunter’s Overture she chooses slashes (direct DMG) or shots (faster Anomaly buildup); slashes on an Anomaly-afflicted enemy trigger Lightning Surge. Build Anomaly Proficiency, with enough Energy Regen to keep EX Specials coming.',
    engines: ['kafka-signature', 'timeweaver', 'fusion-compiler', 'weeping-gemini', 'rainforest-gourmet', 'electro-lip-gloss'],
    trial: {
      source: 'Beta + estimate',
      fourPiece: ['freedom-blues', 'chaos-jazz'],
      twoPiece: ['swing-jazz', 'moonlight-lullaby', 'freedom-blues'],
      main: { 4: 'Anomaly Proficiency', 5: 'Electric DMG > ATK %', 6: 'Energy Regen > ATK %' },
      substats: 'Anomaly Proficiency > ATK % > PEN (estimate)',
      skills: ['core', 'special', 'basic', 'chain', 'assist', 'dodge'],
      notes: [
        'Her EX Special Attacks are the centre of her kit, so Energy Regen keeps them coming; each 0.12 Energy Regen above 1.2 also gives +10 Anomaly Mastery (up to +140).',
        'Recitative (Basic Attack in Hunter’s Overture) and Aria (Special Attack) each give 15 Improvised Performance; at 90, hold Basic Attack for Discordant Echo and its Polarity Disorder.',
        'Her Core Passive gives the whole squad’s Disorder DMG an extra 40% Stun DMG Multiplier on enemies that aren’t Stunned (and at least 140% on Stunned ones), so Disorder teams get the most from her.',
        'Freedom Blues 4-piece cuts the enemy’s Anomaly Buildup RES after her EX Special hits; Chaos Jazz is the personal-damage option.',
        'Her signature, Requiem Araneae, is also in the Filmgoer Thank-You Gift’s W-Engine choice.',
      ],
    },
    teams: [
      { members: ['kafka', 'ukinami-yuzuha', 'nangong-yu'], source: 'Beta clears' },
      { members: ['kafka', 'vivian-banshee', 'ukinami-yuzuha'], source: 'Beta clears' },
      { members: ['kafka', 'remielle-dan', 'ukinami-yuzuha'], source: 'Beta clears' },
      { members: ['kafka', 'velina-airgid', 'remielle-dan'], source: 'Estimate · like Aria and Phoenix' },
      { members: ['kafka', 'velina-airgid', 'ukinami-yuzuha'], source: 'Estimate · like Yanagi and Promeia' },
      { members: ['kafka', 'nangong-yu', 'sunna'], source: 'Estimate · like Aria' },
    ],
  },

  sunbringer: {
    // From beta information shared by fan sites (marked Beta on the site).
    // Parts not shown in the beta (alternatives, substats, skill order, ranges,
    // how to play) are estimates from her kit and from Claret, who builds alike.
    style:
      'Armorer whose Sharp DMG scales with DEF. Build CRIT Rate, Fire DMG and DEF: her Core Passive turns CRIT DMG into extra CRIT Rate.',
    // Her signature, then DEF and CRIT Rate Armorer W-Engines (estimate).
    engines: ['sunbringer-signature', 'crimson-thirst', 'bloodmarrow-coffer', 'candlelit-scheme', 'catty-luck'],
    trial: {
      source: 'Beta + estimate',
      fourPiece: ['rank-stele', 'thorned-rose'],
      twoPiece: ['soul-rock', 'thorned-rose', 'branch-and-blade-song', 'woodpecker-electro', 'inferno-metal'],
      main: { 4: 'CRIT Rate > CRIT DMG', 5: 'Fire DMG > PEN Ratio', 6: 'DEF %' },
      substats: 'CRIT Rate > CRIT DMG > DEF % > PEN > DEF (estimate)',
      skills: ['core', 'special', 'chain', 'basic', 'assist', 'dodge'],
      targets: [
        'DEF about 2,200–2,400+, like Claret',
        'CRIT Rate 120%+ in combat: Armorers roll CRIT twice (up to 200%), and Eternal Day adds +40%',
      ],
      notes: [
        '4-piece Monument of the Star plus 2-piece Soul Rock gives +32% DEF in total.',
        'Thorned Rose is the stand-in 4-piece until Monument of the Star is farmed: DMG +15%, and more CRIT Rate once her DEF is high.',
        'Eternal Day gives +40% CRIT Rate in combat, and each 1% CRIT DMG adds 0.35% CRIT Rate, so CRIT DMG is never wasted on her.',
        'Maim from other Armorer Agents (like Claret) feeds her Wishfire.',
      ],
      guide: [
        'Open with an EX Special Attack: it switches on her signature’s Enhance (Fire DMG +20%, Fire Sharp DMG +10%) for 25s. Use another before it runs out.',
        'Bring Robin in first so her shield is up: with her signature, every shield gives the squad Laceration DMG +16%.',
        'Let the Stunner build Daze. Roxy with Bloodwing Nocturne gives the whole squad Sharp DMG +8% when she uses an EX Special or Chain Attack at 50%+ CRIT Rate.',
        'Spend the Stun window on Sunbringer: Chain Attack, Ultimate, then EX Specials.',
        'With Claret as the third member, Claret’s Maim feeds Sunbringer’s Wishfire, and Sunbringer’s All Wishes United (Laceration DMG +25%) boosts Claret back.',
      ],
    },
    teams: [
      // HoYoverse's own picks from the Sunbringer drip marketing (Nov 26, 2026).
      { members: ['sunbringer', 'robin-hsr', 'roxy-ifrita-pryce'], source: 'Official' },
      { members: ['sunbringer', 'robin-hsr', 'norma-hollowell'], source: 'Official' },
      { members: ['sunbringer', 'robin-hsr', 'trigger'], source: 'Official' },
      // Beta test teams, best score first. Robin's and Sunbringer's abilities both switch on
      // with the third member, so the third member and their setup decide the order.
      { members: ['sunbringer', 'ju-fufu', 'robin-hsr'], source: 'Beta test', setup: 'Ju Fufu with her Potential unlocked and Norma’s Chief Sidekick', potential: ['ju-fufu'], gear: { 'ju-fufu': 'chief-sidekick' } },
      { members: ['sunbringer', 'roxy-ifrita-pryce', 'robin-hsr'], source: 'Beta test', setup: 'Roxy with her signature Crimson Moon Casket and the new 3.4 Drive Disc set Bloodwing Nocturne', setupArt: 'discs/crimson-wing-nocturne.webp', gear: { 'roxy-ifrita-pryce': 'crimson-moon-casket' } },
      { members: ['sunbringer', 'norma-hollowell', 'robin-hsr'], source: 'Beta test', setup: 'Norma with her signature Chief Sidekick (also seen in 3.4 gameplay)', gear: { 'norma-hollowell': 'chief-sidekick' } },
      { members: ['sunbringer', 'ju-fufu', 'robin-hsr'], source: 'Beta test', setup: 'Ju Fufu with her Potential unlocked and her signature Roaring Fur-nace', potential: ['ju-fufu'], gear: { 'ju-fufu': 'roaring-fur-nace' } },
      { members: ['sunbringer', 'claret-flint', 'robin-hsr'], source: 'Beta test' },
    ],
  },

  'robin-hsr': {
    // From beta information shared by fan sites (marked Beta on the site); her roles, teams,
    // Rhythmic Resonance and her signature's name and stats confirmed by HoYoverse (Nov 27, 2026).
    // Alternatives, substats, skill order, ranges and how to play are estimates.
    // Default Bangboo for her teams until a better fit is known.
    bangboo: ['booressure', 'snap'],
    style:
      'Ether Defense Agent who shields the squad from off-field and buffs shielded Agents\u2019 DMG. Her shields and hits scale with Max HP, so build HP.',
    engines: ['robin-hsr-signature', 'half-sugar-bunny', 'original-transmorpher', 'bunny-band', 'spring-embrace'],
    trial: {
      source: 'Beta + estimate',
      fourPiece: ['bunny-in-wonderland', 'proto-punk'],
      twoPiece: ['yunkui-tales', 'swing-jazz', 'proto-punk'],
      main: { 4: 'HP % > CRIT Rate', 5: 'HP % > Ether DMG', 6: 'HP % > Energy Regen' },
      substats: 'HP % > HP > CRIT Rate > CRIT DMG (estimate)',
      skills: ['core', 'special', 'assist', 'chain', 'basic', 'dodge'],
      targets: [
        'Max HP as high as you can: her shields and hits scale with it',
        'Enough Energy for Seismic Chorus (her EX Special): Swing Jazz 2-piece or Energy Regen on slot 6 if she runs short',
      ],
      notes: [
        'She works mostly off-field: All Voices Sing With Me puts her in Backstage Concerto, her Aftershocks build Starglow, and Moment of Starglow brings her back in at 120.',
        'Use Swing Jazz instead of Yunkui Tales if she runs short of Energy for Seismic Chorus.',
        'Proto Punk is the fallback 4-piece: it also rewards Defensive Assists, and its 2-piece makes shields 15% stronger.',
        'Pairs well with Armorer Agents: their Maim gives her Energy.',
      ],
      guide: [
        'Start with Robin: use her EX Special Attack to shield the squad (this also builds Bunny in Wonderland stacks), then switch out.',
        'All Voices Sing With Me puts her in Backstage Concerto. While the on-field Agent attacks, her Aftershocks hit and build Starglow.',
        'At 120 Starglow, Moment of Starglow brings her back: refresh the shield and switch out again.',
        'Keep both signature buffs running: each shield gives the squad Laceration DMG +16%, and each Aftershock squad DMG +10% (up to 2 stacks).',
        'Her best partners are Armorers like Sunbringer and Claret: their Maim gives her Energy, and her Laceration buff boosts their damage.',
      ],
    },
    teams: [
      // HoYoverse's own picks from the Robin drip marketing (Nov 27, 2026).
      { members: ['robin-hsr', 'sunbringer', 'norma-hollowell'], source: 'Official' },
      { members: ['robin-hsr', 'claret-flint', 'roxy-ifrita-pryce'], source: 'Official' },
      // Beta test teams, best score first. Robin's and Sunbringer's abilities both switch on
      // with the third member, so the third member and their setup decide the order.
      { members: ['sunbringer', 'ju-fufu', 'robin-hsr'], source: 'Beta test', setup: 'Ju Fufu with her Potential unlocked and Norma’s Chief Sidekick', potential: ['ju-fufu'], gear: { 'ju-fufu': 'chief-sidekick' } },
      { members: ['sunbringer', 'roxy-ifrita-pryce', 'robin-hsr'], source: 'Beta test', setup: 'Roxy with her signature Crimson Moon Casket and the new 3.4 Drive Disc set Bloodwing Nocturne', setupArt: 'discs/crimson-wing-nocturne.webp', gear: { 'roxy-ifrita-pryce': 'crimson-moon-casket' } },
      { members: ['sunbringer', 'norma-hollowell', 'robin-hsr'], source: 'Beta test', setup: 'Norma with her signature Chief Sidekick (also seen in 3.4 gameplay)', gear: { 'norma-hollowell': 'chief-sidekick' } },
      { members: ['sunbringer', 'ju-fufu', 'robin-hsr'], source: 'Beta test', setup: 'Ju Fufu with her Potential unlocked and her signature Roaring Fur-nace', potential: ['ju-fufu'], gear: { 'ju-fufu': 'roaring-fur-nace' } },
      { members: ['sunbringer', 'claret-flint', 'robin-hsr'], source: 'Beta test' },
      { members: ['kafka', 'nangong-yu', 'robin-hsr'], source: 'Estimate · collab pair' },
    ],
  },
};
