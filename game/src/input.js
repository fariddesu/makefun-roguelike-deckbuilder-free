// Unified mouse (click, hover, drag-to-target) and keyboard input controller for TIDECRAFT.

import { VIEWPORT } from './config.js';

export function attachInputHandlers(canvas, app, handlers) {
  function toCanvasCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEWPORT.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEWPORT.height,
    };
  }

  function findTopHitbox(x, y) {
    for (let i = app.hitboxes.length - 1; i >= 0; i -= 1) {
      const box = app.hitboxes[i];
      if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
        return box;
      }
    }
    return null;
  }

  function onPointerMove(event) {
    const pos = toCanvasCoords(event);
    app.pointer.x = pos.x;
    app.pointer.y = pos.y;

    const hit = findTopHitbox(pos.x, pos.y);
    app.hoverId = hit ? hit.id : null;
    app.tooltip = hit && hit.tooltip ? hit.tooltip : null;
    canvas.style.cursor = hit || app.dragCardIndex >= 0 ? 'pointer' : 'default';

    // Update target highlight while dragging a single-target card over an enemy
    if (app.dragCardIndex >= 0 && hit && hit.action === 'click_enemy' && app.combat) {
      app.combat.targetEnemyIndex = hit.enemyIndex;
    }
  }

  function onPointerDown(event) {
    if (event.button !== 0) return;
    const pos = toCanvasCoords(event);
    app.pointer.x = pos.x;
    app.pointer.y = pos.y;
    const hit = findTopHitbox(pos.x, pos.y);

    if (hit && hit.action === 'hand_card' && app.screen === 'combat' && app.combat && !app.deckModalOpen) {
      if (app.combat.canPlayCard(hit.handIndex)) {
        app.dragCardIndex = hit.handIndex;
        app.dragStartPos = { x: pos.x, y: pos.y };
        app.combat.selectedHandIndex = hit.handIndex;
      }
    }
  }

  function onPointerUp(event) {
    const pos = toCanvasCoords(event);
    app.pointer.x = pos.x;
    app.pointer.y = pos.y;
    const hit = findTopHitbox(pos.x, pos.y);

    // Finish card drag if dragging
    if (app.dragCardIndex >= 0 && app.combat) {
      const draggedIdx = app.dragCardIndex;
      const card = app.combat.hand[draggedIdx];
      const movedDist = app.dragStartPos
        ? Math.hypot(pos.x - app.dragStartPos.x, pos.y - app.dragStartPos.y)
        : 0;
      app.dragCardIndex = -1;
      app.dragStartPos = null;

      if (card) {
        if (movedDist > 26 && pos.y < 525) {
          // Released in play arena
          if (card.target === 'enemy') {
            const enemyIdx =
              hit && hit.action === 'click_enemy' ? hit.enemyIndex : app.combat.targetEnemyIndex;
            handlers.playHandCard(draggedIdx, enemyIdx);
          } else {
            handlers.playHandCard(draggedIdx, null);
          }
          return;
        }
        if (movedDist <= 26) {
          // Quick click on card: self/all plays immediately; single-target selects (or plays if already selected)
          if (card.target !== 'enemy') {
            handlers.playHandCard(draggedIdx, null);
          } else {
            app.combat.selectedHandIndex = draggedIdx;
            app.audio.playCardSnap();
          }
          return;
        }
      }
    }

    if (!hit) {
      if (app.combat) app.combat.selectedHandIndex = -1;
      return;
    }

    handlers.dispatchHit(hit);
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key;

    if (key === 'Escape') {
      if (app.deckModalOpen) {
        app.deckModalOpen = false;
        return;
      }
      if (app.returnScreenAfterMap) {
        app.screen = app.returnScreenAfterMap;
        app.returnScreenAfterMap = null;
        return;
      }
      if (app.combat) {
        app.combat.selectedHandIndex = -1;
        app.dragCardIndex = -1;
      }
      return;
    }

    if (app.screen === 'title' && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      handlers.startRun();
      return;
    }

    if ((app.screen === 'victory' || app.screen === 'defeat') && key === 'Enter') {
      handlers.startRun();
      return;
    }

    if (key === 'd' || key === 'D') {
      if (app.screen !== 'title') {
        app.deckModalOpen = !app.deckModalOpen;
      }
      return;
    }

    if (key === 'm' || key === 'M') {
      if (app.screen === 'combat') {
        handlers.peekMap();
      } else if (app.returnScreenAfterMap) {
        app.screen = app.returnScreenAfterMap;
        app.returnScreenAfterMap = null;
      }
      return;
    }

    if (app.deckModalOpen || app.screen !== 'combat' || !app.combat) return;

    if (key >= '1' && key <= '9') {
      const idx = Number(key) - 1;
      if (idx < app.combat.hand.length && app.combat.canPlayCard(idx)) {
        const card = app.combat.hand[idx];
        if (card.target !== 'enemy') {
          handlers.playHandCard(idx, null);
        } else if (app.combat.selectedHandIndex === idx) {
          handlers.playHandCard(idx, app.combat.targetEnemyIndex);
        } else {
          app.combat.selectedHandIndex = idx;
          app.audio.playCardSnap();
        }
      }
      return;
    }

    if (key === 'Tab' || key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault();
      const alive = app.combat.enemies
        .map((e, i) => (e.dead ? -1 : i))
        .filter((i) => i >= 0);
      if (alive.length > 1) {
        const curPos = alive.indexOf(app.combat.targetEnemyIndex);
        const dir = key === 'ArrowLeft' ? -1 : 1;
        app.combat.targetEnemyIndex = alive[(curPos + dir + alive.length) % alive.length];
        app.audio.playCardSnap();
      }
      return;
    }

    if (key === 'Enter' && app.combat.selectedHandIndex >= 0) {
      handlers.playHandCard(app.combat.selectedHandIndex, app.combat.targetEnemyIndex);
      return;
    }

    if (key === 'e' || key === 'E') {
      handlers.endTurn();
    }
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('keydown', onKeyDown);

  return () => {
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('keydown', onKeyDown);
  };
}
