// Complete tactical roguelike deckbuilder combat engine for TIDECRAFT.
// Handles deck piles, energy, Tide Cycle transitions, status synergies, enemy AI, and event hooks.

import { RUN_DEFAULTS, TIDE_PHASES } from './config.js';
import { computeCardPreview, createCardInstance } from './cards.js';
import { advanceEnemyIntent, computeEnemyIntent } from './enemies.js';
import { hasRelic } from './relics.js';

export function createCombatState({ run, enemies, roomType, rng, onEvent }) {
  const emit = typeof onEvent === 'function' ? onEvent : () => {};

  const combat = {
    roomType,
    turn: 0,
    phaseIndex: 0, // 0 = Ebb, 1 = Swell, 2 = Surge
    energy: RUN_DEFAULTS.baseEnergy,
    maxEnergy: RUN_DEFAULTS.baseEnergy,
    cardsPlayedThisCombat: 0,
    surgeLanternUsedThisTurn: false,
    player: {
      hp: run.hp,
      maxHp: run.maxHp,
      hull: 0,
      statuses: {
        barnacle: 0,
        anchor: 0,
        weak: 0,
        vulnerable: 0,
        tidePower: 0,
        hullPower: 0,
      },
      hitFlash: 0,
    },
    enemies,
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    selectedHandIndex: -1,
    targetEnemyIndex: 0,
    phase: 'player', // 'player' | 'enemy' | 'victory' | 'defeat'
    enemyQueueIndex: 0,
    enemyStepTimer: 0,
    lastLog: 'Chart your strikes. Shift the Tide to unleash combos.',
    stats: {
      damageDealt: 0,
      hullGained: 0,
      cardsPlayed: 0,
      tideShifts: 0,
    },
    getTidePhase() {
      return TIDE_PHASES[this.phaseIndex % TIDE_PHASES.length];
    },
  };

  // Relic combat-start triggers
  if (hasRelic(run.relics, 'coral_pauldron')) {
    combat.player.hull += 5;
    combat.player.statuses.barnacle += 2;
  }
  if (hasRelic(run.relics, 'abyssal_anchor')) {
    combat.player.statuses.anchor += 8;
  }
  if (hasRelic(run.relics, 'kraken_ink')) {
    for (const enemy of combat.enemies) {
      enemy.statuses.soaked += 2;
    }
  }

  function syncTargetIndex() {
    if (combat.enemies[combat.targetEnemyIndex] && !combat.enemies[combat.targetEnemyIndex].dead) {
      return;
    }
    const idx = combat.enemies.findIndex((e) => !e.dead);
    combat.targetEnemyIndex = idx >= 0 ? idx : 0;
  }

  function checkOutcome() {
    if (combat.player.hp <= 0) {
      combat.player.hp = 0;
      combat.phase = 'defeat';
      run.hp = 0;
      emit({ type: 'defeat' });
      return true;
    }
    if (combat.enemies.every((e) => e.dead)) {
      combat.phase = 'victory';
      run.hp = combat.player.hp;
      if (hasRelic(run.relics, 'leviathan_scale')) {
        run.hp = Math.min(run.maxHp, run.hp + 6);
        combat.player.hp = run.hp;
      }
      emit({ type: 'victory' });
      return true;
    }
    return false;
  }

  function drawCards(count) {
    let drawn = 0;
    for (let i = 0; i < count; i += 1) {
      if (combat.hand.length >= 9) break;
      if (combat.drawPile.length === 0) {
        if (combat.discardPile.length === 0) break;
        combat.drawPile = rng.shuffle(combat.discardPile);
        combat.discardPile = [];
        emit({ type: 'shuffle' });
      }
      const nextCard = combat.drawPile.pop();
      if (nextCard) {
        combat.hand.push(nextCard);
        drawn += 1;
      }
    }
    if (drawn > 0) emit({ type: 'draw', count: drawn });
    return drawn;
  }

  function shiftTide(steps = 1, manual = true) {
    combat.phaseIndex = (combat.phaseIndex + steps) % TIDE_PHASES.length;
    combat.stats.tideShifts += 1;
    const phase = combat.getTidePhase();
    emit({ type: 'tide_shift', phase });

    if (manual && hasRelic(run.relics, 'tideglass_compass')) {
      combat.player.hull += 4;
      combat.stats.hullGained += 4;
      emit({ type: 'player_hull', amount: 4 });
    }
    if (hasRelic(run.relics, 'maelstrom_coil')) {
      for (const e of combat.enemies) {
        if (!e.dead) applyPressure(e, 1);
      }
    }
    if (combat.player.statuses.tidePower > 0) {
      for (const e of combat.enemies) {
        if (!e.dead) {
          dealDamageToEnemy(e, combat.player.statuses.tidePower, { piercing: false, fromStrike: false });
        }
      }
      checkOutcome();
    }
  }

  function applyPressure(enemy, amount) {
    if (enemy.dead || amount <= 0) return;
    enemy.statuses.pressure += amount;
    emit({ type: 'enemy_status', enemy, label: `PRESSURE +${amount}`, color: '#c084fc' });
    if (enemy.statuses.pressure >= 5) {
      enemy.statuses.pressure -= 5;
      const crushDmg = combat.getTidePhase().id === 'surge' ? 24 : 18;
      dealDamageToEnemy(enemy, crushDmg, { piercing: true, fromStrike: false, label: 'CRUSH' });
      emit({ type: 'crush', enemy, amount: crushDmg });
      if (hasRelic(run.relics, 'barnacle_bell')) {
        combat.energy += 1;
        emit({ type: 'energy_gain', amount: 1 });
      }
    }
  }

  function dealDamageToEnemy(enemy, rawAmount, opts = {}) {
    if (enemy.dead || rawAmount <= 0) return 0;
    let remaining = rawAmount;
    let blocked = 0;
    if (!opts.piercing && enemy.hull > 0) {
      blocked = Math.min(enemy.hull, remaining);
      enemy.hull -= blocked;
      remaining -= blocked;
    }
    if (remaining > 0) {
      enemy.hp = Math.max(0, enemy.hp - remaining);
      combat.stats.damageDealt += remaining;
      run.stats.totalDamage += remaining;
    }
    enemy.hitFlash = 1.0;
    enemy.lungeOffset = 10;
    emit({
      type: 'enemy_hit',
      enemy,
      amount: remaining,
      blocked,
      isSurge: combat.getTidePhase().id === 'surge',
      label: opts.label || null,
    });
    if (enemy.hp <= 0) {
      enemy.dead = true;
      emit({ type: 'enemy_defeated', enemy });
      syncTargetIndex();
    }
    return remaining;
  }

  function dealDamageToPlayer(rawAmount, attacker = null) {
    if (rawAmount <= 0) return 0;
    let dmg = rawAmount;
    if (combat.player.statuses.vulnerable > 0) {
      dmg = Math.floor(dmg * 1.5);
    }
    let blocked = 0;
    if (combat.player.hull > 0) {
      blocked = Math.min(combat.player.hull, dmg);
      combat.player.hull -= blocked;
      dmg -= blocked;
    }
    if (dmg > 0) {
      combat.player.hp = Math.max(0, combat.player.hp - dmg);
      combat.player.hitFlash = 1.0;
    }
    run.hp = combat.player.hp;
    emit({ type: 'player_hit', amount: dmg, blocked });

    if (attacker && !attacker.dead && combat.player.statuses.barnacle > 0) {
      dealDamageToEnemy(attacker, combat.player.statuses.barnacle, {
        piercing: false,
        fromStrike: false,
        label: 'BARNACLE',
      });
    }
    return dmg;
  }

  function startPlayerTurn() {
    combat.turn += 1;
    combat.phase = 'player';
    combat.energy = combat.maxEnergy;
    combat.surgeLanternUsedThisTurn = false;
    combat.selectedHandIndex = -1;

    // Retain Hull up to Anchor value, otherwise reset to 0
    if (combat.player.statuses.anchor > 0) {
      combat.player.hull = Math.min(combat.player.hull, combat.player.statuses.anchor);
    } else {
      combat.player.hull = 0;
    }

    // Advance Tide automatically on turn 2+
    if (combat.turn > 1) {
      shiftTide(1, false);
    }

    // Living Reef power
    if (combat.player.statuses.hullPower > 0) {
      combat.player.hull += combat.player.statuses.hullPower;
      combat.stats.hullGained += combat.player.statuses.hullPower;
      emit({ type: 'player_hull', amount: combat.player.statuses.hullPower });
    }

    // Decay player temporary debuffs
    if (combat.player.statuses.weak > 0) combat.player.statuses.weak -= 1;
    if (combat.player.statuses.vulnerable > 0) combat.player.statuses.vulnerable -= 1;

    // Draw cards (Base 5 + Swell Tide bonus + Brass Sextant on turn 1)
    let drawCount = RUN_DEFAULTS.baseHandDraw;
    if (combat.getTidePhase().extraDraw > 0) {
      drawCount += combat.getTidePhase().extraDraw;
    }
    if (combat.turn === 1 && hasRelic(run.relics, 'brass_sextant')) {
      drawCount += 1;
    }
    drawCards(drawCount);

    // Refresh enemy intents to reflect any status changes
    for (const enemy of combat.enemies) {
      if (!enemy.dead) {
        enemy.intent = computeEnemyIntent(enemy);
      }
    }
    syncTargetIndex();
    combat.lastLog = `Turn ${combat.turn} — ${combat.getTidePhase().label}: ${combat.getTidePhase().bonusText}`;
    emit({ type: 'turn_start', turn: combat.turn, phase: combat.getTidePhase() });
  }

  function canPlayCard(handIndex) {
    if (combat.phase !== 'player') return false;
    const card = combat.hand[handIndex];
    if (!card) return false;
    return combat.energy >= card.cost;
  }

  function playCard(handIndex, explicitTargetIndex = null) {
    if (!canPlayCard(handIndex)) return false;
    const card = combat.hand[handIndex];

    let targetEnemy = null;
    if (card.target === 'enemy') {
      const idx = explicitTargetIndex !== null ? explicitTargetIndex : combat.targetEnemyIndex;
      targetEnemy = combat.enemies[idx];
      if (!targetEnemy || targetEnemy.dead) {
        targetEnemy = combat.enemies.find((e) => !e.dead) ?? null;
      }
      if (!targetEnemy) return false;
      combat.targetEnemyIndex = combat.enemies.indexOf(targetEnemy);
    }

    combat.energy -= card.cost;
    combat.hand.splice(handIndex, 1);
    combat.selectedHandIndex = -1;
    combat.cardsPlayedThisCombat += 1;
    combat.stats.cardsPlayed += 1;
    run.stats.cardsPlayed += 1;

    emit({ type: 'card_play', card, targetEnemy });

    // Sunken Astrolabe trigger (every 4th card)
    if (hasRelic(run.relics, 'sunken_astrolabe') && combat.cardsPlayedThisCombat % 4 === 0) {
      combat.energy += 1;
      emit({ type: 'energy_gain', amount: 1 });
    }

    // Resolve Damage
    if (card.damage > 0 || card.hullDamageScale > 0) {
      const targets = card.target === 'all' ? combat.enemies.filter((e) => !e.dead) : [targetEnemy];
      const stormBonus =
        card.type === 'strike' &&
        combat.getTidePhase().id === 'surge' &&
        !combat.surgeLanternUsedThisTurn &&
        hasRelic(run.relics, 'storm_lantern')
          ? 5
          : 0;
      if (stormBonus > 0) combat.surgeLanternUsedThisTurn = true;

      for (const foe of targets) {
        for (let h = 0; h < (card.hits || 1); h += 1) {
          if (foe.dead) break;
          const preview = computeCardPreview(card, combat, foe);
          const totalDmg = preview.damage + (h === 0 ? stormBonus : 0);
          const hadSoaked = foe.statuses.soaked > 0;
          dealDamageToEnemy(foe, totalDmg, { piercing: false, fromStrike: true });
          if (hadSoaked) {
            foe.statuses.soaked = Math.max(0, foe.statuses.soaked - 1);
          }
          if (!foe.dead && foe.statuses.barnacle > 0) {
            dealDamageToPlayer(foe.statuses.barnacle, null);
          }
        }
      }
    }

    // Resolve Hull
    if (card.hull > 0) {
      const { hull } = computeCardPreview(card, combat, null);
      combat.player.hull += hull;
      combat.stats.hullGained += hull;
      emit({ type: 'player_hull', amount: hull });
    }

    // Resolve Self Buffs & Powers
    if (card.barnacle > 0) {
      combat.player.statuses.barnacle += card.barnacle;
      emit({ type: 'player_status', label: `BARNACLE +${card.barnacle}`, color: '#52d6a0' });
    }
    if (card.anchor > 0) {
      combat.player.statuses.anchor += card.anchor;
      emit({ type: 'player_status', label: `ANCHOR +${card.anchor}`, color: '#f5c542' });
    }
    if (card.tidePower > 0) {
      combat.player.statuses.tidePower += card.tidePower;
      emit({ type: 'player_status', label: `UNDERTOW +${card.tidePower}`, color: '#38bdf8' });
    }
    if (card.hullPower > 0) {
      combat.player.statuses.hullPower += card.hullPower;
      emit({ type: 'player_status', label: `CORAL +${card.hullPower}`, color: '#34d399' });
    }

    // Resolve Enemy Statuses
    const statusTargets =
      card.target === 'all'
        ? combat.enemies.filter((e) => !e.dead)
        : targetEnemy && !targetEnemy.dead
          ? [targetEnemy]
          : [];
    for (const foe of statusTargets) {
      if (card.soaked > 0) {
        foe.statuses.soaked += card.soaked;
        emit({ type: 'enemy_status', enemy: foe, label: `SOAKED +${card.soaked}`, color: '#4fc3f7' });
      }
      if (card.vulnerable > 0) {
        foe.statuses.vulnerable += card.vulnerable;
        emit({ type: 'enemy_status', enemy: foe, label: `VULN +${card.vulnerable}`, color: '#f87171' });
      }
      if (card.weak > 0) {
        foe.statuses.weak += card.weak;
        foe.intent = computeEnemyIntent(foe);
        emit({ type: 'enemy_status', enemy: foe, label: `WEAK +${card.weak}`, color: '#94a3b8' });
      }
      if (card.pressure > 0) {
        applyPressure(foe, card.pressure);
      }
    }

    // Resolve Utility: Energy, Draw, Shift Tide
    if (card.gainEnergy > 0) {
      combat.energy += card.gainEnergy;
      emit({ type: 'energy_gain', amount: card.gainEnergy });
    }
    if (card.draw > 0) {
      drawCards(card.draw);
    }
    if (card.shiftTide > 0) {
      shiftTide(card.shiftTide, true);
    }

    // Move played card to Exhaust / Power / Discard
    if (card.exhaust || card.type === 'current') {
      combat.exhaustPile.push(card);
    } else {
      combat.discardPile.push(card);
    }

    combat.lastLog = `Played ${card.name}.`;
    checkOutcome();
    return true;
  }

  function endPlayerTurn() {
    if (combat.phase !== 'player') return false;
    while (combat.hand.length > 0) {
      combat.discardPile.push(combat.hand.pop());
    }
    combat.selectedHandIndex = -1;
    combat.phase = 'enemy';
    combat.enemyQueueIndex = 0;
    combat.enemyStepTimer = 0.28;
    combat.lastLog = 'Deep sea foes advance...';
    emit({ type: 'end_turn' });
    return true;
  }

  function executeSingleEnemyAction(enemy) {
    if (!enemy || enemy.dead) return;
    enemy.hull = 0;
    const intent = computeEnemyIntent(enemy);

    if (intent.hull > 0) {
      enemy.hull += intent.hull;
      emit({ type: 'enemy_status', enemy, label: `+${intent.hull} HULL`, color: '#48b2e8' });
    }
    if (intent.barnacle > 0) {
      enemy.statuses.barnacle += intent.barnacle;
      emit({ type: 'enemy_status', enemy, label: `BARNACLE +${intent.barnacle}`, color: '#52d6a0' });
    }
    if (intent.strength > 0) {
      enemy.strength += intent.strength;
      emit({ type: 'enemy_status', enemy, label: `FURY +${intent.strength}`, color: '#f48c42' });
    }
    if (intent.damage > 0) {
      enemy.lungeOffset = -26;
      for (let h = 0; h < Math.max(1, intent.hits); h += 1) {
        dealDamageToPlayer(intent.damage, enemy);
        if (combat.player.hp <= 0) break;
      }
    }
    if (intent.weak > 0) {
      combat.player.statuses.weak += intent.weak;
      emit({ type: 'player_status', label: `WEAK +${intent.weak}`, color: '#94a3b8' });
    }
    if (intent.vulnerable > 0) {
      combat.player.statuses.vulnerable += intent.vulnerable;
      emit({ type: 'player_status', label: `VULN +${intent.vulnerable}`, color: '#f87171' });
    }
    if (intent.curse) {
      combat.discardPile.push(createCardInstance('bilge_water'));
      emit({ type: 'player_status', label: '+BILGE WATER', color: '#9ca3af' });
    }

    // Decay enemy debuffs
    if (enemy.statuses.vulnerable > 0) enemy.statuses.vulnerable -= 1;
    if (enemy.statuses.weak > 0) enemy.statuses.weak -= 1;

    advanceEnemyIntent(enemy);
    combat.lastLog = `${enemy.name} used ${intent.label}!`;
  }

  function update(dt) {
    if (combat.player.hitFlash > 0) {
      combat.player.hitFlash = Math.max(0, combat.player.hitFlash - dt * 3.2);
    }
    for (const enemy of combat.enemies) {
      if (enemy.hitFlash > 0) enemy.hitFlash = Math.max(0, enemy.hitFlash - dt * 3.4);
      if (enemy.lungeOffset < 0) enemy.lungeOffset = Math.min(0, enemy.lungeOffset + dt * 110);
      else if (enemy.lungeOffset > 0) enemy.lungeOffset = Math.max(0, enemy.lungeOffset - dt * 90);
    }

    if (combat.phase !== 'enemy') return;
    combat.enemyStepTimer -= dt;
    if (combat.enemyStepTimer > 0) return;

    while (
      combat.enemyQueueIndex < combat.enemies.length &&
      combat.enemies[combat.enemyQueueIndex].dead
    ) {
      combat.enemyQueueIndex += 1;
    }

    if (combat.enemyQueueIndex < combat.enemies.length) {
      const actor = combat.enemies[combat.enemyQueueIndex];
      executeSingleEnemyAction(actor);
      combat.enemyQueueIndex += 1;
      combat.enemyStepTimer = 0.42;
      checkOutcome();
      return;
    }

    // All enemies acted -> start next player turn
    if (!checkOutcome()) {
      startPlayerTurn();
    }
  }

  combat.startPlayerTurn = startPlayerTurn;
  combat.canPlayCard = canPlayCard;
  combat.playCard = playCard;
  combat.endPlayerTurn = endPlayerTurn;
  combat.update = update;
  combat.syncTargetIndex = syncTargetIndex;

  return combat;
}
