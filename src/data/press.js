// "What to press": the shortest version of how to play each Agent, in this
// site's own words. steps: [button, what it does]. after: what changes in another
// situation. Written from data/skills/*.json, so the same sources apply
// (see SOURCES.md).
const OUT = 'Swap out';
const IN = 'Swap in';
const EX = 'EX Special';

export const PRESS = {
  // ---------- Attack ----------
  'severian-lowell': {
    job: 'Dodge with your attacks to fill Flow, then hold Attack to spend it.',
    steps: [
      ['Attack', 'Right before you’re hit: he dodges and hits back by himself'],
      ['Attack ×4', 'The 4th hit gives 20 Flow'],
      [EX, 'Keep holding: gives automatic dodges'],
      ['Hold Attack', 'At 100 Flow: his biggest move'],
      ['Ultimate', 'Gives 100 Flow'],
      ['Hold Attack', 'Again, straight away'],
    ],
    remember: 'Attacking into the enemy’s hit is how he dodges, so don’t back off.',
  },
  'sigrid-de-lazur': {
    job: 'Charge her spear three times in a row, each one bigger than the last.',
    steps: [
      ['Attack ×4', 'The 4th hit gives one spear charge'],
      ['Hold Attack', 'Spear, stage 1'],
      [EX, 'Gives another charge'],
      ['Hold Attack', 'Stage 2'],
      ['Dodge, then Attack', 'After a Perfect Dodge: another charge'],
      ['Hold Attack', 'Stage 3, the big one'],
    ],
    after: 'On a Stunned boss, use her Chain Attack and keep holding: all three stages come out in a row.',
    remember: 'Charges don’t add up. Use one before you earn the next.',
  },
  pyrois: {
    job: 'Save up for a Stun, then hit with two Ultimates in it.',
    steps: [
      ['Ultimate, down', 'To open the fight: more damage for a long time'],
      [EX, 'Builds Solar Prominence'],
      ['Hold Attack', 'Spends it on big hits'],
      ['Ultimate, up', 'First thing in the Stun'],
      ['Hold Attack', 'Keep holding: the last two hits repeat'],
      ['Ultimate, right', 'Last: it ends the Stun with a huge hit'],
    ],
    remember: 'Go into the Stun with Decibels for two Ultimates.',
  },
  cissia: {
    job: 'Collect Venom, then leap on the enemy to spend it all.',
    steps: [
      [EX, 'Hold it for more Venom'],
      ['Attack', 'Goes straight to the 4th hit: 2 Venom'],
      ['Ultimate', 'Gives 3 Venom and helps the squad'],
      ['Hold Attack', 'Every 6 Venom gives one leap'],
      [OUT, 'Her leap brings in a teammate anyway'],
    ],
    remember: 'Venom hurts enemies by itself, so let it run while a teammate fights.',
  },
  'ye-shunguang': {
    job: 'Fill 6 Sword Force, enter Enlightened Mind and spend it all.',
    steps: [
      [EX, 'Gives Sword Force'],
      ['Attack', 'Gives a little more'],
      ['Ultimate', 'Enters Enlightened Mind with 6 Force'],
      ['Attack', 'Rising and falling strikes that spend Force'],
      ['Hold Special', 'Burns the Force you have left'],
      ['Ultimate', 'With no Force left: the giant blade'],
    ],
    after: 'No Ultimate? At 6 Force, hold Assist or swap her in to enter Enlightened Mind. It ends with Special instead.',
    remember: 'Empty your Force before the finisher, and don’t let the 16 seconds run out.',
  },
  seed: {
    job: 'Fill Steel Charge, punch, then fire everything.',
    steps: [
      ['Hold Special', 'With Energy: flies and fires, filling Steel Charge'],
      ['Hold Attack', 'At 120 Steel Charge: a quick punch'],
      ['Attack', 'The first volley, 60 Steel Charge'],
      ['Attack', 'The second and bigger one, 60 more'],
      ['Ultimate', 'Gives 60 Steel Charge back'],
      ['Attack', 'Both volleys again, if that gets you to 120'],
    ],
    remember: 'Let your other Attack Agent use their EX Special too: you both get stronger.',
  },
  'orphie-magnusson-and-magus': {
    job: 'Lasers from off the field, and one big laser to buff the squad.',
    steps: [
      [OUT, 'With 60 Energy: they fire on their own while others fight'],
      [IN, 'At 100 Bottled Heat'],
      ['Hold Special', 'The long laser: gives the squad ATK'],
      [OUT, 'The laser brings in a teammate'],
      ['Ultimate', 'Take the Quick Assist for a longer laser'],
    ],
    remember: 'Getting hit during the long laser is fine: it blocks the hit and charges faster.',
  },
  'hugo-vlad': {
    job: 'Wait for the Stun, then end it with one huge hit.',
    steps: [
      ['Chain Attack', 'As soon as the enemy is Stunned'],
      ['Attack', 'Hold the 4th hit for a charged shot'],
      [EX, 'The finisher: a huge hit that ends the Stun'],
      ['Ultimate', 'Does the same on the next Stun'],
    ],
    remember: 'The more Stun time is left, the harder it hits, and the enemy gets Stunned again sooner.',
  },
  'soldier-0-anby': {
    job: 'Mark the enemy, then dash through it again and again.',
    steps: [
      [EX, 'Hold it: marks the enemy and charges the mark'],
      ['Special', 'Dashes through for lightning hits'],
      ['Special ×2', 'The 3rd dash calls down a bolt'],
      ['Attack ×5', 'Charges the mark again'],
      ['Special ×3', 'Repeat'],
      ['Ultimate', 'Charges the mark in full'],
    ],
    remember: 'Press Special only while the mark is lit.',
  },
  'evelyn-chevalier': {
    job: 'Tie the enemy up, collect three points, get a free Chain Attack.',
    steps: [
      ['Attack ×5', 'The 5th hit ties the enemy to her'],
      [EX, 'Detonates the wires'],
      ['Hold Attack', 'With half the Embers: 1 point'],
      ['Hold Attack', 'Keep holding: 1 more'],
      ['Ultimate', 'Gives 1 point too'],
      ['Hold Attack', 'At 3 points: a Chain Attack'],
    ],
    remember: 'Her power is in Chain Attacks, so count to three.',
  },
  'asaba-harumasa': {
    job: 'Mark the enemy with arrows, then dash and slash.',
    steps: [
      [EX, 'Leaves arrows around the enemy'],
      ['Hold Attack', 'Sets them off: marks the enemy'],
      ['Dodge, then Attack', 'Dash slashes that use the marks'],
      ['Dodge, then Attack', 'Again, until the marks are gone'],
      ['Attack ×5', 'Leaves more arrows'],
      ['Hold Attack', 'Marks the enemy again'],
    ],
    remember: 'He hits much harder on Stunned or Anomaly-afflicted enemies.',
  },
  'ellen-joe': {
    job: 'Charge her scissors, then spend the Charges on icy swings.',
    steps: [
      ['Hold Dodge', 'Starts roaming around the enemy'],
      ['Hold Attack', 'While roaming: charged scissors, gives 3 Charges'],
      ['Attack ×3', 'Each swing spends one and turns to Ice'],
      [EX, 'Gives 1 Charge'],
      [EX, 'Again: 1 more, and on to the 3rd swing'],
      ['Ultimate', 'Best in a Stun'],
    ],
    remember: 'Without Charges her swings are weak, so charge first.',
  },
  'zhu-yuan': {
    job: 'Reload Enhanced Shotshells, hold Attack to fire them.',
    steps: [
      [EX, 'Gives 3 shells'],
      ['Hold Attack', 'Fires them one by one'],
      ['Chain Attack', 'Gives 3 more'],
      ['Hold Attack', 'Fire again'],
      ['Ultimate', 'Gives 3 more'],
      ['Hold Attack', 'Fire again'],
    ],
    remember: 'Keep your shells for the Stun: they do even more there.',
  },
  'nekomiya-mana': {
    job: 'Come in with a dodge or an assist, then hit hard for 6 seconds.',
    steps: [
      [IN, 'With a Quick Assist: starts her damage boost'],
      [EX, 'Falling slash'],
      ['Attack ×5', 'The last slash can repeat'],
      ['Dodge, then Attack', 'After a Perfect Dodge: starts the boost again'],
      ['Attack ×5', 'Keep going'],
    ],
    remember: 'The boost lasts 6 seconds. Dodge again before it runs out.',
  },
  'soldier-11': {
    job: 'Press Attack in rhythm so every swing is on fire.',
    steps: [
      [EX, 'The next 8 attacks catch fire by themselves'],
      ['Attack ×4', 'Fire slashes'],
      ['Attack ×4', 'Again'],
      ['Ultimate', 'Gives another 8'],
      ['Attack ×4', 'Keep going'],
    ],
    after: 'Without those 8, press each Attack just as the last one lands.',
    remember: 'Plain swings are Physical and weak. Only the fire ones count.',
  },
  'billy-kid': {
    job: 'Crouch, keep shooting, don’t move.',
    steps: [
      ['Hold Attack', 'Crouches and fires: +50% DMG'],
      [EX, 'From close up'],
      ['Hold Attack', 'Back to shooting'],
      ['Chain Attack', 'Makes the next Ultimate stronger'],
      ['Ultimate', 'After one or two Chain Attacks'],
    ],
    remember: 'Moving ends his bonus. Roll only to dodge.',
  },
  'corin-wickes': {
    job: 'Keep the chainsaw running on a Stunned enemy.',
    steps: [
      [EX, 'Hold it to keep sawing'],
      ['Attack ×3', 'Hold the 3rd'],
      ['Attack ×2', 'Hold the 5th'],
      ['Chain Attack', 'Hold this too'],
      ['Ultimate', 'And this'],
    ],
    remember: 'Hold every attack you can: the long saw is her damage.',
  },
  'anton-ivanov': {
    job: 'Switch to Burst Mode, then drill until the Energy is gone.',
    steps: [
      [EX, 'Enters Burst Mode'],
      ['Attack', 'Electric hits now'],
      ['Hold Attack', 'The drill'],
      ['Hold Attack', 'The piledriver'],
      ['Attack', 'Start again until Burst Mode ends'],
    ],
    remember: 'Go in with full Energy: it keeps Burst Mode going.',
  },

  // ---------- Anomaly ----------
  kafka: {
    job: 'Shock the enemy, then make the Shock burst over and over.',
    steps: [
      ['Special', 'With Energy: opens Hunter’s Overture'],
      ['Special ×3', 'Shots: put Shock on the enemy'],
      ['Special', 'Open it again'],
      ['Attack ×3', 'Slashes: each one makes the Shock burst'],
      ['Hold Attack', 'At 90 points: a big burst'],
      ['Ultimate', 'Another burst, and the Shock stays'],
    ],
    remember: 'Shots when the enemy has no Shock, slashes when it has.',
  },
  'phoenix-reffaella': {
    job: 'Chain her fiery Specials, then hold Attack for the explosion.',
    steps: [
      [EX, 'A fast spin'],
      [EX, 'Again: gives a free third one'],
      [EX, 'The free one'],
      ['Hold Attack', 'At 90 Pyreflame: sets off the Anomaly'],
      ['Ultimate', 'Spends her HP and calls a teammate'],
      [IN, 'She comes back and sets it off again'],
    ],
    remember: 'The big moves need an Anomaly on the enemy to set off.',
  },
  'remielle-dan': {
    job: 'Store teammates’ Anomalies, then set them off together.',
    steps: [
      [EX, 'Covers the enemy in light'],
      ['Hold Special', 'At 120 Floating Radiance: takes her stance'],
      [OUT, 'She keeps fighting on her own'],
      ['Teammates', 'Apply their Anomalies: she stores up to 3'],
      [IN, 'Once she has stored 3: sets them off'],
      ['Hold Attack', 'Sets them off again'],
    ],
    remember: 'She’s as strong as your other Anomaly Agents. Give her something to store.',
  },
  'velina-airgid': {
    job: 'Put Wind on top of a teammate’s Anomaly, and leave a cyclone behind.',
    steps: [
      [EX, 'Dodges, then blasts'],
      [EX, 'Again: a fan combo'],
      ['Hold Special', 'At 90 Windbloom: a big cyclone'],
      [OUT, 'The cyclone calls a teammate'],
      ['Ultimate', 'On a Wind-struck enemy'],
    ],
    remember: 'Let a teammate’s Anomaly land first. Wind over it makes a Vortex.',
  },
  promeia: {
    job: 'Freeze the enemy, then finish with Merciless Judgment.',
    steps: [
      [EX, 'Throws her cape'],
      ['Special', 'Leaps in and takes it back'],
      ['Hold Attack', 'With Trial by Cold: the big finisher'],
      ['Attack', 'Goes to the 5th hit'],
      ['Hold Attack', 'The finisher again'],
      ['Ultimate', 'Also sets off the Anomaly'],
    ],
    remember: 'The finisher needs Trial by Cold and an Anomaly on the enemy.',
  },
  aria: {
    job: 'Collect Fandom Power, then slam with Perfect Pitch.',
    steps: [
      [EX, 'Leaves 3 Fandom Power'],
      [EX, 'Again: 3 more'],
      ['Hold Attack', 'With 2 of them: straight to the big slam'],
      ['Hold Attack', 'Again with 2 more'],
      ['Ultimate', 'Makes the next slams stronger'],
      ['Hold Attack', 'Slam, slam, slam'],
    ],
    remember: 'The slam sets off any Anomaly on the enemy, so apply one first.',
  },
  'alice-thymefield': {
    job: 'Fill her three bars, then charge all the way.',
    steps: [
      ['Hold Attack', 'All 3 bars: triggers an Assault by itself'],
      [EX, 'Fills the bars a little'],
      ['Attack ×5', 'Fills more'],
      ['Ultimate', 'Gives 2 bars'],
      ['Hold Attack', 'All 3 again'],
    ],
    after: 'Another Anomaly already on the enemy? Her full charge turns it into Disorder.',
    remember: 'Never let go at one or two bars.',
  },
  'vivian-banshee': {
    job: 'Load feathers, then leave. She fights from off the field.',
    steps: [
      [EX, 'Gives 3 feathers'],
      ['Attack', 'Readies them'],
      [OUT, 'Right away'],
      ['Teammates', 'Use EX Specials and apply Anomalies: she strikes each time'],
      [IN, 'When the feathers are gone'],
    ],
    remember: 'Keep an Anomaly on the enemy. Each feather sets it off.',
  },
  'hoshimi-miyabi': {
    job: 'Collect 6 Fallen Frost, then hold Attack for the full draw.',
    steps: [
      [EX, 'Gives 2 Fallen Frost'],
      [EX, 'Again: 2 more'],
      ['Hold Attack', 'At 6: let go at level 3'],
      ['Ultimate', 'Gives 3, and more Ice DMG'],
      [EX, 'The rest of the 6'],
      ['Hold Attack', 'The full draw again'],
    ],
    remember: 'A teammate’s Disorder gives 2 Fallen Frost. Draw right after it.',
  },
  'tsukishiro-yanagi': {
    job: 'Hit an enemy that already has an Anomaly with her charged thrust.',
    steps: [
      [EX, 'Hold it: thrust, then a strike that bursts the Anomaly'],
      ['Attack ×3', 'Goes on from the 3rd hit'],
      ['Special', 'Changes stance'],
      ['Attack ×3', 'Keep the combo going'],
      ['Ultimate', 'Bursts it again'],
    ],
    remember: 'Her bursts don’t remove the Anomaly, so you can repeat them.',
  },
  'burnice-white': {
    job: 'Set the enemy on fire, swap out, let it burn.',
    steps: [
      [EX, 'Hold it: sprays flames'],
      [EX, 'Again: with both hands'],
      [OUT, 'Her fire keeps burning while others attack'],
      [IN, 'When her Heat runs low'],
      ['Ultimate', 'Take the Quick Assist: she sprays longer'],
    ],
    remember: 'Full Energy means full Heat. Swap her in when her Energy is high.',
  },
  'jane-doe': {
    job: 'Fill her Passion, then cut nonstop until Assault triggers.',
    steps: [
      ['Dodge', 'Perfect Dodges fill Passion fast'],
      ['Attack ×6', 'Fills the rest'],
      ['Hold Attack', 'Once per Passion: a long flurry'],
      ['Attack ×6', 'Keep building Assault'],
      [EX, 'When Passion is running out'],
    ],
    remember: 'The more Anomaly Proficiency she has, the more her Assault CRITs.',
  },
  'grace-howard': {
    job: 'Shoot until her grenades are charged, then throw.',
    steps: [
      ['Attack ×4', 'Her shots build Zap'],
      ['Attack ×4', 'Until you have 8'],
      [EX, 'Two grenades that build Shock fast'],
      ['Ultimate', 'More Shock'],
      [OUT, 'To an Agent with another Anomaly'],
    ],
    remember: 'Throw at 8 Zap, not before.',
  },
  'piper-wheel': {
    job: 'Spin, keep spinning, then smash.',
    steps: [
      ['Attack ×3', 'The spin starts stronger after this'],
      ['Hold Special', 'Spins and charges'],
      ['Keep holding', 'With Energy: a faster spin'],
      ['Let go', 'The smash'],
      ['Ultimate', 'Another long spin'],
    ],
    remember: 'At 20 Power the whole squad deals more damage.',
  },

  // ---------- Rupture ----------
  'starlight-billy-kid': {
    job: 'Ride into the enemy, spend Adrenaline, fire the laser.',
    steps: [
      ['Special', 'Rides in for some of his HP'],
      ['Special', 'After the wheelie: a bike combo that heals him'],
      ['Hold Special', 'The bike slam: heals him more'],
      ['Hold Attack', 'At 100 Determination: charge and laser'],
      ['Ultimate', 'A flying kick'],
    ],
    remember: 'Losing HP is normal. His big moves give it back.',
  },
  banyue: {
    job: 'Fill Wrathful Fires, then run all his Specials in one go.',
    steps: [
      [EX, 'Each one fills Wrathful Fires'],
      ['Dodge', 'Perfect Dodges and parries fill it too'],
      ['Hold Attack', 'At 120: enters Visage of Wrath'],
      ['Hold Special', 'Runs the Specials in order'],
      ['Attack', 'After two different ones: binds the enemy'],
      ['Hold Attack', 'Throws the mountain'],
    ],
    remember: 'Start Visage of Wrath when the enemy is Stunned.',
  },
  'yidhari-murphy': {
    job: 'Stay below half HP and keep slamming.',
    steps: [
      ['Hold Attack', 'To level 3: spends her HP'],
      ['Attack', 'The finishing slam'],
      ['Hold Special', 'The leap and smash: heals her'],
      ['Attack', 'The slam again'],
      ['Hold Attack', 'At full Decibels: opens her Ether Veil'],
      ['Ultimate', 'Within 30 seconds of it'],
    ],
    remember: 'She deals the most below 50% HP. Don’t heal her to full.',
  },
  'komano-manato': {
    job: 'Trade HP for a burning sword.',
    steps: [
      ['Hold Special', 'Charge: spends HP, fills Blazing Heart'],
      ['Attack ×4', 'In Molten Edge: burning slashes'],
      [EX, 'A leaping slash that heals him'],
      ['Attack ×4', 'Until Blazing Heart is empty'],
      ['Hold Special', 'Charge again'],
    ],
    remember: 'Use his EX Special when his HP is low: it heals a third.',
  },
  yixuan: {
    job: 'Spend Adrenaline on ink, then use both of her Ultimates.',
    steps: [
      ['Hold Special', 'Ink around the enemy, then an implosion'],
      [EX, 'Charge it in full'],
      ['Special ×2', 'Two more strikes from it'],
      ['Hold Attack', 'With an Auric Ink Point: gives Adrenaline back'],
      ['Ultimate', 'At 120 Technique Points or full Decibels'],
      ['Hold Special', 'Stronger right after an Ultimate'],
    ],
    remember: 'She has two Ultimates. Technique Points pay for the second one.',
  },

  // ---------- Armorer ----------
  sunbringer: {
    job: 'Cut wounds open, collect Wishfire, then make it all burst.',
    steps: [
      [EX, 'Opens wounds and hits them'],
      [EX, 'The follow-up uses every wound'],
      ['Hold Attack', 'At 120 Wishfire: readies her two big moves'],
      [EX, 'First big move'],
      ['Ultimate', 'All three sisters'],
      ['Ultimate', 'The second one: everything bursts'],
    ],
    after: 'No Ultimate? Finish with the EX Special from Eldreda’s side: it makes everything burst too.',
    remember: 'The burst repeats your big hits, so do them first and burst last.',
  },
  'claret-flint': {
    job: 'Open three wounds, then spend them with her axe.',
    steps: [
      [EX, 'Turns the hammer into an axe'],
      ['Attack ×3', 'Mash the 3rd: opens wounds'],
      ['Hold Special', 'Three slashes, one wound each'],
      ['Attack', 'A spin and slam'],
      ['Chain Attack', 'Keeps the axe going longer'],
      ['Ultimate', 'Gives Sharpness'],
    ],
    remember: 'Go into a Stun with 3 Gash already on the enemy.',
  },

  // ---------- Stun ----------
  'roxy-ifrita-pryce': {
    job: 'Drag a whirlwind through enemies, then fire it.',
    steps: [
      [EX, 'Slides in'],
      ['Hold Special', 'Steer the whirlwind over the enemy'],
      ['Let go', 'At 3 Wind Energy: a wind cannon'],
      ['Wait', 'A hammer follows by itself'],
      [OUT, 'To your damage dealer'],
    ],
    remember: 'Every 25 Energy spent gives 1 Wind Energy. Let go at 3.',
  },
  'norma-hollowell': {
    job: 'Turrets do the work. Hold them on the enemy.',
    steps: [
      [EX, 'Hold it: turret fire and missiles'],
      ['Hold Attack', 'Throws her hat'],
      ['Hold Attack', 'At 80% Chamber: a free Chain Attack'],
      ['Ultimate', 'Refills 30% Chamber'],
      [OUT, 'To your damage dealer'],
    ],
    remember: 'Use her EX Special again in the Stun: the missiles get stronger.',
  },
  dialyn: {
    job: 'Rock, Scissors, Paper, then hand someone a free Ultimate.',
    steps: [
      [EX, 'Rock'],
      [EX, 'Scissors'],
      [EX, 'Paper: the next Stun lasts longer'],
      ['Hold Special', 'With a Complaint: calls a teammate'],
      ['Chain Attack', 'At 90 Reviews the next one becomes an Ultimate'],
    ],
    remember: 'Send your main damage dealer in right after her, for the free Ultimate.',
  },
  'nangong-yu': {
    job: 'Charge Attack in rhythm, and keep an Anomaly on the enemy.',
    steps: [
      [EX, 'Builds Ether and buffs the squad'],
      ['Hold Attack', 'Let go on time'],
      ['Hold Attack ×2', 'The 2nd and 3rd cost Downbeats'],
      [OUT, 'To an Anomaly Agent in the Stun'],
      [IN, 'A heavy hit bursts the Anomaly'],
    ],
    remember: 'In a Stun, every Anomaly the squad triggers makes her final burst bigger.',
  },
  'ju-fufu': {
    job: 'Build Might, then let her tiger finish every Chain Attack.',
    steps: [
      [EX, 'Gives Might and Momentum'],
      ['Ultimate', 'Gives even more'],
      [OUT, 'Her tiger keeps fighting'],
      ['Chain Attack', 'Anyone’s: the tiger follows up'],
    ],
    remember: 'She buffs Chain Attacks and Ultimates. Save your main damage dealer’s for her buff.',
  },
  'pulchra-fellini': {
    job: 'One EX Special, then swap and let her shadow fight.',
    steps: [
      [EX, 'Starts Hunter’s Gait'],
      [OUT, 'It waits until she’s back'],
      ['Teammates', 'Heavy hits bring her shadow in'],
      [IN, 'When you have Energy again'],
    ],
    remember: 'Best with Agents who use Aftershocks: they hit 30% harder.',
  },
  trigger: {
    job: 'Snipe until she’s loaded, then shoot from off the field.',
    steps: [
      ['Hold Attack', 'Keep sniping: fills Purge'],
      [EX, 'Calls a teammate'],
      [OUT, 'She shoots whenever they hit'],
      [IN, 'When Purge is empty'],
      ['Ultimate', 'Same as EX, for longer'],
    ],
    remember: 'Fill Purge first. Without it she does nothing off the field.',
  },
  lighter: {
    job: 'Wait for 80 Morale, then finish the combo.',
    steps: [
      [IN, 'At 80 Morale'],
      [EX, 'Goes straight to the 4th hit'],
      ['Attack', 'The 5th: Morale Burst'],
      ['Hold Attack', 'Keep punching until it’s empty'],
      [OUT, 'To your Fire or Ice damage dealer'],
    ],
    remember: 'Land the finisher on a Stunned enemy: the Stun lasts longer.',
  },
  qingyi: {
    job: 'Charge Voltage, then rush with Moonlit Blossoms.',
    steps: [
      ['Attack ×3', 'Mash the 3rd hit: builds Voltage'],
      [EX, 'Builds more'],
      ['Hold Attack', 'At full Voltage: five rushes and a finisher'],
      ['Attack ×3', 'Charge again'],
      ['Hold Attack', 'Repeat until the Stun'],
    ],
    remember: 'Each rush makes the enemy take more damage in the next Stun.',
  },
  'von-lycaon': {
    job: 'Hold every kick.',
    steps: [
      ['Hold Attack ×5', 'Charged kicks fill Daze fast'],
      ['Hold Special', 'With Energy: lowers Ice RES'],
      ['Hold Attack ×5', 'Again until the Stun'],
      [OUT, 'To your damage dealer'],
    ],
    remember: 'Hit the Stunned enemy once yourself: it takes more damage after that.',
  },
  'koleda-belobog': {
    job: 'Light the furnace, then swing.',
    steps: [
      ['Attack ×2', 'Her EX Special comes out faster after this'],
      [EX, 'Lights the furnace'],
      ['Attack ×2', 'Now they’re enhanced'],
      [EX, 'Again'],
      ['Chain Attack', 'Stronger on enemies her EX hit'],
    ],
    remember: 'Use her EX Special before the Stun, so Chain Attacks get the bonus.',
  },
  'anby-demara': {
    job: 'Three swings, a pause, then lightning.',
    steps: [
      ['Attack ×3', 'Then pause'],
      ['Attack', 'Thunderbolt'],
      ['Attack ×3', 'Again'],
      [EX, 'Instead of Thunderbolt, when you have Energy'],
      [OUT, 'When the enemy is Stunned'],
    ],
    remember: 'The pause after the 3rd hit is the whole trick.',
  },

  // ---------- Support ----------
  sunna: {
    job: 'Two EX Specials for buffs, then hand over.',
    steps: [
      [EX, 'Gives the squad ATK'],
      ['Hold Special', 'The photo: opens her Ether Veil'],
      [OUT, 'Her cat attacks on its own'],
      ['Ultimate', 'Damage and healing'],
      [IN, 'After about 40 seconds, to renew the buffs'],
    ],
    remember: 'Your damage dealer’s hits burst the cat’s mark. Keep hitting the marked enemy.',
  },
  'lucia-elowen': {
    job: 'Fill Dream Points, open the Ether Veil, sing.',
    steps: [
      [EX, 'Gives 60 Dream Points and a buff'],
      ['Attack ×5', 'The 5th hit gives the rest'],
      [OUT, 'In Dream: teammates’ hits call her figure'],
      [IN, 'Before the Ether Veil ends'],
      [EX, 'Makes it last longer'],
    ],
    remember: 'Best with Rupture Agents. Her HP is what makes the buff big.',
  },
  'ukinami-yuzuha': {
    job: 'Scare the enemy with one EX Special, then swap.',
    steps: [
      [EX, 'Marks the enemy and buffs the squad'],
      [OUT, 'She shoots while others fight'],
      [IN, 'When her Sugar Points are gone'],
      ['Ultimate', 'Does the same and gives Energy'],
    ],
    remember: 'The first teammate to hit the marked enemy decides the element of her sparkles.',
  },
  'astra-yao': {
    job: 'Start singing, then swap as often as you can.',
    steps: [
      ['Special', 'Starts her song'],
      [OUT, 'Teammates come in with a Quick Assist'],
      ['Teammates', 'Each swap gives ATK'],
      ['Ultimate', 'The next two swaps are Chain Attacks'],
      ['Hold Attack', 'Ends the song with one more buff'],
    ],
    remember: 'Bring your damage dealer in from her song, not any other way.',
  },
  'alexandrina-sebastiane': {
    job: 'Send her two Bangboo out, and let others fight.',
    steps: [
      [EX, 'Sends them out and calls a teammate'],
      [OUT, 'While they fight, the squad ignores more DEF'],
      [IN, 'When they come back to her'],
      ['Attack ×4', 'Sends them out again'],
      ['Ultimate', 'Gives the others Energy'],
    ],
    remember: 'The buff ends when both are home. Don’t call them back.',
  },
  'nicole-demara': {
    job: 'Pull enemies together and break their DEF.',
    steps: [
      [EX, 'Hold it: a field that pulls enemies in'],
      [OUT, 'Right away: DEF is down for 3.5 s'],
      ['Chain Attack', 'Another field'],
      ['Ultimate', 'A bigger one, and Energy for the others'],
    ],
    remember: 'The DEF cut is short, so swap as soon as the field is down.',
  },
  'luciana-de-montefio': {
    job: 'Hit one boar away and the whole pack joins in.',
    steps: [
      [EX, 'Calls the boars and gives the squad ATK'],
      [OUT, 'The boars keep fighting'],
      [IN, 'When the buff ends'],
      [EX, 'Hold it for a longer buff'],
      ['Ultimate', 'Launches them all'],
    ],
    remember: 'She’s quick: one EX Special and out.',
  },
  soukaku: {
    job: 'Collect 3 Vortex, plant the flag, swap.',
    steps: [
      [EX, 'Gives 1 Vortex each time'],
      ['Chain Attack', 'Gives 1 more'],
      ['Ultimate', 'Gives all 3'],
      ['Hold Special', 'At 3 Vortex: the flag gives double ATK'],
      [OUT, 'The next Agent gets the buff'],
    ],
    remember: 'Flag at 3 Vortex. Without them the buff is half.',
  },

  // ---------- Defense ----------
  'robin-hsr': {
    job: 'Sing, leave, and come back with a bang.',
    steps: [
      ['Special', 'Starts Backstage Concerto: shield and DEF'],
      [OUT, 'She attacks and shields from backstage'],
      [IN, 'At 120 Starglow: a huge hit'],
      ['Special', 'Start the concert again'],
      ['Ultimate', 'Makes the next concert stronger'],
    ],
    remember: 'Best with Armorers: her concert raises the DEF they attack with.',
  },
  zhao: {
    job: 'Fill Frostbite Points, swap in for a big buff.',
    steps: [
      [IN, 'At full points: opens the Ether Veil, +1,000 ATK'],
      [EX, 'Heals and gives 20 points'],
      [OUT, 'Her EX calls a teammate anyway'],
      ['Teammates', 'Their hits fill her points'],
      [IN, 'At full points again'],
    ],
    remember: 'All she needs is Max HP.',
  },
  'caesar-king': {
    job: 'Block a hit, and the whole squad gets her shield.',
    steps: [
      [EX, 'Just as the enemy attacks: blocks, counters and shields the squad'],
      [EX, 'Again: free after a block'],
      [OUT, 'The next Agent wears the shield: +1,000 ATK'],
      [IN, 'When it runs low'],
      ['Ultimate', 'Gives the shield too'],
    ],
    remember: 'Blocking or parrying once makes enemies take 25% more damage.',
  },
  'pan-yinhu': {
    job: 'One big strike, then swap to your Rupture Agent.',
    steps: [
      [EX, 'Calls the Agent before him'],
      ['That Agent', 'Gets Sheer Force; he keeps hitting on his own'],
      [IN, 'When you have Energy'],
      ['Ultimate', 'Heals everyone'],
    ],
    remember: 'The Agent who comes in gets the buff, so have your Rupture Agent next to him.',
  },
  'seth-lowell': {
    job: 'Shield yourself, then pass the shield on.',
    steps: [
      [EX, 'Hold it: gives a Shield and Resolve'],
      ['Hold Attack', 'At 75% Resolve: a combo'],
      [OUT, 'Its last hit calls a teammate and shields them'],
      [IN, 'When you have Energy again'],
    ],
    remember: 'The shield gives Anomaly Proficiency, so pass it to an Anomaly Agent.',
  },
  'ben-bigger': {
    job: 'Wait for the punch, block it, hit back.',
    steps: [
      ['Hold Special', 'Blocks, then counters'],
      [EX, 'The same, with a fresh Shield'],
      [EX, 'Again: shields the whole squad'],
      [OUT, 'Shielded Agents CRIT more'],
    ],
    remember: 'He needs the enemy to attack. Don’t rush.',
  },
};

// What the button names mean, shown under the card.
export const PRESS_KEY = [
  ['EX Special', 'Special when you have enough Energy'],
  ['Chain Attack', 'pick the Agent when the screen offers it on a Stunned enemy'],
  ['Hold', 'keep the button down until the move comes out'],
];
