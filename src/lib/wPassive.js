// Reads a W-Engine's passive (data/wEngines.js, at Refinement 1) into stat
// buffs for the Build tab's comparison, at full stacks: [{ stat, value, squad,
// part, attr, note }]. Same stats as data/setCombat.js, plus 'Impact%',
// 'Impact' (flat), 'Sheer Force' (flat) and 'PEN Ratio' for ignored DEF.
// `attr` limits a buff to that attribute's hits; `only` to an Agent type.
// Heuristic: written against the passive texts as they are worded on this site.

import { ENGINE_PHASES } from '../data/enginePhases.js';

const ATTRS = 'Physical|Fire|Ice|Electric|Ether|Wind';
const MOVES =
  /(Basic Attack|Dash Attack|Dodge Counter|EX Special Attack|Special Attack|Ultimate|Chain Attack|Aftershock|Assist)s?\s+(?:and\s+\w+\s+\w+\s+)?(?:[A-Z][a-z]+\s+)?(?:DMG|Daze)/;
const ANOMALY_ONLY = /(Anomaly DMG|Disorder|Abloom|Vortex|Windswept|Laceration|Refringe)/;
const n = (s) => Number(s);

// "At 3 stacks: DMG +30%" is a condition, not a multiplier, so it isn't read as stacks.
function stacksOf(sentence) {
  const m =
    sentence.match(/up to (\d+)(?! meters)(?!%)/i) ??
    sentence.match(/max (\d+)/i) ??
    sentence.match(/stacking (\d+) times/i) ??
    (/(stacks|stacking) twice/i.test(sentence) ? [0, '2'] : null);
  const k = m ? n(m[1]) : 1;
  // "+3% for 1s per stack, up to 15 stacks" style: cap silly products.
  return Math.min(k, 15);
}

const phaseOf = (p) => Math.min(5, Math.max(1, Math.round(p) || 1));

/**
 * A W-Engine's passive text at a Phase (1–5), with its exact numbers
 * (data/enginePhases.js). Null when its Phase values aren't known yet.
 */
export function passiveTextAt(w, phase = 1) {
  const effect = w?.passive?.effect ?? [];
  const p = phaseOf(phase);
  if (p === 1) return effect;
  const rows = ENGINE_PHASES[w?.id];
  if (!rows) return null;
  const to = new Map();
  for (const row of rows) {
    // "%" rows are percentages, "s" rows cooldowns in seconds.
    const pct = /^[%s]/.exec(row)?.[0] ?? '';
    const v = row.replace(/^[%s]/, '').split('/');
    to.set(v[0] + pct, v[p - 1] + pct);
  }
  // Durations and distances keep their number: only "N%" or a bare number that isn't followed by a unit.
  return effect.map((t) =>
    t.replace(/(?<![\d.,])\d+(?:\.\d+)?(?:%|s\b)?(?!m\b| stacks| meters| seconds| times)/g, (n) => to.get(n) ?? n),
  );
}

/**
 * W-Engine passive at a Phase (1–5), from its exact numbers. The few without
 * published Phase values grow by 15% per Phase, the most common pattern.
 */
export function wPassiveBuffs(w, phase = 1) {
  const text = passiveTextAt(w, phase);
  if (text) return parseBuffs(text);
  const k = 1 + 0.15 * (phaseOf(phase) - 1);
  return parseBuffs(w?.passive?.effect ?? []).map((b) => ({ ...b, value: Math.round(b.value * k * 10) / 10 }));
}

/** How much stronger the passive is at Phase 5 than at Phase 1 (1.6 = +60%): its numbers' average. */
export function phaseGrowth(w) {
  const rows = (ENGINE_PHASES[w?.id] ?? [])
    .map((r) => r.replace(/^[%s]/, '').split('/').map(Number))
    .filter((v) => v[0] && v[4] > v[0]);
  return rows.length ? rows.reduce((n, v) => n + v[4] / v[0], 0) / rows.length : 1.6;
}

/** The same reading for any list of effect texts (Agent kits, Mindscapes). */
export function parseBuffs(effects) {
  const out = [];
  for (const block of effects) {
    // Conditions on who can use it, for the whole block.
    let only = null;
    const who =
      block.match(/^(Ice|Fire|Ether|Electric|Physical|Wind) Agents:/) ?? block.match(/Only works for (\w+) Agents/);
    if (who) only = who[1].toLowerCase();
    for (const raw of block.split(/(?<=\.)\s+(?=[A-Z])/)) {
      const s = raw.trim();
      if (!s || /Energy (Regen|Generation)|gain [\d.]+ Energy|less DMG|DMG taken|attacker's DMG/i.test(s)) continue;
      const squad =
        /all squad members|every squad member|all Agents|whole squad|all friendly|squad’s|squad's|the squad gets|the squad gains|squad gets/i.test(
          s,
        ) && !/other squad members|everyone else/i.test(s);
      const others = /other squad members|everyone else/i.test(s);
      const multi = /stack|each|stacking/i.test(s);
      let k = multi ? stacksOf(s) : 1;
      // "Each X stack gives …" with the cap in the next sentence.
      if (k === 1 && /each [\w\s]*stack/i.test(s)) k = stacksOf(block);
      // "Each X stack gives +N%. At 10 stacks …": the cap given as "at N stacks".
      if (k === 1 && /each [\w\s]*stack/i.test(s)) k = Math.min(15, n(block.match(/at (\d+) stacks/i)?.[1] ?? 1));
      const push = (stat, value, extra = {}) =>
        out.push({
          stat,
          value: Math.round(value * k * 10) / 10,
          squad: squad || others,
          others,
          only,
          note: s,
          ...extra,
        });
      let rest = s;
      const take = (re, fn) => {
        rest = rest.replace(re, (...m) => {
          fn(m);
          return ' ';
        });
      };
      // Ignored RES / DEF: "12.5% per stack" counts every stack; a plain number is the total.
      const per = /(?:RES|DEF)(?: \w+)? per stack|ignores? [^.]*\(stacks up to/i.test(s) ? 1 : k;
      const move =
        /(Basic Attack|Dash Attack|EX Special Attack|Chain Attack|Ultimate|Aftershock)[\w\s]*? ignores? /.test(s);
      take(new RegExp(`ignores? ([\\d.]+)% (?:of )?(?:the target's |the enemy's |enemy )?(${ATTRS}) RES`, 'gi'), (m) =>
        push('DMG%', n(m[1]) / per, { attr: m[2].toLowerCase(), res: true, part: move }),
      );
      take(
        /ignores? ([\d.]+)% (?:of )?(?:the target['’]s |the enemy['’]s |enem(?:y|ies['’]) )?(?:[\w-]+ ){0,2}RES/gi,
        (m) => push('DMG%', n(m[1]) / per, { res: true, part: move }),
      );
      take(
        /ignore ([\d.]+)% of (?:the target's |the enemy's |enemy )?DEF|ignore (?:[\d.]+)% of enemy DEF|DEF -([\d.]+)%/gi,
        (m) => push('PEN Ratio', n(m[1] ?? m[2] ?? 20) / per, { part: move }),
      );
      take(/ignores? ([\d.]+)% of (?:the target's |the enemy's |enemy )?DEF/gi, (m) =>
        push('PEN Ratio', n(m[1]) / per, { part: move }),
      );
      // Attribute DMG.
      take(
        new RegExp(
          `(${ATTRS}) (?:Sheer |Sharp )?DMG(?: from Basic and Dash Attacks)? \\+([\\d.]+)%|\\+([\\d.]+)% (${ATTRS}) DMG`,
          'g',
        ),
        (m) => {
          const attr = (m[1] ?? m[4]).toLowerCase();
          const v = n(m[2] ?? m[3]);
          const part = /Basic|Dash|from Basic/.test(m[0]) || /Dash Attack/.test(s.split(m[0])[0].slice(-20));
          push('DMG%', v, { attr, part });
        },
      );
      // Anomaly-only DMG.
      if (ANOMALY_ONLY.test(rest)) {
        take(
          /\+([\d.]+)%[^.]*?(Anomaly|Disorder|Abloom|Vortex|Windswept|Laceration)|(?:Anomaly|Disorder|Abloom|Vortex|Windswept|Laceration)[\w\s]*DMG(?: dealt)? \+([\d.]+)%/g,
          (m) => push('DMG%', n(m[1] ?? m[3]), { anomalyOnly: true }),
        );
      }
      // Stats.
      take(/CRIT Rate \+([\d.]+)%|\+([\d.]+)% CRIT Rate/g, (m) => push('CRIT Rate', n(m[1] ?? m[2])));
      take(/CRIT DMG(?: of [^+]*?)? \+([\d.]+)%|\+([\d.]+)% CRIT DMG/g, (m) => push('CRIT DMG', n(m[1] ?? m[2])));
      take(/ATK \+([\d.]+)%|\+([\d.]+)% ATK/g, (m) => push('ATK%', n(m[1] ?? m[2])));
      take(/Impact \+([\d.]+)%|Impact \+([\d.]+)% each/g, (m) => push('Impact%', n(m[1] ?? m[2])));
      take(/Impact \+(\d+)(?!%)/g, (m) => push('Impact', n(m[1])));
      take(/Sheer Force \+(\d+)/g, (m) => push('Sheer Force', n(m[1])));
      take(/Anomaly Proficiency \+(\d+)|\+(\d+) Anomaly Proficiency/g, (m) =>
        push('Anomaly Proficiency', n(m[1] ?? m[2])),
      );
      take(/([\d.]+)% more Daze/g, (m) => push('Daze%', n(m[1])));
      take(/Daze[^+.]*?\+([\d.]+)%|\+([\d.]+)% Daze/g, (m) =>
        push('Daze%', n(m[1] ?? m[2]), {
          part: /Basic|Dash|Dodge|Aftershock|Assist/.test(s) && !/EX Special Attack, Chain/.test(s),
        }),
      );
      take(/([\d.]+)% more DMG/g, (m) => push('DMG%', n(m[1]), { part: true }));
      // Plain DMG last, so the ones above don't count twice.
      take(
        /(?:DMG|DMG dealt) \+([\d.]+)%|\+([\d.]+)% (?:DMG|to that skill's DMG)|deal \+?([\d.]+)% DMG|DMG by ([\d.]+)%|DMG \+([\d.]+)% per stack/g,
        (m) => {
          const v = n(m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[5]);
          push('DMG%', v, {
            part:
              MOVES.test(s) ||
              /that skill|Basic Attack DMG|Ultimate DMG|against targets below|below 50%|from behind/i.test(s),
          });
        },
      );
    }
  }
  return out.filter((b) => b.value > 0);
}

// Awakened Potentials the text reader can't turn into numbers on its own,
// written out by hand. `i` is 0 at the unlock level (II) … 4 at VI.
const AWAKENED_BUFFS = {
  // Vivian: squad DMG +7% ×3 from Featherbloom; Disorder +15% for the squad and
  // her Abloom ratio count for Anomaly only.
  'Ballad of Stars and Moonlight': (i) => [
    { stat: 'DMG%', value: 21, squad: true, note: '3 Featherbloom stacks' },
    { stat: 'DMG%', value: 15, squad: true, anomalyOnly: true, note: 'Disorder DMG' },
    { stat: 'DMG%', value: [20, 31, 42, 53, 65][i], anomalyOnly: true, part: true, note: 'Abloom DMG ratio' },
  ],
  // Ju Fufu: Tiger's Roar Chain Attack / Ultimate final DMG for the squad, Hu Wei Daze.
  'Righteous Soul': (i) => [
    {
      stat: 'DMG%',
      value: [3, 4.7, 6.4, 8.1, 10][i],
      squad: true,
      part: true,
      note: 'Chain Attack final DMG in Tiger’s Roar',
    },
    {
      stat: 'DMG%',
      value: [8, 12, 16, 20, 25][i],
      squad: true,
      part: true,
      note: 'Ultimate final DMG in Tiger’s Roar',
    },
    { stat: 'Daze%', value: [16, 24, 32, 40, 50][i], part: true, note: 'Hu Wei Basic and Dash Attacks' },
  ],
  // S0 Anby: Voltage Surge's squad Aftershock bonus rises from 25% to 34–50%.
  Electropulse: (i) => [
    {
      stat: 'DMG%',
      value: [34, 38, 42, 46, 50][i] - 25,
      squad: true,
      part: true,
      note: 'squad Aftershock DMG, on top of the 25% before',
    },
  ],
  // Burnice: +1–2% DMG per 0.1 initial Energy Regen past 1.8, up to +20%.
  'Boiling Point Party': (i) => [
    { stat: 'DMG%', value: Math.min(20, [1, 1.25, 1.5, 1.75, 2][i] * 10), note: 'with 2.8+ Energy Regen' },
  ],
  // Rina: each 1% of her PEN Ratio gives the squad 3–8 ATK (up to 576),
  // counted at a typical 70% PEN Ratio.
  'Perfect Service': (i) => [
    { stat: 'PEN Ratio', value: 1.6 },
    {
      stat: 'ATK',
      value: Math.min(576, Math.round([3, 4.2, 5.5, 6.7, 8][i] * 70)),
      squad: true,
      note: 'flat, at about 70% PEN Ratio',
    },
  ],
};

/**
 * An Agent's own buffs from their skills JSON (data/skills/<id>.json): Core
 * Passive at a Core level (0 none … 6 F), Additional Ability, Mindscapes
 * up to `mindscape`, and Potential Vision (0–6) upgrades and Awakened Potential. Each buff carries `from` for the comparison's list.
 */
export function kitBuffs(kit, core = 6, mindscape = 0, potential = 0) {
  if (!kit) return [];
  const lvl = Math.min(6, Math.max(0, core ?? 6));
  const fill = (c) => {
    const vals = Object.values(c?.values ?? {});
    return (c?.text ?? '').replace(/\{(\d+)\}/g, (_, i) =>
      String(vals[Number(i)]?.[lvl] ?? '')
        .split(' / ')[0]
        .replace(/,/g, ''),
    );
  };
  // Kit numbers over +60% are nearly always for one skill or hit type.
  const tag = (list, from) =>
    list
      .filter((b) => b.stat === 'ATK' || b.value <= 100)
      .map((b) => ({ ...b, from, part: b.part || ((b.stat === 'DMG%' || b.stat === 'CRIT DMG') && b.value > 60) }));
  const out = [
    ...tag(parseBuffs([fill(kit.core)]), 'Core Passive'),
    ...tag(parseBuffs([kit.ability?.text ?? '']), 'Additional Ability'),
  ];
  // "ATK equal to 30% of her initial ATK, up to 1050" (Sunna): a squad ATK buff
  // that scales with the Agent's own ATK; sideOf works out the value.
  const share = fill(kit.core).match(/ATK equal to (\d+(?:\.\d+)?)% of (?:her|his|their) initial ATK, up to (\d+)/i);
  if (share)
    out.push({
      stat: 'ATK',
      value: Number(share[2]),
      ofInitial: Number(share[1]),
      squad: true,
      from: 'Core Passive',
      note: `${share[1]}% of initial ATK`,
    });
  (kit.mindscapes ?? []).slice(0, mindscape).forEach((t, i) => out.push(...tag(parseBuffs([t]), `M${i + 1}`)));
  // Potential Vision: level I upgrades skills; the Awakened Potential unlocks
  // at its `from` level and grows each level after.
  const pot = kit.potential;
  if (pot && potential >= 1) {
    const ups = (pot.skills ?? []).filter((x) => /Core Passive|Additional Ability/.test(x[0])).map((x) => x[2]);
    out.push(...tag(parseBuffs(ups), 'Potential I'));
    const aw = pot.awakened;
    if (aw && potential >= (aw.from ?? 2)) {
      const i = Math.min(potential - (aw.from ?? 2), (aw.values?.[0]?.length ?? 1) - 1);
      const text = (aw.text ?? '').replace(/\{(\d+)\}/g, (_, j) => aw.values?.[Number(j)]?.[i] ?? '');
      const hand = AWAKENED_BUFFS[aw.name];
      out.push(...tag(hand ? hand(i) : parseBuffs([text]), `Awakened Potential ${aw.name}`));
    }
  }
  return out;
}
