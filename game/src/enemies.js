// Original pelagic sea-creature roster, encounter composer, and telegraphed intent AI.

export const ENEMY_DEFS = {
  lantern_angler: {
    id: 'lantern_angler',
    name: 'Lantern Angler',
    art: 'angler',
    maxHp: 36,
    scale: 1.0,
    pattern: [
      { kind: 'attack', damage: 9, label: 'Abyssal Bite' },
      { kind: 'debuff', damage: 6, weak: 1, label: 'Lure Flash' },
      { kind: 'attack', damage: 13, label: 'Lunge Snap' },
    ],
  },
  barnacle_brute: {
    id: 'barnacle_brute',
    name: 'Barnacle Brute',
    art: 'crab',
    maxHp: 44,
    scale: 1.08,
    pattern: [
      { kind: 'defend_attack', hull: 9, damage: 7, label: 'Shell Bash' },
      { kind: 'attack', damage: 11, label: 'Pincer Crush' },
      { kind: 'defend', hull: 12, barnacle: 2, label: 'Calcify' },
    ],
  },
  drift_jelly: {
    id: 'drift_jelly',
    name: 'Drift Jelly',
    art: 'jelly',
    maxHp: 28,
    scale: 0.92,
    pattern: [
      { kind: 'multi', damage: 4, hits: 2, label: 'Sting Tendrils' },
      { kind: 'debuff', vulnerable: 1, hull: 6, label: 'Static Veil' },
      { kind: 'attack', damage: 10, label: 'Voltaic Pulse' },
    ],
  },
  kelp_lasher: {
    id: 'kelp_lasher',
    name: 'Kelp Lasher',
    art: 'kelp',
    maxHp: 32,
    scale: 0.96,
    pattern: [
      { kind: 'attack', damage: 8, label: 'Frond Whip' },
      { kind: 'defend_attack', hull: 6, damage: 6, label: 'Tangle Coil' },
      { kind: 'multi', damage: 5, hits: 2, label: 'Thorn Snare' },
    ],
  },
  riptide_siren: {
    id: 'riptide_siren',
    name: 'Riptide Siren',
    art: 'siren',
    maxHp: 48,
    scale: 1.04,
    pattern: [
      { kind: 'debuff', damage: 8, weak: 1, label: 'Dread Hymn' },
      { kind: 'multi', damage: 6, hits: 2, label: 'Sonic Undertow' },
      { kind: 'buff', hull: 10, strength: 2, label: 'Tide Chant' },
    ],
  },
  coral_golem: {
    id: 'coral_golem',
    name: 'Coral Golem',
    art: 'golem',
    maxHp: 58,
    scale: 1.15,
    pattern: [
      { kind: 'defend', hull: 14, barnacle: 2, label: 'Reef Guard' },
      { kind: 'attack', damage: 15, label: 'Limestone Slam' },
      { kind: 'defend_attack', hull: 10, damage: 10, label: 'Tectonic Shove' },
    ],
  },
  gloom_moray: {
    id: 'gloom_moray',
    name: 'Gloom Moray',
    art: 'moray',
    maxHp: 46,
    scale: 1.02,
    pattern: [
      { kind: 'attack', damage: 12, label: 'Trench Ambush' },
      { kind: 'multi', damage: 5, hits: 3, label: 'Triple Fang' },
      { kind: 'debuff', vulnerable: 2, damage: 7, label: 'Venom Rip' },
    ],
  },
  abyssal_nautiloid: {
    id: 'abyssal_nautiloid',
    name: 'Abyssal Nautiloid',
    art: 'nautilus',
    isElite: true,
    maxHp: 82,
    scale: 1.24,
    pattern: [
      { kind: 'defend_attack', hull: 12, damage: 11, label: 'Spiral Ram' },
      { kind: 'multi', damage: 6, hits: 3, label: 'Jet Barrage' },
      { kind: 'buff', hull: 14, strength: 2, curse: true, label: 'Abyssal Bilge' },
      { kind: 'attack', damage: 18, label: 'Crushing Jet' },
    ],
  },
  maelstrom_hydra: {
    id: 'maelstrom_hydra',
    name: 'Maelstrom Hydra',
    art: 'hydra',
    isElite: true,
    maxHp: 88,
    scale: 1.26,
    pattern: [
      { kind: 'multi', damage: 6, hits: 2, label: 'Twin Maw' },
      { kind: 'debuff', damage: 10, vulnerable: 1, label: 'Vortex Roar' },
      { kind: 'multi', damage: 7, hits: 3, label: 'Gale Thrash' },
      { kind: 'buff', hull: 12, strength: 3, label: 'Regenerate' },
    ],
  },
  vaelgorth: {
    id: 'vaelgorth',
    name: 'Vaelgorth, Trench Sovereign',
    art: 'leviathan',
    isBoss: true,
    maxHp: 148,
    scale: 1.48,
    pattern: [
      { kind: 'defend_attack', hull: 14, damage: 12, label: 'Sovereign Wake' },
      { kind: 'multi', damage: 7, hits: 3, label: 'Trench Tentacles' },
      { kind: 'buff', hull: 16, strength: 2, curse: true, label: 'Flood the Bilge' },
      { kind: 'attack', damage: 22, label: 'Abyssal Cataclysm' },
      { kind: 'debuff', damage: 11, weak: 1, vulnerable: 1, label: 'Crushing Gaze' },
    ],
  },
};

export function createEnemyInstance(enemyId, slotIndex, fathom = 1) {
  const def = ENEMY_DEFS[enemyId];
  if (!def) throw new Error(`Unknown enemy id: ${enemyId}`);
  const hpBonus = def.isBoss ? 0 : Math.floor((fathom - 1) * 3.5);
  const maxHp = def.maxHp + hpBonus;
  const enemy = {
    uid: `enemy_${slotIndex}_${enemyId}`,
    id: def.id,
    name: def.name,
    art: def.art,
    isElite: Boolean(def.isElite),
    isBoss: Boolean(def.isBoss),
    scale: def.scale ?? 1,
    maxHp,
    hp: maxHp,
    hull: 0,
    strength: 0,
    patternIndex: slotIndex % def.pattern.length,
    pattern: def.pattern,
    statuses: {
      soaked: 0,
      pressure: 0,
      barnacle: 0,
      vulnerable: 0,
      weak: 0,
    },
    intent: null,
    hitFlash: 0,
    lungeOffset: 0,
    dead: false,
  };
  enemy.intent = computeEnemyIntent(enemy);
  return enemy;
}

export function computeEnemyIntent(enemy) {
  const step = enemy.pattern[enemy.patternIndex % enemy.pattern.length];
  let dmg = step.damage ? step.damage + enemy.strength : 0;
  if (dmg > 0 && enemy.statuses.weak > 0) {
    dmg = Math.floor(dmg * 0.75);
  }
  return {
    kind: step.kind,
    label: step.label,
    damage: dmg,
    hits: step.hits ?? (dmg > 0 ? 1 : 0),
    hull: step.hull ?? 0,
    barnacle: step.barnacle ?? 0,
    strength: step.strength ?? 0,
    weak: step.weak ?? 0,
    vulnerable: step.vulnerable ?? 0,
    curse: Boolean(step.curse),
  };
}

export function advanceEnemyIntent(enemy) {
  enemy.patternIndex = (enemy.patternIndex + 1) % enemy.pattern.length;
  enemy.intent = computeEnemyIntent(enemy);
}

export function composeEncounter(roomType, fathom, rng) {
  if (roomType === 'boss') {
    return [createEnemyInstance('vaelgorth', 0, fathom)];
  }
  if (roomType === 'elite') {
    const eliteId = fathom <= 4 ? 'abyssal_nautiloid' : rng.pick(['abyssal_nautiloid', 'maelstrom_hydra']);
    if (eliteId === 'abyssal_nautiloid') {
      return [
        createEnemyInstance('abyssal_nautiloid', 0, fathom),
        createEnemyInstance('drift_jelly', 1, fathom),
      ];
    }
    return [createEnemyInstance('maelstrom_hydra', 0, fathom)];
  }
  if (fathom <= 2) {
    const pairs = [
      ['lantern_angler', 'drift_jelly'],
      ['barnacle_brute', 'kelp_lasher'],
      ['lantern_angler', 'kelp_lasher'],
    ];
    const chosen = rng.pick(pairs);
    return chosen.map((id, i) => createEnemyInstance(id, i, fathom));
  }
  if (fathom <= 5) {
    const pairs = [
      ['lantern_angler', 'barnacle_brute'],
      ['riptide_siren', 'drift_jelly'],
      ['gloom_moray', 'kelp_lasher'],
    ];
    const chosen = rng.pick(pairs);
    return chosen.map((id, i) => createEnemyInstance(id, i, fathom));
  }
  const latePairs = [
    ['coral_golem', 'riptide_siren'],
    ['gloom_moray', 'barnacle_brute'],
    ['coral_golem', 'lantern_angler'],
  ];
  const chosen = rng.pick(latePairs);
  return chosen.map((id, i) => createEnemyInstance(id, i, fathom));
}
