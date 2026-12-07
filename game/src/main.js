import { HOTSPOTS, HOTSPOT_ORDER } from './story-data.js';
import { createInitialState } from './pawnshop-state.js';
import { chooseDialogueOption } from './dialogue-memory.js';
import {
  closeInspectionOverlay,
  interactWithHotspot,
  selectEndingChoice,
  showContextualHint,
  useItemOnHotspot,
} from './puzzle-logic.js';
import {
  buildCursorHint,
  findHotspotAt,
  spawnClickRipple,
  startAppraiserWalk,
  stepAppraiserWalk,
} from './cursor-feedback.js';
import { createPawnshopAudio } from './audio-synth.js';
import { getLayoutRects } from './ui-hud.js';
import { applyScreenshotPreset, renderPawnshopFrame } from './shot-director.js';

const CANVAS_W = 1280;
const CANVAS_H = 720;

function pointInRect(x, y, rect) {
  if (!rect) return false;
  const w = rect.w !== undefined ? rect.w : rect.width;
  const h = rect.h !== undefined ? rect.h : rect.height;
  return x >= rect.x && x <= rect.x + w && y >= rect.y && y <= rect.y + h;
}

function parseParams() {
  const params = new URLSearchParams(window.location.search);
  const rawShot = (params.get('shot') || '').trim().toLowerCase();
  const validShots = new Set(['cover', 'dialogue', 'puzzle', 'ending']);
  const shot = validShots.has(rawShot) ? rawShot : null;
  const rawSeed = Number.parseInt(params.get('seed') || '1', 10);
  const seed = Number.isInteger(rawSeed) && rawSeed > 0 ? rawSeed : 1;
  return { shot, seed };
}

function bootMidnightPawnshop() {
  const canvas = document.getElementById('game-stage');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { shot, seed } = parseParams();
  const audio = createPawnshopAudio();
  let state = createInitialState(seed, shot);

  window.__PAWNSHOP_STATE__ = state;

  function renderOnce() {
    renderPawnshopFrame(ctx, state);
  }

  // Deterministic screenshot capture mode
  if (shot) {
    applyScreenshotPreset(state, shot);
    renderOnce();
    window.__PAWNSHOP_STATE__ = state;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        renderOnce();
        window.__PAWNSHOP_READY__ = true;
      });
    } else {
      window.__PAWNSHOP_READY__ = true;
    }
    return;
  }

  function toCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  function resetGame() {
    const keepAudio = state.audioEnabled;
    state = createInitialState(seed, null);
    state.audioEnabled = keepAudio;
    audio.setEnabled(keepAudio);
    window.__PAWNSHOP_STATE__ = state;
    audio.playLanternBell();
  }

  function handleDialogueSelection(index) {
    const result = chooseDialogueOption(state, index);
    if (!result) return;
    if (result.endingId) {
      selectEndingChoice(state, result.endingId, audio);
    } else {
      audio.playLanternBell();
    }
  }

  function updateHoverState(x, y) {
    state.cursor.x = x;
    state.cursor.y = y;
    state.hoveredHotspot = null;
    state.hoveredChoice = -1;
    state.hoveredItem = null;
    state.hoveredControl = null;

    const rects = getLayoutRects(state) || {};

    if (state.ending && pointInRect(x, y, rects.endingReplayRect)) {
      state.hoveredControl = 'replay';
      state.cursor.label = '再玩一次';
      state.cursor.actionHint = '重新开启今夜听雨典当行';
      return;
    }

    if (state.closeup && pointInRect(x, y, rects.closeupCloseRect)) {
      state.hoveredControl = 'close';
      state.cursor.label = '关闭特写';
      state.cursor.actionHint = '返回当铺大厅';
      return;
    }

    if (Array.isArray(rects.choiceRects) && state.dialogueChoices.length > 0) {
      for (let i = 0; i < rects.choiceRects.length; i += 1) {
        if (pointInRect(x, y, rects.choiceRects[i])) {
          state.hoveredChoice = i;
          state.cursor.label = '';
          state.cursor.actionHint = '';
          return;
        }
      }
    }

    const invSlots = rects.inventorySlots || {};
    if (pointInRect(x, y, invSlots.key)) {
      state.hoveredItem = 'key';
      state.cursor.label = state.selectedItem === 'key' ? '取消选中 · 铜钥匙' : '选中 · 铜钥匙';
      state.cursor.actionHint = '用于开启后房暗库铜锁';
      return;
    }
    if (pointInRect(x, y, invSlots.ticket)) {
      state.hoveredItem = 'ticket';
      state.cursor.label = state.selectedItem === 'ticket' ? '取消选中 · 当票' : '选中 · 当票';
      state.cursor.actionHint = '可出示给沈素秋或比对玉佩';
      return;
    }

    if (pointInRect(x, y, rects.audioToggleRect)) {
      state.hoveredControl = 'audio';
      state.cursor.label = state.audioEnabled ? '关闭声效' : '开启声效';
      state.cursor.actionHint = '切换离线古风合成音效';
      return;
    }

    if (pointInRect(x, y, rects.hintButtonRect)) {
      state.hoveredControl = 'hint';
      state.cursor.label = '线索提示';
      state.cursor.actionHint = '听林砚梳理当前线索';
      return;
    }

    const hs = findHotspotAt(x, y);
    if (hs) {
      state.hoveredHotspot = hs.id;
    }
    const hint = buildCursorHint(state, x, y);
    state.cursor.label = hint.label;
    state.cursor.actionHint = hint.actionHint;
  }

  function triggerHotspotAction(hotspotId) {
    const hs = HOTSPOTS[hotspotId];
    if (!hs) return;
    const itemToUse = state.selectedItem;
    startAppraiserWalk(state, hs.walkX, () => {
      if (hs.anchorX < state.player.x - 10) {
        state.player.facing = -1;
      } else if (hs.anchorX > state.player.x + 10) {
        state.player.facing = 1;
      }
      if (itemToUse) {
        useItemOnHotspot(state, itemToUse, hotspotId, audio);
      } else {
        interactWithHotspot(state, hotspotId, audio);
      }
    });
  }

  function handleCanvasClick(x, y) {
    updateHoverState(x, y);
    spawnClickRipple(state, x, y, state.selectedItem ? '#f5d284' : '#d6b272');

    const rects = getLayoutRects(state) || {};

    if (state.ending && pointInRect(x, y, rects.endingReplayRect)) {
      resetGame();
      return;
    }

    if (state.closeup && pointInRect(x, y, rects.closeupCloseRect)) {
      closeInspectionOverlay(state);
      audio.playWoodTap();
      return;
    }

    if (Array.isArray(rects.choiceRects) && state.dialogueChoices.length > 0) {
      for (let i = 0; i < rects.choiceRects.length; i += 1) {
        if (pointInRect(x, y, rects.choiceRects[i])) {
          handleDialogueSelection(i);
          return;
        }
      }
    }

    const invSlots = rects.inventorySlots || {};
    if (pointInRect(x, y, invSlots.key)) {
      state.selectedItem = state.selectedItem === 'key' ? null : 'key';
      audio.playWoodTap();
      updateHoverState(x, y);
      return;
    }
    if (pointInRect(x, y, invSlots.ticket)) {
      state.selectedItem = state.selectedItem === 'ticket' ? null : 'ticket';
      audio.playPaperRustle();
      updateHoverState(x, y);
      return;
    }

    if (pointInRect(x, y, rects.audioToggleRect)) {
      state.audioEnabled = !state.audioEnabled;
      audio.setEnabled(state.audioEnabled);
      if (state.audioEnabled) audio.playLanternBell();
      return;
    }

    if (pointInRect(x, y, rects.hintButtonRect)) {
      showContextualHint(state, audio);
      return;
    }

    const hs = findHotspotAt(x, y);
    if (hs) {
      triggerHotspotAction(hs.id);
      return;
    }

    if (state.closeup && y < 512) {
      closeInspectionOverlay(state);
      audio.playWoodTap();
      return;
    }

    if (y >= 360 && y <= 512) {
      state.selectedItem = null;
      if (state.dialogueChoices.length > 0 && !state.dialogueChoices[0].isEndingChoice) {
        state.dialogueChoices = [];
        state.phase = 'playing';
      }
      startAppraiserWalk(state, x, null);
    }
  }

  function focusHotspotById(id) {
    const hs = HOTSPOTS[id];
    if (!hs) return;
    state.focusedHotspotIndex = HOTSPOT_ORDER.indexOf(id);
    updateHoverState(hs.anchorX, hs.anchorY);
  }

  canvas.addEventListener('pointermove', (ev) => {
    const pt = toCanvasCoords(ev.clientX, ev.clientY);
    updateHoverState(pt.x, pt.y);
  });

  canvas.addEventListener('pointerdown', (ev) => {
    if (ev.button === 2) {
      state.selectedItem = null;
      return;
    }
    const pt = toCanvasCoords(ev.clientX, ev.clientY);
    handleCanvasClick(pt.x, pt.y);
  });

  canvas.addEventListener('contextmenu', (ev) => {
    ev.preventDefault();
    state.selectedItem = null;
  });

  window.addEventListener('keydown', (ev) => {
    const key = ev.key;

    if (key === 'Escape') {
      ev.preventDefault();
      if (state.closeup) {
        closeInspectionOverlay(state);
        audio.playWoodTap();
      } else if (state.selectedItem) {
        state.selectedItem = null;
      } else if (state.dialogueChoices.length > 0 && !state.dialogueChoices[0].isEndingChoice) {
        state.dialogueChoices = [];
        state.phase = 'playing';
      }
      return;
    }

    if (key === '1' || key === '2' || key === '3') {
      ev.preventDefault();
      const idx = Number.parseInt(key, 10) - 1;
      if (state.dialogueChoices.length > idx) {
        handleDialogueSelection(idx);
        return;
      }
      if (key === '1') {
        state.selectedItem = state.selectedItem === 'key' ? null : 'key';
        audio.playWoodTap();
      } else if (key === '2') {
        state.selectedItem = state.selectedItem === 'ticket' ? null : 'ticket';
        audio.playPaperRustle();
      }
      updateHoverState(state.cursor.x, state.cursor.y);
      return;
    }

    if (key === 'Tab') {
      ev.preventDefault();
      const nextIndex = (state.focusedHotspotIndex + 1) % HOTSPOT_ORDER.length;
      focusHotspotById(HOTSPOT_ORDER[nextIndex]);
      return;
    }

    if (key === 'q' || key === 'Q') {
      ev.preventDefault();
      focusHotspotById('ticket');
      return;
    }
    if (key === 'w' || key === 'W') {
      ev.preventDefault();
      focusHotspotById('jade');
      return;
    }
    if (key === 'e' || key === 'E') {
      ev.preventDefault();
      focusHotspotById('door');
      return;
    }
    if (key === 'h' || key === 'H') {
      ev.preventDefault();
      showContextualHint(state, audio);
      return;
    }
    if (key === 'm' || key === 'M') {
      ev.preventDefault();
      state.audioEnabled = !state.audioEnabled;
      audio.setEnabled(state.audioEnabled);
      return;
    }

    if (key === 'Enter' || key === ' ') {
      ev.preventDefault();
      if (state.ending) {
        resetGame();
        return;
      }
      if (state.closeup) {
        closeInspectionOverlay(state);
        audio.playWoodTap();
        return;
      }
      if (state.dialogueChoices.length > 0) {
        const idx = state.hoveredChoice >= 0 ? state.hoveredChoice : 0;
        handleDialogueSelection(idx);
        return;
      }
      if (state.hoveredHotspot) {
        triggerHotspotAction(state.hoveredHotspot);
      }
    }
  });

  // Expose clean automation & debugging API while preserving 100% native pointer/keyboard input
  window.__PAWNSHOP_API__ = {
    getState: () => state,
    getLayoutRects: () => getLayoutRects(state),
    moveCanvas: (x, y) => updateHoverState(x, y),
    clickCanvas: (x, y) => handleCanvasClick(x, y),
    selectItem: (itemId) => {
      state.selectedItem = itemId || null;
      updateHoverState(state.cursor.x, state.cursor.y);
    },
    interact: (hotspotId) => interactWithHotspot(state, hotspotId, audio),
    useItem: (itemId, hotspotId) => useItemOnHotspot(state, itemId, hotspotId, audio),
    choose: (index) => handleDialogueSelection(index),
    closeCloseup: () => closeInspectionOverlay(state),
    restart: () => resetGame(),
    renderNow: () => renderOnce(),
  };

  let lastTs = performance.now();
  function frame(now) {
    const dt = Math.max(0, Math.min(0.05, (now - lastTs) / 1000));
    lastTs = now;
    state.time += dt;
    if (!state.ending) {
      state.elapsedSec += dt;
    }
    stepAppraiserWalk(state, dt);
    renderOnce();
    window.requestAnimationFrame(frame);
  }

  renderOnce();
  window.__PAWNSHOP_READY__ = true;
  window.requestAnimationFrame(frame);
}

bootMidnightPawnshop();
