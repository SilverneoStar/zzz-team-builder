"""Builds the Glossary handbook: public/handbook/ZZZ-Glossary-Handbook.pdf (phone-sized,
mapped by topic, with bookmarks and links) and ZZZ-Glossary-Terms.csv (every term with
an ID, for translators, plus the official Agent, W-Engine and Drive Disc names in every
game language).

Run from the repo root after the Glossary changes (needs bun, Python Playwright and a
checkout of github.com/EnkaNetwork/API-docs for the official names):
    python3 tools/handbook/make_handbook.py /path/to/API-docs
"""
import csv, datetime, html, json, pathlib, subprocess, sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
HERE = pathlib.Path(__file__).resolve().parent
PUBLIC = ROOT / 'public'
OUT = PUBLIC / 'handbook'
STORE = pathlib.Path(sys.argv[1]) / 'store' / 'zzz'

data = json.loads(subprocess.run(['bun', str(HERE / 'export.mjs')], cwd=ROOT, capture_output=True, text=True, check=True).stdout)

# ---- official names in every language (Enka's store) ----
LANGS = [('ja', 'ja', '日本語'), ('ko', 'ko', '한국어'), ('zh-Hans', 'zh-cn', '简体中文'), ('zh-Hant', 'zh-tw', '繁體中文'),
         ('fr', 'fr', 'Français'), ('de', 'de', 'Deutsch'), ('es', 'es', 'Español'), ('ru', 'ru', 'Русский')]
locs = json.loads((STORE / 'locs.json').read_text())
enka_map = (ROOT / 'src/data/enkaMap.js').read_text()


def js_obj(name):
    start = enka_map.index(f'export const {name} = ') + len(f'export const {name} = ')
    return json.loads(enka_map[start:enka_map.index(';', start)])


def names_for(key):
    return {code: locs.get(enka, {}).get(key, '') for code, enka, _ in LANGS}


avatars = json.loads((STORE / 'avatars.json').read_text())
weapons = json.loads((STORE / 'weapons.json').read_text())
suits = json.loads((STORE / 'equipments.json').read_text())['Suits']
agent_names = {sid: names_for(avatars[eid]['Name']) for eid, sid in js_obj('ENKA_AGENTS').items() if eid in avatars}
weapon_names = {sid: (locs['en'].get(weapons[eid]['ItemName'], ''), names_for(weapons[eid]['ItemName']))
                for eid, sid in js_obj('ENKA_WEAPONS').items() if eid in weapons}
set_names = {sid: (locs['en'].get(suits[eid]['Name'], ''), names_for(suits[eid]['Name']))
             for eid, sid in js_obj('ENKA_SETS').items() if eid in suits}

# ---- topics, in book order ----
BLURB = {
    'Specialties': 'What each Agent is built to do.',
    'Attributes': 'Elements, their Anomalies and the variants.',
    'Combat': 'Fighting basics and the moves that matter.',
    'Squad': 'How three Agents and a Bangboo work together.',
    'Gear': 'W-Engines and Drive Discs.',
    'Stats': 'The numbers on the Agent screen.',
    'Modes': 'Endgame and the places to farm.',
    'Currency': 'What you spend, and where it comes from.',
    'Factions': 'The groups Agents and Bangboo belong to.',
    'Items': 'Materials: what they’re for and where they drop.',
    'Agent names': 'Official Agent names in every game language.',
}
ATTR_ICON = {'Shock': 'electric', 'Burn': 'fire', 'Freeze': 'ice', 'Assault': 'physical', 'Corruption': 'ether'}


def term_icon(t):
    slug = t['term'].lower().replace(' ', '-')
    for cand in (f'specialties/{slug}.png', f'attributes/{ATTR_ICON.get(t["term"], slug)}.png', f'modes/{slug}.webp',
                 f'materials/{slug}.webp'):
        if (PUBLIC / cand).exists():
            return cand
    return ''


topics = []
gid = 0
known = {t['term'] for t in data['terms']}
for cat in data['categories']:
    if cat == 'Factions':
        cards = []
        for i, f in enumerate(sorted(data['factions'], key=lambda f: f['term']), 1):
            cards.append({'id': f'F-{i:02d}', 'kind': 'faction', 'term': f['term'], 'also': f['also'], 'text': f['text'],
                          'icon': f['logo'] if (PUBLIC / f['logo']).exists() else '', 'members': f['members']})
        topics.append({'name': cat, 'cards': cards})
        continue
    cards = []
    for t in [t for t in data['terms'] if t['category'] == cat]:
        gid += 1
        cards.append({'id': f'G-{gid:03d}', 'kind': 'term', 'term': t['term'], 'also': t.get('also', ''), 'text': t['text'],
                      'icon': term_icon(t), 'related': [r for r in t.get('related', []) if r in known]})
    topics.append({'name': cat, 'cards': cards})

items = []
for i, it in enumerate(data['items'], 1):
    items.append({'id': f'I-{i:02d}', 'kind': 'item', 'term': it['name'], 'also': ' → '.join(it['names']) if len(it['names']) > 1 else '',
                  'text': it['text'], 'get': it.get('get', []), 'group': it['group'], 'icon': it['icon']})
topics.append({'name': 'Items', 'cards': items, 'parts': data['itemGroups']})

agents = sorted(data['agents'], key=lambda a: a['name'])
topics.append({'name': 'Agent names', 'cards': [
    {'id': f'A-{i:02d}', 'kind': 'names', 'term': a['name'], 'icon': f'agents/{a["id"]}.webp', 'names': agent_names.get(a['id'], {})}
    for i, a in enumerate(agents, 1) if agent_names.get(a['id'])]})
for t in topics:
    t['blurb'] = BLURB.get(t['name'], '')
term_count = sum(len(t['cards']) for t in topics if t['name'] != 'Agent names')

# ---- CSV ----
OUT.mkdir(exist_ok=True)
with open(OUT / 'ZZZ-Glossary-Terms.csv', 'w', newline='', encoding='utf-8-sig') as fh:
    w = csv.writer(fh, quoting=csv.QUOTE_ALL)
    w.writerow(['ID', 'Term', 'Also called', 'Topic', 'Definition (English)', *[f'Translation {c}' for c, _, _ in LANGS]])
    for t in topics:
        if t['name'] == 'Agent names':
            continue
        for c in t['cards']:
            w.writerow([c['id'], c['term'], c.get('also', ''), t['name'], c['text'], *[''] * len(LANGS)])
    # Official names, filled in from the game (translators keep these as they are).
    for a in agents:
        n = agent_names.get(a['id'])
        if n:
            w.writerow(['N-A', a['name'], 'Agent', '', '', *[n[c] for c, _, _ in LANGS]])
    for sid, (en, n) in sorted(weapon_names.items(), key=lambda x: x[1][0]):
        if en:
            w.writerow(['N-W', en, 'W-Engine', '', '', *[n[c] for c, _, _ in LANGS]])
    for sid, (en, n) in sorted(set_names.items(), key=lambda x: x[1][0]):
        if en:
            w.writerow(['N-D', en, 'Drive Disc set', '', '', *[n[c] for c, _, _ in LANGS]])

# ---- PDF ----
# Small copies of every picture (the originals would make a 40 MB PDF).
from PIL import Image
thumbs = HERE / '.thumbs'
TOPIC_PICS = ['specialties/attack.png', 'attributes/fire.png', 'skills/chain.webp', 'skills/assist.webp',
              'materials/w-engine-power-supply.webp', 'skills/core.webp', 'modes/shiyu-defense.webp', 'materials/denny.webp',
              'factions/cunning-hares.webp', 'materials/living-drive.webp', 'agents/anby-demara.webp', 'matcha/heart.webp']
pics = set(TOPIC_PICS)
for t in topics:
    for c in t['cards']:
        if c.get('icon'):
            pics.add(c['icon'])
        for m in c.get('members', []):
            pics.add(m['img'])
for rel in pics:
    src, dst = PUBLIC / rel, thumbs / rel
    if not src.exists():
        continue
    dst.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert('RGBA')
    im.thumbnail((180, 180) if 'matcha' in rel else (72, 72), Image.LANCZOS)
    im.save(dst, 'PNG', optimize=True)
(thumbs / 'mascot.svg').write_bytes((PUBLIC / 'mascot.svg').read_bytes())
fonts = HERE / 'fonts'
page = (HERE / 'handbook.html').read_text()
page = (page.replace('__FONTS__', fonts.as_uri()).replace('__PUBLIC__', thumbs.as_uri())
        .replace('__DATA__', json.dumps({
            'topics': topics, 'langs': [[c, label] for c, _, label in LANGS], 'count': term_count,
            'date': datetime.date.today().strftime('%B %Y'), 'agents': len(agents),
        }, ensure_ascii=False).replace('</', '<\\/')))
tmp = HERE / '.handbook.render.html'
tmp.write_text(page)
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.goto(tmp.as_uri())
    pg.wait_for_function('window.__done === true', timeout=60000)
    pg.pdf(path=str(OUT / 'ZZZ-Glossary-Handbook.pdf'), width='408px', height='725px', print_background=True,
           outline=True, tagged=True, margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'})
    print('pages:', pg.evaluate('document.querySelectorAll(".page").length'))
    b.close()
tmp.unlink()
import shutil
shutil.rmtree(thumbs)
print('terms:', term_count, '· written to', OUT)
