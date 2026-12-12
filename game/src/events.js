// Post-combat spoils, Haven Harbor (Rest/Forge/Purge), Chandler Shop, and Wreckage Mystery Events.

import { CARD_DEFS, createCardInstance, DRAFTABLE_CARD_IDS, upgradeCardInstance } from './cards.js';
import { getRelicDef, pickUnownedRelic } from './relics.js';

function rollDraftCardIds(count, fathom, rng, boostRare = false) {
  const commons = DRAFTABLE_CARD_IDS.filter((id) => CARD_DEFS[id].rarity === 'common');
  const uncommons = DRAFTABLE_CARD_IDS.filter((id) => CARD_DEFS[id].rarity === 'uncommon');
  const rares = DRAFTABLE_CARD_IDS.filter((id) => CARD_DEFS[id].rarity === 'rare');

  const chosen = [];
  let safety = 0;
  while (chosen.length < count && safety < 40) {
    safety += 1;
    const roll = rng.next();
    const rareChance = boostRare ? 0.34 : 0.14 + fathom * 0.02;
    const uncommonChance = boostRare ? 0.72 : 0.48 + fathom * 0.03;
    let pool = commons;
    if (roll < rareChance) pool = rares;
    else if (roll < uncommonChance) pool = uncommons;
    const pick = rng.pick(pool);
    if (pick && !chosen.includes(pick)) chosen.push(pick);
  }
  return chosen;
}

export function createCombatReward(roomType, fathom, run, rng) {
  const gold =
    roomType === 'elite'
      ? rng.int(42, 58)
      : roomType === 'boss'
        ? 100
        : rng.int(22, 34) + fathom * 2;
  const cardIds = rollDraftCardIds(3, fathom, rng, roomType === 'elite' || roomType === 'boss');
  const cards = cardIds.map((id) => createCardInstance(id, false));
  const relicId = roomType === 'elite' ? pickUnownedRelic(run.relics, rng) : null;

  return {
    roomType,
    gold,
    goldClaimed: false,
    cards,
    cardPicked: false,
    relicId,
    relicClaimed: false,
  };
}

export function createHarborState(run) {
  const healAmount = Math.round(run.maxHp * 0.32);
  return {
    mode: 'choose', // 'choose' | 'upgrade' | 'purge' | 'done'
    healAmount,
    message: 'Calm lantern light shelters your hull. Choose one harbor service.',
  };
}

export function applyHarborHeal(run, harbor) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + harbor.healAmount);
  harbor.mode = 'done';
  harbor.message = `Hull timber patched (+${run.hp - before} HP). Ready to sail.`;
}

export function applyHarborUpgrade(run, harbor, deckIndex) {
  const card = run.deck[deckIndex];
  if (!card || card.upgraded || card.type === 'curse') return false;
  run.deck[deckIndex] = upgradeCardInstance(card);
  harbor.mode = 'done';
  harbor.message = `Forged ${run.deck[deckIndex].name}! Ready to sail.`;
  return true;
}

export function applyHarborPurge(run, harbor, deckIndex) {
  if (run.deck.length <= 5 || !run.deck[deckIndex]) return false;
  const [removed] = run.deck.splice(deckIndex, 1);
  harbor.mode = 'done';
  harbor.message = `Jettisoned ${removed.name} overboard. Ready to sail.`;
  return true;
}

export function createShopState(fathom, run, rng) {
  const cardIds = rollDraftCardIds(4, fathom, rng, true);
  const cards = cardIds.map((id) => {
    const inst = createCardInstance(id, false);
    const price = inst.rarity === 'rare' ? 88 : inst.rarity === 'uncommon' ? 62 : 42;
    return { card: inst, price, sold: false };
  });
  const relics = [];
  const tempOwned = run.relics.slice();
  for (let i = 0; i < 2; i += 1) {
    const id = pickUnownedRelic(tempOwned, rng);
    if (id) {
      tempOwned.push(id);
      relics.push({ relic: getRelicDef(id), price: 95 + i * 20, sold: false });
    }
  }
  return {
    cards,
    relics,
    purgePrice: 45,
    purgeUsed: false,
    purging: false,
    message: 'The Brass Chandler offers pelagic ordnance and rare charms.',
  };
}

const WRECKAGE_EVENTS = [
  {
    id: 'sunken_bell',
    title: 'The Sunken Diving Bell',
    body: 'A riveted brass bell rests on a coral ledge, humming with trapped stormlight. Pry it open or salvage its plating?',
    choices: [
      {
        label: 'Pry Open the Bell',
        hint: 'Gain a random Nautical Charm. Take 9 damage.',
        apply(run, rng) {
          run.hp = Math.max(1, run.hp - 9);
          const relicId = pickUnownedRelic(run.relics, rng);
          if (relicId) {
            run.relics.push(relicId);
            return `A pressurized shock rattles the hull (-9 HP), revealing ${getRelicDef(relicId).name}!`;
          }
          run.gold += 60;
          return 'Recovered 60 Gold sovereigns from inside the bell (-9 HP).';
        },
      },
      {
        label: 'Salvage Brass Fittings',
        hint: 'Gain 55 Gold safely.',
        apply(run) {
          run.gold += 55;
          return 'You strip the brass fittings cleanly (+55 Gold).';
        },
      },
      {
        label: 'Rest Beneath the Kelp',
        hint: 'Restore 16 HP.',
        apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 16);
          return 'Quiet currents mend your hull (+16 HP).';
        },
      },
    ],
  },
  {
    id: 'drifting_cartographer',
    title: 'Drifting Cartographer',
    body: 'A lantern-lit skiff hails you through the mist. Its captain trades deep-trench charts for gold or blood.',
    choices: [
      {
        label: 'Purchase Rare Chart (45 Gold)',
        hint: 'Add a Rare card to your deck.',
        canPick: (run) => run.gold >= 45,
        apply(run, rng) {
          run.gold -= 45;
          const rares = DRAFTABLE_CARD_IDS.filter((id) => CARD_DEFS[id].rarity === 'rare');
          const picked = createCardInstance(rng.pick(rares), false);
          run.deck.push(picked);
          return `You acquire ${picked.name} for 45 Gold.`;
        },
      },
      {
        label: 'Trade Ration Supplies',
        hint: 'Upgrade a random card in your deck.',
        apply(run, rng) {
          const candidates = run.deck
            .map((c, idx) => ({ c, idx }))
            .filter(({ c }) => !c.upgraded && c.type !== 'curse');
          if (!candidates.length) {
            run.gold += 30;
            return 'Your deck is already honed; the captain gifts 30 Gold.';
          }
          const target = rng.pick(candidates);
          run.deck[target.idx] = upgradeCardInstance(target.c);
          return `The cartographer sharpens your strategy: ${run.deck[target.idx].name}!`;
        },
      },
      {
        label: 'Sail On',
        hint: 'Gain 25 Gold from drifting flotsam.',
        apply(run) {
          run.gold += 25;
          return 'You chart onward, netting 25 Gold from passing wreckage.';
        },
      },
    ],
  },
  {
    id: 'bioluminescent_altar',
    title: 'Bioluminescent Altar',
    body: 'Pale coral spires pulse with rhythmic Surge energy. The water around your bow vibrates.',
    choices: [
      {
        label: 'Channel the Surge',
        hint: 'Gain +8 Max HP and heal 8 HP.',
        apply(run) {
          run.maxHp += 8;
          run.hp = Math.min(run.maxHp, run.hp + 8);
          return 'Abyssal light fortifies your vessel (+8 Max HP, +8 HP).';
        },
      },
      {
        label: 'Offer Salt & Iron',
        hint: 'Add an upgraded Uncommon card.',
        apply(run, rng) {
          const uncommons = DRAFTABLE_CARD_IDS.filter((id) => CARD_DEFS[id].rarity === 'uncommon');
          const card = createCardInstance(rng.pick(uncommons), true);
          run.deck.push(card);
          return `The reef grants ${card.name} to your deck.`;
        },
      },
    ],
  },
];

export function createWreckageEvent(rng) {
  const template = rng.pick(WRECKAGE_EVENTS);
  return {
    ...template,
    resolved: false,
    outcomeText: '',
  };
}
