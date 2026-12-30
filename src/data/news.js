// What's New: the current version, from the Version 3.4 Special Program
// (Nov 20, 2026); Coming later from the 3.5 Special Program (Dec 30, 2026) and the official posts and images. Dates are server time
// (Asia, UTC+8). Images in public/news. Add the next version when its
// program airs.

// For the countdown. Phase 2 times from the official Limited-Time Channels post
// (Kafka Jan 1 12:00 to Jan 21 14:59, Alice Jan 1 12:00 to Jan 12 14:59). `expected`: not announced yet.
export const MILESTONES = [
  { label: '3.4 Phase 2', detail: 'Kafka’s debut and Alice’s rerun', at: '2027-01-01T12:00:00+08:00' },
  { label: 'Phase 1 ends', detail: 'Last day for Sunbringer and Robin’s channels', at: '2027-01-12T15:00:00+08:00' },
  { label: 'Version 3.5', detail: 'The Jan 13 update. Cecilia’s channel opens after it', at: '2027-01-13T06:00:00+08:00', expected: true },
];

export const VERSION = {
  id: '3.4',
  release: 'Dec 2, 2026',
  image: 'news/v34-sunbringer.webp',
  title: 'Sunbringer · Robin · Kafka',
  story:
    'The Honkai: Star Rail crossover: Kafka and Robin come to New Eridu to film a movie. The story goes on with Truvia’s plot, Roscaelifer and Helios Academy.',
};

// Each Agent's channel image, shown with them.
export const AGENT_IMAGES = {
  sunbringer: { src: 'news/ch-sunbringer.webp', alt: 'Sunbringer with Dragonfire Mirage' },
  'robin-hsr': { src: 'news/ch-robin.webp', alt: 'Robin with Iridescent Starsong' },
  kafka: { src: 'news/kafka-debut.webp', alt: 'Kafka, Final Act’s Nocturne, with Requiem Araneae' },
  'alice-thymefield': { src: 'news/alice-rerun.webp', alt: 'Alice, Sworn to Noble Courage, with Practiced Perfection' },
};
export const CHANNEL_NOTE =
  'Phase 1 channels run until Jan 12, 14:59. Phase 2 opens Jan 1 at 12:00: Kafka and Requiem Araneae until Jan 21, 14:59, and Alice’s rerun with Practiced Perfection until Jan 12, 14:59 (server time).';

export const FREE = [
  {
    name: 'Robin (limited S-Rank)',
    image: 'news/robin-claim.webp',
    text: 'Log in to claim her during 3.4 or 3.5, with materials to reach Level 40 and a set of Drive Discs with her recommended main stats.',
  },
  {
    name: 'Surprises Are on the Way',
    image: 'news/surprises-checkin.webp',
    text: 'The version giveaway, Jan 1 10:00 to Jan 12 03:59 (server time): log in on any 7 days for Polychrome ×1,600. Needs Inter-Knot Lv. 5 and the Event feature, unlocked in the Prologue “The Hare and the Proxy”.',
  },
  {
    name: 'Check-in rewards',
    text: '2,320 Polychromes, 10 Encrypted Master Tapes, 10 Boopons and a Pom-Pom accessory.',
  },
  { name: 'Pom-Pom (A-Rank Bangboo)', image: 'news/pom-pom.webp', text: 'From the crossover event Lost in a Theatrical Dream.' },
  {
    name: 'Version rewards for Pyrois',
    image: 'news/pyrois-rewards.webp',
    text: 'Agent Focus: Pyrois ×2 (unlocks Mindscapes) and Twilight Afterimage (overclocks the W-Engine Sol Exuvia), both from the store in Enigma of the Labyrinth.',
  },
];

export const EVENTS = [
  { name: 'Lost in a Theatrical Dream', when: 'Crossover event', image: 'news/theatrical-dream.webp', text: 'Kafka and Robin in New Eridu. Finish it for Pom-Pom, a title and more.' },
  { name: 'Operation Maximum Decibels', when: 'Music event', image: 'news/max-decibels.webp', text: 'With Pom-Pom and Robin’s songs. Polychromes and Boopons among the rewards.' },
  { name: 'Enigma of the Labyrinth: Dark Dungeon Survival', when: 'Updated mode', image: 'news/enigma-dungeon.webp', text: 'Pyrois’s Mindscapes and a W-Engine overclock material among the rewards.' },
  { name: 'Enigma of the Labyrinth: Auction Tycoon', when: 'Updated mode', image: 'news/enigma-auction.webp', text: 'Auction Tycoon and Processing Gold gameplay updates.' },
  { name: 'Opening Act: Enter the Knight', when: 'Event', image: 'news/enter-the-knight.webp', text: 'A stage show with a Bangboo knight.' },
  { name: 'Speak Your Mind Tea Party!', when: 'Event', image: 'news/tea-party.webp', text: 'A tea party with Sunbringer.' },
  { name: 'Unbelievable Heart!', when: 'Event', image: 'news/unbelievable-heart.webp', text: 'Pour your heart into a love note. Polychromes among the rewards.' },
  {
    name: 'Snap! Tracking Hot Topics!',
    when: 'Camera combat event',
    image: 'news/snap-hot-topics.webp',
    text: 'Jan 1 10:00 to Jan 12 03:59 (server time). Find Sheila on Sixth Street for a camera combat event: 6 themed stages, one more each day. Use “Flash of Insight” at the right moment for a filter buff that lasts longer and gets stronger with each use. Cleared stages unlock a “Hyperfocus Shot” mode with no objectives. Rewards include a Tuning Calibrator, Polychromes (×300) and Boopons. Needs Inter-Knot Lv. 20 and Chapter 1 Intermission.',
  },
  {
    name: 'Filmgoer Thank-You Gift (paid, top-ups)',
    when: 'Until Jan 13, 05:59',
    image: 'news/filmgoer-gift.webp',
    text: 'Reach top-up totals for rewards: pick an S-Rank Agent (Yuzuha, Ju Fufu or Evelyn) and a W-Engine (Kafka’s signature among them), plus Sunbringer wallpaper, namecard and menu decorations.',
  },
];

export const EXTRAS = [
  {
    title: 'Outfits',
    items: [
      { name: 'Sunbringer: Moonlit Promenade', image: 'news/sunbringer-outfit.webp', text: 'A new outfit for all three, from Dec 2.' },
      {
        name: 'Robin: Cosmic Beat',
        image: 'news/robin-outfit.webp',
        text: 'In the Outfit Store at a limited-time price during its promotion, then at full price in Today’s Outfit.',
      },
    ],
  },
  {
    title: 'Changes',
    items: [
      {
        name: 'Agent enhancement: Vivian and Ju Fufu',
        image: 'news/enhancement.webp',
        text: 'If you have them, unlock their potential through the new Potential Vision system. Both are named as strong teammates for Kafka.',
      },
      { name: 'Sunbringer', text: 'The first three-in-one Agent: Eldreda, Lindverne and Dracaene, each with their own weapon and skills, swapped between in battle.' },
    ],
  },
];

// Redeem codes, checked against several trackers. None has an announced end date
// except the livestream code.
export const CODES = {
  checked: 'Dec 30',
  list: [
    {
      code: 'WITHCECILIA',
      rewards: 'Polychrome ×300, Denny ×30,000, Senior Investigator Log ×2, W-Engine Energy Module ×3',
      since: 'Dec 30',
      note: 'The 3.5 Special Program code. Valid until Jan 1, 23:59 (UTC+8).',
    },
    { code: 'ZZZ34SUNBRINGER', rewards: 'Polychrome ×60, Denny ×6,666', since: 'Nov 20' },
    {
      code: 'RETURN2ZZZ',
      rewards: 'Polychrome ×60, Denny ×6,666',
      since: 'Dec 4',
      note: 'One tracker says it shares a claim with ZZZ34SUNBRINGER, so only one may work.',
    },
    { code: 'ZZZHSRCOLLAB', rewards: 'Polychrome ×50', since: 'Nov 20' },
    {
      code: 'SUNBRINGERBANGBOO34',
      rewards: 'Polychrome ×50',
      since: 'Dec 20',
      note: 'Reported for the America and Europe servers only.',
    },
    {
      code: 'SEASUNBRINGER',
      rewards: 'W-Engine Energy Module ×1, Denny ×20,000',
      since: 'Dec 28',
      note: 'Posted on the official X account.',
    },
    { code: 'LEVELUP34', rewards: 'Polychrome ×20, Denny ×2,222', since: 'Nov 21' },
    { code: 'INKSHIFT34', rewards: 'Polychrome ×20, Denny ×2,222', since: 'Nov 21' },
    { code: 'HOLLOWRUN34', rewards: 'Polychrome ×20, Denny ×2,222', since: 'Nov 21' },
    {
      code: 'ZENLESSGIFT',
      rewards: 'Polychrome ×50, Official Investigator Log ×2, W-Engine Power Supply ×3, Bangboo Algorithm Module ×1',
      note: 'A long-running code, so older accounts have probably used it.',
    },
  ],
  ended: [
    ['SUNBRINGERCOMBAT34', 'Dec 20'],
    ['3BRINGER1202', 'Dec 2'],
    ['SUNCHASER', 'Nov 22'],
  ],
};
/** The official redemption page, with the code filled in. */
export const redeemUrl = (code) => `https://zenless.hoyoverse.com/redemption?code=${code}`;

// From the Version 3.5 "In Our Times" Special Program (Dec 30, 2026). `image`: optional.
export const FUTURE = [
  [
    'Version 3.5 · Phase 1',
    'New: Cecilia (S-Rank Wind Support, Angels of Delusion), Night’s Glow on the Shimmering Ocean, with her W-Engine Seadream Pearl. From the Jan 13 update to Feb 3, 11:59.',
    'news/v35-cecilia.webp',
  ],
  ['Version 3.5 · Phase 1', 'Rerun: Vivian, Soar into the Gentle Night, with Flight of Fancy. From the Jan 13 update to Feb 3, 11:59.', 'news/v35-vivian.webp'],
  [
    'Version 3.5 · Phase 2',
    'New: Hugie Hermond (S-Rank Ice Rupture, Ridu Times), Truth in the Making, with her W-Engine Featherveil Bite. Feb 3, 12:00 to Feb 23, 14:59.',
    'news/v35-hugie.webp',
  ],
  ['Version 3.5 · Phase 2', 'Rerun: Remielle, Paradise Regained, with Ode of Resurrected Wings. Feb 3, 12:00 to Feb 23, 14:59.', 'news/v35-remielle.webp'],
  [
    'Main Story Season 3 Interlude: In Our Times',
    'The next Major Commission. The ballads of years past, and the dawn of something new.',
    'news/v35-in-our-times.webp',
  ],
  [
    'Extra! Extra! The Great Firework Heist!',
    'A 3.5 event with the Hermond sisters on Gilded Carrot Day. Polychromes among the rewards.',
    'news/v35-firework-heist.webp',
  ],
  [
    'Cecilia outfit: Tidestained Melody',
    'A new outfit for Cecilia. Cloaked in moonlight, she rises from the depths of the tides.',
    'news/v35-cecilia-outfit.webp',
  ],
  [
    'Munin, Hugie’s sister',
    'The Ridu Times girl in the beret, Hugie’s younger sister, is confirmed to be playable later.',
    'news/v35-munin.webp',
  ],
  [
    'Lucia sheep plush accessory',
    'A little sheep plush modelled on Lucia, for the 2027 Year of the Sheep.',
    'news/v35-lucia-sheep.webp',
  ],
  [
    'Ridu Fashion Project (from Jan 27)',
    'A free outfit vote: pick between new outfit designs for Lucia, Dialyn and Zhao. The Agent with the most votes gets the new outfit, free in a future version.',
    'news/v35-ridu-fashion.webp',
  ],
  [
    '6.6 Billion: Speed Rush (Feb 5 to 10)',
    'Log in daily from Feb 5 to 10 and take part in the prediction for a share of 6.6 billion Polychromes.',
    'news/v35-speed-rush.webp',
  ],
  ['First-Rate Audience (gift)', 'A new A-Rank Support W-Engine, given as a gift in 3.5.', 'news/v35-first-rate-audience.webp'],
  ['Grand Opening Gift', 'Log in for 7 days in total for Encrypted Master Tape ×10.', 'news/v35-grand-opening.webp'],
  ['Fireworks for the New Year', 'Log in for 7 days in total for Encrypted Master Tape ×10.', 'news/v35-fireworks-new-year.webp'],
  ['“En-Nah” Commemorative Gift', 'Log in for 7 days in total for Boopon ×10.', 'news/v35-en-nah.webp'],
  [
    'Gifts up for grabs',
    'Robin can still be claimed by logging in during 3.5. The 3.4 check-in event for 1,600 Polychromes starts Jan 1.',
    'news/v35-robin-gift.webp',
  ],
  ['Luck and Fortune Are All Around', 'A new 3.5 event.', 'news/v35-luck-fortune.webp'],
  ['Operation: Top-Rank Expose', 'A new 3.5 event.', 'news/v35-top-rank-expose.webp'],
  ['Gilded Fortune’s Lumina Gift!', 'A new 3.5 event.', 'news/v35-lumina-gift.webp'],
  ['Charge! Verdict Against the Negative Reviews', 'A new 3.5 event.', 'news/v35-verdict.webp'],
  ['Enigma of the Labyrinth: Data Catcher', 'New gameplay in 3.5.', 'news/v35-data-catcher.webp'],
  ['Annihilation Simulacrum', 'New gameplay in 3.5.', 'news/v35-annihilation.webp'],
  ['Advanced Bounty: Area Patrol', 'Double rewards in 3.5.', 'news/v35-area-patrol.webp'],
  ['Data Bounty: Combat Simulation', 'Double rewards in 3.5.', 'news/v35-combat-sim.webp'],
  [
    'Quality of life',
    'A-Rank W-Engines can be overclocked in batches, Achievements can be claimed in one click, Titles and Badges get their own screens with markers on the editable ones, and the Compendium’s Combat Simulation shows how many upgrade materials you hold (from Legendary Proxy).',
  ],
  ['Version 3.5 release', 'Jan 13, 2027. The channels open after the update.'],
  [
    'Ashley Dragnard · Cretan Hollow',
    'New Agent for Version 4.x. Episode 01, The Day the Morning Star Fell. Tied to the Outsiders and the Ethereal-Slaying Katana Tailless.',
    'news/v40-ashley.webp',
  ],
  [
    'Merrow Lamentia · Lemnian Hollow',
    'New Agent for Version 4.x. Episode 02. Tied to the Mercenary Troupe and the Qingming Sword.',
    'news/v40-merrow.webp',
  ],
  [
    'Rosvita Perrault · Solove Hollow',
    'New Agent for Version 4.x. Episode 03, The Dirge for All Souls. Tied to the Dark Wall and the Guard of Staves.',
    'news/v40-rosvita.webp',
  ],
  [
    'Hyde Gardener · Papago Hollow',
    'New Agent for Version 4.x. Episode 04. Tied to the Investigator’s Guild, Misty Ether and Jinni.',
    'news/v40-hyde.webp',
  ],
  [
    'Lyosia Alfheim · Pursenas Hollow',
    'New Agent for Version 4.x. Episode 05. Tied to the White Castle, Remielle and Prehistoric Assets.',
    'news/v40-lyosia.webp',
  ],
  [
    'Leona Noctua · Hive Lord Hollow',
    'New Agent for Version 4.x. Episode 06. Tied to Sunbringer, Ghost and Project Sunseeker.',
    'news/v40-leona.webp',
  ],
  [
    'Lilith Antyhope · Hawara Hollow',
    'New Agent for Version 4.x. Episode 07. Tied to Arche, Ether and The Creator.',
    'news/v40-lilith.webp',
  ],
  [
    'A girl still to be named',
    'Teased at the end of the 3.5 Special Program, watching the fireworks over the city. Her name and Hollow are not out yet.',
    'news/v40-teased-girl.webp',
  ],
  [
    'The four keys',
    'Jinni, Ghost, Youkai and Fairy. Jinni shows Upload Initiated while the other three are still Offline.',
    'news/v40-four-keys.webp',
  ],
  [
    'Jinni, the Storyteller',
    'Teased in a 3.x stream as the Storyteller. The only one of the four keys with its upload started. Named on the Papago Hollow card.',
    'news/v40-jinni.webp',
  ],
  [
    'Ghost',
    'One of the four keys, still Offline. Named on the Hive Lord Hollow card.',
    'news/v40-ghost.webp',
  ],
  [
    'Youkai',
    'One of the four keys, still Offline.',
    'news/v40-youkai.webp',
  ],
  [
    'Fairy',
    'One of the four keys, still Offline.',
    'news/v40-fairy.webp',
  ],
  ['Version 4.x', 'Seven new Agents were revealed at the end of the 3.5 Special Program, each tied to one of the seven Great Hollows.'],
  ['In Honkai: Star Rail', 'Astra Yao and Ellen Joe join Honkai: Star Rail for its side of the crossover, with Astra Yao free there.'],
  ['DJMAX RESPECT V', 'A collaboration with the rhythm game, some time in 2027.'],
];
