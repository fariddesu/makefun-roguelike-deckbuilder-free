// Master Canvas 2D renderer for TIDECRAFT with hit-test registration for all interactive elements.

import { HUD, PALETTE, ROOM_TYPES, STATUS_INFO, TIDE_PHASES, VIEWPORT } from './config.js';
import { formatCardRules } from './cards.js';
import { getRelicDef } from './relics.js';
import { getAvailableNodeIds } from './map.js';
import {
  drawAbyssalBackdrop,
  drawCardEmblem,
  drawEnemyCreature,
  drawNavigatorVessel,
  drawRoomNodeIcon,
} from './art.js';

export function getEnemyPositions(enemies) {
  const count = enemies.length;
  if (count === 1) {
    return [{ x: 910, y: 344 }];
  }
  if (count === 2) {
    return [
      { x: 760, y: 348 },
      { x: 1030, y: 334 },
    ];
  }
  return enemies.map((_, idx) => ({
    x: 690 + idx * 190,
    y: 345 - (idx % 2) * 18,
  }));
}

export function getPlayerPosition() {
  return { x: 268, y: 350 };
}

export function renderGame(ctx, app, time) {
  const w = VIEWPORT.width;
  const h = VIEWPORT.height;
  app.hitboxes = [];

  const tidePhase = app.combat ? app.combat.getTidePhase() : TIDE_PHASES[0];
  const shake = app.vfx.getShakeOffset(time);

  ctx.save();
  ctx.translate(shake.x, shake.y);

  // Background
  drawAbyssalBackdrop(ctx, w, h, time, tidePhase.color);

  if (app.screen === 'title') {
    renderTitleScreen(ctx, app, time);
  } else {
    if (app.screen === 'combat') {
      renderCombatScreen(ctx, app, time);
    } else if (app.screen === 'map') {
      renderMapScreen(ctx, app, time);
    } else if (app.screen === 'reward') {
      renderRewardScreen(ctx, app, time);
    } else if (app.screen === 'harbor') {
      renderHarborScreen(ctx, app, time);
    } else if (app.screen === 'shop') {
      renderShopScreen(ctx, app, time);
    } else if (app.screen === 'event') {
      renderEventScreen(ctx, app, time);
    } else if (app.screen === 'victory' || app.screen === 'defeat') {
      renderEndScreen(ctx, app, time);
    }

    renderTopHud(ctx, app);

    if (app.deckModalOpen) {
      renderDeckModal(ctx, app);
    }
  }

  // Hover tooltip (relics or intents)
  if (app.tooltip && !app.deckModalOpen) {
    renderTooltip(ctx, app.tooltip);
  }

  ctx.restore();
}

function registerHitbox(app, id, rect, payload = {}) {
  app.hitboxes.push({ id, ...rect, ...payload });
}

function drawBrassPanel(ctx, x, y, w, h, radius = 14, bg = PALETTE.panelBg, border = PALETTE.panelBorder) {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();

  // Inner subtle highlight rim
  ctx.strokeStyle = 'rgba(243, 215, 142, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, w - 8, h - 8, Math.max(4, radius - 3));
  ctx.stroke();
  ctx.restore();
}

function drawButton(ctx, app, { id, x, y, w, h, label, sublabel = '', accent = PALETTE.brass, enabled = true, pulse = false, payload = {} }) {
  const hovered = enabled && app.hoverId === id;
  ctx.save();
  const fillTop = !enabled ? '#1a2735' : hovered ? '#2c506e' : '#142c44';
  const fillBot = !enabled ? '#101924' : hovered ? '#19354d' : '#0a1929';
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, fillTop);
  grad.addColorStop(1, fillBot);

  if (pulse && enabled) {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
  }
  ctx.fillStyle = grad;
  ctx.strokeStyle = !enabled ? '#445566' : hovered ? '#fff0bd' : accent;
  ctx.lineWidth = hovered ? 3 : 2.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = !enabled ? '#728699' : '#fff8e8';
  ctx.font = `800 ${sublabel ? 16 : 17}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText(label, x + w / 2, y + (sublabel ? h * 0.38 : h * 0.52));

  if (sublabel) {
    ctx.fillStyle = !enabled ? '#5b6c7d' : '#c6dfee';
    ctx.font = '600 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(sublabel, x + w / 2, y + h * 0.72);
  }
  ctx.restore();

  if (enabled) {
    registerHitbox(app, id, { x, y, w, h }, payload);
  }
}

function renderTitleScreen(ctx, app, time) {
  const cx = VIEWPORT.width / 2;
  drawNavigatorVessel(ctx, 290, 445, time, 12, 0);
  drawEnemyCreature(ctx, { art: 'leviathan', scale: 1.38, hitFlash: 0, hull: 0, dead: false }, 985, 425, time);

  drawBrassPanel(ctx, cx - 300, 118, 600, 515, 20, 'rgba(7, 20, 34, 0.90)', PALETTE.brass);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('PELAGIC ROGUELIKE DECKBUILDER', cx, 166);

  ctx.font = '900 64px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#fff3cf';
  ctx.shadowColor = 'rgba(244, 140, 66, 0.45)';
  ctx.shadowBlur = 20;
  ctx.fillText('TIDECRAFT', cx, 236);
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#b9d6e8';
  ctx.font = '500 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Master the Ebb, Swell, and Surge Tides.', cx, 286);
  ctx.fillText('Chart 9 abyssal fathoms and slay Vaelgorth, Trench Sovereign.', cx, 312);

  // Feature chips
  const chips = [
    ['30 Original Cards', '#e06458'],
    ['Tide Cycle Combos', '#49d6b3'],
    ['Branching Sea Chart', '#f5c542'],
  ];
  chips.forEach(([txt, col], idx) => {
    const bx = cx - 252 + idx * 172;
    drawBrassPanel(ctx, bx, 346, 160, 42, 8, 'rgba(13, 36, 56, 0.95)', col);
    ctx.fillStyle = '#f4efe2';
    ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(txt, bx + 80, 372);
  });

  drawButton(ctx, app, {
    id: 'btn_start_run',
    x: cx - 145,
    y: 422,
    w: 290,
    h: 64,
    label: 'EMBARK VOYAGE',
    sublabel: 'Begin Descent (Click or Enter)',
    accent: PALETTE.brassLight,
    pulse: true,
    payload: { action: 'start_run' },
  });

  ctx.fillStyle = '#8fb0c7';
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Controls: Mouse Click/Drag Cards • Keys 1-9 Play • Tab Target • E End Turn • D Deck', cx, 535);
  ctx.fillText('100% Offline Static Web Game • Procedural Art & Web Audio', cx, 562);
  ctx.restore();
}

function renderTopHud(ctx, app) {
  const run = app.run;
  const w = VIEWPORT.width;
  const h = HUD.topBarHeight;

  ctx.save();
  ctx.fillStyle = 'rgba(5, 16, 28, 0.94)';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(w, h);
  ctx.stroke();

  // Game title mark
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '900 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TIDECRAFT', 18, h / 2);

  // HP Pill
  const hpText = `${app.combat ? app.combat.player.hp : run.hp} / ${run.maxHp}`;
  drawHudPill(ctx, 152, 10, 128, 34, '#3a141c', '#e25454', `HP  ${hpText}`);

  // Gold Pill
  drawHudPill(ctx, 290, 10, 106, 34, '#33270d', '#f5c542', `${run.gold} G`);

  // Depth / Fathom Pill
  const curFathom = run.fathom || 1;
  drawHudPill(ctx, 406, 10, 146, 34, '#102c44', '#54b7e6', `FATHOM ${curFathom}/9`);

  // Relics / Nautical Charms row
  let rx = 576;
  for (const relicId of run.relics) {
    const def = getRelicDef(relicId);
    if (!def) continue;
    const hitId = `relic_${relicId}`;
    const hovered = app.hoverId === hitId;
    ctx.fillStyle = hovered ? '#244763' : '#10273c';
    ctx.strokeStyle = hovered ? '#fff3c4' : def.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rx + 17, h / 2, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawCardEmblem(ctx, def.icon, rx + 17, h / 2, 13, def.color);
    registerHitbox(
      app,
      hitId,
      { x: rx, y: 10, w: 34, h: 34 },
      { tooltip: { title: def.name, body: def.desc, x: rx + 17, y: 64 } },
    );
    rx += 42;
  }

  // Right utility buttons
  drawButton(ctx, app, {
    id: 'hud_deck',
    x: w - 318,
    y: 9,
    w: 112,
    h: 36,
    label: `DECK (${run.deck.length})`,
    accent: PALETTE.brass,
    payload: { action: 'toggle_deck' },
  });

  drawButton(ctx, app, {
    id: 'hud_map',
    x: w - 196,
    y: 9,
    w: 92,
    h: 36,
    label: 'MAP',
    accent: PALETTE.tideSwell,
    enabled: app.screen !== 'map' && app.screen !== 'victory' && app.screen !== 'defeat',
    payload: { action: 'peek_map' },
  });

  drawButton(ctx, app, {
    id: 'hud_mute',
    x: w - 94,
    y: 9,
    w: 78,
    h: 36,
    label: app.audio.isMuted() ? 'MUTE' : 'SFX',
    accent: '#7aa5c2',
    payload: { action: 'toggle_mute' },
  });

  ctx.restore();
}

function drawHudPill(ctx, x, y, w, h, bg, border, text) {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff7e8';
  ctx.font = '800 14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

function renderCombatScreen(ctx, app, time) {
  const combat = app.combat;
  if (!combat) return;

  // Tide Cycle Banner
  renderTideTracker(ctx, combat);

  // Player Vessel & Status
  const playerPos = getPlayerPosition();
  drawNavigatorVessel(ctx, playerPos.x, playerPos.y, time, combat.player.hull, combat.player.hitFlash);
  renderUnitPlate(ctx, {
    x: playerPos.x,
    y: playerPos.y + 84,
    name: 'BATHYSPHERE',
    hp: combat.player.hp,
    maxHp: combat.player.maxHp,
    hull: combat.player.hull,
    statuses: combat.player.statuses,
    isPlayer: true,
  });

  // Enemies & Intents
  const enemyPositions = getEnemyPositions(combat.enemies);
  const selectedCard = combat.selectedHandIndex >= 0 ? combat.hand[combat.selectedHandIndex] : null;
  const draggingCard = app.dragCardIndex >= 0 ? combat.hand[app.dragCardIndex] : null;
  const activeAimCard = draggingCard || selectedCard;

  combat.enemies.forEach((enemy, idx) => {
    if (enemy.dead) return;
    const pos = enemyPositions[idx];
    const hitId = `enemy_${idx}`;
    const isTargeted = combat.targetEnemyIndex === idx;
    const isHovered = app.hoverId === hitId;

    // Subtle floor target ring when aiming or selected
    if (isTargeted || isHovered) {
      ctx.save();
      ctx.strokeStyle = activeAimCard ? '#ffdf78' : 'rgba(243, 215, 142, 0.55)';
      ctx.lineWidth = activeAimCard ? 3.5 : 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 70, 74 * (enemy.scale || 1), 20, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    drawEnemyCreature(ctx, enemy, pos.x, pos.y, time);

    // Enemy Intent Badge directly above head
    renderEnemyIntent(ctx, app, enemy, pos.x, pos.y - (enemy.isBoss ? 148 : 112), idx);

    // Enemy HP bar & status pills
    renderUnitPlate(ctx, {
      x: pos.x,
      y: pos.y + (enemy.isBoss ? 98 : 84),
      name: enemy.name.toUpperCase(),
      hp: enemy.hp,
      maxHp: enemy.maxHp,
      hull: enemy.hull,
      statuses: enemy.statuses,
      isPlayer: false,
      isBoss: enemy.isBoss,
    });

    registerHitbox(
      app,
      hitId,
      { x: pos.x - 86, y: pos.y - 108, w: 172, h: 210 },
      { action: 'click_enemy', enemyIndex: idx },
    );
  });

  // VFX Layer (slashes, bursts, floating damage numbers!)
  app.vfx.render(ctx);

  // Bottom Deck / Energy / Hand / End Turn Bar
  renderCombatTray(ctx, app, combat, time, enemyPositions);
}

function renderTideTracker(ctx, combat) {
  const active = combat.getTidePhase();
  const cx = VIEWPORT.width / 2;
  drawBrassPanel(ctx, cx - 236, 66, 472, 66, 12, 'rgba(7, 22, 36, 0.90)', active.color);

  TIDE_PHASES.forEach((p, idx) => {
    const px = cx - 156 + idx * 156;
    const py = 87;
    const isCurrent = p.id === active.id;

    ctx.save();
    ctx.fillStyle = isCurrent ? p.color : 'rgba(25, 48, 70, 0.85)';
    ctx.strokeStyle = isCurrent ? '#fff7d6' : 'rgba(140, 175, 200, 0.35)';
    ctx.lineWidth = isCurrent ? 2.4 : 1.4;
    ctx.beginPath();
    ctx.roundRect(px - 58, py - 14, 116, 26, 13);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isCurrent ? '#071421' : '#89a7bd';
    ctx.font = '900 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.label, px, py);
    ctx.restore();
  });

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5efe2';
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Turn ${combat.turn}  •  ${active.bonusText}`, cx, 118);
  ctx.restore();
}

function renderEnemyIntent(ctx, app, enemy, x, y, idx) {
  const intent = enemy.intent;
  if (!intent) return;
  const isAttack = intent.damage > 0;
  const isDefend = intent.hull > 0;
  const isBuff = intent.strength > 0 || intent.barnacle > 0;
  const isDebuff = intent.weak > 0 || intent.vulnerable > 0 || intent.curse;

  let badgeColor = '#f43f5e';
  let bg = 'rgba(72, 16, 28, 0.94)';
  let mainText = '';

  if (isAttack && isDefend) {
    badgeColor = '#f59e0b';
    bg = 'rgba(54, 32, 16, 0.94)';
    mainText = `⚔ ${intent.damage}${intent.hits > 1 ? `×${intent.hits}` : ''}   🛡 ${intent.hull}`;
  } else if (isAttack) {
    badgeColor = '#ff5768';
    bg = 'rgba(74, 16, 28, 0.95)';
    mainText = `⚔ ${intent.damage}${intent.hits > 1 ? `×${intent.hits}` : ''}`;
  } else if (isDefend) {
    badgeColor = '#48b2e8';
    bg = 'rgba(14, 44, 68, 0.95)';
    mainText = `🛡 ${intent.hull}${isBuff ? ' +✦' : ''}`;
  } else {
    badgeColor = '#c084fc';
    bg = 'rgba(42, 22, 64, 0.95)';
    mainText = isDebuff ? '✦ CURSE' : '✦ BUFF';
  }

  const bw = Math.max(122, mainText.length * 10 + 34);
  const bh = 52;
  ctx.save();
  ctx.fillStyle = bg;
  ctx.strokeStyle = badgeColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 11);
  ctx.fill();
  ctx.stroke();

  // Intent pointer triangle
  ctx.fillStyle = badgeColor;
  ctx.beginPath();
  ctx.moveTo(x - 7, y + bh / 2);
  ctx.lineTo(x + 7, y + bh / 2);
  ctx.lineTo(x, y + bh / 2 + 8);
  ctx.closePath();
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff9ec';
  ctx.font = '900 19px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(mainText, x, y - 7);

  ctx.fillStyle = '#e2d8c5';
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(intent.label.toUpperCase(), x, y + 14);
  ctx.restore();

  registerHitbox(
    app,
    `intent_${idx}`,
    { x: x - bw / 2, y: y - bh / 2, w: bw, h: bh },
    {
      tooltip: {
        title: `${enemy.name} — ${intent.label}`,
        body: describeIntent(intent),
        x,
        y: y + bh / 2 + 16,
      },
    },
  );
}

function describeIntent(intent) {
  const parts = [];
  if (intent.damage > 0) {
    parts.push(`Deals ${intent.damage}${intent.hits > 1 ? ` × ${intent.hits}` : ''} damage.`);
  }
  if (intent.hull > 0) parts.push(`Gains ${intent.hull} Hull.`);
  if (intent.strength > 0) parts.push(`Gains +${intent.strength} Fury.`);
  if (intent.barnacle > 0) parts.push(`Gains ${intent.barnacle} Barnacle.`);
  if (intent.weak > 0) parts.push(`Inflicts ${intent.weak} Weak.`);
  if (intent.vulnerable > 0) parts.push(`Inflicts ${intent.vulnerable} Vulnerable.`);
  if (intent.curse) parts.push('Adds Bilge Water to your discard.');
  return parts.join(' ');
}

function renderUnitPlate(ctx, { x, y, name, hp, maxHp, hull, statuses, isPlayer, isBoss = false }) {
  const barW = isBoss ? 220 : 168;
  const barH = 20;
  ctx.save();

  // Name
  ctx.textAlign = 'center';
  ctx.fillStyle = isBoss ? '#ffd36b' : '#e6f0f7';
  ctx.font = `800 ${isBoss ? 14 : 13}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText(name, x, y - 10);

  // HP Track
  ctx.fillStyle = '#290d14';
  ctx.strokeStyle = hull > 0 ? PALETTE.hullBlue : '#7d3440';
  ctx.lineWidth = hull > 0 ? 2.5 : 1.8;
  ctx.beginPath();
  ctx.roundRect(x - barW / 2, y, barW, barH, 8);
  ctx.fill();

  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  ctx.fillStyle = isPlayer ? '#38b588' : '#e25454';
  ctx.beginPath();
  ctx.roundRect(x - barW / 2 + 2, y + 2, Math.max(0, (barW - 4) * ratio), barH - 4, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${hp} / ${maxHp}`, x, y + barH / 2 + 1);

  // Hull Shield Emblem on left of HP bar
  if (hull > 0) {
    const sx = x - barW / 2 - 20;
    const sy = y + barH / 2;
    ctx.fillStyle = '#144b75';
    ctx.strokeStyle = '#7ad4ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(sx, sy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(String(hull), sx, sy + 1);
  }

  // Active status badges below HP bar
  const badges = [];
  for (const [key, val] of Object.entries(statuses || {})) {
    if (val > 0 && STATUS_INFO[key]) {
      badges.push({ ...STATUS_INFO[key], val, key });
    }
  }
  if (badges.length > 0) {
    const pillW = 68;
    const gap = 6;
    const totalW = badges.length * pillW + (badges.length - 1) * gap;
    let bx = x - totalW / 2;
    const by = y + barH + 10;
    for (const b of badges) {
      ctx.fillStyle = 'rgba(8, 22, 36, 0.92)';
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(bx, by, pillW, 20, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = b.color;
      ctx.font = '800 10px "Segoe UI", system-ui, sans-serif';
      const valText = b.key === 'pressure' ? `${b.val}/5` : String(b.val);
      ctx.fillText(`${b.short} ${valText}`, bx + pillW / 2, by + 10.5);
      bx += pillW + gap;
    }
  }

  ctx.restore();
}

function renderCombatTray(ctx, app, combat, time, enemyPositions) {
  // Subtle bottom deck rail backdrop
  const trayGrad = ctx.createLinearGradient(0, 520, 0, VIEWPORT.height);
  trayGrad.addColorStop(0, 'rgba(4, 12, 22, 0)');
  trayGrad.addColorStop(0.35, 'rgba(4, 14, 24, 0.78)');
  trayGrad.addColorStop(1, 'rgba(3, 10, 18, 0.96)');
  ctx.fillStyle = trayGrad;
  ctx.fillRect(0, 520, VIEWPORT.width, VIEWPORT.height - 520);

  // Energy Orb (TIDE)
  renderEnergyOrb(ctx, combat.energy, combat.maxEnergy, combat.getTidePhase().color, time);

  // Draw & Discard Piles
  renderPileStack(ctx, app, {
    id: 'pile_draw',
    x: HUD.drawPileX,
    y: HUD.drawPileY,
    count: combat.drawPile.length,
    label: 'DRAW',
    accent: PALETTE.tideEbb,
  });

  renderPileStack(ctx, app, {
    id: 'pile_discard',
    x: HUD.discardPileX,
    y: HUD.discardPileY,
    count: combat.discardPile.length,
    label: 'DISCARD',
    accent: PALETTE.brass,
  });

  // End Turn Button
  const anyPlayable = combat.hand.some((_, idx) => combat.canPlayCard(idx));
  drawButton(ctx, app, {
    id: 'btn_end_turn',
    x: HUD.endTurnX - HUD.endTurnW / 2,
    y: HUD.endTurnY - HUD.endTurnH / 2,
    w: HUD.endTurnW,
    h: HUD.endTurnH,
    label: 'END TURN',
    sublabel: combat.phase === 'player' ? 'Shortcut [E]' : 'Enemy Turn...',
    accent: !anyPlayable ? '#f5c542' : PALETTE.brass,
    enabled: combat.phase === 'player',
    pulse: combat.phase === 'player' && !anyPlayable,
    payload: { action: 'end_turn' },
  });

  // Hand of Cards (fan + lift hovered/selected)
  const hand = combat.hand;
  const count = hand.length;
  const maxSpan = 760;
  const step = count <= 1 ? 0 : Math.min(156, maxSpan / Math.max(1, count - 1));
  const startX = VIEWPORT.width / 2 - ((count - 1) * step) / 2;

  const cardLayouts = hand.map((card, idx) => {
    const norm = count <= 1 ? 0 : (idx / (count - 1)) * 2 - 1;
    const isSelected = combat.selectedHandIndex === idx;
    const isDragged = app.dragCardIndex === idx;
    const isHovered = app.hoverId === `hand_${idx}`;
    const lifted = isSelected || isHovered || isDragged;
    const x = isDragged ? app.pointer.x : startX + idx * step;
    const y = isDragged
      ? app.pointer.y
      : HUD.handCenterY + Math.abs(norm) * 16 - (lifted ? 42 : 0);
    const angle = lifted ? 0 : norm * 0.065;
    const scale = lifted ? 1.09 : 1.0;
    return { card, idx, x, y, angle, scale, lifted, isSelected, isDragged };
  });

  // Draw non-lifted cards first, lifted card on top so it's never occluded
  const ordered = cardLayouts.slice().sort((a, b) => Number(a.lifted) - Number(b.lifted));
  const previewTarget = combat.enemies[combat.targetEnemyIndex] ?? combat.enemies.find((e) => !e.dead) ?? null;

  for (const item of ordered) {
    const playable = combat.canPlayCard(item.idx);
    drawCard(ctx, item.card, {
      cx: item.x,
      cy: item.y,
      w: HUD.cardWidth,
      h: HUD.cardHeight,
      angle: item.angle,
      scale: item.scale,
      playable,
      highlighted: item.lifted,
      combat,
      targetEnemy: item.card.target === 'enemy' ? previewTarget : null,
      hotkey: item.idx + 1,
    });

    if (!item.isDragged) {
      registerHitbox(
        app,
        `hand_${item.idx}`,
        {
          x: item.x - (HUD.cardWidth * item.scale) / 2,
          y: item.y - (HUD.cardHeight * item.scale) / 2,
          w: HUD.cardWidth * item.scale,
          h: HUD.cardHeight * item.scale,
        },
        { action: 'hand_card', handIndex: item.idx },
      );
    }
  }

  // Glowing Targeting Arrow from selected/dragged Strike card to target enemy!
  const aimIdx = app.dragCardIndex >= 0 ? app.dragCardIndex : combat.selectedHandIndex;
  if (aimIdx >= 0 && hand[aimIdx]) {
    const aimCard = hand[aimIdx];
    const layout = cardLayouts[aimIdx];
    if (aimCard.target === 'enemy') {
      let tx = app.pointer.x;
      let ty = app.pointer.y;
      if (app.dragCardIndex < 0 || app.stagedAimTarget >= 0) {
        const tIdx = app.stagedAimTarget >= 0 ? app.stagedAimTarget : combat.targetEnemyIndex;
        const pos = enemyPositions[tIdx];
        if (pos) {
          tx = pos.x;
          ty = pos.y - 10;
        }
      }
      drawTargetingArrow(ctx, layout.x, layout.y - 98, tx, ty, time);
    }
  }

  // Clean combat log strip positioned in open water directly below Tide Tracker
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(7, 21, 35, 0.78)';
  ctx.beginPath();
  ctx.roundRect(VIEWPORT.width / 2 - 270, 140, 540, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#b9d6e8';
  ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(combat.lastLog, VIEWPORT.width / 2, 156);
  ctx.restore();
}

function renderEnergyOrb(ctx, energy, maxEnergy, phaseColor, time) {
  const x = HUD.energyOrbX;
  const y = HUD.energyOrbY;
  const r = 42;
  ctx.save();

  // Outer brass ring
  const pulse = 1 + Math.sin(time * 3.5) * 0.03;
  const orbGrad = ctx.createRadialGradient(x - 10, y - 12, 6, x, y, r * pulse);
  orbGrad.addColorStop(0, '#fff9db');
  orbGrad.addColorStop(0.35, energy > 0 ? phaseColor : '#3a4c5e');
  orbGrad.addColorStop(1, '#0c2338');

  ctx.shadowColor = energy > 0 ? phaseColor : 'transparent';
  ctx.shadowBlur = energy > 0 ? 18 : 0;
  ctx.fillStyle = orbGrad;
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(5, 14, 24, 0.85)';
  ctx.strokeText(`${energy}/${maxEnergy}`, x, y + 1);
  ctx.fillText(`${energy}/${maxEnergy}`, x, y + 1);

  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('TIDE ENERGY', x, y + r + 15);
  ctx.restore();
}

function renderPileStack(ctx, app, { id, x, y, count, label, accent }) {
  ctx.save();
  // Back card shadow layers
  ctx.fillStyle = '#0d2236';
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x - 32, y - 34, 60, 66, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#14304a';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x - 28, y - 38, 60, 66, 8);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(count), x + 2, y - 10);

  ctx.fillStyle = '#b9d6e8';
  ctx.font = '800 10px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(label, x + 2, y + 14);
  ctx.restore();

  registerHitbox(app, id, { x: x - 34, y: y - 40, w: 68, h: 74 }, { action: 'toggle_deck' });
}

export function drawCard(ctx, card, opts) {
  const {
    cx,
    cy,
    w = 148,
    h = 206,
    angle = 0,
    scale = 1,
    playable = true,
    highlighted = false,
    combat = null,
    targetEnemy = null,
    hotkey = null,
  } = opts;

  let bgTop = PALETTE.bulwarkBg;
  let border = PALETTE.bulwarkEdge;
  let typeLabel = 'BULWARK';

  if (card.type === 'strike') {
    bgTop = PALETTE.strikeBg;
    border = PALETTE.strikeEdge;
    typeLabel = 'STRIKE';
  } else if (card.type === 'current') {
    bgTop = PALETTE.currentBg;
    border = PALETTE.currentEdge;
    typeLabel = 'CURRENT';
  } else if (card.type === 'curse') {
    bgTop = PALETTE.curseBg;
    border = PALETTE.curseEdge;
    typeLabel = 'CURSE';
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  if (highlighted) {
    ctx.shadowColor = playable ? '#ffdf78' : '#74b9d8';
    ctx.shadowBlur = 22;
  } else {
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 6;
  }

  // Outer card frame
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, '#091826');
  ctx.fillStyle = grad;
  ctx.strokeStyle = highlighted ? '#fff3be' : card.rarity === 'rare' ? PALETTE.gold : border;
  ctx.lineWidth = highlighted ? 3.2 : 2.4;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  if (!playable) {
    ctx.globalAlpha = 0.56;
  }

  // Name ribbon (shifted right of top-left cost gem so cost badge never clips titles)
  const gemR = w > 170 ? 18 : w < 135 ? 13 : 15;
  const gx = -w / 2 + 8;
  const gy = -h / 2 + 10;
  const titleLeft = -w / 2 + gemR + 12;
  const titleRight = w / 2 - 8;
  const titleCenterX = (titleLeft + titleRight) / 2;
  const titleMaxW = Math.max(40, titleRight - titleLeft - 4);

  ctx.fillStyle = 'rgba(4, 12, 20, 0.76)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 8, -h / 2 + 8, w - 16, 26, 6);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = card.upgraded ? '#8affc1' : '#fff7e6';
  const titleFontSize = w > 170 ? 15 : w < 135 ? 10.5 : 12;
  ctx.font = `800 ${titleFontSize}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText(card.name, titleCenterX, -h / 2 + 21, titleMaxW);

  // Art medallion box
  const artY = -h / 2 + h * 0.34;
  const artR = Math.min(w * 0.23, h * 0.16);
  const artGrad = ctx.createRadialGradient(0, artY, 4, 0, artY, artR + 10);
  artGrad.addColorStop(0, `${border}55`);
  artGrad.addColorStop(1, 'rgba(6, 17, 29, 0.92)');
  ctx.fillStyle = artGrad;
  ctx.strokeStyle = `${border}bb`;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, artY, artR + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawCardEmblem(ctx, card.art, 0, artY, artR, card.rarity === 'rare' ? '#ffe07a' : '#fff5dc');

  // Type badge bar
  const typeY = -h / 2 + h * 0.54;
  ctx.fillStyle = border;
  ctx.beginPath();
  ctx.roundRect(-36, typeY - 8, 72, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#071421';
  ctx.font = `900 ${w > 170 ? 10.5 : 9.5}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText(typeLabel, 0, typeY + 0.5);

  // Rules text box
  const rulesTop = -h / 2 + h * 0.61;
  ctx.fillStyle = 'rgba(5, 15, 25, 0.78)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 9, rulesTop, w - 18, h * 0.34, 7);
  ctx.fill();

  const lines = formatCardRules(card, combat, targetEnemy);
  const fontSize = w > 170 ? 13.5 : 11.5;
  const lineGap = w > 170 ? 18 : 14.5;
  const startTextY = rulesTop + (h * 0.34) / 2 - ((lines.length - 1) * lineGap) / 2;
  ctx.font = `700 ${fontSize}px "Segoe UI", system-ui, sans-serif`;
  lines.forEach((line, i) => {
    ctx.fillStyle = line.startsWith('Surge:')
      ? '#ffbe76'
      : line.startsWith('Shift Tide')
        ? '#67f2d6'
        : '#f2f5f7';
    ctx.fillText(line, 0, startTextY + i * lineGap);
  });

  // Top-left Energy Cost Gem
  ctx.globalAlpha = 1;
  ctx.fillStyle = playable ? '#165a8a' : '#3a4754';
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(gx, gy, gemR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${w > 170 ? 17 : w < 135 ? 13 : 15}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText(String(card.cost), gx, gy + 1);

  // Optional keyboard hotkey pill
  if (hotkey !== null && hotkey <= 9) {
    ctx.fillStyle = 'rgba(10, 26, 42, 0.85)';
    ctx.strokeStyle = 'rgba(212, 168, 83, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(w / 2 - 22, h / 2 - 20, 18, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d8c89c';
    ctx.font = '800 10px "Segoe UI", sans-serif';
    ctx.fillText(String(hotkey), w / 2 - 13, h / 2 - 11.5);
  }

  ctx.restore();
}

function drawTargetingArrow(ctx, x1, y1, x2, y2, time) {
  const cx = (x1 + x2) / 2;
  const cy = Math.min(y1, y2) - 105;
  ctx.save();
  ctx.strokeStyle = '#ffdf78';
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = -time * 48;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Arrowhead tangent
  const angle = Math.atan2(y2 - cy, x2 - cx);
  ctx.translate(x2, y2);
  ctx.rotate(angle);
  ctx.fillStyle = '#ffdf78';
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(-14, -10);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-14, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderMapScreen(ctx, app, time) {
  const chart = app.run.chart;
  const available = getAvailableNodeIds(chart);
  const padX = 52;
  const padY = 74;
  const mapW = VIEWPORT.width - padX * 2;
  const mapH = VIEWPORT.height - padY - 34;

  // Nautical Chart Frame
  drawBrassPanel(ctx, padX, padY, mapW, mapH, 18, 'rgba(9, 28, 44, 0.94)', PALETTE.brass);

  // Subtle chart latitude/longitude grid
  ctx.save();
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.12)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 9; i += 1) {
    const gx = padX + 46 + ((mapW - 92) * i) / 9;
    ctx.beginPath();
    ctx.moveTo(gx, padY + 58);
    ctx.lineTo(gx, padY + mapH - 64);
    ctx.stroke();
  }
  for (let j = 1; j <= 3; j += 1) {
    const gy = padY + 58 + ((mapH - 122) * j) / 4;
    ctx.beginPath();
    ctx.moveTo(padX + 40, gy);
    ctx.lineTo(padX + mapW - 40, gy);
    ctx.stroke();
  }

  // Header (clean spacing between left title and right instruction)
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '900 22px Georgia, serif';
  ctx.fillText('PELAGIC SEA CHART', padX + 28, padY + 34);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#a9d0e6';
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Click a glowing node to sail  •  Reach Fathom 9 to confront Boss Vaelgorth', padX + mapW - 28, padY + 34);

  const areaX = padX + 54;
  const areaY = padY + 72;
  const areaW = mapW - 108;
  const areaH = mapH - 148;

  const nodePos = (node) => ({
    x: areaX + node.nx * areaW,
    y: areaY + node.ny * areaH,
  });

  // Column Fathom labels
  ctx.textAlign = 'center';
  for (let r = 0; r < chart.rows.length; r += 1) {
    const colX = areaX + ((r + 0.5) / chart.rows.length) * areaW;
    ctx.fillStyle = r === chart.rows.length - 1 ? '#ff7b8a' : '#85a9c2';
    ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(r === chart.rows.length - 1 ? 'BOSS' : `FATHOM ${r + 1}`, colX, areaY - 12);
  }

  // Draw route edges first
  for (const node of chart.nodes) {
    const from = nodePos(node);
    for (const nextId of node.nextIds) {
      const target = chart.byId[nextId];
      if (!target) continue;
      const to = nodePos(target);
      const isTraversed = node.visited && target.visited;
      const isNextPath = node.id === chart.currentNodeId && available.includes(target.id);

      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.bezierCurveTo((from.x + to.x) / 2, from.y, (from.x + to.x) / 2, to.y, to.x, to.y);
      if (isTraversed) {
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 4;
        ctx.setLineDash([]);
      } else if (isNextPath) {
        ctx.strokeStyle = '#67f2d6';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = -time * 24;
      } else {
        ctx.strokeStyle = 'rgba(130, 175, 204, 0.34)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 6]);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Draw nodes
  for (const node of chart.nodes) {
    const { x, y } = nodePos(node);
    const meta = ROOM_TYPES[node.type];
    const isCurrent = node.id === chart.currentNodeId;
    const isReachable = available.includes(node.id);
    const isBoss = node.type === 'boss';
    const hitId = `map_${node.id}`;
    const hovered = isReachable && app.hoverId === hitId;
    const rad = isBoss ? 34 : isReachable ? 25 : 21;

    if (isReachable) {
      const pulseR = rad + 6 + Math.sin(time * 4) * 3.5;
      ctx.strokeStyle = hovered ? '#fff4b8' : '#67f2d6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, pulseR, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = node.visited
      ? '#1d4057'
      : isReachable
        ? meta.color
        : isBoss
          ? '#6e192d'
          : '#10293e';
    ctx.strokeStyle = isCurrent
      ? PALETTE.gold
      : isReachable
        ? '#fff6d4'
        : node.visited
          ? PALETTE.brass
          : meta.color;
    ctx.lineWidth = isCurrent || isReachable ? 3 : 2;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawRoomNodeIcon(ctx, node.type, x, y, rad * 0.85);

    // Label beneath reachable, current, or boss nodes
    if (isReachable || isCurrent || isBoss) {
      ctx.fillStyle = isBoss ? '#ff99a8' : isCurrent ? PALETTE.gold : '#e8f4fa';
      ctx.font = `800 ${isBoss ? 12 : 11}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(isCurrent ? 'VESSEL HERE' : isBoss ? 'VAELGORTH' : meta.label.toUpperCase(), x, y + rad + 16);
    }

    if (isReachable) {
      registerHitbox(
        app,
        hitId,
        { x: x - rad - 8, y: y - rad - 8, w: (rad + 8) * 2, h: (rad + 8) * 2 },
        { action: 'select_node', nodeId: node.id },
      );
    }
  }

  // Bottom Legend Bar
  const legendTypes = ['combat', 'elite', 'harbor', 'shop', 'event', 'boss'];
  const legY = padY + mapH - 28;
  let lx = padX + 42;
  for (const key of legendTypes) {
    const meta = ROOM_TYPES[key];
    ctx.fillStyle = meta.color;
    ctx.beginPath();
    ctx.arc(lx, legY, 11, 0, Math.PI * 2);
    ctx.fill();
    drawRoomNodeIcon(ctx, key, lx, legY, 9);
    ctx.fillStyle = '#c9dfed';
    ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(meta.label, lx + 18, legY + 4);
    lx += 168;
  }

  // If peeking map during combat, provide Return button
  if (app.returnScreenAfterMap) {
    drawButton(ctx, app, {
      id: 'btn_close_map_peek',
      x: padX + mapW - 190,
      y: padY + mapH - 50,
      w: 168,
      h: 40,
      label: 'RETURN TO BATTLE',
      accent: PALETTE.brassLight,
      payload: { action: 'close_map_peek' },
    });
  }

  ctx.restore();
}

function renderRewardScreen(ctx, app) {
  const reward = app.reward;
  if (!reward) return;
  const cx = VIEWPORT.width / 2;
  const run = app.run;
  const upgradedCount = run.deck.filter((c) => c.upgraded).length;
  const strikes = run.deck.filter((c) => c.type === 'strike').length;
  const bulwarks = run.deck.filter((c) => c.type === 'bulwark').length;
  const currents = run.deck.filter((c) => c.type === 'current').length;

  drawBrassPanel(ctx, 96, 78, 1088, 682, 18, 'rgba(7, 22, 38, 0.95)', PALETTE.brass);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText('SPOILS OF THE DEEP', cx, 124);

  ctx.fillStyle = '#a9cde3';
  ctx.font = '700 14.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(
    `Fathom ${run.fathom} Cleared  •  Draft 1 card into your deck (${strikes} Strike • ${bulwarks} Bulwark • ${currents} Current) or skip`,
    cx,
    156,
  );

  // 4-Pill Spoils & Run Collection Progress Strip
  const pillY = 178;
  drawHudPill(ctx, cx - 446, pillY, 198, 36, '#33270d', PALETTE.gold, `+${reward.gold} GOLD SALVAGED`);
  if (reward.relicId) {
    const relicDef = getRelicDef(reward.relicId);
    drawHudPill(ctx, cx - 234, pillY, 268, 36, '#13364f', relicDef.color, `NEW CHARM: ${relicDef.name.toUpperCase()}`);
  } else {
    drawHudPill(ctx, cx - 234, pillY, 268, 36, '#13304a', PALETTE.tideEbb, `FATHOM ${run.fathom} / 9 PROGRESS`);
  }
  drawHudPill(
    ctx,
    cx + 48,
    pillY,
    218,
    36,
    '#102c44',
    PALETTE.tideSwell,
    `DECK: ${run.deck.length} (${upgradedCount}+ FORGED)`,
  );
  drawHudPill(ctx, cx + 280, pillY, 166, 36, '#261e3d', '#c084fc', `CHARMS: ${run.relics.length} / 10`);

  // 3 Oversized legible cards to draft with rarity glow framing & synergy tags
  reward.cards.forEach((card, idx) => {
    const cardX = cx - 294 + idx * 294;
    const cardY = 412;
    const hitId = `reward_card_${idx}`;
    const hovered = !reward.cardPicked && app.hoverId === hitId;
    const rarityColor =
      card.rarity === 'rare' ? PALETTE.gold : card.rarity === 'uncommon' ? '#67f2d6' : '#a8c2d6';

    // Subtle rarity spotlight behind each draft choice
    const spot = ctx.createRadialGradient(cardX, cardY, 36, cardX, cardY, 162);
    spot.addColorStop(0, `${rarityColor}28`);
    spot.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(cardX, cardY, 162, 0, Math.PI * 2);
    ctx.fill();

    drawCard(ctx, card, {
      cx: cardX,
      cy: cardY - (hovered ? 16 : 0),
      w: 218,
      h: 294,
      scale: hovered ? 1.05 : 1,
      playable: !reward.cardPicked,
      highlighted: hovered || card.rarity === 'rare',
    });

    // Rarity + Synergy archetype tag below card
    const synergyTag =
      card.tidePower > 0 || card.shiftTide > 0
        ? 'TIDE SYNERGY'
        : card.anchor > 0 || card.barnacle > 0
          ? 'HULL FORTRESS'
          : card.pressure > 0 || card.soaked > 0
            ? 'ABYSSAL COMBO'
            : 'PELAGIC ARSENAL';

    ctx.fillStyle = 'rgba(7, 22, 36, 0.92)';
    ctx.strokeStyle = rarityColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cardX - 98, cardY + 158, 196, 26, 13);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = rarityColor;
    ctx.font = '800 11.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`${card.rarity.toUpperCase()}  •  ${synergyTag}`, cardX, cardY + 175);

    if (!reward.cardPicked) {
      registerHitbox(
        app,
        hitId,
        { x: cardX - 112, y: cardY - 152, w: 224, h: 306 },
        { action: 'pick_reward_card', cardIndex: idx },
      );
    }
  });

  drawButton(ctx, app, {
    id: 'btn_skip_reward',
    x: cx - 165,
    y: 676,
    w: 330,
    h: 54,
    label: reward.cardPicked ? 'CONTINUE TO SEA CHART' : 'SKIP DRAFT  →  SEA CHART',
    accent: PALETTE.tideSwell,
    payload: { action: 'finish_reward' },
  });

  ctx.restore();
}

function renderHarborScreen(ctx, app) {
  const harbor = app.harbor;
  if (!harbor) return;
  const cx = VIEWPORT.width / 2;

  drawBrassPanel(ctx, 110, 86, 1060, 668, 18, 'rgba(8, 23, 38, 0.95)', PALETTE.tideEbb);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText('HAVEN HARBOR', cx, 134);
  ctx.fillStyle = '#b4d6eb';
  ctx.font = '600 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(harbor.message, cx, 170);

  if (harbor.mode === 'choose') {
    drawButton(ctx, app, {
      id: 'harbor_heal',
      x: cx - 410,
      y: 280,
      w: 250,
      h: 140,
      label: 'REPAIR HULL',
      sublabel: `Restore +${harbor.healAmount} HP`,
      accent: '#38b588',
      payload: { action: 'harbor_heal' },
    });
    drawButton(ctx, app, {
      id: 'harbor_upgrade',
      x: cx - 125,
      y: 280,
      w: 250,
      h: 140,
      label: 'FORGE CARD (+)',
      sublabel: 'Upgrade any card in deck',
      accent: PALETTE.gold,
      payload: { action: 'harbor_mode_upgrade' },
    });
    drawButton(ctx, app, {
      id: 'harbor_purge',
      x: cx + 160,
      y: 280,
      w: 250,
      h: 140,
      label: 'JETTISON CARD',
      sublabel: 'Remove 1 card from deck',
      accent: '#e06458',
      enabled: app.run.deck.length > 5,
      payload: { action: 'harbor_mode_purge' },
    });
  } else if (harbor.mode === 'upgrade' || harbor.mode === 'purge') {
    renderDeckSelectionGrid(ctx, app, {
      title: harbor.mode === 'upgrade' ? 'Select a card to Forge (+):' : 'Select a card to Jettison:',
      filter: (card) => (harbor.mode === 'upgrade' ? !card.upgraded && card.type !== 'curse' : true),
      action: harbor.mode === 'upgrade' ? 'harbor_do_upgrade' : 'harbor_do_purge',
    });
    drawButton(ctx, app, {
      id: 'harbor_back',
      x: cx - 100,
      y: 676,
      w: 200,
      h: 46,
      label: 'BACK',
      accent: PALETTE.brass,
      payload: { action: 'harbor_back' },
    });
  } else {
    drawButton(ctx, app, {
      id: 'harbor_leave',
      x: cx - 150,
      y: 360,
      w: 300,
      h: 62,
      label: 'SET SAIL  →  SEA CHART',
      accent: PALETTE.tideSwell,
      pulse: true,
      payload: { action: 'leave_room' },
    });
  }

  ctx.restore();
}

function renderShopScreen(ctx, app) {
  const shop = app.shop;
  if (!shop) return;
  const cx = VIEWPORT.width / 2;

  drawBrassPanel(ctx, 76, 78, 1128, 686, 18, 'rgba(8, 22, 36, 0.96)', PALETTE.gold);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '900 28px Georgia, serif';
  ctx.fillText('BRASS CHANDLER — PELAGIC OUTFITTER', cx, 118);
  ctx.fillStyle = '#b4d6eb';
  ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(shop.message, cx, 148);

  if (shop.purging) {
    renderDeckSelectionGrid(ctx, app, {
      title: `Select a card to Remove (${shop.purgePrice} Gold):`,
      filter: () => true,
      action: 'shop_do_purge',
    });
    drawButton(ctx, app, {
      id: 'shop_cancel_purge',
      x: cx - 100,
      y: 688,
      w: 200,
      h: 44,
      label: 'CANCEL',
      accent: PALETTE.brass,
      payload: { action: 'shop_cancel_purge' },
    });
    ctx.restore();
    return;
  }

  // 4 Cards for sale
  shop.cards.forEach((entry, idx) => {
    const x = 235 + idx * 212;
    const y = 304;
    const canBuy = !entry.sold && app.run.gold >= entry.price;
    const hitId = `shop_card_${idx}`;
    const hovered = canBuy && app.hoverId === hitId;
    drawCard(ctx, entry.card, {
      cx: x,
      cy: y - (hovered ? 10 : 0),
      w: 162,
      h: 222,
      playable: canBuy,
      highlighted: hovered,
    });
    ctx.fillStyle = entry.sold ? '#6d8294' : canBuy ? PALETTE.gold : '#e25454';
    ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(entry.sold ? 'SOLD' : `${entry.price} G`, x, y + 132);
    if (canBuy) {
      registerHitbox(app, hitId, { x: x - 84, y: y - 114, w: 168, h: 250 }, { action: 'shop_buy_card', idx });
    }
  });

  // Relics + Purge row
  shop.relics.forEach((entry, idx) => {
    const rx = 148 + idx * 336;
    const canBuy = !entry.sold && app.run.gold >= entry.price;
    drawButton(ctx, app, {
      id: `shop_relic_${idx}`,
      x: rx,
      y: 500,
      w: 312,
      h: 92,
      label: entry.sold ? `${entry.relic.name} (SOLD)` : `${entry.relic.name} — ${entry.price} G`,
      sublabel: entry.relic.desc.slice(0, 48),
      accent: entry.relic.color,
      enabled: canBuy,
      payload: { action: 'shop_buy_relic', idx },
    });
  });

  drawButton(ctx, app, {
    id: 'shop_purge',
    x: 830,
    y: 500,
    w: 280,
    h: 92,
    label: shop.purgeUsed ? 'PURGE USED' : `PURGE CARD — ${shop.purgePrice} G`,
    sublabel: 'Remove 1 card from your deck',
    accent: '#e06458',
    enabled: !shop.purgeUsed && app.run.gold >= shop.purgePrice && app.run.deck.length > 5,
    payload: { action: 'shop_start_purge' },
  });

  drawButton(ctx, app, {
    id: 'shop_leave',
    x: cx - 140,
    y: 660,
    w: 280,
    h: 54,
    label: 'DEPART  →  SEA CHART',
    accent: PALETTE.tideSwell,
    payload: { action: 'leave_room' },
  });

  ctx.restore();
}

function renderEventScreen(ctx, app) {
  const ev = app.event;
  if (!ev) return;
  const cx = VIEWPORT.width / 2;

  drawBrassPanel(ctx, 180, 120, 920, 560, 18, 'rgba(9, 24, 40, 0.96)', '#c084fc');

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d8b4fe';
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('MYSTERY WRECKAGE', cx, 162);

  ctx.fillStyle = '#fff5dc';
  ctx.font = '900 32px Georgia, serif';
  ctx.fillText(ev.title, cx, 206);

  ctx.fillStyle = '#c8deed';
  ctx.font = '500 17px "Segoe UI", system-ui, sans-serif';
  wrapText(ctx, ev.resolved ? ev.outcomeText : ev.body, cx, 266, 740, 26);

  if (!ev.resolved) {
    ev.choices.forEach((choice, idx) => {
      const enabled = choice.canPick ? choice.canPick(app.run) : true;
      drawButton(ctx, app, {
        id: `event_choice_${idx}`,
        x: cx - 320,
        y: 356 + idx * 82,
        w: 640,
        h: 66,
        label: choice.label,
        sublabel: choice.hint,
        accent: '#c084fc',
        enabled,
        payload: { action: 'event_choice', idx },
      });
    });
  } else {
    drawButton(ctx, app, {
      id: 'event_leave',
      x: cx - 150,
      y: 460,
      w: 300,
      h: 62,
      label: 'RETURN TO SEA CHART',
      accent: PALETTE.tideSwell,
      pulse: true,
      payload: { action: 'leave_room' },
    });
  }

  ctx.restore();
}

function renderEndScreen(ctx, app, time) {
  const won = app.screen === 'victory';
  const run = app.run;
  const cx = VIEWPORT.width / 2;
  const upgradedCount = run.deck.filter((c) => c.upgraded).length;
  const strikes = run.deck.filter((c) => c.type === 'strike').length;
  const bulwarks = run.deck.filter((c) => c.type === 'bulwark').length;
  const currents = run.deck.filter((c) => c.type === 'current').length;

  // Show the Bathysphere & Leviathan boss trophy framing the summary panel
  drawNavigatorVessel(ctx, 168, 430, time, won ? 18 : 0, won ? 0 : 0.4);
  ctx.save();
  if (won) ctx.globalAlpha = 0.52;
  drawEnemyCreature(ctx, { art: 'leviathan', scale: 1.32, hitFlash: 0, hull: 0, dead: false }, 1112, 420, time);
  ctx.restore();

  if (won) {
    // Celebratory golden-aqua ocean bubbles
    ctx.save();
    for (let i = 0; i < 20; i += 1) {
      const px = 110 + ((i * 197 + time * 24) % 1060);
      const py = 100 + ((i * 83) % 560);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(245, 197, 66, 0.55)' : 'rgba(73, 214, 179, 0.52)';
      ctx.beginPath();
      ctx.arc(px, py, 3 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawBrassPanel(
    ctx,
    cx - 404,
    74,
    808,
    690,
    20,
    'rgba(7, 20, 35, 0.94)',
    won ? PALETTE.gold : '#e25454',
  );

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#67f2d6' : '#ff8a8a';
  ctx.font = '800 13.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(won ? 'FINAL FATHOM CLEARED — RUN COMPLETE' : 'VESSEL LOST TO THE TRENCH', cx, 112);

  ctx.fillStyle = won ? '#fff2be' : '#ffd2d2';
  ctx.font = '900 40px Georgia, serif';
  ctx.fillText(won ? 'VAELGORTH SLAIN!' : 'VOYAGE ENDED', cx, 158);

  ctx.fillStyle = '#c4ddec';
  ctx.font = '600 14.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(
    won
      ? `All 9 Abyssal Fathoms conquered  •  ${run.gold} Gold salvaged  •  ${run.hp}/${run.maxHp} Hull Integrity remaining`
      : `Descent ended at Fathom ${run.fathom} of 9. Draft anew and brave the currents again.`,
    cx,
    190,
  );

  // 4 Run Summary Metric Cards
  const stats = [
    ['FATHOMS', `${run.fathom} / 9`, PALETTE.tideSwell],
    ['DAMAGE DEALT', String(run.stats.totalDamage), '#e06458'],
    ['CARDS PLAYED', String(run.stats.cardsPlayed), PALETTE.tideEbb],
    ['FINAL DECK', `${run.deck.length} (${upgradedCount}+)`, PALETTE.gold],
  ];
  stats.forEach(([label, val, col], idx) => {
    const bx = cx - 356 + idx * 182;
    drawBrassPanel(ctx, bx, 210, 166, 72, 10, 'rgba(12, 32, 50, 0.95)', col);
    ctx.fillStyle = col;
    ctx.font = '900 24px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(val, bx + 83, 241);
    ctx.fillStyle = '#a8c6db';
    ctx.font = '800 10.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(label, bx + 83, 266);
  });

  // Prominent Collected Nautical Charms Showcase Bar
  drawBrassPanel(ctx, cx - 356, 294, 712, 74, 12, 'rgba(11, 29, 46, 0.94)', 'rgba(212, 168, 83, 0.72)');
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '800 11.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`COLLECTED NAUTICAL CHARMS (${run.relics.length} / 10 DISCOVERED)`, cx, 314);

  const charmDefs = run.relics.map((id) => getRelicDef(id)).filter(Boolean);
  const charmStep = Math.min(138, 670 / Math.max(1, charmDefs.length));
  const charmStartX = cx - ((charmDefs.length - 1) * charmStep) / 2;
  charmDefs.forEach((def, idx) => {
    const rx = charmStartX + idx * charmStep;
    const ry = 344;
    ctx.fillStyle = '#0f283e';
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rx - 38, ry, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawCardEmblem(ctx, def.icon, rx - 38, ry, 10, def.color);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f2ede0';
    ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(def.name, rx - 19, ry + 4, charmStep - 46);
    ctx.textAlign = 'center';
  });

  // Final Deck Showcase (composition summary + top 5 signature cards)
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '800 12.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(
    `FINAL VOYAGE DECK (${run.deck.length} CARDS: ${strikes} STRIKE • ${bulwarks} BULWARK • ${currents} CURRENT)`,
    cx,
    394,
  );

  const showcase = run.deck.slice(-5);
  const step = 148;
  const startX = cx - ((showcase.length - 1) * step) / 2;
  showcase.forEach((card, idx) => {
    drawCard(ctx, card, {
      cx: startX + idx * step,
      cy: 506,
      w: 136,
      h: 184,
      playable: true,
      highlighted: card.rarity === 'rare' || card.upgraded,
    });
  });

  drawButton(ctx, app, {
    id: 'btn_new_voyage',
    x: cx - 155,
    y: 678,
    w: 310,
    h: 58,
    label: 'NEW VOYAGE',
    sublabel: 'Generate Fresh Sea Chart & Deck',
    accent: PALETTE.gold,
    pulse: true,
    payload: { action: 'start_run' },
  });

  ctx.restore();
}

function renderDeckModal(ctx, app) {
  ctx.save();
  ctx.fillStyle = 'rgba(2, 9, 17, 0.84)';
  ctx.fillRect(0, HUD.topBarHeight, VIEWPORT.width, VIEWPORT.height - HUD.topBarHeight);

  drawBrassPanel(ctx, 74, 78, 1132, 686, 16, 'rgba(8, 22, 36, 0.97)', PALETTE.brass);
  renderDeckSelectionGrid(ctx, app, {
    title: `YOUR VOYAGE DECK (${app.run.deck.length} CARDS)`,
    filter: () => true,
    action: null,
  });

  drawButton(ctx, app, {
    id: 'btn_close_deck',
    x: VIEWPORT.width / 2 - 105,
    y: 696,
    w: 210,
    h: 48,
    label: 'CLOSE DECK [ESC]',
    accent: PALETTE.brassLight,
    payload: { action: 'toggle_deck' },
  });
  ctx.restore();
}

function renderDeckSelectionGrid(ctx, app, { title, filter, action }) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '800 20px Georgia, serif';
  ctx.fillText(title, VIEWPORT.width / 2, 118);

  const deck = app.run.deck;
  const cols = 6;
  const cardW = 148;
  const cardH = 198;
  const gapX = 22;
  const gapY = 20;
  const gridW = cols * cardW + (cols - 1) * gapX;
  const startX = VIEWPORT.width / 2 - gridW / 2 + cardW / 2;
  const startY = 250;

  const shown = deck.slice(0, 12);
  shown.forEach((card, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = startX + col * (cardW + gapX);
    const y = startY + row * (cardH + gapY);
    const eligible = filter(card);
    const hitId = `deck_pick_${idx}`;
    const hovered = Boolean(action) && eligible && app.hoverId === hitId;

    drawCard(ctx, card, {
      cx: x,
      cy: y - (hovered ? 8 : 0),
      w: cardW,
      h: cardH,
      playable: eligible,
      highlighted: hovered,
    });

    if (action && eligible) {
      registerHitbox(
        app,
        hitId,
        { x: x - cardW / 2, y: y - cardH / 2, w: cardW, h: cardH },
        { action, deckIndex: idx },
      );
    }
  });
  ctx.restore();
}

function renderTooltip(ctx, tip) {
  const w = 290;
  const h = 76;
  const x = Math.max(14, Math.min(VIEWPORT.width - w - 14, tip.x - w / 2));
  const y = Math.max(62, Math.min(VIEWPORT.height - h - 14, tip.y));
  drawBrassPanel(ctx, x, y, w, h, 10, 'rgba(6, 18, 30, 0.97)', PALETTE.brassLight);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(tip.title, x + 14, y + 24);
  ctx.fillStyle = '#d4e6f2';
  ctx.font = '600 12px "Segoe UI", system-ui, sans-serif';
  wrapText(ctx, tip.body, x + 14, y + 46, w - 28, 16, 'left');
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxW, lineH, align = 'center') {
  ctx.textAlign = align;
  const words = String(text).split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}
