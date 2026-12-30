// What's New: the current version, from the Version 3.4 Special Program
// (Nov 20, 2026) and the official posts and images. Dates are server time
// (Asia, UTC+8). Images in public/news. Add the next version when its
// program airs.

// For the countdown. Phase 2 times from the official Limited-Time Channels post
// (Kafka Jan 1 12:00 to Jan 21 14:59, Alice Jan 1 12:00 to Jan 12 14:59). `expected`: not announced yet.
export const MILESTONES = [
  { label: '3.5 Special Program', detail: 'Livestream for Version 3.5, with a redeem code', at: '2026-12-30T19:30:00+08:00' },
  { label: '3.4 Phase 2', detail: 'Kafka’s debut and Alice’s rerun', at: '2027-01-01T12:00:00+08:00' },
  { label: 'Phase 1 ends', detail: 'Last day for Sunbringer and Robin’s channels', at: '2027-01-12T15:00:00+08:00' },
  { label: 'Version 3.5', detail: 'When Kafka’s channel ends', at: '2027-01-21T11:00:00+08:00', expected: true },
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

// Redeem codes, checked against several trackers. None has an announced end date.
export const CODES = {
  checked: 'Dec 30',
  list: [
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

export const FUTURE = [
  ['Version 3.5', 'Expected when Kafka’s channel ends on Jan 21. Robin can still be claimed free in 3.5.'],
  ['In Honkai: Star Rail', 'Astra Yao and Ellen Joe join Honkai: Star Rail for its side of the crossover, with Astra Yao free there.'],
  ['DJMAX RESPECT V', 'A collaboration with the rhythm game, some time in 2027.'],
];
