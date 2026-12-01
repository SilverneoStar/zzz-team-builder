// Reads a W-Engine's passive (data/wEngines.js, at Refinement 1) into stat
// buffs for the Build tab's comparison, at full stacks: [{ stat, value, squad,
// part, attr, note }]. Same stats as data/setCombat.js, plus 'Impact%',
// 'Impact' (flat), 'Sheer Force' (flat) and 'PEN Ratio' for ignored DEF.
// `attr` limits a buff to that attribute's hits; `only` to an Agent type.
// Heuristic: written against the passive texts as they are worded on this site.

const ATTRS = 'Physical|Fire|Ice|Electric|Ether|Wind';
const MOVES = /(Basic Attack|Dash Attack|Dodge Counter|EX Special Attack|Special Attack|Ultimate|Chain Attack|Aftershock|Assist)s?\s+(?:and\s+\w+\s+\w+\s+)?(?:[A-Z][a-z]+\s+)?(?:DMG|Daze)/;
const ANOMALY_ONLY = /(Anomaly DMG|Disorder|Abloom|Vortex|Windswept|Laceration|Refringe)/;
const n = (s) => Number(s);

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

export function wPassiveBuffs(w) {
  const out = [];
  const effects = w?.passive?.effect ?? [];
  for (const block of effects) {
    // Conditions on who can use it, for the whole block.
    let only = null;
    const who = block.match(/^(Ice|Fire|Ether|Electric|Physical|Wind) Agents:/) ?? block.match(/Only works for (\w+) Agents/);
    if (who) only = who[1].toLowerCase();
    for (const raw of block.split(/(?<=\.)\s+(?=[A-Z])/)) {
      const s = raw.trim();
      if (!s || /Energy (Regen|Generation)|gain [\d.]+ Energy|less DMG|DMG taken|attacker's DMG/i.test(s)) continue;
      const squad = /all squad members|every squad member|all Agents|whole squad|all friendly|squad’s|squad's/i.test(s) && !/other squad members/i.test(s);
      const others = /other squad members/i.test(s);
      const multi = /stack|each|stacking/i.test(s);
      const k = multi ? stacksOf(s) : 1;
      const push = (stat, value, extra = {}) =>
        out.push({ stat, value: Math.round(value * k * 10) / 10, squad: squad || others, others, only, note: s, ...extra });
      let rest = s;
      const take = (re, fn) => {
        rest = rest.replace(re, (...m) => {
          fn(m);
          return ' ';
        });
      };
      // Ignored RES / DEF.
      take(new RegExp(`ignores? ([\\d.]+)% of (?:the target's |the enemy's |enemy )?(${ATTRS}) RES`, 'gi'), (m) => push('DMG%', n(m[1]) / k, { attr: m[2].toLowerCase(), res: true }));
      take(/ignores? ([\d.]+)% of (?:the target's |the enemy's |enemy )?(?:\w+ )?(?:RES)/gi, (m) => push('DMG%', n(m[1]) / k, { res: true }));
      take(/ignore ([\d.]+)% of (?:the target's |the enemy's |enemy )?DEF|ignore (?:[\d.]+)% of enemy DEF|DEF -([\d.]+)%/gi, (m) => push('PEN Ratio', n(m[1] ?? m[2] ?? 20) / k));
      take(/ignores? ([\d.]+)% of (?:the target's |the enemy's |enemy )?DEF/gi, (m) => push('PEN Ratio', n(m[1]) / k));
      // Attribute DMG.
      take(new RegExp(`(${ATTRS}) (?:Sheer |Sharp )?DMG(?: from Basic and Dash Attacks)? \\+([\\d.]+)%|\\+([\\d.]+)% (${ATTRS}) DMG`, 'g'), (m) => {
        const attr = (m[1] ?? m[4]).toLowerCase();
        const v = n(m[2] ?? m[3]);
        const part = /Basic|Dash|from Basic/.test(m[0]) || /Dash Attack/.test(s.split(m[0])[0].slice(-20));
        push('DMG%', v, { attr, part });
      });
      // Anomaly-only DMG.
      if (ANOMALY_ONLY.test(rest)) {
        take(/\+([\d.]+)%[^.]*?(Anomaly|Disorder|Abloom|Vortex|Windswept|Laceration)|(?:Anomaly|Disorder|Abloom|Vortex|Windswept|Laceration)[\w\s]*DMG(?: dealt)? \+([\d.]+)%/g, (m) =>
          push('DMG%', n(m[1] ?? m[3]), { anomalyOnly: true }),
        );
      }
      // Stats.
      take(/CRIT Rate \+([\d.]+)%|\+([\d.]+)% CRIT Rate/g, (m) => push('CRIT Rate', n(m[1] ?? m[2])));
      take(/CRIT DMG(?: of [^+]*?)? \+([\d.]+)%|\+([\d.]+)% CRIT DMG/g, (m) => push('CRIT DMG', n(m[1] ?? m[2])));
      take(/ATK \+([\d.]+)%|\+([\d.]+)% ATK/g, (m) => push('ATK%', n(m[1] ?? m[2])));
      take(/Impact \+([\d.]+)%|Impact \+([\d.]+)% each/g, (m) => push('Impact%', n(m[1] ?? m[2])));
      take(/Impact \+(\d+)(?!%)/g, (m) => push('Impact', n(m[1])));
      take(/Sheer Force \+(\d+)/g, (m) => push('Sheer Force', n(m[1])));
      take(/Anomaly Proficiency \+(\d+)|\+(\d+) Anomaly Proficiency/g, (m) => push('Anomaly Proficiency', n(m[1] ?? m[2])));
      take(/Daze[^+.]*?\+([\d.]+)%|\+([\d.]+)% Daze/g, (m) => push('Daze%', n(m[1] ?? m[2]), { part: /Basic|Dash|Dodge|Aftershock|Assist/.test(s) && !/EX Special Attack, Chain/.test(s) }));
      // Plain DMG last, so the ones above don't count twice.
      take(/(?:DMG|DMG dealt) \+([\d.]+)%|\+([\d.]+)% (?:DMG|to that skill's DMG)|deal \+?([\d.]+)% DMG|DMG by ([\d.]+)%|DMG \+([\d.]+)% per stack/g, (m) => {
        const v = n(m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[5]);
        push('DMG%', v, { part: MOVES.test(s) || /that skill|Basic Attack DMG|Ultimate DMG|against targets below|below 50%|from behind/i.test(s) });
      });
    }
  }
  return out.filter((b) => b.value > 0);
}
