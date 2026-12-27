# Notice and attribution

## Relationship to the game

ZZZ Team Builder is an unofficial, non-commercial fan project. It is not affiliated with, endorsed by, or sponsored by HoYoverse, miHoYo, COGNOSPHERE or their affiliates.

*Zenless Zone Zero*, *ZZZ*, and all associated names, characters, logos, artwork and game data are the property of their respective owners. They appear in this project solely to identify the game and its characters for informational purposes.

## Game data

Agent, W-Engine, Drive Disc and Bangboo names, ranks, attributes, specialties, factions, stats, set bonuses, release versions, Additional Ability names and conditions, and kit links (Ether Veil and Aftershock) in `src/data/` are factual game information compiled from the community [Zenless Zone Zero Wiki](https://zenless-zone-zero.fandom.com/) on Fandom (October 2026), whose text is available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Details of upcoming Agents (such as Phoenix's Additional Ability condition and recommended teams) come only from HoYoverse's official reveals and livestreams, apart from Phoenix's Core Passive, Mindscapes and build guidance, which are short rewordings of pre-release information marked "Subject to change" on the site; Severian's Drive Discs and build notes come from his official 3.3 in-game trial, and his signature W-Engine Incarcerating Grip's stats and passive from that trial (as listed by zzz.gg). Phoenix and her W-Engine Plume of Rebirth released in 3.3, and Severian and Incarcerating Grip in 3.3 phase 2 (its stats match HoYoverse's official W-Engine reveal). Sunbringer (Eldreda, Lindverne and Dracaene Sunbringer, an S-rank Fire Armorer of Roscaelifer, listed for 3.4) comes only from HoYoverse's official drip marketing; her portraits (one per member) are cropped from that official art, her blue Void Hunter Fire icon is redrawn from the one in her Agent Record (the Frost, Honed Edge and Auric Ink icons are HoYoverse's official in-game icons), the official Roscaelifer emblem (as posted by HoYoverse on HoYoLAB) and her members' department logos (Administrative Affairs and Central Computing, the latter recoloured to the gold of the official reveal) are taken from HoYoverse's "Five Central Departments" posts, and the "From a mother to her children" verses on her exported cards are quoted from the same reveal, and her kit and build are left blank until they're revealed. Sunbringer's and Robin's Core Skill drops (Higher Dimensional Data: Tattered Dreamveil and Doomsday Blade) come from HoYoLAB's official Agent Upgrade Guide; the enemies that drop them aren't named yet. Kafka (an S-rank Electric Anomaly Agent from the Honkai: Star Rail collaboration, Unknown Realm, listed for 3.4) likewise comes only from HoYoverse's official drip marketing: her portrait is cropped from that art, her quote on exported cards is quoted from it, her kit summary comes from beta information (marked Beta and hidden by default), her Core Skill drops (Toxic Edge and Marrow-Draining Thorn) come from a beta screenshot of her material cost and are marked Estimated, and her build is left blank until it's revealed. Robin (an S-rank Ether Defense Agent from the same collaboration, Unknown Realm, listed for 3.4) comes the same way from her official drip marketing, and the team with Sunbringer and Norma from Sunbringer's official gameplay footage; the Unknown Realm logo is HoYoverse's official emblem. Kafka's and Robin's suggested builds and other teams are estimates from similar Agents (Anomaly Agents for Kafka, Zhao for Robin) and are marked as estimates on the site. Skill summaries in `src/data/skills/` (skills, Core Passive values by level, Additional Abilities, Mindscapes and Potential) are shortened rewordings of the same Wiki's skill text, with the game's numbers kept, and are shared under the same CC BY-SA 4.0 licence. Bangboo skill summaries (`src/data/bangbooSkills.js`) are shortened the same way. Level-up, skill and Core Skill material costs and where they drop (`src/data/materials.js`) come from the same Wiki. W-Engine, Bangboo EXP and Drive Disc levelling costs (`src/data/levelMats.js`) come from Icy Veins' Zenless Zone Zero leveling guide and W-Engine pages (October 2026). Faction descriptions in the Glossary (`src/data/glossary.js`) are short summaries written for this site from facts in Icy Veins' and Game8's faction guides (October 2026). The Ethereals tab's endgame data (`src/data/endgame.js`) is game information: Deadly Assault 3.3.1 dates, weaknesses, resistances and buffs as shown in game (reworded in English), and Shiyu Defense stage weaknesses, buffs, enemy waves, score targets and boss intel as shown in game (reworded in English; the October 16 rotation came from Icy Veins' Critical Node guide); boss art is cropped from HoYoverse's official art. Boss gimmicks are short summaries of the stage effects shown in game and of facts from Game8's and ZZZ Team Forge's boss guides (October 2026). The teams it suggests are picked by the site from those facts and the recommended teams above. The order to level each Agent's skills (`src/data/skillPriority.js`) follows the upgrade order listed on ZZZ Build's Agent pages (zzz-build.com, October 2026). Released content and officially announced Agents are included. For upcoming Agents (currently Sunbringer, Robin and Kafka), and for announced Potentials and buffs of released Agents (currently Vivian and Ju Fufu), the site also shows beta information shared by fan sites, such as kits, signature W-Engine stats, Sunbringer's element name (Genesis Flare) and builds, always marked "Beta, subject to change" with a pointer to the official ZZZ pages. Until their real art is shown, upcoming W-Engines without art use a placeholder: HoYoverse's B-rank Vortex Arrow art, recoloured and marked with a "?". The beta art for Kafka's, Sunbringer's (Dragonfire Mirage) and Robin's signature W-Engines, and their stats and effects, come from 3.4 preview images shared by fan accounts (source: Nanoka), marked Beta. No game files are extracted, decompiled or redistributed.

Recommended builds and best teams on the Agent pages (`src/data/builds.js`) are community picks compiled from [Icy Veins](https://www.icy-veins.com/zenless-zone-zero/)' Zenless Zone Zero build and team guides (October 2026): only the names of W-Engines, Drive Disc sets, stats and Agents are used, not their write-ups. They are recommendations, not official HoYoverse data, and change with new Agents and patches.

Agent roles and stat targets on the Build tab (`src/data/statTargets.js`) come from the community [ZZZ Agent Build Guide](https://docs.google.com/spreadsheets/d/e/2PACX-1vTj2PaPq6Py_1B5fsOPj_Moc-tN_7mut7fICczI6lz1njyEIAInTnfB7lAraX4pYCRGNbaHGlIbFZ90/pubhtml) on Google Sheets; each entry notes the game version it was last updated for.

Every source, and the files that use it, is listed in [SOURCES.md](SOURCES.md), so information from any one source can be changed or removed on request.

## Artwork

| Content | Source | Terms |
| --- | --- | --- |
| Agent portraits in `public/agents/`, Bangboo art in `public/bangboo/`, W-Engine icons in `public/w-engines/`, attribute icons in `public/attributes/`, specialty icons in `public/specialties/` and skill-type icons in `public/skills/`, Drive Disc art in `public/discs/`, item icons in `public/materials/` and faction logos in `public/factions/` (cropped to size and cleaned up for display, otherwise unchanged) | Official game art by HoYoverse | © HoYoverse; publisher's terms apply; not covered by this repository's license |
| Eous sticker on the Urban record player (`public/stickers/eous.webp`, with a white sticker edge added) | Official "En-Nah Stroll" Sticker Pack 1 by HoYoverse (hoyo.link/8QBlFEAL) | © HoYoverse; publisher's terms apply; not covered by this repository's license |
| Cortado, the site mascot (all four headwear versions and its emotes, including the "Chill" sticker in `public/stickers/cortado-chill.webp`), and site icons (`public/mascot*.svg`, `public/favicon.ico`, `public/icon-*.png`, `public/apple-touch-icon.png`, `src/components/Mascot.jsx`) | Original artwork by SilverneoStar (SilverStarneo-Cortado) | [CC BY-NC-ND 4.0](LICENSE-ARTWORK.md); not covered by the MIT License |
| Matcha, Cortado's sister (`public/matcha/`) | Original artwork by SilverneoStar (SilverStarneo-Cortado) | All rights reserved; not covered by the MIT License |
| Leaf sticker on the Wood & copper record player (`public/stickers/leaf.webp`) | Drawn for this site | Covered by this repository's license |

Official artwork is used only for this free, non-commercial fan project, within the publisher's terms, and will be removed on request.

## Third-party software

- [React](https://react.dev): MIT License
- [Vite](https://vitejs.dev): MIT License
- Fonts via [Google Fonts](https://fonts.google.com): Big Shoulders Display, Anton, IBM Plex Sans and IBM Plex Mono, under the SIL Open Font License 1.1

## Contact

Rights holders may request changes or removal of any content by [opening an issue](https://github.com/SilverneoStar/zzz-team-builder/issues).


W-Engine passive effects are short summaries, written in our own words, of each W-Engine's in-game passive at Phase 1. Incarcerating Grip has none yet because it is not released.

## Reading screenshots

"Upload screenshots" reads pictures in the browser with Tesseract.js (Apache License 2.0), loaded from cdn.jsdelivr.net the first time it's used, along with its English language data. Pictures are read on the device and aren't uploaded or saved. Team and build images saved from the site also carry their code inside the PNG file, so the saved image gives the exact code back.

Team and build images also carry a QR code with their code. The QR codes are drawn with the QR Code encoder by Kazuhiko Arase (MIT License), from qrcode-terminal (Apache License 2.0), bundled in `src/lib/vendor/qrcode.js`. Reading a QR code from an uploaded picture uses the browser's own BarcodeDetector when there is one, and otherwise jsQR (Apache License 2.0), loaded from cdn.jsdelivr.net when it's needed. Scanning one with a phone camera gives `ZZZ:` followed by the code, which can be pasted into the site.

**Import from UID** reads a player's public in-game Agent Showcase through the [Enka.Network](https://enka.network) API, via a small relay (`tools/enka-relay`). The ID tables in `src/data/enkaMap.js` are generated from Enka's [API-docs](https://github.com/EnkaNetwork/API-docs) store files by `tools/enka/make_map.py`. The Agent base stats behind Stat progress's build estimate (`src/data/agentStats.js`) come from the same store files, via `tools/enka/make_stats.py`. Enka.Network isn't affiliated with this site or with HoYoverse.

## Music (the hidden Tea Room)

The Tea Room plays the games' official soundtracks from their official
YouTube channels in YouTube's own embedded player, using YouTube API Services.
No audio is copied or hosted here; covers are YouTube's thumbnails of those
videos. Songs and artwork belong to their owners. Playing music there means
agreeing to YouTube's Terms of Service (https://www.youtube.com/t/terms);
YouTube's data use is covered by the Google Privacy Policy
(https://policies.google.com/privacy), and YouTube may serve ads in its player.
The site itself stores nothing about what is played.

