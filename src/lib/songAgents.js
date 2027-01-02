// Which Agents a song belongs to, going by the names in its title and album
// ("1% Battery Girl - Phoenix EP" is Phoenix's). Each Agent is matched by the
// names fans and the soundtrack use for them, as whole words in the same case,
// so "Billy Mode" is Billy's while "billy" in a sentence isn't. Names that are
// also everyday words ("Starlight", "Seed") or shared ("Demara") are left out.
// Also published as music/people.json when the site is built (vite.config.js),
// for the other game's Tea Room and the café's Music Room.
import { AGENTS } from '../data/agents.js';
import { songPeople } from './songPeople.js';

const ALIASES = {
  'alexandrina-sebastiane': ['Alexandrina', 'Rina'],
  'asaba-harumasa': ['Harumasa'],
  'komano-manato': ['Manato'],
  'nekomiya-mana': ['Nekomiya', 'Nekomata'],
  'tsukishiro-yanagi': ['Yanagi'],
  'ukinami-yuzuha': ['Yuzuha'],
  'nangong-yu': ['Nangong Yu'],
  'pan-yinhu': ['Pan Yinhu'],
  'von-lycaon': ['Lycaon'],
  'soldier-0-anby': ['Soldier 0'],
  'soldier-11': ['Soldier 11'],
  'starlight-billy-kid': [],
  'orphie-magnusson-and-magus': ['Orphie'],
  'roxy-ifrita-pryce': ['Roxy'],
  'remielle-dan': ['Remielle'],
  'phoenix-reffaella': ['Phoenix'],
  'severian-lowell': ['Severian'],
  'sigrid-de-lazur': ['Sigrid'],
  'luciana-de-montefio': ['Luciana'],
  'ju-fufu': ['Ju Fufu'],
  'zhu-yuan': ['Zhu Yuan'],
  'jane-doe': ['Jane Doe', 'Jane'],
  seed: [],
};
// First names that would catch too much on their own.
const SKIP_FIRST = new Set(['Soldier', 'Starlight', 'Seed', 'Ju', 'Pan', 'Nangong', 'Zhu', 'Von']);
// Short names songs use for factions.
const FACTION_SHORT = {
  'Victoria Housekeeping Co.': ['Victoria Housekeeping'],
  'Hollow Special Operations Section 6': ['Section 6', 'H.S.O.S. 6'],
  'Belobog Heavy Industries': ['Belobog'],
  'Krampus Compliance Authority': ['Krampus'],
  'Defense Force - Silver Squad': ['Silver Squad'],
  'Criminal Investigation Special Response Team': ['Criminal Investigation'],
};

export const PEOPLE = songPeople({ characters: AGENTS, aliases: ALIASES, skipFirst: SKIP_FIRST, short: FACTION_SHORT });
