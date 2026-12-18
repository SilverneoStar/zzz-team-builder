// Prints the Glossary's data as JSON for make_handbook.py (run with bun from the repo root).
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis;
const { GLOSSARY, GLOSSARY_CATEGORIES, FACTION_NOTES, FACTION_PARENT } = await import('../../src/data/glossary.js');
const { AGENTS, BANGBOO, ATTRIBUTES, SPECIALTIES } = await import('../../src/data/game.js');
const { ITEMS, ITEM_GROUPS } = await import('../../src/data/items.js');
const { materialIcon } = await import('../../src/lib/materialIcons.js');

const people = {};
const add = (f, name, img) => f && (people[f] ??= []).push({ name, img });
for (const a of AGENTS) {
  if (a.beta) continue;
  add(a.faction, a.name, a.members ? `agents/${a.id}-${a.members[0].key}.webp` : `agents/${a.id}.webp`);
  a.members?.forEach((m) => add(m.faction, m.name, `agents/${a.id}-${m.key}.webp`));
}
for (const b of BANGBOO) add(b.faction, `${b.name} (Bangboo)`, `bangboo/${b.id}.webp`);
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

console.log(
  JSON.stringify({
    categories: GLOSSARY_CATEGORIES,
    terms: GLOSSARY,
    factions: Object.keys(people).map((f) => ({
      term: f,
      also: FACTION_PARENT[f] ? `Part of ${FACTION_PARENT[f]}` : '',
      text: FACTION_NOTES[f] ?? '',
      logo: `factions/${slug(f)}.webp`,
      members: people[f],
    })),
    itemGroups: ITEM_GROUPS,
    items: ITEMS.map((it) => ({
      ...it,
      icon: (materialIcon(it.names?.[it.names.length - 1] ?? it.name, '') ?? '').replace(/^\//, ''),
    })),
    agents: AGENTS.filter((a) => !a.upcoming).map((a) => ({
      id: a.id,
      name: a.name,
      attribute: a.attribute,
      specialty: a.specialty,
    })),
    attributes: ATTRIBUTES,
    specialties: SPECIALTIES,
  }),
);
