// Which characters, factions and game versions a song is about, going by its
// title and album. Works from a site's character list (songAgents.js here; the
// other game's is fetched from its site's music/people.json), so a new character
// is found everywhere as soon as their site has them.
// The same file is used by the NTE and ZZZ Tea Rooms and the café's Music Room.

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Whole words in the same case, so "Billy Mode" is Billy's while "billy" in a sentence isn't.
const wholeWords = (names) => new RegExp(`(^|[^\\p{L}\\p{N}])(${names.map(escape).join('|')})(?![\\p{L}\\p{N}])`, 'u');
const textOf = (song) => `${song.name || ''} ${song.album || ''}`;

/**
 * A site's characters, ready to match: { people: [{ id, name, names, faction, version }], short }.
 * `aliases`: the names a character goes by in songs, when their full and first
 * names aren't right (an empty list: never matched). `skipFirst`: first names that catch too much.
 * `short`: short names for factions.
 */
export const songPeople = ({ characters, aliases = {}, skipFirst = new Set(), short = {} }) => ({
  people: characters.map(({ id, name, faction, version }) => {
    const first = name.split(/\s+/)[0];
    const listed = aliases[id];
    const names = listed ? (listed.length ? [name, ...listed] : []) : [name, ...(skipFirst.has(first) ? [] : [first])];
    return { id, name, names, faction: faction || '', version: version || '' };
  }),
  short,
});

// Game versions: a song is from a version when its title or album names one
// ("Zenless Zone Zero 3.1 OST", "(Papago Hollow, 3.1)"), or else when the
// characters it's about came out in that version (their theme, their EP).
// Only numbers written as versions count, so "Hyper Commission 2.0" isn't one.
const VERSION_RE =
  /(?:\b(?:Version|Ver\.?|v|Zone Zero|Everness|NTE)\s*([1-9]\.\d)(?![\d.]))|(?:\b([1-9]\.\d)\s+(?:OST|Update|Patch)\b)|(?:[(,]\s*([1-9]\.\d)\s*\))/gi;

/** A function from a song to { people: [names], factions: [names], versions: [numbers] }. */
export function songTagger({ people, short }) {
  const matchers = people.filter((p) => p.names.length).map((p) => ({ p, re: wholeWords(p.names) }));
  const factions = [...new Set(people.map((p) => p.faction).filter(Boolean))].map((name) => ({
    name,
    re: wholeWords([name, ...(short[name] ?? [])]),
  }));
  return (song) => {
    const text = textOf(song);
    const who = matchers.filter((m) => m.re.test(text)).map((m) => m.p);
    const named = [...text.matchAll(VERSION_RE)].map((m) => m[1] || m[2] || m[3]);
    return {
      people: who.map((p) => p.name),
      // A faction's: songs that name it, and its members' songs.
      factions: [
        ...new Set([
          ...who.map((p) => p.faction).filter(Boolean),
          ...factions.filter((f) => f.re.test(text)).map((f) => f.name),
        ]),
      ],
      // Fan covers and remixes aren't from a version just because they're about a character.
      versions: [...new Set(named.length ? named : song.fan ? [] : who.map((p) => p.version).filter(Boolean))],
    };
  };
}

/** How many songs each value has: [[value, count]], most songs first (or newest version first). */
export function countTags(songs, tagsOf, key) {
  const n = new Map();
  for (const x of songs) for (const v of tagsOf(x)?.[key] ?? []) n.set(v, (n.get(v) || 0) + 1);
  return [...n].sort((a, b) =>
    key === 'versions'
      ? b[0].localeCompare(a[0], undefined, { numeric: true })
      : b[1] - a[1] || a[0].localeCompare(b[0]),
  );
}
