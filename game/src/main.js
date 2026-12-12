// TIDECRAFT entry point: run lifecycle, screen state machine, animation loop, and shot capture hook.

import { RUN_DEFAULTS, VIEWPORT } from './config.js';
import { createRng } from './random.js';
import { createStarterDeck, resetCardUidCounter } from './cards.js';
import { composeEncounter } from './enemies.js';
import { advanceChartNode, generateSeaChart } from './map.js';
import { createCombatState } from './combat.js';
import {
  applyHarborHeal,
  applyHarborPurge,
  applyHarborUpgrade,
  createCombatReward,
  createHarborState,
  createShopState,
  createWreckageEvent,
} from './events.js';
import { createAudioEngine } from './audio.js';
import { createVfxSystem } from './vfx.js';
import { getEnemyPositions, getPlayerPosition, renderGame } from './render.js';
import { attachInputHandlers } from './input.js';
import { stageShotScene } from './shots.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const query = new URLSearchParams(window.location.search);
const shotParam = query.get('shot');
const seedParam = Number(query.get('seed')) || 42;

const app = {
  screen: 'title',
  run: null,
  rng: createRng(seedParam),
  combat: null,
  reward: null,
  harbor: null,
  shop: null,
  event: null,
  deckModalOpen: false,
  returnScreenAfterMap: null,
  hitboxes: [],
  hoverId: null,
  tooltip: null,
  pointer: { x: 640, y: 400 },
  dragCardIndex: -1,
  dragStartPos: null,
  stagedAimTarget: -1,
  audio: createAudioEngine(),
  vfx: createVfxSystem(),
  simTime: 0,
};

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEWPORT.width * dpr;
  canvas.height = VIEWPORT.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function startRun() {
  resetCardUidCounter();
  const seed = shotParam ? seedParam : Math.floor(Date.now() % 1000000) || 42;
  app.rng = createRng(seed);
  app.run = {
    seed,
    hp: RUN_DEFAULTS.maxHp,
    maxHp: RUN_DEFAULTS.maxHp,
    gold: RUN_DEFAULTS.startGold,
    fathom: 1,
    deck: createStarterDeck(),
    relics: ['brass_sextant'],
    chart: generateSeaChart(app.rng),
    stats: {
      totalDamage: 0,
      cardsPlayed: 0,
    },
  };
  app.combat = null;
  app.reward = null;
  app.harbor = null;
  app.shop = null;
  app.event = null;
  app.deckModalOpen = false;
  app.returnScreenAfterMap = null;
  app.stagedAimTarget = -1;
  app.vfx.clear();
  app.screen = 'map';
}

function handleCombatEvent(ev) {
  const combat = app.combat;
  if (!combat) return;
  const enemyPos = getEnemyPositions(combat.enemies);
  const playerPos = getPlayerPosition();

  if (ev.type === 'card_play') {
    let originX = playerPos.x + 28;
    let originY = playerPos.y - 6;
    if (ev.targetEnemy) {
      const tIdx = combat.enemies.indexOf(ev.targetEnemy);
      const tPos = enemyPos[tIdx];
      if (tPos) {
        originX = tPos.x;
        originY = tPos.y + 8;
      }
    } else if (ev.card && ev.card.target === 'all') {
      originX = VIEWPORT.width * 0.62;
      originY = 345;
    }
    const splashColor = ev.card?.type === 'strike' ? '#8cecff' : ev.card?.type === 'current' ? '#c9a6ff' : '#6fd8ff';
    app.vfx.addWaterSplash({ x: originX, y: originY, count: 12, color: splashColor, speed: 170 });
    app.vfx.addBubbleRise({ x: originX, y: originY + 12, count: 8, spread: 42 });
  } else if (ev.type === 'enemy_hit') {
    const idx = combat.enemies.indexOf(ev.enemy);
    const pos = enemyPos[idx] ?? { x: 880, y: 340 };
    app.audio.playStrike();
    app.vfx.addSlashArc({ x: pos.x, y: pos.y, color: ev.label === 'CRUSH' ? '#c084fc' : '#f48c42' });
    app.vfx.addBurst({ x: pos.x, y: pos.y, color: ev.isSurge ? '#ffdf6b' : '#ffcf6b', count: ev.isSurge ? 18 : 14 });
    app.vfx.addWaterSplash({ x: pos.x, y: pos.y + 8, count: ev.isSurge ? 14 : 9, color: '#7de9ff', speed: 185 });
    if (ev.amount > 0) {
      const prefix = ev.label ? `${ev.label} ` : '';
      app.vfx.addPopup({
        x: pos.x + 8,
        y: pos.y - 36,
        text: `${prefix}-${ev.amount}`,
        color: ev.amount >= 14 || ev.isSurge ? '#ffdf6b' : '#ffffff',
        size: ev.amount >= 14 || ev.isSurge ? 32 : 25,
      });
      app.vfx.addImpactShake(ev.amount, ev.isSurge);
    } else if (ev.blocked > 0) {
      app.vfx.addPopup({ x: pos.x, y: pos.y - 30, text: `BLOCKED ${ev.blocked}`, color: '#74d2ff', size: 20 });
    }
  } else if (ev.type === 'enemy_defeated') {
    const idx = combat.enemies.indexOf(ev.enemy);
    const pos = enemyPos[idx] ?? { x: 880, y: 340 };
    app.vfx.addWaterSplash({ x: pos.x, y: pos.y, count: 22, color: '#8ef0ff', speed: 220 });
    app.vfx.addBubbleRise({ x: pos.x, y: pos.y + 10, count: 16, spread: 58 });
    app.vfx.addRing({ x: pos.x, y: pos.y, color: '#74e2ec', maxRadius: 96 });
  } else if (ev.type === 'crush') {
    app.audio.playCrush();
    app.vfx.addShake(11);
  } else if (ev.type === 'player_hull') {
    app.audio.playHull();
    app.vfx.addRing({ x: playerPos.x, y: playerPos.y, color: '#48b2e8' });
    app.vfx.addPopup({ x: playerPos.x, y: playerPos.y - 54, text: `+${ev.amount} HULL`, color: '#74d2ff', size: 22 });
  } else if (ev.type === 'player_hit') {
    app.audio.playStrike();
    if (ev.amount > 0) {
      app.vfx.addImpactShake(ev.amount, false);
      app.vfx.addBurst({ x: playerPos.x, y: playerPos.y, color: '#ff6b6b', count: 14 });
      app.vfx.addWaterSplash({ x: playerPos.x, y: playerPos.y + 8, count: 10, color: '#8ae8ff', speed: 165 });
      app.vfx.addPopup({ x: playerPos.x, y: playerPos.y - 46, text: `-${ev.amount}`, color: '#ff7070', size: 30 });
    } else if (ev.blocked > 0) {
      app.audio.playHull();
      app.vfx.addRing({ x: playerPos.x, y: playerPos.y, color: '#68d4ff' });
      app.vfx.addPopup({ x: playerPos.x, y: playerPos.y - 46, text: 'HULL HELD', color: '#74d2ff', size: 20 });
    }
  } else if (ev.type === 'enemy_status') {
    const idx = combat.enemies.indexOf(ev.enemy);
    const pos = enemyPos[idx] ?? { x: 880, y: 340 };
    app.vfx.addPopup({ x: pos.x, y: pos.y - 68, text: ev.label, color: ev.color, size: 17 });
  } else if (ev.type === 'player_status') {
    app.vfx.addPopup({ x: playerPos.x, y: playerPos.y - 76, text: ev.label, color: ev.color, size: 17 });
  } else if (ev.type === 'tide_shift') {
    app.audio.playTideShift();
    app.vfx.addPopup({
      x: VIEWPORT.width / 2,
      y: 162,
      text: `${ev.phase.label}!`,
      color: ev.phase.color,
      size: 24,
    });
  } else if (ev.type === 'draw') {
    app.audio.playCardDraw();
  } else if (ev.type === 'end_turn') {
    app.audio.playTurnEnd();
  } else if (ev.type === 'victory') {
    app.audio.playVictory();
    if (combat.roomType === 'boss') {
      app.screen = 'victory';
      app.combat = null;
    } else {
      const reward = createCombatReward(combat.roomType, app.run.fathom, app.run, app.rng);
      app.run.gold += reward.gold;
      reward.goldClaimed = true;
      if (reward.relicId) {
        app.run.relics.push(reward.relicId);
        reward.relicClaimed = true;
      }
      app.reward = reward;
      app.screen = 'reward';
      app.combat = null;
    }
  } else if (ev.type === 'defeat') {
    app.audio.playDefeat();
    app.screen = 'defeat';
    app.combat = null;
  }
}

function beginCombatEncounter(roomType, explicitEnemies = null) {
  const foes = explicitEnemies ?? composeEncounter(roomType, app.run.fathom, app.rng);
  app.vfx.clear();
  app.combat = createCombatState({
    run: app.run,
    enemies: foes,
    roomType,
    rng: app.rng,
    onEvent: handleCombatEvent,
  });
  app.combat.startPlayerTurn();
  app.screen = 'combat';
}

function enterMapNode(nodeId) {
  const node = advanceChartNode(app.run.chart, nodeId);
  if (!node) return;
  app.run.fathom = node.fathom;
  app.audio.playCardSnap();

  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    beginCombatEncounter(node.type);
  } else if (node.type === 'harbor') {
    app.harbor = createHarborState(app.run);
    app.screen = 'harbor';
  } else if (node.type === 'shop') {
    app.shop = createShopState(app.run.fathom, app.run, app.rng);
    app.screen = 'shop';
  } else if (node.type === 'event') {
    app.event = createWreckageEvent(app.rng);
    app.screen = 'event';
  }
}

const inputHandlers = {
  startRun,
  peekMap() {
    if (app.screen === 'combat') {
      app.returnScreenAfterMap = 'combat';
      app.screen = 'map';
    }
  },
  playHandCard(handIndex, targetIdx) {
    if (!app.combat) return;
    app.stagedAimTarget = -1;
    const ok = app.combat.playCard(handIndex, targetIdx);
    if (ok) app.audio.playCardSnap();
  },
  endTurn() {
    if (app.combat) {
      app.stagedAimTarget = -1;
      app.combat.endPlayerTurn();
    }
  },
  dispatchHit(hit) {
    switch (hit.action) {
      case 'start_run':
        startRun();
        break;
      case 'toggle_deck':
        app.deckModalOpen = !app.deckModalOpen;
        break;
      case 'peek_map':
        this.peekMap();
        break;
      case 'close_map_peek':
        if (app.returnScreenAfterMap) {
          app.screen = app.returnScreenAfterMap;
          app.returnScreenAfterMap = null;
        }
        break;
      case 'toggle_mute':
        app.audio.toggleMute();
        break;
      case 'select_node':
        if (!app.returnScreenAfterMap) {
          enterMapNode(hit.nodeId);
        }
        break;
      case 'click_enemy':
        if (app.combat) {
          app.combat.targetEnemyIndex = hit.enemyIndex;
          if (app.combat.selectedHandIndex >= 0) {
            this.playHandCard(app.combat.selectedHandIndex, hit.enemyIndex);
          }
        }
        break;
      case 'end_turn':
        this.endTurn();
        break;
      case 'pick_reward_card':
        if (app.reward && !app.reward.cardPicked) {
          const picked = app.reward.cards[hit.cardIndex];
          if (picked) {
            app.run.deck.push(picked);
            app.reward.cardPicked = true;
            app.audio.playCoin();
            app.screen = 'map';
            app.reward = null;
          }
        }
        break;
      case 'finish_reward':
        app.reward = null;
        app.screen = 'map';
        break;
      case 'harbor_heal':
        applyHarborHeal(app.run, app.harbor);
        app.audio.playHull();
        break;
      case 'harbor_mode_upgrade':
        app.harbor.mode = 'upgrade';
        break;
      case 'harbor_mode_purge':
        app.harbor.mode = 'purge';
        break;
      case 'harbor_back':
        app.harbor.mode = 'choose';
        break;
      case 'harbor_do_upgrade':
        if (applyHarborUpgrade(app.run, app.harbor, hit.deckIndex)) {
          app.audio.playCoin();
        }
        break;
      case 'harbor_do_purge':
        if (applyHarborPurge(app.run, app.harbor, hit.deckIndex)) {
          app.audio.playCardSnap();
        }
        break;
      case 'shop_buy_card': {
        const entry = app.shop?.cards[hit.idx];
        if (entry && !entry.sold && app.run.gold >= entry.price) {
          app.run.gold -= entry.price;
          app.run.deck.push(entry.card);
          entry.sold = true;
          app.shop.message = `Purchased ${entry.card.name}!`;
          app.audio.playCoin();
        }
        break;
      }
      case 'shop_buy_relic': {
        const entry = app.shop?.relics[hit.idx];
        if (entry && !entry.sold && app.run.gold >= entry.price) {
          app.run.gold -= entry.price;
          app.run.relics.push(entry.relic.id);
          entry.sold = true;
          app.shop.message = `Equipped ${entry.relic.name}!`;
          app.audio.playCoin();
        }
        break;
      }
      case 'shop_start_purge':
        if (app.shop) app.shop.purging = true;
        break;
      case 'shop_cancel_purge':
        if (app.shop) app.shop.purging = false;
        break;
      case 'shop_do_purge':
        if (app.shop && app.run.gold >= app.shop.purgePrice && app.run.deck.length > 5) {
          app.run.gold -= app.shop.purgePrice;
          const [removed] = app.run.deck.splice(hit.deckIndex, 1);
          app.shop.purgeUsed = true;
          app.shop.purging = false;
          app.shop.message = `Purged ${removed.name} from your deck.`;
          app.audio.playCardSnap();
        }
        break;
      case 'event_choice':
        if (app.event && !app.event.resolved) {
          const choice = app.event.choices[hit.idx];
          if (choice) {
            app.event.outcomeText = choice.apply(app.run, app.rng);
            app.event.resolved = true;
            app.audio.playTideShift();
          }
        }
        break;
      case 'leave_room':
        app.harbor = null;
        app.shop = null;
        app.event = null;
        app.screen = 'map';
        break;
      default:
        break;
    }
  },
};

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
attachInputHandlers(canvas, app, inputHandlers);

if (shotParam) {
  stageShotScene(shotParam, app, { startRun, beginCombatEncounter });
  app.simTime = 1.65;
  renderGame(ctx, app, app.simTime);
  window.__TIDECRAFT_SHOT_READY__ = true;
} else {
  let lastFrame = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    app.simTime += dt;
    if (app.combat && app.screen === 'combat') {
      app.combat.update(dt);
    }
    app.vfx.update(dt);
    renderGame(ctx, app, app.simTime);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

window.__TIDECRAFT__ = app;
