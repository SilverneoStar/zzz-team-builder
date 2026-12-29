// Tools' Inventory: the materials you own, who you are farming for, and what is
// left. Items go by name (their pictures come from lib/materialIcons.js).
//   have:  { [item name]: amount }
//   plans: { [agentId]: { from, to, skills: [5 levels], skillsTo, coreFrom, coreTo, engine: ''|'S'|'A', eFrom, eTo } }
// Step costs come from data/materials.js; EXP and W-Engine steps are below.
import { useEffect, useState } from 'react';
import { AGENT_BY_ID, SPECIALTY_BY_ID } from '../data/game.js';
import { AGENT_MATS, EXPERT, HUNT, planFor } from '../data/materials.js';
import { ITEMS } from '../data/items.js';
import { CORE_LETTERS } from './myBuilds.js';

const KEY = 'zzz-team-builder:inventory';
export const MONEY = 'Denny';
export const WHO = 'Agent';
export const CRAFT_NOTE = 'Crafting also costs a little Denny, which isn’t counted here.';

// EXP between level caps, 1-10, 10-20 … 50-60 (Zenless Zone Zero Wiki).
const AGENT_EXP = [6000, 24000, 60000, 135000, 225000, 450000];
const ENGINE_EXP = {
  S: [4000, 16000, 40000, 90000, 150000, 300000],
  A: [3200, 12800, 32000, 72000, 120000, 240000],
};
// W-Engine modifications at Lv. 10 … 50: component tier, amount, Denny (Game8).
const ENGINE_STEPS = {
  S: [
    [0, 4, 12000],
    [1, 12, 28000],
    [1, 20, 60000],
    [2, 10, 100000],
    [2, 20, 200000],
  ],
  A: [
    [0, 3, 9600],
    [1, 10, 22400],
    [1, 16, 48000],
    [2, 8, 80000],
    [2, 16, 160000],
  ],
};
const COMPONENTS = ['', 'Reinforced ', 'Specialized '];

const STOPS = ['1', '10', '10+', '20', '20+', '30', '30+', '40', '40+', '50', '50+', '60'].map((s, i) => [
  i,
  `Lv. ${s}`,
]);
const CORE = CORE_LETTERS.map((l, i) => [i, i ? l : 'None']);
const nums = (n) => Array.from({ length: n }, (_, i) => [i + 1, String(i + 1)]);

export const PLUS_HINT = '“Lv. 20+” means the promotion at 20 is done.';
export const newPlan = () => ({
  from: 0,
  to: 11,
  skills: [1, 1, 1, 1, 1],
  skillsTo: 12,
  coreFrom: 0,
  coreTo: 6,
  engine: '',
  eFrom: 0,
  eTo: 11,
});
// Every Agent pays the same amounts, so one whose drops have no name yet still counts.
export const canPlan = (id) => !!AGENT_MATS[id];

/** The plan card's controls, in order. */
export const fieldsOf = (id, p) => [
  { type: 'range', label: 'Level', from: 'from', to: 'to', options: STOPS },
  {
    type: 'levels',
    key: 'skills',
    goal: 'skillsTo',
    names: ['Basic', 'Dodge', 'Assist', 'Special', 'Chain'],
    goalLabel: 'Skills goal',
    options: nums(12),
  },
  { type: 'range', label: 'Core Skill', from: 'coreFrom', to: 'coreTo', options: CORE },
  {
    type: 'select',
    label: 'W-Engine',
    key: 'engine',
    options: [
      ['', 'None'],
      ['S', 'S-Rank'],
      ['A', 'A-Rank'],
    ],
  },
  ...(p.engine ? [{ type: 'range', label: 'W-Engine Lv.', from: 'eFrom', to: 'eTo', options: STOPS }] : []),
];

// "Attack Component", "Attack Certification Seals" … by family, tiers lowest first.
const TIERS = {
  'Promotion seals': ['Basic', 'Advanced', 'Top'],
  'Skill chips': ['Basic', 'Advanced', 'Specialized'],
  'W-Engine components': ['Standard', 'Reinforced', 'Specialized'],
};
const ladder = (group) =>
  ITEMS.filter((it) => it.group === group).map((it) => ({
    id: it.name,
    kind: 'ladder',
    name: it.name,
    from: it.get[0].replace('Combat Simulation (spends Battery Charge)', 'Combat Simulation'),
    items: it.names.map((name, i) => ({ name, label: TIERS[group][i], tier: i + 1 })),
  }));
const exp = (id, name, from, best, items) => ({
  id,
  kind: 'exp',
  name,
  from,
  best,
  items: items.map(([label, item], i) => ({ name: item, label, tier: i + 1, exp: [100, 600, 3000][i] })),
});
export const GROUPS = [
  {
    id: 'tba',
    kind: 'single',
    tba: true,
    name: 'Core Skill drops, names to come',
    from: 'The amounts are the same for every Agent',
    items: [
      { name: 'Higher Dimensional Data', label: 'Higher Dimensional Data', from: 'Expert Challenge', tier: 3 },
      { name: 'Notorious Hunt drop', label: 'Notorious Hunt drop', from: 'Weekly boss', tier: 4 },
    ],
  },
  exp(
    'agentExp',
    'Agent EXP',
    'Combat Simulation · Basic Upgrade Materials',
    'Senior Log',
    ['Trainee', 'Official', 'Senior'].map((l) => [l, `${l} Investigator Log`]),
  ),
  exp(
    'engineExp',
    'W-Engine EXP',
    'Combat Simulation · Basic Upgrade Materials',
    'Energy Module',
    ['Battery', 'Power Supply', 'Energy Module'].map((l) => [l, `W-Engine ${l}`]),
  ),
  ...ladder('Promotion seals'),
  ...ladder('Skill chips'),
  ...ladder('W-Engine components'),
  {
    id: 'expert',
    kind: 'single',
    name: 'Higher Dimensional Data',
    from: 'Expert Challenge',
    items: Object.keys(EXPERT).map((n) => ({ name: `Higher Dimensional Data: ${n}`, label: n, tier: 3 })),
  },
  {
    id: 'hunt',
    kind: 'single',
    name: 'Notorious Hunt drops',
    from: 'Notorious Hunt (weekly)',
    items: Object.keys(HUNT).map((n) => ({ name: n, label: n, tier: 4 })),
  },
  {
    id: 'pass',
    kind: 'single',
    name: 'Skill level 12',
    from: 'Events · New Eridu City Fund',
    items: [{ name: 'Hamster Cage Pass', label: 'Hamster Cage Pass', tier: 4 }],
  },
];

/** What one plan still costs: { [item name]: amount, agentExp, engineExp }. */
export function planCost(id, plan) {
  if (!canPlan(id)) return {};
  const p = { ...newPlan(), ...plan };
  const need = {};
  const add = (k, n) => n && (need[k] = (need[k] ?? 0) + n);
  // Stops to levels: a promotion counts from the cap it happens at.
  const caps = [];
  climb(
    p.from,
    p.to,
    (k) => add('agentExp', AGENT_EXP[k]),
    (k) => caps.push((k + 1) * 10),
  );
  const steps = [
    ...caps.map((at) => ({ level: [at, at + 1], skills: [], core: [0, 0] })),
    { level: [60, 60], skills: p.skills.map((s) => [s, Math.max(s, p.skillsTo)]), core: [p.coreFrom, p.coreTo] },
  ];
  for (const s of steps) {
    const m = planFor(id, s);
    [...m.promotion, ...m.skill, ...m.core].forEach((x) => add(x.name, x.qty));
  }
  if (p.engine) {
    const type = SPECIALTY_BY_ID[AGENT_BY_ID[id].specialty].name;
    climb(
      p.eFrom,
      p.eTo,
      (k) => add('engineExp', ENGINE_EXP[p.engine][k]),
      (k) => {
        const [tier, n, denny] = ENGINE_STEPS[p.engine][k];
        add(`${COMPONENTS[tier]}${type} Component`, n);
        add(MONEY, denny);
      },
    );
  }
  return need;
}

// ---- the sums (the same on the ZZZ, NTE and Silver Palace builders)

/** Adds one stretch of a level bar: even stops lead to a cap (EXP), odd ones to the upgrade at that cap. */
function climb(from, to, onExp, onCap) {
  for (let i = from; i < to; i++) (i % 2 ? onCap : onExp)(i >> 1);
}

/** Everything a set of plans still costs: { [name]: amount, [exp group id]: EXP }. */
export function totalNeed(plans) {
  const sum = {};
  for (const [id, p] of Object.entries(plans))
    for (const [k, n] of Object.entries(planCost(id, p))) sum[k] = (sum[k] ?? 0) + n;
  return sum;
}

/** One card's numbers: each item's need, have, crafted-in amount and what is left. */
export function groupLeft(g, need, have, craft) {
  if (g.kind === 'exp') {
    const want = need[g.id] ?? 0;
    const got = g.items.reduce((t, it) => t + (have[it.name] ?? 0) * it.exp, 0);
    const left = Math.max(0, want - got);
    return { want, got, left, items: Math.ceil(left / g.items.at(-1).exp), done: left === 0 };
  }
  let carry = 0;
  const rows = g.items.map((it) => {
    const want = need[it.name] ?? 0;
    const own = have[it.name] ?? 0;
    const crafted = Math.min(carry, Math.max(0, want - own));
    const spare = own + carry - want;
    // Three of one tier craft into one of the next.
    carry = g.kind === 'ladder' && craft && spare > 0 ? Math.floor(spare / 3) : 0;
    return { ...it, want, own, crafted, left: Math.max(0, want - own - crafted) };
  });
  return { rows, want: rows.reduce((t, r) => t + r.want, 0), done: rows.every((r) => !r.left) };
}

// ---- saved in this browser only
const subs = new Set();
let state = { have: {}, plans: {}, craft: true };
try {
  state = { ...state, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
} catch {
  /* storage blocked: starts empty */
}
const set = (patch) => {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* not kept: fine */
  }
  subs.forEach((f) => f());
};
export function useInventory() {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    subs.add(f);
    return () => subs.delete(f);
  }, []);
  return state;
}
const without = (obj, key) => Object.fromEntries(Object.entries(obj).filter(([k]) => k !== key));
export const setHave = (name, n) => set({ have: n ? { ...state.have, [name]: n } : without(state.have, name) });
export const setPlan = (id, patch) =>
  set({ plans: { ...state.plans, [id]: { ...newPlan(), ...state.plans[id], ...patch } } });
export const removePlan = (id) => set({ plans: without(state.plans, id) });
export const setCraft = (craft) => set({ craft });
export const clearHave = () => set({ have: {} });
/** Adds someone to the plan (if they aren't in it) before opening the Inventory. */
export const track = (id) => !state.plans[id] && setPlan(id, {});
