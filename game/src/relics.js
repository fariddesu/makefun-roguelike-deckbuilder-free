// Original brass nautical charms (relics) with passive combat and run hooks.

export const RELIC_DEFS = {
  brass_sextant: {
    id: 'brass_sextant',
    name: 'Brass Sextant',
    icon: 'sextant',
    color: '#f5c542',
    desc: 'Start each voyage combat with +1 card drawn on Turn 1.',
    starter: true,
  },
  coral_pauldron: {
    id: 'coral_pauldron',
    name: 'Coral Pauldron',
    icon: 'coral',
    color: '#4db8e8',
    desc: 'Gain 5 Hull and 2 Barnacle at the start of every combat.',
  },
  tideglass_compass: {
    id: 'tideglass_compass',
    name: 'Tideglass Compass',
    icon: 'compass',
    color: '#49d6b3',
    desc: 'Whenever you shift the Tide manually, gain 4 Hull.',
  },
  storm_lantern: {
    id: 'storm_lantern',
    name: 'Storm Lantern',
    icon: 'lantern',
    color: '#f48c42',
    desc: 'First Strike played during Surge Tide deals +5 bonus damage.',
  },
  kraken_ink: {
    id: 'kraken_ink',
    name: 'Kraken Ink Vial',
    icon: 'ink',
    color: '#c084fc',
    desc: 'Apply 2 Soaked to all enemies at the start of combat.',
  },
  barnacle_bell: {
    id: 'barnacle_bell',
    name: 'Barnacle Bell',
    icon: 'bell',
    color: '#52d6a0',
    desc: 'Gain 1 Tide Energy whenever an enemy suffers a Pressure Crush.',
  },
  abyssal_anchor: {
    id: 'abyssal_anchor',
    name: 'Abyssal Anchor',
    icon: 'anchor',
    color: '#93c5fd',
    desc: 'Start every combat with 8 Anchor (retain Hull between turns).',
  },
  leviathan_scale: {
    id: 'leviathan_scale',
    name: 'Leviathan Scale',
    icon: 'scale',
    color: '#fb7185',
    desc: 'Heal 6 HP after winning any combat encounter.',
  },
  sunken_astrolabe: {
    id: 'sunken_astrolabe',
    name: 'Sunken Astrolabe',
    icon: 'astrolabe',
    color: '#fcd34d',
    desc: 'Every 4th card played in combat grants +1 Tide Energy.',
  },
  maelstrom_coil: {
    id: 'maelstrom_coil',
    name: 'Maelstrom Coil',
    icon: 'coil',
    color: '#38bdf8',
    desc: 'Apply 1 Pressure to all enemies whenever the Tide shifts.',
  },
};

export const RELIC_POOL = Object.values(RELIC_DEFS)
  .filter((r) => !r.starter)
  .map((r) => r.id);

export function hasRelic(relicIds, relicId) {
  return relicIds.includes(relicId);
}

export function getRelicDef(relicId) {
  return RELIC_DEFS[relicId] ?? null;
}

export function pickUnownedRelic(ownedIds, rng) {
  const candidates = RELIC_POOL.filter((id) => !ownedIds.includes(id));
  if (!candidates.length) return null;
  return rng.pick(candidates);
}
