// What's known about upcoming Agents before release: teams shown by HoYoverse
// (official reveals, livestream gameplay) and teams that follow from them, plus
// the expected build style. Replaced by the full build data once they're out.
export const UPCOMING = {

  cecilia: {
    // Kit from the 3.5 beta shared by fan sites (hidden with beta info off).
    // Build and teams are estimates modelled on Sunna and Lucia, the off-field
    // Supports she plays most like, plus her CRIT Rate-based ATK buff.
    beta: true,
    bangboo: ['biggest-fan', 'booressure'],
    style:
      'Wind Support who boosts the squad’s ATK and CRIT DMG, like Sunna, and follows up from off-field with Aftershocks, like Lucia, so she may play as an Attack-leaning Support. Her squad ATK buff grows with her initial CRIT Rate, so build CRIT Rate to 100% on the Agent screen.',
    // Sunna's and Lucia's shared picks; their signatures are left out.
    engines: ['weeping-cradle', 'kaboom-the-cannon', 'unfettered-game-ball', 'the-vault'],
    trial: {
      source: 'Beta + estimate · like Sunna and Lucia',
      fourPiece: ['moonlight-lullaby', 'swing-jazz'],
      twoPiece: ['woodpecker-electro', 'swing-jazz', 'astral-voice'],
      main: { 4: 'CRIT Rate', 5: 'ATK % > Wind DMG', 6: 'Energy Regen > ATK %' },
      substats: 'CRIT Rate > ATK % > CRIT DMG > Energy Regen > ATK (estimate)',
      skills: ['core', 'special', 'chain', 'basic', 'assist', 'dodge'],
      targets: [
        'Initial CRIT Rate 100% (Agent screen): each 1% above 50% gives the squad +18 ATK, up to +900 on top of the base +250',
      ],
      notes: [
        'HoYoverse’s role card (3.5 Special Program): pairs well with Attack Agents, gives teammates a massive DMG buff, raises the enemy’s Stun DMG Multiplier and can activate Ether Veil. Her signature W-Engine is Seadream Pearl (Phase 1 of 3.5).',
        'Discs and W-Engines follow Sunna and Lucia: Moonlight Lullaby 4-piece (or Swing Jazz) and Energy Regen on slot 6, so her EX Specials keep coming.',
        'Where they build ATK or HP, she builds CRIT Rate instead: her Core Skill gives +14.4%, and Woodpecker Electro 2-piece and a CRIT Rate disc 4 cover most of the rest.',
        'EX Special Attack 01 gives the squad the Brigade Buff (CRIT DMG +30% for 30s) and sends her off-field to follow up when the on-field Agent Perfect Dodges, uses an Assist Follow-Up or attacks.',
        'Those follow-ups are Aftershocks, like Lucia’s, so she also deals real damage of her own: if she ends up an Attack-leaning Support, ATK % on slot 5 and CRIT DMG substats matter more. Aftershock teams (Soldier 0 – Anby, Orphie) boost them.',
        'With an Attack or Stun squadmate (or another Angel of Delusion), her EX Specials raise the target’s Stun DMG Multiplier by 25%, and when Cleanse triggers the squad’s DMG goes up 15%.',
        'Kit V2 lowered her squad ATK buff (base +400 to +250, and +24 to +18 ATK per 1% CRIT Rate, up to +900), so 100% initial CRIT Rate is still where it maxes out.',
      ],
    },
    teams: [
      { members: ['cecilia', 'aria', 'nangong-yu'], source: 'Estimate · Angels of Delusion, like Sunna' },
      { members: ['cecilia', 'ye-shunguang', 'dialyn'], source: 'Estimate · like Sunna' },
      { members: ['cecilia', 'sigrid-de-lazur', 'norma-hollowell'], source: 'Estimate · like Sunna' },
      { members: ['cecilia', 'soldier-0-anby', 'trigger'], source: 'Estimate · Aftershock team, like Lucia' },
      { members: ['cecilia', 'orphie-magnusson-and-magus', 'trigger'], source: 'Estimate · Aftershock team, like Lucia' },
      { members: ['cecilia', 'severian-lowell', 'nangong-yu'], source: 'Estimate · Wind Attack Agent' },
    ],
  },

  'hugie-hermond': {
    // Kit from the 3.5 beta (Kit V1) shared by fan sites (hidden with beta info off).
    // Discs and W-Engines still follow Yidhari, the other Ice Rupture Agent,
    // with HP pushed to 19,500 for her Additional Ability.
    beta: true,
    bangboo: ['miss-esme', 'penguinboo'],
    style:
      'Ice Rupture Agent from the Ridu Times who fights in the air: her Basic Attacks lift her into Flight, and her aerial EX Specials spend her own HP for damage and heal it back. With a Support, Stun or Defense teammate, every 500 base HP over 12,000 turns into +4% CRIT Rate, so build HP to 19,500 for the full +60%, then CRIT DMG.',
    // Yidhari's Rupture picks, led by her signature Kraken's Cradle (Ice Rupture, like
    // Hugie) as the best fit until Hugie's own signature is shown.
    engines: ['krakens-cradle', 'qingming-birdcage', 'cauldron-of-clarity', 'radiowave-journey', 'puzzle-sphere'],
    trial: {
      source: 'Beta + estimate · gear like Yidhari',
      fourPiece: ['yunkui-tales'],
      twoPiece: ['branch-and-blade-song', 'woodpecker-electro', 'polar-metal'],
      main: { 4: 'CRIT DMG', 5: 'Ice DMG / HP %', 6: 'HP %' },
      substats: 'HP % (to 19,500) > CRIT DMG > HP > CRIT Rate (estimate)',
      skills: ['core', 'special', 'chain', 'basic', 'assist', 'dodge'],
      targets: ['Base HP 19,500 (Agent screen): each 500 over 12,000 gives +4% CRIT Rate, up to +60%'],
      notes: [
        'HoYoverse’s role card (3.5 Special Program): raises her CRIT Rate based on Max HP, can unleash a powerful, precise attack in midair, and deals burst damage with her Ultimate when an enemy is Stunned. Her signature W-Engine is Featherveil Bite (Phase 2 of 3.5).',
        'Her Additional Ability turns HP into CRIT Rate (with a Support, Stun or Defense teammate), so HP % comes before CRIT Rate: at 19,500 base HP she gets the full +60%, and disc 4 can go CRIT DMG.',
        'Her aerial EX Specials cost 10% of her Max HP per hit (only above 30% HP) and her Enhanced EXs heal 30% and 10% back, so a bigger HP pool also keeps her flying longer.',
        'Her Ultimate fills Combo to 6 and starts Burst for up to 6s: Basic Attack chains on its own, ignores the HP limit and refunds the HP spent.',
        'She keeps Flight when switched out, and her Entry Skill fires on its own when she joins combat (it counts as a Quick Assist).',
        'Discs and W-Engines are still Yidhari’s (the other Ice Rupture Agent) until Hugie’s own signature and full kit are out.',
      ],
    },
    teams: [
      { members: ['hugie-hermond', 'dialyn', 'lucia-elowen'], source: 'Estimate · like Yidhari' },
      { members: ['hugie-hermond', 'ju-fufu', 'lucia-elowen'], source: 'Estimate · like Yidhari' },
      { members: ['hugie-hermond', 'lucia-elowen', 'astra-yao'], source: 'Estimate · like Yidhari' },
      { members: ['hugie-hermond', 'von-lycaon', 'lucia-elowen'], source: 'Estimate · like Yidhari' },
      { members: ['hugie-hermond', 'lighter', 'lucia-elowen'], source: 'Estimate · like Yidhari' },
    ],
  },

  kafka: {
    // Default Bangboo for her teams until a better fit is known.
    bangboo: ['booressure', 'snap', 'pam'],
    // Kit shown in the 3.4 Special Program (Hunter's Overture, Lightning Surge,
    // Disorder); build from beta information shared by fan sites.
    style:
      'Electric Anomaly Agent built around Disorder. In Hunter’s Overture she chooses slashes (direct DMG) or shots (faster Anomaly buildup). Slashes on an Anomaly-afflicted enemy trigger Lightning Surge. Build Anomaly Proficiency, with enough Energy Regen to keep EX Specials coming.',
    // W-Engine order and 4-piece picks: community build guides (Dec 2026) and
    // post-release usage and guides (Jan 2027), see SOURCES.md.
    engines: ['kafka-signature', 'timeweaver', 'joyau-dore', 'weeping-gemini', 'fusion-compiler', 'rainforest-gourmet', 'electro-lip-gloss'],
    trial: {
      source: 'Beta + community guides',
      fourPiece: ['freedom-blues', 'chaos-jazz', 'feathered-fate', 'thunder-metal'],
      twoPiece: ['swing-jazz', 'moonlight-lullaby', 'chaos-jazz', 'freedom-blues', 'thunder-metal'],
      main: { 4: 'Anomaly Proficiency', 5: 'Electric DMG / PEN Ratio / ATK %', 6: 'Energy Regen / Anomaly Mastery' },
      substats: 'Anomaly Proficiency > ATK % > PEN > ATK',
      skills: ['core', 'special', 'chain', 'basic', 'assist', 'dodge'],
      notes: [
        'Most of her damage comes from Disorder (mainly off Shock), not her own hits, so Anomaly Proficiency is her main stat.',
        'Her EX Special Attacks are the centre of her kit, so Energy Regen keeps them coming. Each 0.12 Energy Regen above 1.2 also gives +10 Anomaly Mastery, up to +140 at 2.88 Energy Regen, so there is no gain past that.',
        'Recitative (Basic Attack in Hunter’s Overture) and Aria (Special Attack) each give 15 Improvised Performance. At 90, hold Basic Attack for Discordant Echo and its Polarity Disorder.',
        'Her Core Passive gives the whole squad’s Disorder DMG an extra 40% Stun DMG Multiplier on enemies that aren’t Stunned (and at least 140% on Stunned ones), so Disorder teams get the most from her.',
        'Without her signature, Freedom Blues 4-piece is the pick: it cuts the enemy’s Anomaly Buildup RES after her EX Special hits, with an Energy Regen 2-piece.',
        'With Requiem Araneae, her Energy Regen reaches 2.88 (signature, Energy Regen disc 6 and an Energy Regen 2-piece) for the full +140 Anomaly Mastery, so Chaos Jazz, Feathered Fate and Freedom Blues 4-piece are about equal: use the one with the best substats. Chaos Jazz is the most used in Deadly Assault. Thunder Metal 4-piece also works.',
        'Her signature, Requiem Araneae, is also in the Filmgoer Thank-You Gift’s W-Engine choice.',
        'Her Additional Ability needs a Support or Anomaly Agent in the squad: her Shock lasts longer, Discordant Echo can extend Electric Anomaly past its usual cap, and her Anomaly Mastery rises with her starting Energy Regen.',
      ],
    },
    teams: [
      // HoYoverse's own picks (Kafka Agent posts, Dec 2026) first.
      { members: ['kafka', 'vivian-banshee', 'ukinami-yuzuha'], source: 'HoYoverse · Vivian with Potential' },
      { members: ['kafka', 'vivian-banshee', 'remielle-dan'], source: 'HoYoverse · Vivian with Potential' },
      { members: ['kafka', 'nangong-yu', 'ukinami-yuzuha'], source: 'HoYoverse' },
      { members: ['kafka', 'velina-airgid', 'remielle-dan'], source: 'Community guides · top score' },
      { members: ['kafka', 'burnice-white', 'remielle-dan'], source: 'Community guides · Fire' },
      { members: ['kafka', 'velina-airgid', 'ukinami-yuzuha'], source: 'Community guides · Wind' },
      { members: ['kafka', 'alice-thymefield', 'remielle-dan'], source: 'Community guides · Physical' },
      { members: ['kafka', 'alice-thymefield', 'ukinami-yuzuha'], source: 'Community guides · Physical' },
      { members: ['kafka', 'nangong-yu', 'alexandrina-sebastiane'], source: 'Community guides · Hypercarry' },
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
      // 2-piece: DEF % or CRIT Rate only.
      twoPiece: ['soul-rock', 'thorned-rose', 'woodpecker-electro'],
      main: { 4: 'CRIT Rate > CRIT DMG', 5: 'Fire DMG > PEN Ratio', 6: 'DEF %' },
      substats: 'CRIT Rate (to 128%) > DEF % > CRIT DMG > PEN > DEF',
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
    // The Guide card's teams, set by hand. Robin counts as F2P: a free copy is given.
    cardTeams: [
      { tier: 'premium', team: ['sunbringer', 'robin-hsr', 'roxy-ifrita-pryce'] },
      { tier: 'solid', team: ['sunbringer', 'robin-hsr', 'claret-flint'] },
      { tier: 'solid', team: ['sunbringer', 'robin-hsr', 'norma-hollowell'] },
      { tier: 'f2p', team: ['sunbringer', 'robin-hsr', 'koleda-belobog'] },
    ],
    teams: [
      // HoYoverse's own picks from the Sunbringer drip marketing (Nov 26, 2026).
      { members: ['sunbringer', 'robin-hsr', 'roxy-ifrita-pryce'], source: 'Official' },
      { members: ['sunbringer', 'robin-hsr', 'norma-hollowell'], source: 'Official' },
      { members: ['sunbringer', 'robin-hsr', 'trigger'], source: 'Official' },
      // Beta test teams, best first. Robin's and Sunbringer's abilities both switch on with
      // the third member. Ju Fufu ranked top in the beta while her Potential was expected to
      // widen her ability to Armorers; it doesn't in the release, so she's moved down.
      { members: ['sunbringer', 'roxy-ifrita-pryce', 'robin-hsr'], source: 'Beta test', setup: 'Roxy with her signature Crimson Moon Casket and the new 3.4 Drive Disc set Bloodwing Nocturne', setupArt: 'discs/crimson-wing-nocturne.webp', gear: { 'roxy-ifrita-pryce': 'crimson-moon-casket' } },
      { members: ['sunbringer', 'norma-hollowell', 'robin-hsr'], source: 'Beta test', setup: 'Norma with her signature Chief Sidekick (also seen in 3.4 gameplay)', gear: { 'norma-hollowell': 'chief-sidekick' } },
      { members: ['sunbringer', 'ju-fufu', 'robin-hsr'], source: 'Beta test', setup: 'Ju Fufu’s Tiger’s Roar buffs the squad, but her Additional Ability stays off without an Attack or Rupture Agent (her Potential no longer widens it, as the beta suggested)' },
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
      // Beta test teams, best first. Robin's and Sunbringer's abilities both switch on with
      // the third member. Ju Fufu ranked top in the beta while her Potential was expected to
      // widen her ability to Armorers; it doesn't in the release, so she's moved down.
      { members: ['sunbringer', 'roxy-ifrita-pryce', 'robin-hsr'], source: 'Beta test', setup: 'Roxy with her signature Crimson Moon Casket and the new 3.4 Drive Disc set Bloodwing Nocturne', setupArt: 'discs/crimson-wing-nocturne.webp', gear: { 'roxy-ifrita-pryce': 'crimson-moon-casket' } },
      { members: ['sunbringer', 'norma-hollowell', 'robin-hsr'], source: 'Beta test', setup: 'Norma with her signature Chief Sidekick (also seen in 3.4 gameplay)', gear: { 'norma-hollowell': 'chief-sidekick' } },
      { members: ['sunbringer', 'ju-fufu', 'robin-hsr'], source: 'Beta test', setup: 'Ju Fufu’s Tiger’s Roar buffs the squad, but her Additional Ability stays off without an Attack or Rupture Agent (her Potential no longer widens it, as the beta suggested)' },
      { members: ['sunbringer', 'claret-flint', 'robin-hsr'], source: 'Beta test' },
      { members: ['kafka', 'nangong-yu', 'robin-hsr'], source: 'Estimate · collab pair' },
    ],
  },
};
