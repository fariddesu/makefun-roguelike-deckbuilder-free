// Deterministic screenshot scene stager (?shot=combat|map|reward|victory&seed=42).
// Runs real TIDECRAFT engine transitions from a fixed seed so every capture is an authentic frame.

import { createCardInstance, upgradeCardInstance } from './cards.js';
import { createEnemyInstance } from './enemies.js';
import { advanceChartNode, getAvailableNodeIds } from './map.js';
import { createCombatReward } from './events.js';
import { getEnemyPositions } from './render.js';

export function stageShotScene(shotName, app, helpers) {
  helpers.startRun();
  const run = app.run;

  // Progress deterministically through fathoms 1..3 on the real sea chart
  for (let step = 0; step < 3; step += 1) {
    const avail = getAvailableNodeIds(run.chart);
    if (!avail.length) break;
    const pickIdx = step === 1 && avail.length > 1 ? 1 : 0;
    advanceChartNode(run.chart, avail[pickIdx]);
    run.fathom = step + 1;
  }

  // Simulate realistic mid-voyage deck & nautical charms acquired along Fathoms 1-3
  run.gold = 114;
  run.hp = 68;
  run.relics = ['brass_sextant', 'coral_pauldron', 'storm_lantern'];
  run.deck[0] = upgradeCardInstance(run.deck[0]); // Harpoon Cast+
  run.deck[8] = upgradeCardInstance(run.deck[8]); // Tide Turner+
  run.deck.push(
    createCardInstance('undertow_slash', false),
    createCardInstance('abyssal_spear', false),
    createCardInstance('coral_ward', false),
    createCardInstance('maelstrom_current', false),
  );
  run.stats.totalDamage = 248;
  run.stats.cardsPlayed = 31;

  if (shotName === 'map') {
    app.screen = 'map';
    app.combat = null;
    return;
  }

  if (shotName === 'reward') {
    run.fathom = 4;
    const reward = createCombatReward('elite', 4, run, app.rng);
    reward.cards = [
      createCardInstance('maelstrom_current', false),
      createCardInstance('leviathan_breach', false),
      createCardInstance('dreadnought_hull', false),
    ];
    reward.relicId = 'tideglass_compass';
    reward.gold = 54;
    app.reward = reward;
    app.screen = 'reward';
    return;
  }

  if (shotName === 'victory') {
    // Advance chart all the way to Fathom 9 Boss completion
    while (true) {
      const avail = getAvailableNodeIds(run.chart);
      if (!avail.length) break;
      advanceChartNode(run.chart, avail[0]);
      run.fathom = run.chart.byId[run.chart.currentNodeId].fathom;
    }
    run.hp = 54;
    run.gold = 238;
    run.relics.push('tideglass_compass', 'abyssal_anchor');
    run.deck.push(
      createCardInstance('leviathan_breach', true),
      createCardInstance('dreadnought_hull', true),
    );
    run.stats.totalDamage = 692;
    run.stats.cardsPlayed = 84;
    app.screen = 'victory';
    app.combat = null;
    return;
  }

  // Default / 'combat': Active mid-turn combat at Fathom 4 in Surge Tide with live action!
  run.fathom = 4;
  const foes = [
    createEnemyInstance('lantern_angler', 0, 4),
    createEnemyInstance('barnacle_brute', 1, 4),
  ];
  helpers.beginCombatEncounter('combat', foes);

  const combat = app.combat;
  // Advance to Surge Tide (High Tide) and execute authentic opening plays
  combat.phaseIndex = 2; // SURGE TIDE
  combat.player.hull = 14;
  combat.player.statuses.barnacle = 2;
  combat.player.statuses.anchor = 6;

  // Ensure hand showcases varied card types (Strike, Bulwark, Current, Tide-Combo)
  combat.hand = [
    createCardInstance('brine_lance', false),
    createCardInstance('undertow_slash', false),
    createCardInstance('coral_ward', false),
    createCardInstance('abyssal_spear', false),
    createCardInstance('tide_turner', true),
  ];
  combat.discardPile = [
    createCardInstance('harpoon_cast', true),
    createCardInstance('oak_bulkhead', false),
    createCardInstance('foam_dart', false),
    createCardInstance('chart_course', false),
  ];
  combat.energy = 2;
  combat.turn = 3;

  // Set realistic mid-battle foe health, statuses, and clear telegraphed intents
  foes[0].hp = 26;
  foes[0].statuses.soaked = 2;
  foes[0].statuses.pressure = 3;
  foes[0].patternIndex = 2; // Lunge Snap (13 dmg)
  foes[0].intent = { kind: 'attack', label: 'Lunge Snap', damage: 13, hits: 1, hull: 0 };

  foes[1].hp = 41;
  foes[1].hull = 9;
  foes[1].statuses.vulnerable = 1;
  foes[1].patternIndex = 0; // Shell Bash (7 dmg + 9 hull)
  foes[1].intent = { kind: 'defend_attack', label: 'Shell Bash', damage: 7, hits: 1, hull: 9 };

  // Select Undertow Slash (index 1) aiming at Lantern Angler (index 0) with live impact VFX!
  combat.selectedHandIndex = 1;
  combat.targetEnemyIndex = 0;
  app.stagedAimTarget = 0;
  combat.lastLog = 'Aiming Undertow Slash at Lantern Angler  •  Click Enemy or press [Enter] to strike';

  const pos = getEnemyPositions(foes)[0];
  foes[0].hitFlash = 0.62;
  app.vfx.clear();
  app.vfx.addSlashArc({ x: pos.x - 14, y: pos.y + 4, color: '#f48c42', radius: 64, angle: -0.45 });
  app.vfx.addBurst({ x: pos.x - 6, y: pos.y + 2, color: '#ffcf6b', count: 16, speed: 150 });
  app.vfx.addWaterSplash({ x: pos.x - 4, y: pos.y + 10, count: 14, color: '#7de9ff', speed: 185 });
  app.vfx.addBubbleRise({ x: pos.x - 10, y: pos.y + 26, count: 10, spread: 48 });
  app.vfx.addBubbleRise({ x: 268, y: 360, count: 7, spread: 54 });
  app.vfx.update(0.11);
  app.vfx.addPopup({ x: pos.x - 62, y: pos.y - 54, text: '-18', color: '#ffdf6b', size: 34, life: 0.9 });
  app.vfx.addPopup({ x: 268, y: 234, text: '+14 HULL', color: '#6fd3ff', size: 22, life: 0.9 });
}
