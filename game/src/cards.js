// Complete original card catalog for TIDECRAFT (30 cards + upgrade system + dynamic previews).

let nextCardUid = 1;

export function resetCardUidCounter() {
  nextCardUid = 1;
}

export const CARD_DEFS = {
  // === STARTER DECK ===
  harpoon_cast: {
    id: 'harpoon_cast',
    name: 'Harpoon Cast',
    type: 'strike',
    rarity: 'starter',
    cost: 1,
    target: 'enemy',
    art: 'harpoon',
    damage: 6,
    upgrade: { damage: 9 },
  },
  oak_bulkhead: {
    id: 'oak_bulkhead',
    name: 'Oak Bulkhead',
    type: 'bulwark',
    rarity: 'starter',
    cost: 1,
    target: 'self',
    art: 'shield',
    hull: 6,
    upgrade: { hull: 9 },
  },
  tide_turner: {
    id: 'tide_turner',
    name: 'Tide Turner',
    type: 'bulwark',
    rarity: 'starter',
    cost: 1,
    target: 'self',
    art: 'tide',
    hull: 5,
    shiftTide: 1,
    draw: 1,
    upgrade: { hull: 8, cost: 1, draw: 1 },
  },
  brine_lance: {
    id: 'brine_lance',
    name: 'Brine Lance',
    type: 'strike',
    rarity: 'starter',
    cost: 1,
    target: 'enemy',
    art: 'lance',
    damage: 5,
    soaked: 2,
    upgrade: { damage: 8, soaked: 3 },
  },

  // === COMMON CARDS ===
  undertow_slash: {
    id: 'undertow_slash',
    name: 'Undertow Slash',
    type: 'strike',
    rarity: 'common',
    cost: 1,
    target: 'enemy',
    art: 'wave',
    damage: 7,
    surgeBonusDamage: 5,
    upgrade: { damage: 10, surgeBonusDamage: 7 },
  },
  riptide_barrage: {
    id: 'riptide_barrage',
    name: 'Riptide Barrage',
    type: 'strike',
    rarity: 'common',
    cost: 1,
    target: 'enemy',
    art: 'trident',
    damage: 4,
    hits: 2,
    upgrade: { damage: 5, hits: 2, soaked: 1 },
  },
  depth_charge: {
    id: 'depth_charge',
    name: 'Depth Charge',
    type: 'strike',
    rarity: 'common',
    cost: 2,
    target: 'all',
    art: 'bomb',
    damage: 11,
    pressure: 2,
    upgrade: { damage: 15, pressure: 3 },
  },
  gaff_hook: {
    id: 'gaff_hook',
    name: 'Gaff Hook',
    type: 'strike',
    rarity: 'common',
    cost: 1,
    target: 'enemy',
    art: 'hook',
    damage: 8,
    vulnerable: 1,
    upgrade: { damage: 11, vulnerable: 2 },
  },
  foam_dart: {
    id: 'foam_dart',
    name: 'Foam Dart',
    type: 'strike',
    rarity: 'common',
    cost: 0,
    target: 'enemy',
    art: 'dart',
    damage: 4,
    soaked: 1,
    upgrade: { damage: 6, soaked: 2 },
  },
  coral_ward: {
    id: 'coral_ward',
    name: 'Coral Ward',
    type: 'bulwark',
    rarity: 'common',
    cost: 1,
    target: 'self',
    art: 'coral',
    hull: 7,
    barnacle: 2,
    upgrade: { hull: 10, barnacle: 3 },
  },
  iron_anchor: {
    id: 'iron_anchor',
    name: 'Iron Anchor',
    type: 'bulwark',
    rarity: 'common',
    cost: 1,
    target: 'self',
    art: 'anchor',
    hull: 8,
    anchor: 6,
    upgrade: { hull: 11, anchor: 9 },
  },
  chart_course: {
    id: 'chart_course',
    name: 'Chart Course',
    type: 'bulwark',
    rarity: 'common',
    cost: 1,
    target: 'self',
    art: 'compass',
    draw: 2,
    shiftTide: 1,
    upgrade: { draw: 3, shiftTide: 1 },
  },
  salt_spray: {
    id: 'salt_spray',
    name: 'Salt Spray',
    type: 'bulwark',
    rarity: 'common',
    cost: 1,
    target: 'all',
    art: 'spray',
    soaked: 2,
    weak: 1,
    hull: 4,
    upgrade: { soaked: 3, weak: 2, hull: 6 },
  },
  pressure_valve: {
    id: 'pressure_valve',
    name: 'Pressure Valve',
    type: 'strike',
    rarity: 'common',
    cost: 1,
    target: 'enemy',
    art: 'gauge',
    damage: 5,
    pressure: 3,
    upgrade: { damage: 7, pressure: 4 },
  },
  bilge_pump: {
    id: 'bilge_pump',
    name: 'Bilge Pump',
    type: 'bulwark',
    rarity: 'common',
    cost: 0,
    target: 'self',
    art: 'helm',
    hull: 4,
    gainEnergy: 1,
    exhaust: true,
    upgrade: { hull: 7, gainEnergy: 1, exhaust: true },
  },
  keel_bash: {
    id: 'keel_bash',
    name: 'Keel Slam',
    type: 'strike',
    rarity: 'common',
    cost: 1,
    target: 'enemy',
    art: 'keel',
    damage: 3,
    hullDamageScale: 1,
    upgrade: { cost: 0, damage: 4, hullDamageScale: 1 },
  },

  // === UNCOMMON CARDS ===
  abyssal_spear: {
    id: 'abyssal_spear',
    name: 'Abyssal Spear',
    type: 'strike',
    rarity: 'uncommon',
    cost: 2,
    target: 'enemy',
    art: 'spear',
    damage: 16,
    pressure: 2,
    upgrade: { damage: 22, pressure: 3 },
  },
  whirlpool_snare: {
    id: 'whirlpool_snare',
    name: 'Whirlpool Snare',
    type: 'strike',
    rarity: 'uncommon',
    cost: 1,
    target: 'all',
    art: 'vortex',
    damage: 6,
    soaked: 2,
    shiftTide: 1,
    upgrade: { damage: 9, soaked: 3, shiftTide: 1 },
  },
  storm_lantern_flare: {
    id: 'storm_lantern_flare',
    name: 'Lantern Flare',
    type: 'bulwark',
    rarity: 'uncommon',
    cost: 1,
    target: 'all',
    art: 'lantern',
    vulnerable: 2,
    draw: 1,
    gainEnergy: 1,
    exhaust: true,
    upgrade: { vulnerable: 3, draw: 2, gainEnergy: 1, exhaust: true },
  },
  dreadnought_hull: {
    id: 'dreadnought_hull',
    name: 'Dreadnought Hull',
    type: 'bulwark',
    rarity: 'uncommon',
    cost: 2,
    target: 'self',
    art: 'fortress',
    hull: 16,
    anchor: 10,
    upgrade: { hull: 21, anchor: 14 },
  },
  barnacle_barricade: {
    id: 'barnacle_barricade',
    name: 'Barnacle Spires',
    type: 'bulwark',
    rarity: 'uncommon',
    cost: 1,
    target: 'self',
    art: 'thorns',
    hull: 6,
    barnacle: 4,
    upgrade: { hull: 9, barnacle: 6 },
  },
  sextant_sight: {
    id: 'sextant_sight',
    name: 'Sextant Sight',
    type: 'bulwark',
    rarity: 'uncommon',
    cost: 0,
    target: 'self',
    art: 'sextant',
    draw: 2,
    shiftTide: 1,
    exhaust: true,
    upgrade: { draw: 3, shiftTide: 1, exhaust: false },
  },
  trench_crush: {
    id: 'trench_crush',
    name: 'Trench Crush',
    type: 'strike',
    rarity: 'uncommon',
    cost: 2,
    target: 'enemy',
    art: 'crush',
    damage: 10,
    pressure: 4,
    upgrade: { damage: 14, pressure: 5 },
  },
  kraken_lash: {
    id: 'kraken_lash',
    name: 'Kraken Lash',
    type: 'strike',
    rarity: 'uncommon',
    cost: 2,
    target: 'enemy',
    art: 'tentacle',
    damage: 6,
    hits: 3,
    upgrade: { damage: 8, hits: 3 },
  },

  // === RARE CARDS ===
  maelstrom_current: {
    id: 'maelstrom_current',
    name: 'Maelstrom Current',
    type: 'current',
    rarity: 'rare',
    cost: 1,
    target: 'self',
    art: 'maelstrom',
    tidePower: 6,
    shiftTide: 1,
    upgrade: { tidePower: 9, shiftTide: 1 },
  },
  living_reef: {
    id: 'living_reef',
    name: 'Living Reef',
    type: 'current',
    rarity: 'rare',
    cost: 2,
    target: 'self',
    art: 'reef',
    hullPower: 6,
    barnacle: 3,
    upgrade: { cost: 1, hullPower: 7, barnacle: 4 },
  },
  leviathan_breach: {
    id: 'leviathan_breach',
    name: 'Leviathan Breach',
    type: 'strike',
    rarity: 'rare',
    cost: 2,
    target: 'all',
    art: 'leviathan',
    damage: 18,
    surgeBonusDamage: 8,
    shiftTide: 1,
    upgrade: { damage: 24, surgeBonusDamage: 10, shiftTide: 1 },
  },
  abyssal_surge: {
    id: 'abyssal_surge',
    name: 'Abyssal Surge',
    type: 'bulwark',
    rarity: 'rare',
    cost: 1,
    target: 'self',
    art: 'surge',
    gainEnergy: 2,
    draw: 2,
    shiftTide: 1,
    exhaust: true,
    upgrade: { cost: 0, gainEnergy: 2, draw: 2, shiftTide: 1, exhaust: true },
  },
  siren_reckoning: {
    id: 'siren_reckoning',
    name: 'Tidal Reckoning',
    type: 'strike',
    rarity: 'rare',
    cost: 2,
    target: 'enemy',
    art: 'siren',
    damage: 14,
    soaked: 3,
    pressure: 3,
    upgrade: { damage: 18, soaked: 4, pressure: 4 },
  },

  // === CURSE / STATUS ===
  bilge_water: {
    id: 'bilge_water',
    name: 'Bilge Water',
    type: 'curse',
    rarity: 'curse',
    cost: 1,
    target: 'self',
    art: 'bilge',
    exhaust: true,
    unplayableHint: 'Dead weight. Play to Drain (Exhaust).',
    upgrade: {},
  },
};

export const DRAFTABLE_CARD_IDS = Object.values(CARD_DEFS)
  .filter((c) => c.rarity === 'common' || c.rarity === 'uncommon' || c.rarity === 'rare')
  .map((c) => c.id);

export function createCardInstance(cardId, upgraded = false) {
  const def = CARD_DEFS[cardId];
  if (!def) throw new Error(`Unknown card id: ${cardId}`);
  const inst = {
    uid: nextCardUid++,
    id: def.id,
    name: def.name,
    type: def.type,
    rarity: def.rarity,
    cost: def.cost,
    target: def.target,
    art: def.art,
    upgraded: false,
    damage: def.damage ?? 0,
    hits: def.hits ?? 1,
    hull: def.hull ?? 0,
    soaked: def.soaked ?? 0,
    pressure: def.pressure ?? 0,
    barnacle: def.barnacle ?? 0,
    anchor: def.anchor ?? 0,
    vulnerable: def.vulnerable ?? 0,
    weak: def.weak ?? 0,
    draw: def.draw ?? 0,
    gainEnergy: def.gainEnergy ?? 0,
    shiftTide: def.shiftTide ?? 0,
    surgeBonusDamage: def.surgeBonusDamage ?? 0,
    hullDamageScale: def.hullDamageScale ?? 0,
    tidePower: def.tidePower ?? 0,
    hullPower: def.hullPower ?? 0,
    exhaust: Boolean(def.exhaust),
    unplayableHint: def.unplayableHint ?? '',
  };
  if (upgraded) {
    return upgradeCardInstance(inst);
  }
  return inst;
}

export function upgradeCardInstance(card) {
  if (card.upgraded || card.type === 'curse') return card;
  const def = CARD_DEFS[card.id];
  const patch = def?.upgrade ?? {};
  const next = { ...card, ...patch, upgraded: true };
  next.name = `${def.name}+`;
  return next;
}

export function createStarterDeck() {
  return [
    createCardInstance('harpoon_cast'),
    createCardInstance('harpoon_cast'),
    createCardInstance('harpoon_cast'),
    createCardInstance('harpoon_cast'),
    createCardInstance('oak_bulkhead'),
    createCardInstance('oak_bulkhead'),
    createCardInstance('oak_bulkhead'),
    createCardInstance('oak_bulkhead'),
    createCardInstance('tide_turner'),
    createCardInstance('brine_lance'),
  ];
}

export function computeCardPreview(card, combat, targetEnemy = null) {
  const phase = combat ? combat.getTidePhase() : null;
  let dmg = card.damage || 0;
  if (card.hullDamageScale && combat) {
    dmg += combat.player.hull * card.hullDamageScale;
  }
  if (dmg > 0 && combat) {
    if (phase && phase.id === 'surge') {
      dmg += phase.attackBonus + (card.surgeBonusDamage || 0);
    }
    if (combat.player.statuses.weak > 0) {
      dmg = Math.floor(dmg * 0.75);
    }
    if (targetEnemy) {
      if (targetEnemy.statuses.soaked > 0) {
        dmg += 4;
      }
      if (targetEnemy.statuses.vulnerable > 0) {
        dmg = Math.floor(dmg * 1.5);
      }
    }
  }
  let hull = card.hull || 0;
  if (hull > 0 && combat && phase && phase.id === 'ebb') {
    hull += phase.hullBonus;
  }
  return { damage: dmg, hull };
}

export function formatCardRules(card, combat = null, targetEnemy = null) {
  if (card.type === 'curse') {
    return [card.unplayableHint || 'Drain to Exhaust.'];
  }
  const { damage, hull } = computeCardPreview(card, combat, targetEnemy);
  const lines = [];

  if (damage > 0) {
    const scope = card.target === 'all' ? ' ALL' : '';
    const multi = card.hits > 1 ? `×${card.hits}` : '';
    const scaleHint = card.hullDamageScale ? ' (+Hull)' : '';
    lines.push(`Deal ${damage}${multi} dmg${scope}${scaleHint}.`);
  }
  if (card.surgeBonusDamage > 0) {
    lines.push(`Surge: +${card.surgeBonusDamage} dmg.`);
  }
  if (hull > 0) {
    lines.push(`Gain ${hull} Hull.`);
  }
  if (card.soaked > 0) {
    lines.push(`Apply ${card.soaked} Soaked${card.target === 'all' ? ' ALL' : ''}.`);
  }
  if (card.pressure > 0) {
    lines.push(`Apply ${card.pressure} Pressure${card.target === 'all' ? ' ALL' : ''}.`);
  }
  if (card.vulnerable > 0) {
    lines.push(`Apply ${card.vulnerable} Vulnerable${card.target === 'all' ? ' ALL' : ''}.`);
  }
  if (card.weak > 0) {
    lines.push(`Apply ${card.weak} Weak${card.target === 'all' ? ' ALL' : ''}.`);
  }
  if (card.barnacle > 0) {
    lines.push(`Gain ${card.barnacle} Barnacle.`);
  }
  if (card.anchor > 0) {
    lines.push(`Gain ${card.anchor} Anchor.`);
  }
  if (card.tidePower > 0) {
    lines.push(`Tide Shift: ${card.tidePower} dmg ALL.`);
  }
  if (card.hullPower > 0) {
    lines.push(`Turn start: +${card.hullPower} Hull.`);
  }
  if (card.gainEnergy > 0) {
    lines.push(`Gain +${card.gainEnergy} Tide.`);
  }
  if (card.draw > 0) {
    lines.push(`Draw ${card.draw} card${card.draw > 1 ? 's' : ''}.`);
  }
  if (card.shiftTide > 0) {
    lines.push('Shift Tide phase.');
  }
  if (card.exhaust) {
    lines.push('Exhaust.');
  }
  return lines;
}
