# Sources

Every outside source this site's information comes from, and exactly which files use it, so anything taken from one source can be found and changed or removed if that source asks. Game data is factual information; texts are short summaries written for this site, not copied wording. [NOTICE.md](NOTICE.md) has the full attribution, and each data file names its sources in its header comment.

**Rule for changes:** whenever information from a new source is added, list the source here in the same commit, with the files it went into. To remove a source's information, change or delete the entries in the files listed under it.

## Official (HoYoverse)

| Source | What it gave | Files |
| --- | --- | --- |
| Zenless Zone Zero (the game itself: in-game screens and text) | Endgame rotations (Deadly Assault and Shiyu Defense dates, weaknesses, buffs, waves, score targets), W-Engine passives, Severian's trial build | `src/data/endgame.js`, `src/data/wEngines.js`, `src/data/builds.js` |
| Official reveals, drip marketing, livestreams and Special Programs | Upcoming Agents (Phoenix, Severian, Sunbringer, Kafka, Robin), their teams, What's New, faction ties | `src/data/upcoming.js`, `src/data/news.js`, `src/data/presets.js`, `src/data/passives.js`, `src/data/factions.js`, `src/data/banners.js`, `src/data/offers.js` |
| HoYoLAB (official posts and the Agent Upgrade Guide) | Core Skill drops, Roscaelifer emblem and department logos, stat goals and some build picks | `src/data/materials.js`, `src/data/statTargets.js`, `src/data/builds.js`, `src/lib/buildReview.js`, `src/lib/statEstimate.js`, `public/factions/` |
| Official art, icons and the "En-Nah Stroll" sticker pack | Agent, Bangboo, W-Engine, Drive Disc, attribute, specialty, skill, item and faction art; Eous sticker | `public/agents/`, `public/bangboo/`, `public/w-engines/`, `public/discs/`, `public/attributes/`, `public/specialties/`, `public/skills/`, `public/materials/`, `public/factions/`, `public/stickers/eous.webp`, `public/news/` |
| Official soundtrack on YouTube | Tea Room music (played in YouTube's own player, nothing copied) | `public/music/playlist.txt`, `src/components/MusicRoom.jsx` |
| Eous's official design (the Random Play Bangboo), as seen in official Zenless Zone Zero merchandise photos | The light theme's colours: his white hood (page), black body (nav, tabs, filters), orange ears and scarf (accent) and lime eyes (highlights). Only colours were taken; no picture is used | `src/styles.css` (light theme palette from Eous block) |
| Design references: screenshots of the official Zenless Zone Zero Twitch Drops page and version 3.4 page, shared by the project owner (Dec 2026) | Shapes and lettering style only (player frames, deck-key buttons, slanted titles); no artwork or code copied | `src/frames.css` |

## Community sites and guides

| Source | What it gave | Files |
| --- | --- | --- |
| [Zenless Zone Zero Wiki](https://zenless-zone-zero.fandom.com/) on Fandom (CC BY-SA 4.0) | Agents, W-Engines, Drive Discs, Bangboo, skills, Additional Abilities, Potentials, kit links, materials | `src/data/agents.js`, `src/data/wEngines.js`, `src/data/driveDiscs.js`, `src/data/bangboo.js`, `src/data/bangbooSkills.js`, `src/data/skills/`, `src/data/passives.js`, `src/data/potentials.js`, `src/data/kitLinks.js`, `src/data/kitConditions.js`, `src/data/fieldTime.js`, `src/data/materials.js` |
| [ZZZ Build](https://www.zzz-build.com/best-teams/ye-shunguang) (endgame clear data of 20 Dec 2026), checked against [ZZZ Analytics](https://zzz.analytics.moe/) and [Mobile Gaming Hub](https://mobilegaminghub.com/zenless-zone-zero-tier-list/) | Which two teams are strong enough in 3.4 to be the example teams (Ye Shunguang · Dialyn · Sunna, and Phoenix · Velina · Remielle) | `src/data/presets.js` (the first two in `PRESETS`) |
| Inventory tool: Zenless Zone Zero Wiki on Fandom, [Agent EXP Material](https://zenless-zone-zero.fandom.com/wiki/Agent_EXP_Material), [W-Engine](https://zenless-zone-zero.fandom.com/wiki/W-Engine) and [W-Engine EXP Material](https://zenless-zone-zero.fandom.com/wiki/W-Engine_EXP_Material) (CC BY-SA 4.0) | Agent and W-Engine EXP between level caps, and what each Investigator Log and W-Engine EXP item gives (Agent Lv. 1 to 10, 30 to 40 and 50 to 60 worked out from its running totals) | `src/lib/inventory.js` (`AGENT_EXP`, `ENGINE_EXP`, `exp`) |
| Inventory tool: Game8 ([S-Rank and A-Rank W-Engine materials](https://game8.co/games/Zenless-Zone-Zero/archives/606109)) and [Theria Games](https://theriagames.com/guide/zenless-zone-zero-all-s-rank-w-engines/) | W-Engine components and Denny for each modification | `src/lib/inventory.js` (`ENGINE_STEPS`) |
| Inventory tool: [GameWith](https://gamewith.net/zenless-zone-zero/46296) and [Game8](https://game8.co/games/Zenless-Zone-Zero/archives/460176) | Three of a material tier craft into one of the next, for some Denny | `src/lib/inventory.js` (`groupLeft`, `CRAFT_NOTE`) |
| [Icy Veins](https://www.icy-veins.com/zenless-zone-zero/) | Recommended builds and best teams; leveling costs; faction facts; Critical Node rotation; Pam and Sleepwalkerboo skills | `src/data/builds.js`, `src/data/levelMats.js`, `src/data/glossary.js`, `src/data/endgame.js`, `src/data/bangbooSkills.js` |
| [Game8](https://game8.co) | Faction facts; boss gimmicks | `src/data/glossary.js`, `src/data/endgame.js` |
| [Zenless Optimizer](https://github.com/frzyc/genshin-optimizer) (open source, MIT licence, © its contributors), game data files, Dec 2026 | W-Engine passive numbers at every Phase; check of Agent base stats, Mindscape and Drive Disc numbers | `src/data/enginePhases.js`; checked: `src/data/agentStats.js`, `src/data/skills/`, `src/data/driveDiscs.js` |
| [Game8's Sheer Force guide](https://game8.co/games/Zenless-Zone-Zero/archives/529477), [Icy Veins](https://www.icy-veins.com/forums/topic/83917-zenless-zone-zero-20-new-rage-meter-and-rupture-mechanic-updates), and the community damage formula ([Thereallo's notes](https://gist.github.com/Thereallo1026/b9caf4eb58405db2f79fc4b99d411baf)) | Sheer DMG ignores DEF; DEF and RES as separate multipliers | `src/lib/setCompare.js` |
| ZZZ Team Forge | Boss gimmicks | `src/data/endgame.js` |
| [ZZZ Build](https://zzz-build.com) | Skill upgrade order per Agent | `src/data/skillPriority.js` |
| [Gaming Route](https://gamingroute.com/zenless-zone-zero-codes/) (Dec 26, 2026) | The Version 3.5 livestream time (Dec 30, 11:30 UTC) | `src/data/news.js` (`MILESTONES`) |
| [GachaRevenue](https://revenue.ennead.cc/codes), [zenlesscodes.com](https://zenlesscodes.com/), [gachafeed.moe](https://gachafeed.moe/zzz/codes/), [timesaver.gg](https://timesaver.gg/blog/zenless-zone-zero-codes-september-2026) | Redeem codes, rewards, servers and end dates | `src/data/news.js` (`CODES`) |
| [ZZZ Build achievements](https://www.zzz-build.com/achievements) and [rng.moe Achievement Tracker](https://zzz.rng.moe/en/achievements/normal) (2 Jan 2027) | Achievement names, medals, categories and what each one asks for (reworded); their totals, to check the list | `src/data/achievements.js` |
| [allthings.how ZZZ 3.5](https://allthings.how/zenless-zone-zero-3-5-release-date/), [Vinish.Dev](https://vinish.dev/zenless-zone-zero-3-5-release-date-january-13), [GachaFans 3.5](https://gachafans.com/zzz/news/version-3-5-in-our-times-overview) and [GachaFans 3.4](https://gachafans.com/zzz/versions/3.4) (2 Jan 2027) | Version 3.5 release and banner dates, and how long Robin can be claimed | `src/data/news.js`, `src/data/banners.js`, `src/data/game.js` (`FREE_FOR_NOW`) |
| [zzz.gg](https://zzz.gg) | Incarcerating Grip's stats and passive from Severian's trial | `src/data/wEngines.js` |
| [ZZZ Agent Build Guide](https://docs.google.com/spreadsheets/d/e/2PACX-1vTj2PaPq6Py_1B5fsOPj_Moc-tN_7mut7fICczI6lz1njyEIAInTnfB7lAraX4pYCRGNbaHGlIbFZ90/pubhtml) (community Google Sheet) | Agent roles and stat targets | `src/data/statTargets.js` |
| [Enka.Network](https://enka.network) and its [API-docs](https://github.com/EnkaNetwork/API-docs) store files | Import from UID; ID tables; Agent base stats | `src/lib/enka.js`, `src/data/enkaMap.js`, `src/data/agentStats.js`, `tools/enka/` |
| Nanoka (fan account) | 3.4 preview images: beta art, stats and effects of Kafka's, Sunbringer's and Robin's signature W-Engines (marked Beta) | `src/data/upcoming.js`, `src/data/wEngines.js`, `public/w-engines/` |
| HoYoverse's Kafka Agent posts (Agent Intro, Gameplay Details, Recommended W-Engine, Dec 2026, shared by the project owner) | Kafka's recommended teams and Additional Ability note | `src/data/upcoming.js` |
| Remielle and Velina team guides on Mobalytics, Icy Veins and GameMarket (Dec 2026) | Remielle + Velina as a top team for Kafka, Aria, Grace, Vivian and Piper | `src/data/builds.js`, `src/data/upcoming.js` |
| [zzz.gachabase.net Kafka page, release data](https://zzz.gachabase.net/agents/1651/kafka/release) (3.4.0), checked against [Enka's game data](https://github.com/EnkaNetwork/API-docs), GachaFans and timesaver.gg | Kafka's Core Skill stats (Base ATK +75, Anomaly Proficiency +54), Core Passive numbers and skill multipliers | `src/data/agentStats.js`, `src/data/skills/kafka.json`, `src/data/upcoming.js`, `src/data/teamBuffs.js`, `src/data/moves.js` |
| [Zenless Optimizer](https://github.com/frzyc/genshin-optimizer) (MIT licence, commit 07f25c1) | Damage sim: damage formula, skill multipliers at Lv. 12, and passive and Mindscape numbers for Severian, Phoenix, Sigrid, Ye Shunguang, Yixuan, Miyabi and Alice; Severian's Core Passive at F | `src/data/moves.js`, `src/lib/damage.js`, `src/data/skills/severian-lowell.json` |
| [GachaFans](https://www.gachafans.com/) Kafka guide, and Phoenix guides on [games.gg](https://games.gg/zenless-zone-zero/guides/phoenix-build-guide/) and [BuffBuff](https://buffbuff.com/blog/phoenix-build) | Damage sim: starting combos for Kafka and Phoenix | `src/data/moves.js` |
| Kafka build guides on Icy Veins, GamsGo, GameMarket and BuffBuff (Nov to Dec 2026) | Kafka's slot 5 and 6 main stats, substat order, Thunder Metal 2-piece | `src/data/upcoming.js` |
| Alice build guides on Mobalytics, Icy Veins, GenshinBuilds, Sportskeeda and GosuGamers | Alice's 2-piece order, slot 5 main stat, substat order, Timeweaver | `src/data/builds.js` |
| KodieCalcs Kafka page and infographic (kodiecalcs.pages.dev/zzz/kafka, 3.4 CES), plus Kafka build guides on Icy Veins, GamsGo, TOPUPlive and GameMarket (Dec 2026) | Kafka's 4-piece and 2-piece alternatives, and the note that most of her damage is Disorder | `src/data/upcoming.js` |
| Kafka Deadly Assault usage on [ZZZ Analytics](https://zzz.analytics.moe/wiki/agents/kafka), and Kafka build guides on [timesaver.gg](https://timesaver.gg/blog/zzz-kafka-build), [ZZZ Build](https://www.zzz-build.com/agents/kafka/build), [Mobalytics](https://mobalytics.gg/zzz/builds/kafka-build), [Kaption](https://kaption.one/characters/zenless-zone-zero/kafka/) and [Tradee](https://tradee.gg/blog/zenless-zone-zero/kafka-build-guide) (Jan 2027) | Kafka’s 4-piece choice with and without her signature, and the Energy Regen 2.88 target with Requiem Araneae | `src/data/upcoming.js` |
| Kafka community build guide (infographic shared by the project owner, Dec 2026) | Kafka's W-Engine order, 4-piece and 2-piece sets, main stats, substats, skill order and teams | `src/data/upcoming.js` |
| Fan datamine and beta sites (3.5 beta) | Upcoming Agents' kits, builds and base stats, shown only with beta info on | `src/data/upcoming.js`, `src/data/agentStatsBeta.js`, `src/data/enginePicks.js`, `src/data/teamBuffs.js` |

Synergy checks, team suggestions for endgame, build review grades and "Worth pulling" verdicts are this site's own rules, worked out from the data above.
| [GameWith: Gacha Animations](https://gamewith.net/zenless-zone-zero/46255) (read Dec 27, 2026) | In the game's search animation the TVs show each rank's letter: gold for S, purple for A, blue for B. The pyramid of ten TVs is from the project owner (Dec 27, 2026). The reveal itself is drawn by this site | `src/lib/tvWall.js`, `src/components/FullReveal.jsx`, `src/reveal.css` |

## Software and services

See [NOTICE.md](NOTICE.md#third-party-software): React, Vite, Google Fonts, Tesseract.js, the QR Code encoder by Kazuhiko Arase, jsQR, Enka.Network and YouTube's embedded player.

## Removal requests

Rights holders can ask for any of the information above to be changed or removed by [opening an issue](https://github.com/SilverneoStar/zzz-team-builder/issues); it will be removed from the files listed under that source.
